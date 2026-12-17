import * as T from 'three'
import { ground, lamps } from './campus.js'
import { world, cabAxis, cicAxis } from './layout.js'
import { paint } from './paint.js'

// Soft pools of light for the paths, entrance recesses and roof overhangs.
// A single texture stores illumination at three heights and the local grade.
// This avoids dozens of full-screen point lights on phones.
function nightMap() {
  const w = 832,
    h = 576
  const bytes = new Uint8Array(w * h * 4)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const y = ground((i + 0.5) * 0.5 - 208, (j + 0.5) * 0.5 - 144)
      bytes[4 * (j * w + i) + 3] = Math.max(0, Math.min(255, Math.round(128 + y * 5)))
    }
  function fixture(x, z, y, r, power) {
    const ox = (x + 208) * 2 - 0.5,
      oz = (z + 144) * 2 - 0.5
    const radius = r * 2
    const limit = radius * radius
    for (let j = Math.max(0, Math.floor(oz - radius)); j < Math.min(h, oz + radius); j++) {
      for (let i = Math.max(0, Math.floor(ox - radius)); i < Math.min(w, ox + radius); i++) {
        const range = (i - ox) ** 2 + (j - oz) ** 2
        if (range >= limit) continue
        const k = 4 * (j * w + i)
        const base = (bytes[k + 3] - 128) / 5
        const f = 1 - range / limit
        for (let m = 0; m < 3; m++) {
          const v = base + (m === 2 ? 11 : m * 4)
          const gain = (power * f * f) / (1 + ((v - y) / 3.9) ** 2)
          bytes[k + m] = Math.min(255, Math.round(bytes[k + m] + gain * 101))
        }
      }
    }
  }
  for (const [x, z] of lamps) fixture(x, z, ground(x, z) + 2.72, 9.8, 1.63)
  for (const z of [-2.35, 0, 2.35]) fixture(-0.05, z, 2.35, 9.4, 1.14)
  for (const z of [-19, -12, -6, 6, 12, 19]) fixture(-2.45, z, 1.8, 6.61, 0.85)
  for (const x of [-14.9, -33, -59, -72]) {
    for (const z of [-11, 11]) fixture(x, z, 9, 9.6, 0.77)
  }
  for (const z of [-4, 4]) fixture(-42.54, z, 9.5, 8, 0.77)
  for (const u of [-12.6, -7.1, -2.6, 2.5, 7.8, 12.4]) {
    for (const side of [-1, 1]) {
      const [x, z] = world(cabAxis, u, side * 6.06)
      fixture(x, z, 7.36, 6.65, 1.51)
      fixture(x, z, ground(x, z) + 1.63, 7.42, 0.63)
    }
  }
  for (const [x, z] of [
    [2.8, 36.6],
    [2.28, 42.3],
    [29.5, 21.1],
    [19.7, 25.9],
  ])
    fixture(x, z, 7.86, 6.4, 1.8)
  for (const [x, z, y] of [
    [34, -9, 2],
    [40, -9, 2],
    [14, -29, 2],
    [25, -25, 2],
    [96, 63, -8],
    [101, 62, -8],
    [91, 68, -8],
  ])
    fixture(x, z, y, 9.4, 1.66)
  for (const u of [-8, -3, 2, 7.8, 12.53]) {
    const [x, z] = world(cicAxis, u, -18)
    fixture(x, z, -10.8, 9.4, 1.86)
  }
  const map = new T.DataTexture(bytes, w, h, T.RGBAFormat)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

export function evening(scene) {
  const strength = { value: 0 },
    field = { value: null }
  const lights = new T.Group()
  scene.add(lights)
  const texture = paint(128, 128, (g) => {
    const halo = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [r, c] of [
      [0, '#fff4d3ef'],
      [0.12, '#ffe0a493'],
      [0.27, '#ffcf883a'],
      [0.55, '#ffbc6f13'],
      [1, '#ffbd6900'],
    ])
      halo.addColorStop(r, c)
    g.fillStyle = halo
    g.fillRect(0, 0, 128, 128)
  })
  const luminous = new T.SpriteMaterial({
    map: texture,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    fog: true,
  })
  for (const [x, z] of lamps) {
    const flare = new T.Sprite(luminous)
    flare.position.set(x, ground(x, z) + 4.26, z)
    flare.scale.setScalar(5.37)
    lights.add(flare)
  }
  const seen = new Set()
  scene.traverse((o) => {
    const m = o.material
    if (
      !m?.isMeshLambertMaterial ||
      m.transparent ||
      m.alphaTest ||
      m.userData.excludeLighting ||
      seen.has(m)
    )
      return
    seen.add(m)
    const install = m.onBeforeCompile,
      key = m.customProgramCacheKey()
    m.customProgramCacheKey = () => key + '-light-field'
    m.onBeforeCompile = (shader) => {
      install.call(m, shader)
      shader.uniforms.poolPower = strength
      shader.uniforms.poolMap = field
      const pos = 'varying vec3 footPoint;\n'
      shader.vertexShader =
        pos +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
      #include <project_vertex>
      vec4 footLocal=vec4(transformed,1.);
      #ifdef USE_INSTANCING
       footLocal=instanceMatrix*footLocal;
      #endif
      footPoint=(modelMatrix*footLocal).xyz;`,
        )
      shader.fragmentShader =
        pos +
        'uniform float poolPower; uniform sampler2D poolMap;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
      if(poolPower>.001) {
        vec4 lit=texture2D(poolMap,footPoint.xz/vec2(416.,288.)+.5);
        float storey=footPoint.y-(lit.a*255.-128.)*.2;
        float a=mix(lit.r,lit.g,smoothstep(0.,4.,storey));
        float warm=mix(a,lit.b,smoothstep(4.,11.,storey))*(1.-smoothstep(11.,17.,storey));
        outgoingLight+=diffuseColor.rgb*warm*poolPower*vec3(1.27,.76,.334);
      }
      #include <opaque_fragment>`,
        )
    }
  })
  return (value) => {
    if (value > 0.001 && !field.value) field.value = nightMap()
    strength.value = value
    luminous.opacity = value
    lights.visible = value > 0.001
  }
}
