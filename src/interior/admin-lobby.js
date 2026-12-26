import { vending } from './vending.js'
import { half } from './model.js'
import {
  computer,
  steel,
  chair,
  planter,
  print,
  screen,
  ring,
  navy,
  lineLight,
  sofa,
  book,
  table,
} from './furniture.js'
import { returnStair } from './stairs.js'
import {
  plan,
  pine,
  bronze,
  black,
  pearl,
  led,
  linen,
  timber,
  downlight,
  raft,
  battens,
  welcomePanel,
  brochures,
  loungeSet,
  cafe,
  conferenceTable,
  vista,
} from './admin-fixtures.js'

const pi = Math.PI

// The street end is one storey below the upper lawn. The same stair
// occupies the glazed return on each floor, turning on a half landing.
export function stair(f, H) {
  const g = pine(f, 1.791, 37.969, pi)
  returnStair(g, {
    w: 3.328,
    travel: 3.656,
    land: 1.634,
    steps: 13,
    metal: 'metal #494c4e',
    tread: 'stone #d8c6a9',
    panel: 'glass #adccc9',
  })
  lineLight(g.at(0, 1.296), 2.454, H, 0.194)
  const number = f.model.floor.label
  const rear = g.at(0, -5.578)
  if (f.room.up) {
    // The wall light sits beyond the perimeter guard at the mid-landing.
    rear.box(0, 3.387, 0, 2.106, 0.116, 0.11, black)
    rear.box(0, 3.327, 0.009, 2.029, 0.022, 0.092, led)
    rear.light(0, 3.103, 0.488, 2.751, 1.06)
  } else {
    lineLight(g.at(0, -3.851), 2.114, H, 0.2)
  }
  const wall = pine(f, 3.618, 36.482, -half)
  if (number !== '1') {
    wall.box(0, 1.614, 0, 0.947, 1.55, 0.058, '#244253')
    wall.label(0, 1.744, 0.031, 0.811, 1.091, number, null, '#f8f5ed')
    wall.label(0, 1.112, 0.031, 0.784, 0.172, number === '2' ? 'COURTYARD' : 'UPPER LEVEL', null, '#e7cf9b')
  }
  if (f.room.down) print(rear.at(0, 0, 0, 1.438), 2.084, 1.085, number === '2' ? 1 : 7)
  g.target(f.room.up ? -0.396 : 0.808, 1.891, pi, f.room.up ? -0.051 : 0.365)
}

// A walk-in car with an open threshold. The original drawing only
// establishes the footprint of the shaft under the clock tower.
export function lift(f, H) {
  const g = plan(f, -12.773, 1.68)
  const number = f.model.floor.label
  const head = 2.34
  g.box(0, (H + head) * 0.5, 0, 1.673, H - head, 0.142, 'plaster #ede9dd')
  g.box(0, 0.014, 0, 1.65, 0.026, 0.239, steel)
  for (const s of [-1, 1]) {
    const side = g.at(1.245 * s, 0, -s * half)
    g.box(0.789 * s, head / 2, 0, 0.11, head, 0.293, black)
    g.box(0.791 * s, head / 2, -0.143, 0.105, head, 0.037, steel)
    g.box(1.062 * s, head / 2, -0.105, 0.471, head, 0.047, 'metal #acaaa6')
    g.box(1.044 * s, head / 2, 0.118, 0.493, head, 0.068, steel)
    g.box(1.102 * s, 1.19, -0.132, 0.129, 0.352, 0.026, black)
    for (const j of [-1, 1])
      g.cylinder(1.102 * s, 1.19 + j * 0.059, -0.149, 0.067, 0.013, 0.067, led, 0, half)
    const reach = s < 0 ? 1.886 : 3.218
    side.box((s * (reach + 0.092)) / 2, head / 2, -0.019, reach - 0.092, head, 0.053, 'metal #afaeaa')
    side.box((s * (reach + 0.092)) / 2, 0.116, 0.02, reach - 0.092, 0.224, 0.023, black)
    side.rod([s * 0.344, 0.946, 0.089], [s * (reach - 0.19), 0.946, 0.089], 0.042, steel)
    for (const z of [0.362, reach - 0.212]) side.rod([s * z, 0.946, 0], [s * z, 0.946, 0.09], 0.027, black)
    side.box(s * 0.633, 1.469, 0.021, 0.289, 0.552, 0.052, black)
    for (let i = -1; i < 2; i++) {
      side.cylinder(
        s * 0.667,
        1.469 + i * 0.13,
        0.057,
        0.064,
        0.025,
        0.064,
        +number === i + 2 ? led : steel,
        0,
        half,
      )
      side.label(s * 0.557, 1.469 + i * 0.13, 0.056, 0.081, 0.104, String(i + 2), null)
    }
  }
  for (const s of [-1, 1]) {
    const q = g.at(0, s * 0.148, s < 0 ? pi : 0)
    q.box(0, head + 0.055, 0, 2.594, 0.134, 0.069, steel)
    q.box(0, head + 0.302, 0, 0.715, 0.242, 0.081, black)
    q.label(0, head + 0.302, 0.042, 0.631, 0.231, '↕   ' + number, null, '#ffdf95', 0, true)
  }
  g.box(0, H - 0.052, 1.132, 2.37, 0.064, 1.58, steel)
  g.box(0, H - 0.088, 1.132, 2.21, 0.041, 1.405, 'glow #fff7e7')
  g.light(0, H - 0.205, 1.131, 2.74, 1.21)
  g.action(0.492, 0.84, 'floors', 'Choose a floor')
  g.target(-0.419, 1.683, pi - 0.439, 0.15)
}

// Rounded return shown on both public plans. The two straight runs and
// the arc share a datum and cross section, including the quartz overhang.
function reception(f) {
  const finish = 0.793,
    wide = 1.792,
    short = 1.354
  const u = 0.459,
    v = -0.548
  const arm = (g, span) => {
    g.box(0, 0.073, 0, span, 0.146, 0.611, '#3e3a35')
    g.box(0, 0.438, 0, span, 0.649, 0.682, timber)
    g.box(0, 0.754, 0, span, 0.078, 0.75, pearl)
    const n = Math.ceil(span / 0.081)
    for (let j = 0; j < n; j++)
      g.box(span * ((j + 0.5) / n - 0.5), 0.438, 0.349, 0.059, 0.541, 0.015, linen)
    g.box(0, 0.143, 0.346, span, 0.019, 0.019, bronze)
    g.shade(0, 0, span, 0.72, 0.52)
    g.block(0, 0, span, 0.75, finish)
  }
  arm(f.at(u - wide / 2, 0), wide)
  arm(f.at(u - v, v - short / 2, half), short)
  const g = f.at(u, v)
  const edge = (i, r, h) => [r * Math.sin((i * half) / 16), h, r * Math.cos((i * half) / 16)]
  for (const [y, h, b, mat] of [
    [0, 0.142, 0.305, '#3e3a35'],
    [0.142, 0.717, 0.342, timber],
    [0.717, finish, 0.375, pearl],
  ]) {
    const a = -v - b,
      c = -v + b
    for (let i = 0; i < 16; i++) {
      for (const r of [a, c])
        g.poly([edge(i, r, y), edge(i + 1, r, y), edge(i + 1, r, h), edge(i, r, h)], mat)
      if (h === finish) g.poly([edge(i, c, h), edge(i + 1, c, h), edge(i + 1, a, h), edge(i, a, h)], mat)
    }
  }
  for (let i = 0; i < 17; i++)
    g.box(
      0.897 * Math.sin(((i + 0.5) * half) / 17),
      0.438,
      0.897 * Math.cos(((i + 0.5) * half) / 17),
      0.059,
      0.541,
      0.015,
      linen,
      ((i + 0.5) * half) / 17,
    )
  // Keep the collision boundary close to the curve on both sides.
  for (const [x, w, d] of [
    [0, 0.364, 0.917],
    [0.364, 0.324, 0.796],
    [0.688, 0.235, 0.515],
  ])
    g.block(x + w / 2, d / 2, w, d, finish)
  const desk = f.at(-0.078, 0)
  desk.box(0, 0.917, 0.261, 1.048, 0.259, 0.171, timber)
  desk.box(0, 1.057, 0.238, 1.083, 0.063, 0.273, pearl)
  desk.box(0, 1.023, 0.352, 1.014, 0.012, 0.03, led)
  computer(f.at(0.012, -0.017, pi, finish))
  chair(f.at(0.114, -0.839, -0.102), '#343b40', 'office')
  brochures(desk.at(0.246, 0.225, 0, 1.089))
  book(f.at(-1.002, 0.045, -0.142, finish), 0.214, navy, 0.024)
  planter(g.at(-v, -0.953, 0, finish), 0.579)
}

function nook(f, H, low) {
  const wall = pine(f, 1.809, 43.802)
  if (low) {
    vending(wall.at(0, 0.506))
    planter(wall.at(-1.419, 0.448), 1.344, 13)
  } else {
    loungeSet(wall.at(0, 0.554), true)
    print(wall.at(0, 0, 0, 1.694), 1.364, 0.834, 8)
  }
  downlight(wall.at(0, 0.846), H, 2.607)
}

export function street(f, H, low) {
  nook(f, H, low)
  if (low) {
    const wall = pine(f, 8.083, 40.665, -half)
    battens(wall, 2.565, H)
    welcomePanel(wall.at(0, 0.086, 0, 2.144), 1.843, 0.956, 'Campus Administration')
    reception(wall.at(0, 2.016))
    const back = pine(f, 3.855, 40.113, half)
    sofa(back.at(-0.124, 0.481), 2.136, 'fabric #3e555d')
    vista(back.at(-0.124, 0, 0, 1.703), 2.872, 1.114, true)
    const seat = pine(f, 7.551, 44.125, -half)
    loungeSet(seat)
    raft(pine(f, 6.083, 40.583), 2.13, 3.257, H)
    ring(pine(f, 5.636, 44.074), 1.577, H, 0.773)
    for (const z of [38.299, 41.598]) downlight(pine(f, 4.806, z), H)
    pine(f, 4.582, 44.769).target(0, 0, pi - 0.447, 0.171)
  } else {
    const upper = f.model.floor.label === '3'
    const top = pine(f, 6.056, 42.204, half)
    conferenceTable(top, 3.57, 1.255, 3)
    raft(top, 3.862, 1.941, H)
    lineLight(top, 2.655, H, 0.748)
    const wall = pine(f, 3.855, 40.928, half)
    battens(wall, 3.958, H)
    screen(wall.at(0, 0.108, 0, 1.655), 1.985, upper ? 'ASMSA' : 'Admissions')
    planter(pine(f, 4.373, 38.353), 1.538, 21)
    downlight(pine(f, 5.549, 39.412), H)
    if (upper) pine(f, 7.491, 39.795).target(0, 0, -0.652, 0.177)
    else {
      const board = pine(f, 8.066, 40.678, -half)
      board.box(0, 1.642, 0, 1.914, 1.153, 0.058, steel)
      board.box(0, 1.642, 0.031, 1.867, 1.109, 0.009, '#f9f8ec')
      board.box(0, 1.081, 0.079, 1.541, 0.033, 0.119, steel)
      for (const [i, color] of [navy, '#9b5c48', '#4b7564'].entries())
        board.cylinder(0.194 * i - 0.202, 1.113, 0.089, 0.025, 0.156, 0.025, color, 0, 0, half)
      brochures(top.at(0.252, 0, -half, 0.757))
      pine(f, 5.049, 38.365).target(0, 0, 0.227, 0.207)
    }
  }
}

export function courtLobby(f, H, upper) {
  const west = pine(f, -0.027, 32.863, half)
  const feature = plan(f, -11.54, -1.311, -half)
  if (upper) {
    vista(west.at(0.221, 0, 0, 1.852), 3.481, 1.274)
    cafe(pine(f, 1.616, 31.284), { diameter: 0.875, offset: 0.798 })
    cafe(pine(f, 4.416, 31.004), { color: '#566b6e', diameter: 0.788, offset: -0.363 })
    cafe(pine(f, 1.257, 33.693), { color: '#2d5462', diameter: 0.81, offset: 0.937 })
    sofa(feature.at(0, 0.493), 2.059, 'fabric #2f4759')
    table(feature.at(-0.557, 1.367), 0.681, 0.681, 0.448, timber, true)
    book(feature.at(-0.557, 1.364, -0.143, 0.448), 0.206, navy)
    for (const s of [-1, 1]) print(feature.at(s * 0.642, 0, 0, 1.736), 1.143, 0.913, s + 1)
  } else {
    loungeSet(west.at(-0.331, 0.569), true)
    for (let i = -1; i <= 1; i++) print(west.at(0.089 + 1.09 * i, 0, 0, 1.743), 0.912, 1.113, i + 4)
    planter(west.at(2.393, 0.496), 1.655, 21)
    sofa(pine(f, 4.459, 30.434), 1.826, 'fabric #2b465a')
    // Keep the diagonal route clear between the exterior threshold,
    // the office gallery and the window stair.
    battens(feature, 3.024, H)
    welcomePanel(feature.at(0, 0.087, 0, 1.979), 2.188, 1.142, 'Campus Administration')
    const desk = feature.at(0, 0.472)
    desk.soft(0, 0.832, 0, 2.367, 0.073, 0.581, pearl)
    desk.box(0, 0.433, 0, 2.245, 0.726, 0.497, linen)
    for (let i = -1; i <= 1; i++) desk.box(i * 0.733, 0.431, 0.256, 0.721, 0.711, 0.031, timber)
    desk.box(0, 0.056, 0, 2.073, 0.112, 0.405, black)
    desk.block(0, 0, 2.364, 0.577, 0.87)
    for (let i = 0; i < 2; i++) brochures(desk.at(-0.722 + i * 0.535, 0, 0, 0.871))
    planter(desk.at(0.827, 0, 0, 0.871), 0.503)
  }
  for (const z of [31.258, 33.959]) ring(pine(f, 3.306, z), 1.428, H, z < 32 ? 0.547 : 0.731)
  raft(feature.at(-0.336, 1.096, half), 1.61, 2.481, H)
  for (const z of [31.313, 34.07]) downlight(pine(f, 1.199, z), H)
  if (upper) pine(f, 5.476, 34.179).target(0, 0, -2.073, 0.225)
  else pine(f, 1.881, 30.397).target(0, 0, 0.961, 0.144)
}

export function landing(f, H) {
  const low = f.model.floor.label === '1'
  if (low) {
    const wall = plan(f, -11.538, -2.594, -half)
    battens(wall, 2.092, H)
    screen(wall.at(0, 0.106, 0, 1.749), 1.467, 'Board room')
    planter(pine(f, 4.181, 30.118), 1.451, 3)
    for (const z of [31.324, 33.843]) downlight(pine(f, 5.286, z), H)
  }
  const top = pine(f, 5.237, 36.249)
  lineLight(top, 2.463, H, 0.229)
  if (low) top.target(-1.055, -0.478, 1.313, 0.118)
  else pine(f, 6.96, 36.139).target(0, 0, -2.303, 0.142)
}
