import { chapelAxis, local, world } from './layout.js'
import { retainingCut } from './retaining.js'
import { serviceWalk } from './service-walk.js'

// The upper landing and the service drive have separate returns over a
// common area. A short projecting deck and a return in the retaining wall
// approximate the overlap. The narrow stair stays on the high side.
export const loadingEdge = retainingCut(
  chapelAxis,
  [
    [7.73, 16.56, 206.424, 203.435],
    [9.231, 16.586, 206.458, 203.427],
    [11.011, 16.59, 206.458, 203.359],
    [11.052, 19.495, 206.458, 203.321],
    [11.057, 21.543, 206.315, 203.339],
    [11.095, 22.598, 206.252, 203.361],
    [11.187, 23.744, 205.862, 203.4],
    [11.283, 25.393, 205.127, 203.458],
    [14.268, 25.265, 204.973, 203.418],
    [16.944, 25.295, 203.461, 203.335],
  ],
  { railStart: 1, railTo: 9, coping: 0.063 },
)

// A 1.58 metre drop in the narrow strip at the back of the lower
// court. The 2025 echoes between the walls descend about 0.53 m/m.
// Ten risers fit the levels, but individual edges are approximate.
export const stairBank = retainingCut(
  chapelAxis,
  [
    [13.974, 26.941, 204.905, 204.655],
    [16.874, 26.901, 204.892, 203.33],
    [16.982, 28.41, 204.762, 203.299],
    [17.028, 29.291, 204.335, 203.324],
    [17.123, 29.892, 204.209, 203.331],
    [17.302, 31.528, 204.176, 203.312],
    [17.505, 34.814, 204.198, 203.313],
    [17.676, 36.155, 204.196, 203.39],
    [18.233, 37.713, 204.16, 203.47],
  ],
  { railStart: 0, railTo: 2, coping: 0.066 },
)
// The drive follows the low side and widens under the loading deck.
export const serviceApron = [
  [9.221, 10.56],
  [18.9, 10.3],
  [19.66, 34.71],
  [18.12, 37.54],
  [17.51, 34.814],
  [17.053, 29.25],
  [16.84, 27.08],
  [14.04, 27.12],
  [10.781, 27.002],
  [10.825, 25.48],
  [10.83, 17.04],
  [9.196, 16.51],
].map(([u, v]) => world(chapelAxis, u, v))
export const yardFlight = {
  start: 14.268,
  step: 0.293,
  count: 10,
  high: -1.084,
  low: -2.662,
  left: 25.308,
  right: 26.936,
}
const f = yardFlight
const end = f.start + (f.count - 1) * f.step
export const yardTreads = Array.from({ length: f.count - 1 }, (_, i) => [
  f.start + i * f.step,
  f.start + (i + 1) * f.step,
  f.high - ((f.high - f.low) * (i + 1)) / f.count,
])
export function besideFlight(x, z) {
  return x > 52.542 && x < 58.34 && z > 0.16 && z < 3.13
}
export function centerFlight(point) {
  const service = point.x > 49 && point.x < 50.61 && point.z > -3.78 && point.z < 2.46
  if (!service && !besideFlight(point.x, point.z)) return point
  const [u, v] = local(chapelAxis, point.x, point.z)
  // Only one row of half-metre cells fits between the cheek and the
  // guard. Put the walker midway across the visible tread.
  if (service && u > 9.59 && u < 10.43 && v > 20.83 && v < 26.83) {
    const [x, z] = world(chapelAxis, 10.107, v)
    return { x, z }
  }
  if (u < 13.856 || u > 17.161 || v < 25.86 || v > 26.67) return point
  const [x, z] = world(chapelAxis, u, 26.251)
  return { x, z }
}
function landing(u, v, grade, bed) {
  if (u < 10.03 || u > 18.72 || v < 24.743 || v > 28.75) return grade
  if (u >= 13.91 && u <= 17.245 && v >= 25.426 && v <= 26.903) {
    if (bed) return f.low - 0.08
    if (u <= f.start) return f.high
    for (const [a, b, y] of yardTreads) if (u >= a && u < b) return y
    return f.low
  }
  if (u > end && v < 26.828) {
    const t = Math.max(0, Math.min(1, (18.568 - u) / 0.86, (v - 24.743) * 1.89))
    return grade + t * (f.low - grade)
  }
  if (u < 14.301 && v > 25.422) {
    const t = Math.max(0, Math.min(1, (u - 10.03) / 1.29, (28.74 - v) / 1.72))
    return grade + t * (f.high + Math.max(0, 13.844 - u) * 0.034 - grade)
  }
  return grade
}

// The other flight on the lawn lines up below the right-hand window.
// The 2024 panorama resolves the three risers. Elevations come from the
// approach and the lower landing in the March 2025 point cloud.
export const sideSteps = [
  [18.16, 20.484, 0.398, 0.272],
  [20.484, 20.831, 0.139, 0.139],
  [20.831, 21.177, 0.006, 0.006],
]
export const stairLeft = 5.487,
  stairRight = 6.823
export function sideLevel(x, z) {
  const [u, v] = local(chapelAxis, x, z)
  if (u >= stairLeft && u <= stairRight) {
    for (const [a, b, y0, y1] of sideSteps) if (v >= a && v < b) return y0 + (y1 - y0) * ((v - a) / (b - a))
  }
  return null
}
// The ground raster interpolates beneath the landing where the drive
// passes below its overhang. The high returns beside the steps instead
// fall gradually from 206.4 at the door to about 205.9 on the bank.
// [station, elevation relative to datum at u = 7.2, at u = 9.2]
const bank = [
  [16.626, 0.466, 0.459],
  [18.28, 0.392, 0.459],
  [19.41, 0.295, 0.371],
  [20.718, 0.105, 0.183],
  [21.92, -0.057, 0.07],
  [22.74, -0.136, -0.011],
  [23.56, -0.191, -0.172],
]
function upperBank(u, v, base) {
  const mix = Math.max(
    0,
    Math.min(1, (u - 6.827) / 0.463, (9.926 - u) / 0.866, (v - 16.781) / 0.898, (23.56 - v) / 0.787),
  )
  if (!mix) return base
  const across = Math.min(1, Math.max(0, (u - 7.2) / 2))
  let j = 1
  while (j < bank.length - 1 && bank[j][0] < v) j++
  const [a, l, r] = bank[j - 1],
    [b, q, s] = bank[j]
  const t = (v - a) / (b - a)
  const target = (1 - across) * (l + t * (q - l)) + across * (r + t * (s - r))
  return base + mix * mix * (3 - 2 * mix) * (target - base)
}
export function serviceGrade(x, z, base, bed) {
  const [u, v] = local(chapelAxis, x, z)
  if (u > 4.71 && u < 7.555 && v > 17.95 && v < 22.54) {
    const side = Math.max(stairLeft - u, u - stairRight, 0)
    const t = Math.min(1, (v - 17.95) * 2.4, (22.54 - v) * 1.77, Math.max(0, 1 - side / 0.725))
    const y =
      0.393 - 0.056 * (Math.min(v, 20.251) - 18.16) - Math.min(0.442, Math.max(0, (v - 20.251) * 0.43))
    base += t * (y - base)
  }
  // Flatten the high landing before joining the coarser DEM. Where
  // the stair meets the lower level its two walls switch sides.
  if (u > 8.524 && u < 11.521 && v > 16.723 && v < 24.751) {
    const t = Math.max(0, Math.min(1, (u - 8.524) / 0.928, (v - 16.723) * 2, (24.751 - v) / 0.922))
    base += t * (0.455 - 0.083 * Math.max(0, v - 19.523) - 0.241 * Math.max(0, v - 22.752) - base)
  }
  if (u < 16.9 && v < 27) base = loadingEdge.grade(x, z, base, bed)
  if (v > 26.51) base = stairBank.grade(x, z, base, bed)
  if (u > 6.827 && u < 9.926 && v < 23.56) base = upperBank(u, v, base)
  // A horizontal terrace joins the measured crests inside the corner.
  // Interpolate down the bank instead of choosing a side along a bisector.
  if (v >= 27.062 && v < 29.99 && u > 13.1 && u < 16.82) {
    const t = Math.max(
      0,
      Math.min(1, (v - 27.062) * 3.04, (29.99 - v) * 0.795, (u - 13.1) * 0.9, (16.82 - u) * 1.87),
    )
    const ramp = Math.min(1, Math.max(0, (u - 15.32) * 0.67))
    const target = -1.089 + 0.037 * (15.77 - u) - ramp * Math.max(0, v - 28.071) * 0.386
    if (!bed || u < 16.15) base += t * (target - base)
  }
  // Keep the recess under the stair, clear of the lower service apron.
  if (bed && u >= 10.637 && u < 16.906 && v > 25.03 && v < 26.798) base = f.low - 0.08
  else base = landing(u, v, base, bed)
  return serviceWalk(u, v, base, bed, f)
}
