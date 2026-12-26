import { readingStack } from './library-display.js'
import { referenceDesk, studyArea } from './library-service.js'
import { half, seed, sequence } from './model.js'
import { returnStair } from './stairs.js'
import { table, chair, planter, sofa, book, cup, pendants, lineLight, paper, navy } from './furniture.js'

const metal = 'metal #44484c'
const pale = 'plaster #f6f5ee'
const warm = 'glow #fff2ca'
const pier = 'metal #626569'
// The switchback is east of the book stacks. A second opening in
// the same floor plate joins the gallery to the library below it.
// Coordinates for the cut are in the stair's own (rotated) axes.
const shaftX = 5.156,
  west = -7.045,
  east = 0.332,
  north = -4.292,
  south = 4.292
const opening = [[north, west - shaftX, south, east - shaftX]]
function hubStair(f) {
  const gallery = f.room.kind === 'gallery'
  returnStair(f.at(shaftX, 0, half), {
    w: 3.008,
    travel: 3.163,
    land: 1.368,
    steps: 11,
    rocks: true,
    mirrored: true,
    tread: 'stone #8b887f',
    panel: 'mesh #818384',
    extraFloor: gallery ? opening : [],
    extraCeiling: f.room.kind === 'library' ? opening : [],
  })
}
function spot(f, x, z, H, power = 0.66) {
  f.cyl(x, H - 0.016, z, 0.186, 0.045, 'metal #98988f')
  f.cyl(x, H - 0.044, z, 0.139, 0.023, warm)
  f.light(x, H - 0.073, z, 2.287, power)
}
function cove(f, H) {
  // A continuous half-ellipse is trimmed out of the soffit. The
  // opposite side is bounded by the edge of the stair slab.
  const cx = 2.344,
    rx = 5.861,
    rz = 3.487,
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
    if ((i + 1) % 5 === 0) q.light(0, H - 0.248, 0, 1.991, 0.704)
    // Vertical extensions use the same edge endpoints so the outer
    // ceiling has no dark seams, even from the base of the stairs.
    const y = H - 0.254
    const top = (x, z) => [x, y, z]
    f.poly([top(a, b), top(c, d), top(west, d), top(west, b)], pale)
  }
  const trim = (a, b, c, d) => f.box((a + c) / 2, H - 0.132, (b + d) / 2, c - a, 0.255, d - b, pale)
  for (const s of [-1, 1]) {
    trim(west, s < 0 ? -5.64 : rz, 7.045, s < 0 ? -rz : 5.64)
    trim(cx, s < 0 ? -rz : 1.604, 7.045, s < 0 ? -1.604 : rz)
    f.box((cx + 7.045) / 2, H - 0.121, s * 1.557, 7.045 - cx, 0.216, 0.151, pale)
    f.box(cx, H - 0.154, (s * (rz + 1.525)) / 2, 0.104, 0.188, rz - 1.525, pale)
  }
}
// A low, pale surround of river stones extends along the public side
// of the first flight in the lobby photo. Keep the seat ends, landing
// posts and the pedestrian route around the nosing separate.
function stairGarden(f) {
  const p = f.at(2.565, -2.069)
  const stone = 'stone #c7c1ad'
  p.box(0, 0.077, 0, 4.265, 0.154, 1.123, stone)
  p.box(0, 0.149, 0, 4.038, 0.031, 0.926, '#383833')
  for (const s of [-1, 1]) {
    if (s < 0) p.box(0, 0.158, s * 0.519, 4.257, 0.038, 0.099, stone)
    p.box(2.07 * s, 0.158, 0, 0.115, 0.038, 0.95, stone)
  }
  p.block(0, 0, 4.265, 1.123, 0.184)
  const rnd = seed('atrial stones')
  const shades = ['#444747', '#5e5e59', '#4e5051', '#70706c', '#3f464b']
  for (let row = 0; row < 8; row++) {
    for (let i = 0; i < 31; i++) {
      const size = 0.105 + rnd() * 0.06
      p.ball(
        (i - 15) * 0.129 + ((row % 2) - 0.5) * 0.053 + (rnd() - 0.5) * 0.064,
        0.174 + rnd() * 0.026,
        (row - 3.5) * 0.113 + (rnd() - 0.5) * 0.032,
        size,
        0.072 + rnd() * 0.037,
        size * 0.86,
        shades[Math.floor(rnd() * shades.length)],
        rnd() * Math.PI,
      )
    }
  }
  // Run the pebbles under the open risers too. The stair already
  // owns this footprint for walking and camera collision.
  const bed = f.at(2.453, -0.775)
  bed.box(0, 0.065, 0, 4.045, 0.13, 1.524, stone)
  bed.box(0.036, 0.136, -0.074, 3.936, 0.031, 1.639, '#383833')
  for (let row = 0; row < 10; row++) {
    for (let i = 0; i < 27; i++) {
      const size = 0.125 + rnd() * 0.064
      bed.ball(
        (i - 13) * 0.143 + ((row % 2) - 0.5) * 0.056 + (rnd() - 0.5) * 0.049,
        0.176 + rnd() * 0.018,
        (row - 5.09) * 0.158 + (rnd() - 0.5) * 0.043,
        size,
        0.074 + rnd() * 0.036,
        size * 0.844,
        shades[Math.floor(rnd() * shades.length)],
        rnd() * Math.PI,
      )
    }
  }
  const q = f.at(-0.225, -2.126, -half)
  sofa(q, 1.1, 'dots #417983')
  const tableEdge = q.at(-0.865, 0)
  tableEdge.box(0, 0.24, 0, 0.59, 0.483, 0.826, 'oak #734532')
  tableEdge.box(0, 0.481, 0, 0.62, 0.037, 0.838, 'oak #845239')
  tableEdge.block(0, 0, 0.621, 0.843, 0.51)
  book(tableEdge.at(-0.022, 0.115, 0.14, 0.501), 0.194, '#264b6a', 0.042)
  book(tableEdge.at(0.007, 0.118, 0.38, 0.543), 0.17, paper)
  // The clear guard meets the end of the trough.
  const pane = f.at(0.347, -2.244, half)
  pane.box(0, 0.545, 0, 1.437, 1.071, 0.021, 'glass #b5cfcb')
  pane.box(0, 0.071, 0, 1.452, 0.083, 0.074, pier)
}
export function atrium(f, w, d, H) {
  hubStair(f)
  stairGarden(f)
  cove(f, H)
  const turn = f.at(east, 0, half)
  glass(turn, 3.012, H)
  turn.box(0, H - 0.153, 0.186, 3.182, 0.288, 0.183, metal)
  turn.box(0, H - 0.027, 0.193, 3.234, 0.059, 0.301, pier)
  for (const s of [-1, 1]) {
    const q = turn.at(1.467 * s, 0.047)
    q.box(0, H / 2, 0.014, 0.132, H, 0.174, metal)
    q.box(0, 0.122, 0.041, 0.137, 0.247, 0.31, 'stone #afaca1')
  }
  for (const s of [-1, 1]) {
    // Two channels support the first return across the stone bed.
    const q = f.at(0.719, 1.421 * s)
    q.box(0, 0.928, 0, 0.128, 1.855, 0.103, metal)
    q.box(0, 0.034, 0, 0.231, 0.068, 0.241, pier)
    q.beam([0, 1.229, 0], [0.62, 1.751, 0], 0.071, metal)
    for (const x of [-5.716, -3.717, -1.73, 0.28, 2.528, 4.748, 6.338]) spot(f, x, s * 4.629, H - 0.255)
    for (const x of [-5.704, -4.237]) spot(f, x, s * 1.697, H - 0.255)
    for (const x of [-1.722, 0.933]) spot(f, x, s * 2.269, H)
    spot(f, 6.241, s * 2.286, H - 0.255)
    for (const x of [-5.756, 5.154]) {
      const surround = f.at(x, s * (d / 2 - 0.232))
      if (x < 0 && s < 0) continue
      surround.box(0, (H - 0.18) / 2, 0, 0.649, H - 0.18, 0.448, 'brick #dbb577')
      surround.box(0, 0.061, 0, 0.67, 0.122, 0.472, 'stone #726e61')
      surround.block(0, 0, 0.657, 0.465, H)
    }
    // Keep the approach from the north passage clear. The long
    // group of patterned seats looks back toward the café.
    const lounge = s === 1 ? f.at(2.456, 2.067) : f.at(-0.445, -0.072, -half)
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
    planter(f.at(5.166, s * 4.644), 1.593, 3 + s)
  }
  // Return of the serving counter, visible from the dining hall.
  f.box(-5.727, H - 0.382, -5.487, 2.56, 0.165, 0.264, 'plaster #e5dec6')
  f.box(-5.727, H - 0.478, -5.49, 2.521, 0.025, 0.182, 'glow #fbf1d9')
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
      if (well && b + d / nz > -1.549 && b < 1.549 && a + w / nx > 0.579 && a < shaftX + 0.005) continue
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
    q.box(x, h / 2, 0.052, 0.023, h, 0.027, pier)
  })
  if (low) q.box(0, 1.068, 0, w, 0.047, 0.067, metal)
  q.block(0, 0, w, 0.115, h, 0, -0.31, 'rail')
}
function readingDesk(q, span, n) {
  table(q, span, 0.713, 0.754, '#d6d5cd')
  sequence(-(span / 2 - 0.629), span / 2 - 0.629, n, (x, k) => {
    chair(q.at(x, 0.593, Math.PI + (k % 2 ? 0.072 : -0.05)), k % 2 ? '#474b4b' : '#395e69', 'chair')
    if (k % 2 === 0) book(q.at(x + 0.116, 0.047, 0.196, 0.756), 0.209, navy, 0.047)
    else cup(q.at(x + 0.126, -0.054, 0, 0.756), '#92734c')
  })
}
export function library(f, w, d, H) {
  hubStair(f)
  squares(f, w, d, true)
  // Glazed bay overlooking the dining pavilion. The long reading
  // aisle and the opposite glazed stair enclosure are parallel.
  readingDesk(f.at(-6.471, 0, half), 4.591, 3)
  for (let i = 0; i < 5; i++)
    for (const x of [-3.958, -0.911]) {
      const z = -4.165 + i * 1.495
      readingStack(f.at(x, z), i, x < -2 ? -1 : 1, 2.124)
    }
  glass(f.at(east, 0, -half), 6.89, 3.77)
  for (const s of [-1, 1]) {
    for (const x of [-5.741, -3.758, -1.722, 0.215, 2.194, 4.19, 6.199]) spot(f, x, s * 5.037, H, 0.763)
    for (const x of [1.759, 3.583, 5.976]) spot(f, x, s * 2.922, H)
    f.light(-4.969, 3.266, s * 1.99, 3.664, 1.044)
  }
  f.target(-2.434, 5.498, Math.PI - 0.005, 0.049)
}
export function gallery(f, w, d, H) {
  hubStair(f)
  const span = east - west,
    cx = (west + east) / 2
  f.block(cx, 0, span, south - north, 1.161, 0, 0, 'void')
  glass(f.at(east, 0, -half), south - north, H, true)
  for (const s of [-1, 1]) {
    // Plaster spandrels on the short sides, with a wash of indirect
    // light along the shelf on the library side.
    const g = f.at(cx, s * south, s > 0 ? Math.PI : 0)
    g.box(0, (H - 0.031) / 2, 0, span, H + 0.031, 0.158, 'plaster #f0ede2')
    g.box(0, -0.163, 0, span, 0.336, 0.221, metal)
    g.box(0, -0.341, 0.018, span, 0.039, 0.309, pier)
    g.box(0, -0.066, 0.052, span, 0.024, 0.224, warm)
    g.box(0, 0.092, 0.138, span, 0.105, 0.19, 'plaster #e6dfce')
    g.block(0, 0, span, 0.172, H, 0, -0.294, 'rail')
    for (const x of [-1.835, 1.835]) {
      for (let j = -5; j <= 5; j++) g.box(x + 0.094 * j, -0.199, 0.114, 0.042, 0.118, 0.033, '#1e272c')
      g.light(x, 0.092, 0.216, 3.439, 0.816)
    }
    lineLight(f.at(0.153, s * 4.992), 10.615, H, 0.151)
    for (const x of [1.726, 3.757, 5.878]) spot(f, x, s * 2.941, H)
    sofa(f.at(3.717, s * 4.94, s > 0 ? Math.PI : 0), 2.678, 'fabric #516565')
    planter(f.at(5.793, s * 4.72), 1.565)
  }
  const side = f.at(west + 0.166, 0, half)
  side.box(0, -0.161, 0.011, 8.587, 0.349, 0.208, metal)
  side.box(0, 0.112, 0.017, 8.549, 0.052, 0.273, 'glow #ffefc6')
  side.box(0, 0.086, 0.132, 8.587, 0.101, 0.167, pier)
  for (let j = -2; j <= 2; j++) {
    side.box(j * 1.711, 0.068, 0.061, 0.288, 0.137, 0.258, 'metal #777a79')
    side.light(j * 1.711, 0.218, 0.15, 2.682, 0.655)
  }
  for (const x of [-5.9, -0.913]) for (const z of [-3.548, -1.186, 1.186, 3.548]) spot(f, x, z, H)
  pendants(f.at(-2.842, -2.154, half), H, 0.495, 3.187, 2)
  f.target(1.584, 3.778, -half - 0.734, 0.284)
}
export function libraryAnnex(f, w, d, H) {
  const n = f.room.id.startsWith('n')
  squares(f, w, d)
  const q = f.at(0, 0, n ? 0 : Math.PI)
  for (const x of [-2.019, -0.029, 2.019])
    for (const z of [-4.796, -2.416, -0.066, 2.381, 4.677]) spot(q, x, z, H)
  if (n) referenceDesk(q, w, d)
  else studyArea(q, w, d)
}
