import { half } from './model.js'
import { pine } from './admin-fixtures.js'

// The two February 2025 tour frames show an ascending series of four
// sills below the stringer. Their placement is an interpretation, as
// are these original displays. No photograph is mapped onto a wall.
const oak = 'oak #cc995b'
const ivory = 'plaster #f7efdd'
const ink = '#1c1918'
const clay = '#af5534'

function print(g, w, h, edge, colors) {
  g.box(0, h / 2, 0, w, h, 0.033, edge)
  const r = Math.min(0.033, w * 0.09)
  g.box(0, h / 2, 0.018, w - 2 * r, h - 2 * r, 0.007, colors[0])
  const art = g.at(0, 0.022, 0, h / 2)
  const p = (u, v) => [u * (w - 2 * r), v * (h - 2 * r), 0.003]
  const n = colors.length
  // Folding planes around two irregular axes on a flat backing.
  const corners = [
    p(-0.49, -0.41),
    p(-0.43, 0.29),
    p(-0.19, 0.403),
    p(0.126, 0.34),
    p(0.409, 0.48),
    p(0.411, 0.14),
    p(0.463, -0.41),
    p(0.194, -0.298),
    p(-0.174, -0.47),
  ]
  const mid = p(-0.057, 0.063)
  for (let i = 0; i < corners.length; i++)
    art.poly([mid, corners[i], corners[(i + 1) % corners.length]], colors[(i % (n - 1)) + 1])
  for (const x of [-w * 0.251, w * 0.251]) {
    g.rod([x, 0.007, 0.075], [x, 0.147 * h, 0.035], 0.012, ink)
    g.rod([x, 0.007, 0.075], [x, 0.007, -0.084], 0.012, ink)
  }
}
function ceramics(g) {
  for (const k of [-1, 0, 1]) {
    const side = g.at(k * 0.148, 0, k === 0 ? 0.085 : 0.021, k === 0 ? 0.002 : 0)
    const glaze = ['#87a096', '#284951', '#bd6949'][k + 1]
    const size = [0.775, 1, 0.632][k + 1]
    side.cyl(0, 0.012, 0, 0.089, 0.024, ink)
    side.ball(0, 0.093 * size + 0.015, 0, 0.142 * size, 0.181 * size, 0.142 * size, glaze)
    side.cyl(0, 0.206 * size, 0, 0.062 * size, 0.102 * size, glaze)
    side.cyl(0, 0.254 * size, 0, 0.081 * size, 0.018, oak)
    side.cyl(0, 0.263 * size, 0, 0.069 * size, 0.005, ink)
  }
}
function miniature(g) {
  // A tabletop model on a green plinth.
  g.box(0, 0.012, 0, 0.354, 0.024, 0.233, '#586545')
  g.box(0, 0.095, -0.023, 0.282, 0.161, 0.153, '#bc986d')
  for (let i = -2; i <= 2; i++) g.box(0.058 * i, 0.102, 0.057, 0.045, 0.125, 0.011, '#413b36')
  for (const side of [-1, 1]) {
    g.box(0.116 * side, 0.121, 0.077, 0.018, 0.193, 0.022, ivory)
    g.beam([0, 0.258, 0], [0.17 * side, 0.193, 0], 0.235, '#9d633b', 0.018)
  }
  g.box(0, 0.193, 0.077, 0.318, 0.029, 0.03, ivory)
}
function boot(g) {
  const leather = 'satin #332a29'
  g.soft(0, 0.018, 0.021, 0.112, 0.033, 0.193, ink)
  g.soft(0, 0.055, 0.018, 0.112, 0.081, 0.184, leather)
  g.cylinder(0, 0.157, -0.015, 0.105, 0.178, 0.11, leather)
  g.cyl(0, 0.253, -0.015, 0.118, 0.029, leather)
  g.cyl(0, 0.267, -0.015, 0.079, 0.004, ink)
  for (let i = 0; i < 5; i++) {
    const y = 0.105 + i * 0.024
    g.rod([-0.028, y, 0.032], [0.028, y + 0.013, 0.032], 0.007, oak)
    g.rod([0.028, y, 0.032], [-0.028, y + 0.013, 0.032], 0.007, oak)
  }
}
function fan(g, r, c) {
  g.box(0, 0.018, 0, 0.232, 0.036, 0.102, oak)
  g.rod([0, 0.007, 0], [0, 0.105, 0], 0.023, ink)
  const center = [0, 0.095, 0.014]
  for (let i = 0; i < 21; i++) {
    const p = (j) => {
      const a = (j / 21 - 0.5) * 2.68
      return [r * Math.sin(a), 0.095 + r * Math.cos(a), j % 2 ? 0.046 : -0.012]
    }
    g.poly([center, p(i), p(i + 1)], [c, '#8a2f1f', clay, '#c68240'][i % 4])
  }
  g.ball(0, 0.092, 0.023, 0.043, 0.042, 0.043, '#edd194')
}
function collection(g, i) {
  if (i === 0) {
    ceramics(g.at(0.357, -0.207))
    print(g.at(1.133, -0.188, -0.063), 0.597, 0.379, '#e7dcd0', [
      '#f3f2e5',
      '#345573',
      '#93897f',
      '#cf835e',
      '#95b4ba',
    ])
    print(g.at(2.526, -0.217, 0.118), 0.868, 0.395, '#94491c', [
      '#d08c4a',
      '#f6c789',
      '#157482',
      '#843820',
      '#a93728',
    ])
  } else if (i === 1) {
    miniature(g.at(0.295, -0.172))
    print(g.at(0.924, -0.161, 0.098), 0.537, 0.414, '#945324', [
      '#c6d4de',
      '#daae52',
      '#438080',
      '#faf3d8',
      '#436386',
    ])
    for (const side of [-1, 1]) boot(g.at(1.981 + 0.089 * side, -0.219, -0.407 + 0.138 * side))
  } else if (i === 2) {
    ceramics(g.at(0.311, -0.206))
    fan(g.at(0.827, -0.189, -0.292), 0.215, '#651e17')
    fan(g.at(1.206, -0.251, -0.332), 0.253, '#721f13')
    g.cyl(1.479, 0.036, -0.149, 0.119, 0.072, oak)
    g.ball(1.479, 0.149, -0.149, 0.152, 0.185, 0.142, clay)
  } else
    print(g.at(0.429, -0.124, 0.053), 0.716, 0.47, ink, [
      ink,
      '#d99e19',
      '#cc565c',
      '#3889b6',
      '#80d8c9',
      '#e87c96',
    ])
}

// Horizontal coordinates follow the flight uphill from the first riser.
// Clear widths end on one shared jamb. Recesses have returns, a deep
// back, a painted soffit and a hardwood lip projecting into the lobby.
const sills = [
  [4.29, 0.525, 0.995],
  [5.063, 1.191, 1.696],
  [5.869, 1.905, 2.414],
  [6.701, 2.629, 3.185],
]
const jamb = 7.54
const end = 7.709
const recess = 0.392
export function displays(f, x, z, H, gradient) {
  const g = pine(f, x, z, half)
  const top = (u) => Math.min(H + 0.002, u * gradient - 0.391)
  const start = 0.391 / gradient
  const face = (lo, hi, base = 0) => {
    const v = [
      [lo, base, 0],
      [hi, base, 0],
      [hi, top(hi), 0],
    ]
    if (lo > start) v.push([lo, top(lo), 0])
    g.poly(v, ivory)
  }
  const strip = (a, b, low, high) => {
    g.box((a + b) / 2, (low + high) / 2, -recess / 2, b - a, high - low, recess, ivory)
  }
  face(start, sills[0][0])
  strip(sills[0][0], jamb, 0, sills[0][1])
  for (let i = 0; i < sills.length; i++) {
    const [a, y, h] = sills[i]
    const w = jamb - a
    const r = g.at(a, 0, 0, y)
    r.box(w / 2, (h - y) / 2, -recess - 0.014, w, h - y, 0.03, 'plaster #b1a293')
    r.box(w / 2, -0.016, (0.035 - recess) / 2, w + 0.018, 0.04, recess + 0.035, oak)
    r.box(w / 2, -0.064, 0.009, w, 0.058, 0.019, 'oak #b77e41')
    r.box(w / 2, h - y - 0.005, -recess / 2, w, 0.012, recess, 'plaster #b7a68c')
    const next = sills[i + 1]
    if (next) {
      strip(a, jamb, h, next[1])
      face(a, next[0], next[1])
    } else face(a, jamb, h)
    g.box(a - 0.011, (y + h) / 2, -recess / 2 - 0.001, 0.022, h - y, recess - 0.002, 'plaster #e3d9c8')
    collection(r, i)
  }
  strip(jamb, end, 0, H)
  g.box((start + end) / 2, 0.034, 0.009, end - start, 0.068, 0.019, 'oak #9d633f')
  g.box((start + end) / 2, 0.013, 0.021, end - start, 0.024, 0.011, 'oak #b97b50')
  g.block((end + start) / 2, -0.019, end - start, 0.117, H, 0, 0, 'rail')
  g.shade((end + start) / 2, 0.019, end - start, 0.143, 0.232)
  const rest = z - end - 35.35
  g.box(end + rest / 2, H / 2, -0.421, rest, H, 0.566, ivory)
  g.box(end + rest / 2, H - 0.255, -0.068, rest, 0.51, 0.164, ivory)
  // Close the inaccessible space below the top landing.
  const topDepth = z - 35.35 - 6.961
  g.block(z - 35.35 - topDepth / 2, -0.916, topDepth, 1.846, H, 0, 0, 'rail')
  // Low upholstered seat visible beside the case in the second frame.
  const bench = g.at(2.603, 0.555)
  bench.box(0, 0.078, 0, 2.241, 0.156, 0.694, ink)
  for (let i = -1; i <= 1; i++) {
    bench.soft(0.792 * i, 0.301, 0, 0.79, 0.358, 0.802, 'fabric #29526b')
  }
  bench.shade(0, 0, 2.396, 0.855, 0.413)
  bench.block(0, 0, 2.38, 0.802, 0.48)
  g.light(5.415, 2.727, 0.931, 3.841, 0.886, '#ffe5c3')
}
