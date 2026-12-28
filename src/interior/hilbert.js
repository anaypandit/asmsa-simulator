import { half, sequence } from './model.js'
import { print, triangles, dryErase, digitalTime } from './math-study.js'
import { laptop, calculator, paperPad, pencilRoll, bottle, phone } from './class-tools.js'
import { book, stacks } from './furniture.js'

const graphite = 'metal #28272c'
const silver = 'metal #b2b2ab'
const top = 2.438
const cell = top / 4
const rubber = 'rubber #272631'

// Work in a frame attached to the left return of the teaching wall.
// The 2024 diagram records the main shaft offset. The fitted front
// lining in the entrance recess and the pier depth are estimates.
function lining(q) {
  const mat = q.room.wall
  const base = '#ad9e82'
  q.box(3.319, top / 2, 0.003, 6.638, top, 0.008, mat)
  q.box(0.727, top / 2, -0.476, 1.454, top, 0.952, mat)
  q.block(0.727, -0.476, 1.454, 0.952, top, 0, 0, 'wall')
  q.box(-0.006, 0.068, -0.469, 0.014, 0.136, 0.959, base)
  q.box(3.32, 0.069, 0.017, 6.645, 0.138, 0.027, base)
  q.box(3.32, 0.009, 0.033, 6.646, 0.018, 0.01, '#e4d1b1')
  q.box(6.543, top / 2, 2.637, 0.209, top, 0.316, mat)
  q.block(6.543, 2.637, 0.209, 0.316, top, 0, 0, 'wall')
  q.box(6.434, 0.07, 2.637, 0.019, 0.14, 0.338, base)
  q.box(6.626, 0.069, 2.277, 0.026, 0.138, 4.544, base)
  // Three bevel-edged standing mats end just before the colored tile.
  for (let i = 0; i < 3; i++) {
    const x = i * 1.553 + 1.181
    q.soft(x, 0.004, 0.47, 1.549, 0.008, 0.899, '#514d4c')
    q.soft(x, 0.008, 0.467, 1.536, 0.007, 0.889, rubber)
  }
}

// A two-foot suspended grid stops short of the ribbon window. Leave
// a narrow high pocket so the window heads are still visible outside.
function drop(q, H) {
  function panel(x, z, u, v) {
    q.poly(
      [
        [x, top, z],
        [u, top, z],
        [u, top, v],
        [x, top, v],
      ],
      'tile #ede9e1',
      q.room.ceilingOrigin,
    )
    q.block((x + u) / 2, (z + v) / 2, u - x, v - z, H, 0, top, 'soffit')
  }
  panel(-1.656, -1.018, 1.386, 0)
  panel(-1.656, 0, 4.241, 8.794)
  panel(4.241, 0, 6.714, 4.596)
  q.box(-1.64, (top + H) / 2, 3.888, 0.032, H - top, 9.812, 'plaster #d8d1bc')
  q.box(-1.657, top + 0.009, 3.888, 0.026, 0.027, 9.812, silver)
  for (const [i, n] of [
    [0.5, 3],
    [3.5, 3],
    [7.5, 2],
  ]) {
    for (let j = 0; j < n; j++) {
      const g = q.at(0.386 + i * cell, 0.384 + (4 * j + 1) * cell, half)
      g.box(0, top - 0.008, 0, 1.219, 0.016, cell, silver)
      g.box(0, top - 0.018, 0, 1.179, 0.009, 0.569, 'glow #fffced')
      g.light(0, top - 0.037, 0, 2.858, 1.288, '#fffaf3', j === 0)
    }
  }
  for (const [i, j] of [
    [8, 2],
    [9, 5],
    [4, 10],
    [0, 7],
  ]) {
    const g = q.at(0.386 + (i + 0.5) * cell, 0.384 + (j + 0.5) * cell)
    g.box(0, top - 0.006, 0, 0.596, 0.012, 0.596, 'metal #9e998c')
    g.box(0, top - 0.013, 0, 0.54, 0.01, 0.54, '#383736')
    if (j === 2 || j === 10) {
      // Support the nested deflectors on two rails behind their lower lips.
      for (const s of [-1, 1]) g.box(s * 0.053, top - 0.029, 0, 0.012, 0.032, 0.527, graphite)
      for (const edge of [0.484, 0.392, 0.309, 0.217])
        for (const s of [-1, 1]) {
          const y = top - 0.056 + edge * 0.075
          g.box((s * edge) / 2, y, 0, 0.025, 0.018, edge, silver)
          g.box(0, y, (s * edge) / 2, edge + 0.021, 0.018, 0.025, silver)
        }
      g.box(0, top - 0.051, 0, 0.157, 0.031, 0.157, silver)
    } else sequence(-0.239, 0.239, 17, (x) => g.box(x, top - 0.022, 0, 0.011, 0.019, 0.538, '#797974'))
  }
}

// Register two visible patches on a 1 ft grid. The ones behind the
// camera repeat the colors, with wider aisles left plain.
function tiles(q) {
  const unit = cell / 2
  for (const [i, j, n] of [
    [8, 3, 1],
    [-2, 7, 2],
    [19, 13, 2],
    [5, 18, 2],
    [-4, 23, 1],
    [10, 25, 1],
    [14, 7, 1],
  ]) {
    for (let a = 0; a < 2; a++)
      for (let b = 0; b < n; b++) {
        const x = -0.005 + (i + a) * unit,
          z = 0.018 + (j + b) * unit,
          u = x + unit - 0.001,
          v = z + unit - 0.001
        q.poly(
          [
            [x, 0.002, z],
            [x, 0.002, v],
            [u, 0.002, v],
            [u, 0.002, z],
          ],
          (a + b + n) % 2 ? 'vct #bb763d' : 'vct #637d99',
          q.room.floorOrigin,
        )
      }
  }
}

function whiteboard(f, x, y, w, h, right) {
  const g = f.at(x + w / 2, 0, 0, y)
  const purple = '#342064'
  g.box(0, h / 2, 0.028, w, h, 0.04, 'metal #c4bebc')
  g.panel(0, h / 2, 0.049, w - 0.036, h - 0.037, 'trig-notes-' + Number(right), dryErase(right))
  g.box(0, 0.006, 0.083, w, 0.014, 0.09, silver)
  g.box(0, 0.011, 0.125, w, 0.016, 0.009, silver)
  g.soft(w / 2 - 0.058, h - 0.127, 0.068, 0.079, 0.137, 0.033, purple, 0, 0, 0.11)
  g.ball(w / 2 - 0.058, h - 0.127, 0.092, 0.054, 0.098, 0.026, '#472d75')
  const colors = right
    ? ['#1b407c', '#281b57', '#17171a']
    : ['#dc4271', '#b42528', '#35a644', '#242b24', '#373497', '#343232']
  for (const [i, c] of colors.entries()) {
    const u = 0.066 + i * 0.13 - (right ? 0.877 : 0)
    g.rod([u, 0.024, 0.089], [u + 0.126, 0.024, 0.089], 0.021, '#fcfaf1')
    g.rod([u, 0.024, 0.089], [u + 0.044, 0.024, 0.089], 0.022, c)
  }
  if (!right) {
    g.soft(-0.02, 0.035, 0.089, 0.138, 0.044, 0.064, '#1b1f4a')
    g.ball(-0.02, 0.056, 0.089, 0.135, 0.038, 0.061, purple)
    g.soft(-0.693, 0.102, 0.083, 0.208, 0.178, 0.058, graphite, 0, -0.094)
    g.box(-0.693, 0.091, 0.116, 0.169, 0.118, 0.014, '#888280')
    g.panel(-0.693, 0.096, 0.124, 0.155, 0.091, 'math-clock', digitalTime)
    g.box(-0.78, h - 0.059, 0.053, 0.087, 0.058, 0.007, '#2e3f57')
    g.box(-0.78, h - 0.059, 0.058, 0.076, 0.048, 0.005, '#eeeeee')
  } else {
    g.box(w / 2 - 0.105, 0.146, 0.071, 0.196, 0.263, 0.029, '#a5441f')
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 5; j++)
        g.box(
          w / 2 - 0.173 + i * 0.045,
          0.049 + j * 0.047,
          0.088,
          0.037,
          0.039,
          0.007,
          ['#edc535', '#3047a6', '#adb148'][(i + 2 * j) % 3],
        )
  }
}

function cable(f, pts, mat = graphite) {
  for (let i = 1; i < pts.length; i++) f.rod(pts[i - 1], pts[i], 0.006, mat)
}

function teachingWall(q) {
  whiteboard(q, 0.788, 0.819, 1.785, 1.174, false)
  whiteboard(q, 4.402, 0.826, 1.788, 1.179, true)
  print(q, 0.545, 1.461, 0.233, 0.916, 4)
  print(q, 6.423, 1.715, 0.343, 0.594, 0)
  q.box(0.204, 1.309, 0.014, 0.123, 0.122, 0.021, '#e2d29b')
  for (const s of [-1, 1]) q.box(0.204 + s * 0.031, 1.311, 0.029, 0.014, 0.035, 0.019, '#bba66c', 0, -0.32)
  for (const x of [1.59, 3.87, 5.989]) {
    q.box(x, 0.472, 0.013, 0.072, 0.114, 0.017, '#efe2bf')
    for (const y of [0.451, 0.493])
      for (const s of [-1, 1]) q.box(x + s * 0.009, y, 0.023, 0.004, 0.011, 0.005, '#6b6451')
  }
  const g = q.at(3.476, 0, 0, 1.368)
  g.box(0, 0.543, 0.009, 1.319, 0.114, 0.008, '#e8dfe3')
  for (const y of [-0.137, -0.092]) g.box(0, y, 0.039, 1.825, 0.02, 0.036, graphite)
  g.box(0, 0, 0.067, 0.691, 0.668, 0.074, graphite)
  g.box(0, 0, 0.108, 1.674, 1.041, 0.08, '#15151c')
  g.box(0, -0.504, 0.146, 1.645, 0.018, 0.015, graphite)
  g.panel(0, 0.009, 0.15, 1.599, 0.943, 'similar-triangles', triangles, 0, 0, true)
  g.box(-0.68, 0.542, 0.122, 0.089, 0.054, 0.052, graphite)
  g.rod([-0.68, 0.542, 0.144], [-0.68, 0.542, 0.168], 0.033, '#111416')
  g.ball(-0.68, 0.542, 0.168, 0.022, 0.022, 0.012, 'glass #647588')
  g.box(0.405, -0.495, 0.16, 0.116, 0.014, 0.011, '#acb3b7')
  cable(q, [
    [2.72, 0.86, 0.116],
    [2.74, 0.689, 0.15],
    [2.765, 0.662, 0.146],
    [2.858, 0.653, 0.139],
    [2.968, 0.673, 0.122],
    [3.003, 0.722, 0.093],
    [2.934, 0.865, 0.081],
  ])
  for (const [i, x] of [3.714, 3.834, 3.94].entries()) {
    cable(
      q,
      [
        [x, 0.863, 0.079],
        [x + 0.007, 0.698, 0.117],
        [x - 0.026, 0.352, 0.079],
        [x + 0.039, 0.123, 0.064],
        [x + 0.123, 0.058, 0.052],
        [x + 0.353, 0.056, 0.05],
      ],
      i === 2 ? '#e1dfd6' : graphite,
    )
  }
  q.box(4.171, 0.069, 0.068, 0.368, 0.031, 0.073, '#dedbd4')
  q.block(3.505, 0.067, 5.47, 0.18, 2.03, 0, 0.806)
  const side = q.at(6.642, 0, -half)
  print(side, 0.506, 1.912, 0.565, 0.618, 1)
  print(side, 1.2, 1.747, 0.592, 0.62, 2)
  print(side, 3.779, 1.678, 0.802, 0.509, 3)
}

export function hilbert(q, H) {
  lining(q)
  drop(q, H)
  tiles(q)
  teachingWall(q)
  station(q)
  desks(q)
  q.target(-1.24, 1.276, 1.32, 0.17)
}

function station(q) {
  const gray = 'metal #a3a3a1'
  const c = q.at(6.411, 2.083, -half)
  c.box(0, 0.804, 0, 0.753, 1.608, 0.436, gray)
  for (const s of [-1, 1]) {
    c.box(s * 0.185, 0.837, 0.224, 0.365, 1.503, 0.016, gray)
    c.rod([s * 0.053, 0.771, 0.259], [s * 0.053, 0.921, 0.259], 0.012, graphite)
    for (const y of [0.777, 0.917]) c.rod([s * 0.053, y, 0.237], [s * 0.053, y, 0.263], 0.013, graphite)
  }
  c.block(0, 0.013, 0.753, 0.472, 1.61)
  // Adjustable tray, side table and rolling chair.
  const f = q.at(5.701, 1.101, -1.222)
  counter(f, 1.239, 0.652, 0.742, true)
  for (const s of [-1, 1]) {
    const x = s * 0.367
    f.rod([x, 0.778, 0.236], [x, 0.778, -0.239], 0.038, graphite)
    f.rod([x, 0.778, -0.223], [x, 1.069, 0.174], 0.029, graphite)
    f.rod([x, 0.778, 0.234], [x, 1.069, -0.186], 0.029, graphite)
  }
  f.soft(0, 1.082, 0, 0.892, 0.031, 0.441, graphite)
  laptop(f.at(0.082, -0.011, Math.PI, 1.098), true)
  f.block(0, 0, 0.898, 0.468, 1.097, 0, 0.748)
  for (let i = 0; i < 4; i++)
    f.box(
      -0.45,
      0.754 + i * 0.023,
      0.149,
      0.222,
      0.021,
      0.292,
      ['#37497a', '#eee9e0', '#814435', '#2b3546'][i],
      0.043 * i,
    )
  f.box(0.189, 0.809, 0.249, 0.117, 0.131, 0.104, '#ece2cb')
  f.soft(0.181, 0.902, 0.244, 0.091, 0.084, 0.046, '#fef9f1', 0, -0.4, 0.14)
  const a = f.at(-0.112, -0.603)
  a.cyl(0, 0.274, 0, 0.055, 0.328, silver)
  for (let i = 0; i < 5; i++) {
    const b = a.at(0, 0, i * Math.PI * 0.4)
    b.beam([0, 0.133, 0], [0, 0.069, 0.256], 0.038, graphite)
    b.ball(0, 0.04, 0.259, 0.057, 0.078, 0.081, rubber)
  }
  a.soft(0, 0.45, 0, 0.482, 0.075, 0.462, 'fabric #343339')
  a.rod([0, 0.398, -0.178], [0, 0.826, -0.267], 0.042, graphite)
  a.soft(0, 0.745, -0.244, 0.497, 0.424, 0.071, graphite, 0, -0.115)
  a.soft(0, 0.754, -0.203, 0.464, 0.378, 0.035, 'fabric #545254', 0, -0.115)
  a.block(0, -0.036, 0.503, 0.551, 0.969)
  stacks(q.at(1.183, 8.492, Math.PI), 3.728, 1.231, 3)
  print(q.at(1.298, 8.72, Math.PI), 0, 1.795, 0.711, 0.78, 2)
  print(q.at(5.362, 4.524, Math.PI), 0, 1.769, 0.928, 0.633, 3)
}

function counter(f, w = 1.219, d = 0.609, h = 0.758, wood = false) {
  f.soft(0, h - 0.024, 0, w, 0.041, d, wood ? 'oak #b78442' : graphite)
  f.soft(0, h - 0.003, 0, w - 0.006, 0.006, d - 0.006, wood ? 'resin #433e36' : 'resin #b5b2af')
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.051)
    f.box(0, h - 0.068, s * (d / 2 - 0.047), w - 0.107, 0.065, 0.033, graphite)
    f.box(x, h - 0.07, 0, 0.03, 0.049, d - 0.091, graphite)
    for (const j of [-1, 1]) {
      const z = j * (d / 2 - 0.047)
      f.box(x, h / 2 - 0.013, z, 0.037, h - 0.054, 0.037, graphite)
      f.cyl(x, 0.011, z, 0.043, 0.022, rubber)
    }
  }
  f.shade(0, 0, w + 0.325, d + 0.33, 0.394)
  f.block(0, 0, w, d, h)
}

function chair(f, board, task) {
  const cloth = 'fabric #585664'
  f.soft(0, 0.393, 0, 0.468, 0.041, 0.433, graphite)
  f.soft(0, 0.421, 0.003, 0.462, 0.051, 0.417, cloth)
  for (const s of [-1, 1]) {
    const side = f.at(0.193 * s, 0)
    for (const j of [-1, 1]) {
      side.rod([0, 0.383, j * 0.133], [0.03 * s, 0.028, j * 0.245], 0.027, graphite)
      side.cyl(0.03 * s, 0.019, j * 0.245, 0.039, 0.038, '#494642')
    }
    side.rod([0, 0.373, -0.12], [0, 0.673, -0.238], 0.031, graphite)
    side.rod([0, 0.372, -0.12], [0, 0.372, 0.153], 0.026, graphite)
  }
  f.soft(0, 0.644, -0.242, 0.466, 0.373, 0.056, graphite, 0, -0.141)
  f.soft(0, 0.659, -0.205, 0.43, 0.295, 0.046, cloth, 0, -0.141)
  f.shade(0, 0, 0.712, 0.731, 0.362)
  f.block(0, -0.021, 0.465, 0.478, 0.838)
  const seat = f.seat(0.441, 'math', board)
  seat.forward = 0.372
  if (task) seat.lesson = task
  return seat
}

function desks(q) {
  const board = q.at(3.646, 0.467, -0.523)
  board.seat(0, 'instructor').floor = 0.011
  const tables = [
    [0.162, 3.561, -0.5634],
    [2.868, 3.343, -0.031],
    [5.486, 2.765, 0],
    [-0.087, 6.181, -0.041],
    [2.877, 6.139, 0],
  ]
  for (const [i, [x, z, a]] of tables.entries()) {
    const f = q.at(x, z, a)
    for (const s of [-1, 1]) counter(f.at(0, s * 0.307))
    supplies(f.at(0, 0, 0, 0.758), i)
    if (i !== 2)
      chair(
        f.at(-0.874, i === 0 ? -0.278 : -0.319, half - 0.032),
        i === 1 ? board : null,
        i === 0 ? 'work' : 'keys',
      )
    chair(
      f.at(i === 0 ? -0.288 : -0.307, i === 0 ? 0.996 : 0.878, Math.PI + 0.03),
      i % 2 || i === 0 ? null : board,
      i === 0 ? 'notebook' : 'keys',
    )
    chair(f.at(i === 0 ? 0.334 : 0.302, i === 0 ? 0.893 : 0.89, Math.PI - 0.071), board, 'attention')
    if (i !== 2) chair(f.at(0.879, -0.312, -half + 0.037), null, i === 0 ? 'calculate' : 'keys')
  }
}

function supplies(f, i) {
  if (i === 0) {
    bookbag(f.at(-0.782, 0.216, half + 0.207, -0.758))
    paperPad(f.at(-0.424, -0.236, half + 0.135))
    paperPad(f.at(-0.323, 0.409, -0.071))
    paperPad(f.at(0.386, 0.325, -0.423), true)
    paperPad(f.at(0.328, -0.463, -half - 0.053))
    calculator(f.at(-0.497, -0.526, half + 0.04))
    calculator(f.at(0.427, -0.285, -half - 0.094))
    pencilRoll(f.at(0.251, -0.118, -0.091))
    phone(f.at(0.157, 0.474, 0.054))
    book(f.at(-0.279, 0.101, -0.438, 0.002), 0.131, '#302e3c', 0.018, 0.142)
    f.rounded(-0.492, 0.016, 0.101, 0.065, 0.03, 0.046, '#fdfbf8')
    bottle(f.at(-0.312, -0.493), true)
  } else if (i === 1) {
    laptop(f.at(-0.349, -0.291, -half), true)
    bottle(f.at(-0.098, -0.51))
    laptop(f.at(-0.287, 0.334, 0.05), true)
    laptop(f.at(0.338, -0.27, half - 0.024), true)
    paperPad(f.at(0.31, 0.351, -0.08), true)
    calculator(f.at(0.384, -0.539, -half - 0.04))
    phone(f.at(0.231, 0.063, -half))
  } else if (i === 3) {
    laptop(f.at(0.197, 0.344), true)
    pencilRoll(f.at(-0.329, 0.171, 0.04))
    paperPad(f.at(-0.33, 0.414), true)
    book(f.at(0.417, -0.299, 0.137, 0.002), 0.221, '#415778')
  } else if (i === 4) {
    paperPad(f.at(-0.439, -0.147, half + 0.061))
    calculator(f.at(-0.452, -0.382, half + 0.02))
    book(f.at(0.277, 0.354, -0.091, 0.002), 0.243, '#864830')
  }
}

function bookbag(f) {
  const canvas = 'fabric #945439',
    trim = 'leather #673d2a'
  f.rounded(0, 0.143, 0, 0.302, 0.286, 0.219, canvas)
  for (const s of [-1, 1]) {
    const x = s * 0.107
    f.rod([x, 0.052, -0.077], [x, 0.171, -0.155], 0.03, trim)
    f.rod([x, 0.171, -0.155], [x, 0.285, -0.083], 0.031, trim)
    f.rounded(0, 0.292, s * 0.087, 0.277, 0.08, 0.053, canvas, 0, s * 0.28)
    f.rounded(s * 0.131, 0.263, 0, 0.031, 0.101, 0.185, trim)
  }
  f.soft(0, 0.287, 0, 0.256, 0.018, 0.164, rubber)
  for (const [i, c] of ['#50465f', '#6559a2', '#4c4e68'].entries()) {
    f.soft(0, 0.309, 0.035 * (i - 1), 0.229, 0.059, 0.029, c, 0, -0.125)
    f.box(0, 0.339, 0.035 * (i - 1), 0.217, 0.003, 0.019, '#bfb6ac')
  }
  f.rounded(0, 0.127, 0.111, 0.231, 0.139, 0.055, trim)
  f.box(0, 0.152, 0.139, 0.196, 0.007, 0.005, rubber)
  f.box(0.085, 0.139, 0.143, 0.006, 0.025, 0.005, silver, 0, 0, 0.367)
  f.block(0, 0, 0.312, 0.257, 0.347)
  f.shade(0, 0, 0.518, 0.487, 0.517)
}
