import { readingStack } from './library-display.js'
import { diningSoffit } from './reading-bay.js'
import { referenceDesk, studyArea } from './library-service.js'
import { half, seed, sequence } from './model.js'
import { riverBed } from './stairs.js'
import { east, west, north, south, shaftX, turnX, hubStair, insideWell } from './library-well.js'
import {
  table,
  chair,
  planter,
  sofa,
  book,
  cup,
  pendants,
  lineLight,
  paper,
  navy,
  print,
  steel,
} from './furniture.js'

const metal = 'metal #44484c'
const pale = 'plaster #f6f5ee'
const warm = 'glow #fff2ca'
const pier = 'metal #626569'
const coveCenter = turnX - 0.046
function spot(f, x, z, H, power = 0.66) {
  f.cyl(x, H - 0.016, z, 0.186, 0.045, 'metal #98988f')
  f.cyl(x, H - 0.044, z, 0.139, 0.023, warm)
  f.light(x, H - 0.073, z, 2.287, power)
}
function cove(f, H) {
  // A continuous half-ellipse is trimmed out of the soffit. The
  // opposite side is bounded by the edge of the stair slab.
  const cx = coveCenter,
    rx = 5.148,
    rz = 3.193,
    n = 38
  const p = (i) => [cx - rx * Math.sin((i * Math.PI) / n), rz * Math.cos((i * Math.PI) / n)]
  for (let i = 0; i < n; i++) {
    const [a, b] = p(i),
      [c, d] = p(i + 1)
    const q = f.at((a + c) / 2, (b + d) / 2, Math.atan2(b - d, c - a))
    const l = Math.hypot(c - a, d - b)
    q.box(0, H - 0.143, 0, l + 0.017, 0.224, 0.139, 'plaster #f0e9d9')
    q.box(0, H - 0.139, 0.09, l + 0.014, 0.076, 0.075, warm)
    q.box(0, H - 0.246, 0.139, l + 0.017, 0.035, 0.044, warm)
    q.box(0, H - 0.245, -0.009, l + 0.04, 0.031, 0.303, 'plaster #f4f0e2')
    if ((i + 1) % 5 === 0) q.light(0, H - 0.303, 0.167, 1.991, 0.704)
    // Vertical extensions use the same edge endpoints so the outer
    // ceiling has no dark seams, even from the base of the stairs.
    const y = H - 0.254
    const top = (x, z) => [x, y, z]
    f.poly([top(a, b), top(c, d), top(west, d), top(west, b)], pale)
  }
  const trim = (a, b, c, d) => f.box((a + c) / 2, H - 0.132, (b + d) / 2, c - a, 0.255, d - b, pale)
  for (const s of [-1, 1]) {
    trim(west, s < 0 ? -5.64 : rz, 7.045, s < 0 ? -rz : 5.64)
    trim(shaftX + 0.005, s < 0 ? -rz : 1.549, 7.045, s < 0 ? -1.549 : rz)
    f.box(cx, H - 0.154, (s * (rz + 3.086)) / 2, 0.104, 0.188, rz - 3.086, pale)
    // Slender, recessed air slots run parallel to the steel stair.
    for (const x of [-1.96, 2.363]) {
      const g = f.at(x, s * 3.729, 0, H - 0.261)
      g.box(0, -0.003, 0, 2.53, 0.012, 0.162, '#353535')
      for (let j = -3; j <= 3; j++) g.box(0, -0.011, j * 0.026, 2.54, 0.012, 0.009, steel)
      for (const k of [-1, 1]) g.box(1.269 * k, -0.013, 0, 0.013, 0.01, 0.172, steel)
    }
  }
}

function lobbyFinishes(f, H) {
  // A broad olive inset returns around the seating and the stone bed.
  // The photograph shows the curved join, not its full plan dimensions.
  const ring = (y, inset) =>
    Array.from({ length: 72 }, (_, i) => {
      const a = (i * Math.PI) / 36
      return [coveCenter - 0.087 + (5.89 - inset) * Math.cos(a), y, (3.744 - inset) * Math.sin(a)]
    })
  f.poly(ring(0.002, 0), '#8e8263')
  f.poly(ring(0.004, 0.018), 'sealed #817b5a')

  // Low returns beyond the dining beam face each other across the
  // passage. Set the light into the vertical lip, clear of the header.
  for (const s of [-1, 1]) {
    const angle = s < 0 ? 0 : 0.069
    const q = f.at(-1.992, s < 0 ? -5.278 : 5.025, angle)
    const span = 7.522
    const bottom = 2.511
    q.box(0, (H + bottom) / 2, 0, span, H - bottom, 0.508, pale)
    q.box(0, bottom + 0.035, -s * 0.086, span + 0.012, 0.07, 0.687, 'plaster #eee9d9')
    q.box(0, bottom + 0.132, -s * 0.257, span - 0.136, 0.109, 0.027, 'glow #fff2cb')
    q.block(0, -s * 0.086, span, 0.687, H, 0, bottom, 'soffit')
    for (let j = -1; j <= 1; j++) {
      q.light(j * 2.486, bottom + 0.143, -s * 0.39, 2.265, 0.619)
      spot(q, j * 2.486, -s * 0.021, bottom, 0.418)
    }
  }
  // Buff masonry and a framed picture flank the opening to the tower.
  const wall = f.at(6.944, 3.49, -half)
  wall.box(0, 1.631, 0, 3.846, 3.021, 0.059, 'brick #e2be8d')
  print(wall.at(-0.412, 0.05, 0, 1.578), 1.146, 0.826, 1)
}
// A low, pale surround of river stones extends along the public side
// of the first flight in the lobby photo. Keep the seat ends, landing
// posts and the pedestrian route around the nosing separate.
function stairGarden(f) {
  const p = f.at(2.565, -2.069)
  const stone = 'stone #c7c1ad'
  p.box(0, 0.077, 0, 4.265, 0.154, 1.123, stone)
  p.box(0, 0.149, 0.027, 3.952, 0.031, 0.898, '#383833')
  for (const s of [-1, 1]) {
    p.box(2.05 * s, 0.172, 0.072, 0.164, 0.048, 0.979, stone)
  }
  p.box(0, 0.172, -0.489, 4.264, 0.048, 0.144, stone)
  p.box(0, 0.15, -0.562, 4.26, 0.012, 0.008, pier)
  p.block(0, 0, 4.265, 1.123, 0.184)
  riverBed(p.at(0, 0.027), 3.936, 0.897, 0.178, 'atrial stones')
  // Run the pebbles under the open risers too. The stair already
  // owns this footprint for walking and camera collision.
  const bed = f.at(2.453, -0.775)
  bed.box(0, 0.065, 0, 4.045, 0.13, 1.524, stone)
  bed.box(0.036, 0.136, -0.074, 3.936, 0.031, 1.639, '#383833')
  riverBed(bed.at(0.036, -0.074), 3.936, 1.639, 0.161, 'below the stair')
  const q = f.at(-0.225, -2.126, -half)
  sofa(q, 1.1, 'dots #417983')
  const tableEdge = q.at(-0.865, 0)
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) tableEdge.cyl(0.243 * s, 0.053, 0.357 * t, 0.034, 0.106, steel)
    tableEdge.box(0.288 * s, 0.28, 0, 0.034, 0.379, 0.823, 'oak #734532')
  }
  tableEdge.box(0, 0.104, 0, 0.607, 0.03, 0.826, 'oak #704431')
  tableEdge.box(0, 0.278, -0.391, 0.554, 0.354, 0.037, 'oak #653a2d')
  tableEdge.box(0, 0.481, 0, 0.62, 0.037, 0.838, 'oak #845239')
  tableEdge.block(0, 0, 0.621, 0.843, 0.51)
  book(tableEdge.at(-0.022, 0.115, 0.14, 0.501), 0.194, '#264b6a', 0.042)
  book(tableEdge.at(0.007, 0.118, 0.38, 0.543), 0.17, paper)
  book(tableEdge.at(-0.073, -0.194, -0.097, 0.501), 0.218, '#853327', 0.027)
  book(tableEdge.at(-0.059, -0.179, -0.22, 0.53), 0.192, '#d9cda0', 0.019)
  // The clear guard meets the end of the trough.
  const pane = f.at(0.347, -2.244, half)
  pane.box(0, 0.545, 0, 1.437, 1.071, 0.021, 'glass #b5cfcb')
  pane.box(0, 0.057, 0, 1.452, 0.114, 0.074, steel)
  pane.block(0, 0, 1.452, 0.074, 1.081, 0, 0, 'rail')
}
export function atrium(f, w, d, H) {
  hubStair(f)
  stairGarden(f.at(east - 0.332, 0))
  cove(f, H)
  lobbyFinishes(f, H)
  const turn = f.at(east, 0, half)
  glass(turn, 3.012, H)
  turn.box(0, H - 0.153, 0.186, 3.182, 0.288, 0.183, metal)
  turn.box(0, H + 0.151, 0.136, 6.425, 0.349, 0.111, 'metal #4b4d51')
  turn.box(0, H + 0.315, 0.128, 6.443, 0.027, 0.197, pier)
  // The continuous header runs over the landing posts.
  for (const i of [-1, 1]) {
    turn.box(i * 2.382, H - 0.057, 0.117, 1.658, 0.349, 0.134, 'plaster #e9e5da')
    turn.box(i * 1.491, H + 0.047, 0.204, 0.173, 0.593, 0.089, metal)
  }
  turn.box(0, H - 0.027, 0.193, 3.234, 0.059, 0.301, pier)
  for (const s of [-1, 1]) {
    const q = turn.at(1.467 * s, 0.047)
    q.box(0, H / 2, 0.014, 0.132, H, 0.174, metal)
    q.box(0, 0.122, 0.041, 0.137, 0.247, 0.31, 'stone #afaca1')
  }
  for (const s of [-1, 1]) {
    // Two channels support the first return across the stone bed.
    const q = f.at(turnX + 0.094, 1.421 * s)
    q.box(0, 0.928, 0, 0.128, 1.855, 0.103, metal)
    q.box(0, 0.034, 0, 0.231, 0.068, 0.241, pier)
    q.beam([0, 1.229, 0], [0.62, 1.751, 0], 0.071, metal)
    for (const x of [-5.329, -3.717, -1.73, 0.28, 2.528, 4.748, 6.338])
      spot(f, x, s * (x < 2 ? 4.154 : 4.629), H - 0.255)
    for (const x of [-5.322, -4.237]) spot(f, x, s * 1.697, H - 0.255)
    for (const x of [-1.722, 0.72]) spot(f, x, s * 2.269, H)
    spot(f, 6.241, s * 2.286, H - 0.255)
    for (const x of [-4.742, 5.154]) {
      if (x < 0 && s < 0) continue
      const surround = f.at(x, s * (d / 2 - (x < 0 ? 0.345 : 0.311)))
      const height = x < 0 ? diningSoffit : H - 0.259
      surround.box(0, height / 2, 0, 0.649, height, 0.448, 'brick #dbb577')
      surround.box(0, 0.061, 0, 0.67, 0.122, 0.472, 'stone #726e61')
      surround.block(0, 0, 0.657, 0.465, height)
    }
    // Keep the approach from the north passage clear. The long
    // group of patterned seats looks back toward the café.
    const lounge = s === 1 ? f.at(3.007, 2.067) : f.at(0.121, -0.072, -half)
    for (const i of [-1, 1]) {
      const offset = s === 1 ? 1.23 : 0.903
      sofa(lounge.at(i * offset, 0), s === 1 ? 1.75 : 1.089, 'dots #3d6f78')
      table(lounge.at(i * offset, 0.969), s === 1 ? 1.123 : 0.828, 0.461, 0.406, 'oak #82543a')
      book(lounge.at(i * offset, 1.019, 0.067, 0.407), 0.192, i === 1 ? navy : paper)
    }
    const block = lounge.at(0, -0.003)
    block.box(0, 0.279, 0, 0.623, 0.558, 0.74, 'oak #72442e')
    block.box(0, 0.544, 0, 0.664, 0.054, 0.766, 'oak #8a5033')
    block.block(0, 0, 0.632, 0.753, 0.567)
    planter(f.at(s < 0 ? 3.901 : 5.166, s * 4.728), 1.392, 3 + s)
  }
  f.target(5.286, -3.118, -1.097, -0.104)
}
// Tiles run through both reading bays and stop at the stair cutout.
function squares(f, w, d, well = false) {
  const rnd = seed(f.room.id)
  const palette = [
    '#9e9c93',
    '#acadab',
    '#44413c',
    '#827f75',
    '#6e716d',
    '#a2aa77',
    '#c2c4b6',
    '#b5bd41',
    '#8d8e89',
    '#aca99b',
    '#413e39',
  ]
  const nx = Math.round(w / 0.597),
    nz = Math.round(d / 1.157)
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const color = palette[Math.floor(rnd() * palette.length)]
      const a = (i * w) / nx - w / 2,
        b = (j * d) / nz - d / 2
      if (
        well &&
        a < shaftX + 0.005 &&
        a + w / nx > turnX - 0.046 &&
        insideWell(Math.max(a, turnX - 0.046), Math.max(b, Math.min(0, b + d / nz)))
      )
        continue
      f.box(a + w / nx / 2, 0.003, b + d / nz / 2, w / nx - 0.002, 0.006, d / nz - 0.002, 'carpet ' + color)
    }
}
function glass(q, w, h, low = false) {
  q.box(0, h / 2, 0, w, h, 0.017, 'glass #b7cad6')
  q.box(0, -0.154, 0, w, 0.332, 0.158, metal)
  for (const y of [0.065, h - 0.562, h - 0.052]) q.box(0, y, 0, w, 0.064, 0.098, metal)
  const count = Math.ceil(w / 1.263)
  sequence(-w / 2, w / 2, count + 1, (x) => {
    q.box(x, h / 2, 0, 0.047, h, 0.102, metal)
    for (const side of [-1, 1]) q.box(x, h / 2, side * 0.052, 0.034, h, 0.027, 'metal #8f9495')
  })
  if (low) q.box(0, 1.068, 0, w, 0.047, 0.067, metal)
  q.block(0, 0, w, 0.115, h, 0, -0.31, 'rail')
}
function readingDesk(q, span, n) {
  table(q, span, 0.59, 0.754, '#d6d5cd')
  sequence(-(span / 2 - 0.629), span / 2 - 0.629, n, (x, k) => {
    chair(q.at(x, 0.536, Math.PI + (k % 2 ? 0.072 : -0.05)), k % 2 ? '#474b4b' : '#395e69', 'chair')
    if (k % 2 === 0) book(q.at(x + 0.116, 0.047, 0.196, 0.756), 0.209, navy, 0.047)
    else cup(q.at(x + 0.126, -0.054, 0, 0.754), '#92734c')
  })
}

// The paired wood panels in the dining and library photographs are at
// the north end of the low reading bay. Allow for a shallow cabinet,
// with space behind it for the return to the desk.
function studyCabinet(q, w, h) {
  q.box(0, h / 2, 0, w, h, 0.317, 'plaster #e8e2ce')
  q.box(0, 1.091, 0.169, w - 0.168, 2.182, 0.055, metal)
  q.box(0, 0.071, 0.179, w - 0.1, 0.142, 0.051, pier)
  for (const s of [-1, 1]) {
    const x = (s * (w - 0.236)) / 4
    q.box(x, 1.132, 0.195, (w - 0.244) / 2, 2.007, 0.042, 'oak #a3623b')
    q.cyl(s * 0.068, 1.046, 0.26, 0.017, 0.193, steel)
    for (const y of [0.973, 1.121]) q.cylinder(s * 0.068, y, 0.239, 0.018, 0.055, 0.018, steel, 0, half)
  }
  q.block(0, 0.025, w, 0.368, h)
}
function studySoffit(f) {
  // In the photograph from the café the reading desks have a low
  // white ceiling. The reverse angle shows its steel edge, and a
  // row of small lamps washing the wall beneath the high windows.
  const bottom = 2.561,
    depth = 2.186,
    top = 3.77
  const s = f.at(west, 0, half)
  const w = 2 * south
  s.box(0, (top + bottom) / 2, depth / 2, w, top - bottom, depth, pale)
  s.block(0, depth / 2, w, depth, top, 0, bottom, 'soffit')
  studyCabinet(f.at(west + 1.137, -4.243), 2.018, bottom)
  for (const z of [0.512, 1.738])
    for (const x of [-3.47, -1.161, 1.161, 3.47]) {
      s.cyl(x, bottom - 0.003, z, 0.147, 0.012, metal)
      s.cyl(x, bottom - 0.01, z, 0.103, 0.011, warm)
      s.light(x, bottom - 0.044, z, 1.807, 0.403)
    }
  s.box(0, 3.188, depth + 0.026, w, 0.317, 0.076, metal)
  for (const h of [3.029, 3.343]) s.box(0, h, depth + 0.005, w, 0.027, 0.203, pier)
  s.box(0, 3.467, depth + 0.228, w, 0.031, 0.074, steel)
  s.box(0, 3.449, depth + 0.241, w, 0.015, 0.063, warm)
  for (let i = -3; i <= 3; i++) {
    const x = i * 1.319
    s.box(x, 3.449, depth + 0.026, 0.145, 0.173, 0.058, pier)
    s.box(x, 3.467, depth + 0.138, 0.052, 0.026, 0.171, steel)
    s.light(x, 3.495, depth + 0.259, 1.683, 0.526)
  }
  // A deeper lintel over the aisle conceals the slab and vent face.
  const left = west + depth
  for (const side of [-1, 1]) {
    const beam = f.at((left + east) / 2, side * (south - 0.033))
    const span = east - left
    beam.box(0, 3.249, 0, span, 0.932, 0.242, pale)
    beam.block(0, 0, span, 0.242, 3.77, 0, 2.783, 'soffit')
    beam.box(0, 3.255, 0, span, 0.298, 0.282, metal)
    for (const h of [3.1, 3.418]) beam.box(0, h, 0, span, 0.027, 0.367, pier)
    beam.box(0, 2.988, 0, 1.611, 0.243, 0.289, pale)
    for (const k of [-1, 1]) {
      const u = k * (span / 4 + 0.394)
      beam.box(u, 2.953, 0, span / 2 - 0.868, 0.228, 0.261, '#545450')
      for (let j = -2; j <= 2; j++) beam.box(u, 2.953 + j * 0.038, 0, span / 2 - 0.891, 0.012, 0.277, metal)
    }
  }
}
export function library(f, w, d, H) {
  hubStair(f)
  squares(f, w, d, true)
  // Glazed bay overlooking the dining pavilion. The long reading
  // aisle and the opposite glazed stair enclosure are parallel.
  readingDesk(f.at(-6.63, 0, half), 4.591, 3)
  studySoffit(f)
  for (let i = 0; i < 5; i++)
    for (const sign of [-1, 1]) {
      // Keep a straight central aisle. The runs against the glass can
      // extend farther than the ones opposite the reading chairs.
      const z = -3.383 + i * 1.432
      const width = sign > 0 ? 2.832 : i === 4 ? 2.682 : 2.124
      readingStack(f.at(-2.592 + sign * (0.503 + width * 0.5), z), i, sign, width)
    }
  glass(f.at(east, 0, -half), south - north, 3.77)
  for (const s of [-1, 1]) {
    for (const x of [-5.741, -3.758, -1.722, 0.215, 2.194, 4.19, 6.199]) spot(f, x, s * 5.037, H, 0.763)
    for (const x of [1.759, 3.583, 5.976]) spot(f, x, s * 3.604, H)
    f.light(-4.554, 3.401, s * 1.99, 3.664, 1.044)
  }
  f.target(-2.58, 5.404, Math.PI - 0.005, 0.049)
}
export function gallery(f, w, d, H) {
  hubStair(f)
  f.block((west + east) / 2, 0, east - west, south - north, 1.161, 0, 0, 'void')
  const wallFace = west + 0.103
  const span = east - wallFace,
    cx = (wallFace + east) / 2
  glass(f.at(east, 0, -half), south - north, H, true)
  for (const s of [-1, 1]) {
    // Plaster spandrels on the short sides, with a wash of indirect
    // light along the shelf on the library side.
    const g = f.at(cx, s * south, s > 0 ? Math.PI : 0)
    g.box(0, (H - 0.031) / 2, 0, span, H + 0.031, 0.158, 'plaster #f0ede2')
    g.box(0, -0.163, 0, span, 0.336, 0.221, metal)
    g.box(0, -0.341, 0.018, span, 0.039, 0.309, pier)
    g.box(0, 0.092, 0.138, span, 0.105, 0.19, 'plaster #e6dfce')
    g.box(0, 0.067, 0.259, span, 0.04, 0.084, steel)
    g.box(0, 0.04, 0.27, span, 0.018, 0.057, warm)
    g.block(0, 0, span, 0.172, H, 0, -0.294, 'rail')
    for (const x of [-1.835, 1.835]) {
      for (let j = -5; j <= 5; j++) g.box(x + 0.094 * j, -0.199, 0.114, 0.042, 0.118, 0.033, '#1e272c')
      g.light(x, 0.015, 0.277, 3.439, 0.816)
    }
    lineLight(f.at(0.153, s * 4.992), 10.615, H, 0.151)
    for (const x of [1.726, 3.757, 5.878]) spot(f, x, s * 2.941, H)
  }
  // The dark paired beams along the high ceiling turn at the ends.
  for (const [x, s] of [
    [west + 0.328, 1],
    [east - 1.755, -1],
  ]) {
    f.box(x, H - 0.197, 0, 0.085, 0.387, 2 * south, metal)
    for (const drop of [0.043, 0.367]) f.box(x, H - drop, 0, 0.222, 0.042, 2 * south, pier)
    f.box(x + s * 0.112, H - 0.082, 0, 0.125, 0.093, 2 * south, 'plaster #e4e4db')
  }
  for (const s of [-1, 1]) f.box(east - 0.852, H - 0.277, s * (south - 0.046), 1.72, 0.22, 0.135, metal)
  const side = f.at(west + 0.166, 0, half)
  side.box(0, -0.161, 0.011, 8.587, 0.349, 0.208, metal)
  side.box(0, 0.112, 0.046, 8.549, 0.052, 0.215, 'glow #ffefc6')
  side.box(0, 0.086, 0.132, 8.587, 0.101, 0.167, pier)
  for (let j = -2; j <= 2; j++) {
    side.box(j * 1.711, 0.068, 0.061, 0.288, 0.137, 0.258, 'metal #777a79')
    side.light(j * 1.711, 0.218, 0.15, 2.682, 0.655)
  }
  // Both rows sit between the flanges of the high steel beams.
  for (const x of [-5.237, -1.43]) for (const z of [-3.548, -1.186, 1.186, 3.548]) spot(f, x, z, H)
  pendants(f.at(-3.121, -0.326, half), H, 0.349, 4.454, 2)
  f.target(1.584, 3.778, -half - 0.734, 0.284)
}
export function libraryAnnex(f, w, d, H) {
  const n = f.room.id.startsWith('n')
  squares(f, w, d)
  const q = f.at(0, 0, n ? 0 : Math.PI)
  // The library photographs show rectangular recessed panels between
  // T-bars over the outer ends, with a different ceiling by the stair.
  const sx = w / 10,
    sz = d / 8
  for (let i = 1; i < 10; i++) q.box((i - 5) * sx, H - 0.007, 0, 0.019, 0.014, d, 'metal #c8c7c0')
  for (let j = 1; j < 8; j++) q.box(0, H - 0.009, (j - 4) * sz, w, 0.012, 0.019, 'metal #c8c7c0')
  for (const i of [1, 4, 8])
    for (const j of [0, 2, 4, 6]) {
      const p = q.at((i - 4.5) * sx, (j - 3.5) * sz)
      p.box(0, H - 0.015, 0, sx - 0.014, 0.032, sz - 0.014, 'metal #bdc1bf')
      p.box(0, H - 0.035, 0, sx - 0.069, 0.013, sz - 0.07, 'glow #fff9e6')
      p.light(0, H - 0.064, 0, 2.631, 0.789)
    }
  if (n) referenceDesk(q, w, d)
  else studyArea(q, w, d)
}
