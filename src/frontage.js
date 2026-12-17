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
