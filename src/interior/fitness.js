import { machines } from './wellness-equipment.js'
import { pong, hockey, foosball } from './game-tables.js'
import { esports, stream } from './wellness-media.js'
import { frame, half, sequence, seed } from './model.js'
import { angle, diag, ft } from './wellness.js'
import {
  chair,
  book,
  table,
  planter,
  cabinet,
  ink,
  paper,
  steel,
  navy,
  ring,
  lineLight,
} from './furniture.js'

const carbon = 'metal #35383c',
  warm = 'oak #654a3a'
const honey = '#e7b341',
  graphite = '#353638'
function at(f, x, z, a = 0) {
  return frame(f.model, x * ft, z * ft, a, 0, f.room)
}
function diagonal(f, u, v, yaw = 0) {
  return at(f, ...diag(u, v), angle + yaw)
}
function truss(f, width, top) {
  const count = Math.max(4, Math.round(width / 0.647))
  const steel = 'metal #e1e1dc'
  const depth = 0.405
  f.box(0, top - 0.038, 0, width, 0.076, 0.094, steel)
  f.box(0, top - depth, 0, width, 0.053, 0.084, steel)
  for (let i = 0; i < count; i++) {
    const u = (i / count - 0.5) * width
    const v = u + (0.5 * width) / count
    const w = u + width / count
    f.beam([u, top - 0.038, 0], [v, top - depth, 0], 0.033, steel)
    f.beam([v, top - depth, 0], [w, top - 0.038, 0], 0.033, steel)
  }
}
function column(f, H, w) {
  f.box(0, H / 2, 0, w, H, 0.434, warm)
  const n = Math.round(w / 0.362)
  for (let j = 1; j < n; j++) f.box(w * (j / n - 0.5), H / 2, 0.219, 0.011, H, 0.009, '#30251d')
  for (let i = 0; i < H - 0.01; i += 1.332) f.box(0, i, 0.218, w, 0.019, 0.012, '#342619')
  f.block(0, 0, w, 0.44, H)
}
function curvedSeat(f, color) {
  const radius = 0.948
  for (let i = -4; i <= 4; i++) {
    const a = f.at(0, 0, i * 0.202)
    a.soft(0, 0.246, radius, 0.271, 0.456, 0.643, 'fabric ' + color, 0, -0.013)
    a.soft(0, 0.566, radius + 0.184, 0.26, 0.546, 0.248, 'fabric ' + color, 0, 0.034)
    a.box(0, 0.037, radius, 0.235, 0.074, 0.42, ink)
    if (i % 2 === 0) a.block(0, radius, 0.405, 0.651, 0.874)
  }
}
function lobby(f, H) {
  const wide = (19.72 - 4.84) * ft
  const middle = 12.28
  for (const n of [7.54, 21.41, 36.83]) {
    ring(diagonal(f, middle, n), 2.124, H, H - 4.572)
    for (const k of [-1, 1]) {
      const s = diagonal(f, middle + 5.74 * k, n - 3.162)
      s.cyl(0, (4.826 + H) * 0.5, 0, 0.017, H - 4.826, ink)
      s.cyl(0, 4.841, 0, 0.259, 0.658, '#f3ede2')
      s.cyl(0, 4.535, 0, 0.266, 0.085, carbon)
      s.cyl(0, 4.486, 0, 0.199, 0.026, 'glow #fff9db')
      s.light(0, 4.462, 0, 3.261, 1.181)
    }
  }
  for (let i = 0; i < 8; i++) {
    const b = diagonal(f, middle, 2.01 + 6.339 * i)
    b.box(0, H - 0.143, 0, wide, 0.269, 0.073, '#f1eee4')
    b.box(0, H - 0.281, 0, wide + 0.05, 0.029, 0.145, '#d0ccc3')
  }
  // Two freestanding columns and a clerestory mark the tall bay.
  for (const v of [2.78, 28.01]) column(diagonal(f, 4.737, v, half), H, 1.047)
  column(diagonal(f, 19.387, 29.567, -half), H, 1.181)
  const right = diagonal(f, 19.285, 15.199, -half)
  right.box(0, 4.014, 0, 7.432, 2.901, 0.221, 'plaster #d2d1c6')
  right.box(0, 2.667, 0, 7.487, 0.181, 0.263, '#b7c4a6')
  right.box(0, 2.807, 0.126, 7.432, 0.042, 0.031, 'glow #cffa9c')
  right.label(0, 3.197, 0.117, 4.378, 0.472, 'W E L L N E S S     C E N T E R', null, '#395b41')
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * 0.717
    right.box(x, 4.397, 0.115, 0.697, 1.074, 0.019, i % 2 ? '#dad8cf' : '#d8d7cc')
  }
  const high = diagonal(f, 4.838, 23.411)
  high.box(0, 4.668, 0, 0.151, 2.186, 12.819, 'plaster #eeeae0')
  high.box(0, 5.862, 0, 0.029, 1.956, 12.817, 'view #fff')
  sequence(-6.388, 6.388, 14, (z) => high.box(0, 5.869, z, 0.159, 1.952, 0.049, 'metal #989c97'))
  for (const y of [5.618, 6.814]) high.box(0, y, 0, 0.17, 0.06, 12.828, steel)
  // Facing arcs, pedestal tables and stools on the centerline of the high bay.
  for (const [u, v, dir, hue] of [
    [11.49, 17.01, 1, '#71926c'],
    [12.47, 29.71, -1, '#a39b8b'],
  ]) {
    const seating = diagonal(f, u, v, dir * half)
    curvedSeat(seating, hue)
    table(seating, 1.024, 1.024, 0.722, paper, true)
    for (const [x, z, color] of [
      [-0.867, -0.156, '#8e8e83'],
      [0.883, -0.109, '#c0bdb6'],
      [0, -0.912, '#b1b0a9'],
    ]) {
      const stool = seating.at(x, z)
      stool.cyl(0, 0.231, 0, 0.451, 0.408, 'fabric ' + color)
      stool.cyl(0, 0.438, 0, 0.455, 0.038, 'fabric ' + color)
      stool.cyl(0, 0.039, 0, 0.412, 0.079, ink)
      stool.block(0, 0, 0.447, 0.447, 0.456)
      stool.shade(0, 0, 0.431, 0.431)
    }
  }
  pong(at(f, 69.22, 67.86, half))
  planter(diagonal(f, 17.712, 4.391), 1.35)
  const desk = diagonal(f, 4.17, 33.45, half)
  cabinet(desk, 1.662, 0.679, 0.829, warm)
  desk.box(0, 0.936, 0.312, 1.672, 0.345, 0.079, warm)
  desk.box(0, 1.116, 0.316, 1.751, 0.047, 0.274, paper)
  desk.label(0, 0.793, 0.357, 1.437, 0.133, 'A S M S A', null, paper)
  chair(desk.at(0, -0.791), '#595851', 'office')
  book(desk.at(0.437, -0.088, 0.083, 0.834), 0.239, navy)
  diagonal(f, middle, 42.82).target(0.118, 0, Math.PI - 0.021, 0.033)
}

function gym(f, H) {
  const area = at(f, 97.711, 23.937)
  for (let j = 0; j < 6; j++) truss(at(f, 98.165, 3.423 + 7.259 * j), 9.391, H)
  for (const t of [86.73, 95.773, 106.076]) {
    for (const z of [9.536, 29.581, 46.71]) lineLight(at(f, t, z, half), 4.57, H, 0.756)
  }
  machines(f)
  const back = diagonal(f, 31.846, 28.198, Math.PI)
  for (let j = -4; j <= 4; j++) {
    const q = back.at(j * 0.807, 0)
    q.box(0, 2.385, 0, 0.802, 4.766, 0.084, warm)
    q.box(0, 2.492, 0.042, 0.807, 0.016, 0.012, '#382d21')
  }
  hockey(diagonal(f, 27.24, 14.68))
  foosball(diagonal(f, 27.91, 22.01))
  const wall = diagonal(f, 22.562, 28.158, Math.PI)
  wall.box(0, 1.462, 0, 1.279, 2.924, 0.078, '#456544')
  for (const s of [-1, 1]) {
    const tap = wall.at(s * 0.294, 0.046)
    const top = s > 0 ? 0.881 : 1.017
    tap.box(0, top - 0.207, 0.12, 0.502, 0.414, 0.24, 'metal #aaaead')
    tap.soft(0, top - 0.066, 0.234, 0.498, 0.143, 0.466, 'metal #c7c5bc')
    tap.soft(0, top + 0.011, 0.224, 0.408, 0.012, 0.339, 'metal #91978e')
    tap.cyl(0.164, top + 0.067, 0.154, 0.036, 0.139, steel)
    tap.rod([0.165, top + 0.133, 0.156], [0.098, top + 0.12, 0.209], 0.026, steel)
    tap.soft(0, top - 0.063, 0.47, 0.165, 0.052, 0.017, graphite)
    tap.block(0, 0.224, 0.491, 0.471, top + 0.088)
  }
  area.target(2.459, 7.492, Math.PI + 0.117, 0.125)
}

function exercise(f, w, d, H) {
  const a = f.room.id === 'studio-2'
  sequence(-d / 2 + 0.534, d / 2 - (a ? 0.419 : 1.418), a ? 6 : 5, (z) => truss(f.at(0, z), w - 0.103, H))
  sequence(-w / 2 + 1.41, w / 2 - 1.41, 4, (x) => {
    for (const s of [-1, 1]) {
      const inset = !a && s > 0 && Math.abs(x) < 2.7 ? 0.373 : 0
      lineLight(f.at(x, s * d * 0.231 - inset / 2, half), d * 0.387 - inset, H, 0.636)
    }
  })
  // A movable acoustic divider is folded against the common wall.
  if (a) {
    for (const z of [-d / 2 + 1.248, 3.619]) {
      const b = f.at(w / 2 - 0.245, z, -half)
      for (let i = 0; i < 6; i++)
        b.box(i * 0.076 - 0.196, 1.451, 0.302, 0.062, 2.902, 0.752, '#d5c5a1', -0.051 * (i % 2))
      b.block(0, 0.274, 0.461, 0.843, 2.907)
    }
    // A10.03. Six mirror sections on the south wall below W6.
    const mirror = at(f, 16.08, 89.746, Math.PI)
    mirror.box(0, 1.277, 0, 7.743, 2.392, 0.042, steel)
    mirror.mirror(0, 1.277, 0.027, 25.25 * ft, 7.66 * ft, 6)
    const face = f.at(-w / 2 + 0.128, 0.041, half)
    for (let j = -3; j <= 3; j++) face.box(j * 0.795, 2.122, 0, 0.791, 4.245, 0.044, warm)
    for (const s of [-1, 1]) face.beam([s * 1.579, 0.112, 0.053], [0, 3.202, 0.053], 0.071, 'metal #ab9983')
    f.target(-2.518, d * 0.316, Math.PI - 0.607, 0.1)
  } else {
    machines(f)
    for (const [x, y] of [
      [35.92, 2.478],
      [59.96, 2.978],
    ]) {
      const a = at(f, x, 83.48, Math.PI)
      a.box(0, 1.452, 0, y - 0.446, 2.904, 0.051, 'plaster #d7ac60')
    }
    const lintel = at(f, 48.45, 81.395, Math.PI)
    lintel.box(0, H - 0.531, 0, 9.912, 1.05, 0.249, 'plaster #d8ab5d')
    const mirror = at(f, 64.438, 67.185, -half)
    mirror.box(0, 1.58, 0, 4.767, 3.16, 0.051, 'plaster #d2a44c')
    mirror.box(0, 1.309, 0.034, 3.705, 2.458, 0.031, steel)
    mirror.mirror(0, 1.309, 0.054, 12 * ft, 8 * ft, 3)
    f.target(3.429, 2.818, Math.PI + 0.89, 0.103)
  }
}
function wash(f, w, d) {
  const side = f.room.id === 'wash-north' ? -1 : 1
  const wall = f.at(w / 2 - 0.137, 0, -half)
  const stone = side === 1 ? '#c9923b' : '#22573c'
  const r = seed(634)
  const paint = (g, W, H) => {
    g.fillStyle = stone
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < 53; i++)
      for (let j = 0; j < 52; j++) {
        const color = Math.exp(-((j - 25) ** 2) / 42)
        g.fillStyle = r() < color ? '#e6dfcf' : stone
        g.fillRect((i * W) / 53, (j * H) / 52, W / 53 - 0.9, H / 52 - 0.9)
        g.strokeStyle = '#ddd5c061'
        g.strokeRect((i * W) / 53, (j * H) / 52, W / 53, H / 52)
      }
  }
  wall.panel(0, 1.529, 0, d - 0.085, 3.035, 'mosaic' + side, paint)
  for (const s of [-1, 1]) {
    const a = wall.at(s * 0.482, 0)
    a.box(0, 1.607, 0.013, 0.673, 0.906, 0.051, steel)
    a.box(0, 1.61, 0.047, 0.627, 0.856, 0.024, 'metal #d2d4d4')
    a.soft(0, 0.836, 0.217, 0.545, 0.227, 0.417, paper)
    a.cyl(0, 0.984, 0.086, 0.037, 0.176, steel)
    a.rod([0, 1.056, 0.087], [0, 1.056, 0.212], 0.029, steel)
    a.box(0, 0.538, 0.14, 0.276, 0.395, 0.238, paper)
    a.block(0, 0.215, 0.588, 0.433, 1.14)
  }
  wall.mirror(0, 1.61, 0.063, 1.591, 0.856, 2, 0.337)
  lineLight(wall.at(0, 0.188), 1.972, 3.041, 0.662)
  const q = f.at(-w / 2 + 0.412, 0, half)
  for (const j of [-1, 1]) {
    const p = q.at(j * 0.653, 0)
    p.cyl(0, 0.391, 0.089, 0.436, 0.059, paper, 0.607)
    p.ball(0, 0.26, 0.071, 0.419, 0.314, 0.56, paper)
    p.box(0, 0.656, -0.153, 0.137, 0.527, 0.051, steel)
    p.box(0, 1.09, 0.937, 1.231, 1.815, 0.042, '#969a98')
    p.box(0.058, 1.242, 0.964, 0.179, 0.035, 0.016, steel)
    p.block(0, 0.342, 1.224, 1.201, 2.023)
  }
  q.box(0, 1.091, 0.307, 0.04, 1.831, 1.211, '#979b97')
  f.target(-0.511, 0.035, half, 0.079)
}
function service(f, w, d, H) {
  const kind = f.room.kind
  if (kind === 'wc-washHall') {
    const a = f.at(w / 2 - 0.126, 0, -half)
    a.box(0, H / 2, 0, d - 0.105, H, 0.143, 'tile #d8d1c2')
    a.label(0, 1.684, 0.079, 1.467, 0.364, '‹   Washrooms   ›', graphite)
    f.target(-1.031, 0, half, 0.147)
  } else if (kind === 'wc-hall') {
    f.target(-w / 2 + 0.661, 0.034, half, 0.113)
    const q = f.at(-0.011, d / 2 - 0.152, Math.PI)
    q.box(0, 1.514, 0, 2.961, 1.424, 0.068, 'oak #a6814e')
    for (let j = 0; j < 7; j++) {
      q.box(
        (j - 3) * 0.375,
        1.52,
        0.048,
        0.319,
        0.483,
        0.021,
        [navy, paper, honey][j % 3],
        0,
        0,
        Math.sin(j) * 0.126,
      )
    }
  } else if (kind === 'wc-shower') {
    cabinet(f.at(-w / 2 + 0.476, -0.054, half), 0.782, 0.649, 0.854, warm)
    f.soft(-w / 2 + 0.469, 0.883, -0.056, 0.523, 0.144, 0.463, paper)
    f.box(-w / 2 + 0.123, 1.565, -0.057, 0.056, 0.821, 0.728, 'metal #c1c7c9')
    f.at(-w / 2 + 0.154, -0.057, half).mirror(0, 1.565, 0, 0.695, 0.795)
    const q = f.at(w / 2 - 0.771, d / 2 - 0.852, Math.PI)
    q.box(0, 0.037, 0, 1.287, 0.073, 1.364, 'tile #ecebe5')
    q.box(-0.617, 1.033, 0, 0.035, 2.056, 1.366, 'glass #b4d9dd')
    q.rod([0, 0.732, -0.63], [0, 1.974, -0.63], 0.022, steel)
    q.rod([0, 1.967, -0.636], [0, 1.967, -0.306], 0.032, steel)
    q.cyl(0, 1.912, -0.311, 0.162, 0.083, steel)
    q.rod([-0.572, 0.761, -0.546], [0.584, 0.761, -0.546], 0.043, steel)
    q.block(-0.617, 0, 0.044, 1.314, 2.091)
    f.target(0.249, -d / 2 + 0.551, -0.188, 0.233)
  } else if (kind === 'wc-stream') {
    stream(f)
  } else {
    const narrow = w < 2
    const along = kind === 'wc-storage' || kind === 'wc-storeroom'
    const face = kind === 'wc-storage' ? -1 : 1
    const side = f.at(
      along ? 0 : -(w / 2 - 0.359),
      along ? (d / 2 - 0.372) * face : 0,
      along ? (face > 0 ? Math.PI : 0) : half,
    )
    const length = (along ? w : d) - 0.613
    if (!along && narrow && kind === 'wc-support') {
      cabinet(f.at(w / 2 - 0.349, 0, -half), d - 0.6, 0.371, 0.946, graphite)
      f.target(-0.231, 0.389, half, 0.198)
      return
    }
    if (along) {
      const q = f.at(0, face * (d / 2 - 0.411), face > 0 ? Math.PI : 0)
      cabinet(q, length, 0.431, 0.852, warm)
    }
    const a = side.at(0, 0, 0, along ? 0.988 : 0)
    const rows = along ? 3 : 5
    for (let i = 0; i < rows; i++) {
      const y = 0.168 + i * 0.427
      a.box(0, y, 0, length, 0.055, 0.478, steel)
      sequence(-length / 2 + 0.208, length / 2 - 0.208, Math.floor(length / 0.396), (x, j) => {
        if (kind === 'wc-equipment')
          a.ball(x, y + 0.213, 0, 0.346, 0.353, 0.339, 'rubber ' + [honey, navy, paper][j % 3])
        else {
          a.box(x, y + 0.18, 0, 0.346, 0.27, 0.395, '#aaa590')
          a.box(x, y + 0.285, 0, 0.36, 0.058, 0.402, '#cfc7b3')
        }
      })
    }
    for (const s of [-1, 1]) a.box((s * length) / 2, rows * 0.217, 0, 0.038, rows * 0.453, 0.518, steel)
    if (!along) side.block(0, 0, length, 0.491, 2.18)
    f.target(0.214, face * (-d / 2 + 0.416), along ? (face > 0 ? 0 : Math.PI) : -0.18, 0.165)
  }
}
export function fitness(f, w, d, H) {
  switch (f.room.kind) {
    case 'wc-gym':
      gym(f, H)
      break
    case 'wc-lobby':
      lobby(f, H)
      break
    case 'wc-exercise':
      exercise(f, w, d, H)
      break
    case 'wc-esports':
      esports(f, H)
      break
    case 'wc-bath':
      wash(f, w, d)
      break
    default:
      service(f, w, d, H)
  }
}
