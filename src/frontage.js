import { legacyAxis, world, local, volume } from './layout.js'
import { datum } from './elevation.js'

// Former St. Joseph's portico. Terraces show up as narrow horizontal bands
// in the first returns. Riser counts and the edges of the shrubs are estimates.
export const entranceV = -0.89,
  halfFlight = 2.44
export const steps = []
for (const [bottom, top, count, low, high] of [
  [39.36, 37.71, 4, 191.32, 191.94],
  [34.52, 33.65, 2, 191.99, 192.31],
  [32.26, 31.39, 2, 192.35, 192.68],
  [29.87, 28.38, 4, 192.73, 193.36],
  [26.89, 25.4, 4, 193.4, 193.95],
]) {
  for (let j = 0; j < count; j++)
    steps.push({
      x0: bottom + ((top - bottom) * (j + 1)) / count,
      x1: bottom + ((top - bottom) * j) / count,
      y: low + ((high - low) * (j + 1)) / count - datum,
    })
}
export function entryLevel(x, z) {
  if (x < 115 || x > 134 || z < -39 || z > -30) return null
  const [u, v] = local(legacyAxis, x, z)
  if (Math.abs(v - entranceV) > halfFlight) return null
  for (const s of steps) if (u >= s.x0 && u < s.x1) return s.y
  return null
}
export const plantings = [
  [24.9, -26.3, 24.9, -6.75, 1.28],
  [24.94, 4.84, 24.94, 20.89, 1.22],
  [25.52, -6.95, 38, -6.95, 2.11],
  [25.52, 5.29, 38, 5.29, 2.09],
  [9.72, -32.6, 9.72, -6.1, 1.71],
  [9.9, 3.88, 9.9, 31.78, 1.62],
]
export const formerEntrance = world(legacyAxis, 40.76, entranceV)
export const formerDrive = world(legacyAxis, 24.04, entranceV)
export const edgeWalls = [
  ...[-1, 1].map((d) =>
    volume(
      legacyAxis,
      'rail',
      25.07,
      39.47,
      entranceV + d * (halfFlight + 0.053) - 0.038,
      entranceV + d * (halfFlight + 0.053) + 0.038,
      191.32,
      194.91,
    ),
  ),
  volume(legacyAxis, 'retaining', 39.24, 39.49, -38.66, entranceV - halfFlight, 190.81, 192.01),
  volume(legacyAxis, 'retaining', 39.24, 39.49, entranceV + halfFlight, 27.86, 190.81, 192.01),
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
