import { half, seed } from './model.js'
import { ink, paper, steel } from './furniture.js'
import { clock } from './history-details.js'
import { sink } from './teach-details.js'
import { localTime } from '../sun.js'

// Relative arrangement and finishes follow the architect's P0540 photo.
// Dimensions are estimates. Model food and tableware at their own scale
// so approaching the bar works as well as the photograph viewpoint.
const satin = 'brushed #858b8d'
const bright = 'brushed #bbc4c8'
const dark = 'metal #3e4140'
const glass = 'glass #aac8cd counter'
const rim = 'metal #899a99'
const sides = [-1, 1]

function base(f, width, depth, height, inset = 0.11, overhang = 0) {
  const span = width + 2 * overhang
  if (overhang) f.block(0, 0, span, depth, height, 0, height - 0.038)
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
  f.box(0, height - 0.019, 0, span, 0.038, depth, bright)
  // Return the steel skin around the corners. Keep a thin reveal
  // just under the rolled edge and a darker rail above the feet.
  for (const s of sides) {
    const q = f.at(0, s * (depth / 2 - inset), s < 0 ? Math.PI : 0)
    q.box(0, height - 0.046, 0.002, span - 0.083, 0.011, 0.009, dark)
    q.box(0, 0.112, 0.003, width - 0.078, 0.021, 0.009, 'brushed #595c5b')
    q.box(0, height - 0.011, inset, span - 0.012, 0.009, 0.005, steel)
    q.box(0, height - 0.035, inset, span - 0.008, 0.006, 0.004, dark)
    for (const j of sides)
      q.box(j * (width / 2 - 0.045), (height + 0.06) / 2, 0.006, 0.018, height - 0.14, 0.013, bright)
    if (width > 1.9) q.box(0, (height + 0.07) / 2, 0.002, 0.006, height - 0.169, 0.007, 'brushed #606365')
  }
  // Folded edge and curved stainless gussets beneath the projecting lip.
  if (inset > 0.075)
    for (const s of sides) {
      const face = f.at(0, s * (depth / 2 - inset), s < 0 ? Math.PI : 0, height - 0.037)
      for (const x of [-width / 2 + 0.095, width / 2 - 0.095]) {
        const at = (u) => [x, -0.167 * (1 - u) ** 2, inset * u * u]
        face.poly([[x, 0, -0.006], at(0), at(0.25), at(0.5), at(0.75), at(1)], bright)
        face.box(x, -0.079, 0.004, 0.029, 0.17, 0.012, bright)
      }
    }
  f.shade(0, 0, width * 1.045, depth * 1.11, 0.56)
}

function dishes(g) {
  base(g, 0.784, 0.698, 0.721, 0.033)
  g.block(0, 0, 0.708, 0.661, 0.939, 0, 0.721)
  const blue = '#174797',
    teal = '#018688'
  for (const [x, z, n, c] of [
    [0.16, -0.235, 6, blue],
    [0.135, -0.033, 11, blue],
    [0.11, 0.167, 6, blue],
    [-0.08, 0.158, 5, blue],
    [-0.271, 0.158, 3, blue],
    [-0.251, -0.033, 4, teal],
    [-0.275, -0.233, 5, teal],
    [-0.057, -0.232, 10, blue],
  ]) {
    const q = g.at(x, z, 0, 0.721)
    for (let i = 0; i < n; i++) {
      const color =
        i === n - 1
          ? c
          : (i === 0 && c === teal && n === 5) || (i === 7 && n === 11) || (i === 1 && n === 10)
            ? '#cbd0d1'
            : (i === 2 && n > 6) || (x === 0.16 && i === 1)
              ? teal
              : blue
      q.bowl(0, 0.038 + i * 0.014, 0, 0.178, 0.076, 0.178, 'glaze ' + color)
    }
  }
}

function fruit(f, j, random) {
  // Wire baskets on top of the shield, with oranges, bananas and apples.
  f.cyl(0, 0.006, 0, 0.244, 0.012, dark)
  for (let k = 0; k < 18; k++) {
    const q = f.at(0, 0, (k * Math.PI) / 9)
    q.beam([0, 0.012, 0.081], [0, 0.13, 0.202], 0.006, dark)
    q.beam([0, 0.13, 0.202], [0.0691, 0.13, 0.19], 0.007, ink)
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
      q.pebble(0, 0.082, 0.143, 0.021, 0.024, 0.028, '#726328')
    }
    return
  }
  for (let k = 0; k < 17; k++) {
    const r = k < 10 ? 0.135 : k < 16 ? 0.073 : 0.023
    const y = k < 10 ? 0.097 : k < 16 ? 0.156 : 0.214
    const q = f.at(Math.sin(k * 0.628) * r, Math.cos(k * 0.628) * r, 0, y + 0.014 * random())
    const c = j === 2 ? (k % 3 ? 'glaze #8b2024' : 'glaze #b83a2c') : k % 3 ? '#ed8921' : '#daa533'
    q.ball(0, 0, 0, 0.091, 0.089, 0.089, c)
    if (j === 2) q.beam([0, 0.039, 0], [0.009, 0.059, 0.003], 0.006, '#59452f')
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
  q.soft(0, 0.007, 0, 0.319, 0.021, 0.477, bright)
  q.box(0, 0.016, 0, 0.292, 0.008, 0.449, dark)
  q.soft(0, 0.018, 0, 0.273, 0.014, 0.436, palette[0])
  for (const s of sides) {
    q.box(0, 0.021, s * 0.23, 0.302, 0.01, 0.018, steel)
    q.box(s * 0.151, 0.021, 0, 0.016, 0.01, 0.449, steel)
  }
  // Use irregular, low-poly pieces for loose ingredients. Tilted slices
  // expose the skin, cut faces and a few bright strands in the greens.
  for (let n = 0; n < 24; n++) {
    const x = ((n % 4) - 1.5) * 0.062 + 0.015 * (random() - 0.5)
    const z = (Math.floor(n / 4) - 2.5) * 0.067 + 0.014 * (random() - 0.5)
    const c = palette[Math.floor(random() * palette.length)]
    const a = random() * 3
    const y = 0.026 + 0.007 * random()
    if (i === 1 && n % 3 === 1) {
      const angle = 0.297 + 0.362 * random()
      q.cylinder(x, y, z, 0.072, 0.015, 0.061, '#538439', a, angle)
      q.cylinder(x, y + 0.009, z, 0.057, 0.003, 0.049, '#d8d99c', a, angle)
    } else if (i === 2) {
      q.pebble(x, y, z, 0.079, 0.028, 0.035, c, a, 0.485)
      if (n % 2 === 0) q.box(x, y + 0.014, z, 0.088, 0.012, 0.013, '#f49a31', a + 1, 0.34)
    } else if (i < 2) {
      q.pebble(x, y, z, 0.089, 0.016, 0.074, c, a, (random() - 0.5) * 1.418, 0.136)
      if (n % 2 === 1)
        q.pebble(x, y + 0.007, z, 0.067, 0.013, 0.068, n % 5 === 0 ? '#733e55' : '#8cb65d', a + 1, -0.514)
    } else {
      q.pebble(x, y, z, 0.073, 0.037, 0.067, c, a, (random() - 0.5) * 0.65, 0.136)
      if (n % 3 === 0) q.pebble(x + 0.013, y + 0.021, z - 0.014, 0.052, 0.026, 0.034, c, a + 1.35)
    }
  }
  // The pair rests against the front rail. Separate jaws reach into the
  // well and a riveted hinge projects towards the open side of the bar.
  const t = q.at(0.013, 0, random() * 0.46 - 0.23)
  // The rim is 26 mm above the tray. Let the steel bear on it and
  // leave enough clearance for the hinge behind the slanted glass.
  const pivot = [0, 0.064, 0.27]
  for (const s of sides) {
    const tip = [s * 0.026, 0.043, -0.096]
    const bend = [s * 0.015, 0.033, 0.23]
    const grip = [s * 0.008, pivot[1], pivot[2]]
    t.beam(tip, bend, 0.014, i % 2 ? dark : steel, 0.017)
    t.beam(bend, grip, 0.016, ink, 0.018)
    t.pebble(...tip, 0.039, 0.025, 0.069, ink, 0, 0.213)
  }
  t.cylinder(...pivot, 0.021, 0.034, 0.021, dark, 0, 0, half)
  t.cylinder(...pivot, 0.009, 0.038, 0.009, steel, 0, 0, half)
}

function shield(t) {
  const upper = 1.506,
    lower = 1.198
  const root = 0.184,
    foot = 0.392
  const slope = Math.atan2(foot - root, upper - lower)
  const width = Math.hypot(upper - lower, foot - root)
  const glassEdge = 'metal #96b5b3'
  for (const s of sides) {
    // Folded box sections with foot plates, through fasteners and a
    // shallow saddle supporting the stainless fruit tray at either end.
    const post = t.at(s * 1.49, 0)
    post.box(0, 1.198, 0, 0.069, 0.606, 0.178, bright)
    post.box(0, 0.899, 0, 0.113, 0.018, 0.221, satin)
    post.box(0, 1.484, 0, 0.11, 0.032, 0.342, satin)
    for (const j of sides) {
      post.box(0, 1.196, j * 0.088, 0.072, 0.577, 0.011, steel)
      for (const x of sides) post.cyl(0.044 * x, 0.91, j * 0.094, 0.012, 0.006, steel)
    }

    // Keep the corners of the sloping panes coincident with both ends
    // of the shield. The narrow channels follow the actual glass edges.
    t.box(0, (upper + lower) / 2, (s * (root + foot)) / 2, 3.104, width, 0.009, glass, 0, -s * slope)
    t.box(0, lower, s * foot, 3.104, 0.007, 0.009, glassEdge)
    t.box(0, upper, s * root, 3.116, 0.031, 0.024, rim, 0, -s * slope)
    t.box(0, upper + 0.009, s * 0.189, 3.129, 0.048, 0.018, bright)
    t.box(0, upper + 0.029, s * 0.198, 3.129, 0.007, 0.006, steel)
    t.box(s * 1.561, upper + 0.009, 0, 0.015, 0.048, 0.382, bright)
    const a = (side) => [s * 1.549, upper, side * root]
    const b = (side) => [s * 1.549, lower, side * foot]
    t.poly([a(-1), a(1), b(1), b(-1)], glass)
    for (const side of sides) {
      t.beam(a(side), b(side), 0.009, glassEdge)
      t.box(s * 1.538, 1.349, side * 0.092, 0.043, 0.052, 0.042, satin)
      t.cylinder(s * 1.557, 1.349, side * 0.092, 0.024, 0.019, 0.024, steel, 0, 0, half)
    }
    t.beam(b(-1), b(1), 0.009, glassEdge)
  }
  t.box(0, upper + 0.013, 0, 3.112, 0.039, 0.369, satin)
  return upper + 0.0325
}

function salad(t, random) {
  base(t, 3.169, 1.208, 0.89, 0.183)
  const end = t.at(-1.327, -0.421, Math.PI)
  end.box(0, 0.555, 0.002, 0.249, 0.266, 0.008, dark)
  for (const s of sides) {
    end.box(0, 0.555 + s * 0.13, 0.007, 0.247, 0.012, 0.01, bright)
    end.box(s * 0.119, 0.555, 0.007, 0.012, 0.254, 0.01, bright)
  }
  for (let j = 0; j < 11; j++) end.box(0, 0.445 + j * 0.022, 0.008, 0.23, 0.015, 0.012, bright, 0, 0.312)
  for (let i = 0; i < 7; i++) pan(t.at(-1.214 + i * 0.335, 0, i % 2 ? 0 : Math.PI, 0.89), i, random)
  const shelf = shield(t)
  // The trailing camera can clear a countertop, but should never pass
  // through the glass, fruit shelf or its supporting steel posts.
  // Follow the taper above the lower rim. A full-height box would
  // stop a shoulder camera in empty space beside the narrower top.
  t.block(0, 0, 3.114, 0.231, 1.198, 0, 0.89)
  t.block(0, 0, 3.114, 0.792, 1.275, 0, 1.191)
  t.block(0, 0, 3.114, 0.69, 1.352, 0, 1.275)
  t.block(0, 0, 3.114, 0.588, 1.43, 0, 1.352)
  t.block(0, 0, 3.114, 0.485, shelf, 0, 1.43)
  t.block(0, 0, 3.114, 0.428, shelf + 0.338, 0, shelf)
  for (let j = 0; j < 3; j++) fruit(t.at(1.096 - j * 0.94, -0.021, 0, shelf), j, random)
  // Clear sleeve of stacked cups at the end of the fruit shelf.
  const sleeve = t.at(-1.282, 0, 0, shelf)
  sleeve.cyl(0, 0.009, 0, 0.139, 0.018, steel)
  sleeve.cyl(0, 0.18, 0, 0.107, 0.327, 'glass #bfdadd')
  sleeve.cyl(0, 0.162, 0, 0.084, 0.291, '#7aaa99')
  for (let k = 0; k < 12; k++) sleeve.cyl(0, 0.044 + k * 0.023, 0, 0.088, 0.004, paper)
  for (const s of sides) {
    sleeve.box(s * 0.048, 0.178, 0, 0.006, 0.32, 0.014, steel)
    const p = t.at(1.283, s * 0.324, 0, 0.89)
    p.cyl(0, 0.088, 0, 0.103, 0.176, s === 1 ? paper : '#e4b533')
    p.cyl(0, 0.2, 0, 0.061, 0.062, s === 1 ? paper : '#efc43e')
    p.cyl(0, 0.241, 0, 0.078, 0.031, '#d6d3c6')
  }
  dishes(t.at(-1.9765, 0))
}

function terminal(f) {
  // Compact register at the end of the second counter. These are
  // generic colour keys, with no names or transaction information.
  f.soft(0, 0.042, 0, 0.356, 0.084, 0.289, ink)
  f.block(0, 0, 0.356, 0.298, 0.353)
  f.box(0, 0.094, -0.038, 0.31, 0.023, 0.178, dark)
  f.box(0, 0.186, 0.038, 0.089, 0.217, 0.065, dark, 0, 0.227)
  f.box(0, 0.248, 0.087, 0.321, 0.207, 0.039, ink, 0, -0.273)
  f.box(0, 0.248, 0.107, 0.289, 0.178, 0.009, 'glaze #263745', 0, -0.273)
  for (let i = 0; i < 4; i++)
    f.box(
      i * 0.061 - 0.092,
      0.196,
      0.128,
      0.053,
      0.05,
      0.005,
      ['#609196', '#b5b392', '#a4695d', '#759785'][i],
      0,
      -0.273,
    )
  f.box(0, 0.133, -0.092, 0.263, 0.054, 0.113, dark)
  f.box(0.064, 0.182, -0.117, 0.065, 0.053, 0.004, paper, 0, -0.228)
  f.box(0, 0.05, 0.146, 0.259, 0.036, 0.009, dark)
}

function line(f, w, random, front) {
  // The register sits on a narrower back counter. A clear passage
  // remains between it and the range even with the projecting edge.
  base(f, w, front ? 0.913 : 0.709, 0.894, front ? 0.078 : 0.042, front ? 0.112 : 0)
  const reserve = front ? 0 : 0.439
  const guard = f.at(-reserve / 2, 0)
  const run = w - reserve
  guard.block(0, 0.071, run, 0.526, 1.277, 0, 0.894)
  for (const s of sides) {
    const x = s * (run / 2 - 0.076)
    guard.rod([x, 0.887, 0.321], [x, 1.248, 0.263], 0.024, steel)
    guard.rod([x, 1.248, 0.263], [x, 1.248, -0.157], 0.024, steel)
    guard.cyl(x, 0.901, 0.321, 0.062, 0.014, steel)
    guard.cyl(x, 0.923, 0.317, 0.038, 0.033, bright)
    for (const y of [1.023, 1.21]) {
      const z = 0.321 - 0.163 * (y - 0.887)
      guard.cylinder(x, y, z + 0.009, 0.036, 0.042, 0.036, bright, 0, half)
    }
  }
  // Glass above as well as in front. A rolled rail runs along each
  // edge, with a slight gap over the neck of the sink tap.
  guard.box(0, 1.266, 0.047, run, 0.011, 0.469, glass)
  for (const j of sides) guard.box(0, 1.261, 0.047 + 0.23 * j, run, 0.026, 0.016, bright)
  guard.box(0, 1.114, 0.285, run - 0.11, 0.278, 0.009, glass, 0, -0.163)
  guard.box(0, 0.977, 0.307, run - 0.11, 0.006, 0.01, rim)
  if (front) {
    sink(f.at(-0.451, -0.05, Math.PI, 0.894))
    // The spring-wrapped upright in P0540 is visible behind the shield.
    for (let i = 0; i < 11; i++) f.cyl(-0.451, 0.929 + i * 0.021, 0.2025, 0.047, 0.007, steel)
    for (let j = 0; j < 3; j++) {
      const g = f.at(-1.103 + 0.128 * j, -0.073, 0, 0.894)
      const sauce = j === 1 ? '#dfa332' : '#912f1c'
      g.cyl(0, 0.085, 0, 0.081, 0.172, sauce)
      g.cyl(0, 0.077, 0, 0.084, 0.084, paper)
      g.cyl(0, 0.083, 0, 0.085, 0.031, j === 1 ? '#ae8325' : '#a64931')
      g.cyl(0, 0.178, 0, 0.061, 0.024, sauce)
      g.cyl(0, 0.199, 0, 0.04, 0.035, sauce)
      g.cyl(0, 0.222, 0, 0.022, 0.031, '#b33424')
    }
  } else terminal(f.at(w / 2 - 0.216, 0.009, Math.PI + 0.143, 0.894))
  for (let j = 0; j < 4; j++)
    pan(guard.at(run / 2 - (front ? 0.251 : 0.213) - j * 0.341, -0.031, 0, 0.894), 6 - j, random)
}

// Original ice-cream sign over a yellow gingham wrap, as on the cold
// case at the back of the photograph. No manufacturer's logo.
function iceCreamSign(g, w, h) {
  g.fillStyle = '#fff9ec'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#dec4497d'
  const pitch = w / 22
  for (let i = 0; i < 22; i += 2) {
    g.fillRect(i * pitch, 0, pitch, h)
    g.fillRect(0, i * pitch, w, pitch)
  }
  g.translate(w / 2, h / 2)
  g.scale(h / 100, h / 100)
  const disk = (x, y, r, color) => {
    g.fillStyle = color
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  disk(0, 0, 41, '#365d61')
  disk(0, 0, 39, '#fff7df')
  g.fillStyle = '#c48645'
  g.beginPath()
  g.moveTo(-15, -6)
  g.lineTo(15, -6)
  g.lineTo(0, 29)
  g.fill()
  disk(-8, -9, 11, '#b37b50')
  disk(8, -9, 11, '#f6ca7e')
  disk(0, -21, 11, '#dd8080')
  g.fillStyle = '#365d61'
  g.fillRect(-46, 6, 92, 17)
  g.fillStyle = '#fff7df'
  g.font = 'bold 12px Georgia, serif'
  g.textAlign = 'center'
  g.fillText('Ice cream', 0, 18)
}

function rear(f, w) {
  const rnd = seed('cafe tiles')
  for (let row = 0; row < 18; row++) {
    const length = 0.713
    const shift = length * 0.333 * (row % 3)
    for (let k = 0; k <= Math.ceil(w / length); k++) {
      const a = Math.max(0, length * k - shift),
        b = Math.min(w, length * (k + 1) - shift)
      const color = ['#605f69', '#838287', '#989899', '#bebdbb', '#cebd9c', '#e9e1d2', '#e6dcc0'][
        Math.floor(rnd() * 7)
      ]
      if (b > a)
        f.box((a + b - w) / 2, 0.089 + row * 0.178, -0.038, b - a - 0.005, 0.174, 0.052, 'plaster ' + color)
    }
  }
  // Wire rack, small counter and cold case at the end of the queue.
  // The light on the tiles continues behind the end of the tracks.
  // Estimate the reflected fill from the metal case and the passage.
  for (const x of [-1.98, -0.216, 1.366]) f.light(x, 2.11, 0.732, 2.072, 2.145, '#fffdf6')
  const g = f.at(-1.336, 0.496)
  base(g, 1.487, 0.772, 0.878, 0.039)
  g.block(0, 0, 1.442, 0.683, 1.948, 0, 0.878)
  for (const s of sides) {
    for (const z of [-0.31, 0.31]) {
      g.box(s * 0.685, 1.405, z, 0.041, 1.054, 0.044, dark)
      g.box(s * 0.685, 1.405, z + 0.018, 0.027, 1.054, 0.011, 'metal #686a69')
    }
    g.box(s * 0.685, 1.921, 0, 0.042, 0.042, 0.653, bright)
  }
  g.box(0, 1.918, 0, 1.446, 0.057, 0.669, dark)
  g.box(0, 1.918, 0.339, 1.446, 0.053, 0.017, dark)
  g.box(0, 1.379, 0, 1.432, 0.042, 0.64, satin)
  for (const x of [-0.465, 0, 0.465]) {
    const pan = g.at(x, 0.018, 0, 1.398)
    pan.soft(0, 0.055, 0, 0.421, 0.111, 0.544, satin)
    pan.soft(0, 0.11, 0, 0.437, 0.019, 0.558, bright)
    pan.box(0, 0.13, 0, 0.144, 0.024, 0.032, dark)
    for (const s of sides) pan.box(s * 0.08, 0.126, 0, 0.027, 0.025, 0.039, bright)
  }
  for (const s of sides) {
    g.cyl(s * 0.351, 1.018, 0, 0.365, 0.283, satin)
    g.cyl(s * 0.351, 1.167, 0, 0.39, 0.025, bright)
    g.cyl(s * 0.351, 1.194, 0, 0.073, 0.047, ink)
  }
  const cooler = f.at(-2.614, 0.495)
  base(cooler, 1.018, 0.812, 0.901, 0.037)
  cooler.block(0, 0, 1.01, 0.787, 1.308, 0, 0.901)
  cooler.box(0, 0.473, 0.374, 0.948, 0.74, 0.016, '#ead381')
  cooler.panel(0, 0.473, 0.384, 0.944, 0.736, 'cafe-ice-cream', iceCreamSign)
  for (const s of sides) {
    cooler.box(s * 0.49, 1.086, 0, 0.029, 0.391, 0.769, paper)
  }
  for (const z of [-0.363, 0.362]) cooler.box(0, 1.086, z, 0.952, 0.382, 0.011, glass)
  for (let j = -1; j <= 1; j++) {
    const x = j * 0.289
    cooler.cyl(x, 0.948, 0.051, 0.272, 0.096, paper)
    cooler.cyl(x, 0.995, 0.051, 0.258, 0.01, ['#87462f', '#efe4c1', '#c07476'][j + 1])
  }
  cooler.box(0, 1.286, 0, 1.01, 0.044, 0.787, bright)
}

function range(q, H) {
  const w = 2.438
  base(q, w, 0.901, 0.874, 0.03)
  q.box(0, 1.549, -0.406, w, 1.382, 0.065, 'brushed #a2a19b')
  for (const s of sides) {
    q.box(s * 0.604, 1.506, -0.371, 0.009, 1.207, 0.009, steel)
    q.box(s * (w / 2 - 0.031), 1.489, -0.369, 0.036, 1.257, 0.036, bright)
  }
  q.box(0, 0.632, 0.434, w - 0.101, 0.422, 0.047, dark)
  q.box(0, 0.722, 0.458, w - 0.096, 0.013, 0.02, steel)
  for (let j = -1.5; j <= 1.5; j++) {
    const g = q.at(0.588 * j, 0)
    g.box(0, 0.891, 0, 0.561, 0.042, 0.709, ink)
    g.box(0, 0.904, 0, 0.512, 0.04, 0.619, 'metal #515250')
    if (j !== -0.5)
      for (let k = -4; k <= 4; k++) g.box(k * 0.055, 0.929, 0, 0.023, 0.019, 0.602, 'metal #30302f')
    for (const s of sides) {
      const x = s * 0.196
      g.cylinder(x, 0.781, 0.462, 0.082, 0.019, 0.082, steel, 0, half)
      g.cylinder(x, 0.781, 0.484, 0.063, 0.033, 0.063, ink, 0, half)
      g.box(x, 0.801, 0.501, 0.006, 0.015, 0.004, paper)
      g.box(x, 0.678, 0.489, 0.023, 0.021, 0.062, steel)
    }
    g.box(0, 0.551, 0.462, 0.524, 0.177, 0.026, ink)
    g.box(0, 0.548, 0.477, 0.442, 0.119, 0.011, 'glaze #252625')
    g.rod([-0.22, 0.678, 0.518], [0.22, 0.678, 0.518], 0.027, steel)
  }
  const face = 0.649
  // Shallow steel fascia with folded end returns and separate baffles.
  const clearance = 2.141
  const lip = clearance + 0.114
  q.block(0, 0.101, w + 0.046, 1.138, H, 0, clearance, 'soffit')
  q.box(0, (H + lip) / 2, 0.091, w + 0.037, H - lip, 1.116, satin)
  for (const x of [-w / 2, w / 2, 0]) q.box(x, (H + lip) / 2, face, 0.015, H - lip, 0.012, steel)
  q.box(0, H - 0.044, face, w, 0.021, 0.026, dark)
  q.box(0, lip + 0.017, face, w, 0.012, 0.015, steel)
  q.box(w / 2 - 0.144, lip + 0.102, face + 0.006, 0.073, 0.128, 0.012, bright)
  q.box(0, lip - 0.034, 0.125, w + 0.031, 0.068, 1.092, bright)
  q.box(0, lip - 0.086, 0.651, w + 0.046, 0.057, 0.037, satin)
  q.box(0, lip - 0.072, -0.018, w - 0.096, 0.014, 0.71, dark)
  for (let i = 0; i < 20; i++)
    q.box(-1.14 + i * 0.12, lip - 0.085, -0.018, 0.086, 0.032, 0.685, 'brushed #727671', 0, 0, 0.293)
  for (const x of [-0.785, 0, 0.785]) {
    q.box(x, lip - 0.082, 0.491, 0.704, 0.026, 0.141, dark)
    q.box(x, lip - 0.098, 0.491, 0.653, 0.012, 0.101, 'glow #fff9da')
  }
  q.light(0, lip - 0.189, 0.491, 1.231, 0.712)
}

function grid(f, w, d, H) {
  const deck = 'metal #1b1b1a'
  const y = H - 0.616
  // Close the light gap above the grid. Each suspension rod meets
  // the dark deck, including where a track falls between the tees.
  f.box(0, y + 0.328, 0, w - 0.14, 0.563, d - 0.14, 'plaster #090a0b')
  f.box(0, y + 0.195, d / 2 - 0.111, w - 0.133, 0.413, 0.113, 'plaster #efe9d7')
  f.box(-w / 2 + 0.013, y + 0.194, 0, 0.178, 0.425, d - 0.119, 'plaster #efe9d7')
  f.box(-w / 2 + 0.028, y - 0.015, 0, 0.206, 0.032, d - 0.127, paper)
  f.block(0, 0, w - 0.14, d - 0.14, H, 0, y - 0.016, 'soffit')
  for (let i = -8; i <= 8; i++) {
    const z = i * 0.61
    f.box(0, y + 0.017, z, w, 0.066, 0.009, deck)
    f.box(0, y - 0.014, z, w, 0.007, 0.023, 'metal #242523')
  }
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.611
    f.box(x, y + 0.018, -0.038, 0.009, 0.064, d - 0.149, deck)
    f.box(x, y - 0.012, -0.038, 0.024, 0.006, d - 0.149, 'metal #242423')
  }
  for (const [x, z] of [
    [-2.139, -3.355],
    [-2.139, 2.745],
    [2.139, 2.745],
    [-1.528, 0.915],
  ]) {
    for (let j = 0; j < 4; j++)
      f.box(
        x,
        y + 0.001 - 0.012 * j,
        z,
        0.598 - j * 0.107,
        0.016,
        0.598 - j * 0.107,
        j % 2 ? '#1a1a18' : deck,
      )
  }
  // Opaque return at the window-side passage. The closest rail
  // starts just past it. Heights estimated from the doorway.
  const soffit = 1.021
  f.box((-w + soffit) / 2, y - 0.089, 0, soffit, 0.399, d - 0.163, 'plaster #eeeade')
  f.block((-w + soffit) / 2, 0, soffit, d - 0.163, H, 0, y - 0.289, 'soffit')
  const tracks = [-1.842, 0.068, 1.709]
  const fixtures = [
    [-3.04, -1.12, 0.8, 2.72, 4.18],
    [-3.062, -2.223, -1.409, -0.689, 0.923, 1.702, 2.426, 3.866],
    [-3.657, -3.017, -2.29, -1.438, -0.801, -0.153, 1.269, 1.897],
  ]
  const rail = y - 0.153
  for (const z of [-3.916, 4.148])
    f.box((tracks[0] + tracks[2]) / 2, rail, z, tracks[2] - tracks[0], 0.016, 0.016, steel)
  for (const [j, x] of tracks.entries()) {
    f.block(x, 0, 0.124, d - 0.42, y, 0, rail - 0.131, 'soffit')
    f.box(x, rail, 0, 0.017, 0.016, d - 0.42, steel)
    f.box(x, rail + 0.011, 0, 0.021, 0.008, d - 0.418, dark)
    for (const [i, z] of fixtures[j].entries()) {
      const g = f.at(x, z)
      const a = Math.sin(i * 1.7) * 0.239
      const axis = (t) => [Math.sin(a) * t, rail - 0.056 - Math.cos(a) * t, 0]
      g.cyl(0, y - 0.049, 0, 0.008, 0.214, steel)
      g.cyl(0, y + 0.04, 0, 0.03, 0.025, steel)
      g.box(0, rail, 0, 0.038, 0.031, 0.048, dark)
      g.cyl(0, rail - 0.036, 0, 0.013, 0.067, steel)
      g.rod(axis(-0.01), axis(0.041), 0.056, steel)
      g.rod(axis(0.04), axis(0.053), 0.077, dark)
      g.rod(axis(0.052), axis(0.062), 0.081, steel)
      g.rod(axis(0.061), axis(0.075), 0.07, 'glow #fffbea')
      g.light(0, y - 0.313, 0, 2.426, 1.147, '#fff6dd', true)
    }
  }
}

// The servery clock has a numbered face in the architect's photo.
// Use the tower's Hot Springs time, including at dated viewpoints.
export function serviceDial(g, w, h, instant = Date.now()) {
  const { hour, minute } = localTime(instant)
  g.clearRect(0, 0, w, h)
  g.save()
  g.translate(w / 2, h / 2)
  g.scale(w / 100, h / 100)
  g.fillStyle = '#24221e'
  g.font = '600 12px Arial, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30
    g.save()
    g.rotate(a)
    if (i % 5) g.fillRect(-0.34, -49, 0.68, 2.7)
    else g.fillRect(-0.78, -49, 1.56, 4.4)
    g.restore()
    if (i % 5 === 0) g.fillText(String(i / 5 || 12), 36.5 * Math.sin(a), -36.5 * Math.cos(a) + 0.41)
  }
  for (const [v, len, thickness] of [
    [(hour + minute / 60) / 12, 23, 3],
    [minute / 60, 33, 1.94],
  ]) {
    g.save()
    g.rotate(v * Math.PI * 2)
    g.fillRect(-thickness * 0.5, -len, thickness, len + 5)
    g.restore()
  }
  g.restore()
}
export function servery(f, w, d, H) {
  const rnd = seed('salad bar')
  rear(f.at(0, -d / 2 + 0.139), w - 0.238)
  range(f.at(w / 2 - 0.588, -2.104, -half), H - 0.625)
  clock(f.at(w / 2 - 0.102, 1.025, -half, 2.092), 0.372, { key: 'cafe-clock', paint: serviceDial })
  for (const z of [-0.148, 1.482, 3.213]) f.light(w / 2 - 0.92, 2.09, z, 2.372, 2.46, '#fff9ed')
  const pass = f.at(w / 2 - 0.12, d / 2 - 1.823, -half)
  pass.box(0, 2.339, 0, 2.206, 0.145, 0.144, satin)
  pass.box(0, 2.258, 0.004, 2.067, 0.034, 0.098, bright)
  pass.box(0, 0.949, 0.079, 2.179, 0.043, 0.252, bright)
  pass.block(0, 0.079, 2.179, 0.252, 0.976, 0, 0.928, 'rail')
  // Leave enough room for the kitchen leaf to swing clear of the line.
  line(f.at(1.462, 0.878, -half), 2.622, rnd, true)
  line(f.at(1.066, -2.427, -half), 1.884, rnd, false)
  salad(f.at(-1.634, -0.062, half), rnd)
  // One illustrative moment at the register, hot line and drink
  // machine. These poses never occupy the space used for navigation.
  f.model.service = [
    { activity: 'till', x: f.x + 1.72, z: f.z - 1.712, a: -half + 0.021 },
    { activity: 'serve', x: f.x + 2.294, z: f.z + 1.212, a: -half - 0.117 },
    { activity: 'drink', x: f.x - 1.637, z: f.z - d / 2 + 1.365, a: Math.PI - 0.169 },
  ].map((v) => ({ ...v, room: f.room.id, y: 0 }))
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
