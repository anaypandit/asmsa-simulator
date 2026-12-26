import { half, sequence, seed } from './model.js'
import { returnStair } from './stairs.js'
import {
  maple,
  oak,
  navy,
  teal,
  steel,
  paper,
  ink,
  planter,
  table,
  chair,
  sofa,
  cabinet,
  book,
  cup,
  elevator,
  computer,
  print,
  screen,
  stacks,
} from './furniture.js'
import { sink } from './teach-details.js'

const trim = 'metal #545453',
  dark = 'oak #7b4331',
  neutral = 'fabric #56716c'
function panel(f, H, w = 0.607, d = 1.218) {
  f.box(0, H - 0.026, 0, w, 0.044, d, 'metal #aaa99e')
  f.box(0, H - 0.051, 0, w - 0.042, 0.017, d - 0.042, 'glow #fffced')
  for (let i = -1; i <= 1; i++) f.box(i * 0.169, H - 0.063, 0, 0.009, 0.015, d - 0.042, steel)
  f.light(0, H - 0.096, 0, 3.426, 0.947)
}
function wallLight(f, y) {
  f.box(0, y, 0, 1.229, 0.148, 0.114, 'metal #f4f3e9')
  f.soft(0, y, 0.061, 1.137, 0.113, 0.088, 'glow #fffbe9')
  for (const x of [-0.587, 0.587]) f.box(x, y, 0.064, 0.051, 0.131, 0.094, paper)
  f.light(0, y, 0.508, 2.648, 1.09)
}
function stairs(f, w, d, H) {
  const { east, up } = f.room,
    sign = east ? -1 : 1
  const label = f.model.floor.label
  const pad = east ? 1.494 : 1.434
  const g = f.at(sign * (w / 2 - pad), 0, sign * half)
  // A001 counts 23 risers on the switchback. A200 gives the section
  // datums. Keep that count and divide each actual model rise evenly.
  const travel = east ? 2.906 : 2.722,
    land = east ? 1.176 : 1.081
  returnStair(g, {
    w: 2.173,
    travel,
    land,
    steps: 12,
    backSteps: 11,
    closed: true,
    metal: 'metal #44423e',
    tread: 'rubber #a75f40',
    landing: f.room.floor,
    panel: 'uprights',
  })
  const base = g.at(0, pad - 0.132, Math.PI)
  base.box(0, 1.524, 0, 0.626, 0.717, 0.042, '#36565a')
  base.label(0, 1.524, 0.023, 0.557, 0.571, label, null, paper)
  wallLight(base, H - 0.454)
  if (up) {
    const back = g.at(0, -(w - pad) + 0.128)
    wallLight(back, (up.rise * 12) / 23 + 2.095)
    for (const s of [-1, 1]) {
      const y = s < 0 ? 0 : (up.rise * 12) / 23
      const x = s * (d / 2 - 0.194)
      const p = [x, y + 0.936, s < 0 ? 0 : -travel],
        q = [x, y + 0.936 + (up.rise * (s < 0 ? 12 : 11)) / 23, s < 0 ? -travel : 0]
      g.rod(p, q, 0.045, steel)
      for (const t of [0.13, 0.5, 0.87]) {
        const h = p[1] + t * (q[1] - p[1]),
          z = p[2] + t * (q[2] - p[2])
        g.rod([x, h, z], [x + s * 0.097, h - 0.061, z], 0.026, trim)
      }
    }
  }
  if (label === 'B') base.label(0, 0.937, 0.024, 1.825, 0.185, 'Basement layout unverified', navy, paper)
  f.target(sign * (w / 2 - 0.592), sign * (up ? 0.536 : -0.536), -sign * half, up ? -0.157 : 0.417)
}

function entrance(f, w, d, H) {
  const label = f.model.floor.label,
    low = label === '1'
  const west = f.at(-w / 2 + 0.203, 1.217, half)
  const east = f.at(w / 2 - 0.206, 1.46, -half)
  for (const x of [-2.346, 0.099, 2.545])
    for (const z of [-2.726, -0.314, 2.108]) {
      panel(f.at(x, z), H)
    }
  for (const x of [-1.636, 1.616]) {
    const q = f.at(x, 1.433)
    q.cyl(0, H - 0.046, 0, 0.159, 0.102, paper)
    q.ball(0, H - 0.102, 0, 0.123, 0.126, 0.123, 'metal #44433c')
  }
  if (low) {
    // Photo 4, A100. The wall of prints is on the right as one enters.
    // A101 marks the semicircular reception desk for removal.
    for (let j = 0; j < 2; j++)
      for (let i = -2; i <= 2; i++) {
        const x = i * 0.848
        print(east.at(x, 0, 0, 1.366 + j * 0.67), 0.641, 0.453, (j + 3) * (i + 4))
      }
    const group = east.at(0.369, 0.653)
    sofa(group, 2.209, 'fabric #49676c')
    table(group.at(0, 1.118), 1.283, 0.592, 0.436, dark)
    book(group.at(0.163, 1.206, 0.185, 0.438), 0.252, '#596e52')
    planter(east.at(-1.239, 0.517), 1.738)
    for (const x of [-1.07, 0.07]) sofa(west.at(x, 1.037), 0.987, 'fabric #516675')
    table(west.at(-0.526, 2.109), 0.872, 0.547, 0.433, dark)
    // Glazed side panels and a fin beside the entrance vestibule.
    for (const s of [-1, 1]) {
      f.box(s * 1.693, 1.567, 3.924, 0.133, 3.134, 1.202, 'plaster #d6cfb9')
      planter(f.at(s * 2.438, 3.211), 1.473)
    }
    f.target(-0.029, 2.924, Math.PI + 0.236, 0.147)
  } else {
    sofa(west.at(-0.504, 0.558), 2.81, neutral)
    for (let i = -1; i <= 1; i++)
      print(west.at(i * 0.992 - 0.344, 0, 0, 1.774), 0.754, 0.831, i + Number(label))
    table(west.at(-0.491, 1.794), 1.69, 0.573, 0.409, oak)
    planter(west.at(-2.327, 0.594), 1.442)
    stacks(east.at(0.872, 0.22), 2.133, 1.501, 4)
    f.target(-0.361, d / 2 - 0.951, Math.PI + 0.157, 0.112)
  }
  // Solid side of the elevator core, with the level in large type.
  const band = f.at(0.026, -d / 2 + 0.138)
  band.box(0, H / 2, 0, 2.187, H, 0.117, 'plaster #5c716e')
  band.label(0, 1.896, 0.064, 1.064, 0.771, label, null, paper)
  band.label(0, 1.343, 0.064, 1.944, 0.212, low ? 'Academic Building' : f.model.floor.name, null, paper)
  band.box(0, 1.521, 0.064, 0.942, 0.017, 0.008, 'metal #dfc285')
}
function liftBank(f, w, d, H) {
  const side = f.at(-w / 2 + 0.225, 1.762, half)
  for (const s of [-1, 1]) elevator(side.at(s * 1.282, 0), f.model.floor.label)
  sequence(-3.414, 3.405, 4, (z) => panel(f.at(0.194, z), H))
  f.target(0.462, 3.537, Math.PI + 0.446, 0.158)
}
function niche(f, w, d, H) {
  panel(f, H)
  if (!f.room.through) print(f.at(0, -d / 2 + 0.131, 0, 1.589), 1.272, 0.887, 3)
  f.target(0.067, -d / 2 + 0.618, 0, 0.164)
}

function office(f, w, d) {
  // Work tables, computer equipment and storage echo A100's images.
  // No room is tied to an individual occupant.
  const k = seed(f.room.id)()
  const wood = k > 0.52 ? dark : 'oak #975d41'
  const x = w > 6 ? -w * 0.231 : w > 3 ? -0.305 : 0
  const main = f.at(x, -d / 2 + 0.619)
  const length = Math.min(w - 0.586, 1.809)
  table(main, length, 0.817, 0.746, wood)
  computer(main.at(0.119, -0.187, 0.022, 0.748), 'ASMSA', k > 0.437)
  book(main.at(-length * 0.315, 0.081, -0.198, 0.749), 0.21, teal)
  cup(main.at(length * 0.381, -0.129, 0, 0.748), paper)
  chair(main.at(-0.022, 0.752, Math.PI + 0.044), '#3a3e42', 'office')
  if (w > 3.151 && d > 3.169) {
    const q = f.at(w / 2 - 0.394, -0.064, -half)
    cabinet(q, Math.min(d - 1.064, 2.211), 0.483, 0.876, wood)
    q.box(0.284, 1.072, 0.017, 0.301, 0.376, 0.307, '#253c4c')
    q.box(0.284, 1.076, 0.175, 0.213, 0.147, 0.019, '#eae7da')
    if (d > 3.9 && w < 6) {
      // The south gallery enters this office at the end of the wall.
      const inset = f.room.id === 'ag-office-a' ? 1.872 : 0.939
      chair(f.at(-w / 2 + 0.677, d / 2 - inset, Math.PI - 0.507), '#4b5c5d', 'soft')
    }
    if (d > 4.8) planter(f.at(w / 2 - 0.616, d / 2 - 0.655), 1.426)
  }
  if (w > 6) {
    const bench = f.at(w * 0.201, 0.007)
    table(bench, 1.426, 1.132, 0.744, dark)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) chair(bench.at(0.386 * s, t * 0.823, t > 0 ? Math.PI : 0), ink, 'soft')
    sofa(f.at(-w / 2 + 0.615, 0.031, half), 1.991, neutral)
  }
  if (w <= 3 && d > 4.44) stacks(f.at(w / 2 - 0.343, 0.212, -half), 1.531, 1.726, 5)
  f.target(0.026, d / 2 - 0.509, Math.PI + 0.153, 0.297)
}
function wash(f, w, d) {
  const a = f.at(w / 2 - 0.651, -d / 2 + 0.544)
  a.box(0, 0.424, -0.287, 0.456, 0.848, 0.224, '#efede6')
  a.ball(0, 0.31, 0.003, 0.401, 0.327, 0.563, '#eeefeb')
  a.cyl(0, 0.416, 0.071, 0.433, 0.052, paper, 0.537)
  a.cyl(0, 0.444, 0.084, 0.322, 0.016, '#d0d5d1', 0.388)
  a.block(0, 0.014, 0.514, 0.882, 0.863)
  const wide = w > 2.248
  if (wide && d > 2.36) {
    const t = f.at(w / 2 - 1.227, -d / 2 + 0.881)
    t.box(0, 1.082, 0, 0.041, 1.831, 1.534, 'metal #abafac')
    for (const z of [-0.611, 0.643]) t.box(0, 0.166, z, 0.062, 0.331, 0.09, steel)
    t.block(0, 0, 0.061, 1.561, 2)
  }
  const z = wide ? -0.297 : Math.max(-0.273, -d / 2 + 1.437)
  const q = f.at(-w / 2 + 0.39, z, half)
  cabinet(q, 0.844, 0.461, 0.865, '#aeaba3')
  sink(q.at(0, 0, 0, 0.88), 0.458)
  q.box(0, 1.587, -0.231, 0.722, 1.017, 0.04, steel)
  q.box(0, 1.588, -0.206, 0.682, 0.976, 0.023, '#bccbd0')
  q.mirror(0, 1.588, -0.191, 0.682, 0.976)
  q.box(0, 2.133, -0.179, 0.83, 0.066, 0.109, 'glow #fffbed')
  if (w > 2 * d) f.target(w / 2 - 1.26, 0.128, -half - 0.086, 0.341)
  else f.target(0.136, d / 2 - 0.475, Math.PI + 0.186, 0.457)
}
function utility(f, w, d) {
  const kind = f.room.kind,
    stock = kind === 'ag-stock'
  if (stock) {
    const shelves = f.at(0, -d / 2 + 0.343)
    const span = Math.min(w - 0.27, 2.273)
    for (const s of [-1, 1])
      for (const j of [-1, 1])
        shelves.box(s * (span / 2 - 0.023), 1.031, j * 0.201, 0.036, 2.062, 0.034, trim)
    for (let i = 0; i < 5; i++) {
      const y = i * 0.457 + 0.161
      shelves.box(0, y, 0, span, 0.036, 0.443, steel)
      for (let j = -1; j <= 1; j++) {
        const x = j * span * 0.288
        const dim = span * 0.236
        shelves.box(x, y + 0.173, 0, dim, 0.299, 0.367, i % 2 ? '#bd9569' : '#c6c8c1')
        shelves.box(x, y + 0.223, 0.186, dim * 0.644, 0.063, 0.006, paper)
      }
    }
    shelves.block(0, 0, span, 0.456, 2.062)
    if (d < 2 && w > 3) f.target(-w / 2 + 0.571, d / 2 - 0.419, half + 0.386, 0.285)
    else f.target(0, d / 2 - 0.496, Math.PI, 0.301)
    return
  }
  const size = kind === 'ag-mail' ? 1.037 : Math.min(w - 0.38, 3.792)
  const rear = f.at(kind === 'ag-mail' ? -1.301 : 0, -d / 2 + 0.439)
  cabinet(rear, size, 0.635, 0.916, 'oak #b49a72')
  if (kind === 'ag-pantry') {
    sink(rear.at(-size * 0.231, 0, 0, 0.931), Math.min(0.66, size * 0.397))
    rear.box(size * 0.242, 1.096, 0, 0.593, 0.339, 0.418, 'metal #8b8a86')
    rear.box(size * 0.242, 1.087, 0.212, 0.43, 0.233, 0.012, '#232528')
    if (d > 2.335) {
      for (const s of [-1, 1]) cup(rear.at(size * 0.062, 0.147 * s, 0, 0.931), s > 0 ? teal : navy)
      if (w > 2.32) {
        table(f.at(-w / 2 + 0.555, 0.38, half), 0.944, 0.679, 0.752, maple)
        chair(f.at(-w / 2 + 1.227, 0.39, -half), teal)
      }
    }
  } else if (kind === 'ag-copy') {
    for (let k = -1; k <= 1; k++)
      rear.box(0, 1.067 + 0.279 * (k + 1), 0, 0.861, 0.261, 0.511, k > 0 ? '#c2c5c4' : '#53575b')
    rear.box(0, 1.791, 0.297, 0.704, 0.056, 0.215, steel)
    rear.box(0, 1.833, 0.297, 0.406, 0.009, 0.177, ink)
    rear.box(0.302, 1.937, -0.075, 0.206, 0.243, 0.068, ink, 0, -0.331)
    rear.box(0.302, 1.928, -0.036, 0.154, 0.181, 0.019, '#327480', 0, -0.331)
    for (const y of [1.012, 1.197, 1.404]) rear.box(-0.807, y, 0, 0.359, 0.151, 0.36, '#dadbd4')
  } else {
    const casework = f.at(w / 2 - 0.339, 0.346, -half)
    const n = 6
    casework.box(0, 1.093, 0, 2.374, 2.064, 0.442, 'oak #9f744e')
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 9; j++) {
        const x = (i - 2.5) * 0.387,
          y = 0.239 + j * 0.21
        casework.box(x, y, 0.224, 0.351, 0.173, 0.017, '#504235')
        if ((i * j + i + j) % 5 === 3) casework.box(x, y - 0.039, 0.245, 0.311, 0.067, 0.075, paper)
      }
    casework.block(0, 0, 2.371, 0.469, 2.152)
    book(rear.at(0.132, 0.073, 0.177, 0.929), 0.231, teal)
  }
  f.target(0.096, d / 2 - 0.536, Math.PI - 0.187, 0.294)
}
function boardRoom(f, w, d, H) {
  // The folding furniture can be set up or stored in short stacks.
  const counter = f.at(-0.658, -d / 2 + 0.414)
  cabinet(counter, 4.968, 0.617, 0.91, '#a09d91')
  for (let j = 0; j < 8; j++) cup(counter.at(1.673 - j * 0.137, 0.041, 0, 0.917), paper)
  counter.box(-1.057, 1.183, 0, 0.574, 0.531, 0.382, 'metal #747776')
  counter.box(-1.057, 1.165, 0.199, 0.447, 0.381, 0.023, ink)
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++) {
      const t = f.at(-w / 2 + 0.651, s * (0.97 + j * 0.693), half)
      const n = 4 + (j % 2)
      for (let i = 0; i < n; i++) {
        const seat = t.at(0, i * 0.044, 0, i * 0.11)
        seat.soft(0, 0.446, 0, 0.464, 0.079, 0.432, 'fabric #424952')
        seat.soft(0, 0.714, -0.213, 0.466, 0.489, 0.054, 'fabric #454952', 0, -0.191)
        for (const k of [-1, 1])
          for (const m of [-1, 1]) {
            seat.rod([k * 0.192, 0.423, m * 0.157], [k * 0.222, 0.018, m * 0.242], 0.024, trim)
          }
      }
      t.block(0, 0.064, 0.497, 0.642, 0.967 + n * 0.11)
      t.shade(0, 0, 0.446, 0.407)
    }
  const front = f.at(w / 2 - 0.148, 0.317, -half)
  screen(front.at(0, 0, 0, 1.757), 2.486, 'ASMSA')
  for (const j of [-1, 1]) {
    const side = front.at(j * 1.964, 0.085, -j * 0.33)
    side.beam([0, 2.464, -0.091], [0, 2.464, 0.311], 0.045, steel)
    side.box(0, 2.336, 0.318, 0.326, 0.616, 0.265, ink, 0, 0.33)
    side.box(0, 2.304, 0.441, 0.249, 0.557, 0.013, 'fabric #343638', 0, 0.33)
    side.light(0, H - 0.133, 1.056, 1.736, 0.488)
  }
  for (const s of [-1, 1]) {
    const q = f.at(-0.071, s * 0.648)
    table(q, 3.443, 0.722, 0.756, '#c8b9a3')
    for (let i = -1; i <= 1; i++)
      chair(q.at(i * 1.086, s * 0.625, s === 1 ? Math.PI : 0), '#414851', 'dark')
    if (s === 1) book(q.at(0.244, 0.036, 0.159, 0.757), 0.21, navy)
  }
  f.target(2.972, -1.529, -half + 0.213, 0.235)
}
function reception(f, w, d, H) {
  const desk = f.at(-1.248, -0.606)
  cabinet(desk, 2.356, 0.796, 0.943, dark)
  computer(desk.at(-0.376, 0.116, Math.PI, 0.945))
  cup(desk.at(0.827, 0, 0, 0.946), paper)
  chair(desk.at(-0.086, -0.843), ink, 'office')
  sofa(f.at(w / 2 - 0.636, 0.076, -half), 1.844, 'fabric #5b8173')
  planter(f.at(w / 2 - 0.573, d / 2 - 0.568), 1.631)
  const hub = f.at(0.242, 0.046)
  hub.cyl(0, H - 0.413, 0, 0.029, 0.831, trim)
  hub.cyl(0, H - 0.712, 0, 0.284, 0.224, trim)
  for (let j = 0; j < 4; j++)
    hub.box(
      0.735 * Math.sin(j * half),
      H - 0.793,
      0.735 * Math.cos(j * half),
      0.155,
      0.033,
      1.174,
      'oak #7a543e',
      j * half,
      0.075,
    )
  f.target(-0.048, d / 2 - 0.546, Math.PI + 0.236, 0.116)
}
export function academicRoom(f, w, d, H) {
  switch (f.room.kind) {
    case 'landing':
      stairs(f, w, d, H)
      break
    case 'academicLobby':
      entrance(f, w, d, H)
      break
    case 'ag-elevator':
      liftBank(f, w, d, H)
      break
    case 'ag-entry':
      f.target(0, d / 2 - 0.644, Math.PI, 0.115)
      break
    case 'ag-niche':
      niche(f, w, d, H)
      break
    case 'ag-office':
      office(f, w, d)
      break
    case 'ag-wash':
      wash(f, w, d)
      break
    case 'ag-board':
      boardRoom(f, w, d, H)
      break
    case 'ag-stock':
    case 'ag-copy':
    case 'ag-mail':
    case 'ag-pantry':
      utility(f, w, d)
      break
    case 'ag-reception':
      reception(f, w, d, H)
      break
    default:
      return false
  }
  return true
}
