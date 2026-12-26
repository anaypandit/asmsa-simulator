import { half, seed } from './model.js'
import { ink, paper, steel } from './furniture.js'
import { clock } from './history-details.js'
import { sink } from './teach-details.js'

// Relative arrangement and finishes follow the architect's P0540 photo.
// Dimensions are estimates. Model food and tableware at their own scale
// so approaching the bar works as well as the photograph viewpoint.
const satin = 'brushed #989895'
const bright = 'brushed #c8cbcc'
const dark = 'metal #3e4140'
const glass = 'glass #c5e1ef'
const sides = [-1, 1]

function base(f, width, depth, height, inset = 0.11) {
  f.block(0, 0, width, depth, height)
  for (const s of sides) {
    for (const i of sides) {
      const x = s * (width / 2 - 0.098),
        z = i * (depth / 2 - inset - 0.059)
      f.cyl(x, 0.058, z, 0.037, 0.111, steel)
      f.cyl(x, 0.008, z, 0.058, 0.016, dark)
    }
    f.box(
      s * (width / 2 - 0.041),
      height / 2 + 0.034,
      0,
      0.021,
      height - 0.157,
      depth - 2 * inset + 0.016,
      bright,
    )
  }
  f.box(0, height / 2 + 0.038, 0, width - 0.075, height - 0.13, depth - 2 * inset, satin)
  f.box(0, height - 0.019, 0, width, 0.038, depth, bright)
  f.shade(0, 0, width * 1.045, depth * 1.11, 0.56)
}

function dishes(g) {
  base(g, 0.713, 0.698, 0.755, 0.033)
  const blue = '#2259a5',
    teal = '#098b94'
  for (const [x, z, n, c] of [
    [-0.212, -0.208, 2, blue],
    [-0.21, 0, 6, teal],
    [-0.221, 0.201, 4, teal],
    [0, -0.156, 4, blue],
    [-0.012, 0.116, 9, blue],
    [0.208, -0.208, 6, blue],
    [0.215, 0, 10, blue],
    [0.207, 0.209, 5, blue],
  ]) {
    const q = g.at(x, z, 0, 0.755)
    for (let i = 0; i < n; i++) {
      const color = i === n - 1 ? c : i === 0 && n > 3 ? paper : i === 2 && n > 7 ? teal : blue
      q.bowl(0, 0.038 + i * 0.014, 0, 0.178, 0.076, 0.178, 'glaze ' + color)
    }
  }
}

function fruit(f, j, random) {
  // Wire baskets on top of the shield, with oranges, bananas and apples.
  f.cyl(0, 0.006, 0, 0.244, 0.012, dark)
  for (let k = 0; k < 18; k++) {
    const q = f.at(0, 0, (k * Math.PI) / 9)
    q.rod([0, 0.012, 0.081], [0, 0.13, 0.202], 0.006, dark)
    q.rod([0, 0.13, 0.202], [0.0691, 0.13, 0.19], 0.007, ink)
  }
  if (j === 1) {
    for (let k = 0; k < 7; k++) {
      const q = f.at(
        (k - 3) * 0.036,
        random() * 0.05 - 0.025,
        random() * 0.322 - 0.16,
        0.086 + (k % 2) * 0.049,
      )
      q.ball(0, 0.016, 0, 0.052, 0.053, 0.226, '#e0bc32')
      for (const s of sides) q.ball(0, 0.05, s * 0.103, 0.044, 0.046, 0.11, '#f5d94a', 0, s * -0.71)
      q.ball(0, 0.09, 0.149, 0.021, 0.024, 0.028, '#726328')
    }
    return
  }
  for (let k = 0; k < 17; k++) {
    const r = k < 10 ? 0.135 : k < 16 ? 0.073 : 0.023
    const y = k < 10 ? 0.097 : k < 16 ? 0.156 : 0.214
    const q = f.at(Math.sin(k * 0.628) * r, Math.cos(k * 0.628) * r, 0, y + 0.014 * random())
    const c = j === 2 ? (k % 3 ? '#9c1c1d' : '#be3022') : k % 3 ? '#ed8921' : '#daa533'
    q.ball(0, 0, 0, 0.091, 0.089, 0.089, c)
    if (j === 2) q.rod([0, 0.039, 0], [0.009, 0.059, 0.003], 0.006, '#59452f')
  }
}

function pan(q, i, random) {
  const palette = [
    ['#88a64c', '#f5edcb', '#9bbe51', '#6c4565'],
    ['#a7b644', '#426d2c', '#629634'],
    ['#efc043', '#cb701b', '#e89023'],
    ['#c5cc95', '#e8e1c3', '#f9f1ed'],
    ['#eab982', '#ad5933', '#f1d4a2'],
    ['#66a247', '#d76037', '#edc742'],
    ['#e3d3a6', '#fff2d1', '#f0e2c7'],
  ][i % 7]
  q.soft(0, 0.005, 0, 0.319, 0.021, 0.477, bright)
  q.box(0, 0.016, 0, 0.292, 0.008, 0.449, dark)
  q.soft(0, 0.021, 0, 0.273, 0.017, 0.436, palette[0])
  for (let n = 0; n < 24; n++) {
    const x = ((n % 4) - 1.5) * 0.064 + 0.018 * random()
    const z = (Math.floor(n / 4) - 2.5) * 0.068 + 0.014 * random()
    const c = palette[Math.floor(random() * palette.length)]
    q.ball(
      x,
      0.025 + 0.018 * random(),
      z,
      0.078,
      0.034,
      0.071,
      c,
      random() * 3,
      (random() - 0.5) * 1.39,
      0.136,
    )
  }
  // Tongs straddle the lip and rest against the inside of the pan.
  const t = q.at(0.036, 0.133, random() * 0.741 - 0.34)
  for (const s of sides) {
    t.rod([s * 0.005, 0.103, 0.183], [s * 0.022, 0.04, -0.072], 0.012, ink)
    t.ball(s * 0.022, 0.04, -0.071, 0.035, 0.017, 0.057, ink, 0, -0.25)
  }
}

function salad(t, random) {
  base(t, 3.169, 1.246, 0.89, 0.202)
  const end = t.at(-1.585, 0, -half)
  end.box(-0.298, 0.548, 0.002, 0.198, 0.229, 0.028, dark)
  for (let j = 0; j < 10; j++) end.box(-0.298, 0.45 + j * 0.022, 0.026, 0.19, 0.015, 0.039, bright, 0, 0.25)
  for (let i = 0; i < 7; i++) pan(t.at(-1.214 + i * 0.335, 0, 0, 0.89), i, random)
  for (const s of sides) {
    t.box(s * 1.49, 1.188, 0, 0.043, 0.618, 0.151, bright)
    t.box(0, 1.482, s * 0.189, 3.129, 0.052, 0.018, bright)
    t.box(0, 1.354, s * 0.287, 3.104, 0.331, 0.009, glass, 0, -s * 0.683)
    t.box(0, 1.228, s * 0.392, 3.104, 0.011, 0.012, steel)
    t.box(s * 1.561, 1.48, 0, 0.015, 0.049, 0.382, bright)
    t.box(s * 1.539, 1.329, 0, 0.009, 0.257, 0.492, glass)
  }
  t.box(0, 1.486, 0, 3.112, 0.038, 0.369, satin)
  for (let j = 0; j < 3; j++) fruit(t.at(1.033 - j * 0.926, 0, 0, 1.506), j, random)
  for (const s of sides) {
    const p = t.at(1.283, s * 0.324, 0, 0.89)
    p.cyl(0, 0.088, 0, 0.103, 0.176, s === 1 ? paper : '#e4b533')
    p.cyl(0, 0.2, 0, 0.061, 0.062, s === 1 ? paper : '#efc43e')
    p.cyl(0, 0.241, 0, 0.078, 0.031, '#d6d3c6')
  }
  dishes(t.at(-1.91, 0))
}

function line(f, w, random, front) {
  base(f, w, 0.913, 0.894, 0.078)
  for (const s of sides) {
    const x = s * (w / 2 - 0.076)
    f.rod([x, 0.887, 0.308], [x, 1.231, 0.249], 0.024, steel)
    f.rod([x, 1.231, 0.249], [x, 1.231, -0.157], 0.024, steel)
  }
  f.box(0, 1.238, 0.047, w, 0.022, 0.469, bright)
  f.box(0, 1.093, 0.281, w - 0.11, 0.276, 0.012, glass, 0, -0.172)
  if (front) {
    sink(f.at(-0.422, 0.023, Math.PI, 0.895))
    for (let j = 0; j < 3; j++) {
      const g = f.at(-1.017 + 0.128 * j, -0.073, 0, 0.894)
      g.cyl(0, 0.085, 0, 0.081, 0.172, j === 1 ? '#dfa332' : '#912f1c')
      g.cyl(0, 0.077, 0, 0.084, 0.084, paper)
      g.cyl(0, 0.192, 0, 0.044, 0.054, '#b33424')
      g.cyl(0, 0.219, 0, 0.022, 0.036, '#b33424')
    }
  }
  const n = front ? 4 : 5
  for (let j = 0; j < n; j++) pan(f.at(w / 2 - 0.251 - j * 0.341, -0.031, 0, 0.891), 6 - j, random)
}

function rear(f, w) {
  const rnd = seed('cafe tiles')
  for (let row = 0; row < 19; row++) {
    const length = 0.82
    const shift = length * 0.333 * (row % 3)
    for (let k = 0; k <= Math.ceil(w / length); k++) {
      const a = Math.max(0, length * k - shift),
        b = Math.min(w, length * (k + 1) - shift)
      const color = ['#55545a', '#878685', '#cfc7b1', '#e2d4b2', '#a5a4a2'][Math.floor(rnd() * 5)]
      if (b > a)
        f.box((a + b - w) / 2, 0.089 + row * 0.178, 0, b - a - 0.005, 0.174, 0.052, 'plaster ' + color)
    }
  }
  // Wire rack, small counter and cold case at the end of the queue.
  const g = f.at(-1.154, 0.496)
  base(g, 1.618, 0.772, 0.878, 0.039)
  for (const s of sides) for (const z of [-0.317, 0.317]) g.cyl(s * 0.744, 1.319, z, 0.029, 0.871, dark)
  for (const y of [1.316, 1.713]) {
    g.box(0, y, 0, 1.56, 0.044, 0.69, dark)
    for (let i = 0; i < 5; i++)
      g.soft(-0.607 + i * 0.296, y + 0.064, 0.031, 0.24, 0.087, 0.362, i % 2 ? '#d5a754' : '#b5792f')
  }
  for (const s of sides) {
    g.cyl(s * 0.351, 1.018, 0, 0.365, 0.283, satin)
    g.cyl(s * 0.351, 1.167, 0, 0.39, 0.025, bright)
    g.cyl(s * 0.351, 1.194, 0, 0.073, 0.047, ink)
  }
  const cooler = f.at(-2.527, 0.495)
  base(cooler, 1.018, 0.812, 0.901, 0.037)
  cooler.box(0, 0.473, 0.374, 0.948, 0.74, 0.016, '#ead381')
  cooler.box(0, 0.473, 0.385, 0.579, 0.144, 0.012, '#f4edda')
  cooler.label(0, 0.475, 0.394, 0.491, 0.105, 'Ice cream', '#f4edda', '#514c43')
  for (const s of sides) {
    cooler.box(s * 0.49, 1.086, 0, 0.029, 0.391, 0.769, paper)
  }
  for (const z of [-0.363, 0.362]) cooler.box(0, 1.086, z, 0.952, 0.382, 0.011, glass)
  cooler.box(0, 1.286, 0, 1.01, 0.044, 0.787, bright)
}

function range(q, H) {
  const w = 3.812
  base(q, w, 0.901, 0.874, 0.03)
  q.box(0, 1.549, -0.406, w, 1.382, 0.065, satin)
  q.box(0, 0.631, 0.434, w - 0.101, 0.422, 0.047, dark)
  for (let j = -2; j <= 2; j++) {
    const g = q.at(0.69 * j, 0)
    g.box(0, 0.891, 0, 0.661, 0.042, 0.709, ink)
    g.box(0, 0.904, 0, 0.606, 0.04, 0.619, 'metal #62615c')
    for (const s of sides) g.cylinder(s * 0.229, 0.781, 0.478, 0.054, 0.029, 0.054, ink, 0, half)
    g.box(0, 0.551, 0.462, 0.603, 0.177, 0.026, ink)
    g.box(0, 0.688, 0.472, 0.518, 0.031, 0.06, steel)
  }
  q.box(0, (H + 2.173) / 2, 0.139, w + 0.037, H - 2.173, 1.241, satin)
  q.box(0, 2.139, 0.153, w, 0.068, 1.171, bright)
  q.box(0, 2.092, 0.584, w - 0.263, 0.032, 0.082, 'glow #fff9da')
  q.light(0, 1.984, 0.584, 1.231, 0.712)
  for (let i = 0; i < 29; i++) q.box(-1.68 + i * 0.12, 2.098, 0.032, 0.075, 0.029, 0.76, dark)
}

function grid(f, w, d, H) {
  const deck = 'metal #383633'
  const y = H - 0.398
  for (let i = -8; i <= 8; i++) f.box(0, y, i * 0.61, w, 0.029, 0.011, deck)
  for (let i = -5; i <= 5; i++) f.box(i * 0.611, y, 0, 0.014, 0.031, d, deck)
  for (const x of [-2.011, 0.023, 1.806]) {
    f.box(x, y - 0.153, 0, 0.024, 0.023, d - 0.42, steel)
    for (let i = -3; i <= 3; i++) {
      const g = f.at(x, i * 1.344 + 0.116)
      const a = Math.sin(i * 1.7) * 0.248
      g.cyl(0, y - 0.074, 0, 0.014, 0.153, steel)
      g.cyl(0, y - 0.188, 0, 0.027, 0.078, steel)
      g.cylinder(0, y - 0.262, 0, 0.066, 0.096, 0.066, satin, 0, 0, a)
      g.cylinder(
        0.056 * Math.sin(a),
        y - 0.262 - 0.056 * Math.cos(a),
        0,
        0.062,
        0.023,
        0.068,
        'glow #fffbea',
        0,
        0,
        a,
      )
      g.light(0, y - 0.321, 0, 2.426, 1.147, '#fff6dd', true)
    }
  }
}

export function servery(f, w, d, H) {
  const rnd = seed('salad bar')
  rear(f.at(0, -d / 2 + 0.139), w - 0.238)
  range(f.at(w / 2 - 0.588, -2.929, -half), H - 0.407)
  clock(f.at(w / 2 - 0.131, 0.857, -half, 1.984), 0.397)
  line(f.at(1.693, 1.094, -half), 2.622, rnd, true)
  line(f.at(0.971, -2.398, -half), 1.884, rnd, false)
  salad(f.at(-1.031, 0.352, half), rnd)
  grid(f, w, d, H)
  f.target(-2.246, d / 2 - 0.897, Math.PI - 0.562, 0.044)
}
// Illustrative dry storage. The shorter island leaves room to turn a
// cart in front of the kitchen door. Keep the east window unobstructed.
export function pantry(f, w, d) {
  const rnd = seed('dry storage')
  function rack(g, length, rows) {
    const H = 0.372 * rows + 0.098
    for (const s of sides)
      for (const z of [-0.258, 0.258]) g.cyl(s * (length / 2 - 0.017), H / 2, z, 0.031, H, dark)
    g.block(0, 0, length, 0.574, H)
    g.shade(0, 0, length, 0.608)
    const n = Math.floor(length / 0.462)
    for (let k = 0; k < rows; k++) {
      const shelf = g.at(0, 0, 0, k * 0.372 + 0.153)
      shelf.box(0, -0.021, 0, length, 0.042, 0.552, steel)
      for (let i = 0; i < n; i++) {
        const u = shelf.at(((i + 0.5) / n - 0.5) * length, 0.014, (rnd() - 0.5) * 0.055)
        if (rnd() > 0.941) continue
        if (k === 0 || rnd() > 0.52) {
          const h = 0.186 + 0.127 * rnd()
          u.soft(0, h / 2, 0, 0.428, h, 0.462, k % 2 ? '#bea270' : '#c5aa7b')
          u.box(0, h + 0.001, 0, 0.069, 0.003, 0.452, '#d3b989')
          u.box(-0.076, h / 2, 0.232, 0.161, 0.081, 0.004, paper)
          u.box(-0.087, h / 2 + 0.012, 0.235, 0.108, 0.013, 0.003, '#53493b')
        } else {
          const color = ['#a1402f', '#387265', '#366187', '#e6b356'][Math.floor(rnd() * 4)]
          for (const a of sides)
            for (const z of sides) {
              const p = u.at(a * 0.101, z * 0.107)
              p.cyl(0, 0.133, 0, 0.181, 0.266, steel)
              p.cyl(0, 0.134, 0, 0.182, 0.244, color)
              p.cyl(0, 0.136, 0, 0.184, 0.068, paper)
              p.cyl(0, 0.259, 0, 0.187, 0.017, steel)
            }
        }
      }
    }
  }
  rack(f.at(-w / 2 + 0.459, 0.297, half), d - 1.28, 5)
  rack(f.at(0.067, -d / 2 + 0.479), w - 0.762, 5)
  rack(f.at(0.273, 0.026), w - 3.374, 4)
  rack(f.at(w / 2 - 0.482, 0.287, -half), d - 1.351, 2)
  f.target(-0.397, d / 2 - 0.644, Math.PI + 0.528, 0.17)
}
