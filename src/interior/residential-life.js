// The front corner is the outer elbow of the L on FA-2. +x goes to
// the office glass, +z toward the green return wall. The drawing
// locates both work surfaces. Heights, colours and the open leaf are
// visual estimates from ASMSA's February 2025 visit photograph.
import { paperCart } from './office-shelves.js'
import { half } from './model.js'
import { book, chair, computer, cup, ink, paper } from './furniture.js'

const wood = 'oak #b17a47',
  dark = 'metal #44494f',
  aluminium = 'brushed #a09e95',
  top = 'stone #e0d7be'
const pi = Math.PI

function counter(g) {
  // Inset plinth, maple fascia and separate, lower writing surface.
  g.box(1.785, 0.063, 0.264, 3.39, 0.126, 0.249, ink)
  g.box(0.242, 0.063, 1.206, 0.309, 0.126, 1.668, ink)
  g.box(1.79, 0.442, 0.151, 3.458, 0.658, 0.093, 'oak #72422a')
  for (let i = 0; i < 5; i++) g.box(0.396 + i * 0.693, 0.423, 0.102, 0.688, 0.643, 0.028, wood)
  g.box(0.086, 0.425, 0.73, 0.07, 0.584, 1.277, wood)
  g.box(0.206, 0.434, 1.712, 0.255, 0.629, 0.684, wood)
  for (const z of [0.736, 1.027, 1.246]) g.box(0.051, 0.435, z, 0.006, 0.621, 0.005, '#6b432d')
  g.box(1.957, 0.756, 0.644, 3.123, 0.051, 0.584, top)
  g.box(0.727, 0.756, 1.519, 0.686, 0.051, 1.165, top)
  g.box(0.241, 0.756, 1.722, 0.286, 0.051, 0.758, top)
  for (const [x, z, w, d] of [
    [0.955, 1.952, 0.199, 0.284],
    [3.477, 0.64, 0.064, 0.562],
    [0.699, 2.055, 0.658, 0.057],
  ]) {
    g.box(x, 0.417, z, w, 0.63, d, wood)
  }
  g.box(0.787, 0.066, 2.042, 0.439, 0.132, 0.068, ink)
  g.box(3.471, 0.066, 0.647, 0.077, 0.132, 0.439, ink)
  const files = g.at(2.935, 0.533)
  files.box(0, 0.392, 0, 0.497, 0.702, 0.651, wood)
  for (let i = 0; i < 3; i++) {
    const y = 0.189 + i * 0.215
    files.box(0, y, 0.336, 0.49, 0.209, 0.028, 'oak #b27847')
    files.rod([-0.077, y + 0.04, 0.373], [0.077, y + 0.04, 0.373], 0.012, aluminium)
    for (const x of [-0.072, 0.072]) files.box(x, y + 0.04, 0.362, 0.013, 0.017, 0.027, aluminium)
  }

  g.box(0.262, 0.751, 0.821, 0.266, 0.053, 1.029, top)
  // Overhanging stone ledge. The dark end piece flares out toward
  // the lip above the narrow oak return in the source photograph.
  g.box(1.692, 1.064, 0.1955, 3.676, 0.054, 0.359, top)
  g.box(0.132, 1.064, 0.8315, 0.556, 0.054, 0.913, top)
  g.box(1.692, 1.032, 0.1955, 3.658, 0.013, 0.345, ink)
  g.box(0.132, 1.032, 0.828, 0.538, 0.013, 0.907, ink)
  g.box(1.802, 0.896, 0.237, 3.424, 0.267, 0.235, aluminium)
  g.box(0.272, 0.903, 0.814, 0.246, 0.248, 0.949, aluminium)
  g.box(0.105, 0.874, 0.82, 0.141, 0.317, 0.932, aluminium)
  const ends = [
    [-0.144, 1.034],
    [0.051, 0.12],
    [0.176, 0.12],
    [0.176, 1.034],
  ]
  for (const z of [0.078, 0.149])
    g.poly(
      ends.map(([x, y]) => [x, y, z]),
      dark,
    )
  for (let i = 0; i < ends.length; i++) {
    const [x, y] = ends[i],
      [X, Y] = ends[(i + 1) % ends.length]
    g.poly(
      [
        [x, y, 0.078],
        [X, Y, 0.078],
        [X, Y, 0.149],
        [x, y, 0.149],
      ],
      dark,
    )
  }
  // The film reveals the slender ribs facing the café. They run
  // from the recess at floor level to the lip of the stone top.
  for (const x of [0.222, 1.253, 2.231, 3.28]) {
    g.box(x, 0.557, 0.08, 0.052, 0.937, 0.036, 'metal #3c3732')
    g.box(x, 0.887, 0.096, 0.054, 0.272, 0.069, dark)
    g.box(x, 0.985, 0.05, 0.061, 0.081, 0.064, dark)
    g.box(x - 0.034, 0.436, 0.087, 0.019, 0.651, 0.005, 'oak #7f4f31')
  }
  g.block(1.695, 0.194, 3.682, 0.372, 1.091)
  g.block(0.132, 0.835, 0.556, 0.918, 1.091)
  g.block(1.958, 0.647, 3.135, 0.589, 0.789)
  g.block(0.728, 1.522, 0.685, 1.168, 0.789)
  g.block(0.244, 1.699, 0.41, 0.807, 0.789)
  g.shade(1.781, 0.375, 3.433, 0.763, 0.49)
  g.shade(0.43, 1.296, 0.826, 1.521, 0.45)
}

function workstation(g) {
  // Low worktop immediately beyond the end of the upper ledge.
  // The rear of the display rises just above it in the photograph.
  const back = g.at(0.584, 1.431, 0, 0.782)
  back.soft(0, 0.013, 0.032, 0.276, 0.026, 0.173, ink)
  back.box(0, 0.167, 0.052, 0.068, 0.302, 0.051, ink)
  back.box(0, 0.442, 0, 0.568, 0.361, 0.039, '#191b1d', 0, 0.281, 0.042)
  back.box(0, 0.448, -0.024, 0.518, 0.316, 0.006, '#11171a', 0, 0.281, 0.042)
  back.box(0, 0.431, 0.039, 0.314, 0.177, 0.044, ink, 0, 0.281, 0.042)
  g.block(0.584, 1.431, 0.568, 0.151, 1.411, 0, 0.782)
  computer(g.at(1.753, 0.501, -0.078, 0.782))
  g.block(1.75, 0.51, 0.568, 0.177, 1.284, -0.078, 0.787)
  chair(g.at(1.626, 1.405, pi - 0.309), '#414853', 'office')
  const folder = g.at(2.566, 0.694, -0.235, 0.782)
  book(folder, 0.243, '#6b817d', 0.042, 0.307)
  book(folder, 0.203, paper, 0.011, 0.296)
  cup(g.at(2.945, 0.664, 0, 0.782), '#284d62')
}

function door(g) {
  // The swing on the drawing ends alongside the back wall.
  const leaf = g.at(0.629, 3.118, 0.054)
  g.box(0.082, 1.141, 3.203, 0.151, 2.282, 0.169, wood)
  g.block(0.082, 3.203, 0.151, 0.169, 2.282)
  g.box(0.082, 1.144, 2.124, 0.131, 2.288, 0.06, wood)
  g.block(0.082, 2.124, 0.131, 0.06, 2.288)
  g.box(0.082, 2.273, 2.675, 0.15, 0.097, 1.206, wood)
  g.block(0.082, 2.675, 0.15, 1.206, 2.322, 0, 2.224, 'soffit')
  leaf.box(0, 1.129, 0, 1.029, 2.223, 0.053, 'oak #b87b53')
  leaf.panel(0.039, 1.559, -0.031, 0.228, 0.319, 'reslife-moon', notice, pi)
  leaf.box(0.438, 0.956, -0.032, 0.094, 0.207, 0.014, aluminium)
  leaf.rod([0.437, 0.969, -0.042], [0.437, 0.969, -0.111], 0.032, aluminium)
  leaf.rod([0.437, 0.969, -0.11], [0.317, 0.969, -0.11], 0.03, aluminium)
  for (const y of [0.297, 1.093, 1.988]) leaf.cyl(-0.503, y, 0.027, 0.024, 0.129, aluminium)
  leaf.block(0, 0, 1.029, 0.073, 2.227)
  leaf.shade(0, 0, 1.065, 0.213)
}

// No names, schedules or individual assignments. A reusable planner
// and numbered tabs give the wall the same scale from the work side.
function planner(g, w, h) {
  g.fillStyle = '#f8f5eb'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#525d65'
  g.fillRect(0, 0, w, h * 0.087)
  g.textAlign = 'center'
  g.font = '600 ' + Math.round(h * 0.041) + 'px system-ui, sans-serif'
  for (let i = 0; i < 7; i++) {
    g.fillStyle = '#faf8ed'
    g.fillText(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i], (w * (i + 0.5)) / 7, h * 0.061)
    g.fillStyle = '#aaa79c'
    g.fillRect((w * i) / 7, h * 0.086, 1.4, 0.914 * h)
  }
  const tones = ['#b37176', '#44728e', '#718e72', '#645775']
  for (let j = 0; j < 5; j++) {
    const v = (0.09 + j * 0.182) * h
    g.fillStyle = '#aaa79c'
    g.fillRect(0, v, w, 1.3)
    for (let i = 0; i < 7; i++) {
      const k = i * 9 + j * 7
      if (k % 6 < 2) continue
      const x = ((i + 0.113) * w) / 7
      g.fillStyle = tones[k % 4]
      for (let line = 0; line < 1 + (k % 3); line++) {
        const y = v + h * (0.063 + line * 0.027)
        g.fillRect(x, y, w * (0.04 + ((k + line * 5) % 7) * 0.007), h * 0.01)
        g.fillRect(x + w * 0.094, y, w * 0.015, h * 0.01)
      }
    }
  }
}

function wallFiles(g) {
  const calendar = g.at(3.499, 1.427, -half, 1.563)
  calendar.box(0, 0, 0, 1.237, 0.844, 0.034, aluminium)
  calendar.panel(0, 0, 0.018, 1.199, 0.806, 'residence-planner', planner)
  calendar.box(0, -0.427, 0.047, 1.224, 0.018, 0.084, aluminium)
  for (let i = -1; i <= 1; i++) {
    const m = calendar.at(i * 0.175, 0.06, 0, -0.41)
    m.rod([-0.071, 0, 0], [0.064, 0, 0], 0.015, paper)
    m.rod([0.041, 0, 0], [0.076, 0, 0], 0.018, ['#97483e', ink, '#36548b'][i + 1])
  }
  const bin = g.at(3.498, 2.683, -half)
  bin.box(0, 1.585, 0, 0.998, 1.079, 0.034, '#272425')
  for (let col = 0; col < 3; col++) {
    const c = bin.at(0.325 * (col - 1), 0.012)
    for (let k = 0; k < 6; k++) {
      const y = 1.109 + 0.176 * k
      c.box(
        0,
        y + 0.041,
        0.084,
        0.269,
        0.16,
        0.012,
        [paper, '#b4937f', '#bbac93'][((k + 1) * (col + 1)) % 3],
        0,
        0.224,
      )
      c.box(0, y, 0.117, 0.307, 0.108, 0.013, '#372c28', 0, 0.224)
      c.box(0, y - 0.053, 0.069, 0.308, 0.012, 0.121, dark)
      c.box(-0.092, y + 0.012, 0.131, 0.087, 0.039, 0.009, paper, 0, 0.224)
      c.box(-0.092, y + 0.017, 0.139, 0.057, 0.01, 0.003, col === 1 ? '#995053' : '#747582')
    }
  }
  // Low cabinet and stack of paper within reach of the machine.
  bin.box(0, 0.419, 0.238, 1.108, 0.719, 0.477, wood)
  bin.box(0, 0.056, 0.22, 1.046, 0.112, 0.414, ink)
  bin.box(0, 0.788, 0.238, 1.152, 0.049, 0.49, top)
  for (const s of [-1, 1]) {
    bin.box(0.274 * s, 0.428, 0.49, 0.541, 0.68, 0.019, 'oak #be804f')
    bin.rod([0.055 * s, 0.48, 0.528], [0.055 * s, 0.608, 0.528], 0.014, dark)
    for (const y of [0.486, 0.602]) bin.rod([0.055 * s, y, 0.5], [0.055 * s, y, 0.527], 0.012, dark)
  }
  for (let i = 0; i < 4; i++)
    book(
      bin.at(-0.193, 0.254, i * 0.066, 0.813 + i * 0.041),
      0.213,
      i % 2 ? '#bc9b69' : paper,
      0.041,
      0.298,
    )
  bin.block(0, 0.253, 1.152, 0.531, 0.819)
  bin.shade(0, 0.257, 1.148, 0.552)
}

function notice(g, w, h) {
  g.fillStyle = '#eac4a2'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#264058'
  g.fillRect(0.042 * w, 0.032 * h, 0.916 * w, 0.936 * h)
  g.fillStyle = '#e8d8ae'
  g.beginPath()
  g.arc(w / 2, h * 0.385, w * 0.224, 0, 2 * Math.PI)
  g.fill()
  g.fillStyle = '#264058'
  g.beginPath()
  g.arc(0.592 * w, h * 0.32, w * 0.19, 0, 2 * Math.PI)
  g.fill()
  g.fillStyle = '#f5e4bf'
  for (let j = 0; j < 3; j++)
    g.fillRect(w * (0.21 + j * 0.047), h * (0.666 + j * 0.07), w * (0.58 - j * 0.094), h * 0.023)
}

function sign(ctx, w, h) {
  ctx.fillStyle = '#f2e2bf'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = Math.round(h * 0.284) + 'px Georgia, "Times New Roman", serif'
  ctx.fillText('Residential Life', w / 2, h * 0.316, w * 0.929)
  ctx.fillText('Office', w / 2, h * 0.685, w * 0.622)
}

// The photograph only catches the edge of the small shelf, through
// glass at the left of the desk. The plaques use original motifs.
export function mailTray(q) {
  const steel = 'metal #676e72'
  for (const side of [-1, 1]) {
    q.box(side * 0.372, 0.324, 0, 0.033, 0.633, 0.412, steel)
    q.box(side * 0.372, 0.029, 0, 0.036, 0.056, 0.367, ink)
  }
  q.box(0, 0.105, 0, 0.753, 0.031, 0.413, steel)
  q.box(0, 0.652, 0, 0.818, 0.038, 0.446, top)
  q.box(0, 0.626, 0, 0.791, 0.019, 0.425, ink)
  q.block(0, 0, 0.814, 0.449, 0.678)
  q.shade(0, 0, 0.847, 0.459)
  for (let i = 0; i < 2; i++) {
    const bin = q.at(0.177 * (i ? 1 : -1), 0, 0.026, 0.118)
    const tone = i ? '#335575' : '#d4d4ce'
    bin.box(0, 0.16, 0, 0.32, 0.314, 0.37, tone)
    bin.box(0, 0.314, 0, 0.338, 0.034, 0.389, tone)
    bin.box(0, 0.334, 0, 0.308, 0.01, 0.354, '#85867c')
    bin.box(0, 0.242, 0.187, 0.135, 0.033, 0.006, '#373c43')
    if (!i) bin.label(0, 0.124, 0.191, 0.231, 0.119, 'MAIL', null, '#464a55')
  }
  const cups = q.at(0, -0.069, 0, 0.668)
  for (let i = 0; i < 3; i++) {
    const n = cups.at((i - 1) * 0.233, 0.008, 0, 0.005)
    const y = i === 1 ? 0.416 : 0.36
    n.box(0, 0.044, 0, 0.204, 0.088, 0.119, i ? '#613d33' : '#232c31')
    n.box(0, 0.051, 0.063, 0.172, 0.035, 0.008, '#d3ae64')
    n.box(0, y * 0.5, 0, 0.11, y, 0.066, i === 2 ? '#73473a' : '#2a3239')
    n.box(0, y - 0.042, 0.038, 0.128, 0.061, 0.022, 'metal #d0b468')
    n.cyl(0, y + 0.032, 0, 0.049, 0.096, 'metal #b49e57')
    n.ball(0, y + 0.134, 0, 0.175, 0.175, 0.175, '#dcd3aa')
    for (let j = 0; j < 2; j++) {
      const a = n.at(0, 0, 0.932 * j, y + 0.138)
      for (let k = 0; k < 10; k++) {
        const v = (t) => [Math.sin((t * pi) / 5) * 0.089, Math.cos((t * pi) / 5) * 0.089, 0]
        a.rod(v(k), v(k + 1), 0.005, '#65745c')
      }
    }
  }
  // Small paper cut-outs seen through the glazing. The source shows
  // their colours. A removable stand keeps them with the shelf.
  if (q.model.setup === 'february') {
    const stand = q.at(0, 0.148)
    for (const x of [-0.38, 0.38]) stand.rod([x, 0.664, 0], [x, 2.522, 0], 0.014, steel)
    stand.rod([-0.38, 2.515, 0], [0.38, 2.515, 0], 0.016, steel)
    for (const [x, y, w, t, color] of [
      [-0.268, 2.297, 0.253, -0.225, paper],
      [0.179, 2.239, 0.123, 0.113, '#65313c'],
      [0.081, 1.95, 0.215, 0.013, '#9a2836'],
      [0.292, 2.052, 0.119, 0.296, '#cc5577'],
      [0.003, 1.787, 0.113, 0.178, '#edd7bc'],
      [0.238, 1.716, 0.139, -0.375, '#d2b6b1'],
      [-0.254, 1.485, 0.225, 0.118, '#ce4063'],
      [-0.103, 1.29, 0.156, -0.21, '#c35655'],
    ]) {
      stand.rod([x, y, 0], [x, 2.515, 0], 0.002, '#a49380')
      heart(stand.at(x, 0, 0.147, y), w, color, t)
      if (w > 0.19)
        heart(stand.at(x, 0.004, 0.147, y), w * 0.677, color === paper ? '#da8b98' : '#ebad98', t)
    }
  }
  const rack = q.at(0, 0.109, 0, 0.674)
  rack.box(0, 0.008, 0, 0.754, 0.014, 0.122, ink)
  for (let i = 0; i < 7; i++) {
    const x = 0.101 * (i - 3)
    rack.box(x, 0.073, 0, 0.095, 0.117, 0.025, i % 2 ? '#debe70' : '#dfdaa3', 0, -0.192)
    rack.rod([x - 0.049, 0, 0.061], [x - 0.049, 0.083, 0.064], 0.006, ink)
  }
  for (const y of [0.035, 0.075]) rack.rod([-0.36, y, 0.063], [0.354, y, 0.063], 0.006, ink)
}

function walls(g) {
  g.box(1.81, 1.862, 3.293, 3.475, 3.572, 0.032, 'plaster #768767')
  g.box(3.53, 1.85, 1.642, 0.023, 3.599, 3.271, 'plaster #d7c29c')
  g.box(1.793, 0.06, 3.257, 3.512, 0.12, 0.039, dark)
  g.box(3.506, 0.06, 1.632, 0.028, 0.12, 3.249, dark)
  g.panel(2.047, 2.248, 3.27, 1.392, 0.653, 'residential-life-title', sign, pi)
  g.label(2.047, 1.857, 3.27, 0.751, 0.148, 'Student Center', null, '#e6d5b6', pi)
  g.label(2.047, 1.668, 3.27, 0.583, 0.145, 'ASMSA', null, '#e6d5b6', pi)
  const post = g.at(3.517, -0.044)
  post.box(0, 1.364, 0, 0.125, 2.728, 0.178, aluminium)
  post.box(-0.065, 1.364, -0.062, 0.008, 2.728, 0.033, dark)
  post.block(0, 0, 0.125, 0.177, 2.728)
  // The tour shows a lower white ceiling over this work area,
  // with an illuminated strip across the green return.
  g.box(1.797, 3.308, 0.839, 3.588, 0.689, 4.729, 'plaster #ebebdf')
  g.block(1.797, 0.839, 3.588, 4.729, 3.653, 0, 2.962, 'soffit')
  g.box(1.797, 2.949, 0.81, 3.588, 0.031, 4.628, 'plaster #f9f7f2')
  g.box(1.793, 2.927, 2.769, 3.572, 0.024, 0.046, aluminium)
  for (const [x, z] of [
    [0.813, 1.861],
    [2.71, 1.861],
  ]) {
    g.box(x, 2.928, z, 1.212, 0.055, 0.606, 'brushed #9e9a91')
    g.box(x, 2.894, z, 1.156, 0.026, 0.55, 'glow #fff4d5')
    g.light(x, 2.801, z, 4.222, 1.854, '#fffcf4', true)
  }
}

// Seasonal craft decorations appear only in the February view and its
// shareable layout. Folds are separate faces so they catch light when
// the visitor walks around the counter.
const pink = ['#d6387c', '#c92c71', '#dc4785', '#b72865']
const red = ['#df2f20', '#ca281c', '#f13c28', '#bd2a1d']
function bow(g, colors, size, tilt) {
  const c = Math.cos(tilt) * size,
    s = Math.sin(tilt) * size
  function point(x, y, z) {
    return [x * c - y * s, x * s + y * c, z * size]
  }
  function fold(a, b, d, e, i) {
    g.poly([a, b, d, e], colors[i % 4])
  }
  for (const sign of [-1, 1]) {
    // Two folded loops, then a pair of pleated tails.
    const loop = (k) => {
      const f = k / 6
      return [
        point(sign * 0.036, (f - 0.5) * 0.074, 0.073),
        point(
          sign * (0.209 + 0.051 * Math.sin(f * pi)),
          (f - 0.429) * 0.301,
          0.073 + 0.026 * (k % 2) + 0.017 * f,
        ),
        point(sign * (0.194 + 0.011 * Math.sin(f * pi)), (f - 0.447) * 0.294, 0.019),
      ]
    }
    const tail = (k) => {
      const f = k / 5
      return [
        point(sign * (f * 0.061 - 0.031), -0.007, 0.072),
        point(sign * (-0.023 + f * 0.159), -0.231 - 0.037 * f, 0.043 + 0.017 * (k % 2)),
        point(sign * (0.211 * f - 0.043), -0.533 + 0.061 * f - 0.032 * (k % 2), 0.048 + 0.019 * (k % 2)),
      ]
    }
    for (let k = 0; k < 6; k++) {
      const [a, b, d] = loop(k),
        [A, B, D] = loop(k + 1)
      fold(a, A, B, b, k)
      fold(b, B, D, d, k + 1)
    }
    for (let k = 0; k < 5; k++) {
      const [a, b, d] = tail(k),
        [A, B, D] = tail(k + 1)
      fold(a, A, B, b, k + 2)
      fold(b, B, D, d, k + 2)
    }
  }
  // Return the folded centre of the bow to the painted wall.
  g.box(0, 0, 0.016, 0.048 * size, 0.051 * size, 0.081, colors[0])
  g.soft(0, 0, 0.078 * size, 0.098 * size, 0.099 * size, 0.078 * size, colors[0], 0, 0.078, tilt)
}
function heart(g, w, color, tilt) {
  const c = (Math.cos(tilt) * w) / 32,
    s = (Math.sin(tilt) * w) / 32
  g.poly(
    Array.from({ length: 30 }, (_, k) => {
      const a = (k * pi) / 15
      const x = 16 * Math.sin(a) ** 3
      const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2
      return [c * x - s * y, s * x + c * y, 0.001]
    }),
    color,
  )
}
function february(g) {
  // The school photograph shows two pink bows above two red bows,
  // and a fifth above the middle of the lettering.
  for (const [x, y, colors, w, tilt] of [
    [2.765, 2.602, pink, 1.013, 0.051],
    [1.268, 2.425, pink, 0.906, -0.186],
    [2.029, 2.768, red, 1.034, 0.033],
    [2.768, 1.715, red, 0.972, 0.039],
    [1.361, 1.704, red, 0.931, 0.11],
  ])
    bow(g.at(x, 3.254, pi, y), colors, w, tilt)

  // A string of paper hearts droops in two spans above eye level.
  const cord = 'metal #ce9a65'
  for (const x of [0.365, 1.656, 2.947]) g.rod([x, 2.377, 0.071], [x, 2.939, 0.071], 0.003, cord)
  for (let k = 0; k < 2; k++) {
    const pt = (u) => [0.365 + 1.291 * (u + k), 2.383 - (k ? 0.313 : 0.685) * u * (1 - u), 0.071]
    for (let i = 0; i < 12; i++) {
      g.rod(pt(i / 12), pt((i + 1) / 12), 0.006, cord)
      if (i % 2) {
        const [x, y, z] = pt(i / 12)
        heart(
          g.at(x, z, pi + 0.216 * Math.sin(i), y + 0.012),
          0.092,
          i % 3 ? '#be3024' : '#d75a50',
          Math.sin(i) * 0.593,
        )
      }
    }
  }
  // Small red foil garland on the apron and bulbs around the return.
  const hem = (t) => [-0.126 + t * 3.581, 1.025 - 0.083 * Math.abs(Math.sin(pi * 4 * t)), 0.009]
  for (let i = 0; i < 54; i++) {
    const a = hem(i / 54),
      b = hem((i + 1) / 54)
    g.rod(a, b, 0.029, 'metal #a62729')
    const [x, y, z] = a
    const flick = 0.022 * Math.cos(i * 2.53)
    g.beam(
      [x - 0.013, y - 0.032, z + flick],
      [x + 0.026, y + 0.026, z - flick],
      0.016,
      i % 2 ? 'metal #db5040' : 'metal #991f2a',
      0.012,
    )
  }
  for (let i = 0; i < 3; i++) {
    const wire = (t) => [-0.141, 1.029 - 0.236 * t * (1 - t), 0.038 + 0.411 * (i + t)]
    const colors = ['#ff8263', '#ffe584', '#95f5b6', '#7abbec']
    for (let j = 0; j < 6; j++) {
      const [x, y, z] = wire(j / 6)
      g.rod([x, y, z], wire((j + 1) / 6), 0.007, '#304032')
      g.ball(x - 0.016, y - 0.014, z, 0.019, 0.026, 0.018, 'glow ' + colors[(i + j) % 4])
    }
  }
}

export function reception(f, w, d) {
  const g = f.at(-w / 2, -d / 2 + 1.568)
  walls(g)
  wallFiles(g)
  counter(g)
  door(g)
  workstation(g)
  paperCart(g.at(3.018, -0.213, pi))
  // Leave the visiting photographer's view of the desk clear.
  if (g.model.setup !== 'february') {
    const papers = g.at(3.166, 0.126, pi, 1.091)
    book(papers, 0.206, '#8d8978', 0.022, 0.171)
    book(papers.at(0.009, 0.007, -0.118, 0.023), 0.193, paper, 0.017, 0.145)
    const cup = g.at(0.732, 0.164, 0, 1.091)
    cup.cyl(0, 0.076, 0, 0.086, 0.149, '#d3c7ad')
    cup.cyl(0, 0.148, 0, 0.09, 0.009, '#e7dece')
    cup.cyl(0, 0.153, 0, 0.074, 0.005, ink)
    for (let i = -1; i <= 1; i++)
      cup.rod(
        [-0.009 * i, 0.136, 0.007 * i],
        [-0.04 * i, 0.229 + 0.012 * i, 0.027 * i],
        0.011,
        i === 1 ? '#353a4b' : '#aa7856',
      )
    const form = g.at(0.423, 0.204, 0.181, 1.091)
    form.box(0, 0.006, 0, 0.183, 0.012, 0.194, paper)
    form.box(0, 0.016, 0.068, 0.049, 0.012, 0.079, '#375069')
  }
  if (g.model.setup === 'february') february(g)
  g.target(1.416, -1.201, 0.128, 0.201)
}
