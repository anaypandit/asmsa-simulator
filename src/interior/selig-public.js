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
  brushed = 'metal #979896'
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
function range(g, H) {
  g.box(0, 0.453, 0, 0.786, 0.897, 0.644, brushed)
  g.box(0, 0.886, 0, 0.804, 0.038, 0.681, ink)
  for (const x of [-0.186, 0.186])
    for (const z of [-0.156, 0.156]) {
      g.cyl(x, 0.907, z, 0.249, 0.009, 'metal #757476')
      g.cyl(x, 0.914, z, 0.231, 0.007, '#28292b')
      g.cyl(x, 0.919, z, 0.156, 0.007, '#303033')
    }
  g.box(0, 0.444, 0.328, 0.687, 0.512, 0.028, 'metal #494747')
  g.box(0, 0.436, 0.351, 0.577, 0.37, 0.021, '#2b2b2b')
  g.box(0, 0.731, 0.384, 0.698, 0.037, 0.047, steel)
  for (const x of [-0.297, -0.214, 0.214, 0.297])
    g.cylinder(x, 0.822, 0.339, 0.063, 0.046, 0.063, steel, 0, half)
  g.box(0, 0.822, 0.337, 0.203, 0.088, 0.027, ink)
  g.label(0, 0.819, 0.352, 0.163, 0.058, '12:00', null, '#c7f9d4', 0, true)
  g.box(0, 1.816, -0.079, 0.927, 0.152, 0.543, 'metal #aaa69e')
  g.box(0, 1.734, -0.038, 0.692, 0.014, 0.223, '#727271')
  g.box(0, 1.719, 0.122, 0.636, 0.019, 0.046, 'glow #fff3d8')
  g.box(0, (H + 1.886) / 2, -0.161, 0.391, H - 1.886, 0.341, steel)
  g.block(0, 0, 0.818, 0.708, 0.959)
}
function refrigerator(g) {
  g.box(0, 0.975, 0, 0.911, 1.946, 0.667, 'metal #686767')
  g.box(0, 0.322, 0.362, 0.903, 0.51, 0.073, steel)
  g.box(0, 0.497, 0.438, 0.731, 0.029, 0.037, 'metal #949595')
  for (const s of [-1, 1]) {
    g.box(s * 0.228, 1.265, 0.361, 0.451, 1.334, 0.073, steel)
    g.cyl(s * 0.072, 1.211, 0.447, 0.032, 0.711, brushed)
    for (const h of [0.891, 1.533]) g.rod([s * 0.072, h, 0.391], [s * 0.072, h, 0.447], 0.026, brushed)
  }
  g.box(-0.237, 1.217, 0.402, 0.214, 0.316, 0.018, 'metal #565856')
  g.box(-0.237, 1.173, 0.416, 0.167, 0.193, 0.02, ink)
  g.box(-0.237, 1.261, 0.445, 0.067, 0.023, 0.061, steel)
  g.block(0, 0.047, 0.918, 0.782, 1.947)
}
function microwave(g) {
  g.soft(0, 0.151, 0, 0.568, 0.298, 0.399, steel)
  g.box(-0.047, 0.148, 0.202, 0.428, 0.229, 0.021, ink)
  g.box(-0.047, 0.148, 0.219, 0.348, 0.161, 0.015, 'mesh #424344')
  g.box(0.212, 0.146, 0.209, 0.096, 0.234, 0.017, ink)
  for (let i = 0; i < 4; i++) g.box(0.213, 0.073 + i * 0.028, 0.219, 0.062, 0.009, 0.004, steel)
  g.cyl(0.171, 0.141, 0.238, 0.022, 0.191, brushed)
}
function island(q) {
  const w = 2.679
  q.box(0, 0.064, 0, w - 0.137, 0.125, 0.718, '#434646')
  q.box(0, 0.478, -0.047, w - 0.06, 0.765, 0.721, 'oak #455865')
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.513
    q.box(x, 0.482, -0.413, 0.506, 0.708, 0.032, 'oak #546570')
    q.box(x, 0.742, -0.445, 0.186, 0.022, 0.036, steel)
  }
  for (const s of [-1, 1]) {
    q.box(s * 0.825, 0.88, 0, 1.029, 0.059, 0.931, quartz)
    q.box(0, 0.88, s * 0.354, 0.621, 0.059, 0.222, quartz)
    q.box(s * 0.305, 0.861, 0, 0.023, 0.091, 0.489, steel)
    q.box(0, 0.861, s * 0.237, 0.603, 0.091, 0.023, steel)
  }
  q.box(0, 0.853, 0, 0.608, 0.017, 0.479, 'metal #757878')
  q.cyl(0, 0.867, 0, 0.068, 0.009, brushed)
  q.cyl(0, 1.006, 0.324, 0.036, 0.199, steel)
  let p = [0, 1.105, 0.324]
  for (let i = 1; i <= 8; i++) {
    const a = (i * Math.PI) / 8,
      n = [0, 1.105 + 0.118 * Math.sin(a), 0.206 + 0.118 * Math.cos(a)]
    q.rod(p, n, 0.032, steel)
    p = n
  }
  q.cyl(0, 1.063, 0.088, 0.039, 0.084, brushed)
  q.rod([0.042, 0.926, 0.326], [0.113, 1.024, 0.328], 0.017, steel)
  const bowl = q.at(0.874, -0.042, 0, 0.909)
  bowl.cyl(0, 0.033, 0, 0.223, 0.058, '#e5dcce')
  bowl.cyl(0, 0.07, 0, 0.308, 0.051, paper)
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
  q.block(0, 0, w, 0.931, 0.932)
  q.shade(0, 0.01, w, 0.882, 0.538)
  for (const x of [-0.814, 0, 0.814]) chair(q.at(x, 0.672, Math.PI), navy, 'stool')
}
export function kitchen(f, w, d, H) {
  const back = f.at(0, -d * 0.5 + 0.473)
  pinboard(f.at(-w * 0.5 + 0.118, 0.367, half))
  refrigerator(back.at(-2.337, 0))
  cabinet(back.at(-1.226, 0), 1.235, 0.636, 0.904, oak)
  range(back.at(-0.179, 0), H)
  cabinet(back.at(1.41, 0), 2.301, 0.636, 0.904, oak)
  back.box(0.316, 0.971, -0.336, 4.457, 0.142, 0.036, quartz)
  back.box(-0.179, 1.326, -0.348, 0.887, 0.806, 0.018, 'tile #c9c7b7')
  microwave(back.at(2.091, -0.021, 0, 0.906))
  const q = back.at(0.729, 0.063, 0, 0.909)
  q.cyl(0, 0.072, 0, 0.132, 0.144, '#f0ede5')
  for (let i = 0; i < 5; i++)
    q.rod([0, 0.118, 0], [i * 0.039 - 0.079, 0.237 + 0.024 * (i % 3), 0.014], 0.014, 'oak #805d43')
  island(f.at(0.12, 0.478))
  lineLight(f.at(0.11, 0.411), 2.161, H, 0.378)
  for (const s of [-1, 1]) lineLight(f.at(s * 1.563, -0.771), 1.438, H, 0.129)
  f.target(2.427, 1.553, Math.PI + 0.937, 0.248)
}

function seating(q) {
  mat(q.at(0, -0.17), 3.212, 2.142)
  sofa(q.at(0, -1.206), 1.945, blue)
  for (const s of [-1, 1]) {
    sofa(q.at(s * 1.293, 0.327, -s * 1.143), 0.947, s > 0 ? sand : 'fabric #63827e')
    const arm = q.at(s * 1.349, -1.105)
    table(arm, 0.477, 0.477, 0.585, oak, true)
    if (s === 1) cup(arm.at(0, 0, 0, 0.589), paper)
  }
  table(q.at(0, -0.024), 1.064, 0.621, 0.418, 'oak #c0a081', true)
  book(q.at(-0.079, 0.047, 0.186, 0.422), 0.24, navy, 0.031, 0.261)
}
function lamps(f, H) {
  for (const s of [-1, 1])
    for (const z of [-3.665, -1.087, 1.326, 3.626]) {
      lineLight(f.at(s * 1.473, z), 1.931, H, 0.181)
    }
}
export function lawn(f, w, d, H) {
  lamps(f, H)
  seating(f.at(-0.032, -2.754))
  for (const i of [-1, 0, 1])
    print(f.at(-w / 2 + 0.128, i * 0.892 - 0.833, half, 1.566), 0.546, 0.791, i + 1)
  cabinet(f.at(-w / 2 + 0.394, 1.837, half), 1.852, 0.491, 0.913, 'oak #84644d')
  const sign = f.at(-w / 2 + 0.169, 1.826, half)
  sign.box(0, 1.65, 0, 1.625, 0.647, 0.056, '#334855')
  sign.label(0, 1.721, 0.031, 1.479, 0.262, 'Helen Selig Hall', null, paper)
  sign.label(0, 1.502, 0.031, 1.281, 0.136, 'ASMSA', null, '#e6c786')
  planter(f.at(-w / 2 + 0.417, 1.296, half, 0.914), 0.613, 26)
  planter(f.at(-w / 2 + 0.525, 4.327), 1.573, 15)
  const q = f.at(1.266, 3.057)
  sofa(q.at(0.142, 1.207, Math.PI), 2.021, sand)
  sofa(q.at(1.084, -0.338, -1.201), 1.021, blue)
  table(q.at(-0.066, 0), 0.812, 0.812, 0.442, maple, true)
  cup(q.at(0.126, 0, -0.371, 0.442), navy)
  planter(f.at(2.459, -4.283), 1.417, 9)
  f.target(-1.178, 3.487, Math.PI - 0.745, 0.117)
}
export function dining(f, w, d, H) {
  pinboard(f.at(w / 2 - 0.108, -0.411, -half))
  for (const x of [-1.169, 1.169]) {
    lineLight(f.at(x, 0, half), 1.797, H, 0.368)
    const g = f.at(x, -0.282)
    table(g, 1.159, 1.159, 0.75, maple, true)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        chair(g.at(0.591 * s, 0.591 * t, Math.atan2(-s, -t)), s === t ? '#5d6f6a' : '#546370', 'soft')
      }
    cup(g.at(0.273, 0.056, 0, 0.752))
    cup(g.at(-0.213, -0.15, 0, 0.752), navy)
  }
  f.target(-0.19, 1.399, Math.PI - 0.548, 0.223)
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
  const s = f.at(w / 2 - 0.638, -0.255, -half)
  stacks(s.at(0.514, 0), 1.464, 1.408, 4)
  sofa(s.at(-0.973, 0.153), 1.138, blue)
  print(s.at(-0.899, -0.474, 0, 1.671), 0.69, 0.928, 3)
  if (w > 5) {
    workstation(q.at(1.666, 0))
    print(f.at(-0.01, -d / 2 + 0.142, 0, 1.693), 0.687, 0.901, 2)
    planter(f.at(-w / 2 + 0.546, 1.215), 1.104, 24)
  } else {
    chair(f.at(0.129, 0.065, -half), '#66656a', 'soft')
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
    sofa(f.at(-w / 2 + 0.603, 0.046, half), 1.079, blue)
    table(f.at(0.254, -0.023), 0.805, 0.565, 0.461, oak, true)
    planter(f.at(-w / 2 + 0.546, -d / 2 + 0.526), 1.252, 32)
    print(f.at(-w / 2 + 0.136, -1.068, half, 1.748), 0.643, 0.877, 7)
    f.target(0.48, d / 2 - 0.515, Math.PI + 0.407, 0.176)
  } else {
    table(f.at(0, -0.671), w - 1.044, 0.691, 0.76, maple)
    for (const s of [-1, 1]) {
      chair(f.at(s * (w - 1.152) * 0.245, -0.107, Math.PI), s > 0 ? '#42615e' : '#555b64', 'office')
      book(f.at(s * (w - 1.218) * 0.25, -0.691, s * 0.127, 0.76), 0.248, s > 0 ? '#964b38' : navy)
    }
    print(f.at(-w / 2 + 0.103, 0.124, half, 1.612), 0.742, 1.057, 5)
    f.target(0.168, d / 2 - 0.526, Math.PI + 0.103, 0.211)
  }
}
export function reading(f, w, d) {
  for (const s of [-1, 1]) stacks(f.at(s * (w / 2 - 0.343), -0.243, -s * half), 2.481, 1.793, 5)
  table(f.at(0, -0.353), 1.122, 0.832, 0.748, maple, true)
  for (const s of [-1, 1]) chair(f.at(s * 0.694, -0.335, -s * half), s > 0 ? '#626a5b' : '#466760', 'soft')
  book(f.at(-0.116, -0.406, 0.22, 0.751), 0.282, '#39596a')
  cup(f.at(0.285, -0.328, 0, 0.75), moss)
  f.target(0.194, d / 2 - 0.503, Math.PI + 0.192, 0.262)
}
export function meeting(f, w, d) {
  discussion(f.at(0, -0.189), 3.556, 1.114, 'oak #ae8e71', 'office', 4)
  const g = f.at(-w / 2 + 0.163, -0.125, half)
  screen(g.at(0, 0, 0, 1.611), 1.975, 'ASMSA')
  cabinet(g.at(0, 0.278), 2.173, 0.514, 0.733, 'oak #785a4a')
  const board = f.at(0.436, -d / 2 + 0.142)
  board.box(0, 1.464, 0, 1.644, 0.991, 0.037, 'metal #8f908f')
  board.box(0, 1.464, 0.023, 1.586, 0.936, 0.018, '#dce3de')
  board.box(0, 0.96, 0.062, 1.351, 0.019, 0.116, steel)
  for (const i of [-1, 0, 1])
    board.box(0.386 + i * 0.15, 0.983, 0.084, 0.123, 0.018, 0.019, [navy, moss, ink][i + 1])
  for (const i of [-1, 0, 1]) print(f.at(w / 2 - 0.113, 0.704 * i, -half, 1.585), 0.517, 0.784, 4 + i)
  planter(f.at(w / 2 - 0.514, -d / 2 + 0.474), 1.367, 18)
  f.target(2.984, 1.367, -1.973, 0.155)
}
export function wellbeing(f, w, d) {
  seating(f.at(-0.856, 0.093))
  const right = w / 2 - 0.423
  print(f.at(-w / 2 + 0.143, 0.196, half, 1.643), 1.155, 0.782, 4)
  stacks(f.at(right, -0.441, -half), 2.018, 1.292, 4)
  print(f.at(w / 2 - 0.138, -0.389, -half, 1.811), 1.043, 0.705, 4)
  planter(f.at(right - 0.131, 1.301), 1.339, 39)
  planter(f.at(-right + 0.041, -1.339), 1.16, 23)
  sofa(f.at(1.646, -1.247), 1.223, 'fabric #87937c')
  f.target(0.801, d / 2 - 0.524, Math.PI + 0.752, 0.168)
}
