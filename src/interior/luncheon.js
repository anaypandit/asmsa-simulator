// The dedication photographs look down on three rows. Project the
// balcony views onto a plane 0.753 m above the floor to estimate the
// table centres. Allow space for walking between the chairs.
import { seed } from './model.js'

const pi = Math.PI
const linen = 'fabric #5b5055'
const china = '#f1ece3'
const brass = 'metal #ae823c'
const steel = 'metal #c4c2bf'
const radius = 0.844
const height = 0.753
// The compact setting fills the first list of each batch. Keep a
// diner at every table even when the larger group is hidden.
export const lunchSeats = [
  [
    [7, 2, 25, 36, 44, 49],
    [10, 14, 42, 26, 51, 65],
  ],
  [
    [13, 16, 32, 56, 57, 69],
    [0, 18, 21, 33, 60, 70],
  ],
]
const setAside = new Set(lunchSeats.flat(2))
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
    const seat = t.at(0, -1.004 - rnd() * 0.017, (rnd() - 0.5) * 0.048)
    foldingChair(seat)
    seat.block(0, -0.019, 0.458, 0.464, 0.853)
    meal(t.at(0, -0.603, (rnd() - 0.5) * 0.066, height), 8 * (n - 1) + k)
  }
}
function column(f, sign, rnd) {
  // The two bunches have different outlines. Coarse groups visible
  // from the balcony guide the large balloons on the audience side.
  const left = sign > 0
  const g = f.at(left ? 2.758 : -2.873, left ? 9.16 : 9.301, 0, 0.16)
  const blue = 'glaze #162744',
    teal = 'glaze #176054',
    gold = 'metal #d2a659',
    green = 'glaze #347960'
  g.cyl(0, 0.026, 0, 0.414, 0.05, 'metal #51463d')
  g.cyl(0, 0.893, 0, 0.027, 1.734, '#44433c')
  function balloon(x, y, z, d, color) {
    g.ball(x, y, z, d, d * (1.012 + rnd() * 0.067), d, color)
  }
  for (let i = 0; i < 6; i++) {
    for (const s of [-1, 1]) {
      const d = 0.293 + 0.095 * rnd()
      const color = left
        ? [green, green, teal, blue, blue, blue][i]
        : [teal, teal, blue, blue, green, blue][i]
      balloon(s * (0.158 + 0.06 * rnd()), 0.204 + i * 0.285 + 0.036 * rnd(), 0.046 + 0.09 * rnd(), d, color)
    }
    balloon(0.084 * (rnd() - 0.5), 0.235 + i * 0.286, 0.241, 0.303, [blue, green, gold][i % 3])
  }
  const front = left
    ? [
        [0.094, 0.168, 0.267, green],
        [-0.126, 0.174, 0.211, teal],
        [0.279, 0.352, 0.241, green],
        [-0.266, 0.301, 0.459, gold],
        [0.055, 0.42, 0.248, teal],
        [0.247, 0.589, 0.237, green],
        [-0.079, 0.633, 0.248, teal],
        [-0.176, 0.868, 0.324, blue],
        [0.172, 0.875, 0.296, teal],
        [0.045, 1.056, 0.193, gold],
        [0.25, 1.065, 0.216, gold],
        [0.216, 1.31, 0.246, blue],
        [-0.123, 1.374, 0.513, teal],
        [0.242, 1.544, 0.162, gold],
        [0.066, 1.722, 0.211, blue],
        [-0.161, 1.744, 0.323, gold],
      ]
    : [
        [0.218, 0.217, 0.29, green],
        [-0.135, 0.298, 0.587, blue],
        [0.163, 0.539, 0.342, teal],
        [0.231, 0.777, 0.203, gold],
        [0.033, 0.849, 0.166, gold],
        [-0.263, 0.958, 0.49, gold],
        [0.181, 1.043, 0.314, blue],
        [0.045, 1.228, 0.247, teal],
        [-0.202, 1.321, 0.194, gold],
        [0.255, 1.372, 0.197, blue],
        [-0.287, 1.471, 0.147, gold],
        [0.052, 1.484, 0.341, green],
        [0.179, 1.722, 0.206, blue],
        [-0.071, 1.758, 0.26, blue],
        [0.019, 1.935, 0.222, blue],
      ]
  for (const [x, y, d, mat] of front) balloon(x, y, -0.306 + 0.323 * d, d, mat)
  g.block(0, -0.031, 0.916, 0.947, 2.025)
  g.shade(0, 0, 0.972, 0.939, 0.477)
}

function display(f) {
  // Covered easel at the dedication. The fabric is visible, while
  // the board, feet and brace beneath it are inferred.
  const q = f.at(1.718, 10.445, 0.045, 0.16)
  const stand = 'metal #bfb9a2',
    cloth = 'fabric #c7af89'
  for (const s of [-1, 1]) {
    q.rod([s * 0.343, 0.008, -0.204], [s * 0.216, 1.353, 0.074], 0.018, stand)
    q.rod([s * 0.343, 0.009, 0.431], [s * 0.216, 1.311, 0.076], 0.019, stand)
    q.rod([s * 0.312, 0.293, -0.147], [s * 0.31, 0.291, 0.368], 0.015, stand)
    for (const z of [-0.204, 0.431]) q.cyl(s * 0.343, 0.016, z, 0.028, 0.03, 'rubber #44403b')
  }
  q.box(0, 0.779, 0.017, 0.692, 1.059, 0.068, 'wood #897461', 0, 0.118)
  q.box(0, 1.314, 0.068, 0.717, 0.03, 0.147, cloth)
  for (const s of [-1, 1]) {
    const pt = (i, j) => {
      const t = i / 28,
        a = t * 2 - 1
      const wave = Math.cos(t * 44 + 0.494 * j) + 0.532 * Math.sin(t * 59 - 0.44 * j)
      const bottom = 0.252 - 0.044 * Math.abs(a) + 0.022 * wave
      const height = 1.323 + (bottom - 1.323) * j
      const depth = 0.066 - 0.128 * j + s * (0.076 + 0.026 * j + 0.024 * wave * j)
      return [a * (0.357 + 0.067 * j + 0.007 * j * wave), height, depth]
    }
    const strip = (a, b, c, d) => {
      q.poly([a, b, c], cloth)
      q.poly([a, c, d], cloth)
    }
    for (let i = 0; i < 28; i++)
      for (let j = 0; j < 5; j++) {
        const u = j / 5,
          v = u + 0.2
        strip(pt(i, u), pt(i + 1, u), pt(i + 1, v), pt(i, v))
      }
    for (const i of [0, 28]) {
      const a = pt(i, 0),
        b = pt(i, 1)
      const corner = [(i ? 1 : -1) * 0.495, 1.028, 0.07]
      strip(a, b, corner, [(i ? 1 : -1) * 0.357, 1.323, 0.066])
      q.poly([b, corner, [(i ? 1 : -1) * 0.416, 0.265, -0.06]], cloth)
    }
  }
  q.block(0, 0.092, 0.851, 0.643, 1.39)
  q.shade(0, 0.099, 0.952, 0.773, 0.24)
}

export function luncheon(f, foldingChair) {
  const rnd = seed('luncheon')
  for (const s of [-1, 1]) column(f, s, rnd)
  display(f)
  // Give the west and east aisles and both cross-aisles enough
  // clearance for the guided walk to continue around every table.
  for (const [i, z] of [6.654, 3.56, 0.479].entries()) {
    for (const side of [1, 0, -1]) {
      const n = 3 * i + 2 - side
      const x = (side === 1 ? 3.199 : side === -1 ? -3.147 : 0.131) + (rnd() - 0.5) * 0.018
      luncheonTable(f.at(x, z + (rnd() - 0.5) * 0.022), foldingChair, n, rnd)
    }
  }
}
