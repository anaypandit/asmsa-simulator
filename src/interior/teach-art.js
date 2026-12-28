import { contains, half, seed } from './model.js'
import { book, graphite, ink, paper, stacks, steel, table } from './furniture.js'
import {
  blackChair,
  cabinetBank,
  easel,
  foldingTable,
  folios,
  handTools,
  paintCart,
  paintTin,
  reflector,
  standingBoard,
  washStation,
  wireRack,
} from './teach-art-fixtures.js'
import { flecks, study } from './teach-art-studies.js'

// The connected third-floor spaces share one tile grid. Their exact
// accent colours and spacing are estimates from the school photographs.
function studioTiles(q) {
  const cell = 2.438 / 8,
    r = cell / 2 - 0.002
  const { x0, x1, z0, z1, points } = q.room
  const rnd = seed(q.room.id)
  for (let i = Math.ceil(x0 / cell); i < x1 / cell; i++) {
    if (i % 3) continue
    for (let j = Math.ceil(z0 / cell); j < z1 / cell; j++) {
      if ((i + j + 1) % 8) continue
      const x = cell * (i + 0.5),
        z = cell * (j + 0.5)
      if (![-0.165, 0.165].every((a) => [-0.165, 0.165].every((b) => contains(points, x + a, z + b))))
        continue
      const tone = ['#8b9da8', '#bd9486', '#94afa1'][Math.floor(rnd() * 3)]
      q.poly(
        [
          [x - r, 0.002, z - r],
          [x - r, 0.002, z + r],
          [x + r, 0.002, z + r],
          [x + r, 0.002, z - r],
        ],
        'vct ' + tone,
      )
    }
  }
}

// Continue the 2 × 4 ft fixtures over the open work area on the
// same ceiling grid as the drawing studio.
export function studioFinish(q) {
  studioTiles(q)
  const H = q.room.height,
    m = 2.438 / 4
  const drawing = q.room.id === 'a3-drawing',
    work = q.room.id === 'a3-studio'
  const xs = drawing || work ? [30, 34, 38] : [5, 9, 13, 17, 21, 25]
  const zs = work ? [-2.5, 1.5, 5.5, 9.5] : drawing ? [-18.5, -14.5, -10.5, -6.5] : [-0.5, 3.5, 7.5, 11.5]
  for (const u of xs)
    for (const v of zs) {
      const x = u * m,
        z = v * m
      if (
        ![-0.677, 0.677].every((a) => [-0.374, 0.374].every((b) => contains(q.room.points, x + a, z + b)))
      )
        continue
      const tray = q.at(x, z, 0, H)
      tray.box(0, -0.014, 0, 1.217, 0.027, 0.608, 'metal #bab8b1')
      tray.box(0, -0.027, 0, 1.179, 0.013, 0.566, 'glow #fffced')
      for (const s of [-1, 1]) tray.box(0, -0.036, 0.168 * s, 1.181, 0.006, 0.008, '#f2ecdd')
      tray.light(0, -0.068, 0, 2.885, 0.984, '#fff2da')
    }
  if (work) return
  for (const u of drawing ? [30.5, 38.5] : [5.5, 13.5, 21.5]) {
    const g = q.at(u * m, (drawing ? -12.5 : 5.5) * m, 0, H)
    g.box(0, -0.01, 0, 0.604, 0.019, 0.604, '#aca99d')
    for (let j = 0; j < 5; j++) {
      const w = 0.534 - 0.083 * j
      g.box(0, -0.018 - 0.006 * j, 0, w, 0.008, w, j % 2 ? '#aba899' : '#ddd9cb')
    }
  }
}

// A strip of pinned portfolio work is less formal than a framed
// exhibition. Clip sizes vary with the exercise, as on the easels.
function pinup(f, ids, sketch = false) {
  const pitch = sketch ? 0.588 : 0.763,
    w = pitch * ids.length + 0.202,
    h = 0.873
  f.box(0, 0, 0, w + 0.049, h + 0.049, 0.033, 'metal #817562')
  f.box(0, 0, 0.014, w, h, 0.022, 'fabric #927252')
  for (const [i, id] of ids.entries()) {
    const sheet = f.at((i - (ids.length - 1) * 0.5) * pitch, 0.029, 0, i % 2 ? -0.046 : 0.038)
    const a = sketch ? 0.464 : 0.635,
      b = a * (sketch ? 760 / 640 : 0.75)
    sheet.box(0, 0, 0, a + 0.046, b + 0.054, 0.006, paper)
    sheet.panel(0, 0, 0.004, a, b, (sketch ? 'drawing-' : 'painting-') + id, study(id, sketch))
    for (const s of [-1, 1])
      sheet.cylinder(s * (a / 2 - 0.015), b / 2 + 0.017, 0.008, 0.013, 0.012, 0.013, ink, 0, half)
  }
  f.block(0, 0, w + 0.049, 0.046, h / 2, 0, -h / 2)
}

// A clamped double arm task lamp is a movable stand-in. The layout
// keeps its elbow and counterweight over the worktop, clear of the aisle.
function taskLamp(q) {
  const dark = 'metal #424448'
  q.box(0, -0.026, -0.023, 0.087, 0.066, 0.029, dark)
  q.box(0, -0.051, 0.015, 0.075, 0.017, 0.092, dark)
  q.cyl(0, 0.009, 0.01, 0.097, 0.018, dark)
  q.cyl(0, 0.082, 0.013, 0.029, 0.145, steel)
  const pivot = [0, 0.139, 0.013],
    elbow = [-0.13, 0.457, 0.059],
    end = [0.274, 0.61, 0.22]
  for (const s of [-1, 1]) {
    const off = (p) => [p[0] + 0.021 * s, p[1], p[2]]
    q.beam(off(pivot), off(elbow), 0.016, dark)
    q.beam(off(elbow), off(end), 0.015, dark)
  }
  for (const p of [pivot, elbow, end]) q.cylinder(...p, 0.045, 0.073, 0.045, steel, 0, 0, half)
  q.rod([-0.094, 0.468, 0.076], [0.08, 0.443, 0.047], 0.013, steel)
  q.rod([0.08, 0.443, 0.047], [0.166, 0.572, 0.161], 0.007, graphite)
  q.shadeCone(0.317, 0.545, 0.241, 0.186, 0.153, 0.186, dark, 0, -0.27, 0.549)
  q.cylinder(0.359, 0.479, 0.26, 0.17, 0.009, 0.17, 'glow #fff9df', 0, -0.27, 0.549)
  q.block(0.119, 0.143, 0.678, 0.384, 0.64)
  q.light(0.448, 0.339, 0.295, 0.864, 0.699, '#ffe3a9')
}

function designDesk(q, id, { brushes, palette }) {
  table(q, 1.961, 0.934, 0.765, 'oak #c8ae88')
  blackChair(q.at(0.061, 0.807, Math.PI - 0.064))
  const top = q.at(0, 0, 0, 0.766)
  top.panel(0, 0.001, 0, 1.9, 0.905, 'worktop-stains', flecks, 0, -half)
  const studyBoard = top.at(-0.022, 0.019, id % 2 ? 0.049 : -0.055)
  studyBoard.box(0, 0.008, 0, 0.88, 0.014, 0.639, '#a8855b')
  studyBoard.box(0, 0.015, 0, 0.8, 0.006, 0.614, paper)
  studyBoard.panel(0, 0.019, 0, 0.752, 0.564, 'painting-' + id, study(id), 0, -half)
  palette(top.at(-0.687, 0.054, -0.073))
  brushes(top.at(0.652, -0.231))
  for (let k = 0; k < 3; k++) paintTin(top.at(0.523 + k * 0.139, -0.053), k + id)
  const pad = top.at(0.624, 0.234, -0.156)
  pad.box(0, 0.016, 0, 0.248, 0.029, 0.235, '#d5b995')
  pad.box(0, 0.032, 0, 0.239, 0.005, 0.226, paper)
  pad.rod([-0.083, 0.041, -0.042], [0.085, 0.041, -0.022], 0.009, '#d29246')
  if (id === 6) taskLamp(top.at(-0.657, -0.457))
  else handTools(top.at(-0.81, -0.286))
}

function washBay(q, { brushes }) {
  q.box(5.271, 1.686, -1.221, 8.096, 3.101, 0.012, 'plaster #c9bf81')
  q.box(12.94, 1.686, -1.221, 3.497, 3.101, 0.012, 'plaster #c3b378')
  q.box(1.225, 1.686, 3.179, 0.014, 3.101, 8.817, 'plaster #c9bf81')
  washStation(q.at(13.145, -0.811), brushes)
  wireRack(q.at(11.779, -0.85))
  q.panel(13.347, 1.704, -1.211, 0.493, 0.426, 'painting-2', study(2))
  const waste = q.at(14.261, -0.763)
  waste.box(0, 0.312, 0, 0.479, 0.621, 0.472, 'oak #9d7c53')
  waste.box(0, 0.622, 0, 0.493, 0.008, 0.484, ink)
  waste.soft(0, 0.316, 0.237, 0.351, 0.417, 0.017, '#ddd4bd')
  const table = foldingTable(q.at(7.991, -0.821), 1.847)
  for (let i = 0; i < 6; i++) paintTin(table.at(-0.721 + i * 0.146, -0.136), i)
  brushes(table.at(-0.224, 0.062))
  table.soft(0.537, 0.067, 0, 0.526, 0.126, 0.399, '#9daca6')
  table.box(0.537, 0.139, 0, 0.54, 0.018, 0.403, '#bcc9c0')
  table.box(0.537, 0.084, 0.203, 0.16, 0.042, 0.003, paper)
}

function windowCounter(q, { brushes, palette, pot }) {
  const top = cabinetBank(q.at(5.394, 7.198, Math.PI), 3.912)
  handTools(top.at(-0.234, 0.058))
  brushes(top.at(-0.549, 0.074))
  const bin = top.at(-1.43, 0)
  bin.soft(0, 0.074, 0, 0.513, 0.148, 0.318, '#a74636')
  for (let i = 0; i < 5; i++)
    bin.box(-0.142 + 0.071 * i, 0.177, 0, 0.034, 0.182, 0.238, i % 2 ? paper : '#ac8b5c', 0, 0, -0.12)
  for (let i = 0; i < 3; i++) paintTin(top.at(0.179 * i + 0.069, -0.029), i)
  palette(top.at(0.734, 0.039, -0.18))
  pot(top.at(1.337, -0.052), 0.232, 2, 'glaze #95542f')
  top.block(1.341, -0.04, 0.236, 0.231, 0.329)
  book(top.at(1.693, 0.061, 0.128), 0.193, '#2c5167')
  pinup(q.at(5.432, 7.551, Math.PI, 1.884), [7, 8, 9, 10, 11])
}

function paintingStudio(q, tools) {
  const { pot, printRack, brushes, palette } = tools
  washBay(q, tools)
  windowCounter(q, tools)
  folios(q.at(1.657, 2.29, half))
  pinup(q.at(1.238, 4.527, half, 1.877), [8, 10, 7, 11])
  // A split treatment of the same connected space. Seen toward the
  // studio door, the standing easel is nearly edge-on and the wash
  // counter is to the right, as in DSC1_0675.
  const rows = [
    [3.508, 0.982, 1.72],
    [8.391, 1.491, 1.981],
    [3.481, 4.947, 1.871],
    [8.173, 4.916, 1.489],
    [11.758, 2.319, 1.949],
    [13.195, 4.944, 2.423],
  ]
  for (const [id, [x, z, a]] of rows.entries()) {
    const at = q.at(x, z, a)
    const tall = id !== 0 && id !== 2
    const board = easel(at, id, false, tall)
    if (tall) {
      const artist = at.at(-0.087, 0.775, Math.PI)
      artist.seat(0, 'easel').board = board
    } else blackChair(at.at(-0.071, 0.883, Math.PI + 0.037 * (1 - id)), null, board)
    if (id !== 0) paintCart(at.at(0.634, 0.638, 0.123 * ((id % 3) - 1)), id, brushes)
  }
  // The 2024 diagram places low bookshelves between the joined
  // studios. Leave the open end clear all the way to the reading room.
  stacks(q.at(16.403, 2.106, -half), 3.513, 1.483, 4)
  for (const [i, z] of [1.276, 2.113, 2.852].entries()) {
    pot(q.at(16.401, z, 0.318 * z, 1.505), 0.251, i, ['#4b6979', '#b47757', '#b7a2bc'][i])
  }
  printRack(q.at(3.649, -0.799))
  folios(q.at(5.372, -0.818))
  pinup(q.at(4.425, -1.21, 0, 2.176), [10, 9, 8, 7])
  designDesk(q.at(5.995, 1.486, -0.019), 6, tools)
  designDesk(q.at(5.981, 4.37, 0.029), 7, tools)
  const desk = foldingTable(q.at(1.65, 5.757, half), 1.786)
  palette(desk.at(0.577, -0.04))
  brushes(desk.at(-0.564, -0.122))
  desk.box(-0.052, 0.042, -0.024, 0.634, 0.079, 0.522, '#c8b498')
  desk.box(-0.04, 0.086, -0.024, 0.612, 0.011, 0.497, paper)
  const drawers = cabinetBank(q.at(12.809, 7.196, Math.PI), 4.127)
  for (let j = 0; j < 7; j++)
    book(
      drawers.at(-1.625 + 0.321 * j, -0.052, 0.071 * (j - 2)),
      0.174 + j * 0.011,
      j % 2 ? '#687987' : '#b57e49',
    )
  brushes(drawers.at(1.705, -0.048))
  handTools(drawers.at(1.464, -0.058))
  pinup(q.at(12.807, 7.551, Math.PI, 1.831), [5, 2, 4, 0, 3])
  q.target(10.301, 5.853, -2.047, 0.232)
}

// Still life in a pool of warm light. The dark folding table and lamp
// are informed by ASMSA photos. The cloth and subjects are illustrative.
function modelStand(q, pot) {
  const stage = foldingTable(q, 1.871)
  stage.box(0, 0.009, 0, 1.641, 0.018, 0.704, 'fabric #8d7867')
  const fold = (j, v) => {
    const t = j / 42,
      wave = Math.sin(t * 32.2 + 0.322 * v) + 0.355 * Math.sin(t * 73 - v)
    return [
      1.641 * (t - 0.5),
      0.018 - v * (0.414 + 0.043 * Math.sin(8.4 * t) + 0.012 * wave),
      0.352 + 0.024 * v + 0.031 * v * wave,
    ]
  }
  for (let j = 0; j < 42; j++)
    for (let v = 0; v < 1; v += 0.5)
      stage.poly([fold(j, v), fold(j + 1, v), fold(j + 1, v + 0.5), fold(j, v + 0.5)], 'fabric #897766')
  const top = stage.at(0, 0, 0, 0.018)
  pot(top.at(-0.246, -0.039), 0.307, 2, 'glaze #416166')
  const box = top.at(0.183, -0.084, 0.186)
  box.box(0, 0.155, 0, 0.311, 0.31, 0.309, 'plaster #e0d9c9')
  for (const [x, z, r] of [
    [0.176, 0.221, 0.078],
    [0.556, 0.124, 0.088],
    [0.366, 0.193, 0.093],
  ]) {
    top.ball(x, r, z, r * 2, r * 2, r * 1.96, '#c5783d')
    top.rod([x, 2 * r - 0.002, z], [x + 0.007, 2 * r + 0.016, z], 0.008, '#6a5140')
    if (x > 0.2) top.pebble(x - 0.016, 2 * r + 0.012, z, 0.056, 0.011, 0.021, '#58724c', x * 7, 0, 0.18)
  }
  stage.block(0, 0, 1.619, 0.68, 0.471)
}

function drawingStudio(q, { pot, brushes, printRack }) {
  q.box(20.393, 1.682, -12.112, 4.691, 3.107, 0.011, 'plaster #d6b466')
  const subject = q.at(20.693, -10.548)
  modelStand(subject, pot)
  const x = 22.762,
    z = -9.934,
    dx = subject.x - x,
    dz = subject.z - z
  reflector(q.at(x, z, Math.atan2(dx, dz)), Math.hypot(dx, dz), 1.931, 1.019)
  standingBoard(q.at(19.121, -9.995, -1.219))
  const shelf = foldingTable(q.at(17.247, -9.713, half), 1.723)
  handTools(shelf.at(-0.565, -0.045))
  shelf.box(0.016, 0.037, 0.021, 0.553, 0.074, 0.446, '#b5a18c')
  shelf.box(0.025, 0.079, 0.025, 0.537, 0.011, 0.417, paper)
  for (let i = 0; i < 6; i++)
    shelf.box(0.476 + i * 0.027, 0.012, 0.036, 0.019, 0.02, 0.228, i % 2 ? graphite : ink)
  folios(q.at(17.233, -7.573, half))
  printRack(q.at(24.414, -7.809, -half))
  pinup(q.at(16.835, -8.331, half, 1.889), [1, 6, 3, 7, 0], true)
  pinup(q.at(24.761, -7.513, -half, 2.163), [5, 7, 1, 3, 2, 6], true)
  paintCart(q.at(24.236, -9.436, 0.087), 3, brushes, true)
  // Offset each board to leave the seated artist a clear view around
  // the edge. A visitor entering from the work area sees the same subject.
  for (const [i, [x, z, r, side]] of [
    [18.759, -8.366, -0.561, 1],
    [22.737, -8.348, 0.517, -1],
    [19.423, -6.183, -0.124, 1],
    [22.137, -6.231, 0.172, -1],
    [18.026, -5.273, -0.375, 1],
    [23.546, -5.297, 0.349, -1],
  ].entries()) {
    const station = q.at(x, z, r)
    const board = easel(station, i, true)
    blackChair(station.at(0.434 * side, 0.721, Math.PI + 0.334 * side), subject, board)
  }
  q.target(20.828, -4.165, Math.PI - 0.049, 0.224)
}

export function studio(q, tools) {
  const drawing = q.room.id === 'a3-drawing'
  studioFinish(q)
  if (drawing) drawingStudio(q, tools)
  else paintingStudio(q, tools)
}
