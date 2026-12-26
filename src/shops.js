import { frame, span } from './construction.js'
import { world, volume } from './layout.js'

// The two sheds beside the 2025 upper parking lot, distinct from the
// proposed third shop in Campus changes. Pitches and ridge elevations
// are estimated from the two swaths of March returns, in NAVD88 metres.
export const shopAxis = { x: -133, z: 19, a: 0.06046 }
export const shops = [
  {
    left: -30.98,
    right: -0.453,
    front: -1.506,
    ridge: 4.574,
    top: 223.133,
    pitch: 0.08289,
    floor: 218.308,
  },
  { left: 1.814, right: 32.386, front: -1.439, ridge: 4.66, top: 222.647, pitch: 0.08358, floor: 217.825 },
].map((b) => ({ ...b, back: b.ridge * 2 - b.front, doors: [3.049, 9.145, 21.337].map((v) => b.left + v) }))
export const shopTop = (b, z) => b.top - Math.abs(z - b.ridge) * b.pitch
export const shopFootprints = shops.map((b) =>
  volume(shopAxis, 'context', b.left, b.right, b.front, b.back, b.floor - 1, b.top),
)
const rect = (u, v, z, w) =>
  [
    [u, z],
    [v, z],
    [v, w],
    [u, w],
  ].map((p) => world(shopAxis, ...p))
// Strong differences in the reflectivity of the concrete and asphalt
// distinguish the five short ramps and the longer western strip.
export const shopAprons = [
  [-29.93, -25.83, -3.24],
  [-24.02, -12.08, -2.847],
  [-23.9, -19.64, -3.35],
  [-11.69, -7.65, -3.22],
  [-7.65, -2.48, -2.66],
  [2.9, 6.97, -2.97],
  [8.89, 13.01, -2.96],
  [21.05, 25.1, -2.99],
].map(([a, b, v]) => rect(a, b, v, -0.86))
export const shopHardstand = rect(-31.38, 32.66, -4.04, -0.71)
export const existingFinish = { ribs: '#bcbabb', trim: '#75655d', siding: '#d3ccc0' }

export function upperShops(art) {
  const { box, part, shed, face, bar, wall } = frame(art, shopAxis)
  const shadow = '#444749'
  const { ribs, trim, siding } = existingFinish
  for (const [index, b] of shops.entries()) {
    const { left, right, ridge, front, back, floor, doors } = b
    const top = (z) => shopTop(b, z)
    const shoulder = top(front) - 0.145
    // Use real returns at each end of the pitched cap. Embed a short
    // recessed door in each of the three measured openings.
    const a = left - 0.311,
      c = right + 0.303
    const frontEave = front - 0.576,
      rearEave = back + 0.536
    for (const v of [frontEave, rearEave]) {
      const quad = (delta) => [
        [a, v, top(v) + delta],
        [c, v, top(v) + delta],
        [c, ridge, top(ridge) + delta],
        [a, ridge, top(ridge) + delta],
      ]
      face(quad(0), '#c1c4c4')
      face(quad(-0.13), '#8b8a87')
      bar([a, v, top(v) - 0.078], [c, v, top(v) - 0.078], 0.156, trim)
      for (const x of [a, c]) bar([x, ridge, top(ridge) - 0.067], [x, v, top(v) - 0.067], 0.136, trim)
      span(a + 0.21, c - 0.22, 99, (x) => bar([x, v, top(v)], [x, ridge, top(ridge)], 0.023, '#d4d5d4'))
    }
    bar([a, ridge, b.top + 0.031], [c, ridge, b.top + 0.031], 0.145, '#d8d8d5')
    for (const x of doors.slice(1)) {
      part(x, ridge, b.top + 0.136, 2.76, 0.494, 0.323, '#838987')
      part(x, ridge, b.top + 0.31, 2.89, 0.538, 0.086, '#d2d3d1')
      for (const dy of [0.108, 0.173, 0.238]) part(x, ridge, b.top + dy, 2.67, 0.503, 0.026, '#484c4d')
    }
    const bottom = floor - 1.39
    box(left, right, front + 0.31, back, bottom, floor + 0.114, '#a69e91')
    // Divide both gable walls at the ridge to keep their tops planar.
    for (const [v, w] of [
      [front + 0.297, ridge],
      [ridge, back],
    ]) {
      shed(left, right, v, w, floor + 0.111, (_, z) => top(z) - 0.11, siding, art.simple)
    }
    box(left, right, front + 0.258, front + 0.318, bottom, shoulder, shadow)
    let start = left
    const bay = (u, v) => {
      box(u, v, front, front + 0.34, bottom, floor + 0.141, '#acaa9e')
      box(u, v, front, front + 0.34, floor + 0.141, shoulder, siding)
    }
    for (const x of doors) {
      const l = x - 1.532,
        r = x + 1.532
      bay(start, l)
      box(l, r, front, front + 0.31, floor + 2.761, shoulder, siding)
      box(l, r, front - 0.087, front + 0.32, floor - 0.53, floor + 0.01, '#b9b1a2')
      box(l, r, front + 0.215, front + 0.281, floor, floor + 2.77, '#a9aa9f')
      for (let i = 0; i < 10; i++)
        box(
          l,
          r,
          front + 0.203,
          front + 0.231,
          floor + 0.075 + i * 0.275,
          floor + 0.098 + i * 0.275,
          '#797976',
        )
      for (const j of [l, r])
        box(j - 0.06, j + 0.06, front - 0.066, front + 0.24, floor - 0.06, floor + 2.829, trim)
      box(l - 0.074, r + 0.074, front - 0.073, front + 0.21, floor + 2.746, floor + 2.839, trim)
      start = r
    }
    bay(start, right)
    const entry = wall('z-', front)
    span(left + 0.126, right - 0.126, 100, (t) => {
      const above = doors.some((u) => Math.abs(u - t) < 1.548)
      entry.panel(t, 0.025, above ? floor + 2.818 : floor + 0.139, shoulder, 0.032, ribs)
    })
    for (const x of [left, right]) {
      const end = wall(x === left ? 'x-' : 'x+', x)
      span(front + 0.185, back - 0.185, 39, (t) =>
        end.panel(t, 0.026, floor + 0.126, top(t) - 0.124, 0.026, ribs),
      )
      for (const v of [front, back])
        part(x, v, (floor + shoulder) * 0.5, 0.12, 0.144, shoulder - floor, trim)
    }
    // Only the shed containing the camera should disappear.
    art.flush(null, index ? 'shop-east' : 'shop-west')
  }
}
