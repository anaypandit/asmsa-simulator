import * as T from 'three'
import { shadeVolume, ambientShader } from './occlusion.js'
import { surface as ground, lamps } from './campus.js'
import { world, cabAxis, cicAxis, officeLights } from './layout.js'
import { paint } from './paint.js'
import { stairPoint, stepLights, plazaPoint, wallSpots } from './cic-plaza.js'
import { cicSign } from './landings.js'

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
  for (const [x, z, , , kind] of lamps) {
    if (kind === 'lot') fixture(x + 0.83, z - 0.1, ground(x, z) + 3.81, 12.65, 2.01)
    else if (kind === 'planter') fixture(x, z, ground(x, z) + 1.79, 5.16, 1.087)
    else fixture(x, z, ground(x, z) + (kind ? 2.22 : 2.72), kind ? 6.84 : 9.8, kind ? 1.25 : 1.63)
  }
  fixture(150.68, 12.083, -10.62, 16.34, 1.695)
  for (const z of [-2.35, 0, 2.35]) fixture(-0.05, z, 2.35, 8.8, 0.59)
  for (const sign of [-1, 1]) {
    fixture(-4.89, sign * 8.62, 1.28, 3.98, 1.88)
    fixture(-6.28, sign * 14.68, 5.24, 5.09, 1.09)
    fixture(-4.83, sign * 17.81, 3.11, 4.46, 1.45)
    fixture(-81.65, sign * 21.43, 9.59, 4.16, 1.76)
    fixture(-80.911, sign * 16.413, 8.55, 4.93, 0.72)
    for (const z of [2.5, 5.4]) fixture(-41.63, sign * z, 11.36, 9.48, 1.17)
  }
  for (const z of [-19, -12, -6, 6, 12, 19]) fixture(-2.45, z, 1.8, 6.61, 0.85)
  for (const x of [-14.9, -33, -59, -72]) {
    for (const z of [-11, 11]) fixture(x, z, 9, 9.6, 0.77)
  }
  for (const z of [-4, 4]) fixture(-42.54, z, 9.5, 8, 0.77)
  fixture(-2.62, 33.2, 5.42, 5.61, 0.79)
  fixture(39.4, -6.8, 2.23, 5.14, 0.68)
  for (const u of [-12.6, -7.1, -2.6, 2.5, 7.8, 12.4]) {
    for (const side of [-1, 1]) {
      const [x, z] = world(cabAxis, u, side * 6.06)
      fixture(x, z, 7.36, 6.65, 0.819)
      fixture(x, z, ground(x, z) + 1.63, 7.42, 0.63)
    }
  }
  for (const [x, z, y] of officeLights) {
    fixture(x, z, y, 3.376, 1.947)
    fixture(x, z, y - 2.95, 8.06, 0.93)
  }
  // Broad light pools on the lawn and walks in the school's evening views.
  for (const [x, z] of [
    [16.03, 13.35],
    [23.19, 9.352],
    [29.588, 15.577],
    [21.341, 15.539],
  ])
    fixture(x, z, ground(x, z) + 1.108, 12.336, 1.029)
  // Lawn spilling down to Pine, the low stone return, and the foot
  // of the crossing are visible in the school's second evening view.
  for (const [u, v] of [
    [9.133, 11.66],
    [-4.75, 16.175],
    [2.507, 12.786],
    [14.63, 17.364],
    [-4.43, 22.79],
  ]) {
    const [x, z] = world(cabAxis, u, v)
    fixture(x, z, ground(x, z) + 1.369, 14.072, 1.154)
  }
  fixture(-5.2, 46.914, -2.227, 13.211, 1.858)
  fixture(-16.5, 52.417, -1.479, 11.428, 1.139)
  for (const [x, z] of [
    [12.43, 26.57],
    [18.17, 21.03],
    [23.2, 17.04],
    [28.18, 15.45],
    [31, 21.5],
  ]) {
    fixture(x, z, 2.14, 11.13, 1.47)
  }
  for (const x of [1.25, 4.39, 7.2]) fixture(x, 46.93, -1.825, 5.16, 1.113)
  for (const x of [1.02, 4.191]) fixture(x, 28.092, 1.997, 4.575, 1.003)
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
  for (const l of stepLights) {
    const [x, z] = stairPoint(l.u + 0.19, l.v)
    fixture(x, z, l.y, 0.958, 1.74)
  }
  for (const angle of [-0.421, 0.135]) {
    for (const r of [7.69, 8.44, 9.18]) {
      const [x, z] = plazaPoint(r, angle)
      fixture(x, z, -12.147 - (r - 7.39) * 0.427, 0.977, 1.83)
    }
  }
  // A warm linear light at the end of the upper gallery grazes
  // the ribbed wall. Small downlights illuminate the recessed offices.
  for (const u of [-3.7, 0.23, 4.18, 8.06, 11.66]) {
    const [x, z] = world(cicAxis, u, -10.39)
    fixture(x, z, -8.43, 4.34, 1.382)
  }
  for (const u of [17.76, 19.51]) {
    const [x, z] = world(cicAxis, u, -9.574)
    fixture(x, z, -4.215, 4.164, 2.86)
  }
  for (const v of [-5.51, 1.11, 6.26, 13.59, 18.7]) {
    const [x, z] = world(cicAxis, 18.73, v)
    fixture(x, z, -5.56, 3.375, 1.381)
    fixture(x, z, -8.51, 2.739, 0.689)
  }
  for (const offset of wallSpots) {
    const [x, z] = world(cicSign, offset, 0.57)
    fixture(x, z, -13.12, 1.857, 0.781)
  }
  const map = new T.DataTexture(bytes, w, h, T.RGBAFormat)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

export function evening(scene, compact, actor) {
  const mass = { value: shadeVolume(compact) }
  const visibility = ambientShader(compact)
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
  for (const [x, z, , , compact] of lamps) {
    const flare = new T.Sprite(luminous)
    if (compact === 'lot') flare.position.set(x + 0.83, ground(x, z) + 6.091, z - 0.1)
    else if (compact === 'planter') flare.position.set(x, ground(x, z) + 2.261, z)
    else
      flare.position.set(
        x,
        ground(x, z) + (compact === 'flare' ? 3.346 : compact === 'disk' ? 3.16 : compact ? 2.634 : 4.26),
        z,
      )
    flare.scale.setScalar(compact === 'tube' || compact === 'planter' ? 1.822 : compact ? 3.18 : 5.37)
    lights.add(flare)
  }
  const white = luminous.clone()
  white.map = paint(128, 128, (g, w) => {
    const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [t, c] of [
      [0, '#fffefdff'],
      [0.072, '#eff6ffef'],
      [0.173, '#dfe8ff89'],
      [0.373, '#cadfff31'],
      [0.75, '#bbddff0c'],
      [1, '#d4f3ff00'],
    ])
      gradient.addColorStop(t, c)
    g.fillStyle = gradient
    g.fillRect(0, 0, w, w)
    // A small radial star under the white eave lights in photographs.
    g.translate(w / 2, w / 2)
    for (let j = 0; j < 8; j++) {
      const beam = g.createLinearGradient(0, 0, 58, 0)
      beam.addColorStop(0, '#fff')
      beam.addColorStop(0.29, '#c8e6ff65')
      beam.addColorStop(1, '#bae1ff00')
      g.fillStyle = beam
      g.beginPath()
      g.moveTo(4, -2.34)
      g.lineTo(61, 0)
      g.lineTo(4, 2.34)
      g.fill()
      g.rotate(Math.PI / 4)
    }
  })
  for (const [x, z, y] of officeLights) {
    const flare = new T.Sprite(white)
    flare.position.set(x, y - 0.118, z)
    flare.scale.setScalar(y > 3 ? 4.167 : 1.367)
    lights.add(flare)
  }
  // The three lamps point up the sign. Restrict their strongest
  // component to the front masonry so the roadway stays dark.
  const wallWash = `
    vec2 local=footPoint.xz-vec2(${cicSign.x},${cicSign.z});
    vec2 across=vec2(${Math.cos(cicSign.a)},${-Math.sin(cicSign.a)});
    float x=dot(local,across);
    float h=max(0.,footPoint.y+13.114);
    float litFace=smoothstep(.61,.87,dot(worldFacing.xz,vec2(-across.y,across.x)));
    float spread=.486+h*.488;
    float field=0.;
    ${wallSpots.map((u) => `field+=exp(-.876*pow(abs(x-(${u}))/spread,2.));`).join('\n')}
    outgoingLight+=diffuseColor.rgb*vec3(1.15,.916,.394)*litFace*poolPower*
                     field*1.937/(.972+h*h*1.845);
  `
  const seen = new Set()
  scene.traverse((o) => {
    const m = o.material
    if (
      !m?.isMeshLambertMaterial ||
      m.transparent ||
      (m.alphaTest && !m.userData.lettering && !m.userData.openCrown) ||
      m.userData.excludeLighting ||
      seen.has(m)
    )
      return
    seen.add(m)
    const install = m.onBeforeCompile,
      key = m.customProgramCacheKey()
    m.customProgramCacheKey = () =>
      key + '-light-field-' + Number(compact) + (m.userData.nameWall ? '-wall' : '')
    m.onBeforeCompile = (shader) => {
      install.call(m, shader)
      shader.uniforms.massMap = mass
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
        visibility +
        'uniform float poolPower; uniform sampler2D poolMap;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
      vec3 worldFacing=inverseTransformDirection(normal,viewMatrix);
      float available=visibility(footPoint,worldFacing);
      outgoingLight*=mix(vec3(.96,.98,1.02),vec3(1.),available)*available;
      if(poolPower>.001) {
        vec4 lit=texture2D(poolMap,footPoint.xz/vec2(416.,288.)+.5);
        float storey=footPoint.y-(lit.a*255.-128.)*.2;
        float a=mix(lit.r,lit.g,smoothstep(0.,4.,storey));
        float warm=mix(a,lit.b,smoothstep(4.,11.,storey))*(1.-smoothstep(11.,17.,storey));
        float office=(1.-smoothstep(21.,37.,length(footPoint.xz-vec2(14.,30.))));
        vec3 lamp=mix(vec3(1.27,.76,.334),vec3(1.11,.94,.67),office);
        // Pavement and turf receive a broad pool of bounced light, while
        // vertical brick and guardrails stay darker between the fixtures.
        float groundFacing=smoothstep(.62,.934,worldFacing.y);
        float directed=mix(1.,mix(.54,1.073,groundFacing),office);
        outgoingLight+=diffuseColor.rgb*warm*poolPower*lamp*directed;
        ${m.userData.nameWall ? wallWash : ''}
      }
      #include <opaque_fragment>`,
        )
      if (!m.userData.avatar) actor?.install(shader)
    }
  })
  return (value) => {
    if (value > 0.001 && !field.value) field.value = nightMap()
    strength.value = value
    white.opacity = value
    luminous.opacity = value
    lights.visible = value > 0.001
  }
}
