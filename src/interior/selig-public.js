import { half } from './model.js'
import {
  book,
  cup,
  table,
  sofa,
  chair,
  cabinet,
  planter,
  print,
  computer,
  screen,
  stacks,
  lineLight,
  ink,
  navy,
  steel,
  paper,
  maple,
  moss,
} from './furniture.js'
import { discussion } from './workspaces.js'

// The program is documented. Cabinetry, equipment and seating are a
// contemporary interpretation of the shared kitchen and meeting spaces.
const oak = 'oak #a37e5f',
  blue = 'fabric #405966',
  sand = 'fabric #999280'
const quartz = 'stone #e6e2d8',
  brushed = 'brushed #a9a9a7',
  stainless = 'brushed #bec1c0'
function pinboard(g) {
  g.box(0, 1.569, 0, 1.293, 0.888, 0.069, 'wood #856349')
  g.box(0, 1.569, 0.032, 1.238, 0.831, 0.013, 'carpet #b69a79')
  const patches = ['#ddd9ca', '#95b9b8', '#dfbb77', '#dad8cf', '#cc9883']
  for (let i = 0; i < 7; i++) {
    const q = g.at((i < 4 ? i - 1.5 : i - 5) * 0.294, 0.043, 0, i < 4 ? 1.751 : 1.359)
    const a = Math.sin(i) * 0.052
    const color = patches[(i + 1) % 5]
    q.box(0, 0, 0, 0.22, 0.289, 0.004, color, 0, 0, a)
    q.box(0, 0.086, 0.004, 0.146, 0.024, 0.005, i % 2 ? '#395d64' : '#98634c', 0, 0, a)
    for (let j = 0; j < 4; j++)
      q.box(-0.013 * (j % 2), 0.037 - 0.023 * j, 0.005, 0.143 - 0.022 * (j % 2), 0.007, 0.004, '#7b7770')
    q.ball(0, 0.129, 0.008, 0.016, 0.016, 0.014, '#995239')
  }
}
function mat(f, w, d) {
  f.box(0, 0.007, 0, w, 0.014, d, 'fabric #a39a83')
  for (const s of [-1, 1]) {
    f.box(s * (w * 0.5 - 0.057), 0.015, 0, 0.022, 0.003, d - 0.079, 'fabric #635f54')
    f.box(0, 0.015, s * (d * 0.5 - 0.05), w - 0.094, 0.003, 0.022, 'fabric #635f54')
  }
}
function range(g, H, compact = false) {
  g.box(0, 0.453, 0, 0.786, 0.897, 0.644, brushed)
  g.box(0, 0.886, 0, 0.804, 0.038, 0.681, ink)
  for (const x of [-0.186, 0.186])
    for (const z of [-0.156, 0.156]) {
      g.cyl(x, 0.907, z, 0.249, 0.009, 'metal #757476')
      g.cyl(x, 0.914, z, 0.231, 0.007, '#28292b')
      g.cyl(x, 0.919, z, 0.156, 0.007, '#303033')
    }
  if (!compact) {
    g.cyl(0, 0.908, 0, 0.151, 0.009, 'metal #757476')
    g.cyl(0, 0.914, 0, 0.136, 0.007, '#28292b')
  }
  g.box(0, 0.444, 0.328, 0.687, 0.512, 0.028, 'metal #494747')
  g.box(0, 0.436, 0.351, 0.577, 0.37, 0.021, '#2b2b2b')
  g.box(0, 0.731, 0.384, 0.698, 0.037, 0.047, steel)
  for (const x of [-0.297, -0.214, 0.214, 0.297])
    g.cylinder(x, 0.822, 0.339, 0.063, 0.046, 0.063, steel, 0, half)
  g.box(0, 0.822, 0.337, 0.203, 0.088, 0.027, ink)
  g.label(0, 0.819, 0.352, 0.163, 0.058, '12:00', null, '#c7f9d4', 0, true)
  g.box(0, 1.816, -0.079, 0.927, 0.152, 0.543, brushed)
  g.box(0, 1.734, -0.038, 0.692, 0.014, 0.223, '#727271')
  g.box(0, 1.719, 0.122, 0.636, 0.019, 0.046, 'glow #fff3d8')
  g.box(0, (H + 1.886) / 2, -0.161, 0.391, H - 1.886, 0.341, stainless)
  g.light(0, 1.682, 0.118, 1.11, 0.458, '#fff3d8', true)
  g.block(0, 0, 0.818, 0.708, 0.959)
}
function refrigerator(g) {
  g.box(0, 0.975, 0, 0.911, 1.946, 0.667, 'metal #686767')
  g.box(0, 0.322, 0.362, 0.903, 0.51, 0.073, stainless)
  g.box(0, 0.497, 0.438, 0.731, 0.029, 0.037, 'metal #949595')
  for (const s of [-1, 1]) {
    g.box(s * 0.228, 1.265, 0.361, 0.451, 1.334, 0.073, stainless)
    g.cyl(s * 0.072, 1.211, 0.447, 0.032, 0.711, brushed)
    for (const h of [0.891, 1.533]) g.rod([s * 0.072, h, 0.391], [s * 0.072, h, 0.447], 0.026, brushed)
  }
  g.box(-0.237, 1.217, 0.402, 0.214, 0.316, 0.018, 'metal #565856')
  g.box(-0.237, 1.173, 0.416, 0.167, 0.193, 0.02, ink)
  g.box(-0.237, 1.261, 0.445, 0.067, 0.023, 0.061, steel)
  g.block(0, 0.047, 0.918, 0.782, 1.947)
}
function microwave(g) {
  g.soft(0, 0.151, 0, 0.568, 0.298, 0.399, stainless)
  g.box(-0.047, 0.148, 0.202, 0.428, 0.229, 0.021, ink)
  g.box(-0.047, 0.148, 0.219, 0.348, 0.161, 0.015, 'mesh #424344')
  g.box(0.212, 0.146, 0.209, 0.096, 0.234, 0.017, ink)
  for (let i = 0; i < 4; i++) g.box(0.213, 0.073 + i * 0.028, 0.219, 0.062, 0.009, 0.004, steel)
  g.cyl(0.171, 0.141, 0.238, 0.022, 0.191, brushed)
}
// The two sinks share a tap. Recess both bowls through the counter
// so the drain and the steel reveal stay visible from the work aisle.
function sinks(q, w, depth) {
  const span = 0.892
  for (const s of [-1, 1]) {
    q.box((s * (w + span)) / 4, 0.88, 0, (w - span) / 2, 0.059, depth, quartz)
    const strip = (depth - 0.448) / 2
    q.box(0, 0.88, s * (0.224 + strip / 2), span, 0.059, strip, quartz)
    q.box(0, 0.843, s * 0.219, span, 0.142, 0.014, stainless)
    q.box(s * 0.44, 0.843, 0, 0.015, 0.142, 0.438, stainless)
    q.box(s * 0.217, 0.776, 0, 0.43, 0.017, 0.435, 'metal #777979')
    q.cyl(s * 0.216, 0.786, 0.042, 0.081, 0.008, ink)
    q.cyl(s * 0.216, 0.791, 0.042, 0.064, 0.006, brushed)
  }
  q.box(0, 0.842, 0, 0.032, 0.114, 0.444, steel)
  q.cyl(0, 1.006, 0.291, 0.036, 0.199, steel)
  let p = [0, 1.105, 0.291]
  for (let i = 1; i <= 8; i++) {
    const a = (i * Math.PI) / 8,
      n = [0, 1.105 + 0.118 * Math.sin(a), 0.173 + 0.118 * Math.cos(a)]
    q.rod(p, n, 0.032, steel)
    p = n
  }
  q.cyl(0, 1.063, 0.055, 0.039, 0.084, brushed)
  q.cyl(0.042, 0.926, 0.29, 0.034, 0.043, steel)
  q.rod([0.042, 0.926, 0.29], [0.113, 1.024, 0.291], 0.017, steel)
}
function island(q) {
  const w = 2.371,
    d = 1.034
  q.box(0, 0.064, -0.067, w - 0.137, 0.125, 0.737, '#434646')
  q.box(0, 0.429, -0.067, w - 0.06, 0.658, 0.742, 'oak #455865')
  for (const s of [-1, 1]) {
    q.box(s * 0.813, 0.8, -0.067, 0.685, 0.105, 0.742, 'oak #455865')
    q.box(0, 0.799, -0.064 + s * 0.325, 0.941, 0.107, 0.094, 'oak #455865')
  }
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.575
    q.box(x, 0.482, -0.447, 0.569, 0.708, 0.032, 'oak #546570')
    q.box(x, 0.742, -0.478, 0.186, 0.022, 0.036, steel)
  }
  sinks(q, w, d)
  const bowl = q.at(0.827, -0.042, 0, 0.909)
  bowl.bowl(0, 0.052, 0, 0.338, 0.104, 0.338, 'glaze #efece2')
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4
    bowl.ball(
      0.101 * Math.cos(a),
      i === 6 ? 0.186 : 0.126,
      0.101 * Math.sin(a),
      0.102,
      0.091,
      0.107,
      ['#ae4f31', '#cea145', '#879d47'][i % 3],
    )
  }
  q.block(0, 0, w, d, 0.932)
  q.shade(0, 0.01, w, 0.882, 0.538)
  for (const x of [-0.831, 0.588]) chair(q.at(x, 0.701, Math.PI), navy, 'stool')
}
export function cupboards(q, width) {
  q.box(0, 1.906, -0.195, width, 0.771, 0.32, 'oak #796452')
  const n = Math.ceil(width / 0.563)
  for (let i = 0; i < n; i++) {
    const w = width / n,
      x = w * (i + 0.5 - n / 2)
    q.box(x, 1.906, -0.022, w - 0.009, 0.762, 0.029, oak)
    const pull = x + (i % 2 ? -1 : 1) * (w / 2 - 0.043)
    q.rod([pull, 1.61, 0.019], [pull, 1.781, 0.019], 0.014, steel)
    for (const y of [1.615, 1.776]) q.rod([pull, y, 0], [pull, y, 0.021], 0.013, steel)
  }
  q.box(0, 1.509, -0.112, width - 0.094, 0.023, 0.063, 'glow #fff3d8')
  q.light(0, 1.444, -0.071, 1.023, 0.387, '#fff3d8', true)
}
export function kitchen(f, w, d, H) {
  // ASMSA, June 2024 p. 24. The range runs across the short end
  // of the kitchen, parallel to the long edge of the island.
  const back = f.at(0, -d * 0.5 + 0.473)
  refrigerator(back.at(-1.366, 0))
  back.box(0.459, 1.317, -0.369, 2.721, 0.84, 0.048, 'tile #d5d3c8')
  for (const [x, span] of [
    [-0.628, 0.492],
    [1.154, 1.281],
  ]) {
    cabinet(back.at(x, 0), span, 0.636, 0.904, oak)
    cupboards(back.at(x, 0), span)
  }
  range(back.at(0.062, 0), H)
  microwave(back.at(1.408, -0.068, 0, 0.906))
  const q = back.at(0.777, 0.063, 0, 0.909)
  q.cyl(0, 0.072, 0, 0.132, 0.144, '#f0ede5')
  for (let i = 0; i < 5; i++)
    q.rod([0, 0.118, 0], [i * 0.039 - 0.079, 0.237 + 0.024 * (i % 3), 0.014], 0.014, 'oak #805d43')
  island(f.at(0.134, 0.259))
  lineLight(f.at(0.134, 0.259), 2.161, H, 0.378)
  lineLight(f.at(0, -0.895), 2.443, H, 0.129)
  f.target(-w / 2 + 0.444, 1.674, Math.PI - 0.759, 0.232)
}

function seating(q) {
  mat(q.at(0, -0.17), 3.212, 2.142)
  sofa(q.at(0, -1.182), 1.945, blue)
  for (const s of [-1, 1]) {
    sofa(q.at(s * 1.544, 0.348, -s * 1.349), 0.947, s > 0 ? sand : 'fabric #63827e')
    const arm = q.at(s * 1.349, -1.105)
    table(arm, 0.477, 0.477, 0.585, oak, true)
    if (s === 1) cup(arm.at(0, 0, 0, 0.589), paper)
  }
  table(q.at(0, 0.239), 0.709, 0.634, 0.418, 'oak #c0a081', true)
  book(q.at(-0.079, 0.265, 0.186, 0.422), 0.211, navy, 0.031, 0.239)
}
export function lawn(f, w, d, H) {
  // Keep the full east–west route between the hall and meeting doors.
  for (const x of [-1.716, 1.716])
    for (const z of [-1.613, 0.22, 2.041]) lineLight(f.at(x, z), 2.286, H, 0.181)
  seating(f.at(-1.358, -1.084))
  for (const i of [-1, 0, 1])
    print(f.at(-w / 2 + 0.123, 0.853 * i - 1.126, half, 1.582), 0.618, 0.865, i + 1)
  const q = f.at(2.14, -0.991)
  sofa(q.at(0.916, 0.101, -half), 1.964, sand)
  sofa(q.at(-0.366, -1.096, 0.132), 1.079, blue)
  table(q.at(-0.287, 0.09), 0.827, 0.827, 0.442, maple, true)
  cup(q.at(-0.126, 0.168, -0.371, 0.442), navy)
  book(q.at(-0.414, 0.081, -0.392, 0.444), 0.189, '#b17356')
  pinboard(f.at(w / 2 - 0.123, -0.442, -half))
  const corner = f.at(w / 2 - 0.794, -d / 2 + 0.582)
  table(corner, 1.216, 0.793, 0.612, maple)
  planter(corner.at(0.169, 0, 0, 0.616), 0.827, 9)
  book(corner.at(-0.276, 0.037, 0.187, 0.613), 0.219, navy)
  f.target(2.787, 1.95, Math.PI + 0.917, 0.186)
}
export function dining(f, w, d, H) {
  const g = f.at(0.049, 0)
  lineLight(g.at(0, 0, half), 1.663, H, 0.346)
  table(g, 1.132, 1.132, 0.75, maple, true)
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      chair(g.at(0.496 * s, 0.678 * t, Math.atan2(-s, -t)), s === t ? '#5d6f6a' : '#546370', 'soft')
  cup(g.at(0.273, 0.056, 0, 0.752))
  cup(g.at(-0.213, -0.15, 0, 0.752), navy)
  book(g.at(-0.115, 0.197, 0.157, 0.753), 0.195, '#bf9150')
  print(f.at(-w / 2 + 0.128, 0.268, half, 1.608), 1.472, 0.802, 3)
  f.target(0.754, -d / 2 + 0.381, -0.497, 0.285)
}
function workstation(g) {
  table(g, 1.391, 0.713, 0.757, 'oak #b59a7b')
  computer(g.at(0.091, -0.043, 0, 0.758), 'ASMSA', false)
  chair(g.at(0.097, 0.617, Math.PI), '#4c5455', 'office')
  cup(g.at(0.489, -0.043, 0, 0.757))
}
export function office(f, w, d) {
  pinboard(f.at(-w / 2 + 0.114, -0.256, half))
  const q = f.at(-w / 2 + 1.076, -d / 2 + 0.686)
  workstation(q)
  const s = f.at(w / 2 - 0.638, -0.4, -half)
  stacks(s.at(-0.315, -0.338), 1.464, 1.408, 4)
  sofa(s.at(1.014, 0.023), 0.973, blue)
  print(s.at(1.016, -0.505, 0, 1.671), 0.69, 0.928, 3)
  if (w > 5) {
    workstation(q.at(1.666, 0))
    print(f.at(-0.01, -d / 2 + 0.142, 0, 1.693), 0.687, 0.901, 2)
    planter(f.at(-w / 2 + 0.546, 1.215), 1.104, 24)
  }
  f.target(-0.121, d / 2 - 0.526, Math.PI + 0.33, 0.156)
}
export function nook(f, w, d, H) {
  if (f.room.id === 'alcove') {
    // Keep the northern half of this bay open to the Union's side door.
    lineLight(f.at(0, 0), 2.092, H, 0.437)
    const g = f.at(0, d / 2 - 0.547, Math.PI)
    table(g, w - 1.016, 0.739, 0.76, maple)
    for (const s of [-1, 1]) {
      chair(g.at(s * 0.653, 0.597, Math.PI), s > 0 ? '#42615e' : '#555b64', 'office')
      book(g.at(s * 0.63, 0.079, s * 0.113, 0.76), 0.236, s > 0 ? '#964b38' : navy)
    }
    pinboard(g.at(0, -0.439))
    f.target(-1.117, -1.126, 0.745, 0.124)
    return
  }
  if (f.room.id === 'reception') {
    sofa(f.at(0, -d / 2 + 0.636), 1.892, sand)
    sofa(f.at(-w / 2 + 0.603, -0.077, half), 1.079, blue)
    table(f.at(0.254, 0.109), 0.805, 0.565, 0.461, oak, true)
    planter(f.at(-w / 2 + 0.546, -d / 2 + 0.682), 1.252, 32)
    print(f.at(-w / 2 + 0.136, -1.068, half, 1.748), 0.643, 0.877, 7)
    f.target(0.48, d / 2 - 0.515, Math.PI + 0.407, 0.176)
  }
}
export function reading(f, w, d) {
  for (const s of [-1, 1]) stacks(f.at(s * (w / 2 - 0.343), -0.243, -s * half), 2.481, 1.793, 5)
  table(f.at(0, -0.353), 0.832, 1.122, 0.748, maple, true)
  for (const s of [-1, 1])
    chair(f.at(0, -0.353 + s * 0.81, s > 0 ? Math.PI : 0), s > 0 ? '#626a5b' : '#466760', 'soft')
  book(f.at(-0.116, -0.406, 0.22, 0.751), 0.282, '#39596a')
  cup(f.at(0.285, -0.328, 0, 0.75), moss)
  f.target(0.709, d / 2 - 0.43, Math.PI + 0.404, 0.262)
}
export function meeting(f, w, d) {
  const q = f.at(-0.036, -0.958, half)
  discussion(q, 4.174, 1.074, 'oak #ae8e71', 'office', 5)
  for (const s of [-1, 1]) {
    // Flush cable ports along the centerline of the table.
    q.box(s * 0.854, 0.751, 0, 0.236, 0.007, 0.111, brushed)
    q.box(s * 0.854, 0.755, 0, 0.195, 0.006, 0.069, ink)
  }
  screen(f.at(-w / 2 + 0.176, -0.934, half, 1.611), 1.975, 'ASMSA')
  const board = f.at(w / 2 - 0.138, -3.195, -half)
  board.box(0, 1.464, 0, 2.094, 0.991, 0.037, 'metal #8f908f')
  board.box(0, 1.464, 0.023, 2.036, 0.936, 0.018, '#dce3de')
  board.box(0, 0.96, 0.062, 1.826, 0.019, 0.116, steel)
  for (const i of [-1, 0, 1])
    board.box(0.386 + i * 0.15, 0.983, 0.084, 0.123, 0.018, 0.019, [navy, moss, ink][i + 1])
  const sign = f.at(w / 2 - 0.151, 3.28, -half)
  sign.box(0, 1.65, 0, 1.625, 0.647, 0.056, '#334855')
  sign.label(0, 1.721, 0.031, 1.479, 0.262, 'Helen Selig Hall', null, paper)
  sign.label(0, 1.502, 0.031, 1.281, 0.136, 'ASMSA', null, '#e6c786')
  cabinet(sign.at(0, 0.254), 1.981, 0.507, 0.856, 'oak #84644d')
  planter(sign.at(0.622, 0.278, 0, 0.856), 0.592, 26)
  for (const i of [-1, 0, 1])
    print(f.at(-w / 2 + 0.137, 2.686 + i * 0.824, half, 1.598), 0.603, 0.829, 4 + i)
  planter(f.at(w / 2 - 0.514, -d / 2 + 0.474), 1.367, 18)
  f.target(-0.718, d / 2 - 1.431, Math.PI - 0.112, 0.149)
}
export function wellbeing(f, w, d) {
  seating(f.at(-0.573, -0.123))
  const right = w / 2 - 0.423
  print(f.at(-w / 2 + 0.143, 0.196, half, 1.643), 1.155, 0.782, 4)
  stacks(f.at(right, -0.441, -half), 2.018, 1.292, 4)
  print(f.at(w / 2 - 0.138, -0.389, -half, 1.811), 1.043, 0.705, 4)
  planter(f.at(right - 0.131, 1.301), 1.339, 39)
  planter(f.at(-right + 0.143, -1.339), 1.16, 23)
  sofa(f.at(1.788, -1.247), 1.223, 'fabric #87937c')
  f.target(0.801, d / 2 - 0.524, Math.PI + 0.752, 0.168)
}
export function living(f, w, d, H) {
  // Second, compact wall kitchen shown separately in the same drawing.
  // Leave the seating and household items unassigned.
  const back = f.at(-w / 2 + 0.47, 0, half)
  refrigerator(back.at(-1.306, 0))
  range(back.at(-0.361, 0), H, true)
  const sink = back.at(0.971, 0)
  sink.box(0, 0.391, 0, 1.529, 0.754, 0.651, oak)
  for (const s of [-1, 1]) {
    sink.box(0, 0.794, s * 0.287, 1.529, 0.114, 0.096, oak)
    sink.box(s * 0.613, 0.796, 0, 0.296, 0.114, 0.528, oak)
    sink.box(s * 0.381, 0.49, 0.339, 0.752, 0.702, 0.026, 'oak #9a785a')
    sink.box(s * 0.381, 0.72, 0.368, 0.173, 0.027, 0.036, steel)
  }
  sinks(sink, 1.565, 0.708)
  sink.block(0, 0, 1.565, 0.708, 0.921)
  cupboards(sink, 1.56)
  back.box(0.472, 1.309, -0.36, 2.559, 0.812, 0.019, 'tile #d3cfbf')
  const couch = f.at(w / 2 - 0.74, -0.085, -half)
  sofa(couch, 1.962, blue)
  print(couch.at(0, -0.614, 0, 1.576), 1.386, 0.846, 4)
  table(couch.at(0.079, 1.206), 0.982, 0.648, 0.438, maple, true)
  book(couch.at(0.048, 1.199, -0.26, 0.44), 0.221, '#7d5c49')
  planter(f.at(w / 2 - 0.529, d / 2 - 0.554), 1.099, 31)
  f.target(0.083, d / 2 - 0.333, Math.PI + 0.031, 0.243)
}
