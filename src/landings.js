import { northLevel } from './north-walk.js'
import { treadLevel } from './terraces.js'
import { entryLevel } from './frontage.js'
import { ground } from './elevation.js'
import { cicAxis, world, local } from './layout.js'

// Student Center semicircular entrance and the three separate fan-shaped
// flights at the CIC. Risers, plant beds and radii are estimates from the
// height profiles and an overhead photograph. All heights are local metres.
export const courtRadii = [8.95, 8.56, 8.17]
export const courtHeights = [0.092, 0.241, 0.39]
export const plazaSteps = []
export const centreU = 6.79,
  centreV = -17.69
export const circleOrigin = world(cicAxis, centreU, centreV)
export const plazaStairs = [
  [-1.127, -0.82],
  [-0.496, -0.208],
  [0.114, 0.398],
]
export const beds = [
  [-0.82, -0.496],
  [-0.208, 0.114],
]
export const plazaPoint = (r, a) => world(cicAxis, centreU + r * Math.cos(a), centreV + r * Math.sin(a))
const landing = -12.13,
  street = -13.48,
  outerRadius = 10.02,
  innerRadius = 7.32
for (const [start, end] of plazaStairs)
  for (let i = 0; i < 8; i++) {
    const outer = outerRadius - (i * (outerRadius - innerRadius)) / 8
    const inner = outerRadius - ((i + 1) * (outerRadius - innerRadius)) / 8
    const y = street + ((i + 1) * (landing - street)) / 8
    const [x, z] = plazaPoint((inner + outer) / 2, (start + end) / 2)
    plazaSteps.push({ x, z, y, inner, outer, start, end })
  }
function stair(x, z) {
  if (x <= -9.6 && z <= -25.3) return northLevel(x, z)
  if (x < -0.8 && x >= -9.57 && Math.abs(z) <= 20.86) {
    const y = treadLevel(x, Math.abs(z))
    if (y !== null) return y
  }
  if (x > 115 && z < -29) return entryLevel(x, z)
  if (x > -1.1 && x < 9 && Math.abs(z) < 9) {
    const r2 = x * x + z * z
    for (let i = 2; i >= 0; i--) if (r2 <= courtRadii[i] ** 2) return courtHeights[i]
  }
  if (x > 125 && x < 145 && z > 55 && z < 77) {
    const [u, v] = local(cicAxis, x, z)
    const r = Math.hypot(u - centreU, v - centreV)
    if (r >= innerRadius && r <= outerRadius) {
      const a = Math.atan2(v - centreV, u - centreU)
      for (const s of plazaSteps) if (r >= s.inner && r < s.outer && a >= s.start && a <= s.end) return s.y
    }
  }
  return null
}

// The bare-earth DEM interpolates through stair risers. Blend the adjacent
// pavement into the reconstructed flights over a narrow transition strip.
function approach(x, z, base) {
  // Blend the interpolated planter bank into the level entry apron.
  const side = Math.abs(z)
  if (x >= -3.1 && x < -0.25 && side >= 7.74 && side < 9.42) {
    const t = Math.max(0, Math.min(1, (side - 7.74) / 1.68))
    const f = Math.max(0, Math.min(1, (-x - 0.25) / 0.72))
    base += (0.39 - base) * f * (1 - t)
  }
  if (x >= -1.86 && x < 10.2 && side < 10.2) {
    const r = Math.hypot(x, z)
    if (r >= courtRadii[0] && r < courtRadii[0] + 1.1) {
      const t = (r - courtRadii[0]) / 1.1
      const f = Math.min(1, (x + 1.86) / 0.76)
      base += (courtHeights[0] - 0.14 - base) * f * (1 - t)
    }
  }
  if (x > 123 && x < 146 && z > 54 && z < 78) {
    const [u, v] = local(cicAxis, x, z)
    const r = Math.hypot(u - centreU, v - centreV)
    const a = Math.atan2(v - centreV, u - centreU)
    const delta = Math.hypot(
      Math.max(0, innerRadius - r, r - outerRadius),
      Math.max(0, -1.127 - a, a - 0.398) * r,
    )
    if (delta < 1.4) {
      const target =
        street +
        (landing - street) * Math.max(0, Math.min(1, (outerRadius - r) / (outerRadius - innerRadius)))
      return target + ((base - target) * delta) / 1.4
    }
  }
  return base
}
export function surface(x, z) {
  return stair(x, z) ?? approach(x, z, ground(x, z))
}
export function terrainBed(x, z) {
  if (x >= -9.85 && x <= -4.79 && Math.abs(z) >= 5 && Math.abs(z) < 21.04) return -0.16
  if (x >= -5 && x <= -1 && Math.abs(z) >= 5 && Math.abs(z) < 8) return 0.178
  const q = stair(x, z),
    base = approach(x, z, ground(x, z))
  return q === null ? base : Math.min(base, q - 0.15)
}
