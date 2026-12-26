import { legacyAxis, world, local, volume } from './layout.js'
import { datum } from './elevation.js'

// Former St. Joseph's portico. Terraces show up as narrow horizontal bands
// in the first returns. Riser counts and the edges of the shrubs are estimates.
export const entranceV = -0.89,
  halfFlight = 2.44
export const steps = []
export const stairLandings = []
for (const [bottom, top, count, low, high] of [
  [39.36, 37.71, 4, 191.32, 191.94],
  [34.52, 33.65, 2, 191.99, 192.31],
  [32.26, 31.39, 2, 192.35, 192.68],
  [29.87, 28.38, 4, 192.73, 193.36],
  [26.89, 25.4, 4, 193.4, 193.95],
]) {
  const below = steps.at(-1)
  if (below) stairLandings.push({ x0: bottom, x1: below.x0, y0: low - datum, y1: below.y })
  for (let j = 0; j < count; j++)
    steps.push({
      x0: bottom + ((top - bottom) * (j + 1)) / count,
      x1: bottom + ((top - bottom) * j) / count,
      y: low + ((high - low) * (j + 1)) / count - datum,
    })
}

// The short landings between flights each take up about 4 or 5 cm
// of the climb. Keep the two sides of every landing at the same grade.
export function stairHeight(u) {
  for (const s of steps) if (u >= s.x0 && u < s.x1) return s.y
  for (const { x0, x1, y0, y1 } of stairLandings)
    if (u >= x0 && u < x1) return y0 + ((y1 - y0) * (u - x0)) / (x1 - x0)
  return null
}
// The small cross landing at 193.97 is about 1.2 m below the drive.
// At the ends the scan traces two more parallel flights back up to it.
// The seven risers on each side interpolate between the observed levels.
export const turns = [
  { start: -4.36, end: -6.56, exit: -7.444, high: 195.155 },
  { start: 3.06, end: 5.197, exit: 6.182, high: 195.129 },
]
const landing = 193.971
export const returns = turns.flatMap(({ start, end, high }) =>
  Array.from({ length: 7 }, (_, i) => {
    const v = start + ((end - start) * i) / 7,
      w = start + ((end - start) * (i + 1)) / 7
    return { a: Math.min(v, w), b: Math.max(v, w), y: landing + ((high - landing) * (i + 1)) / 7 }
  }),
)
export function returnLevel(v) {
  for (const s of returns) if (v >= s.a && v < s.b) return s.y
  return v < turns[0].end ? turns[0].high : v >= turns[1].end ? turns[1].high : landing
}
export function entryLevel(x, z) {
  if (x < 113 || x > 134 || z < -42 || z > -25) return null
  const [u, v] = local(legacyAxis, x, z)
  if (u >= 23.84 && u <= 25.4 && v >= -8.56 && v <= 7.247) return returnLevel(v) - datum
  if (Math.abs(v - entranceV) > halfFlight) return null
  return stairHeight(u)
}
// In the raster, the two walk levels are averaged together right through
// the masonry. Recover the drive grade from the returns under the canopy.
export function entryGrade(x, z, base) {
  if (x < 96 || x > 120 || z < -45 || z > -21) return base
  const [u, v] = local(legacyAxis, x, z)
  if (u < 6.7 || u > 25.96 || v < -11.19 || v > 10.87) return base
  const k = Math.max(
    0,
    Math.min(1, (11.19 + v) / 3.1, (10.87 - v) / 3.75, (u - 6.7) / 2.6, (25.96 - u) / 2.2),
  )
  const road = 195.134 + Math.max(0, 21.58 - u) * 0.038 + Math.max(0, u - 21.58) * 0.041
  const threshold = Math.max(0, Math.min(1, (v + 6.74) / 2.27, (5.39 - v) / 2.21, (13.37 - u) / 1.786))
  const y = road + (196.283 - 0.147 * Math.max(0, u - 9.41) - road) * threshold
  return base + (y - datum - base) * k
}
// Only the stair has two close, solid parapets. Keep the ordinary slope
// checks on the surrounding banks.
export function besideReturns(x, z) {
  if (x < 112 || x > 119 || z < -43 || z > -24) return false
  const [u, v] = local(legacyAxis, x, z)
  return u >= 23.03 && u <= 26.24 && v >= -8.9 && v <= 7.63
}
// Recenter the navigation grid's intermediate waypoints along the narrow
// corridor. The raw half-metre grid walks a sawtooth between the two walls.
export function centerReturn(p) {
  if (!besideReturns(p.x, p.z)) return p
  const [u, v] = local(legacyAxis, p.x, p.z)
  if (u < 24.228 || u > 25.32 || v < -7.19 || v > 5.923) return p
  const [x, z] = world(legacyAxis, 24.743, v)
  return { x, z }
}
export const plantings = [
  [24.9, -26.3, 24.9, -9.53, 1.28],
  [24.94, 8.42, 24.94, 20.89, 1.22],
  [26.78, -6.95, 38, -6.95, 2.11],
  [26.78, 5.29, 38, 5.29, 2.09],
  [9.72, -32.6, 9.72, -6.1, 1.71],
  [9.9, 3.88, 9.9, 31.78, 1.62],
]
export const formerEntrance = world(legacyAxis, 40.76, entranceV)
export const formerWalks = turns.map(({ exit }) => {
  const v = entranceV + Math.sign(exit) * 1.207
  return [
    [40.76, v],
    [24.743, v],
    [24.743, exit],
    [21.98, exit],
  ].map(([u, v]) => world(legacyAxis, u, v))
})
export const stoneWalls = [
  [23.576, 24.049, -6.25, 4.81, 193.408, 196.161],
  [25.43, 26.024, -8.974, -3.309, 192.77, 196.187],
  [25.43, 26.024, 1.96, 7.548, 192.77, 196.162],
  [23.66, 25.434, -8.968, -8.36, 193.136, 196.169],
  [23.593, 25.432, 6.951, 7.547, 193.254, 196.151],
  [23.81, 24.335, -24.229, -8.95, 192.76, 195.601],
  [23.642, 24.181, 7.544, 20.45, 192.76, 195.607],
]
export const posts = [
  [-3.742, 193.275],
  [2.2, 193.34],
]
export const cornerPier = [39.17, 39.193, 193.327]
export const edgeWalls = [
  ...[-3.94, 2.739].map((v) =>
    volume(legacyAxis, 'column', 7.86, 9.32, v - 0.59, v + 0.59, 195.51, 202.56),
  ),
  volume(legacyAxis, 'rail', 25.38, 39.47, entranceV - 0.14, entranceV + 0.14, 191.32, 194.91),
  ...stoneWalls.map((r) => volume(legacyAxis, 'retaining', ...r)),
  ...posts.map(([v, y]) => volume(legacyAxis, 'retaining', 38.86, 39.69, v - 0.401, v + 0.401, 190.75, y)),
  ...[-1, 1].map((d) =>
    volume(
      legacyAxis,
      'rail',
      25.42,
      39.47,
      entranceV + d * (halfFlight + 0.053) - 0.038,
      entranceV + d * (halfFlight + 0.053) + 0.038,
      191.32,
      194.91,
    ),
  ),
  volume(legacyAxis, 'retaining', 39.24, 39.49, -38.66, entranceV - halfFlight, 190.81, 192.81),
  volume(legacyAxis, 'retaining', 39.24, 39.49, entranceV + halfFlight, cornerPier[1], 190.81, 192.81),
  volume(legacyAxis, 'retaining', 38.754, 39.586, 38.733, 39.653, 190.79, cornerPier[2]),
  ...plantings.map(([a, b, c, d]) =>
    volume(legacyAxis, 'hedge', a - 0.61, c + 0.61, b - 0.61, d + 0.61, 191.81, 195.31),
  ),
]

// Bare pavement has lower reflectance than the two lawn panels. The
// west curb of the historic drive also appears as a grade break in the
// March scan. These waypoints describe the exterior surface only.
const point = ([u, v]) => world(legacyAxis, u, v)
export const whittingtonDrive = [
  [17.546, -60.532],
  [17.542, -47.672],
  [17.585, -32.171],
  [17.662, -24.492],
  [17.774, -14.611],
  [17.945, -5.16],
  [18.075, 6.035],
  [18.224, 16.516],
  [18.284, 22.581],
  [19.442, 29.93],
  [21.067, 36.254],
  [22.918, 41.445],
  [23.666, 45.143],
  [23.806, 48.454],
].map(point)
export const formerPaving = [
  [14.939, -54.984],
  [20.081, -54.842],
  [20.116, -39.29],
  [20.071, -25.256],
  [22.452, -24.282],
  [22.921, -6.81],
  [22.946, 17.693],
  [22.572, 19.68],
  [21.274, 21.433],
  [21.197, 24.583],
  [21.74, 30.191],
  [23.707, 36.198],
  [25.89, 39.591],
  [27.635, 40.929],
  [30.483, 41.573],
  [29.164, 45.423],
  [20.234, 47.622],
  [17.873, 44.965],
  [19.563, 43.761],
  [19.941, 41.917],
  [18.636, 36.118],
  [16.998, 29.967],
  [15.715, 22.859],
  [15.401, 20.962],
  [14.081, 17.834],
  [11.531, 13.402],
  [11.468, 5.784],
  [11.356, -5.759],
  [11.492, -12.659],
  [14.687, -12.973],
  [14.941, -26.334],
].map(point)
export const formerApron = [
  [8.34, -4.691],
  [11.634, -4.797],
  [11.573, -7.017],
  [23.88, -7.14],
  [23.992, 5.798],
  [11.528, 5.951],
  [11.526, 3.385],
  [8.348, 3.355],
].map(point)
