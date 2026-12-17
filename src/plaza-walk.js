import { academicAxis, local, world } from './layout.js'
import { datum } from './elevation.js'

// The retaining walls return around an inclined path on the academic
// side of the CIC stairs. Use a profile along the scan, with a flatter
// elbow. These estimates cannot establish physical accessibility.
const upperU = (v) => 31.42 - 0.485 * v
const lowerV = (u) => 4.49 + 0.079 * (u - 29) ** 2
const high = [13.6, 12.5, 11.3, 10.1, 8.9, 7.7, 6.5, 5.38, 4.62].map((v) => [upperU(v), v])
const low = [29.83, 30.71, 31.52, 32.37, 33.24, 34.07, 34.86, 35.5, 36.13, 36.72, 37.2].map((u) => [
  u,
  lowerV(u),
])
export const incline = [[23.49, 16.02], [24.1, 14.78], ...high, ...low, [38.4, 10.52], [40, 10.6]].map(
  ([u, v]) => world(academicAxis, u, v),
)

// The adjacent bank and the ramp can be over a metre apart vertically.
// Only the center of the walled passage is exempt from the planner's
// extra buffer around steep terrain. Collision with both walls stays on.
export function insideIncline(x, z) {
  if (x < 126 || x > 145 || z < 47 || z > 66) return false
  const [u, v] = local(academicAxis, x, z)
  return (
    (v >= 3.94 && v < 13.95 && Math.abs(u - upperU(v)) < 0.78) ||
    (u >= 28.57 && u <= 35.1 && Math.abs(v - lowerV(u)) < 0.76)
  )
}
const limit = (n) => Math.min(1, Math.max(0, n))
export function inclineGrade(x, z, base) {
  if (x < 126 || x > 145 || z < 47 || z > 66) return base
  const deck = slabLevel(x, z)
  if (deck !== null) return deck
  // Continue the two pavement profiles into the adjacent terrain.
  const [k, H] = closestEnd(x, z)
  if (k < 1) base += (H - base) * (1 - k)
  return base
}

const edge = ([u, v, y]) => [...world(academicAxis, u, v), y - datum]
// Two upper planting beds, a high inner wall beside the ramp and the
// low cap around the plaza. Heights here are interpreted coping levels.
export const borders = [
  [
    [3.96, 15.26, 195.68],
    [6.74, 14.17, 195.69],
    [10.52, 13.92, 195.58],
    [12.67, 13.74, 195.49],
    [15.39, 13.46, 195.26],
    [16.84, 12.37, 195.22],
    [17.46, 10.36, 195.23],
  ],
  [
    [26.41, 14.61, 194.04],
    [27.47, 12.08, 193.93],
    [28.02, 10.63, 193.76],
    [28.77, 8.89, 193.61],
    [29.45, 7.16, 193.48],
    [30.17, 5.71, 193.23],
    [31.92, 6.24, 193.11],
    [33.44, 7.46, 192.97],
    [34.81, 8.83, 192.79],
    [35.73, 9.89, 192.63],
  ],
  [
    [18.15, 11.76, 194.56],
    [19.32, 13.55, 194.56],
    [22.62, 13.67, 194.56],
    [23.99, 12.56, 194.62],
    [25.57, 9.36, 195.02],
    [27.24, 5.71, 195.16],
    [27.99, 3.25, 195.21],
    [29.54, 3.29, 194.81],
    [30.95, 3.56, 194.28],
    [32.37, 3.81, 193.66],
    [33.86, 4.97, 193.12],
  ],
].map((row) => row.map(edge))

// Surveyed wall lines double as the outer edges of the walk. Pair
// stations across the bend so the rendered slab and walking surface
// use identical triangles, independent of the coarser terrain mesh.
function at(wall, i, h, t = 0) {
  const line = borders[wall],
    a = line[i],
    b = line[i + 1] ?? a
  return [a[0] + t * (b[0] - a[0]), h - datum, a[1] + t * (b[1] - a[1])]
}
function end(u, v, h) {
  const [x, z] = world(academicAxis, u, v)
  return [x, h - datum, z]
}
export const stations = [
  [at(2, 2, 193.825), at(1, 0, 193.806)],
  [at(2, 3, 193.713), at(1, 1, 193.628)],
  [at(2, 3, 193.578, 0.49), at(1, 2, 193.492)],
  [at(2, 4, 193.406), at(1, 3, 193.344)],
  [at(2, 4, 193.261, 0.5), at(1, 4, 193.204)],
  [at(2, 5, 193.124), at(1, 5, 193.041)],
  [at(2, 6, 193.061), at(1, 5, 193.041)],
  [at(2, 7, 193.051), at(1, 5, 193.041)],
  [at(2, 8, 192.993), at(1, 5, 193.041)],
  [at(2, 9, 192.89), at(1, 6, 192.853)],
  [at(2, 10, 192.735), at(1, 7, 192.704)],
  [end(35.69, 6.37, 192.548), at(1, 8, 192.542)],
  [end(37.36, 8.51, 192.355), at(1, 9, 192.391)],
]
function closestEnd(x, z) {
  let nearest = 1,
    height = 0
  for (const [a, b] of [stations[0], stations.at(-1)]) {
    const dx = b[0] - a[0],
      dz = b[2] - a[2]
    const t = limit(((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz))
    const d = Math.hypot(x - a[0] - t * dx, z - a[2] - t * dz)
    if (d < nearest) {
      nearest = d
      height = a[1] + t * (b[1] - a[1])
    }
  }
  return [nearest, height]
}
export const slab = []
function triangle(A, B, C) {
  const dx = B[0] - A[0],
    dz = B[2] - A[2],
    ex = C[0] - A[0],
    ez = C[2] - A[2]
  const det = dx * ez - dz * ex
  if (Math.abs(det) < 1e-4) return
  const l1 = Math.hypot(ex, ez) / Math.abs(det),
    l2 = Math.hypot(dx, dz) / Math.abs(det),
    l3 = Math.hypot(dx - ex, dz - ez) / Math.abs(det)
  const vertices = det < 0 ? [A, B, C] : [A, C, B]
  function level(x, z, margin) {
    const u = x - A[0],
      v = z - A[2]
    const f = (u * ez - v * ex) / det,
      g = (v * dx - u * dz) / det
    if (f < -margin * l1 || g < -margin * l2 || 1 - f - g < -margin * l3) return null
    return A[1] + f * (B[1] - A[1]) + g * (C[1] - A[1])
  }
  slab.push({ vertices, level })
}
for (let i = 1; i < stations.length; i++) {
  const [a, b] = stations[i - 1],
    [c, d] = stations[i]
  triangle(a, b, c)
  triangle(b, d, c)
}
// Cut the half-metre grid below both faces of the retaining wall. This
// keeps a single terrain triangle from bridging the metre of relief
// between the pavement and the adjacent landing below.
export function underWalk(x, z, base) {
  if (x < 126 || x > 145 || z < 47 || z > 66) return base
  const [u, v] = local(academicAxis, x, z)
  if (u + 0.427 * v > 31.92 && u < 35.78 && v < 12.53 && v > 5.15 + Math.max(0, u - 30) * 0.51)
    base = Math.min(base, -13.424 - (u - 29) * 0.021)
  const deck = slabLevel(x, z, 0.61)
  if (deck === null) return base
  return Math.min(base, deck - 0.016 - 0.089 * closestEnd(x, z)[0])
}
export function slabLevel(x, z, margin = 0) {
  if (x < 126 || x > 145 || z < 47 || z > 66) return null
  for (const s of slab) {
    const y = s.level(x, z, margin)
    if (y !== null) return y
  }
  return null
}
