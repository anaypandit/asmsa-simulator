import { Color, MathUtils, Vector3 } from 'three'
import { lighting } from './options.js'
import { solarPosition } from './sun.js'

// Artistic color and exposure at four elevations. The sun vector in
// Hot Springs time follows the date and clock. Below the horizon a
// faint, fixed fill takes over. The moon and stars are atmospheric.
const keys = [
  [
    'Night',
    -10,
    [40, 53, 40],
    0.58,
    1.02,
    0.00232,
    1,
    0.82,
    1,
    0,
    '#050d2a',
    '#3b4473',
    '#94afff',
    '#7986ce',
    '#656e95',
    '#1e2444',
    '#fffaf3',
    '#ffd383',
  ],
  [
    'Dusk',
    -3.5,
    [-19, 9, 62],
    0.41,
    1.596,
    0.00131,
    0.738,
    0.69,
    0,
    0,
    '#18457e',
    '#88c0f5',
    '#b1c8ff',
    '#b3cbf7',
    '#909fbf',
    '#90bde9',
    '#fff8e4',
    '#ffd896',
  ],
  [
    'Sunset',
    4.5,
    [52, 19, -22],
    2.45,
    1.34,
    0.00104,
    0.31,
    0.37,
    0,
    1,
    '#696ebf',
    '#ffac68',
    '#ffa455',
    '#ffc8bd',
    '#a999b2',
    '#ffbc96',
    '#fff2de',
    '#ea9b4e',
  ],
  [
    'Day',
    22,
    [41, 48, 22],
    3.605,
    1.812,
    0.000676,
    0,
    0.48,
    0,
    1,
    '#548ed5',
    '#e7eced',
    '#ffedd1',
    '#e3efff',
    '#f1d1b5',
    '#fff9ee',
    '#c5c4c3',
    '#1c303d',
  ],
].map(([name, elevation, dir, direct, fill, fog, glow, emission, stars, sun, ...colors]) => ({
  name,
  elevation,
  dir: new Vector3(...dir).normalize(),
  direct,
  fill,
  fog,
  glow,
  emission,
  stars,
  sun,
  colors: colors.map((hex) => new Color(hex)),
}))

export function nextLight(value, local = true) {
  const next = lighting[(lighting.indexOf(value) + 1) % lighting.length]
  return !local && next === 'Local' ? 'Cloudy' : next
}

// Camera metadata gives the relative light admitted by the lens. The
// scene radiance, white balance and processing are unknown. Apply only
// part of the stop difference and keep room and shadow detail legible.
export function exposureValue([aperture, seconds, iso]) {
  return Math.log2((aperture ** 2 * 100) / (seconds * iso))
}
export function daylight(setting, instant, afternoon = false, overcast = false, exposure, balance) {
  // An estimate for the cloud layer over Whittington Avenue in the
  // school's dusk photograph. No reliable capture time is embedded.
  if (setting === 'Dusk' && overcast)
    return {
      name: 'Dusk',
      direction: new Vector3(21, 28, -43).setLength(66),
      overcast: true,
      power: 0.182,
      fill: 1.046,
      fog: 0.00204,
      glow: 0.707,
      intensity: 0.529,
      stars: 0,
      sun: 0,
      colors: ['#243959', '#65799a', '#bbc7f1', '#aabbdf', '#8586a7', '#8096b5', '#ffe3ac', '#ffb05f'].map(
        (v) => new Color(v),
      ),
    }
  // Diffuse daylight on the courtyard, inspired by ASMSA's September
  // photograph. This is a fixed artistic preset, independent of solar time.
  if (setting === 'Cloudy')
    return {
      name: 'Cloudy',
      direction: new Vector3(33, 48, -16).setLength(66),
      power: 1.06,
      fill: 2.114,
      fog: 0.00133,
      glow: 0,
      intensity: 0.438,
      stars: 0,
      sun: 0,
      colors: ['#406eb2', '#9bb6d8', '#fff7ed', '#f1f3ff', '#e8e1db', '#ccdbfb', '#bbc2c5', '#1c2c3d'].map(
        (v) => new Color(v),
      ),
    }
  const real = setting === 'Local' || setting === 'Photo'
  const solar = real && solarPosition(instant)
  const k = real ? solar.elevation : (keys.find((v) => v.name === setting) ?? keys[3]).elevation
  let i = 1
  while (i < keys.length && k > keys[i].elevation) i++
  const a = keys[i - 1],
    b = keys[i] ?? a
  const t = a === b ? 0 : MathUtils.smoothstep(k, a.elevation, b.elevation)
  const blend = (key) => MathUtils.lerp(a[key], b[key], t)
  const dir = a.dir.clone()
  if (real) {
    const direct = new Vector3(...solar.dir)
    direct.y = Math.max(0.034, direct.y)
    dir
      .copy(keys[0].dir)
      .lerp(direct.normalize(), 1 - blend('stars'))
      .normalize()
  } else dir.lerp(b.dir, t).normalize()
  const env = {
    name: t < 0.5 ? a.name : b.name,
    direction: dir.multiplyScalar(66),
    power: blend('direct'),
    fill: blend('fill'),
    fog: blend('fog'),
    glow: blend('glow'),
    intensity: blend('emission'),
    stars: blend('stars'),
    sun: blend('sun'),
    colors: a.colors.map((v, j) => v.clone().lerp(b.colors[j], t)),
  }
  // Match the sunlit side of the west-facing sunshades, and the
  // softened light through the dining windows. The architectural
  // gallery supplies no reliable capture time for the two exteriors.
  // Keep this a photographic daylight estimate, separate from Local.
  if (setting === 'Day' && afternoon) {
    // The gallery has no reliable time for P0685. Match the diagonal
    // projection from the court window onto the charcoal wall. Preserve
    // detail on the lawn while exposing the room for the shaft of sun.
    if (afternoon === 'reception') {
      // Project the patches on the tile back to the glazed doorway
      // in A100. This estimates direction only. No clock was supplied.
      env.direction.set(-0.086, 0.448, 1).setLength(66)
      env.roomSun = 8.84
      env.power *= 1.132
      env.fill *= 1.352
    } else if (afternoon === 'lounge') {
      env.direction.set(-1, 0.637, 0.972).setLength(66)
      env.power *= 0.862
      env.fill *= 1.093
      env.roomSun = 3.22
    } else if (afternoon === 'luncheon') {
      // No camera time survives. Approximate the diagonal strip of
      // daylight on the front apron beside the nearer balloon column.
      env.direction.set(0.704, 0.641, 0.275).setLength(66)
      env.roomSun = 2.65
      env.fill *= 1.036
    } else {
      env.direction.set(-0.725, 0.433, 0.468).setLength(66)
      env.power *= 1.179
      env.fill *= 1.647
    }
    env.colors[0].set('#9fcae2')
    env.colors[1].set('#f1f4f1')
    env.colors[2].set('#fffaec')
    env.colors[3].set('#e6f2fb')
    env.colors[4].set('#ebdfcd')
  }
  if (setting === 'Photo') {
    // Match the brighter daylight exposures and the dark sky behind the
    // illuminated tower. This is an artistic white balance and exposure,
    // independent of the calculated solar azimuth and altitude.
    if (env.name === 'Day') {
      const relative = exposure ? MathUtils.clamp(14.53 - exposureValue(exposure), -1, 2) : 0
      env.power *= 1.269 * 2 ** (0.593 * relative)
      env.fill *= 0.983 * 2 ** (0.188 * relative)
      // In the daylight views individual trees remain distinct on the
      // ridge at 900 m. Use lighter haze than on a typical humid day.
      env.fog = 0.000295
      env.colors[0].set('#1f73c4')
      env.colors[1].set('#85b8e2')
      env.colors[2].set('#fff3e8')
      env.power *= balance?.key ?? 1
      env.colors[3].set(balance?.sky ?? '#e1e9ff')
      env.colors[4].set(balance?.bounce ?? '#ede0d0')
    } else if (env.name === 'Night') {
      env.colors[0].set('#100f12')
      env.colors[1].set('#261e24')
      env.colors[2].set('#bcbaad')
      env.colors[3].set('#998577')
      env.colors[4].set('#a99585')
      env.colors[5].set('#251d1f')
      const relative = exposure ? MathUtils.clamp(4.42 - exposureValue(exposure), -1, 1) : 0
      env.fill = 0.931 * 2 ** (0.438 * relative)
      env.power = 0.202 * 2 ** (0.438 * relative)
      env.stars = 0
    }
  }
  return env
}
