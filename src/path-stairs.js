import { local, world, segmentBox } from './layout.js'
import { treadFinish } from './pavement-finish.js'

// The west side of the lobby and the entrance walk share one slope.
// The 2024 plan shows a continuous flight. The 2025 scan gives a
// longer run. Individual edges and rail dimensions are estimates.
export const flagSteps = {
  left: -1.963,
  right: -0.267,
  toe: 44.458,
  crest: 36.434,
  bottom: 45.731,
  top: 34.94,
  count: 28,
  low: -4.502,
  high: -0.338,
}
const { left, right, toe, crest, low, high, count } = flagSteps
// The return sits beyond the three flagpoles. The shelf is still
// above 206 m at z=35.06, but at z=35.59 it meets the lower walk.
export const flagReturn = 35.263
export const stepAxis = (left + right) / 2
const rise = (high - low) / count
const pitch = (toe - crest) / (count - 1)
const edge = (i) => toe - i * pitch
export const courtApproach = [[toe, flagSteps.bottom, low]]
for (let i = 1; i < count; i++) courtApproach.push([edge(i), edge(i - 1), low + rise * i])
courtApproach.push([flagSteps.top, crest, high])

export function courtStair(x, z) {
  if (x < left || x > right || z < flagSteps.top || z > flagSteps.bottom) return null
  for (const [a, b, y] of courtApproach) if (z >= a && z <= b) return y
  return null
}
export function flagGrade(z) {
  const t = Math.min(1, Math.max(0, (z - 30.31) / (flagSteps.top - 30.31)))
  const approach = -0.247 + 0.0038 * Math.max(0, Math.min(30.31, z) - 26)
  return approach + (high - approach) * t * t * (3 - 2 * t)
}
export function stairBank(x, z, base, deck) {
  const gap = Math.max(left - x, x - right)
  // The west slope rises behind the wall right up to the return.
  // Keep the transition under the coping, clear of the level landing.
  const apron = Math.max(0, Math.min(1, Math.max((x + 2.156) / 0.139, (z - flagReturn + 0.138) / 0.261)))
  const mix =
    apron * Math.max(0, Math.min(1, (1.155 - gap) / 0.955, (z - 33.31) / 1.57, (46.95 - z) / 1.24))
  if (!mix) return base
  // Follow the mean grade through successive nosings. Cut a shallow
  // bed to keep the terrain mesh below the concrete, even in low detail.
  const level =
    z < flagSteps.top
      ? flagGrade(z)
      : low + (high - low) * Math.max(0, Math.min(1, (toe + pitch / 2 - z) / (pitch * count)))
  const recess = deck
    ? 0
    : 0.164 * Math.max(0, Math.min(1, (z - 35.85) / 0.482, (45.052 - z) / 0.476, (0.592 - gap) / 0.364))
  // The first terrain cell crosses both the cap and the landing.
  // Recess its hidden corner so the slope cannot poke through the slab.
  let lip = 0
  if (!deck && x >= -2.04 && x < left) {
    if (z >= flagSteps.top && z < crest) lip = 0.054
    if (z > toe && z <= flagSteps.bottom) lip = 0.034
  }
  return base + (level - recess - lip - base) * mix
}

const rails = [left + 0.093, right - 0.093]
export const courtHandrails = rails.flatMap((x) => {
  const cuts = [0, 7, 14, 21, count - 1]
  return cuts.slice(1).map((j, k) => {
    const i = cuts[k],
      lo = low + i * rise
    return segmentBox(
      [x, edge(i) + (i === 0 ? 0.324 : 0)],
      [x, edge(j) - (j === count - 1 ? 0.317 : 0)],
      0.063,
      (j - i + 1) * rise + 1.029,
      lo,
    )
  })
})
export function drawCourtStair(G) {
  for (const [a, b, y] of courtApproach) {
    G.box(left, right, a, b, 206 + y - 0.533, 206 + y - 0.043, '#aaa49c', treadFinish)
    G.box(left - 0.009, right + 0.009, a, b + 0.009, 206 + y - 0.043, 206 + y, '#c8c3b9', treadFinish)
    if (b <= toe)
      G.box(left + 0.057, right - 0.057, b - 0.047, b - 0.014, 206 + y, 206 + y + 0.003, '#8a857c')
  }
  for (const x of rails) {
    const bar = (a, y, b, h, w = 0.044) => G.bar([x, a, 206 + y], [x, b, 206 + h], w, '#596368', 'cyl')
    for (const k of [0.515, 0.944]) {
      bar(toe + 0.324, low + rise + k, toe, low + rise + k)
      bar(toe, low + rise + k, crest, high + k)
      bar(crest, high + k, crest - 0.317, high + k)
    }
    for (const u of [0, 4, 8, 12, 16, 20, 24, 27]) {
      const z = edge(u)
      const y = low + rise * (u + 1)
      bar(z, y - 0.156, z, y + 0.953, 0.051)
    }
    for (const [z, y] of [
      [toe + 0.324, low + rise],
      [crest - 0.317, high],
    ])
      bar(z, y + 0.515, z, y + 0.944)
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
  if (y === low && z > toe && z <= flagSteps.bottom && x >= left && x <= right) return 0.034
  if (y === high && z >= flagSteps.top && z <= crest && x >= left && x <= right) return 0.054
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
