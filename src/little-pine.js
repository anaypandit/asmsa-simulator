import { datum, ground } from './elevation.js'

// Revised C100 and C101, June 2025. Local plan feet run along the
// first row, then across the lot. The origin is the back of stall 11.
// The corner and bearing are a fit to the roads (see docs/SOURCES.md).
export const planFoot = 1200 / 3937
const angle = 0.12525
const c = Math.cos(angle),
  s = Math.sin(angle)

// Piecewise approximation of the proposed grades in feet. Rows at
// changes of slope constrain the two drive lanes and the six spot grades.
const vStations = [-14, 0, 6, 18, 36, 54, 72, 90, 102, 111, 120]
const uStations = [0, 16, 32, 48, 64, 80, 96, 100, 112]
const grades = [
  [712, 709.7, 707.3, 705.6, 704, 701, 699.7, 699.5, 698.9],
  [708.1, 707.9, 707.4, 706.2, 705.6, 704.3, 702.8, 702.4, 700.8],
  [708.1, 707.8, 707.2, 706.3, 705.8, 705, 704, 704, 701],
  [708.3, 707.6, 707.1, 706.4, 706, 705.5, 704.3, 704.1, 702.1],
  [709, 708.1, 707.5, 707.1, 706.8, 706.4, 705.6, 705.4, 704.6],
  [710.4, 709.5, 708.7, 708.3, 708.1, 707.9, 707.4, 707.3, 707],
  [712.1, 710.5, 709.9, 709.6, 709.3, 709.1, 708.9, 708.9, 708.8],
  [713.4, 711.9, 711.3, 711, 711, 711, 710.8, 710.9, 710.9],
  [713.4, 712.3, 712.2, 712.1, 712.3, 712.5, 712.5, 712.6, 712.9],
  [713, 712.9, 712.9, 713, 713.1, 713.3, 713.6, 713.8, 714.1],
  [714.2, 713.7, 713.8, 713.8, 713.8, 714, 714.5, 714.6, 714.9],
]
function interval(axis, x) {
  let i = 0
  while (i < axis.length - 2 && x > axis[i + 1]) i++
  return [i, Math.max(0, Math.min(1, (x - axis[i]) / (axis[i + 1] - axis[i])))]
}
export function lotGrade(u, v) {
  const [i, m] = interval(uStations, u),
    [j, n] = interval(vStations, v)
  const across = (k) => grades[k][i] * (1 - m) + grades[k][i + 1] * m
  return across(j) * (1 - n) + across(j + 1) * n
}
export function lotPoint(u, v, rise = 0) {
  return {
    x: -108.885 + planFoot * (c * u + s * v),
    z: 104.045 + planFoot * (c * v - s * u),
    y: (lotGrade(u, v) + rise) * planFoot - datum,
  }
}

export const frontage = (v) => 106.148 + (v * (110.46 - 106.148)) / 120
const arc = (at, turn) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI * 0.5 * (i + 1)) / 6
    return [-3.27 * (1 - Math.cos(a)), at + turn * 3.27 * Math.sin(a)]
  })
export const lotBoundary = [
  [0, 0],
  [frontage(0), 0],
  [frontage(44), 44],
  [frontage(74), 74],
  [frontage(120), 120],
  [0, 120],
  [0, 102],
  ...arc(102, -1),
  ...arc(18, 1).reverse(),
  [0, 18],
]
export const lotSpaces = [
  ...Array.from({ length: 11 }, (_, i) => [11 - i, 4.5 + i * 9, 9, -1]),
  ...Array.from({ length: 5 }, (_, i) => [16 - i, 34.23 + i * 9, 51, 1]),
  ...Array.from({ length: 5 }, (_, i) => [21 - i, 34.23 + i * 9, 69, -1]),
  ...Array.from({ length: 12 }, (_, i) => [33 - i, 4.5 + i * 9, 111, 1]),
]
export const chargers = [47.73, 65.73]
export const lights = [25.77, 78.69]

// This mask opens a view of the proposal. Its buffer is for visibility.
// It does not predict which trees were felled.
export function lotClearing(x, z) {
  const u = ((x + 108.885) * c - (z - 104.045) * s) / planFoot
  const v = ((x + 108.885) * s + (z - 104.045) * c) / planFoot
  return u > -19 && u < 180 && v > -26 && v < 136
}

// Lot and intersection context from C100. Use the older terrain for
// the sidewalks beyond the pad. They do not enter the route network.
function planView(u, v) {
  const p = lotPoint(u, v)
  if (v >= 0) return p
  const f = Math.min(1, -v / 31)
  p.y += (ground(p.x, p.z) - p.y) * f
  return p
}
const bend = (x, z, r, start, turn) =>
  Array.from({ length: 13 }, (_, i) => {
    const a = start + (i * turn) / 12
    return [x + r * Math.cos(a), z + r * Math.sin(a)]
  })
const littleWalk = [
  [frontage(120), 120],
  [frontage(120) + 5, 120],
  [frontage(74) + 5, 74],
  [frontage(74), 74],
]
const uphill = [
  [frontage(44), 44],
  [frontage(44) + 5, 44],
  [frontage(0) + 5, 0],
  ...bend(92.08, -113.04, 15, -0.036, -Math.PI / 2),
  ...bend(92.08, -113.04, 10, -0.036, -Math.PI / 2).reverse(),
  [102.49, -106.95],
  [107.24, -107.11],
  [frontage(0), 0],
]
const pineWalk = [
  [126.98, -110.12],
  ...bend(141.86, -115.29, 15, -Math.PI + 0.033, Math.PI / 2 - 0.076),
  [159.35, -130.96],
  [216.47, -126.88],
  [329.99, -106.77],
  [337.79, -99.74],
  [215.85, -121.91],
  [158.99, -125.98],
  ...bend(141.86, -115.29, 10, -Math.PI + 0.033, Math.PI / 2 - 0.076).reverse(),
  [132.04, -110.34],
]
const crossing = Array.from({ length: 6 }, (_, i) => {
  const x = 109.05 + 3 * i,
    z = -116.55 - i * 0.12
  return [
    [x, z],
    [x + 1, z - 0.04],
    [x + 1.22, z + 5.96],
    [x + 0.22, z + 6],
  ]
})
export const walks = [uphill, littleWalk, pineWalk, ...crossing].map((r) =>
  r.map(([u, v]) => planView(u, v)),
)
