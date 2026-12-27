// The 2022 dedication photograph looks down on three staggered rows.
// Invert the balcony camera on a 0.75 m plane to estimate the centres.
// Round off their positions to leave a pair of walkable aisles.
import { half, seed } from './model.js'

const pi = Math.PI
const linen = 'fabric #5b5055'
const china = '#f1ece3'
const brass = 'metal #ae823c'
const steel = 'metal #c4c2bf'
const radius = 0.844
const height = 0.753
export const lunchSeats = [
  [7, 2, 25, 26, 42, 44],
  [10, 14, 36, 49, 51, 65],
]
const setAside = new Set(lunchSeats.flat())
function drape(g) {
  g.cyl(0, height - 0.027, 0, 2 * radius, 0.054, linen)
  g.cyl(0, 0.357, 0, 0.114, 0.689, 'metal #666262')
  g.cyl(0, 0.045, 0, 0.736, 0.073, 'metal #595456')
  const at = (i, top) => {
    const a = (i * pi) / 32
    // More cloth hangs between the chairs, with the hem tucked in
    // around seated knees. Follow the 16-sided top at every fourth point.
    const f = i / 4 - Math.floor(i / 4)
    const s = radius * Math.sqrt(1 - 2 * f * (1 - f) * (1 - Math.cos(pi / 8)))
    const fold = Math.sin(a * 16 + 0.545)
    const knee = Math.min(1, (1 - Math.cos(8 * a)) * 2.6)
    const r = top ? s : s + 0.013 + 0.043 * fold - 0.114 * knee
    return [r * Math.sin(a), top ? height - 0.003 : 0.102 + 0.558 * knee + 0.017 * fold, r * Math.cos(a)]
  }
  for (let i = 0; i < 64; i++) {
    const v = [at(i, true), at(i + 1, true), at(i + 1, false), at(i, false)]
    g.poly([v[0], v[1], v[2]], linen)
    g.poly([v[0], v[2], v[3]], linen)
  }
  // Three crossed rectangles exclude the table while leaving space
  // at its corners. They also outline the round top on the room map.
  for (let i = 0; i < 3; i++) g.block(0, 0, radius * 1.95, radius, height, (i * pi) / 3)
  g.shade(0, 0, 1.97, 1.97, 0.39)
}
function napkin(q) {
  const cloth = 'fabric #f3eee9'
  for (const side of [-1, 1]) {
    q.poly(
      [
        [0, 0.133, 0.019],
        [0, 0.007, 0.092],
        [side * 0.091, 0.004, -0.093],
      ],
      cloth,
    )
    q.poly(
      [
        [0, 0.133, 0.019],
        [side * 0.091, 0.004, -0.093],
        [0, 0.006, -0.061],
      ],
      side === 1 ? '#dfdbd7' : '#e9e5e0',
    )
  }
}
function meal(q, index) {
  const x = index % 3 === 1 ? 0.024 : -0.012
  const g = q.at(x, 0.007)
  g.cyl(0, 0.009, 0, 0.257, 0.016, china)
  g.cyl(0, 0.019, 0, 0.225, 0.005, '#d7d2cb')
  g.cyl(0, 0.022, 0, 0.181, 0.003, china)
  for (const s of [-1, 1]) {
    g.box(s * 0.155, 0.007, 0, 0.012, 0.009, 0.176, steel)
    g.box(s * 0.155, 0.009, 0.074, 0.021, 0.009, 0.054, steel)
  }
  g.cyl(-0.102, 0.061, 0.16, 0.066, 0.118, 'glass #e0e6e1')
  g.cyl(-0.102, 0.046, 0.16, 0.061, 0.082, index % 2 ? '#bd883c' : '#996033')
  if (setAside.has(index)) {
    g.box(0.187, 0.016, -0.018, 0.069, 0.017, 0.203, china, -0.105)
  } else if (index % 4 !== 1) napkin(g.at(-0.002, 0.009, 0.266 * ((index % 3) - 1), 0.026))
  else {
    g.cyl(-0.012, 0.036, 0.023, 0.115, 0.021, '#d5ad68')
    g.ball(0.046, 0.051, 0.059, 0.067, 0.038, 0.064, '#a66737')
    g.box(0.103, 0.021, -0.056, 0.074, 0.017, 0.189, china, -0.418)
  }
  const card = q.at(0.19, 0.156, -0.14)
  card.box(0, 0.006, 0, 0.077, 0.008, 0.164, '#164368')
  card.box(0, 0.011, -0.031, 0.049, 0.002, 0.007, china)
  card.box(0, 0.011, -0.011, 0.04, 0.002, 0.004, china)
}
function bouquet(q, n) {
  q.cyl(0, 0.072, 0, 0.155, 0.131, brass)
  q.cyl(0, 0.135, 0, 0.173, 0.019, brass)
  for (let j = 0; j < 8; j++) {
    const a = 2.401 * j + n
    const y = 0.261 - 0.009 * j
    const f = q.at(0, 0, a)
    const z = 0.052 + j * 0.011
    f.beam([0, 0.115, 0], [0, y, z], 0.012, '#466239')
    f.ball(0, y, z, 0.096, 0.082, 0.092, ['#ad3830', '#c76030', '#c08635', '#8d3435'][j % 4])
    if (j % 2) f.ball(0.016, 0.155, 0.107, 0.049, 0.032, 0.15, '#486338')
  }
  const tag = q.at(-0.036, -0.232, 0.024 * (n - 4))
  tag.rod([0, 0.012, 0], [0, 0.135, 0], 0.009, steel)
  tag.cyl(0, 0.008, 0, 0.085, 0.013, steel)
  tag.box(0, 0.189, 0, 0.14, 0.121, 0.011, china)
  for (const s of [-1, 1])
    tag.label(0, 0.188, 0.008 * s, 0.083, 0.099, String(n), null, '#282831', s > 0 ? 0 : pi)
}
function luncheonTable(q, foldingChair, n, rnd) {
  drape(q)
  bouquet(q.at(0, 0, 0, height), n)
  for (let k = 0; k < 8; k++) {
    const t = q.at(0, 0, ((k + 0.5) * pi) / 4)
    const seat = t.at(0, -1.025 - rnd() * 0.017, (rnd() - 0.5) * 0.048)
    foldingChair(seat)
    seat.block(0, -0.019, 0.458, 0.464, 0.853)
    meal(t.at(0, -0.603, (rnd() - 0.5) * 0.066, height), 8 * (n - 1) + k)
  }
}
function column(f, sign, rnd) {
  // Two freestanding columns of navy, gold and green balloons.
  const g = f.at(2.587 * sign, 10.944, 0, 0.16)
  const colors = ['#1d3954', '#477760', 'metal #cca456', '#164441', '#21334b', 'metal #997538']
  g.cyl(0, 0.036, 0, 0.432, 0.066, 'metal #564a41')
  g.cyl(0, 1.11, 0, 0.032, 2.156, '#4b463b')
  for (let level = 0; level < 8; level++) {
    for (let i = 0; i < 4; i++) {
      const angle = level * 0.742 + sign * half * i
      const d = 0.325 + rnd() * 0.083
      const b = g.at(0, 0, angle)
      const y = 0.235 + level * 0.254 + rnd() * 0.036
      b.ball(0, y, d * 0.714, d, d * 1.079, d, colors[(level + i * 2 + Number(sign > 0)) % 6])
    }
  }
  g.ball(0, 2.321, 0, 0.416, 0.455, 0.416, colors[2])
  g.block(0, 0, 0.866, 0.914, 2.562)
  f.shade(2.587 * sign, 10.944, 0.962, 0.864, 0.48)
}
export function luncheon(f, foldingChair) {
  const rnd = seed('luncheon')
  for (const s of [-1, 1]) column(f, s, rnd)
  for (const [i, z] of [6.901, 3.634, 0.432].entries()) {
    for (const side of [1, 0, -1]) {
      const n = 3 * i + 2 - side
      const x = (side === 1 ? 3.198 : side === -1 ? -3.21 : 0.05) + (rnd() - 0.5) * 0.018
      luncheonTable(f.at(x, z + (rnd() - 0.5) * 0.022), foldingChair, n, rnd)
    }
  }
}
