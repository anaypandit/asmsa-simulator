import { half, seed } from './model.js'
import { paperPad, calculator, phone, pencilRoll } from './class-tools.js'
import { book, stacks } from './furniture.js'
import { pinboard } from './teach-details.js'
import { plate } from './math-study.js'

const steel = 'metal #c7cbc9',
  frame = 'metal #22222a',
  edge = 'rubber #191a23'
const maple = 'oak #ebcc94',
  back = 'glaze #171741'
const height = 0.751,
  soffit = 2.743

export function germain(g, H) {
  windowWall(g, H)
  ceiling(g, H)
  if (g.model.setup === 'paper') {
    canopy(g)
    g.at(3.945, 4.957, -2.142).seat(0, 'portrait')
  }
  seating(g)
  stacks(g.at(1.465, 0.843, half), 3.157, 0.972, 3)
  pinboard(g.at(1.303, 0.818, half), 2.932)
  stacks(g.at(1.467, 5.88, half), 2.671, 0.969, 2)
  g.target(5.678, -0.468, -0.809, 0.178)
}

// Both 2021 angles show the blunt end of a pier, a deep return,
// two different window banks and a print above a smaller hanging.
function windowWall(g, H) {
  const mat = g.room.wall
  const trim = 'metal #2b2b31'
  const c = g.at(8.794, 7.113, Math.PI)
  c.box(0, H / 2, -0.231, 0.76, H, 0.462, mat)
  c.block(0, -0.226, 0.76, 0.47, H, 0, 0, 'wall')
  c.box(0, 0.068, 0.009, 0.783, 0.136, 0.018, '#8e8977')
  for (const s of [-1, 1]) c.box(s * 0.386, 0.068, -0.217, 0.016, 0.136, 0.463, '#948e7a')
  const short = g.at(10.69475, 7.67, Math.PI)
  short.box(0, 1.914, 0.01, 2.915, 0.041, 0.201, trim)
  short.box(-0.11725, 1.901, 0.038, 0.062, 1.767, 0.154, trim)
  for (const [x, w, y] of [
    [11.469, 1.26, 1.945],
    [10.03, 1.531, 2.21],
  ]) {
    const shade = g.at(x, 7.53, Math.PI)
    shade.soft(0, 2.76, 0, w + 0.061, 0.073, 0.075, 'metal #575352')
    shade.box(0, (2.75 + y) / 2, 0, w, 2.75 - y, 0.012, 'fabric #565355')
    shade.box(0, y, 0, w + 0.008, 0.018, 0.019, trim)
  }
  for (const x of [3.665, 6.018, 8.365]) {
    // Narrow blind pulls and a little weight just below the sill.
    for (const s of [-1, 1]) g.cyl(x + 0.011 * s, 1.813, 7.496, 0.003, 1.902, '#b2a495')
    g.box(x, 2.765, 7.526, 0.055, 0.039, 0.074, '#bdb5a3')
    g.soft(x, 0.868, 7.496, 0.029, 0.067, 0.017, '#b9b2a3')
  }
  // Local axes of the images run to the viewer's right and up.
  picture(c, 0.01, 1.5525, 0.536, 0.405, trim, 0)
  picture(c, 0.021, 1.096, 0.235, 0.384, 'oak #b89369', 1)
  const side = g.at(12.454, 7.249, -half)
  picture(side, 0.018, 1.444, 0.212, 0.147, frame, 2)
  picture(side, 0.075, 1.881, 0.181, 0.265, '#a39c97', 3)
  picture(side, -0.171, 2.19, 0.281, 0.357, frame, 4)
  picture(side, -0.381, 1.475, 0.23, 0.315, '#546b73', 0)
  for (const x of [2.98, 6.275, 9.59, 11.853]) {
    g.box(x, 0.381, 7.557, 0.079, 0.117, 0.024, '#ddd7c3')
    for (const dy of [-0.024, 0.024]) {
      g.cylinder(x, 0.381 + dy, 7.545, 0.039, 0.008, 0.039, '#c8c2ad', 0, half)
      for (const s of [-1, 1]) g.box(x + s * 0.008, 0.381 + dy, 7.538, 0.005, 0.013, 0.009, frame)
    }
  }
}

function picture(q, x, y, w, h, mat, i) {
  const outer = Math.min(0.034, w * 0.085)
  const f = q.at(x, 0, 0, y)
  f.box(0, 0, 0.011, w - 0.004, h - 0.004, 0.022, '#847972')
  f.box(0, 0, 0.024, w - 0.012, h - 0.012, 0.004, i === 2 ? '#292938' : '#f5f3ec')
  for (const s of [-1, 1]) {
    f.box(((w - outer) * s) / 2, 0, 0.016, outer, h, 0.032, mat)
    f.box(0, ((h - outer) * s) / 2, 0.016, w - 2 * outer, outer, 0.032, mat)
  }
  f.panel(0, 0, 0.027, w * (i === 0 ? 0.33 : 0.59), h * 0.56, 'math-plate-' + i, plate(i))
}

function ceiling(g, H) {
  const y = soffit
  g.poly(
    [
      [1.196, y, -1.245],
      [12.479, y, -1.245],
      [12.479, y, 7.31],
      [1.196, y, 7.31],
    ],
    'tile #eeeae1',
    g.room.ceilingOrigin,
  )
  g.block(6.838, 3.031, 11.283, 8.556, H, 0, y, 'soffit')
  g.box(6.838, (y + H) / 2, 7.308, 11.296, H - y, 0.034, 'plaster #dbd5c8')
  g.box(6.838, y + 0.007, 7.304, 11.296, 0.027, 0.045, steel)
  for (const i of [2.5, 7.5, 12.5, 16.5]) {
    for (const j of [2, 7, 12]) {
      const p = g.at(1.278 + i * 0.6096, -1.164 + j * 0.6096, half)
      p.box(0, y - 0.006, 0, 1.218, 0.022, 0.597, steel)
      p.box(0, y - 0.021, 0, 1.167, 0.019, 0.549, 'glow #fffcf5')
      for (const s of [-1, 1]) p.box(0, y - 0.035, 0.142 * s, 1.16, 0.009, 0.014, '#e7e2d5')
      p.light(0, y - 0.04, 0, 3.16, 1.19, '#fff6ee', i === 7.5)
    }
  }
  for (const i of [4.5, 14.5])
    for (const j of [4.5, 9.5]) {
      const v = g.at(1.278 + i * 0.6096, -1.164 + j * 0.6096)
      v.box(0, y - 0.006, 0, 0.608, 0.015, 0.608, steel)
      v.box(0, y - 0.015, 0, 0.554, 0.012, 0.549, frame)
      for (let k = -9; k <= 9; k++)
        v.box(k * 0.028, y - 0.022, 0, 0.011, 0.018, 0.54, 'metal #a7a6a4', 0, 0, 0.23)
    }
}

// The photo gives colors and the lower edge of the display. Interpret
// the pointed shapes as folded birds. Group them by rail so every thread
// terminates on a support. Keep the low folds clear of the central aisle.
function canopy(g) {
  const random = seed('folds-2021')
  for (let row = 0; row < 7; row++) {
    const z = 5.563 + row * 0.246
    const start = 4.102 + (row % 2) * 0.101
    const length = 7.216
    const rail = g.at(start, z)
    rail.box(length / 2, soffit - 0.086, 0, length + 0.038, 0.012, 0.014, 'metal #c9c5bc')
    for (const i of [0.22, 2.11, 3.988, 5.798, 7.03]) rail.cyl(i, soffit - 0.043, 0, 0.006, 0.091, steel)
    for (let i = 0; i <= 35; i++) {
      const x = (length * i) / 35 + (random() - 0.5) * 0.032
      const t = (start + x - 4.1) / 7.2
      const roll = 0.066 * Math.sin(i * 1.477 + row * 0.591)
      const y =
        1.858 +
        0.075 * random() +
        Math.max(0, 0.052 * (6 - row)) +
        Math.max(0, t - 0.646) * 0.724 +
        0.022 * Math.cos(10.43 * t + row * 0.317)
      const s = 0.174 + random() * 0.033
      const warm = t + 0.19 * (random() - 0.5) > 0.493
      const color = warm
        ? ['#ffdc22', '#ebbc13', '#ffe95a', '#efbc00']
        : ['#6fbbd8', '#203577', '#a9dff0', '#22245f', '#a9d4e0']
      rail.cyl(x, (soffit - 0.086 + y) / 2, 0, 0.0013, soffit - 0.086 - y, '#bcb8ae')
      rail.foldedBird(
        x,
        y,
        0,
        s,
        s * 0.655,
        s * 0.738,
        color[Math.floor(random() * color.length)],
        random() * 6.28,
        roll,
        -0.16 * random(),
      )
    }
  }
}

function desk(f, color, width = 0.824) {
  const t = height
  f.fieldDesk(0, t - 0.014, 0, width, 0.022, 0.567, edge)
  f.fieldDesk(0, t - 0.002, 0, width - 0.009, 0.004, 0.561, color)
  const halfRail = width * 0.332
  for (const s of [-1, 1]) {
    const x = s * halfRail
    f.rod([x, t - 0.044, -0.207], [x, t - 0.044, 0.143], 0.033, frame)
    for (const j of [-1, 1]) {
      const a = [x, 0.711, j * 0.143 - 0.027]
      const b = [x + s * 0.029, 0.336, j * 0.181 - 0.023]
      const c = [x + s * 0.051, 0.021, j * 0.208 - 0.019]
      f.rod(a, b, 0.027, frame)
      f.rod(b, c, 0.022, steel)
      f.cyl(c[0], 0.017, c[2], 0.035, 0.034, edge)
      f.rod([x, 0.706, -j * 0.121 - 0.023], [x + s * 0.018, 0.47, j * 0.167 - 0.023], 0.007, frame)
    }
    f.rod([-halfRail, t - 0.043, s * 0.096], [halfRail, t - 0.043, s * 0.096], 0.024, frame)
  }
  // Fit the collider to the flat part and the narrower curved nose.
  f.block(0, -0.067, width, 0.425, t)
  f.block(0, 0.204, width * 0.719, 0.164, t)
  f.shade(0, -0.008, width * 1.222, 0.817, 0.249)
}

function classroomSeat(f, pulled = 0.484, r = 0) {
  const q = f.at(0, -pulled, r)
  q.schoolBack(0, 0.645, -0.199, 0.437, 0.36, 0.106, back)
  q.rounded(0, 0.432, 0.009, 0.438, 0.055, 0.397, back, 0, -0.031)
  // Ribs follow the curve of the shell. Stop below the handhold.
  for (let k = -7; k <= 7; k++) {
    const x = k * 0.022
    const z = -0.2 + 1.047 * x * x
    q.rod([x, 0.491, z - 0.002], [x, 0.706, z - 0.027], 0.009, 'glaze #191941')
  }
  for (const s of [-1, 1]) {
    const x = 0.166 * s
    q.rod([x, 0.398, 0.167], [x, 0.398, -0.142], 0.026, steel)
    q.rod([x, 0.398, -0.142], [x, 0.653, -0.184], 0.025, steel)
    for (const j of [-1, 1]) {
      const z = j * 0.218
      q.rod([x, 0.399, j * 0.136], [0.209 * s, 0.015, z], 0.022, steel)
      q.cyl(0.209 * s, 0.012, z, 0.033, 0.024, edge)
    }
  }
  q.rod([-0.172, 0.393, 0.053], [0.172, 0.393, 0.053], 0.024, steel)
  q.block(0, -0.012, 0.45, 0.467, 0.827)
  q.shade(0, 0, 0.65, 0.62, 0.35)
  const seat = q.seat(0.459, 'dark')
  seat.worksheet = true
  seat.forward = 0.392
}

function travelCup(q) {
  const m = 'glaze #f2bcd7'
  q.cyl(0, 0.041, 0, 0.067, 0.082, m)
  q.cyl(0, 0.114, 0, 0.078, 0.097, m)
  q.cyl(0, 0.085, 0, 0.076, 0.019, '#e6afc6')
  q.cyl(0, 0.169, 0, 0.083, 0.021, '#df97bb')
  q.cyl(0, 0.183, 0, 0.085, 0.012, m)
  q.cyl(0.011, 0.215, 0, 0.008, 0.07, '#f9dee7')
}

function bag(q, color) {
  const cloth = 'fabric ' + color
  q.rounded(0, 0.147, 0, 0.312, 0.294, 0.192, cloth)
  q.rounded(0, 0.25, -0.014, 0.285, 0.209, 0.152, cloth)
  q.rounded(0, 0.096, 0.109, 0.271, 0.174, 0.087, cloth)
  q.box(0, 0.149, 0.149, 0.218, 0.011, 0.014, '#292733')
  q.rod([-0.069, 0.331, -0.017], [-0.046, 0.396, -0.02], 0.018, edge)
  q.rod([0.069, 0.331, -0.017], [0.046, 0.396, -0.02], 0.018, edge)
  q.rod([-0.046, 0.396, -0.02], [0.046, 0.396, -0.02], 0.018, edge)
  for (const s of [-1, 1]) {
    q.rod([s * 0.096, 0.041, -0.071], [s * 0.118, 0.137, -0.16], 0.034, cloth)
    q.rod([s * 0.118, 0.137, -0.16], [s * 0.094, 0.318, -0.061], 0.034, cloth)
  }
  q.cylinder(-0.041, 0.084, 0.148, 0.061, 0.012, 0.061, '#d5d4dc', 0, half)
  q.block(0, 0, 0.319, 0.326, 0.389)
  q.shade(0, 0, 0.437, 0.407, 0.42)
}

function seating(g) {
  const chairs = [
    [9.149, 6.747, -0.171],
    [7.847, 7.124, -0.04],
    [6.561, 7.158, 0.005],
    [5.316, 7.15, -0.022],
    [8.894, 5.577, -0.034],
    [7.3, 5.778, 0.062],
    [5.999, 5.852, 0.008],
    [4.89, 5.84, -0.034],
    [8.905, 4.199, 0.016],
    [7.431, 4.262, -0.041],
    [6.021, 4.289, -0.024],
    [4.714, 4.349, 0.046],
    [8.89, 1.747, -0.036],
    [7.496, 1.804, 0.031],
    [6.079, 1.79, 0.011],
    [4.689, 1.736, 0.059],
    [8.738, 0.38, -0.059],
    [7.336, 0.316, -0.041],
    [5.918, 0.272, -0.012],
    [4.463, 0.311, 0.037],
  ]
  for (const [i, [x, z, r]] of chairs.entries()) {
    const f = g.at(x, z, half + r)
    desk(f, [5, 9, 14, 18].includes(i) ? '#c8c6be' : maple, i < 8 ? 0.704 : 0.763)
    classroomSeat(f, i === 7 ? 0.353 : 0.474 + (i % 4) * 0.01, i % 2 ? -0.039 : 0.047)
    const a = f.at(0, 0, 0, height)
    if ([0, 1, 2, 3, 4, 5, 6, 9, 12, 15, 17].includes(i)) paperPad(a.at(0.059, -0.028, r * 2), i >= 9)
    if (i === 3) travelCup(a.at(-0.2, 0.03))
    if ([1, 4, 6, 15].includes(i)) calculator(a.at(-0.245, 0.011, r))
    if (i === 5 || i === 17) pencilRoll(a.at(-0.228, 0.054))
    if (i === 12 || i === 14) phone(a.at(0.239, 0.026, 0.108))
    if (i === 10 || i === 13) book(a.at(-0.087, -0.04, 0.128), 0.207, '#464f7f')
  }
  desk(g.at(3.602, 5.74, half - 2.136), '#b4b5ca', 0.763)
  bag(g.at(6.756, 5.327, -2.996), '#181a38')
  bag(g.at(5.476, 5.402, -2.983), '#27242a')
  bag(g.at(8.917, 1.06, -0.198), '#994a37')
}
