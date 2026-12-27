import { local, world, segmentBox } from './layout.js'
import { treadFinish } from './pavement-finish.js'

// The rise between the Pine Street lobby and the flagpoles is about
// 4.3 m. A two-flight stair is an interpretation of this steep strip.
// Share all edges between the model, player height and rail collisions.
const left = -2.9,
  right = -0.79,
  bottom = 44.81,
  top = 35.53,
  low = -4.502,
  high = -0.212
const rise = (high - low) / 26,
  pitch = 0.331
const half = (high + low) / 2
const run = 12 * pitch,
  lowerEnd = bottom - run,
  upperStart = top + run
const runs = [
  [bottom, lowerEnd, low, half],
  [upperStart, top, half, high],
]
export const courtApproach = [[bottom, 45.735, low]]
for (const [from, to, start, end] of runs) {
  for (let i = 0; i < 12; i++)
    courtApproach.push([from - (i + 1) * pitch, from - i * pitch, start + (i + 1) * rise])
  courtApproach.push([to === top ? 34.94 : upperStart, to, end])
}

export function courtStair(x, z) {
  if (x < left || x > right) return null
  for (const [a, b, y] of courtApproach) if (z >= a && z <= b) return y
  return null
}
export function stairBank(x, z, base, deck) {
  const edge = Math.max(left - x, x - right)
  const mix = Math.max(0, Math.min(1, (1.27 - edge) / 1.06, (z - 33.31) / 1.57, (46.95 - z) / 1.24))
  if (!mix) return base
  const level =
    z > lowerEnd
      ? low + (half - low) * Math.min(1, Math.max(0, (bottom - z) / run))
      : half + (high - half) * Math.min(1, Math.max(0, (upperStart - z) / run))
  const recess = deck
    ? 0
    : 0.17 * Math.max(0, Math.min(1, (z - 35.09) / 0.37, (45.16 - z) / 0.44, (0.58 - edge) / 0.36))
  return base + (level - recess - base) * mix
}

const rails = [left + 0.09, right - 0.09]
export const courtHandrails = rails.flatMap((x) => [
  segmentBox([x, bottom + 0.19], [x, lowerEnd], 0.059, half - low + 1.03, low),
  segmentBox([x, lowerEnd], [x, upperStart], 0.059, 1.03, half),
  segmentBox([x, upperStart], [x, top - 0.16], 0.059, high - half + 1.03, half),
])
export function drawCourtStair(G) {
  for (const [a, b, y] of courtApproach) {
    G.box(left, right, a, b, 206 + y - 0.86, 206 + y - 0.046, '#ab9f8e', treadFinish)
    G.box(left - 0.012, right + 0.012, a, b + 0.015, 206 + y - 0.046, 206 + y, '#c6bfb3', treadFinish)
    if (b <= bottom)
      G.box(left + 0.036, right - 0.036, b - 0.044, b - 0.008, 206 + y, 206 + y + 0.003, '#817e74')
  }
  for (const x of rails) {
    const metal = '#434e54'
    const bar = (a, y, b, h, w = 0.046) => G.bar([x, a, 206 + y], [x, b, 206 + h], w, metal, 'cyl')
    const knots = [
      [bottom + 0.19, low],
      [bottom, low],
      [lowerEnd, half],
      [upperStart, half],
      [top, high],
      [top - 0.16, high],
    ]
    for (let i = 1; i < knots.length; i++) {
      const [a, y] = knots[i - 1],
        [b, h] = knots[i]
      for (const k of [0.51, 0.97]) bar(a, y + k, b, h + k)
      if (i === 1 || i === 5) continue
      const n = i === 3 ? 1 : 3
      for (let j = 0; j <= n; j++) {
        if (j === 0 && i !== 2) continue
        const at = a + ((b - a) * j) / n,
          level = y + ((h - y) * j) / n
        bar(at, level - 0.175, at, level + 0.982, 0.053)
      }
    }
    for (const [z, y] of [knots[0], knots.at(-1)]) bar(z, y + 0.51, z, y + 0.97)
  }
}

// At the end of the north wing a short diagonal path changes height by
// about 1.25 m in the scan. The exact nosings are unresolved. Align the
// flight with the part of the path between the two entrance aprons.
export const northAxis = { x: -83.4, z: -25.23, a: Math.atan2(0.93, 0.37) }
const upper = 7.118,
  lower = 5.85,
  span = 2.38,
  delta = (upper - lower) / 8
const nose = (i) => span * (i / 7 - 0.5)
export const northTreads = Array.from({ length: 9 }, (_, i) => [
  i === 0 ? -2.035 : nose(i - 1),
  i === 8 ? 2.035 : nose(i),
  upper - i * delta,
])
export function northSteps(x, z) {
  const [u, v] = local(northAxis, x, z)
  if (Math.abs(v) > 0.964) return null
  for (const [a, b, h] of northTreads) if (u >= a && u < b) return h
  return null
}
export function northBank(x, z, base, deck) {
  const [u, v] = local(northAxis, x, z)
  // The last landing cuts diagonally across the terrain cells. Carry
  // its grade a little beyond both corners before returning to the bank.
  const weight = Math.max(0, Math.min(1, (3.51 - Math.abs(u)) / 0.86, (2.17 - Math.abs(v)) / 0.64))
  const y = upper - (upper - lower) * Math.max(0, Math.min(1, 0.5 + u / span))
  const recess = deck
    ? 0
    : 0.014 + 0.191 * Math.max(0, Math.min(1, (1.83 - Math.abs(u)) / 0.42, (1.3 - Math.abs(v)) / 0.59))
  return base + weight * (y - recess - base)
}
// Recess the terrain only slightly at the ends. A full tread of depth
// here creates a false step across the last half-metre cell of the walk.
export function landingRecess(x, z, y) {
  if (y === low && z > bottom && z <= 45.735 && x >= left && x <= right) return 0.034
  if (y === high && z >= 34.94 && z <= top && x >= left && x <= right) return 0.054
  if ((y === upper || y === lower) && x > -86 && x < -81 && z > -28 && z < -22) return 0.029
  return 0.15
}
const sides = [-0.872, 0.872]
export const northHandrails = sides.map((v) =>
  segmentBox(world(northAxis, -1.53, v), world(northAxis, 1.53, v), 0.054, upper - lower + 1.04, lower),
)
export function drawNorthStair(F) {
  for (const [a, b, h] of northTreads) {
    F.box(a, b, -0.966, 0.966, 206 + h - 0.66, 206 + h - 0.04, '#ae9f8c', treadFinish)
    F.box(a, b + 0.013, -0.971, 0.971, 206 + h - 0.04, 206 + h, '#c6bfb3', treadFinish)
    if (b < 2) F.box(b - 0.056, b - 0.012, -0.934, 0.934, 206 + h, 206 + h + 0.003, '#8a8278')
  }
  for (const v of sides) {
    const rod = (a, y, b, h) => F.bar([a, v, 206 + y], [b, v, 206 + h], 0.05, '#485357', 'cyl')
    for (const k of [0.52, 0.977]) {
      rod(-1.53, upper + k, -1.19, upper + k)
      rod(-1.19, upper + k, 1.19, lower + k)
      rod(1.19, lower + k, 1.53, lower + k)
    }
    for (const u of [-1.46, 0, 1.46]) {
      const h = u < 0 ? upper : u > 0 ? lower : (upper + lower) / 2
      rod(u, h - 0.114, u, h + 0.996)
    }
  }
}
