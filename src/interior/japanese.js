import { pinboard } from './teach-details.js'
import { frame, half, seed } from './model.js'
import { mounted } from './mounts.js'
import { book, chair, paper, planter, stacks, table } from './furniture.js'
import { bottle, laptop } from './class-tools.js'
import {
  card,
  cityBoard,
  directions,
  mapBoard,
  review,
  practiceNotes,
  ruledNotes,
} from './japanese-lesson.js'

// ASMSA's September 2025 Japanese lesson shows a narrow strip of the
// board and two desk groups. Positions outside that view are estimates.
// The room and its four connections follow the schematic 2024 plan.
const frameBlack = 'metal #28292f'
const trim = 'metal #c3c3c5'
const gray = 'resin #aaaeb4'
const indigo = 'rubber #292942'
const deskHeight = 0.752

function marker(q, x, color, r = 0) {
  const f = q.at(x, 0.072, r)
  f.rod([-0.064, 0.021, 0], [0.038, 0.021, 0], 0.0188, '#f5f3ee')
  f.rod([-0.067, 0.021, 0], [-0.057, 0.021, 0], 0.019, color)
  f.rod([0.033, 0.021, 0], [0.071, 0.021, 0], 0.021, color)
  f.rod([-0.037, 0.021, 0], [-0.018, 0.021, 0], 0.019, '#c6c6ca')
  f.soft(0.045, 0.032, 0, 0.035, 0.005, 0.005, color)
}

// Two dry-erase panels, central joiner and a folded tray with an upstand.
// One drawing per leaf keeps the marker strokes legible at arm's length.
function teachingWall(f) {
  const q = mounted(f, 0.041, 0.216, 4.782)
  q.box(0.25, 1.556, -0.019, 4.776, 1.258, 0.044, 'metal #b3b3b4')
  for (const [x, w, key, paint] of [
    [-1.055, 2.095, 'map', mapBoard],
    [1.305, 2.595, 'cities', cityBoard],
  ]) {
    q.box(x, 1.556, 0.012, w, 1.191, 0.023, '#ededeb')
    q.panel(x, 1.556, 0.025, w, 1.186, 'japanese-' + key, paint)
  }
  for (const x of [-2.115, 0, 2.616]) {
    q.box(x, 1.557, 0.017, 0.021, 1.22, 0.036, trim)
    q.box(x, 1.557, 0.035, 0.019, 1.204, 0.002, '#d9dada')
    q.box(x, 1.557, 0.036, 0.003, 1.204, 0.002, '#797b80')
  }
  for (const h of [0.944, 2.164]) q.box(0.25, h, 0.018, 4.749, 0.024, 0.038, trim)
  const ledge = q.at(0, 0, 0, 0.94)
  ledge.box(0.25, 0.006, 0.053, 4.758, 0.012, 0.087, trim)
  ledge.box(0.25, 0.013, 0.096, 4.758, 0.019, 0.004, 'metal #afafb3')
  for (const x of [-2.127, 2.627]) ledge.box(x, 0.016, 0.053, 0.007, 0.026, 0.086, frameBlack)
  marker(ledge, 0.569, '#30323a', -0.038)
  marker(ledge, 0.779, '#3a5096', 0.079)
  marker(ledge, -1.714, '#9f413d')
  ledge.soft(-1.937, 0.023, 0.058, 0.138, 0.023, 0.061, 'fabric #464349')
  ledge.soft(-1.937, 0.044, 0.058, 0.141, 0.024, 0.063, '#284778')
  q.block(0.25, 0.031, 4.771, 0.132, 2.18, 0, 0.924)
}

function sideTable(q, width, depth, top) {
  const h = deskHeight,
    leg = width / 2 - 0.067
  q.soft(0, h - 0.022, 0, width, 0.036, depth, indigo)
  q.soft(0, h - 0.002, 0, width - 0.01, 0.004, depth - 0.009, top)
  // Inset aprons keep the underside open for a seated visitor's knees.
  for (const s of [-1, 1]) {
    const x = s * leg,
      z = s * (depth / 2 - 0.069)
    q.box(0, h - 0.082, z, 2 * leg, 0.089, 0.021, frameBlack)
    q.box(x, h - 0.07, 0, 0.023, 0.062, depth - 0.133, frameBlack)
    for (const t of [-1, 1]) {
      const u = q.at(x, z * t)
      u.box(0, 0.364, 0, 0.035, 0.696, 0.035, frameBlack)
      u.cyl(0, 0.012, 0, 0.046, 0.024, 'rubber #303034')
      u.rod([0, 0.667, 0], [0.02 * s, 0.667, 0], 0.009, trim)
    }
  }
  q.block(0, 0, width, depth, h)
  q.shade(0, 0, width + 0.14, depth + 0.129, 0.327)
  return q.at(0, 0, 0, h)
}

function stacker(f, watch, tone) {
  const fabric = tone ? 'fabric #565766' : 'fabric #61636b'
  f.soft(0, 0.392, -0.002, 0.446, 0.035, 0.423, frameBlack)
  f.soft(0, 0.421, 0.001, 0.441, 0.046, 0.415, fabric)
  // Leave air below the padded back. Two uprights continue behind it
  // and terminate just below the rolled black edge.
  f.soft(0, 0.708, -0.231, 0.451, 0.248, 0.034, '#24262c', 0, -0.139)
  f.soft(0, 0.709, -0.206, 0.422, 0.223, 0.028, fabric, 0, -0.139)
  for (const s of [-1, 1]) {
    const q = f.at(s * 0.182, 0)
    q.rod([0, 0.374, -0.152], [0, 0.69, -0.25], 0.024, frameBlack)
    q.rod([0, 0.374, -0.152], [0, 0.374, 0.135], 0.023, frameBlack)
    q.rod([0, 0.691, -0.251], [0, 0.691, -0.266], 0.012, '#37383d')
    for (const t of [-1, 1]) {
      q.rod([0, 0.373, t * 0.129], [0.035 * s, 0.019, 0.217 * t], 0.025, frameBlack)
      q.cyl(0.035 * s, 0.013, t * 0.217, 0.032, 0.026, '#252527')
    }
  }
  f.block(0, -0.023, 0.464, 0.491, 0.839)
  f.shade(0, -0.024, 0.57, 0.616, 0.449)
  const seat = f.seat(0.438, 'dark', watch)
  seat.forward = 0.38
}

function pen(f, x, z, angle, tone) {
  const p = f.at(x, z, angle)
  p.rod([0, 0.0055, -0.065], [0, 0.0055, 0.057], 0.011, tone)
  p.rod([0, 0.0055, -0.073], [0, 0.0055, -0.064], 0.004, frameBlack)
  p.rod([0, 0.0055, 0.045], [0, 0.0055, 0.072], 0.0113, trim)
  p.box(0, 0.011, 0.046, 0.003, 0.003, 0.047, trim)
}

function handout(f, n = 1) {
  const h = 0.00145 * n
  f.box(0, h / 2, 0, 0.216, h, 0.279, paper)
  f.panel(0, h + 0.0005, 0, 0.215, 0.278, 'japanese-worksheet', directions, 0, -half)
}

// A stitched notebook with a shallow spine and ruled pages.
function notebook(f) {
  f.soft(0, 0.003, 0, 0.411, 0.006, 0.268, '#385585')
  f.rod([0, 0.009, -0.134], [0, 0.009, 0.134], 0.017, '#395582')
  for (const s of [-1, 1]) {
    const q = f.at(0.101 * s, 0)
    q.box(0, 0.011, 0, 0.193, 0.011, 0.255, paper)
    q.box(0, 0.019, 0, 0.193, 0.006, 0.255, '#f7f6eb')
    const left = s < 0
    q.panel(
      0,
      0.0227,
      0,
      0.192,
      0.252,
      left ? 'japanese-rows' : 'japanese-lines',
      left ? practiceNotes : ruledNotes,
      0,
      -half,
    )
  }
}

function desks(q, teacher) {
  const rnd = seed('2307')
  for (const [col, center] of [1.158, 3.132, 6.063].entries()) {
    for (let row = 0; row < 3; row++) {
      // Slightly stagger the front pair, with two chairs drawn closer together.
      const angle = [0.028, -0.003, 0.021, -0.057, 0.017, -0.019, -0.029, 0.009, 0.035][col * 3 + row]
      const tableFrame = q.at(
        center + (rnd() - 0.5) * 0.062 - (col === 1 && row === 0 ? 0.032 : 0),
        -1.949 + 1.926 * row,
        angle,
      )
      const top = sideTable(tableFrame, 1.841, 0.695, gray)
      for (const [place, x] of [-0.453, 0.453].entries()) {
        const index = 6 * col + 2 * row + place
        const u = index === 7 ? 0.269 : x
        stacker(
          tableFrame.at(u, 0.538 + rnd() * 0.033, Math.PI + 0.124 * (rnd() - 0.5)),
          teacher,
          index % 2,
        )
        const f = top.at(u - (rnd() - 0.5) * 0.058, 0.054 + 0.04 * rnd(), 0.24 * (rnd() - 0.5))
        const open = index === 6 || index === 10
        if (index === 2 || index === 11 || index === 17) laptop(f.at(0.003, -0.089), true)
        else if (open) notebook(f)
        else if (index !== 0 && index !== 16) handout(f, (index % 3) + 1)
        if (index % 4 === 1 || index === 0)
          book(f.at(-0.256, -0.166, 0.138), 0.161, index === 0 ? '#84363e' : '#468078', 0.021, 0.201)
        if (index % 3 !== 2)
          pen(f, open ? 0.303 : 0.24, -0.035, 0.289 * index - 0.25, index % 2 ? '#383f66' : '#af5535')
      }
    }
  }
}

export function japanese(f, w, d) {
  const wall = frame(f.model, -17.854, 12.55, Math.PI, 0, f.room)
  teachingWall(wall.at(-0.011, 0.237))
  const teacher = wall.at(-0.121, 0.829, -0.238)
  teacher.seat(0, 'instructor').floor = 0
  desks(f, teacher)
  const lectern = f.at(-1.007, -d / 2 + 1.569, Math.PI + 0.088)
  const top = sideTable(lectern, 1.442, 0.704, 'resin #b9b9b6')
  chair(lectern.at(-0.142, 0.611, Math.PI - 0.083), '#3a4653', 'office')
  laptop(top.at(-0.277, -0.076), true)
  notebook(top.at(0.178, 0.048, 0.059))
  bottle(top.at(0.55, -0.205))
  handout(top.at(-0.573, 0.072, -0.052), 9)
  pen(top, 0.48, 0.058, 0.047, '#284976')
  blinds(f)
  reviewScreen(frame(f.model, -22.365, 7.67, half, 0, f.room))
  cards(f.at(-w / 2 + 0.18, -0.426, half))
  pinboard(f.at(2.148, d / 2 - 0.189, Math.PI), 1.795)
  reading(f, w)
  f.target(-0.745, d / 2 - 0.738, Math.PI - 0.641, 0.177)
}

// The unseen end is a plausible conversation and reading area. Leave
// a passage along all windows and between the two discussion tables.
function reading(f, w) {
  for (const z of [-1.814, 1.814]) {
    const q = f.at(-3.876, z)
    table(q, 1.618, 1.618, 0.749, 'resin #c6c4be', true)
    for (let i = 0; i < 4; i++) {
      const s = q.at(0, 0, i * half + 0.593)
      stacker(s.at(0, 1.014, Math.PI + 0.024 * i), null, i % 2)
      const top = s.at(0, 0.54, 0, 0.749)
      if (i === 2) notebook(top)
      else if (i !== 1 || z < 0) handout(top)
      else book(top, 0.196, '#923e35')
      pen(top, 0.236, 0, 0.095, '#36497c')
    }
  }
  const books = f.at(-w / 2 + 0.338, -0.426, half)
  stacks(books, 3.624, 1.168, 3)
  planter(books.at(1.584, 0, 0, 1.19), 0.55, 18)
  const pile = books.at(-1.357, 0, 0.049, 1.19)
  for (const [i, color] of ['#356565', '#81473f', '#4f5b70'].entries())
    book(pile.at(-0.002 * i, 0, -0.089 * i, 0.032 * i), 0.191, color, 0.028, 0.249)
  pinboard(f.at(-4.052, -4.24), 2.54)
}

// Only the teaching-wall crop was photographed. Treat the shade heights,
// display, bookcase contents and reading-station cards as scene dressing.
function blinds(f) {
  let i = 0
  for (const win of f.model.windows) {
    if (win.room !== f.room.id) continue
    const q = frame(f.model, win.x, win.z, win.a, 0, f.room)
    const n = [18, 25, 21, 18, 38, 34][i++] ?? 22
    const pitch = 0.0254,
      h = win.head - 0.086,
      bottom = h - n * pitch
    q.box(0, win.base - 0.068, 0.115, win.w + 0.047, 0.086, 0.046, 'metal #67666a')
    q.box(0, win.base - 0.022, 0.127, win.w + 0.069, 0.033, 0.091, 'resin #bfbfbb')
    q.box(0, win.head - 0.048, 0.128, win.w + 0.031, 0.067, 0.049, 'metal #59575b')
    for (let j = 0; j < n; j++)
      q.box(0, h - pitch * j, 0.132, win.w - 0.018, 0.0032, 0.035, 'metal #a9a49d', 0, 0.632)
    q.box(0, bottom, 0.133, win.w - 0.019, 0.017, 0.039, 'metal #85817d')
    for (const s of [-1, 1])
      q.cyl(s * 0.155, 0.5 * (h + bottom), 0.148, 0.0032, h - bottom + 0.016, '#dedbd2')
  }
}

function reviewScreen(f) {
  const q = mounted(f, 0.096, 0.151, 1.701)
  q.box(0, 1.585, -0.063, 0.961, 0.528, 0.066, 'metal #494951')
  for (const s of [-1, 1]) q.box(s * 0.347, 1.585, -0.046, 0.051, 0.783, 0.039, frameBlack)
  q.soft(0, 1.585, 0, 1.701, 1.003, 0.073, frameBlack)
  q.box(0, 1.592, 0.032, 1.673, 0.951, 0.021, '#171a1e')
  q.panel(0, 1.592, 0.044, 1.636, 0.921, 'japanese-review', review, 0, 0, true)
  q.box(-0.743, 1.101, 0.038, 0.015, 0.005, 0.005, 'glow #689483')
  q.box(0, 0.951, -0.011, 0.929, 0.023, 0.17, frameBlack)
  q.soft(0.197, 0.984, 0, 0.234, 0.047, 0.144, '#414249')
  q.box(0.197, 0.982, 0.073, 0.215, 0.014, 0.005, '#282b2e')
  for (const s of [-1, 1]) {
    const x = s * 0.232
    q.rod([x, 1.154, -0.032], [x, 0.964, -0.05], 0.009, '#313239')
    q.box(x, 0.916, -0.052, 0.027, 0.072, 0.087, frameBlack)
  }
  q.block(0, -0.011, 1.701, 0.159, 2.086, 0, 0.876)
}

function cards(f) {
  const q = mounted(f, 0.023, 0.203, 2.583)
  q.box(0, 1.896, 0, 2.583, 0.945, 0.046, trim)
  q.box(0, 1.896, 0.019, 2.552, 0.91, 0.021, 'fabric #526573')
  for (let i = 0; i < 4; i++) {
    const r = q.at((i - 1.5) * 0.606, 0.031)
    r.box(0.003, 1.894, -0.001, 0.449, 0.627, 0.003, '#343e43')
    r.box(0, 1.902, 0.002, 0.441, 0.623, 0.004, '#f5f3e8')
    r.panel(0, 1.902, 0.005, 0.433, 0.613, 'japanese-direction-' + i, card(i))
    for (const x of [-0.181, 0.181]) r.cylinder(x, 2.19, 0.01, 0.016, 0.016, 0.016, '#bc5852', 0, half)
  }
  q.block(0, 0.01, 2.583, 0.054, 2.368, 0, 1.418)
}
