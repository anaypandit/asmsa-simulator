import * as T from 'three'

// Approximate nearby solid angles in the bind pose. Baking once per
// vertex adds contact shadows under straps, under the chin and between
// garments without rebuilding the exterior shadow map while walking.
export function garmentShade(geometry) {
  const { position, normal, finish } = geometry.attributes
  const local = new T.Vector3(),
    rounded = new T.Vector3()
  function soften(i, x, y, z, amount) {
    rounded.set(x, y, z).normalize()
    local.fromBufferAttribute(normal, i).lerp(rounded, amount).normalize()
    normal.setXYZ(i, local.x, local.y, local.z)
  }
  const shapes = [
    [0, 1.646, 0.015, 0.085],
    [0, 1.54, 0.003, 0.057],
    [0, 1.416, 0, 0.107],
    [0, 1.249, 0, 0.134],
    [0, 1.069, 0, 0.137],
    [0, 0.936, -0.013, 0.119],
    [0, 1.451, -0.109, 0.075],
    [0, 1.347, -0.198, 0.093],
    [0, 1.218, -0.194, 0.124],
    [0, 1.056, -0.231, 0.119],
    [0, 1.078, -0.31, 0.082],
  ]
  for (const s of [-1, 1]) {
    shapes.push(
      [s * 0.147, 1.409, 0.021, 0.074],
      [s * 0.137, 1.308, 0.092, 0.038],
      [s * 0.138, 1.233, 0.084, 0.036],
      [s * 0.21, 1.33, -0.012, 0.075],
      [s * 0.219, 1.167, -0.023, 0.071],
      [s * 0.231, 1.029, -0.01, 0.064],
      [s * 0.094, 0.897, 0, 0.094],
      [s * 0.089, 0.758, 0, 0.09],
      [s * 0.092, 0.555, 0, 0.073],
      [s * 0.095, 0.353, 0, 0.075],
      [s * 0.095, 0.178, -0.009, 0.068],
    )
  }
  const shade = new Float32Array(position.count)
  for (let i = 0; i < shade.length; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i)
    // The sleeve and bodice flex independently. Across the upper
    // armhole let their normals meet on the same rounded shoulder so
    // a lifted arm doesn't expose the dark inside of the sleeve cap.
    if (finish.getX(i) >= 4 && y > 1.288 && Math.abs(x) > 0.119) {
      const u = Math.abs(x)
      const blend =
        0.82 *
        T.MathUtils.smoothstep(u, 0.119, 0.157) *
        (1 - T.MathUtils.smoothstep(u, 0.194, 0.256)) *
        T.MathUtils.smoothstep(y, 1.288, 1.402)
      soften(i, 0.52 * x, 1.67 * Math.max(0, y - 1.362), 2.23 * (z + 0.007), blend)
    } else if (finish.getX(i) === 1 && y > 1.536 && y < 1.666 && z > 0.047) {
      // Diffuse skin light crosses fine ridges, especially at the lips
      // and the sides of the nose in direct sun. Retain the silhouette.
      const spread =
        0.38 *
        T.MathUtils.smoothstep(z, 0.047, 0.093) *
        T.MathUtils.smoothstep(y, 1.536, 1.573) *
        (1 - T.MathUtils.smoothstep(y, 1.606, 1.666))
      soften(i, 1.22 * x, 0.44 * (y - 1.618), z - 0.017, spread)
    }
    const a = normal.getX(i),
      b = normal.getY(i),
      c = normal.getZ(i)
    let sum = 0
    for (const o of shapes) {
      const u = o[0] - x,
        v = o[1] - y,
        w = o[2] - z,
        r = o[3]
      const d2 = u * u + v * v + w * w
      if (d2 > 0.19) continue
      const projected = u * a + v * b + w * c + 0.27 * r
      if (projected > 0)
        sum += (Math.min(1, (r * r) / (d2 + 0.0001)) * projected * (1 - d2 / 0.19)) / Math.sqrt(d2 + 0.0001)
    }
    shade[i] = 1.025 / (1 + 0.89 * Math.min(2.11, sum))
  }
  return shade
}

// A small repeatable weave in undeformed coordinates. Mip filtering keeps
// threads from crawling across the clothing as the camera moves away.
function weave() {
  const size = 256,
    data = new Uint8Array(size * size)
  let state = 6813
  const next = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5
  const fuzz = Float32Array.from({ length: 32 * 32 }, next)
  const warp = Float32Array.from({ length: size }, next)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const slub = fuzz[(x >> 3) + (y >> 3) * 32]
      const thread = ((x + y) & 3) < 2 ? 1 : -1
      data[y * size + x] = 128 + next() * 93 + thread * 24 + warp[y] * 31 + warp[x] * 28 + slub * 29
    }
  }
  const texture = new T.DataTexture(data, size, size, T.RedFormat)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.generateMipmaps = true
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  return texture
}

export function clothing(coverage = { value: 1 }, cap = { value: 0 }) {
  const material = new T.MeshLambertMaterial({ vertexColors: true })
  const map = weave()
  material.onBeforeCompile = (s) => {
    s.uniforms.avatarCoverage = coverage
    s.uniforms.hatShade = cap
    s.uniforms.weaveMap = { value: map }
    s.vertexShader =
      'attribute float finish; attribute vec2 eyeOffset; varying vec4 tailoring; varying vec2 gaze;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
       tailoring = vec4(position,finish);
       gaze=eyeOffset*.0625;
       // The upper lid follows the lowered gaze. The outer corners stay
       // against the sockets as the eye turns toward a low work surface.
       if(abs(gaze.y)>.01){
         float centre=1.-smoothstep(.005,.016,abs(abs(position.x)-.032));
         float upper=smoothstep(1.625,1.634,position.y);
         float dy=gaze.y*.001*centre*(.29+.43*upper);
         transformed.y+=dy;
         transformed.z+=abs(dy)*.22;
         tailoring.y+=dy;
       }else if(gaze.x>0. && position.y<1.582){
         float lower=1.-smoothstep(1.569,1.576,position.y);
         float dy=.001*gaze.x*lower*smoothstep(.005,.083,position.z);
         transformed.y-=dy;
         transformed.z-=.22*dy;
         tailoring.y-=dy;
       }`,
      )
    s.fragmentShader =
      'uniform float avatarCoverage, hatShade; uniform sampler2D weaveMap; varying vec4 tailoring; varying vec2 gaze;\n' +
      s.fragmentShader
        .replace(
          '#include <clipping_planes_fragment>',
          // A single screen-space dissolve preserves occlusion as the
          // camera moves through the backpack in a narrow space.
          `
        #include <clipping_planes_fragment>
        if(avatarCoverage < 1.){
          float threshold = fract(52.982 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056,.00583715))));
          if(threshold >= avatarCoverage) discard;
        }`,
        )
        .replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        vec3 p = tailoring.xyz;
        vec2 uv = vec2(p.x + .68*p.z, p.y + .33*p.z - .27*p.x);
        float weave = texture2D(weaveMap,uv*2.7).r - .5;
        // Static bind coordinates travel with the skinned mesh. Soft
        // edges keep fine marks stable when reduced to a few pixels.
        vec2 xy=vec2(abs(p.x),p.y);
        if(tailoring.w>3.5){
          // Follow the textile through arm bends. A second mesh here
          // would sink below the surface as the shirt creases.
          // Light and shadow flank each tuck. Their profile follows the
          // bind-space cut so the thread direction turns with each sleeve.
          float u=abs(p.x);
          float h=p.y;
          float side=sign(p.x);
          float turn=sin(27.*p.x+6.*h+9.*p.z);
          float drape=0.;
          if(tailoring.w<5.5){
            float chest=smoothstep(.82,1.02,h)*(1.-smoothstep(1.29,1.438,h));
            float seam=(u-.159-.35*(1.435-h)+.013*turn)*550.;
            float q=(h-1.085-1.09*u+.018*turn+.023*side)*33.;
            float q2=(h-.987-.237*u-.013*turn)*61.;
            float q3=(h-1.031-.36*u-.017*turn)*65.;
            float pinch=(u-.115-.017*sin(h*15.+3.*side))*49.;
            float fold=exp(-q*q)-1.24*exp(-(q-.916)*(q-.916));
            float hem=exp(-q2*q2)-1.41*exp(-(q2-1.)*(q2-1.));
            float hem2=exp(-q3*q3)-1.11*exp(-(q3-1.12)*(q3-1.12));
            float drop=exp(-pinch*pinch)-1.14*exp(-(pinch+.94)*(pinch+.94));
            drape=.144*chest*(fold*smoothstep(.046,.156,u)+.72*drop+.79*hem+.84*hem2);
            drape-=.13*exp(-seam*seam)*smoothstep(1.345,1.432,h);
          }else{
            float elbow=1.-smoothstep(.023,.141,abs(h-1.129));
            float tuck=(h-1.357+(u-.202)*.95+.012*sin(17.*p.z+side))*54.;
            float gather=sin(137.*h+49.*p.z+77.*u+side);
            drape=.086*gather*elbow+.215*(exp(-tuck*tuck)-1.25*exp(-(tuck-.93)*(tuck-.93)));
            drape-=.147*smoothstep(1.282,1.392,h)*(1.-smoothstep(.149,.182,u));
          }
          diffuseColor.rgb*=1.+drape;
          float y=abs(p.y-1.282);
          float aa=max(.00055,.56*fwidth(y));
          float band=1.-smoothstep(.0155-aa,.0155+aa,y);
          float hem=1.-smoothstep(.001-aa,.001+aa,abs(y-.0213));
          if(mod(tailoring.w,2.)<.5)
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.575,.498,.398)*(1.+drape),band*.91+hem*.52);
          diffuseColor.rgb*=1.+.433*weave;
        }else if(tailoring.w > 2.5){
          vec2 opening=(xy-vec2(.03167,1.62972))*1000.;
          vec2 eye=opening-vec2(sign(p.x)*gaze.x,gaze.y);
          float aa=clamp(length(fwidth(eye))*.326,.31,6.);
          float r=length(eye);
          float a=atan(eye.y,eye.x+.0001);
          float ray=(texture2D(weaveMap,vec2(a*.31831,r*.014)).r-.5)*.64+.16*sin(r*1.53+32.*a);
          float iris=1.-smoothstep(5.94-aa,5.94+aa,r);
          float pupil=smoothstep(2.52-aa,2.52+aa,r);
          float outer=smoothstep(4.47-aa,5.84+aa,r);
          vec3 brown=mix(vec3(.008,.005,.004),vec3(.111,.061,.032)*(1.+ray),pupil*(1.-.918*outer));
          float line=opening.x*opening.x*.0163;
          float lidHeight=opening.y+line-.49*gaze.y-.082*opening.x;
          float lid=smoothstep(1.7,4.41,lidHeight);
          float shadow=.54*smoothstep(-3.7,2.7,lidHeight);
          vec2 spot=eye-vec2(sign(p.x)*1.31,1.87);
          float glint=exp(-dot(spot,spot)/(.62+.073*aa))*.74/(1.+aa*aa*.22);
          float corner=smoothstep(5.2,15.2,abs(opening.x));
          vec3 white=mix(vec3(.352,.338,.329),vec3(.196,.113,.095),corner);
          float water=exp(-pow(abs(opening.y+3.5-.29*gaze.y)*1.6,2.));
          diffuseColor.rgb*=mix(mix(white,brown,iris),vec3(.056,.026,.021),lid)*(1.-shadow)+vec3(glint+.017*water);
        }else if(tailoring.w > 1.5) {
          float lift=clamp((p.y-1.55)/.23,0.,1.);
          vec2 scalp=p.xz+vec2(.009*lift,-.008);
          float azimuth=atan(scalp.x,scalp.y+(abs(scalp.y)<.00001?.00002:0.));
          float swept=azimuth+.63*lift+.094*sin(6.*azimuth-3.*lift);
          vec2 uvHair=vec2(swept*.318309886,lift*.049);
          float fine=texture2D(weaveMap,uvHair).r-.5;
          float coarse=texture2D(weaveMap,uvHair*vec2(.5,2.81)).r-.5;
          float strand=dot(vec2(fine,coarse),vec2(1.121,.742));
          diffuseColor.rgb*=max(.45,1.+strand*(1.-.69*smoothstep(.845,1.,lift)));
        } else if(tailoring.w > .5) {
          diffuseColor.rgb *= 1. + .059*weave;
          if(p.y>1.521){
            vec2 q=vec2(abs(p.x),p.y-1.6)*1000.;
            vec2 eye=q-vec2(32.,29.);
            float aa=clamp(length(fwidth(q))*.34,.35,6.);
            float spread=smoothstep(.057,.084,p.z);
            vec2 cheek=(q-vec2(46.,8.))*vec2(.038,.055);
            vec2 nose=(q-vec2(0.,-4.))*vec2(.075,.13);
            vec2 corner=(q-vec2(22.3,-23.2))*vec2(.4,.56);
            // The opening curves up towards the mouth corners.
            float a=q.x/23.;
            float m=q.y+26.-2.3*a*a-.56*a*sign(p.x);
            float width=max(0.,1.-a*a);
            float gap=max(0.,gaze.x)*width*sqrt(width);
            float aperture=m;
            m+=clamp(-m,0.,gap);
            float cupid=1.6*exp(-((q.x-5.4)*(q.x-5.4)*.058564))-.39*exp(-q.x*q.x*.21);
            float top=(4.58+cupid)*width;
            float bottom=-6.1*width;
            float lip=(1.-smoothstep(top-.73-aa,top+.91+aa,m))*smoothstep(bottom-.7-aa,bottom+.6+aa,m)*(1.-smoothstep(.91,1.07,a));
            float line=(1.-smoothstep(.03,1.04+aa,abs(m)))*(1.-smoothstep(.75,1.09,a));
            float hollow=exp(-dot(corner,corner));
            float blush=exp(-dot(cheek,cheek));
            float flush=exp(-dot(nose,nose));
            vec2 nostril=(q-vec2(8.85,-6.34-.08*(q.x-8.85)))*vec2(.32,.69);
            float arch=(eye.y-7.65+.021*eye.x*eye.x-.06*eye.x)*.67;
            float fold=exp(-arch*arch-eye.x*eye.x*.0045);
            float hollowEye=exp(-dot(eye*vec2(.041,.077),eye*vec2(.041,.077)));
            float bag=eye.y+7.2-.012*eye.x*eye.x;
            float underEye=exp(-bag*bag*.223-eye.x*eye.x*.0042);
            float crease=exp(-pow(abs((q.x-13.+q.y*.476)*.29),2.)-pow(abs((q.y+11.)*.102),2.));
            float shade=.283*hollowEye+.217*fold+.693*exp(-dot(nostril,nostril))+.23*hollow+.101*underEye+.099*crease;
            float stubble=texture2D(weaveMap,p.xy*3.1).r-.5;
            vec3 hue=vec3(.052,-.104,-.059)*blush+vec3(.074,-.087,-.044)*flush+vec3(.051,-.061,-.021)*hollowEye;
            diffuseColor.rgb*=1.+spread*(hue-shade+.159*stubble);
            diffuseColor.rgb*=mix(vec3(1.),vec3(1.085,.647,.702)*(.807+.226*smoothstep(.2,2.7,-m)),lip*spread);
            diffuseColor.rgb*=1.-spread*.542*line;
            if(gap>0.){
              float apertureMask=(1.-smoothstep(-aa,aa,aperture))*smoothstep(-gap-aa,-gap+aa,aperture);
              float teeth=smoothstep(-2.68,-1.49,aperture)*smoothstep(3.65,6.7,gap);
              vec3 cavity=vec3(.026,.006,.006)+teeth*vec3(.216,.191,.17);
              diffuseColor.rgb=mix(diffuseColor.rgb,cavity,apertureMask*spread*smoothstep(.0,1.9,gap));
            }
            // Ear cartilage and soft shadow from the jaw.
            float ear=smoothstep(.07,.081,xy.x)*(1.-smoothstep(.013,.027,abs(p.z)));
            diffuseColor.rgb*=vec3(1.)+ear*vec3(.018,-.238,-.194);
          }
        } else {
          diffuseColor.rgb *= 1. + weave * .421;
        }
        float shade = smoothstep(1.565,1.66,p.y) * (1. - smoothstep(1.67,1.685,p.y));
        diffuseColor.rgb *= 1. - .43*hatShade*shade*smoothstep(.03,.081,p.z);
      `,
        )
        .replace(
          '#include <envmap_fragment>',
          `
        #include <envmap_fragment>
        float rim = 1. - abs(dot(normal,normalize(vViewPosition)));
        vec3 root=sqrt(max(vec3(0.),outgoingLight));
        outgoingLight += min(root*.092,vec3(.061)) * rim*rim;
        // Broad, low-energy highlights from overhead light. Preserve
        // skin tint in shadows and keep the sheen relative to the light
        // already falling on the surface, including outdoor night walks.
        vec3 n=inverseTransformDirection(normal,viewMatrix);
        vec3 v=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
        float halfway=max(dot(n,normalize(v+vec3(.342,.913,.378))),0.);
        if(tailoring.w>.5&&tailoring.w<1.5){
          float gloss=.83*pow(halfway,27.)+.17*pow(halfway,8.);
          vec3 bounce=vec3(.071,.086,.102)*gloss;
          float tilt=clamp(dot(n,vec3(.34,.63,.124)),-.5,.64);
          vec3 wrap=vec3(.029,.007,.003)*(1.-tilt);
          // Soft fill from the lower half-space. Limit highlights on
          // faces in direct sun and on the lower edge of the nose.
          float face=smoothstep(1.514,1.551,p.y)*smoothstep(.037,.082,p.z);
          float underNose=exp(-pow(abs((p.y-1.594)*140.),2.)-pow(abs(p.x*64.),2.));
          float floorLight=face*max(-n.y,0.)*(.051+.172*underNose);
          outgoingLight=outgoingLight*(1.+.13*tilt)+root*(bounce+wrap+diffuseColor.rgb*floorLight);
          outgoingLight/=1.+.131*face*max(vec3(0.),outgoingLight-.29);
        }else if(tailoring.w>1.5&&tailoring.w<2.5){
          float band=pow(halfway,12.);
          outgoingLight+=min(root,vec3(.17))*vec3(.094,.108,.119)*band;
        }
      `,
        )
  }
  material.addEventListener('dispose', () => map.dispose())
  return material
}
