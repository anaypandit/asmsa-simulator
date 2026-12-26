import { readingStack } from './library-display.js'
import { half, seed, sequence } from './model.js'
import { returnStair } from './stairs.js'
import {
  table,
  chair,
  planter,
  cabinet,
  stacks,
  sofa,
  book,
  cup,
  pendants,
  lineLight,
  computer,
  maple,
  paper,
  navy,
} from './furniture.js'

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
    panel: 'mesh #5d5e5f',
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
export function atrium(f, w, d, H) {
  hubStair(f)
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
  const palette = ['#9e9c93', '#acadab', '#73746d', '#97968a', '#808079', '#b2b680', '#c2c4b6', '#adb647']
  const nx = Math.round(w / 0.752),
    nz = Math.round(d / 0.752)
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
function readingDesk(q, span, n, computerDesk = false) {
  table(q, span, 0.713, 0.754, maple)
  sequence(-(span / 2 - 0.629), span / 2 - 0.629, n, (x, k) => {
    chair(
      q.at(x, 0.593, Math.PI + (k % 2 ? 0.072 : -0.05)),
      k % 2 ? '#474b4b' : '#395e69',
      computerDesk ? 'office' : 'chair',
    )
    if (computerDesk) computer(q.at(x, -0.149, 0, 0.755), 'Library', k === 1)
    else if (k % 2 === 0) book(q.at(x + 0.116, 0.047, 0.196, 0.756), 0.209, navy, 0.047)
    else cup(q.at(x + 0.126, -0.054, 0, 0.756), '#92734c')
  })
}
export function library(f, w, d, H) {
  hubStair(f)
  squares(f, w, d, true)
  // Glazed bay overlooking the dining pavilion. The long reading
  // aisle and the opposite glazed stair enclosure are parallel.
  readingDesk(f.at(-6.471, 0, half), 4.591, 3)
  for (let i = 0; i < 6; i++)
    for (const x of [-3.95, -0.814]) {
      const z = -4.202 + i * 1.457
      readingStack(f.at(x, z), i, x < -2 ? -1 : 1)
    }
  glass(f.at(east, 0, -half), 6.89, 3.77)
  for (const s of [-1, 1]) {
    for (const x of [-5.741, -3.758, -1.722, 0.215, 2.194, 4.19, 6.199]) spot(f, x, s * 5.037, H, 0.763)
    for (const x of [1.759, 3.583, 5.976]) spot(f, x, s * 2.922, H)
    f.light(-4.969, 3.266, s * 1.99, 3.664, 1.044)
  }
  f.target(-2.382, 5.339, Math.PI - 0.005, -0.036)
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
  pendants(f.at(-2.382, -0.612, half), H, 0.517, 3.641, 2)
  f.target(1.584, 3.778, -half - 0.734, 0.284)
}
export function libraryAnnex(f, w, d, H) {
  const n = f.room.id.startsWith('n')
  const s = n ? 1 : -1
  squares(f, w, d)
  const q = f.at(0, 0, n ? 0 : Math.PI)
  const far = q.at(0, -d / 2 + 0.352)
  const end = far.at(-s * 1.641, 0)
  stacks(end, 2.972, 2.038, 6)
  stacks(far.at(1.647 * s, 0), 2.964, 2.038, 6)
  for (const x of [-2.562, -0.131, 2.487])
    for (const z of [-4.036, -1.74, 0.534, 2.808, 4.611]) spot(q, x, z, H)
  if (n) {
    const reception = q.at(-1.391, 2.542)
    cabinet(reception, 3.334, 0.872, 0.857, 'oak #b07b4e')
    reception.box(0, 0.966, 0.346, 3.366, 0.239, 0.114, 'oak #8e572e')
    reception.box(0, 1.099, 0.33, 3.434, 0.046, 0.348, 'oak #c69b71')
    computer(reception.at(0.464, 0.072, Math.PI, 0.862), 'Library')
    chair(reception.at(0.348, -0.827), '#535b59', 'office')
    book(reception.at(-0.641, 0.337, 0.13, 1.127))
    readingDesk(q.at(-2.94, -1.486, half), 3.582, 3, true)
    stacks(q.at(1.937, -1.914), 2.124, 1.313, 4, true)
    stacks(q.at(1.937, -0.306), 2.124, 1.313, 4, true)
  } else {
    for (let j = 0; j < 3; j++) stacks(q.at(0.454, 4.118 - j * 1.624), 3.734, 1.288, 4, true)
    for (const x of [-1.723, 1.726]) {
      const t = q.at(x, -2.291)
      table(t, 1.981, 0.946, 0.748, maple)
      for (const side of [-1, 1])
        for (const dx of [-0.531, 0.531])
          chair(t.at(dx, 0.781 * side, side === 1 ? Math.PI : 0), side === 1 ? '#466073' : '#778052')
      book(t.at(0.448, -0.088, 0.257, 0.75), 0.209, navy)
    }
  }
  q.target(-0.419, 4.921, Math.PI + 0.018, 0.111)
}
