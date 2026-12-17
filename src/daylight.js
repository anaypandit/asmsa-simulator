import { Color, MathUtils, Vector3 } from 'three'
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
    '#0b1641',
    '#655e8f',
    '#94afff',
    '#7986ce',
    '#656e95',
    '#30335d',
    '#fffaf3',
    '#ffd383',
  ],
  [
    'Dusk',
    -3.5,
    [-19, 9, 62],
    0.31,
    1.337,
    0.00148,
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
    2.56,
    1.82,
    0.00104,
    0,
    0.48,
    0,
    1,
    '#217cd1',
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
  return (
    { Day: 'Sunset', Sunset: 'Dusk', Dusk: 'Night', Night: local ? 'Local' : 'Day', Local: 'Day' }[value] ??
    'Day'
  )
}

export function daylight(setting, instant) {
  const real = setting === 'Local'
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
  return {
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
}
