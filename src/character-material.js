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
      'attribute float finish; varying vec4 tailoring;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
       tailoring = vec4(position,finish);`,
      )
    s.fragmentShader =
      'uniform float avatarCoverage, hatShade; uniform sampler2D weaveMap; varying vec4 tailoring;\n' +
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
        if(tailoring.w > 2.5){
          vec2 eye=(xy-vec2(.0318,1.6296))*1000.;
          float aa=clamp(length(fwidth(eye))*.32,.54,7.);
          float r=length(eye);
          float iris=1.-smoothstep(5.38-aa,5.38+aa,r);
          vec3 brown=mix(vec3(.013,.008,.006),vec3(.115,.054,.022),smoothstep(2.4,3.5,r)*(1.-smoothstep(4.3,5.4,r)));
          float line=abs(eye.x)*abs(eye.x)*.018;
          float lid=smoothstep(1.1,3.7,eye.y+line);
          float glint=exp(-dot(eye-vec2(sign(p.x)*1.44,1.59),eye-vec2(sign(p.x)*1.44,1.59))/(.8+.17*aa));
          vec3 white=vec3(.629,.58,.55)*(1.-.28*abs(eye.x)/15.);
          diffuseColor.rgb*=mix(mix(white,brown,iris),vec3(.029,.014,.011),lid)+vec3(.73)*glint;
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
          diffuseColor.rgb *= 1. + .134*weave;
          if(p.y>1.535&&p.z>.057){
            vec2 cheek=(xy-vec2(.046,1.607))*vec2(44.,69.);
            vec2 lip=vec2(xy.x,xy.y-1.5754-.0034*pow(xy.x/.023,2.))*vec2(52.,170.);
            vec2 socket=(xy-vec2(.032,1.63))*vec2(44.,100.);
            vec2 nostril=(xy-vec2(.0086,1.5937))*vec2(319.,568.);
            float spread=smoothstep(.058,.085,p.z);
            float blush=exp(-dot(cheek,cheek)),mouth=exp(-dot(lip,lip));
            vec3 flush=vec3(.103,-.219,-.12)*blush+vec3(.053,-.47,-.235)*mouth;
            float shade=.424*exp(-dot(socket,socket))+.829*exp(-dot(nostril,nostril));
            diffuseColor.rgb*=vec3(1.)+(flush-shade)*spread;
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
