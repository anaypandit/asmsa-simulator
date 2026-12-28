import { half, sequence, seed, frame } from './model.js'
import {
  book,
  cabinet,
  chair,
  chalk,
  graphite,
  ink,
  maple,
  navy,
  oak,
  paper,
  steel,
  stacks,
  table,
  teal,
} from './furniture.js'
import { board, pinboard, sink } from './teach-details.js'
import { canvasStudy } from './teach-gallery.js'

const glaze = ['#7d9e99', '#e6ddce', '#cba678', '#4b6979', '#b47757', '#b7a2bc']
const paints = ['#a83d37', '#e29f3e', '#286e78', '#284875', '#60613b', '#563f44']

// Revolve a two-sided profile, including the lip and inside wall. Cups,
// round bowls and slip-cast bottles differ in more than just their size.
function pot(f, size, type, color) {
  const [h, profile] = [
    [
      1.048,
      [
        [0.35, 0],
        [0.444, 0.125],
        [0.49, 1],
        [0.426, 1],
        [0.379, 0.18],
      ],
    ],
    [
      0.513,
      [
        [0.222, 0],
        [0.373, 0.183],
        [0.481, 0.703],
        [0.509, 1],
        [0.476, 1],
        [0.425, 0.674],
        [0.282, 0.188],
      ],
    ],
    [
      1.409,
      [
        [0.267, 0],
        [0.469, 0.209],
        [0.477, 0.431],
        [0.221, 0.714],
        [0.224, 1],
        [0.179, 1],
        [0.177, 0.791],
      ],
    ],
  ][type]
  const n = size >= 0.116 ? 24 : 18
  const ring = (i) =>
    profile.map(([r, y]) => [
      size * r * Math.cos((i * Math.PI * 2) / n),
      size * y * h,
      size * r * Math.sin((i * Math.PI * 2) / n),
    ])
  let a = ring(0)
  for (let i = 1; i <= n; i++) {
    const b = ring(i)
    for (let j = 1; j < profile.length; j++) f.poly([a[j - 1], a[j], b[j], b[j - 1]], color)
    a = b
  }
  const [r, y] = profile.at(-1)
  f.cyl(0, h * y * size, 0, size * r * 2, 0.006, type === 2 ? '#4b4135' : color)
  if (type === 0) {
    const pt = (x, y) => [size * x, size * y, 0]
    let prev = pt(0.458, 0.881)
    for (let i = 1; i <= 11; i++) {
      const t = i / 11,
        u = 1 - t
      const grip = pt(
        0.458 + 0.318 * 4 * t * u,
        0.881 * u * u * u + 3 * 1.095 * t * u * u + 3 * 0.448 * u * t * t + 0.288 * t * t * t,
      )
      f.rod(prev, grip, size * 0.105, color)
      if (i < 11) f.ball(...grip, size * 0.105, size * 0.105, size * 0.105, color)
      prev = grip
    }
  }
}

// Original labels and a reusable work board. The pictured jars have
// pale wrap labels and white threaded lids. No commercial marks used.
function jarLabel(g, w, h) {
  g.scale(w / 160, h / 198)
  g.fillStyle = '#f0eee7'
  g.fillRect(0, 0, 160, 198)
  g.fillStyle = '#36494c'
  g.fillRect(0, 0, 160, 41)
  g.fillStyle = 'white'
  g.font = '600 22px sans-serif'
  g.fillText('STUDIO', 13, 29)
  g.fillStyle = '#243542'
  g.font = 'bold 34px sans-serif'
  g.fillText('Glaze', 12, 85)
  for (const [i, d] of [127, 119, 93, 127, 112].entries()) g.fillRect(13, 115 + 9 * i, d, 3)
  g.fillStyle = '#957b59'
  g.fillRect(13, 176, 130, 6)
}

function clayBoard(g, w, h) {
  const rnd = seed('work board')
  g.scale(w / 706, h / 491)
  g.fillStyle = '#cfc4b4'
  g.fillRect(0, 0, 706, 491)
  for (let j = 0; j < 3400; j++) {
    g.fillStyle = j % 2 ? '#f2eade63' : '#a384653a'
    g.fillRect(rnd() * 706, rnd() * 491, 1 + rnd() * 12, 1 + rnd() * 3)
  }
  for (let k = 0; k < 14; k++) {
    const t = rnd() * 6.28
    g.lineWidth = 1 + rnd() * 2
    g.beginPath()
    g.strokeStyle = k % 2 ? '#9c765333' : '#fff5cd59'
    g.arc(275 + rnd() * 178, 174 + rnd() * 172, 46 + rnd() * 111, t, t + 0.61 + rnd() * 3.78)
    g.stroke()
  }
  // Contact shade on the board, directly under the feet of the mug
  // and the two glaze jars.
  for (const [x, y, r] of [
    [353, 360.5, 68],
    [91, 113.5, 79],
    [590, 142.5, 79],
  ]) {
    const g0 = g.createRadialGradient(x, y, r * 0.5, x, y, r * 1.15)
    g0.addColorStop(0, '#61463571')
    g0.addColorStop(1, '#61463500')
    g.fillStyle = g0
    g.fillRect(x - 2 * r, y - 2 * r, 4 * r, 4 * r)
  }
}

function supplies(f, i, wrapped = false) {
  const col = glaze[i % glaze.length]
  f.cyl(0, 0.007, 0, 0.112, 0.014, col)
  f.cyl(0, 0.088, 0, 0.121, 0.166, col)
  f.cyl(0, 0.087, 0, 0.124, 0.103, '#e7e8e4')
  f.cyl(0, 0.163, 0, 0.102, 0.04, '#d0ccc6')
  f.cyl(0, 0.186, 0, 0.106, 0.027, chalk)
  if (!wrapped) {
    f.box(0, 0.082, 0.061, 0.046, 0.034, 0.005, paints[i % paints.length])
    return
  }
  f.cyl(0, 0.152, 0, 0.117, 0.014, col)
  f.cyl(0, 0.171, 0, 0.107, 0.003, '#bbbcb9')
  f.cyl(0, 0.196, 0, 0.108, 0.004, '#d4d5d2')
  f.cyl(0, 0.2005, 0, 0.091, 0.0025, paper)
  for (const s of [0, Math.PI]) {
    const q = f.at(0, 0, s)
    q.box(0, 0.087, 0.058, 0.048, 0.082, 0.008, '#e7e8e4')
    q.panel(0, 0.09, 0.0624, 0.048, 0.0594, 'studio-glaze', jarLabel)
    q.box(0, 0.052, 0.0624, 0.041, 0.009, 0.001, paints[i % 6])
  }
}

function brushes(f) {
  const rnd = seed(f.z)
  f.cyl(0, 0.066, 0, 0.118, 0.132, '#a6bbbd')
  f.cyl(0, 0.131, 0, 0.102, 0.006, '#584c3b')
  for (let i = 0; i < 6; i++) {
    const q = f.at(0, 0, i * 2.401)
    const rise = 0.174 + rnd() * 0.087
    q.rod([0, 0.026, 0], [0, rise, 0.067], 0.009, i % 2 ? '#e0ac42' : '#c27a4a')
    q.beam([0, rise, 0.067], [0, rise + 0.027, 0.076], 0.011, steel)
    q.ball(0, rise + 0.043, 0.083, 0.011, 0.041, 0.018, paints[i], 0, 0.385)
  }
}

function palette(f) {
  f.cyl(0, 0.009, 0, 0.272, 0.018, maple, 0.197)
  for (const [i, col] of paints.entries()) {
    const a = i * 0.912
    f.cyl(0.096 * Math.sin(a), 0.024, 0.062 * Math.cos(a), 0.033, 0.012, col)
  }
  f.rod([-0.043, 0.026, 0.062], [0.163, 0.032, 0.174], 0.01, '#b57338')
  f.rod([0.163, 0.032, 0.174], [0.202, 0.033, 0.195], 0.013, steel)
}

function rinse(f, w, single = false) {
  cabinet(f, w, 0.619, 0.869, 'oak #bf9569')
  f.box(0, 0.878, 0, w + 0.061, 0.052, 0.707, 'stone #565960')
  f.box(0, 0.966, -0.321, w, 0.139, 0.039, '#bbbbba')
  for (const s of single ? [0] : [-1, 1]) {
    const x = w * 0.286 * s
    sink(f.at(x, 0, 0, 0.906))
    f.block(x, -0.137, 0.34, 0.212, 1.255, 0, 0.911)
  }
  if (single) {
    brushes(f.at(-0.544, 0.027, 0, 0.908))
    supplies(f.at(0.547, 0.075, 0.159, 0.91), 2)
    return
  }
  brushes(f.at(-0.234, 0.026, 0, 0.908))
  for (let j = 0; j < 3; j++) supplies(f.at(0.023 + 0.147 * j, 0.063, 0.052 * j, 0.91), j)
}

function wheel(f, k) {
  const shell = '#9b6554',
    clay = '#b57558'
  f.cyl(0, 0.046, 0.034, 0.412, 0.091, graphite)
  f.cyl(0, 0.263, 0.034, 0.36, 0.436, shell)
  f.cyl(0, 0.468, 0.034, 0.465, 0.162, shell)
  f.box(0, 0.487, -0.205, 0.557, 0.112, 0.341, '#d2c6ae')
  f.cyl(0, 0.545, 0.042, 0.559, 0.109, '#d7cbb4')
  f.cyl(0, 0.594, 0.042, 0.524, 0.018, '#736858')
  f.cyl(0, 0.604, 0.042, 0.356, 0.031, 'metal #b5bec2')
  // Pivot pedal and lead. The side of the splash pan supports a
  // sponge and the control, leaving the lower shelf dry.
  f.box(-0.287, 0.013, 0.488, 0.102, 0.026, 0.161, ink)
  f.box(-0.287, 0.046, 0.488, 0.091, 0.028, 0.143, graphite, 0, 0.223)
  f.rod([-0.287, 0.02, 0.412], [-0.204, 0.019, 0.198], 0.011, ink)
  f.rod([-0.204, 0.019, 0.198], [-0.125, 0.068, 0.135], 0.011, ink)
  f.soft(-0.161, 0.568, -0.285, 0.127, 0.05, 0.091, '#d3a856', 0.115)
  f.cyl(0, 0.471, 0.034, 0.467, 0.032, steel)
  f.cyl(0, 0.6, 0.042, 0.557, 0.008, '#e8dfce')
  f.cyl(0, 0.604, 0.042, 0.519, 0.005, '#aca08e')
  f.block(0, -0.026, 0.562, 0.726, 0.632)
  f.block(0, 0.043, 0.366, 0.366, 0.904, 0, 0.633)
  f.shade(0, 0, 0.417, 0.422, 0.563)
  if (k === 1) f.ball(0, 0.681, 0.042, 0.201, 0.131, 0.185, clay)
  else pot(f.at(0, 0.042, 0, 0.619), 0.197, k === 0 ? 1 : 2, clay)
  supplies(f.at(0.175, -0.251, 0, 0.547), k + 2)
}

function dryingRack(f, w) {
  const frame = 'metal #667077'
  for (const x of [-w * 0.5, w * 0.5])
    for (const z of [-0.203, 0.203]) {
      f.box(x, 1.069, z, 0.036, 2.138, 0.036, frame)
      f.cyl(x, 0.021, z, 0.055, 0.042, ink)
    }
  for (let i = 0; i <= 4; i++) {
    const y = 0.152 + i * 0.472
    f.box(0, y, 0, w + 0.012, 0.033, 0.418, 'oak #bc9666')
    if (i === 4) break
    sequence(-w * 0.371, w * 0.371, 4, (x, j) => {
      const body = f.at(x, 0.02, 0.244 * i - 0.349 * j, y + 0.018)
      if (i === 0 || (i === 2 && j === 3)) supplies(body, i + j)
      else pot(body, j % 3 === 0 ? 0.126 : 0.222, j % 3, (i > 1 ? 'glaze ' : '') + glaze[(i + j) % 6])
    })
  }
  f.block(0, 0, w + 0.047, 0.461, 2.149)
}

// Illustrated test pieces and pinned sketches. This movable display is
// an estimate, kept wholly between the two narrow window reveals.
function samples(f) {
  const rnd = seed('slips')
  f.box(0, 1.499, -0.012, 3.891, 1.203, 0.056, oak)
  f.box(0, 1.499, 0.019, 3.819, 1.139, 0.02, 'fabric #b3926c')
  f.block(0, 0.015, 3.898, 0.111, 2.107, 0, 0.891)
  const tiles = [
    '#caad87',
    '#c48357',
    '#ae6248',
    '#734846',
    '#443d41',
    '#434b62',
    '#405e76',
    '#588f97',
    '#9eb4a4',
    '#889763',
    '#c4a051',
    '#eadcb9',
  ]
  const clay = '#c49878'
  for (let j = 0; j < 3; j++)
    for (const [i, c] of tiles.entries()) {
      const t = f.at(-0.986 + i * 0.176, 0.032, 0, 1.213 + 0.273 * j)
      const tone = ['#ab8469', '#dfc7aa', '#b9947a'][j]
      const tilt = (rnd() - 0.5) * 0.067
      t.box(0.006, -0.004, -0.002, 0.116, 0.164, 0.004, '#8e7056', 0, 0, tilt)
      t.box(0, 0, 0.004, 0.112, 0.161, 0.01, tone, 0, 0, tilt)
      t.box(
        0,
        -0.008,
        0.011,
        0.111,
        0.105 + rnd() * 0.017,
        0.005,
        (j === 2 ? '' : 'glaze ') + c,
        0,
        0,
        tilt,
      )
      t.cylinder(0, 0.066, 0.011, 0.009, 0.009, 0.009, graphite, 0, half)
      t.box(-0.004, -0.098, 0.001, 0.044, 0.017, 0.003, paper)
    }
  // The reference sheets show original ink profiles at three scales.
  for (const s of [-1, 1]) {
    const side = f.at(s * 1.506, 0.034)
    for (const j of [-1, 1]) {
      const sheet = side.at(j * 0.137, 0)
      sheet.box(0, 1.48, 0, 0.255, 0.421, 0.004, paper)
      sheet.cylinder(0, 1.671, 0.009, 0.013, 0.016, 0.013, navy, 0, half)
      const k = s + j * 2
      const points =
        k === 3
          ? [0.042, 0.081, 0.098, 0.067, 0.028, 0.031]
          : k === -3
            ? [0.064, 0.076, 0.082, 0.078, 0.062, 0.061]
            : k === 1
              ? [0.039, 0.061, 0.083, 0.086, 0.077, 0.039]
              : [0.034, 0.054, 0.077, 0.082, 0.091, 0.101]
      for (const d of [-1, 1]) {
        for (let n = 1; n < points.length; n++) {
          const p = (l) => [d * points[l], 1.348 + l * (k === -1 ? 0.034 : 0.052), 0.004]
          sheet.rod(p(n - 1), p(n), 0.0039, graphite)
        }
      }
      sheet.box(0, 1.348, 0.003, points[0] * 2, 0.005, 0.003, clay)
      for (let m = 0; m < 3; m++)
        sheet.box(-0.079 + m * 0.047, 1.302, 0.003, 0.037, 0.019, 0.002, tiles[(m * 3 + k + 7) % 12])
    }
  }
}

// The long ground-floor classroom combines the light green tables and
// folding partition in the renovation photographs with an illustrative
// ceramics workspace. The bid sheet indicates provision for a kiln.
export function ceramics(f, w, d) {
  const rear = f.at(w / 2 - 1.044, 0)
  const off = d / 2
  samples(f.at(-2.197, -off + 0.088))
  rear.box(0, f.room.height - 0.096, 0, 0.127, 0.192, d, 'metal #bdbab2')
  rear.box(0, f.room.height - 0.192, 0, 0.058, 0.016, d, '#3e4142')
  let pos = off - 0.154
  for (let j = 0; j < 15; j++) {
    // Stack the panels in a concertina, leaving the aisle open.
    const long = j > 10
    const extent = long ? 0.286 : 0.117
    rear.box(
      long ? -0.11 : 0,
      1.512,
      pos - extent / 2,
      0.064,
      2.938,
      0.348,
      j % 2 ? '#bab6a9' : '#cbc6bd',
      j % 2 ? (long ? 0.638 : 1.218) : -(long ? 0.638 : 1.218),
    )
    pos -= extent
  }
  rear.block(-0.053, (off + pos - 0.118) / 2, 0.437, off - pos, 2.957)
  for (const x of [-4.506, -1.456, 1.622, 4.672]) {
    f.box(x, f.room.height - 0.168, 0, 0.228, 0.317, d, 'plaster #e5e5e1')
    for (const s of [-1, 1]) {
      const z = s * 2.197
      f.box(x - 0.608, f.room.height - 0.014, z, 0.569, 0.031, 0.557, '#a8a9a3')
      for (let i = -4; i <= 4; i++)
        f.box(x - 0.608, f.room.height - 0.034, z + i * 0.055, 0.487, 0.016, 0.021, 'metal #626465')
    }
  }
  // Keep the centre clear between the sage work tables.
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const x = -2.549 + 2.025 * i,
        z = s * 1.389
      const t = f.at(x, z, -half)
      table(t, 1.216, 0.797, 0.756, i % 2 ? '#abb485' : '#98a57b')
      const painting = i === 1 || i === 2
      chair(t.at(0, 0.684, Math.PI + (painting ? 0 : 0.036 * s)), '#414c4e')
      const q = t.at(0, 0, 0, 0.757)
      q.box(0, 0.005, 0.017, 0.706, 0.014, 0.491, 'stone #d1c4b2')
      if (painting) q.panel(0, 0.0125, 0.017, 0.706, 0.491, 'clay-board', clayBoard, 0, -half)
      if (painting) {
        const mug = q.at(0, 0.132, Math.PI * 0.482, 0.013)
        pot(mug, 0.116, 0, 'glaze #f3efe1')
        supplies(q.at(-0.262, -0.115, Math.PI * 0.113, 0.013), i + 3 + s, true)
      } else pot(q.at(-0.119, 0, 0.073, 0.013), 0.146 + (i % 2) * 0.04, i % 3, glaze[(i + 3 + s) % 6])
      brushes(q.at(painting && s > 0 ? -0.46 : 0.454, -0.136))
      supplies(q.at(0.237, -0.086, Math.PI * 0.765, 0.013), i + 3, painting)
    }
  for (const [i, z] of [-1.69, 0.227].entries()) {
    const q = f.at(-4.821, z, -half)
    wheel(q, i)
    const seat = q.at(0, 0.643, Math.PI)
    seat.seat(0.4885, 'wheel')
    seat.cyl(0, 0.034, 0, 0.369, 0.068, graphite)
    seat.cyl(0, 0.239, 0, 0.077, 0.417, steel)
    seat.cyl(0, 0.46, 0, 0.373, 0.057, 'leather #454747')
    seat.block(0, 0, 0.369, 0.369, 0.519)
  }
  rinse(f.at(-4.387, off - 0.487, Math.PI), 1.637, true)
  // The narrow return window starts 1.35 m beyond the centre line.
  // Leave the jamb and the approach from the sink unobstructed.
  dryingRack(f.at(-w / 2 + 0.419, 0.625, half), 3.312)
  board(f.at(2.937, off - 0.174, Math.PI), 3.263)
  pinboard(f.at(w / 2 - 0.162, -1.623, -half), 2.161)
  f.target(-5.664, 1.173, half + 0.172, 0.136)
}

function easel(f, id) {
  const canvas = f.at(0, 0.078, 0, 1.223)
  for (const s of [-1, 1]) {
    f.beam([s * 0.41, 0.023, 0.166], [s * 0.102, 1.78, -0.042], 0.046, 'oak #bb8450', 0.059)
    f.box(s * 0.411, 0.031, 0.162, 0.066, 0.061, 0.089, graphite)
    f.shade(s * 0.411, 0.162, 0.047, 0.083, 0.56)
  }
  f.beam([0, 0.027, -0.447], [0, 1.392, -0.119], 0.054, oak, 0.057)
  f.beam([0, 0.46, 0.093], [0, 1.942, -0.062], 0.065, maple, 0.071)
  f.box(0, 0.464, 0.112, 0.728, 0.059, 0.053, maple)
  f.box(0, 1.708, -0.063, 0.357, 0.067, 0.085, oak)
  f.box(0, 0.831, 0.092, 1.155, 0.061, 0.158, maple)
  f.box(0, 0.839, 0.174, 1.155, 0.073, 0.022, oak)
  canvasStudy(canvas, 0.964, id)
  f.box(0, 1.61, 0.034, 0.131, 0.062, 0.147, 'oak #bc8d5f')
  f.cylinder(0, 1.61, 0.114, 0.037, 0.023, 0.037, graphite, 0, half)
  f.block(0, -0.106, 1.13, 0.657, 1.978)
  f.shade(0, -0.068, 0.715, 0.31, 0.396)
}

function artistDesk(f) {
  table(f, 1.872, 0.862, 0.756, 'oak #c9a679')
  const top = f.at(0, 0, 0, 0.758)
  top.box(0, 0.007, 0, 0.815, 0.013, 0.582, paper)
  brushes(top.at(0.609, -0.154))
  palette(top.at(-0.592, 0.072, -0.113))
  book(top.at(0.655, 0.192, 0.044), 0.231, teal)
  const lamp = top.at(-0.742, -0.293)
  lamp.cyl(0, 0.019, 0, 0.217, 0.038, graphite)
  lamp.rod([0, 0.034, 0], [0.091, 0.522, 0.034], 0.021, steel)
  lamp.rod([0.091, 0.522, 0.034], [0.388, 0.611, 0.115], 0.023, steel)
  lamp.cylinder(0.422, 0.547, 0.126, 0.156, 0.148, 0.156, graphite, 0, -0.257, 0.338)
  lamp.cylinder(0.441, 0.478, 0.145, 0.139, 0.012, 0.139, 'glow #fff5d9', 0, -0.257, 0.338)
  lamp.block(0.184, 0.067, 0.561, 0.233, 0.692)
  top.light(-0.271, 0.436, -0.147, 1.001, 0.526)
  chair(f.at(0.051, 0.704, Math.PI - 0.073), navy)
}

function stillLife(f) {
  table(f, 1.594, 0.651, 0.863, maple)
  const top = f.at(0, 0, 0, 0.867)
  top.box(0, 0.028, 0, 1.486, 0.056, 0.611, 'fabric #b79973')
  pot(top.at(-0.18, -0.017, 0, 0.056), 0.323, 2, '#3a7379')
  pot(top.at(0.263, 0.039, 0, 0.056), 0.312, 1, '#d9be8f')
  for (let i = 0; i < 3; i++)
    top.ball(0.166 + i * 0.081, 0.147 + (i % 2) * 0.023, 0.102 - i * 0.047, 0.101, 0.098, 0.114, '#cc7337')
  top.block(0, 0, 1.515, 0.599, 0.565)
}

function printRack(f) {
  const material = 'metal #555c5c'
  for (const s of [-1, 1])
    for (const j of [-1, 1]) f.box(s * 0.566, 0.785, j * 0.276, 0.043, 1.57, 0.042, material)
  for (let i = 0; i < 11; i++) {
    const y = 0.153 + i * 0.131
    f.box(0, y, 0, 1.146, 0.019, 0.561, material)
    if (i % 3) f.box(0.042, y + 0.024, 0, 0.871, 0.03, 0.522, i % 2 ? paper : '#d7ceba')
  }
  f.block(0, 0, 1.189, 0.579, 1.583)
}

// Black steel carts, pale wood easels and an exposed blue-gray beam
// are visible in the school film. Cart positions and contents are examples.
function artCart(q, large) {
  const dark = 'metal #282f33',
    edge = 'metal #363a40'
  for (const s of [-1, 1])
    for (const j of [-1, 1]) {
      const t = q.at(0.415 * s, 0.207 * j)
      t.box(0, 0.543, 0, 0.027, 0.764, 0.026, dark)
      t.cylinder(0, 0.066, 0, 0.123, 0.047, 0.123, ink, 0, 0, half)
      t.cylinder(0, 0.066, 0, 0.063, 0.058, 0.063, steel, 0, 0, half)
      t.cyl(0, 0.137, 0, 0.024, 0.085, steel)
    }
  for (const y of [0.173, 0.547, 0.917]) {
    q.box(0, y, 0, 0.882, 0.027, 0.481, edge)
    for (const s of [-1, 1]) {
      q.box(0.434 * s, y + 0.027, 0, 0.014, 0.069, 0.471, dark)
      q.box(0, y + 0.027, 0.233 * s, 0.882, 0.069, 0.014, dark)
    }
  }
  for (const j of [-1, 1]) q.rod([0.419, 0.924, 0.204 * j], [0.516, 1.049, 0.204 * j], 0.023, dark)
  q.rod([0.516, 1.049, -0.204], [0.516, 1.049, 0.204], 0.023, dark)
  for (let i = 0; i < 5; i++) {
    q.box(-0.128, 0.203 + i * 0.026, 0, 0.513, 0.024, 0.38, i % 2 ? '#ccbc97' : paper, 0.019 * i)
    const x = (i - 2) * 0.152
    const y = 0.559
    const color = paints[(i + Number(large)) % paints.length]
    q.cyl(x, y + 0.103, 0.028, 0.131, 0.198, paper)
    q.cyl(x, y + 0.127, 0.028, 0.133, 0.072, color)
    q.cyl(x, y + 0.215, 0.028, 0.111, 0.038, edge)
    q.box(x, y + 0.137, 0.096, 0.063, 0.033, 0.008, '#f1eacf')
  }
  brushes(q.at(-0.281, -0.088, 0, 0.933))
  brushes(q.at(-0.09, -0.09, 0, 0.933))
  palette(q.at(0.223, 0.041, 0.189, 0.933))
  for (let i = 0; i < 4; i++) {
    q.cyl(-0.318 + 0.097 * i, 0.978, 0.104, 0.076, 0.092, paints[i])
    q.cyl(-0.318 + 0.097 * i, 1.024, 0.104, 0.078, 0.019, paper)
  }
  if (large) {
    for (const s of [-1, 1]) q.box(s * 0.414, 1.341, -0.216, 0.032, 0.883, 0.032, dark)
    q.box(0, 1.793, -0.192, 0.868, 0.031, 0.141, edge)
    for (let i = 0; i < 5; i++) {
      const g = q.at((i - 2) * 0.14, -0.19, 0, 1.849)
      g.box(0, 0, 0, 0.114, 0.084, 0.11, i % 2 ? teal : navy)
      g.box(0, 0.046, 0, 0.128, 0.014, 0.119, steel)
    }
  }
  q.block(0.027, 0, 0.955, 0.479, large ? 1.912 : 1.281)
  q.shade(0, 0, 0.876, 0.458, 0.557)
}
export function art(f, w, d) {
  const rnd = seed(f.room.id)
  const start = Math.floor(rnd() * 4)
  const design = f.room.name === 'Design studio'
  const tight = d < 7.319
  const spacing = 1.39 + (w - 7.1) * 0.21
  for (const side of [-1, 1]) {
    const angle = -side * (0.284 + rnd() * 0.107)
    const k = side < 0 ? start : 4 + ((start + 2) % 4)
    const far = f.at(side * spacing, tight ? -1.484 : -1.913, angle)
    easel(far, k)
    chair(far.at(0, 0.908, Math.PI + 0.096), graphite, 'stool')
    const near = f.at(side * (spacing + 0.131), tight ? 0.765 : 0.814, angle * 0.583)
    if (tight || design || side > 0) artistDesk(near)
    else {
      easel(near, (k + 1) % 4)
      chair(near.at(0, f.room.id === 'a3-art' ? 1.113 : 0.939, Math.PI + 0.13), graphite, 'stool')
    }
    if (side < 0 && f.room.id === 'a3-art') continue
    const wall = f.at(side * (w * 0.5 - 0.204), 0.02, -side * half)
    for (let j = 0; j < 3; j++) {
      const art = wall.at((j - 1) * 1.486, 0, 0, 1.78)
      if (f.model.openings.some((o) => Math.hypot(art.x - o.x, art.z - o.z) < o.w / 2 + 0.788)) continue
      canvasStudy(art, 1.214, (j + (side > 0 ? 2 : 0)) % 4, true)
    }
  }
  const back = f.at(0, -d * 0.5 + 0.203)
  stillLife(back.at(0, 0.376))
  canvasStudy(back.at(0.02, 0, 0, 1.951), 1.243, 1, true)
  if (tight && w < 8.44) rinse(f.at(w * 0.5 - 1.527, d * 0.5 - 0.491, Math.PI), 2.074)
  else rinse(f.at(w * 0.5 - 0.482, -d * 0.166, -half), 2.536)
  if ((!tight || w > 8.44) && f.room.id !== 'a3-art')
    printRack(f.at(-w * 0.5 + 0.486, d * 0.5 - 1.574, half))
  if (f.room.id === 'a3-art') {
    const H = f.room.height
    paintingBay(frame(f.model, 0, 0, 0, 0, f.room), H)
    for (const z of [-1.911, 1.907]) {
      f.box(0, H - 0.129, z, w - 0.174, 0.259, 0.193, 'plaster #83959f')
      f.box(0, H - 0.259, z, w - 0.177, 0.046, 0.235, 'plaster #778e9a')
    }
    artCart(f.at(-2.993, 0.315, half + 0.06), true)
    artCart(f.at(2.031, -3.79, -0.158), false)
    const storage = f.at(-1.848, -3.989)
    cabinet(storage, 1.736, 0.579, 0.819, maple)
    brushes(storage.at(0.562, 0.007, 0, 0.82))
    for (let i = 0; i < 6; i++) {
      const g = storage.at(-0.685 + 0.157 * i, -0.07, 0, 0.822)
      g.box(0, 0.108, 0, 0.123, 0.214, 0.216, i % 2 ? '#6f787d' : '#4c595e')
      g.box(0, 0.218, 0, 0.129, 0.013, 0.211, '#343941')
      g.box(0, 0.106, 0.114, 0.088, 0.028, 0.008, paper)
    }
    canvasStudy(storage.at(0.073, -0.263, 0, 1.645), 1.245, 2, true)
  }
  f.target(0.053, d * 0.5 - 0.806, Math.PI - 0.136, 0.235)
}

function panels(q, H, xs, zs) {
  for (const x of xs)
    for (const z of zs) {
      const light = q.at(x, z)
      light.box(0, H - 0.027, 0, 1.223, 0.049, 0.612, 'metal #b2b5b5')
      light.box(0, H - 0.053, 0, 1.175, 0.012, 0.572, 'glow #fffaed')
      light.light(0, H - 0.104, 0, 3.297, 0.906)
    }
}

// Studio A runs almost the whole length of the stair wing. The line
// of bookshelves drawn between the two labs is open at its south end.
function paintingBay(q, H) {
  panels(q, H, [2.862, 5.853, 9.203, 12.653, 15.35], [1.735, 4.98])
  stacks(q.at(16.403, 2.106, -half), 3.513, 1.483, 4)
  for (const z of [1.276, 2.113, 2.852]) {
    const i = z < 2 ? 0 : z > 2.6 ? 1 : 2
    pot(q.at(16.401, z, 0.318 * z, 1.492), 0.275, i, glaze[3 + i])
  }
  printRack(q.at(12.709, -0.79))
  pinboard(q.at(12.817, -1.112), 2.517)
  for (const x of [10.687, 13.846]) {
    artistDesk(q.at(x, 5.329, Math.PI))
    const g = q.at(x, 2.146, 0.154 * (x - 12.14))
    easel(g, x < 12 ? 2 : 4)
    chair(g.at(0, 0.872, Math.PI + 0.047), graphite, 'stool')
  }
  const drawers = q.at(12.886, 7.193, Math.PI)
  cabinet(drawers, 3.901, 0.631, 0.915, maple)
  for (const [i, x] of [-1.557, -0.982, 0.473, 1.331].entries()) {
    const g = drawers.at(x, 0, 0.12 * i, 0.92)
    if (i % 2) brushes(g)
    else palette(g)
  }
}

export function artWork(f, H) {
  const q = frame(f.model, 0, 0, 0, 0, f.room)
  panels(q, H, [18.559, 21.079, 23.674], [-1.732, 0.949])
  panels(q, H, [18.745], [3.471, 6.451])
  // Flat files, canvases waiting for pickup and the cleanup counter.
  rinse(q.at(22.845, 1.742, Math.PI), 3.161)
  pinboard(q.at(22.863, 2.074, Math.PI), 2.671)
  const island = q.at(21.493, -1.323)
  table(island, 3.19, 1.082, 0.875, 'oak #cda882')
  for (let i = 0; i < 5; i++) {
    const g = island.at(-1.177 + i * 0.547, 0, 0, 0.878)
    if (i === 0) brushes(g)
    else if (i === 4) palette(g)
    else {
      g.box(0, 0.024, 0, 0.443, 0.043, 0.766, i % 2 ? '#c4b497' : paper, 0.017 * i)
      book(g.at(-0.062, 0.138, 0.037 * i, 0.049), 0.177, paints[i])
    }
  }
  for (const i of [-1, 1]) canvasStudy(q.at(20.748, 4.138 + i * 0.844, -half, 1.657), 1.312, i + 2, true)
  artCart(q.at(20.319, 3.852, -half), false)
  printRack(q.at(17.238, 2.847, half))
  q.target(18.327, -1.992, 1.083, 0.191)
}

// The drawing retains the old boardroom counter. The 2026 course
// listing assigns this space to ceramics and three-dimensional art.
export function sculpture(f, w, d) {
  const wall = f.at(-0.879, -d / 2 + 0.496)
  rinse(wall, 4.968)
  pinboard(wall.at(0.129, -0.303), 3.393)
  const end = f.at(-w / 2 + 0.42, -0.524, half)
  dryingRack(end, 3.867)
  const racks = f.at(w / 2 - 0.397, 0.717, -half)
  dryingRack(racks, 3.735)
  for (const s of [-1, 1]) {
    const t = f.at(s * 1.56, 0, s * half)
    table(t, 3.166, 1.031, 0.836, 'oak #cca470')
    for (const i of [-1, 0, 1]) {
      const v = t.at(i * 1.021, 0.028, 0.089 * i, 0.839)
      v.box(0, 0.012, 0, 0.769, 0.024, 0.641, 'stone #dfd3be')
      if (i === -1) {
        brushes(v.at(0.231, -0.193, 0, 0.026))
        pot(v.at(-0.052, 0.041, 0, 0.024), 0.322, s < 0 ? 0 : 2, '#b67a53')
      } else if (i === 1) {
        supplies(v.at(-0.213, -0.171, 0, 0.027), 2)
        pot(v.at(0.064, 0.056, 0, 0.024), 0.358, 1, s > 0 ? '#d3c09e' : '#9d735c')
      } else {
        for (let k = 0; k < 6; k++)
          v.soft(
            -0.021,
            0.061 + k * 0.074,
            0,
            0.411,
            0.074,
            0.236,
            k === 4 ? '#a56546' : '#b8906a',
            s * 0.311 * k,
          )
      }
      chair(t.at(i * 1.025, 0.84, Math.PI + 0.031 * i), graphite, 'stool')
    }
  }
  artCart(f.at(0.287, d / 2 - 0.631, -0.117), false)
  f.target(2.684, -2.661, -0.637, 0.227)
}
