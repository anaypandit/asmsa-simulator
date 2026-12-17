import { inclineGrade, underWalk } from './plaza-walk.js'
import { northLevel } from './north-walk.js'
import { treadLevel } from './terraces.js'
import { entryLevel } from './frontage.js'
import { ground } from './elevation.js'
import { cicAxis, chapelAxis, world, local, segmentBox } from './layout.js'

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
export const landing = -12.13,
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
// On the chapel lawn the scan steps from about +0.40 m to grade.
// The photograph resolves three risers and a pair of flowerpots.
export const chapelFlight = [
  [16.56, 18.43, 0.46, 1.53],
  [18.43, 19.99, 0.414, 1.174],
  [19.99, 20.36, 0.273, 1.055],
  [20.36, 20.73, 0.132, 1.055],
]
// The line of high returns (about 195.3 m) extends diagonally from
// the Whittington corner toward the last stair. Its inner end is
// obscured by the projecting gallery. Share the alignment between
// render, collision, ground and illumination.
export const signEdge = (u) => -9.79 + 0.535 * (u - 20.47)
export const signStart = centreU + outerRadius * Math.cos(plazaStairs[2][1])
export const signReturn = centreV + (signStart - centreU) * Math.tan(plazaStairs[2][1])
export const cicSign = segmentBox(
  world(cicAxis, 20.47, -9.79),
  world(cicAxis, signStart, signEdge(signStart)),
  0.51,
  3.16,
  -13.84,
)
export const cicReturn = segmentBox(
  world(cicAxis, signStart, signReturn),
  world(cicAxis, signStart, signEdge(signStart)),
  0.258,
  1.94,
  -13.84,
)
export const plazaRails = [-1.13, 0.368]
export const signHead = centreU + innerRadius * Math.cos(plazaStairs[2][1])
export const signRim = (u) => centreV + (u - centreU) * Math.tan(plazaStairs[2][1])
// The side return slopes down beside the final run. Interpolate one
// planar wedge from the landing edge to the outer tread.
function signApron(u, v) {
  if (u >= signStart) return landing
  const t = (u - signHead) / (signStart - signHead)
  const drop = t - (v - signRim(u)) / (signEdge(signStart) - signReturn)
  return landing + (street + 0.051 - landing) * Math.max(0, Math.min(1, drop))
}

function stair(x, z) {
  if (x > 37 && x < 42 && z > -7.58 && z < -3.02) {
    const [u, v] = local(chapelAxis, x, z)
    for (const [a, b, y, w] of chapelFlight) if (v >= a && v < b && Math.abs(u + 0.21) < w) return y
  }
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
function approach(x, z, base, deck = true) {
  // Approximated entrance aprons connecting the observed grades. The
  // visible terrain is built from this same profile below the doors.
  if (x >= -86 && x < -79.25 && Math.abs(z) < 20.8) {
    const south = z > 0,
      center = south ? 16.53 : -16.41
    const across = Math.min(1, Math.max(0, (3.9 - Math.abs(z - center)) / 2.4))
    const depth = Math.min(1, Math.max(0, (x + 85.16) / 3.54))
    base += ((south ? 7.106 : 7.003) - base) * across * depth
  }
  if (x > 36.6 && x < 42.02 && z >= -7.41 && z < -2.33) {
    const [u, v] = local(chapelAxis, x, z)
    // Feather only the bank beside the treads. This keeps the edges
    // accessible where the DEM has averaged the stairs into the grass.
    const side = Math.abs(u + 0.21)
    const gain = Math.max(0, Math.min(1, (1.85 - side) / 0.78, (v - 18.28) / 1.39, (21.25 - v) * 1.93))
    base += gain * (Math.min(0.347, 0.012 + (20.8 - v) * 0.344) - base)
  }
  if (x > 135 && x < 144 && z > 104 && z < 111) {
    const [u, v] = local(cicAxis, x, z)
    // The built threshold spans a cross-slope. Level the small apron in
    // front of the return door and join the path below it.
    const w = Math.max(
      0,
      Math.min(1, (2.67 - Math.abs(u - 12.11)) / 1.48, (2.26 - Math.abs(v - 20.46)) / 1.84),
    )
    base += (-11.935 - base) * w
  }
  if (deck && x > 134 && x < 142.8 && z > 69.4 && z < 78.6) {
    const [u, v] = local(cicAxis, x, z)
    // The raised corner of the CIC plaza is supported by the freestanding
    // name wall. Stop the level area at the radial edge of the last stair.
    const border = u < signStart ? signRim(u) : signEdge(u)
    if (u > 11.62 && u < 17.25 && v > border - 0.042 && v < -10.48) {
      const t = Math.min(1, (u - 11.62) / 1.5)
      return base + (signApron(u, v) - base) * t
    }
  }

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
      base = target + ((base - target) * delta) / 1.4
    }
  }
  return inclineGrade(x, z, base)
}
export function surface(x, z) {
  return stair(x, z) ?? approach(x, z, ground(x, z))
}
export function terrainBed(x, z) {
  if (x >= -9.85 && x <= -4.79 && Math.abs(z) >= 5 && Math.abs(z) < 21.04) return -0.16
  if (x >= -5 && x <= -1 && Math.abs(z) >= 5 && Math.abs(z) < 8) return 0.178
  const q = stair(x, z),
    base = approach(x, z, ground(x, z), false)
  return underWalk(x, z, q === null ? base : Math.min(base, q - 0.15))
}
