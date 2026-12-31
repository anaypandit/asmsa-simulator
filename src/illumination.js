import * as T from 'three'
import { lampBase, lampLens } from './apron-fixtures.js'
import { shadeVolume, ambientShader } from './occlusion.js'
import { surface as ground, lamps } from './campus.js'
import { world, cabAxis, cicAxis, officeLights } from './layout.js'
import { paint } from './paint.js'
import { stairPoint, stepLights, bayLightHousings, wallSpots } from './cic-plaza.js'
import { officeLights as clerestories, officeSill, officeHead, cicDoorLine } from './cic-lobby.js'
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
    else if (kind === 'planter') fixture(x, z, lampBase + 1.79, 5.16, 1.087)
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
  // The school's winter view shows the flagpoles and the planting
  // bank illuminated from below. Approximate the spill at the grade,
  // shrub and crown samples without introducing extra scene lights.
  fixture(-2.62, 33.2, 5.42, 6.412, 1.488)
  fixture(-4.221, 26.565, 3.251, 8.337, 2.472)
  fixture(-4.778, 33.693, 1.301, 8.219, 2.19)
  fixture(-6.766, 36.901, 7.251, 9.816, 2.763)
  fixture(-8.432, 37.995, 10.284, 6.516, 1.897)
  fixture(-7.723, 28.219, 5.376, 7.39, 2.061)
  fixture(1.478, 24.668, 1.23, 7.322, 1.537)
  fixture(39.4, -6.8, 2.23, 5.14, 0.68)
  for (const u of [-12.6, -7.1, -2.6, 2.5, 7.8, 12.4]) {
    for (const side of [-1, 1]) {
      const [x, z] = world(cabAxis, u, side * 6.06)
      fixture(x, z, 7.36, 6.65, 0.819)
      fixture(x, z, ground(x, z) + 1.63, 7.42, 0.63)
    }
  }
  for (const [x, z, y] of officeLights) {
    const low = y < 4
    fixture(x, z, y, low ? 2.72 : 3.61, low ? 1.67 : 1.964)
    fixture(x, z, y - (low ? 1.42 : 2.95), low ? 5.172 : 8.06, low ? 0.67 : 0.93)
  }
  // The bank beyond the flags is lit from below, with foliage
  // visible above the entrance in the evening photographs.
  fixture(-9.737, 38.72, 5.58, 8.37, 2.05)
  fixture(-4.723, 33.91, 2.394, 7.25, 1.472)
  fixture(25.63, 17.57, 5.872, 6.84, 0.791)
  fixture(22.531, 18.96, 1.68, 6.41, 1.616)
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
  // The uphill crossing and the edge of the drive are lit in the
  // winter street view. The broad spill also reaches the utility pole.
  for (const [x, z, y, r, p] of [
    [-6.44, 46.16, 2.12, 10.499, 2.815],
    [-9.15, 49.12, -2.22, 8.997, 2.84],
    [-4.67, 51.17, -3.37, 7.96, 2.686],
    [6.924, 47.471, -3.647, 5.427, 2.767],
    [37.84, 54.921, -6.112, 14.839, 1.926],
    [25.69, 58.037, -5.797, 13.1, 2.34],
    [14.279, 54.73, -4.579, 10.63, 1.839],
  ])
    fixture(x, z, y, r, p)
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
  for (const {
    lamp: [x, y, z],
  } of bayLightHousings)
    fixture(x, z, y, 0.791, 1.31)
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
  // The elevated photograph shows warm light reaching the brick
  // below the five gallery bays and a wider pool across the avenue.
  // These represent spilled light, not surveyed pole positions.
  for (const v of [-7.1, -3.8, 0.19, 3.92, 7.59, 11.43, 15.34, 18.77]) {
    const [x, z] = world(cicAxis, 21.463, v)
    fixture(x, z, -9.39, 5.537, 1.622)
  }
  const [u, v] = world(cicAxis, 30.74, -1.98)
  fixture(u, v, ground(u, v) + 1.431, 11.746, 1.767)
  for (const z of [-9.566, -13.279]) {
    const [x, y] = world(cicAxis, 20.92, z)
    fixture(x, y, ground(x, y) + 1.074, 5.617, 1.797)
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
    spotPower = { value: 0 },
    dormancy = { value: 0 },
    lawnDay = { value: 1 },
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
    else if (compact === 'planter') flare.position.set(x, lampBase + lampLens, z)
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
  // Draw the corona just in front of the emitter housing. Keep
  // depth testing so a wall or canopy still hides the distant light.
  white.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      'gl_Position = projectionMatrix * mvPosition;',
      `
      mvPosition.xyz*=1.-min(.07,.237/max(.1,-mvPosition.z));
      gl_Position = projectionMatrix * mvPosition;
    `,
    )
  }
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
    // The front and lower wall lamps have smaller coronas than the
    // lights seen against the dark sky across Pine Street.
    flare.scale.setScalar(y < 4 ? 2.144 : y < 7.1 ? 3.497 : 5.155)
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
    float spread=.538+h*.552;
    float field=0.;
    ${wallSpots.map((u) => `field+=exp(-.876*pow(abs(x-(${u}))/spread,2.));`).join('\n')}
    outgoingLight+=diffuseColor.rgb*vec3(1.15,.872,.187)*litFace*spotPower*
                     field*2.39/(.972+h*h*1.34);
  `
  // The 50 cm light map cannot resolve these small lamps. Shade
  // their nearby concrete using the actual socket centers.
  const stepWash = bayLightHousings
    .map(
      ({ lamp }) => `
    {
      vec3 d=footPoint-vec3(${lamp.map((p) => p.toFixed(5)).join(',')});
      float gap=dot(d,d);
      float fade=max(0.,1.-gap*2.4);
      outgoingLight+=diffuseColor.rgb*vec3(1.84,.853,.202)*spotPower*
                       fade*fade*.075/(.023+gap);
    }
  `,
    )
    .join('\n')
  // Mirror the five high office windows onto the metal underside of
  // the projecting hall. Roughness increases with the reflected path.
  const canopy = `
    if(worldFacing.y<-.92){
      vec2 span=vec2(${Math.cos(cicAxis.a)},${-Math.sin(cicAxis.a)});
      mat2 localFrame=mat2(span.x,-span.y,span.y,span.x);
      vec2 point=localFrame*(footPoint.xz-vec2(${cicAxis.x}.,${cicAxis.z}.));
      vec3 sight=normalize(footPoint-cameraPosition);
      vec2 direction=localFrame*sight.xz;
      float travel=(${cicDoorLine}-point.y)/max(.001,direction.y);
      float h=footPoint.y-sight.y*travel+206.;
      float u=point.x+direction.x*travel;
      float mask=smoothstep(.06,.22,direction.y)*smoothstep(.0,.41,travel);
      float blur=.09+.028*max(0.,travel);
      float arc=0.;
      ${clerestories.map(([left, right]) => `arc+=1.-smoothstep(${(right - left) * 0.5}-blur,${(right - left) * 0.5}+blur,abs(u-(${(left + right) * 0.5})));`).join('\n')}
      float band=smoothstep(${officeSill}-blur,${officeSill}+blur,h)*(1.-smoothstep(${officeHead}-blur,${officeHead}+blur,h));
      float pane=1.-smoothstep(1.66,2.01,abs(u-15.172));
      pane*=smoothstep(195.08,195.49,h)*(1.-smoothstep(198.12,198.33,h));
      float light=mask*max(pane*.65,band*arc);
      float rim=exp(-9.*abs(point.y+15.155))+exp(-9.*abs(point.x-17.17));
      outgoingLight+=vec3(.161,.072,.011)*spotPower*(.982*light+1.82*rim);
    }
  `
  // Broad amber reflection over the avenue in the elevated view.
  // Its brightest part lies on the road, with a short, dimmer skirt
  // on the walk. Keep the street photograph's overcast appearance.
  const [streetX, streetZ] = world(cicAxis, 30.07, 1.08)
  const streetHeight = ground(streetX, streetZ)
  const [endX, endZ] = world(cicAxis, 18.229, -9.747)
  // A rough reflection of the light from the long, stepped frontage.
  // The view and the pavement normal determine where a highlight falls.
  // The neutral asphalt mask comes from the pavement finish shader.
  // Scattered light through the open crown over the lawn. The wall
  // and brick piers still occlude the light sources themselves.
  const [lampX, lampZ, lampY] = officeLights[7]
  const canopySpill = `
    vec3 towardLamp=vec3(${lampX},${lampY - 0.118},${lampZ})-footPoint;
    vec3 eyeRay=normalize(footPoint-cameraPosition);
    float forward=dot(towardLamp,eyeRay);
    vec3 offsetLamp=towardLamp-eyeRay*forward;
    float miss=dot(offsetLamp,offsetLamp);
    vec2 bankOffset=footPoint.xz-vec2(-10.,38.5);
    float bankLight=max(0.,1.-dot(bankOffset,bankOffset)*.0185);
    float heightFade=1.-smoothstep(6.,13.,footPoint.y);
    vec2 canopyPos=footPoint.xz-vec2(25.,9.9);
    float trees=max(0.,1.-dot(canopyPos*vec2(.021,.00697),canopyPos));
    vec3 gold=vec3(1.45,.963,.412);
    float scattering=trees*smoothstep(0.,3.,forward)*(1.-smoothstep(14.,25.,forward));
    outgoingLight+=poolPower*(
        diffuseColor.rgb*(vec3(3.82,3.215,1.36)*bankLight*heightFade+.161*trees*gold)
        +scattering*vec3(.842,.92,1.)*(.138/(.145+miss)+.108/(1.94+miss)));
  `
  const lawnLights = `
    // The clock-tower facade casts a broad beam over the sloping lawn.
    // Stems and the rough face of the grass scatter it much more toward
    // the camera than concrete. Keep the falloff in campus coordinates.
    vec2 court=footPoint.xz-vec2(17.,10.);
    float reachCourt=(1.-smoothstep(.46,1.,dot(court*vec2(.00173,.0038),court)))*groundFacing;
    if(reachCourt>.001){
      float spill=poolPower*reachCourt;
      vec2 eastPool=(footPoint.xz-vec2(11.,14.))*vec2(.091,.136);
      float bankPool=max(0.,1.-dot(eastPool,eastPool));
      float scattered=.285+bankPool*1.496+.296*(1.-smoothstep(1.,5.57,footPoint.z));
      vec2 base=footPoint.xz-vec2(23.54,11.02);
      // The trunk splits the light from the two upper-story fixtures.
      vec2 trunkBeam=vec2(base.x-.298*base.y,base.x+.48*base.y);
      vec2 shadows=1.-smoothstep(vec2(.04),vec2(.22)+.142*abs(base.y),abs(trunkBeam));
      float clear=1.-(.42*shadows.x+.268*shadows.y)*(1.-smoothstep(-.4,.08,base.y));
      float sward=turf*spill;
      outgoingLight+=diffuseColor.rgb*scattered*vec3(1.172,1.088,.334)*sward;
      outgoingLight*=mix(vec3(1.),vec3(1.189,1.,.243)*clear,sward);
      outgoingLight*=mix(vec3(1.),vec3(.949,.996,1.204)*(.949+.47*(1.-smoothstep(0.,6.54,footPoint.z))),spill*slab);
    }
  `
  const pavingLights =
    lawnLights +
    `
    float stripe=smoothstep(.256,.533,albedo.r)*smoothstep(.06,.19,albedo.g-albedo.b)*(1.-turf);
    float roadway=max(street,stripe);
    if(roadway>.03&&groundFacing>.02){
      vec2 localStreet=footPoint.xz-vec2(26.,54.);
      float reach=max(0.,1.-dot(localStreet*vec2(.00085,.0046),localStreet));
      vec3 eye=normalize(cameraPosition-footPoint);
      vec3 grainNormal=normalize(mix(worldFacing,vec3(0.,1.,0.),.381));
      vec3 reflected=reflect(-eye,grainNormal);
      float grazing=1.-clamp(dot(eye,grainNormal),0.,1.);
      vec3 building=vec3(12.5,2.4,41.33)-footPoint;
      vec3 entrance=vec3(-3.,1.2,47.)-footPoint;
      float spec=max(.0,dot(reflected,normalize(building)));
      float gleam=pow(spec,9.)+.63*pow(max(0.,dot(reflected,normalize(entrance))),11.);
      float rough=clamp(dot(diffuseColor.rgb,vec3(1.93,4.5,1.38)),.41,1.62);
      float flux=reach*(.047+.096*gleam)*rough;
      vec3 shine=vec3(.571,.748,1.)*flux*reach;
      outgoingLight+=(shine+.023*warm)*roadway*groundFacing*poolPower*grazing*grazing;
    }
  `
  const seen = new Set()
  scene.traverse((o) => {
    const m = o.material
    // Cutout leaves on the bank use the seasonal blend without the lamp pass.
    if (m?.userData?.bankSeason) m.userData.bankSeason = dormancy
    if (
      !m?.isMeshLambertMaterial ||
      m.transparent ||
      (m.alphaTest && !m.userData.lettering && !m.userData.openCrown) ||
      m.userData.excludeLighting ||
      seen.has(m)
    )
      return
    seen.add(m)
    // The walker and passing figures share the clothing shader. Only the
    // latter sample the walker's depth texture, so their programs need
    // distinct sampler layouts even when every other feature agrees.
    const receivesPlayer = Boolean(actor && !m.userData.avatar)
    const install = m.onBeforeCompile,
      key = m.customProgramCacheKey()
    m.customProgramCacheKey = () =>
      key +
      '-light-field-' +
      Number(compact) +
      (receivesPlayer ? '-player-depth' : '') +
      (m.userData.nameWall
        ? '-wall'
        : m.userData.stepGarden
          ? '-step-garden'
          : m.userData.cicSoffit
            ? '-soffit'
            : m.userData.paving
              ? '-paving'
              : m.userData.blades
                ? '-blades'
                : m.userData.openCrown
                  ? '-spray'
                  : '')
    m.onBeforeCompile = (shader) => {
      install.call(m, shader)
      shader.uniforms.massMap = mass
      shader.uniforms.poolPower = strength
      shader.uniforms.spotPower = spotPower
      if (m.userData.paving || m.userData.blades || m.userData.treeBed) {
        shader.uniforms.dormancy = dormancy
        shader.uniforms.lawnDay = lawnDay
      }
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
        'uniform float poolPower,spotPower; uniform sampler2D poolMap;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
      vec3 worldFacing=inverseTransformDirection(normal,viewMatrix);
      float available=visibility(footPoint,worldFacing);
      outgoingLight*=mix(vec3(.96,.98,1.02),vec3(1.),available)*available;
      // The directional shadow map has already tested the path to
      // the sun. A nearby wall blocks skylight even on a sunlit face.
      outgoingLight+=reflectedLight.directDiffuse*(1.-available)*.913;
      if(poolPower>.001) {
        vec4 lit=texture2D(poolMap,footPoint.xz/vec2(416.,288.)+.5);
        float storey=footPoint.y-(lit.a*255.-128.)*.2;
        float a=mix(lit.r,lit.g,smoothstep(0.,4.,storey));
        float warm=mix(a,lit.b,smoothstep(4.,11.,storey))*(1.-smoothstep(11.,17.,storey));
        float office=(1.-smoothstep(21.,37.,length(footPoint.xz-vec2(14.,30.))));
        vec3 lamp=mix(vec3(1.27,.76,.334),vec3(1.063,.964,.647),office);
        // Pavement and turf receive a broad pool of bounced light, while
        // vertical brick and guardrails stay darker between the fixtures.
        float groundFacing=smoothstep(.62,.934,worldFacing.y);
        float directed=mix(1.,mix(.412,1.061,groundFacing),office);
        // Winter light on the paved crossing, bank and retaining cut.
        vec2 bank=footPoint.xz-vec2(30.6,39.9);
        float verge=max(0.,1.-dot(bank*vec2(.0046,.009),bank));
        float entry=max(0.,1.-dot(footPoint.xz-vec2(24.3,14.6),footPoint.xz-vec2(24.3,14.6))*.0085);
        directed*=1.-.712*verge*groundFacing;
        vec2 wallPos=footPoint.xz-vec2(37.,50.);
        float stone=max(0.,1.-dot(wallPos*vec2(.005,.026),wallPos));
        directed*=1.-.71*stone*(1.-groundFacing);
        lamp*=mix(vec3(1.),vec3(1.11,.833,.487),stone*(1.-groundFacing));
        directed+=.475*entry*entry*groundFacing;
        outgoingLight+=diffuseColor.rgb*warm*poolPower*lamp*directed;
        vec3 r=footPoint-vec3(${streetX},${streetHeight},${streetZ});
        float pool=max(0.,1.-dot(r*vec3(.014,.058,.0019),r));
        outgoingLight+=diffuseColor.rgb*vec3(2.745,.923,.174)*pool*pool*groundFacing*poolPower;
        // Light bar across the end of the covered upper walkway.
        vec3 q=footPoint-vec3(${endX},-4.157,${endZ});
        float fall=-q.y;
        float offset=q.z+.116*q.x;
        float width=1.09+.24*max(fall,0.);
        float endLit=max(0.,1.-dot(vec3(q.x,fall,offset)*vec3(.17,.058,.77/width/width),vec3(q.x,fall,offset)));
        endLit*=smoothstep(-.46,.24,fall);
        float eastFace=smoothstep(.05,.84,worldFacing.x);
        #ifdef HALL_RIB
          outgoingLight+=diffuseColor.rgb*vec3(.228,.137,.041)*spotPower;
        #endif
        outgoingLight+=diffuseColor.rgb*vec3(6.25,2.493,.491)*spotPower*endLit*endLit*(.37+1.55*eastFace);
        ${m.userData.paving ? pavingLights : m.userData.blades ? 'float turf=1., slab=0.;' + lawnLights : ''}
        ${m.userData.openCrown ? canopySpill : ''}
        ${m.userData.nameWall ? wallWash : ''}
        ${m.userData.stepGarden ? stepWash : ''}
        ${m.userData.cicSoffit ? canopy : ''}
      }
      #include <opaque_fragment>`,
        )
      if (receivesPlayer) actor.install(shader)
    }
  })
  return (value, overcast = false, dryGrass = 0) => {
    dormancy.value = dryGrass
    lawnDay.value = 1 - T.MathUtils.smoothstep(value, 0.038, 0.86)
    if (value > 0.001 && !field.value) field.value = nightMap()
    strength.value = overcast ? value * 0.282 : value
    spotPower.value = value
    white.opacity = value * 1.382
    luminous.opacity = value
    lights.visible = value > 0.001
  }
}
