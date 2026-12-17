import { frame } from './construction.js'
import { volume, segmentBox } from './layout.js'
import { ground } from './elevation.js'
import { pineCurb, officeCurb, pineRow } from './pine-street.js'

// Four planes on the small stone building tucked under the overhanging
// canopy. Position, bearing, pitch and eaves from March 2025 returns.
const axis = { x: -64.547, z: 42.409, a: 0.0801 }
export const stoneBuilding = volume(axis, 'context', -3.93, 3.93, -2.01, 2.01, 203.03, 207.52)
export const stoneRoof = volume(axis, 'context', -4.45, 4.45, -2.66, 2.66, 207.457, 208.326)
const crossingPost = [-5.876, 50.811, 4.184, 0.114]
const poles = [
  [-6.682, 46.827, 12.77, 0.307],
  [-17.123, 60.616, 13.188, 0.276],
]
export const pineStops = [
  ...[crossingPost, ...poles].map(([x, z, h, w]) => ({ x, z, a: 0, w, d: w, y: ground(x, z), h })),
  volume(axis, 'stoop', -0.01, 2.97, 1.99, 3.512, 203.78, 204.594),
  ...pineRow.slice(1).map(([x, z], i) => segmentBox(pineRow[i], [x, z], 0.198, 0.476, ground(x, z + 0.71))),
]

export function pineStone(art) {
  const { box, face, bar } = frame(art, axis)
  box(-3.93, 3.93, -2.01, 2.01, 203.03, 207.427, '#f6eae1', art.rubble)
  box(-3.96, 3.96, -2.037, 2.05, 203.03, 204.571, '#9c9589')
  box(-4.461, 4.461, -2.663, 2.663, 207.347, 207.507, '#dad8ca')
  const rid = (s) => [s * 1.814, 0, 208.326]
  const end = (s, t) => [s * 4.461, t * 2.663, 207.506]
  for (const s of [-1, 1]) {
    face([end(s, -1), end(s, 1), rid(s)], '#88837a')
    face([end(-1, s), end(1, s), rid(1), rid(-1)], '#797772')
    for (const t of [-1, 1]) bar(rid(s), end(s, t), 0.047, '#86857d')
  }
  bar(rid(-1), rid(1), 0.083, '#a49782')
  // Door leaves and the short return onto the asphalt are approximate.
  box(0.218, 2.211, 2.006, 2.083, 204.513, 207.034, '#635f55')
  for (let j = 0; j < 2; j++)
    box(0.266 + 0.954 * j, 1.204 + 0.954 * j, 2.069, 2.126, 204.592, 206.954, '#dad8cd')
  box(-0.01, 2.215, 1.99, 3.512, 203.57, 204.591, '#a09b90')
  for (let j = 0; j < 3; j++)
    box(2.194 + j * 0.318, 2.512 + j * 0.318, 2.029, 3.512, 203.49, 204.421 - 0.17 * j, '#a39b8e')
}
export function pineEdges(art) {
  const { beam, poly } = art
  crossingSign(art)
  function sections(points, fn) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [c, d] = points[i]
      const n = Math.ceil(Math.hypot(c - a, d - b) / 0.79)
      const at = (j) => [a + ((c - a) * j) / n, b + ((d - b) * j) / n]
      for (let j = 1; j <= n; j++) fn(at(j - 1), at(j))
    }
  }
  // The shallow retaining lip follows the treeline at the back of the spaces.
  sections(pineRow, (a, b) => {
    const top = ([x, z]) => [x, ground(x, z + 0.75) + 0.426, z]
    const base = ([x, y, z]) => [x, y - 0.613, z]
    const A = top(a),
      B = top(b)
    poly([A, B, base(B), base(A)], '#716c5b')
    beam(A, B, 0.203, '#8a8677')
  })
  for (const line of [pineCurb, officeCurb])
    sections(line, (a, b) => {
      const x = (a[0] + b[0]) / 2
      // Existing driveways, parking apron and crossing cuts.
      if (
        line === pineCurb
          ? (x > -7.59 && x < -4.441) || (x > -52.58 && x < -47.13) || x > 46.14
          : x < -2.184 || (x > 8.384 && x < 24.736) || x > 29.1
      )
        return
      const point = ([u, v]) => [u, ground(u, v) + 0.035, v]
      beam(point(a), point(b), 0.148, '#b6aea0')
    })
}

// A single fluorescent pedestrian sign and a short arrow panel are visible
// at the uphill end of ASMSA's December 2024 evening photograph.
function crossingSign(art) {
  const [x, z, h, w] = crossingPost
  const f = frame(art, { x, z, a: 1.4489 })
  const base = f.grade(0, 0),
    y = base + 2.957
  const ink = '#191e1f',
    yellow = '#ece851',
    metal = '#989b96'
  f.part(0, 0, base + 0.166, 0.364, 0.38, 0.481, '#a6a49a')
  f.part(0, 0, base + h * 0.5, w, w, h, metal, art.simple, 0, 'cyl')
  f.part(0, 0, base + h, 0.486, 0.327, 0.041, '#354356', art.simple, 0.562, 'box', -0.253)
  f.part(0, 0, y + 0.834, 0.381, 0.36, 0.182, ink)
  for (const sign of [-1, 1]) {
    for (const [d, size, tone] of [
      [0.092, 0.834, metal],
      [0.111, 0.803, yellow],
      [0.123, 0.741, ink],
      [0.135, 0.689, yellow],
    ])
      f.part(0, d * sign, y, size, 0.02, size, tone, art.simple, 0, 'box', 0, Math.PI / 4)
    f.part(0, sign * 0.079, y - 0.763, 0.763, 0.056, 0.318, metal)
    f.part(0, sign * 0.117, y - 0.763, 0.738, 0.046, 0.286, yellow)
    const face = f.wall(sign > 0 ? 'z+' : 'z-', sign * 0.15)
    const line = (a, b, c, d, width = 0.043) => face.rod(a, y + b, c, y + d, 0.007, width, ink)
    line(0.136, -0.684, -0.145, -0.835, 0.058)
    line(-0.145, -0.835, -0.087, -0.706)
    line(-0.145, -0.835, -0.005, -0.828)
    f.part(0.023, sign * 0.164, y + 0.266, 0.124, 0.041, 0.124, ink, art.simple, 0, 'ball')
    line(-0.036, -0.068, 0.026, 0.157, 0.111)
    line(-0.035, -0.056, 0.081, -0.181, 0.075)
    line(0.081, -0.181, 0.142, -0.321, 0.061)
    line(-0.033, -0.052, -0.174, -0.305, 0.071)
    line(0.01, 0.128, 0.119, 0.024, 0.053)
    line(0.119, 0.024, 0.203, 0.016, 0.051)
    line(-0.003, 0.125, -0.135, 0.081, 0.053)
    line(-0.135, 0.081, -0.192, -0.042, 0.051)
  }
  for (const [px, pz, height, d] of poles) {
    const pole = frame(art, { x: px, z: pz, a: -0.12 })
    const y0 = pole.grade(0, 0)
    pole.part(0, 0, y0 + height / 2 - 0.121, d, d, height + 0.242, '#826e54', art.simple, 0, 'trunk')
    for (const level of [7.52, 8.19, height - 0.437])
      pole.part(0, 0, y0 + level, d + 0.036, d + 0.036, 0.074, '#606057', art.simple, 0, 'cyl')
    if (px > -10) {
      for (const s of [-1, 1]) {
        pole.part(0, s * 0.42, y0 + 7.673, 0.529, 0.529, 0.937, metal, art.simple, 0, 'cyl')
        pole.part(0, s * 0.42, y0 + 8.151, 0.567, 0.567, 0.058, '#bcc2bf', art.simple, 0, 'cyl')
      }
    }
  }
}
