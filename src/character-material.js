import * as T from 'three'

// Approximate nearby solid angles in the bind pose. Baking once per
// vertex adds contact shadows under straps, under the chin and between
// garments without rebuilding the exterior shadow map while walking.
export function garmentShade(geometry) {
  const { position, normal } = geometry.attributes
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
       gaze=eyeOffset*.0625;`,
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
          float y=abs(p.y-1.282);
          float aa=max(.00055,.56*fwidth(y));
          float band=1.-smoothstep(.0155-aa,.0155+aa,y);
          float hem=1.-smoothstep(.001-aa,.001+aa,abs(y-.0213));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.597,.524,.427),band*.91+hem*.52);
          diffuseColor.rgb*=1.+.66*weave;
        }else if(tailoring.w > 2.5){
          vec2 opening=(xy-vec2(.03162,1.62998))*1000.;
          vec2 eye=opening-vec2(sign(p.x)*gaze.x,gaze.y);
          float aa=clamp(length(fwidth(eye))*.326,.31,6.);
          float r=length(eye);
          float a=atan(eye.y,eye.x+.0001);
          float ray=(texture2D(weaveMap,vec2(a*.31831,r*.014)).r-.5)*.64+.16*sin(r*1.53+32.*a);
          float iris=1.-smoothstep(5.77-aa,5.77+aa,r);
          float pupil=smoothstep(2.42-aa,2.42+aa,r);
          float outer=smoothstep(4.28-aa,5.67+aa,r);
          vec3 brown=mix(vec3(.008,.005,.004),vec3(.111,.061,.032)*(1.+ray),pupil*(1.-.918*outer));
          float line=opening.x*opening.x*.0183;
          float lid=smoothstep(2.66,5.25,opening.y+line-.27*gaze.y);
          float shadow=.37*smoothstep(-4.4,3.5,opening.y+line-.27*gaze.y)-.025;
          vec2 spot=eye-vec2(sign(p.x)*1.54,1.53);
          float glint=exp(-dot(spot,spot)/(.936+.12*aa));
          vec3 white=mix(vec3(.554,.53,.512),vec3(.415,.305,.276),smoothstep(7.,17.,abs(opening.x)));
          diffuseColor.rgb*=mix(mix(white,brown,iris),vec3(.081,.043,.034),lid)*(1.-shadow)+vec3(.99)*glint;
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
            float m=q.y+26.-3.2*a*a;
            float width=max(0.,1.-a*a);
            float cupid=1.6*exp(-((q.x-5.4)*(q.x-5.4)*.058564))-.39*exp(-q.x*q.x*.21);
            float top=(4.58+cupid)*width;
            float bottom=-6.1*width;
            float lip=(1.-smoothstep(top-.73-aa,top+.91+aa,m))*smoothstep(bottom-.7-aa,bottom+.6+aa,m)*(1.-smoothstep(.91,1.07,a));
            float line=(1.-smoothstep(.03,1.04+aa,abs(m)))*(1.-smoothstep(.75,1.09,a));
            float hollow=exp(-dot(corner,corner));
            float blush=exp(-dot(cheek,cheek));
            float flush=exp(-dot(nose,nose));
            vec2 nostril=(q-vec2(8.85,-6.34-.08*(q.x-8.85)))*vec2(.32,.69);
            float arch=(eye.y-8.1+.022*eye.x*eye.x)*.71;
            float fold=exp(-arch*arch-eye.x*eye.x*.0045);
            float hollowEye=exp(-dot(eye*vec2(.041,.077),eye*vec2(.041,.077)));
            float shade=.208*hollowEye+.117*fold+.789*exp(-dot(nostril,nostril))+.32*hollow;
            float stubble=texture2D(weaveMap,p.xy*2.2).r-.5;
            vec3 hue=vec3(.026,-.169,-.09)*blush+vec3(.082,-.139,-.103)*flush+vec3(.018,-.064,-.02)*hollowEye;
            diffuseColor.rgb*=1.+spread*(hue-shade+.119*stubble);
            diffuseColor.rgb*=mix(vec3(1.),vec3(1.015,.642,.643)*(.79+.16*smoothstep(.2,2.7,-m)),lip*spread);
            diffuseColor.rgb*=1.-spread*.737*line;
            // Ear cartilage and soft shadow from the jaw.
            float ear=smoothstep(.07,.081,xy.x)*(1.-smoothstep(.013,.027,abs(p.z)));
            diffuseColor.rgb*=vec3(1.)+ear*vec3(.018,-.238,-.194);
          }
        } else {
          diffuseColor.rgb *= 1. + weave * .715;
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
        outgoingLight += min(sqrt(max(vec3(0.),outgoingLight))*.092,vec3(.061)) * rim*rim;
      `,
        )
  }
  material.addEventListener('dispose', () => map.dispose())
  return material
}
