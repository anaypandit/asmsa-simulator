import * as T from 'three'
import { winterShader } from './turf.js'
import {
  grass,
  cutLawn,
  woodChips,
  asphalt,
  asphaltNormal,
  concrete,
  concreteNormal,
} from './pavement-data.js'
import { jointField } from './joints.js'

// The architecture pass follows terrain(). A shared material gives all
// the instanced stair boxes the same aggregate as the adjoining walk.
// Project in metres rather than UVs so narrow risers do not stretch it.
export let treadFinish
export let stoneFinish
export let boulderFinish
export let mulchFinish

// Keep the relief visible on the thin beds around the five court trees.
// Reuse the paving map and its load state. Sparse shoots and chip faces
// are drawn in the same batch, with the hue inherited from the vertices.
function treeMulch({ chipMap, chipsReady }) {
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  mat.userData.treeBed = true
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { chipMap, chipsReady })
    const extra = 'varying vec3 vSoil;\n'
    shader.vertexShader =
      extra +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    vSoil=position;
   `,
      )
    shader.fragmentShader =
      extra +
      'uniform bool chipsReady; uniform sampler2D chipMap; uniform float dormancy,lawnDay;\n' +
      shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        `
     #include <normal_fragment_begin>
     float wood=smoothstep(-.002,.045,diffuseColor.r-diffuseColor.g);
     vec3 shade=mix(vec3(.31,.29,.25),vec3(.72,.759,.83),lawnDay);
     vec3 straw=mix(vec3(.36,.326,.284),vec3(1.72,2.156,2.37),lawnDay);
     diffuseColor.rgb*=mix(vec3(1.),mix(shade,straw,dormancy),wood);
     if(chipsReady){
       vec3 c=texture2D(chipMap,vec2(vSoil.x,-vSoil.z)*.5).rgb;
       diffuseColor.rgb*=mix(1.,clamp(1.+(c.g-.239)*6.03,.29,2.33),wood);
       vec2 rough=(c.rb-c.gg+vec2(.008,.015))*wood;
       normal=normalize(normal+mat3(viewMatrix)*vec3(rough.x,0.,-rough.y)*2.71);
     }
   `,
      )
  }
  return mat
}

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
  const chipsReady = { value: false }
  let decoded = 0
  function tile(url, normal = false, optional = null) {
    const t = loader.load(url, () => {
      if (optional) optional.value = true
      else if (++decoded === 6) ready.value = true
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
    // The paths and lawns never wait on an optional Pages download.
    chipsReady,
    chipMap: tile(woodChips, true, chipsReady),
    roadMap: tile(asphalt),
    roadBump: tile(asphaltNormal, true),
    walkMap: tile(concrete),
    walkBump: tile(concreteNormal, true),
  }
  treadFinish = stairMaterial(maps)
  stoneFinish = stoneMaterial(maps)
  mulchFinish = treeMulch(maps)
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
      uniform bool chipsReady;
      uniform sampler2D lawnMap,lawnBump,chipMap,roadMap,roadBump,walkMap,walkBump,sawCuts;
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
          }else if(mulch>.05 && chipsReady){
            // A two-metre scan of loose wood chips. The secondary sample
            // carries coarser clumps at a different angle without moving
            // as the detail window follows a walker.
            mat2 cut=mat2(.819,.574,-.574,.819)/2.0;
            mat2 loose=mat2(-.574,.819,-.819,-.574)/3.519;
            vec3 chip=textureGrad(chipMap,cut*tileCoord,cut*ax*.783,cut*az*.783).rgb;
            vec3 bark=textureGrad(chipMap,loose*tileCoord,loose*ax,loose*az).rgb;
            float flake=(chip.g-.239)*5.454+(bark.g-.239)*3.483;
            float grain=clamp(1.+flake,.223,2.336);
            vec3 ageing=mix(vec3(.495,.525,.656),vec3(.708,.68,.783),smoothstep(-.424,.856,flake));
            albedo*=mix(vec3(1.),grain*ageing,mulch*nearField);
            vec2 raised=(chip.rb-chip.gg+vec2(.008,.015))*2.95;
            vec2 coarse=(bark.rb-bark.gg+vec2(.008,.015))*1.664;
            bump=mulch*(raised*cut*2.+coarse*loose*3.519);
          }else if(mulch>.05){
            float patina=textureGrad(lawnMap,tileCoord,ax,az).g/.119;
            albedo*=mix(vec3(1.),vec3(.618,.597,.67)*clamp(patina,.4,1.6),mulch*nearField);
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
          // Project the leaf litter and gravel on the steep wooded side of
          // Pine Street. The four straight spans approximate the measured
          // curb to 0.22 m. Leave a margin outside the 1.81 m sidewalk.
          if(vSite.x>-52. && vSite.x<36. && vSite.z>58. && vSite.z<71. && vSeam.x>.05){
            float x=vSite.x;
            float curb=60.3375+.09537*x+.0781*max(0.,-34.-x)
                         +.0778*max(0.,x-8.)-.30209*max(0.,x-26.5);
            float depth=vSite.z-curb;
            vec3 face=normal*mat3(viewMatrix);
            float soil=smoothstep(2.132,2.483,depth)*(1.-smoothstep(4.41,5.72,depth));
            soil*=mix(.619,1.,smoothstep(.041,.338,-face.z))*smoothstep(0.,1.46,min(x+52.,36.-x));
            if(soil>.001){
              // The second axis follows the grade. Keep the derivatives
              // from the full ground pass, even at the edge of the bank.
              vec2 p=vec2(x,.866*vSite.y+.5*vSite.z);
              vec2 du=vec2(px.x,.866*hx+.5*px.y);
              vec2 dv=vec2(py.x,.866*hz+.5*py.y);
              mat2 turn=mat2(.8,.6,-.6,.8)/2.693;
              vec3 litter=textureGrad(lawnMap,turn*p,turn*du,turn*dv).rgb;
              vec3 gravel=textureGrad(roadMap,p/3.964,du/3.964,dv/3.964).rgb;
              vec3 stems=textureGrad(lawnBump,turn*p,turn*du,turn*dv).rgb;
              vec2 reliefXY=(textureGrad(roadBump,p/3.964,du/3.964,dv/3.964).rg-.5)*5.216;
              vec3 smear=textureGrad(lawnMap,p/7.58,du/7.58,dv/7.58).rgb;
              float fiber=dot(.822*litter+.178*smear,vec3(.31,.56,.13))/.123;
              float grain=(gravel.g-.062)*23.6+(stems.g-.492)*1.59;
              vec3 fleck=vec3(1.032+grain*.84)+vec3(1.535,1.414,.96)*(fiber-1.);
              vec3 earth=mix(diffuseColor.rgb,vec3(.211,.124,.065),.327);
              albedo=mix(albedo,earth*clamp(fleck,.18,2.793),soil*nearField);
              vec3 axis=abs(face.x)<.9?vec3(1.,0.,0.):vec3(0.,0.,1.);
              vec3 side=normalize(axis-face*dot(axis,face));
              vec3 along=cross(side,face);
              vec2 ridge=reliefXY+(stems.rb-stems.gg)*turn*8.14;
              relief=mix(relief,mat3(viewMatrix)*(ridge.x*side+ridge.y*along),soil);
            }
          }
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
