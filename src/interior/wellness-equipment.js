import { half, frame } from './model.js'
import { ft } from './wellness.js'
import { steel, ink } from './furniture.js'

// A12.01, sheet 54. Locations are read from the printed plan in feet.
// Generic machines follow the symbols and the A9.02 perspective. The
// equipment schedule does not identify manufacturers or final products.
const carbon = 'brushed #515459',
  chrome = 'metal #9aa1a4',
  gold = '#e5a842',
  leather = 'leather #292b2e',
  rubber = 'rubber #242629',
  graphite = '#353638'

function consoleHead(f, w = 0.348, h = 0.257) {
  const q = f.at(0, 0, 0)
  q.soft(0, 0, 0, w, h, 0.078, graphite, 0, -0.48)
  q.box(0, 0.013, 0.04, w * 0.74, h * 0.6, 0.009, '#19252e', 0, -0.48)
  for (let i = -1; i <= 1; i++) q.cyl(i * 0.06, -h * 0.384, 0.079, 0.022, 0.01, i ? '#879693' : gold)
}
function floorRail(f, z, w) {
  f.rod([-w / 2, 0.074, z], [w / 2, 0.074, z], 0.086, carbon)
  for (const s of [-1, 1]) f.soft(s * w * 0.476, 0.054, z, 0.094, 0.107, 0.129, rubber)
}
function rower(f) {
  floorRail(f, -0.895, 0.56)
  floorRail(f, 1.073, 0.49)
  f.box(0, 0.238, 0.344, 0.127, 0.113, 1.637, chrome)
  f.box(0, 0.302, 0.336, 0.092, 0.018, 1.634, steel)
  f.rod([0, 0.074, 1.07], [0, 0.257, 1.07], 0.073, carbon)
  f.box(0, 0.346, 0.065, 0.171, 0.086, 0.215, carbon)
  f.soft(0, 0.404, 0.074, 0.359, 0.092, 0.287, leather)
  f.beam([0, 0.064, -0.887], [0, 0.262, -0.213], 0.145, carbon)
  f.beam([0, 0.085, -0.879], [0, 0.387, -0.894], 0.113, carbon)
  f.cylinder(0, 0.368, -0.922, 0.503, 0.164, 0.503, carbon, 0, 0, half)
  f.beam([0, 0.379, -0.91], [0, 0.49, -0.377], 0.092, chrome)
  f.rod([-0.248, 0.487, -0.368], [0.248, 0.487, -0.368], 0.037, rubber)
  for (const s of [-1, 1]) {
    f.cylinder(0.081 * s, 0.368, -0.922, 0.414, 0.026, 0.414, rubber, 0, 0, half)
    f.cylinder(0.099 * s, 0.368, -0.922, 0.139, 0.019, 0.139, graphite, 0, 0, half)
    f.rod([s * 0.159, 0.24, -0.268], [0, 0.24, -0.268], 0.062, chrome)
    f.soft(s * 0.151, 0.256, -0.28, 0.151, 0.359, 0.066, rubber, 0, -0.52)
    f.box(s * 0.151, 0.299, -0.285, 0.161, 0.054, 0.089, carbon, 0, -0.52)
  }
  f.rod([0, 0.485, -0.814], [0, 0.806, -0.605], 0.037, carbon)
  consoleHead(f.at(0, -0.579, 0, 0.832), 0.209, 0.158)
  return f.block(0, 0, 0.564, 2.37, 0.923)
}
function upright(f) {
  floorRail(f, 0.467, 0.505)
  floorRail(f, -0.462, 0.583)
  f.box(0, 0.081, 0, 0.102, 0.125, 1.074, carbon)
  f.soft(0, 0.29, -0.079, 0.294, 0.416, 0.783, graphite)
  f.rod([0, 0.144, 0.153], [0, 0.922, 0.322], 0.083, chrome)
  f.soft(0, 0.952, 0.246, 0.343, 0.116, 0.316, leather)
  f.soft(0, 0.952, 0.073, 0.174, 0.097, 0.193, leather)
  f.rod([0, 0.261, -0.318], [0, 1.288, -0.488], 0.069, carbon)
  f.rod([-0.254, 1.081, -0.426], [0.254, 1.081, -0.426], 0.039, carbon)
  for (const s of [-1, 1]) {
    f.cylinder(0.146 * s, 0.319, -0.069, 0.28, 0.052, 0.28, rubber, 0, 0, half)
    f.rod([s * 0.182, 0.319, -0.069], [s * 0.182, 0.319 + s * 0.149, -0.069 + 0.044 * s], 0.033, chrome)
    f.soft(s * 0.234, 0.319 + s * 0.149, -0.069 + 0.044 * s, 0.127, 0.049, 0.112, rubber)
    f.rod([s * 0.233, 1.079, -0.427], [s * 0.267, 1.19, -0.123], 0.045, rubber)
  }
  consoleHead(f.at(0, -0.46, 0, 1.301))
  return f.block(0, 0, 0.61, 1.234, 1.453)
}
function crossTrainer(f, climber) {
  const back = climber ? 0.744 : 1.025
  floorRail(f, back, 0.702)
  floorRail(f, -back, 0.73)
  f.box(0, 0.106, 0, 0.137, 0.113, 2 * back, carbon)
  f.rod([0, 0.249, -back + 0.13], [0, 1.414, -0.575], 0.081, chrome)
  if (climber) {
    f.soft(0, 0.344, -0.216, 0.81, 0.527, 0.938, graphite)
    for (let j = 0; j < 3; j++) {
      const z = 0.502 - j * 0.244,
        h = 0.246 + j * 0.169
      f.box(0, h / 2, z, 0.596, h, 0.246, carbon)
      f.box(0, h, z, 0.578, 0.031, 0.227, rubber)
      f.box(0, h, z + 0.115, 0.566, 0.018, 0.016, chrome)
    }
  } else {
    f.soft(0, 0.311, -0.759, 0.405, 0.502, 0.61, graphite)
    f.rod([-0.29, 1.185, -0.67], [0.29, 1.185, -0.67], 0.06, carbon)
  }
  for (const s of [-1, 1]) {
    if (climber) {
      f.beam([s * 0.352, 0.107, 0.73], [s * 0.352, 0.547, -0.131], 0.109, carbon, 0.176)
      f.rod([s * 0.333, 0.183, 0.599], [s * 0.333, 1.275, 0.426], 0.066, chrome)
      f.rod([s * 0.333, 1.275, 0.426], [s * 0.333, 1.424, -0.547], 0.055, rubber)
      f.rod([s * 0.333, 1.424, -0.547], [0, 1.404, -0.56], 0.045, rubber)
    } else {
      const x = 0.216 * s,
        y = 0.325 + s * 0.143,
        z = -0.702 + 0.092 * s
      f.cylinder(x, 0.336, -0.696, 0.419, 0.065, 0.419, carbon, 0, 0, half)
      f.cylinder(x * 1.162, 0.336, -0.696, 0.276, 0.012, 0.276, rubber, 0, 0, half)
      f.beam([x, 0.09, 0.193], [x, 0.159, back], 0.069, chrome)
      f.beam([x, y, z], [x, 0.185, 0.797 + 0.08 * s], 0.072, carbon)
      f.soft(x, 0.082 + y * 0.554, 0.211 + 0.083 * s, 0.189, 0.074, 0.488, rubber, 0, 0.065)
      f.rod([x, y, z], [0.29 * s, 1.183, -0.67], 0.05, chrome)
      f.rod([0.29 * s, 1.183, -0.67], [0.29 * s, 1.583, -0.364 - 0.19 * s], 0.042, rubber)
    }
  }
  consoleHead(f.at(0, -0.558, 0, 1.505), 0.44, 0.336)
  return f.block(0, 0, climber ? 0.848 : 0.788, 2 * back + 0.172, 1.68)
}

function treadmill(f) {
  const rubber = '#27292b'
  f.soft(0, 0.167, 0, 0.942, 0.289, 2.012, '#36383a', 0, -0.026)
  f.box(0, 0.313, 0.112, 0.612, 0.043, 1.749, 'rubber #121518', 0, -0.025)
  for (const s of [-1, 1]) {
    const x = s * 0.407
    f.soft(x, 0.34, 0.089, 0.149, 0.107, 1.867, carbon, 0, -0.026)
    f.soft(x, 0.203, 0.954, 0.152, 0.216, 0.097, '#474b4d')
    f.rod([x, 0.239, -0.636], [x, 1.318, -0.718], 0.086, carbon)
    f.rod([x, 1.293, -0.754], [x, 1.159, -0.147], 0.058, rubber)
    f.rod([x, 1.16, -0.149], [x, 1.133, -0.083], 0.064, rubber)
  }
  f.rod([-0.401, 1.28, -0.718], [0.401, 1.28, -0.718], 0.092, carbon)
  f.soft(0, 0.386, -0.868, 0.889, 0.262, 0.332, graphite, 0, 0.18)
  f.soft(0, 1.462, -0.742, 0.668, 0.437, 0.138, graphite, 0, -0.337)
  f.box(0, 1.473, -0.659, 0.553, 0.291, 0.014, '#1b232d', 0, -0.337)
  for (let j = 0; j < 4; j++)
    f.box((j - 1.5) * 0.121, 1.267, -0.598, 0.079, 0.022, 0.043, j === 2 ? '#ac533d' : '#7f898a', 0, -0.357)
  f.rod([0, 1.272, -0.718], [0, 1.147, -0.611], 0.062, carbon)
  f.soft(0, 1.152, -0.597, 0.338, 0.058, 0.275, graphite)
  f.cyl(0, 1.193, -0.489, 0.043, 0.046, '#ce5136')
  return f.block(0, 0, 0.921, 2.042, 1.751)
}

function stack(f, top = 1.893) {
  f.soft(0, top / 2, 0, 0.503, top, 0.312, carbon)
  f.box(0, top / 2, 0.148, 0.409, top - 0.319, 0.05, '#1a1c1e')
  for (let j = 0; j < 17; j++) f.box(0, 0.213 + j * 0.053, 0.176, 0.378, 0.043, 0.058, graphite)
  for (const s of [-1, 1]) f.cyl(s * 0.147, top / 2, 0.179, 0.019, top - 0.231, steel)
  f.cylinder(0.035, 0.531, 0.216, 0.034, 0.064, 0.034, gold, 0, half)
  f.box(0, top - 0.184, 0.18, 0.159, 0.053, 0.017, ink)
}
function chestPress(f) {
  stack(f.at(0.548, -0.45, -half))
  f.box(0, 0.064, -0.361, 1.298, 0.111, 0.125, carbon)
  f.box(0, 0.064, 0.029, 0.184, 0.114, 1.131, carbon)
  f.rod([0, 0.05, 0.142], [0, 0.532, 0.084], 0.092, chrome)
  f.soft(0, 0.531, 0.125, 0.46, 0.119, 0.481, leather)
  f.rod([0, 0.055, -0.361], [0, 1.809, -0.383], 0.089, carbon)
  f.soft(0, 1.008, -0.159, 0.446, 0.814, 0.159, leather, 0, -0.129)
  f.rod([0, 0.817, -0.354], [0, 0.817, -0.147], 0.064, carbon)
  // The small A9.02 rendering shows an overhead yoke with a pulley,
  // a pad, and two silver shoulder arms passing the upright.
  const arm = 'brushed #909193'
  f.rod([0, 1.83, -0.377], [0, 2.06, -0.446], 0.074, arm)
  f.rod([0, 2.06, -0.446], [0, 2.074, -0.027], 0.062, arm)
  f.cylinder(0, 2.051, -0.025, 0.129, 0.069, 0.129, rubber, 0, 0, half)
  f.cylinder(0, 2.05, -0.025, 0.066, 0.083, 0.066, steel, 0, 0, half)
  f.rod([0, 2.106, -0.01], [0, 1.795, 0.241], 0.014, ink)
  f.rod([0, 2.109, -0.022], [0.547, 1.733, -0.469], 0.015, graphite)
  f.box(0, 1.795, 0.225, 0.936, 0.082, 0.067, arm)
  f.box(0, 1.781, -0.38, 1.02, 0.088, 0.092, carbon)
  for (const s of [-1, 1]) {
    const x = s * 0.445
    f.box(x, 0.065, -0.207, 0.121, 0.13, 0.962, carbon)
    f.cylinder(x, 1.775, -0.38, 0.121, 0.092, 0.121, chrome, 0, 0, half)
    f.beam([x, 1.779, -0.382], [x, 1.779, 0.231], 0.077, arm, 0.095)
    f.beam([x, 1.782, 0.227], [x, 1.286, 0.34], 0.081, arm, 0.075)
    f.cylinder(x, 1.464, 0.298, 0.087, 0.058, 0.087, gold, 0, -0.205)
    f.cylinder(x, 1.561, 0.278, 0.089, 0.127, 0.089, rubber, 0, -0.205)
    f.rod([x, 1.287, 0.34], [x * 0.674, 1.166, 0.429], 0.046, rubber)
    f.rod([x, 1.287, 0.34], [x, 1.129, 0.34], 0.042, rubber)
  }
  return f.block(0.1, -0.064, 1.303, 1.37, 2.124)
}
function legPress(f) {
  stack(f.at(0.441, -0.407, -half), 1.716)
  f.box(0, 0.078, -0.457, 1.258, 0.156, 0.131, carbon)
  f.box(-0.144, 0.081, 0.054, 0.17, 0.144, 1.856, carbon)
  f.box(-0.144, 0.079, 0.858, 0.936, 0.15, 0.107, carbon)
  f.box(-0.144, 0.094, 0.203, 0.498, 0.111, 0.092, carbon)
  const seat = f.at(-0.144, -0.392)
  seat.soft(0, 0.594, 0, 0.492, 0.119, 0.534, leather, 0, 0.188)
  seat.soft(0, 0.95, -0.344, 0.509, 0.819, 0.135, leather, 0, -0.483)
  seat.box(0, 0.297, -0.103, 0.144, 0.534, 0.183, chrome)
  seat.rod([0, 0.109, -0.287], [0, 0.921, -0.455], 0.082, carbon)
  for (const s of [-1, 1]) {
    const x = 0.29 * s
    seat.rod([0, 0.351, 0], [x, 0.446, 0], 0.056, chrome)
    seat.rod([x, 0.446, -0.069], [x, 0.446, 0.237], 0.044, rubber)
    f.beam([x * 0.65 - 0.144, 0.09, 0.203], [x * 0.65 - 0.144, 0.746, 0.754], 0.08, carbon)
    for (let k = 0; k < 6; k++)
      f.box(x * 0.5 - 0.144, 0.55 + k * 0.074, 0.703 - k * 0.023, 0.219, 0.024, 0.016, chrome, 0, -0.295)
  }
  f.soft(-0.144, 0.734, 0.684, 0.557, 0.517, 0.084, rubber, 0, -0.295)
  return f.block(0, 0, 1.231, 1.964, 1.721)
}
function weightBench(f) {
  for (const s of [-1, 1]) {
    const x = s * 0.696
    f.box(x, 0.784, -0.464, 0.083, 1.568, 0.089, carbon)
    f.box(x, 0.062, -0.21, 0.112, 0.124, 1.211, carbon)
    for (let j = 0; j < 8; j++) f.box(x, 0.686 + j * 0.104, -0.416, 0.034, 0.034, 0.009, ink)
    f.box(x, 1.129, -0.388, 0.079, 0.063, 0.159, chrome)
    f.box(x, 1.178, -0.331, 0.079, 0.111, 0.024, chrome)
    for (let i = 0; i < 3; i++)
      f.cylinder(
        s * (0.81 + 0.061 * i),
        1.191,
        -0.377,
        0.409 - i * 0.033,
        0.058,
        0.409 - i * 0.033,
        carbon,
        0,
        0,
        half,
      )
    f.cylinder(s * 0.979, 1.191, -0.377, 0.101, 0.039, 0.101, chrome, 0, 0, half)
  }
  f.box(0, 0.072, -0.479, 1.439, 0.112, 0.103, carbon)
  f.rod([-1.029, 1.191, -0.377], [1.029, 1.191, -0.377], 0.053, steel)
  f.soft(0, 0.481, 0.073, 0.363, 0.125, 1.43, leather)
  for (const z of [-0.437, 0.659]) {
    f.box(0, 0.232, z, 0.104, 0.423, 0.127, chrome)
    f.box(0, 0.053, z, 0.492, 0.106, 0.091, carbon)
  }
  return f.block(0, 0, 2.062, 1.653, 1.591)
}
function cableFrame(f) {
  for (const s of [-1, 1]) {
    const x = 0.819 * s
    stack(f.at(x, -0.162, -half * s), 2.054)
    f.box(x, 0.067, 0, 0.133, 0.134, 1.536, carbon)
    f.rod([x, 0.097, 0.448], [x, 1.94, -0.123], 0.074, chrome)
    f.cylinder(x, 1.889, 0.223, 0.154, 0.067, 0.154, rubber, 0, 0, half)
    f.rod([x, 1.883, -0.068], [x, 1.883, 0.227], 0.048, carbon)
    f.rod([x, 1.961, 0.223], [x, 1.961, 0.428], 0.009, ink)
    f.rod([x, 1.961, 0.428], [x, 1.422, 0.428], 0.009, ink)
    f.rod([x, 1.428, 0.428], [x - 0.11, 1.271, 0.428], 0.016, chrome)
    f.rod([x, 1.428, 0.428], [x + 0.11, 1.271, 0.428], 0.016, chrome)
    f.rod([x - 0.112, 1.271, 0.428], [x + 0.112, 1.271, 0.428], 0.039, rubber)
  }
  f.box(0, 0.067, -0.314, 1.672, 0.134, 0.139, carbon)
  f.box(0, 2.015, -0.183, 1.751, 0.111, 0.135, carbon)
  f.rod([-0.667, 1.912, 0.118], [0.667, 1.912, 0.118], 0.041, rubber)
  for (const s of [-1, 1]) f.rod([s * 0.654, 1.912, 0.118], [s * 0.654, 2.007, -0.161], 0.029, carbon)
  return f.block(0, 0, 1.953, 1.541, 2.077)
}
function plateTree(f) {
  f.box(0, 0.059, 0, 0.63, 0.118, 0.091, carbon)
  f.box(0, 0.061, 0, 0.111, 0.122, 0.52, carbon)
  f.box(0, 0.684, 0, 0.082, 1.328, 0.1, chrome)
  for (let i = 0; i < 3; i++) {
    const y = 0.317 + 0.393 * i
    f.rod([-0.323, y, 0], [0.323, y, 0], 0.053, steel)
    for (const s of [-1, 1]) {
      const d = 0.416 - i * 0.069
      for (let j = 0; j < 3; j++) f.cylinder(s * (0.089 + j * 0.059), y, 0, d, 0.057, d, rubber, 0, 0, half)
      f.cylinder(s * 0.237, y, 0, d * 0.543, 0.012, d * 0.543, carbon, 0, 0, half)
    }
  }
  return f.block(0, 0, 0.63, 0.52, 1.348)
}
function flatBench(f) {
  f.soft(0, 0.451, 0, 0.492, 0.13, 1.231, leather)
  f.box(0, 0.357, 0, 0.126, 0.081, 1.07, carbon)
  for (const z of [-0.423, 0.423]) {
    f.box(0, 0.183, z, 0.106, 0.359, 0.107, chrome)
    f.box(0, 0.047, z, 0.506, 0.094, 0.126, carbon)
  }
  return f.block(0, 0, 0.506, 1.237, 0.518)
}
function dumbbells(f) {
  for (const s of [-1, 1]) {
    const x = s * 0.754
    f.beam([x, 0.055, 0.239], [x, 1.059, -0.211], 0.069, carbon)
    f.beam([x, 0.055, -0.239], [x, 1.054, -0.199], 0.071, carbon)
    f.box(x, 0.052, 0, 0.101, 0.104, 0.594, ink)
  }
  for (let j = 0; j < 3; j++) {
    const q = f.at(0, 0.127 - j * 0.121, 0, 0.289 + j * 0.322)
    q.box(0, 0, 0, 1.554, 0.048, 0.289, carbon, 0, 0.116)
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.201,
        d = 0.139 + 0.023 * (2 - j)
      const y = d / 2 + 0.025
      q.rod([x, y, -0.161], [x, y, 0.161], 0.043, chrome)
      for (const s of [-1, 1]) q.cylinder(x, y - 0.012 * s, s * 0.111, d, 0.091, d, leather, 0, half - 0.11)
      q.cylinder(x, y - 0.017, 0.159, d * 0.462, 0.016, d * 0.462, 'metal #757679', 0, half - 0.11)
    }
  }
  return f.block(0, 0, 1.613, 0.604, 1.145)
}
function ballRack(f) {
  for (const x of [-0.965, 0.965]) {
    f.box(x, 0.056, 0, 0.067, 0.112, 0.637, carbon)
    f.box(x, 1.012, 0, 0.053, 2.024, 0.079, chrome)
  }
  for (let j = 0; j < 3; j++) {
    const y = 0.149 + 0.626 * j
    for (const s of [-1, 1]) f.box(s * 0.965, y, 0, 0.052, 0.058, 0.381, carbon)
    for (const s of [-1, 1]) f.box(0, y, s * 0.159, 1.953, 0.045, 0.054, chrome)
    for (let i = -1; i <= 1; i++) {
      f.ball(i * 0.619, y + 0.276, 0, 0.6, 0.604, 0.597, 'rubber ' + ['#a7b2bd', '#c6c9c6', '#d8d6c9'][j])
    }
  }
  return f.block(0, 0, 1.981, 0.641, 2.029)
}
const build = {
  16: rower,
  17: upright,
  18: chestPress,
  19: legPress,
  20: (f) => crossTrainer(f, false),
  21: (f) => crossTrainer(f, true),
  22: treadmill,
  23: cableFrame,
  24: plateTree,
  25: weightBench,
  26: dumbbells,
  27: ballRack,
  bench: flatBench,
}
// XY centers taken from the equipment symbol outlines on A12.01.
// The press's asymmetric stack offsets its local frame from that center.
const gym = [
  [16, 88.82, 3.033, half],
  [17, 87.447, 8.147, half],
  [20, 87.427, 13.293, half],
  [20, 87.427, 18.44, half],
  [21, 87.46, 23.587, half],
  [22, 87.427, 28.74, half],
  [22, 87.427, 33.887, half],
  [22, 87.427, 39.033, half],
  [18, 101.333 - 0.064 / ft, 5.587 - 0.1 / ft, -half],
  [19, 101.833, 12.1, half],
  [25, 103.007, 18.087, -half],
  [25, 103.007, 25.46, -half],
  [23, 102.233, 32.86, half],
  [23, 102.233, 42.853, half],
  [24, 114.833, 2.087],
  [24, 114.833, 19.447],
  ['bench', 117.313, 7.92, half],
  ['bench', 117.32, 14.08, half],
  [26, 112.767, 25.133, -half],
  [26, 112.767, 45.16, -half],
]
const studio = [
  [26, 35.93, 82.302, Math.PI],
  [27, 59.96, 82.302, Math.PI],
]
export function machines(f) {
  for (const [type, x, z, a] of f.room.id === 'gym' ? gym : studio) {
    const station = frame(f.model, x * ft, z * ft, a, 0, f.room)
    const shape = build[type](station)
    shape.equipment = type
    station.shade(0, 0, shape.w * 0.93, shape.d * 0.913, 0.458)
  }
}
