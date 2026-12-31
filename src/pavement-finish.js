import * as T from 'three'
import { winterShader } from './turf.js'
import { grass, cutLawn, asphalt, asphaltNormal, concrete, concreteNormal } from './pavement-data.js'
import { jointField } from './joints.js'

// The architecture pass follows terrain(). A shared material gives all
// the instanced stair boxes the same aggregate as the adjoining walk.
// Project in metres rather than UVs so narrow risers do not stretch it.
export let treadFinish
export let stoneFinish
export let boulderFinish

// Reuse the aggregate and ground tiles as masks for the variegated
// stones. Project in three planes so the grain wraps over their tops.
function stoneMaterial({ roadMap, lawnMap, finishesReady }) {
  const mat = new T.MeshLambertMaterial()
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { roadMap, lawnMap, finishesReady })
    const varyings = 'varying vec3 vRockSite,vWeights;\n'
    shader.vertexShader =
      varyings +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vRockSite=position;
      vec3 facing=normal;
      #ifdef USE_INSTANCING
        vRockSite=(instanceMatrix*vec4(position,1.)).xyz;
        facing=normalize(mat3(instanceMatrix)*normal);
      #endif
      vWeights=facing*facing;
    `,
      )
    shader.fragmentShader =
      varyings +
      'uniform sampler2D roadMap,lawnMap; uniform bool finishesReady;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      if(finishesReady){
        vec3 p=vRockSite/1.59;
        vec2 uv=vec2(p.x+p.z*.456, p.y-.13*p.z);
        float patches=texture2D(lawnMap,uv*.73).g/.119;
        float speck=dot(vWeights,vec3(texture2D(roadMap,p.yz).g,
          texture2D(roadMap,p.xz).g,texture2D(roadMap,p.xy).g))/.062;
        float grit=clamp(1.+.97*(speck-1.)+.7*(patches-1.),.19,2.36);
        vec3 flecks=mix(vec3(1.),vec3(.92,.94,.82),smoothstep(.61,1.43,patches));
        diffuseColor.rgb*=grit*flecks;
        #ifdef WEATHERED_ROCK
          vec2 seam=vec2(p.z-.6*p.x,.55*p.y+.13*p.x+.26*p.z);
          float patina=texture2D(lawnMap,seam*3.6+speck*.009).g/.119;
          vec3 minerals=mix(vec3(.52,.52,.49),vec3(1.75,1.65,1.59),smoothstep(.69,1.38,patina));
          diffuseColor.rgb*=minerals;
        #endif
      }
    `,
      )
  }
  return mat
}
function stairMaterial({ walkMap, finishesReady }) {
  const mat = new T.MeshLambertMaterial()
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { walkMap, finishesReady })
    shader.vertexShader =
      'varying vec2 vAggregate;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 site=position, axis=normal;
      #ifdef USE_INSTANCING
        site=(instanceMatrix*vec4(position,1.)).xyz;
        axis=normalize(mat3(instanceMatrix)*normal);
      #endif
      vec2 plane=abs(axis.y)>.5?vec2(site.x,-site.z):vec2(dot(site.xz,vec2(axis.z,-axis.x)),site.y);
      vAggregate=(plane+vec2(208.,144.))/2.4;
    `,
      )
    shader.fragmentShader =
      'varying vec2 vAggregate; uniform sampler2D walkMap; uniform bool finishesReady;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      if(finishesReady){
        vec3 rock=texture2D(walkMap,vAggregate).rgb;
        diffuseColor.rgb*=mix(vec3(1.),rock/vec3(.156,.136,.102),.69);
      }
    `,
      )
  }
  return mat
}

// Embedded Poly Haven and ambientCG materials at landscape scale. The albedos
// supply relative variation around the campus colors. Use the original
// painted surface until the browser has decoded every local WebP.
export function pavementFinish(low, joints) {
  const loader = new T.TextureLoader()
  const ready = { value: false }
  let decoded = 0
  function tile(url, normal = false) {
    const t = loader.load(url, () => {
      if (++decoded === 6) ready.value = true
    })
    t.colorSpace = normal ? T.NoColorSpace : T.SRGBColorSpace
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.anisotropy = low ? 2 : 4
    return { value: t }
  }
  const maps = {
    sawCuts: { value: jointField(joints) },
    finishesReady: ready,
    lawnMap: tile(grass),
    lawnBump: tile(cutLawn, true),
    roadMap: tile(asphalt),
    roadBump: tile(asphaltNormal, true),
    walkMap: tile(concrete),
    walkBump: tile(concreteNormal, true),
  }
  treadFinish = stairMaterial(maps)
  stoneFinish = stoneMaterial(maps)
  boulderFinish = stoneMaterial(maps)
  boulderFinish.defines = { WEATHERED_ROCK: 1 }
  return function apply(shader) {
    Object.assign(shader.uniforms, maps)
    shader.vertexShader =
      'attribute vec2 seam; centroid varying vec2 vSeam; varying vec3 vSite;\n' +
      shader.vertexShader.replace(
        '#include <uv_vertex>',
        '#include <uv_vertex>\n vSeam=seam; vSite=position;',
      )
    shader.fragmentShader =
      `
      uniform bool finishesReady;
      ${winterShader}
      uniform sampler2D lawnMap,lawnBump,roadMap,roadBump,walkMap,walkBump,sawCuts;
      centroid varying vec2 vSeam;
      varying vec3 vSite;
    ` +
      shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        `
      #include <normal_fragment_begin>
      // The X and negative Z axes of the ground map correspond to the
      // horizontal and vertical axes in the OpenGL normal maps.
      vec3 albedo=diffuseColor.rgb;
      float turf = smoothstep(.01,.055,albedo.g-albedo.r);
      // A straw-colored patch loses the green identifier before it
      // loses its fibers. Retain their relief right through the center.
      vec2 wornArea=abs(vSite.xz-vec2(-62.,1.5));
      float stubble=0.;
      vec2 bank=abs(vSite.xz-vec2(136.,43.5));
      bool avenue=bank.x<12. && bank.y<13.5;
      if(((wornArea.x<12. && wornArea.y<7.5) || avenue) && vSeam.x>.05){
        stubble=(1.-turf)*(avenue?smoothstep(.048,.115,albedo.g-albedo.b):
                          smoothstep(.088,.175,albedo.g-albedo.b));
        turf+=stubble;
      }
      // Normalize by brightness so the beds still read as mulch in shade.
      vec3 chroma=albedo/(albedo.r+.017);
      float mulch=smoothstep(.125,.29,chroma.r-chroma.g)*smoothstep(.037,.18,chroma.g-chroma.b)*
                  (1.-smoothstep(.106,.198,albedo.b));
      float street=(1.-smoothstep(.16,.32,albedo.r))*(1.-smoothstep(.012,.052,
                   abs(albedo.r-albedo.g)+abs(albedo.g-albedo.b)));
      float slab=smoothstep(.18,.37,albedo.b)*(1.-smoothstep(.07,.2,abs(albedo.r-albedo.g)));
      float distToEdge=abs(vSeam.x);
      float blurWidth=min(.085,fwidth(vSeam.x));
      float edge=smoothstep(.0,.60,vSeam.y)*(1.-smoothstep(.018,.098,distToEdge));
      // The painted map has a small UV inset to protect the grass edge.
      // Keep the aggregate and natural fibers in true world coordinates.
      vec2 vPlan=vSite.xz;
      vec2 tileCoord=vec2(vPlan.x,-vPlan.y)+vec2(208.,144.);
      vec2 ax=dFdx(tileCoord),az=dFdy(tileCoord),px=dFdx(vPlan),py=dFdy(vPlan);
      float hx=dFdx(vSite.y),hz=dFdy(vSite.y);
      float cameraRange=length(vViewPosition);
      float nearField=1.-smoothstep(33.,86.,cameraRange);
      if(vSeam.y<-.05){
        // Project onto the vertical return. Stretching the top texture
        // down the side produces stripes when the camera is near the soil.
        vec3 rim=mix(albedo,vec3(.47,.414,.338),.96);
        albedo=rim*(1.+.54*vSeam.y);
        if(finishesReady && nearField>.001) {
          vec3 siteNormal=normal*mat3(viewMatrix);
          vec3 a=textureGrad(walkMap,vec2(tileCoord.x,vSite.y)/2.4,
            vec2(ax.x,hx)/2.4,vec2(az.x,hz)/2.4).rgb;
          vec3 b=textureGrad(walkMap,vec2(tileCoord.y,vSite.y)/2.4,
            vec2(ax.y,hx)/2.4,vec2(az.y,hz)/2.4).rgb;
          vec3 aggregate=mix(a,b,siteNormal.x*siteNormal.x);
          albedo*=mix(vec3(1.),aggregate/vec3(.156,.136,.102),nearField);
        }
      }else{
        vec2 bump=vec2(0.);
        if(finishesReady && nearField>.001){
          if(turf>.07){
            vec2 p=tileCoord/2.51;
            vec3 fiber=textureGrad(lawnMap,p,ax/2.51,az/2.51).rgb;
            // A second layer at a different scale and rotation keeps
            // recognizable tufts from repeating in rows across a lawn.
            mat2 turn=mat2(.8,.6,-.6,.8)/4.83;
            vec3 cover=textureGrad(lawnMap,turn*tileCoord,turn*ax,turn*az).rgb;
            // Green stores short blades with their occlusion. Red and
            // blue carry the X and Y perturbations around that intensity.
            // Let the shorter fibers give way to coarse clumps gradually.
            mat2 tk=mat2(.942,.336,-.336,.942)/3.4;
            vec3 blades=textureGrad(lawnBump,tk*tileCoord,tk*ax*.72,tk*az*.72).rgb;
            mat2 patchScale=mat2(.318,-.948,.948,.318)/12.28;
            vec3 mottled=textureGrad(lawnBump,patchScale*tileCoord,patchScale*ax,patchScale*az).rgb;
            vec3 straw=(.961*fiber+.442*cover)/vec3(.157,.119,.049)-.403;
            float tuft=(blades.g-.492)*2.21+(mottled.g-.492)*1.17;
            vec3 growth=vec3(tuft*1.13,tuft,tuft*.86);
            float wear=smoothstep(.925,1.36,straw.r-.153*tuft);
            vec3 modulate=clamp(straw*.715+.285+growth,vec3(.22),vec3(2.35));
            modulate*=mix(vec3(.962,1.,1.),vec3(1.26,1.048,.997),wear);
            // Paler dry blades over looser, mottled soil.
            modulate=mix(modulate,vec3(1.+(tuft+.721*(straw.g-1.))*.52),.81*stubble);
            // Fine variation remains visible when oblique angles blur
            // the directional grass fibres into a single mip level.
            float nap=clamp((tuft*.67+(straw.g-1.)*.484)*nearField,-.54,.785);
            modulate*=1.+nap;
            albedo*=mix(vec3(1.),modulate,turf*nearField);
            vec2 bladesXY=(blades.rb-blades.gg)*3.39;
            vec2 clumpXY=(mottled.rb-mottled.gg)*2.1;
            bump=(bladesXY*tk*3.4+clumpXY*patchScale*12.28)*turf;
          }else if(mulch>.05){
            // Broken fibers at two different scales give the dark beds
            // beneath the hedge a coarser depth than the adjacent grass.
            mat2 cut=mat2(.6,.8,-.8,.6)/.91;
            vec2 p=cut*tileCoord;
            vec3 fibers=textureGrad(lawnMap,p,cut*ax,cut*az).rgb;
            vec3 soil=textureGrad(lawnMap,tileCoord/2.12,ax/2.12,az/2.12).rgb;
            float grain=dot(.84*fibers+.16*soil,vec3(.31,.56,.13))/.123;
            albedo*=mix(vec3(1.),clamp(1.84*grain-.84,.19,2.4)*vec3(.76,.71,.81),mulch*nearField);
            vec3 chips=textureGrad(lawnBump,p,cut*ax,cut*az).rgb;
            vec2 raised=(chips.rb-chips.gg)*4.15*mulch;
            bump=raised*mat2(.6,.8,-.8,.6);
          }else if(street>.035){
            vec2 p=tileCoord/2.1;
            vec3 gritColor=textureGrad(roadMap,p,ax/2.1,az/2.1).rgb;
            albedo*=mix(vec3(1.),gritColor/vec3(.058,.062,.061),street*nearField);
            bump=(textureGrad(roadBump,p,ax/2.1,az/2.1).rg-.5)*8.*street;
          }else if(slab>.035){
            vec2 p=tileCoord/2.4;
            vec3 rock=textureGrad(walkMap,p,ax/2.4,az/2.4).rgb;
            albedo*=mix(vec3(1.),rock/vec3(.156,.136,.102),.69*slab*nearField);
            bump=(textureGrad(walkBump,p,ax/2.4,az/2.4).rg-.5)*1.66*slab;
          }
          vec3 relief=mat3(viewMatrix)*vec3(bump.x,0.,-bump.y);
          normal=normalize(normal+relief*nearField);
        }
        albedo*=1.-.16*street;
        // A second aggregate scale adds slight variation across each pour.
        float outdoor=slab*nearField;
        if (outdoor>.02&&finishesReady) {
          mat2 second=mat2(.823,-.568,.568,.823)/6.647;
          vec3 bloom=textureGrad(walkMap,second*tileCoord,second*ax,second*az).rgb;
          vec3 wash=bloom/vec3(.156,.136,.102);
          albedo*=mix(vec3(1.),clamp(wash,vec3(.62),vec3(1.35)),.413*outdoor);
        }
        albedo*=mix(vec3(1.),vec3(.598,.606,.626),slab);
        albedo*=mix(vec3(1.),vec3(.886,.964,1.027),turf-stubble);
        // A shallow tool mark and light-catching bevel on the slab,
        // fading to a narrow contact shadow on the outside.
        if(vSeam.x<0.){
          float inset=abs(distToEdge-.056), w=.006+blurWidth;
          float line=(1.-smoothstep(0.,w,inset))*.006/w;
          albedo*=1.+edge*(.061-.29*line+.093*(1.-smoothstep(0.,.014,distToEdge)));
        } else albedo*=1.-edge*.39;
      }
      if(nearField>.001 && (vSeam.x<0. || vSeam.y<-.05)){
        vec2 cell=2.*(vPlan+vec2(112.,96.));
        vec4 joint=texelFetch(sawCuts,ivec2(floor(cell)),0);
        float radius=length(joint.zw);
        if(radius>.1){
          vec2 axis=joint.zw/radius;
          vec2 local=(fract(cell)-.5)*.5-joint.xy;
          float along=dot(local,axis),across=abs(dot(local,vec2(-axis.y,axis.x)));
          float pixel=max(.001,abs(dot(px,axis))+abs(dot(py,axis)));
          float angleWidth=.005+pixel*.62;
          float kerf=(1.-smoothstep(0.,angleWidth,abs(along)))*min(1.,.010/angleWidth);
          float band=(1.-smoothstep(.018,.038+pixel,abs(along)))*min(1.,.03/pixel);
          float end=1.-smoothstep(radius-.022,radius+.008,across);
          albedo*=1.+nearField*end*(.08*band-.72*kerf);
        }
      }
      // Use the painted material mask to keep grass off pavement.
      if(dormancy>.001 && turf>.02){
        float delta=(speck.r-.875)*2.65+(dirt.g-.5)*1.657;
        float grain=(speck.g-.5)*.73+(dirt.g-.5)*.437;
        albedo*=mix(vec3(1.),turfTint(vSite.xz,delta,grain),turf);
      }
      diffuseColor.rgb=max(albedo,vec3(0.));
    `,
      )
  }
}
