import { ink, paper, steel } from './furniture.js'
import { half } from './model.js'

const sheet = 'metal #adb4b6',
  edge = 'metal #dee0dc',
  rubber = 'rubber #383e43'
const sides = [-1, 1]

// The view through the partly open kitchen door shows a rack with
// stacked trays. Dimensions and equipment beyond that sightline are
// illustrative. Keep the rolling rack separate from the prep table.
function trayCart(q) {
  for (const s of sides) {
    const side = q.at(s * 0.269, 0)
    for (const v of [-0.286, 0.286]) {
      const post = side.at(0, v)
      post.box(0, 1.024, 0, 0.034, 1.782, 0.038, sheet)
      post.box(-0.017 * s, 1.024, 0, 0.008, 1.765, 0.04, edge)
      post.cyl(0, 0.116, 0, 0.037, 0.064, steel)
      const wheel = post.at(0, 0, s * v + 0.166)
      wheel.cylinder(0, 0.051, 0.013, 0.101, 0.046, 0.101, rubber, 0, 0, half)
      wheel.cylinder(0, 0.051, 0.013, 0.049, 0.056, 0.049, steel, 0, 0, half)
      for (const u of [-0.032, 0.032]) wheel.box(u, 0.083, 0.012, 0.009, 0.076, 0.044, sheet)
    }
    for (const y of [0.154, 1.865]) side.box(0, y, 0, 0.029, 0.077, 0.61, sheet)
    side.beam([0, 0.178, 0.274], [0, 1.82, -0.274], 0.021, steel, 0.038)
  }
  for (let i = 0; i < 17; i++) {
    const y = 0.232 + i * 0.096
    for (const s of sides) q.box(s * 0.232, y, 0, 0.049, 0.014, 0.618, steel)
    if ([1, 4, 10, 11, 12].includes(i)) continue
    const depth = 0.596
    const pan = q.at(0, ((i % 3) - 1) * 0.041, 0, y + 0.007)
    pan.box(0, 0.014, 0, 0.457, 0.028, depth, i % 3 === 2 ? 'metal #606366' : sheet)
    pan.box(0, 0.027, 0, 0.477, 0.008, depth + 0.01, edge)
    pan.box(0, 0.031, 0, 0.431, 0.004, depth - 0.027, i % 4 === 2 ? '#f3e9cf' : 'metal #8a9195')
  }
  q.box(0, 1.91, 0, 0.584, 0.034, 0.666, sheet)
  q.box(0, 0.155, 0, 0.524, 0.021, 0.568, steel)
  q.shade(0, 0, 0.686, 0.744, 0.65)
  q.block(0, 0, 0.594, 0.691, 1.927)
}

function dryingRack(q) {
  q.box(0, 0.012, 0, 0.586, 0.024, 0.471, '#737b7a')
  for (const s of sides) {
    q.rod([-0.277, 0.154, 0.217 * s], [0.277, 0.154, 0.217 * s], 0.014, steel)
    for (const u of [-0.272, 0.272]) q.cyl(u, 0.093, s * 0.217, 0.015, 0.173, steel)
    q.rod([s * 0.274, 0.17, -0.221], [s * 0.274, 0.17, 0.221], 0.015, steel)
  }
  for (let i = 0; i < 11; i++) {
    const x = i * 0.045 - 0.231
    for (const v of [-0.101, 0.101]) q.rod([x, 0.02, v], [x + 0.025, 0.109, v], 0.008, steel)
    if (i === 2 || i === 5 || i > 8) continue
    const a = half + 0.204
    q.cylinder(x, 0.158, 0, 0.26, 0.012, 0.26, paper, 0, 0, a)
    q.cylinder(x + 0.008, 0.157, 0, 0.173, 0.012, 0.173, '#d4d4ca', 0, 0, a)
  }
}

function pots(q) {
  // Store pans upright on the shelf under the pass-through window.
  for (let i = 0; i < 4; i++) {
    const p = q.at(-0.711 + i * 0.463, 0, 0.296 * Math.sin(i * 4.4))
    const h = 0.195 + (i % 2) * 0.063
    p.cyl(0, h / 2, 0, 0.304, h, sheet)
    p.cyl(0, h - 0.008, 0, 0.315, 0.016, edge)
    p.cyl(0, h + 0.006, 0, 0.309, 0.014, steel)
    p.cyl(0, h + 0.031, 0, 0.058, 0.035, ink)
    for (const s of sides) {
      for (const z of [-0.046, 0.046])
        p.rod([s * 0.145, h - 0.054, z], [s * 0.192, h - 0.036, z], 0.017, steel)
      p.rod([s * 0.192, h - 0.036, -0.046], [s * 0.192, h - 0.036, 0.046], 0.019, steel)
    }
  }
}

export function kitchenDetails(f, w, d) {
  trayCart(f.at(-0.012, 0.226, -half - 0.115))
  // A stainless return below the service opening terminates before
  // the door. Keep the opening clear from eye level on either side.
  const pass = f.at(-w / 2 + 0.397, d / 2 - 1.823, half)
  pass.box(0, 0.916, 0, 2.239, 0.057, 0.648, sheet)
  for (const s of sides)
    for (const z of [-0.242, 0.239]) {
      pass.cyl(s * 1.031, 0.448, z, 0.051, 0.873, steel)
      pass.cyl(s * 1.031, 0.018, z, 0.065, 0.036, rubber)
    }
  pass.box(0, 0.177, 0, 2.091, 0.035, 0.521, steel)
  pots(pass.at(0, 0, 0, 0.1945))
  pass.block(0, 0, 2.239, 0.648, 0.945)
  pass.shade(0, 0, 2.236, 0.692, 0.441)
  const sink = f.at(w / 2 - 0.556, -0.476, -half)
  dryingRack(sink.at(1.264, -0.065, 0, 0.892))
  const end = sink.at(-3.592, 0.041, 0, 0.892)
  for (let i = -1; i <= 1; i++) {
    const q = end.at(i * 0.511, 0, i * 0.083)
    const h = 0.331 + (i + 1) * 0.073
    q.soft(0, h * 0.5, 0, 0.418, h, 0.343, '#e0ded0')
    q.box(0, h + 0.016, 0, 0.439, 0.036, 0.354, ['#4c8393', '#606b76', '#568873'][i + 1])
    q.box(0, h * 0.662, 0.172, 0.187, 0.076, 0.002, paper)
  }
}
