import { half, sequence } from './model.js'
import { steel, ink, paper } from './furniture.js'

// ASMSA's 2026–27 student handbook lists five game tables. The models
// represent those activities. Their colors, positions and condition in
// the illustrated Student Union are estimates.
const wood = 'oak #744634',
  rail = 'oak #955f41',
  slate = 'metal #333738'
function legs(g, x, z, w, h, col) {
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      g.soft(s * x, h / 2 + 0.027, t * z, w, h - 0.034, w, col)
      g.cyl(s * x, 0.024, t * z, w * 1.07, 0.048, slate)
    }
}
function table(g, w, d, mat) {
  g.block(0, 0, w, d, 0.845)
  g.shade(0, 0, w, d, 0.658)
  g.soft(0, 0.622, 0, w - 0.116, 0.227, d - 0.116, mat)
  g.box(0, 0.515, 0, w - 0.169, 0.034, d - 0.168, slate)
}
function billiards(f, racked) {
  const w = 2.439,
    d = 1.361
  const felt = 'fabric #27775c',
    bank = 'fabric #225846'
  table(f, w, d, wood)
  legs(f, 0.877, 0.416, 0.207, 0.575, wood)
  f.box(0, 0.738, 0, 2.338, 0.063, 1.281, felt)
  for (const s of [-1, 1]) {
    f.soft(0, 0.632, 0.623 * s, 2.255, 0.088, 0.013, 'oak #4b372c')
    f.soft(1.147 * s, 0.757, 0, 0.147, 0.115, 1.252, rail)
    f.box(1.066 * s, 0.779, 0, 0.046, 0.048, 0.963, bank)
    for (let i = -1; i <= 1; i++) f.cyl(s * 1.142, 0.817, 0.263 * i, 0.019, 0.005, paper)
    for (const t of [-1, 1]) {
      f.soft(s * 0.558, 0.757, 0.619 * t, 1.014, 0.113, 0.127, rail)
      f.box(s * 0.528, 0.782, 0.546 * t, 0.915, 0.054, 0.046, bank)
      for (let i = 1; i <= 3; i++) f.cyl(0.261 * i * s, 0.816, 0.619 * t, 0.019, 0.006, paper)
    }
    for (const i of [-1, 0, 1]) {
      const x = 1.076 * i,
        z = (i ? 0.541 : 0.562) * s
      f.cyl(x, 0.799, z, 0.151, 0.039, slate)
      f.cyl(x, 0.818, z, 0.113, 0.006, '#141818')
    }
  }
  const colors = ['#edc040', '#285397', '#a6352f', '#603b70', '#e66f30', '#1d674d', '#843531', '#252427']
  const ball = (x, z, c, stripe = false) => {
    f.ball(x, 0.799, z, 0.057, 0.057, 0.057, stripe ? paper : c)
    if (stripe) f.ball(x, 0.799, z, 0.058, 0.047, 0.058, c)
    if (c !== paper) f.cyl(x, 0.827, z, 0.017, 0.002, paper)
  }
  if (racked) {
    let k = 0
    for (let i = 0; i < 5; i++)
      for (let j = 0; j <= i; j++) {
        const index = (k++ * 5 + 2) % 15
        ball(0.406 + i * 0.051, (j - i * 0.5) * 0.058, colors[index % 8], index >= 8)
      }
    ball(-0.567, -0.024, paper)
  } else {
    for (const [x, z, i] of [
      [0.457, 0.33, 6],
      [-0.331, -0.192, 2],
      [0.285, -0.072, 7],
      [0.912, -0.412, 3],
      [-0.79, 0.262, 0],
      [-0.316, 0.015, 5],
      [0.025, 0.398, 2],
    ])
      ball(x, z, colors[i], x > 0.36)
    ball(-0.15, -0.235, paper)
  }
  f.box(0.844, 0.833, 0.611, 0.027, 0.028, 0.027, '#4f8795')
}
function cueRack(f) {
  for (const y of [0.302, 1.457]) f.soft(0, y, 0, 1.26, 0.058, 0.133, rail)
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.126
    f.cyl(x, 0.597, 0.046, 0.034, 0.542, i % 3 === 0 ? ink : wood)
    f.cyl(x, 0.871, 0.046, 0.029, 0.041, steel)
    f.cyl(x, 1.329, 0.046, 0.018, 0.894, 'oak #ddb479')
    f.cyl(x, 1.78, 0.046, 0.014, 0.021, '#497696')
  }
}
export function pong(f) {
  f.block(0, 0, 2.746, 1.589, 0.802)
  f.shade(0, 0, 2.751, 1.53, 0.369)
  f.soft(0, 0.727, 0, 2.74, 0.062, 1.525, '#244968')
  f.box(0, 0.761, 0, 2.734, 0.003, 0.006, paper)
  for (const s of [-1, 1]) {
    f.box(1.36 * s, 0.761, 0, 0.017, 0.003, 1.522, paper)
    f.box(0, 0.761, 0.75 * s, 2.732, 0.003, 0.018, paper)
    // Net clamps bridge the overhang between the table and posts.
    f.box(0, 0.829, 0.804 * s, 0.024, 0.191, 0.024, slate)
    f.box(0, 0.742, 0.773 * s, 0.031, 0.022, 0.085, slate)
    f.box(0, 0.693, 0.765 * s, 0.031, 0.021, 0.075, slate)
    f.box(0, 0.718, 0.794 * s, 0.032, 0.069, 0.017, slate)
    f.cyl(0, 0.674, 0.745 * s, 0.014, 0.045, steel)
    f.box(0, 0.494, 0.574 * s, 1.93, 0.043, 0.037, slate)
    for (const t of [-1, 1]) {
      f.box(1.063 * s, 0.407, 0.574 * t, 0.049, 0.598, 0.044, slate)
      f.rod([0.179 * s, 0.655, 0.574 * t], [1.063 * s, 0.221, 0.574 * t], 0.031, slate)
      f.cylinder(1.063 * s, 0.071, 0.574 * t, 0.134, 0.039, 0.134, ink, 0, half)
    }
    const bat = f.at(1.08 * s, 0.372 * s, s * 0.78)
    bat.cyl(0, 0.773, 0, 0.173, 0.018, wood, 0.186)
    bat.cyl(0, 0.785, 0, 0.167, 0.007, s === 1 ? '#b9463c' : '#282e32', 0.18)
    bat.soft(0, 0.778, 0.115, 0.037, 0.034, 0.137, 'oak #c09763')
  }
  f.box(0, 0.849, 0, 0.009, 0.132, 1.607, 'fabric #24343b')
  for (let j = -50; j <= 50; j++) f.box(0, 0.849, j * 0.0158, 0.011, 0.128, 0.0014, '#617485')
  for (let j = -3; j <= 3; j++) f.box(0, 0.849 + j * 0.016, 0, 0.0115, 0.0014, 1.593, '#617485')
  f.box(0, 0.913, 0, 0.019, 0.016, 1.635, paper)
  f.ball(0.726, 0.783, -0.143, 0.04, 0.04, 0.04, '#f79424')
}
export function hockey(f) {
  const w = 1.929,
    d = 1.076
  table(f, w, d, '#253b48')
  legs(f, 0.704, 0.319, 0.122, 0.567, slate)
  f.soft(0, 0.755, 0, w - 0.06, 0.059, d - 0.05, paper)
  f.box(0, 0.786, 0, 0.011, 0.002, 0.946, '#cf4541')
  f.cyl(0, 0.786, 0, 0.293, 0.003, '#c13b3c')
  f.cyl(0, 0.788, 0, 0.27, 0.003, paper)
  for (const s of [-1, 1]) {
    f.soft(0, 0.791, 0.507 * s, w, 0.132, 0.068, '#236070')
    f.box(0, 0.791, 0.542 * s, w - 0.204, 0.018, 0.003, '#e08439')
    f.soft(0.927 * s, 0.798, 0, 0.084, 0.125, 0.937, slate)
    f.soft(0.935 * s, 0.808, 0, 0.121, 0.066, 0.281, ink)
    f.box(s * 0.661, 0.788, 0, 0.013, 0.002, 0.943, '#376589')
    const x = 0.641 * s,
      z = -0.191 * s
    const color = s < 0 ? '#c22d29' : '#277396'
    f.cyl(x, 0.809, z, 0.109, 0.041, color)
    f.cyl(x, 0.855, z, 0.042, 0.086, color)
    f.ball(x, 0.891, z, 0.069, 0.054, 0.069, color)
  }
  f.cyl(0.272, 0.792, 0.122, 0.075, 0.012, ink)
}

export function playArea(f) {
  billiards(f.at(-4.05, -3.055), false)
  billiards(f.at(-0.135, -3.055), true)
  cueRack(f.at(-2.018, -4.807))
  pong(f.at(4.022, -3.065))
}

export function foosball(f) {
  const blue = '#386785',
    red = '#af4630',
    wood = 'oak #a77951'
  f.box(0, 0.755, 0, 1.521, 0.139, 0.816, wood)
  f.box(0, 0.829, 0, 1.503, 0.014, 0.784, '#3e7866')
  f.box(0, 0.839, 0, 0.013, 0.005, 0.778, paper)
  for (const s of [-1, 1]) {
    f.box(0, 0.871, s * 0.425, 1.589, 0.231, 0.079, wood)
    f.box(s * 0.766, 0.876, 0, 0.071, 0.229, 0.811, wood)
    f.box(s * 0.726, 0.885, 0, 0.012, 0.107, 0.209, ink)
    for (const t of [-1, 1]) {
      f.box(s * 0.616, 0.359, t * 0.282, 0.116, 0.717, 0.123, ink)
      f.box(s * 0.616, 0.033, t * 0.282, 0.146, 0.061, 0.156, steel)
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 0.177,
      side = i % 2 === 0 ? -1 : 1
    f.rod([x, 0.924, -0.627], [x, 0.924, 0.627], 0.017, steel)
    f.rod([x, 0.924, 0.594 * side], [x, 0.924, 0.752 * side], 0.049, ink)
    const n = [1, 2, 3, 4, 4, 3, 2, 1][i]
    sequence(-0.274, 0.274, n, (z) => {
      f.ball(x, 1.007, z, 0.05, 0.052, 0.049, ink)
      f.soft(x, 0.941, z, 0.049, 0.084, 0.062, side === 1 ? blue : red)
      f.box(x, 0.873, z, 0.031, 0.062, 0.024, ink)
    })
  }
  f.ball(-0.012, 0.852, 0.116, 0.029, 0.029, 0.029, paper)
  f.block(0, 0, 1.615, 1.423, 1.036)
  f.shade(0, 0, 1.58, 0.823, 0.586)
}
