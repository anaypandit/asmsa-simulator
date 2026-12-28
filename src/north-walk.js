import { segmentBox } from './layout.js'
import { treadFinish } from './pavement-finish.js'

// Residence walk by the parking lot. In contrast to the bare-earth grid,
// the measured landings sit at 211.9, 212.44 and 213.1 m NAVD88. The two
// ramp lanes run in opposite directions, beside a separate short stair.
const x0 = -27.73,
  x1 = -20.41,
  x2 = -18.48
const toe = -33.04,
  stairTop = -30.98,
  count = 7
const lower = 5.886,
  turn = 6.445,
  upper = 7.116
const mid = -30.02,
  outer = -31.99,
  inner = -27.97
const deck = -29.81,
  end = -47.58
const stairBase = 6.005
const step = (upper - stairBase) / count
const mix = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t))
const tread = (i) => stairBase + i * step
const rise = (x, high) => mix(high ? upper : lower, turn, (x - x0) / (x1 - x0))

export const walkToRamp = [
  [-34.5, -28.97],
  [-32.45, -31],
  [-27.73, -31],
  [-19.5, -31],
  [-19.5, -29],
  [-28.5, -29],
  [-28.5, -26.8],
  [-17, -26.8],
  [-12.17, -27.17],
]
export const walkToStair = [
  [-34.5, -28.97],
  [-33.8, -26.8],
  [-28.5, -26.8],
]
export const walkToEnd = [
  [-17, -26.8],
  [-17, -46.4],
]

// Approximate the flat apron under the full width of each landing. The
// ground grid rounds the foot of the steps into a pronounced cross slope.
export const northAprons = [
  [
    [-34.67, -27.15],
    [-34.41, inner],
    [toe + 0.21, inner],
    [toe + 0.21, -25.35],
    [-34.67, -25.35],
  ],
  [
    [-34.51, -29.83],
    [-34.51, -30.22],
    [-33.11, -31.81],
    [-32.48, outer],
    [-29.36, outer],
    [-29.36, mid],
    [-32.12, mid],
    [-33.91, -28.59],
  ],
]
function ease(u) {
  return u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)
}
export function northApproach(x, z, base) {
  const fade = ease(
    Math.min((x + 38.75) / 3.75, (-27.25 - x) / 1.82, (z + 33.52) / 1.51, (-24.05 - z) / 1.23),
  )
  if (!fade) return base
  // Resolve the little diagonal between the high walk beside the
  // parking bays and the lower, striped end of the row. Its gradient
  // follows the direction of travel. The flat stair apron stays above it.
  const along = (x + 34.5 - (z + 28.97)) * Math.SQRT1_2
  const across = (x + 34.5 + (z + 28.97)) * Math.SQRT1_2
  const court = mix(5.783, lower, ease((x + 32.57) / 2.524))
  const run = mix(5.943, court, ease((along + 0.02) / 2.87))
  const road = mix(court, run, Math.max(ease((across + 1.34) / 0.59), ease((z + 30.327) / 0.591)))
  const stair = mix(5.948, stairBase, ease((x + 35.49) / 2.07))
  const plane = mix(road, stair, ease((across - 0.72) / 0.81) * ease((z + 29.94) / 1.41))
  return mix(base, plane, fade)
}
export function atRampBase(x, z) {
  return x >= -29.57 && x < x0 && z >= outer && z < mid
}
export function northLevel(x, z) {
  if (x < toe || z < end || z > -25.3 || x > -9.63) return null
  if (x >= x2) {
    if (z < deck && x > -15.58) return null
    return mix(7.105, 7.159, (z - end) / 20.2)
  }
  if (z >= inner) {
    const i = Math.max(0, Math.min(count, Math.ceil(((x - toe) * count) / (stairTop - toe))))
    return tread(i)
  }
  if (x >= -29.57 && z >= mid) return rise(x, true)
  if (x >= -29.57 && z >= outer) return rise(x, false)
  return null
}

const barriers = [
  // Edge, return, inner separator, then the short stair rail.
  [-29.56, outer, x2, outer, lower, turn],
  [-29.56, mid, x1, mid, upper, turn],
  [x0, inner, x2, inner, upper, upper],
  [-29.56, mid, -29.56, inner, upper, upper],
  [toe, inner, stairTop, inner, stairBase, upper],
  [stairTop, inner, -29.56, inner, upper, upper],
  [x2, end, x2, inner, 7.13, 7.16],
  [x2, end, -15.55, end, 7.12, 7.12],
]
export const rampBarriers = barriers.map(([x, z, u, v, y, h]) =>
  segmentBox([x, z], [u, v], 0.137, Math.max(y, h) + 1.14, 0),
)
export function northWalk({ shape, beam, poly, masonry }) {
  const treadColor = '#ccc3b3',
    edge = '#e3dbc8',
    rail = '#777b77'
  function slab(x, u, z, v, h, top = h) {
    const a = [x, h, z],
      b = [u, top, z],
      c = [u, top, v],
      d = [x, h, v]
    const base = ([x, , z]) => [x, 1.03, z]
    poly([a, b, c, d], treadColor, treadFinish)
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, d],
      [d, a],
    ]) {
      poly([p, q, base(q), base(p)], '#af9574', masonry)
    }
  }
  // Ramp slabs and expansion joints.
  for (const high of [false, true]) {
    const z = high ? mid : outer,
      v = high ? inner : mid
    slab(-29.57, x0, z, v, rise(x0, high))
    slab(x0, x1, z, v, rise(x0, high), turn)
    slab(x1, x2, z, v, turn)
    for (let i = 0; i <= 4; i++) {
      const t = x0 + ((x1 - x0) * i) / 4,
        h = rise(t, high)
      beam([t, h - 0.005, z], [t, h - 0.005, v], 0.021, '#a19482')
    }
  }
  for (let i = 0; i < count; i++) {
    const a = toe + ((stairTop - toe) * i) / count,
      b = toe + ((stairTop - toe) * (i + 1)) / count
    slab(a, b, inner, -25.35, tread(i + 1))
    shape('box', a + 0.027, tread(i + 1) - 0.013, -26.66, 0.053, 0.032, 2.59, edge)
  }
  slab(stairTop, x2, inner, -25.35, upper)
  // Level walkway fronting the residence and continuing beside the lot.
  for (const [z0, z1, x] of [
    [end, deck, -15.59],
    [deck, -25.37, -9.63],
  ]) {
    const y0 = northLevel(-17, z0),
      y1 = northLevel(-17, z1)
    poly(
      [
        [x2, y0, z0],
        [x, y0, z0],
        [x, y1, z1],
        [x2, y1, z1],
      ],
      treadColor,
      treadFinish,
    )
    poly(
      [
        [x2, y0, z0],
        [x2, y1, z1],
        [x2, 1, z1],
        [x2, 1, z0],
      ],
      '#bd9d75',
      masonry,
    )
    poly(
      [
        [x2, y0, z0],
        [x, y0, z0],
        [x, 1, z0],
        [x2, 1, z0],
      ],
      '#b99975',
      masonry,
    )
    for (let z = z0 + 1.49; z < z1; z += 2.14) {
      const y = mix(y0, y1, (z - z0) / (z1 - z0)) - 0.01
      beam([x2, y, z], [x, y, z], 0.026, '#928e85')
    }
  }
  // Rail detail is inferred. Use a few long rails instead of many tiny
  // vertical segments for better readability from the aerial camera.
  for (const [j, [x, z, u, v, y, h]] of barriers.entries()) {
    const samples = Math.ceil(Math.hypot(x - u, z - v) / 1.41)
    const pos = (t, k) => [mix(x, u, t), mix(y, h, t) + k, mix(z, v, t)]
    for (const k of [0.18, 0.59, 1.06]) beam(pos(0, k), pos(1, k), k > 1 ? 0.061 : 0.042, rail, 'cyl')
    for (let i = 0; i <= samples; i++) beam(pos(i / samples, -0.14), pos(i / samples, 1.07), 0.072, rail)
    if (j !== 4) beam(pos(0, 0.037), pos(1, 0.037), 0.146, edge)
  }
}
