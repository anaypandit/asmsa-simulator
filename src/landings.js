import { serviceGrade, sideLevel } from './auditorium.js'
import { laneGrade } from './alumni.js'
import { bankHeight } from './bluff.js'
import { cedarStair, cedarGrade } from './cedar-lots.js'
import { terraceWall, academicWell } from './pine-terrace.js'
import { academicGrade, entrySteps } from './pine-entry.js'
import { pineGrade } from './pine-walls.js'
import { inclineGrade, underWalk } from './plaza-walk.js'
import { northLevel } from './north-walk.js'
import { treadLevel } from './terraces.js'
import { entryLevel, entryGrade, returnLevel } from './frontage.js'
import { ground } from './elevation.js'
import { legacyAxis, cicAxis, chapelAxis, seligAxis, world, local, segmentBox } from './layout.js'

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
// Curved seat and planting pocket just above the fan stairs. The cap
// near 194.16 m is distinct from the flatter paving either side of it.
export const plazaSeat = {
  start: -0.932,
  end: 0.654,
  inside: 2.626,
  back: 3.17,
  outside: 4.242,
  cap: -11.838,
}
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
// Pine Street lobby. A 0.62 m drop across the front walk and a shorter
// return toward the drive. The public evening view suggests four treads.
export const officeWalk = [
  [-2.612, 7.603, 45.731, 48.617, -4.502],
  [5.051, 7.603, 48.617, 48.964, -4.502],
  ...Array.from({ length: 4 }, (_, j) => [
    -2.612,
    5.051,
    48.617 + j * 0.346,
    48.617 + (j + 1) * 0.346,
    -4.502 - (j + 1) * 0.155,
  ]),
  [7.603, 8.033, 45.731, 48.964, -4.611],
  [8.033, 8.416, 45.731, 48.964, -4.716],
  [8.416, 8.784, 45.731, 48.964, -4.819],
]
// By the chapel, the Selig Hall entrance is below the lawn. The scan
// constrains the lower landing, grade and total rise. Six uniform risers
// approximate the short incline where individual treads are unresolved.
export const seligSteps = [
  [4.97, 7.158, -0.593],
  ...Array.from({ length: 6 }, (_, i) => [
    7.158 + i * 0.355,
    7.158 + (i + 1) * 0.355,
    -0.593 + 0.16 * (i + 1),
  ]),
]
// On the chapel lawn the scan steps from about +0.40 m to grade.
// The photograph resolves three risers and a pair of flowerpots.
export const chapelFlight = [
  [16.56, 18.43, 0.46, 1.53],
  [18.43, 20.194, 0.397, 1.008],
  [20.194, 20.546, 0.266, 0.839],
  [20.546, 20.905, 0.134, 0.839],
]
// The line of high returns (about 195.3 m) extends diagonally from
// the Whittington corner toward the last stair. Its inner end is
// obscured by the projecting gallery. Share the alignment between
// render, collision, ground and illumination.
export const signEdge = (u) => -9.79 + 0.535 * (u - 20.47)
export const signStart = centreU + outerRadius * Math.cos(plazaStairs[2][1])
export const signReturn = centreV + (signStart - centreU) * Math.tan(plazaStairs[2][1])
// Camera alignment with the Whittington photograph places the far
// end beneath the cantilever. The low planter return meets the wall
// before this end. The hidden extent remains an estimate.
export const signTip = 13.24
export const cicSign = segmentBox(
  world(cicAxis, 20.47, -9.79),
  world(cicAxis, signTip, signEdge(signTip)),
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
  if (x > -16 && x < -14 && z < -66) return cedarStair(x, z)
  if (x > 97 && x < 103 && z > 33 && z < 46) return entrySteps(x, z)
  if (x >= -2.62 && x < 8.79 && z >= 45.73 && z < 50.02)
    for (const [l, r, a, b, y] of officeWalk) if (x >= l && x < r && z >= a && z < b) return y
  if (x > 20 && x < 29 && z > -29 && z < -20) {
    const [u, v] = local(seligAxis, x, z)
    if (u >= 14.285 && u <= 17.265) for (const [a, b, y] of seligSteps) if (v >= a && v < b) return y
  }
  if (x > 44 && x < 47 && z > -6.34 && z < -2.78) return sideLevel(x, z)
  if (x > 37 && x < 42 && z > -7.58 && z < -3.02) {
    const [u, v] = local(chapelAxis, x, z)
    for (const [a, b, y, w] of chapelFlight) if (v >= a && v < b && Math.abs(u + 0.21) < w) return y
  }
  if (x <= -9.6 && z <= -25.3) return northLevel(x, z)
  if (x < -0.8 && x >= -9.57 && Math.abs(z) <= 20.86) {
    const y = treadLevel(x, Math.abs(z))
    if (y !== null) return y
  }
  if (x > 113 && z < -25) return entryLevel(x, z)
  if (x > -1.1 && x < 9 && Math.abs(z) < 9) {
    // The round steps stop at x = 0. The straight return behind them
    // stays at the level of the top landing until it joins the slope.
    if (x < 0) {
      if (Math.abs(z) <= 8.16) return courtHeights[2]
    } else {
      const r2 = x * x + z * z
      for (let i = 2; i >= 0; i--) if (r2 <= courtRadii[i] ** 2) return courtHeights[i]
    }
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
  if (x > -4 && x < 10 && z > 44.53 && z < 51.41) {
    const atLeft = x < -2.612
    const atBase = z > 50
    const end = x > 5.051
    const slope = atLeft
      ? Math.min(1, Math.max(0, (z - 48.615) / 1.39))
      : Math.max(0, Math.min(1, (x - 7.604) / 1.174))
    const height = atBase ? -5.122 : -4.502 - slope * (end ? 0.317 : 0.617)
    const k = Math.max(
      0,
      Math.min(1, (x + 4) / 1.16, (9.93 - x) / 1.041, (z - 44.53) / 1.18, (51.365 - z) / 1.285),
    )
    if (atLeft || atBase || z <= 48.964 || x < 5.051) base += (height - base) * k
  }
  // Approximated entrance aprons connecting the observed grades. The
  // visible terrain is built from this same profile below the doors.
  if (x >= -85.5 && x < -79.05 && Math.abs(z) < 25) {
    const center = z > 0 ? 21.14 : -21.268
    const across = Math.min(1, Math.max(0, (3.652 - Math.abs(z - center)) / 1.75))
    const depth = Math.min(1, Math.max(0, (x + 85.21) / 3.68))
    const threshold = (z > 0 ? 7.178 : 7.155) + 0.016 * (Math.abs(z) - 20.23)
    base += (threshold - base) * across * depth
  }
  if (x > 10 && x < 22 && z > -51 && z < -39) {
    // The DEM rounds a short change of level into the low porch.
    // Grade the last two metres into the threshold below the awning.
    const [u, v] = local(seligAxis, x, z)
    const weight = Math.max(
      0,
      Math.min(1, (3.64 - Math.abs(u)) / 1.47, (v + 9.6) / 1.085, (-v - 4.49) / 1.08),
    )
    base += weight * (-0.952 + 0.014 * (v + 6.22) - base)
  }
  if (x > 19 && x < 30 && z > -30 && z < -18) {
    const [u, v] = local(seligAxis, x, z)
    const near = Math.max(
      0,
      Math.min(1, (3.22 - Math.abs(u - 15.775)) / 1.64, (v - 3.89) / 1.08, (10.32 - v) / 1.02),
    )
    base += (0.419 - 0.052 * Math.max(0, Math.min(1, (v - 7.273) / 1.96)) - base) * near
  }
  if (x > 36.6 && x < 42.02 && z >= -7.41 && z < -2.33) {
    const [u, v] = local(chapelAxis, x, z)
    // Feather only the bank beside the treads. This keeps the edges
    // accessible where the DEM has averaged the stairs into the grass.
    const side = Math.abs(u + 0.21)
    const gain = Math.max(0, Math.min(1, (1.85 - side) / 0.78, (v - 18.28) / 1.39, (21.25 - v) * 1.93))
    base += gain * (Math.min(0.347, 0.012 + (20.8 - v) * 0.344) - base)
  }
  if (x > 107 && x < 128 && z > 106 && z < 116) {
    // The half-metre DEM rounds the drop behind the driveway wall.
    // Carry the asphalt and gravel up to the face of the masonry.
    const [u, v] = local(cicAxis, x, z)
    const end = Math.max(-16.28 - u, v - 21.451 + 0.0792 * u)
    const t = Math.max(0, Math.min(1, (v - 16.8) * 0.93, (-u + 1.3) * 0.47, 2.44 - end, (end + 0.58) / 0.7))
    const drive = u < -16.28 ? 196.55 + Math.min(0.42, (-u - 16.28) * 0.184) : 195.046 - 0.0922 * u
    base += t * (drive - 206 - base)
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
  if (x >= -0.84 && x < 10.2 && side < 10.2) {
    // At each end of the steps the laser returns stay high alongside
    // the planter. Ease into the outer walk only at the lawn edge.
    const r = Math.hypot(Math.max(x, 0), z)
    const low = courtHeights[0] - 0.14
    const f = Math.min(1, 1 + x / 0.84)
    if (x < 0 && r > 8.16 && r < courtRadii[0]) {
      const k = (r - 8.16) / (courtRadii[0] - 8.16)
      base += (courtHeights[2] * (1 - k) + low * k - base) * f
    }
    if (r >= courtRadii[0] && r < courtRadii[0] + 1.1) {
      const t = (r - courtRadii[0]) / 1.1
      base += (low - base) * f * (1 - t)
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
  if (x > 43 && x < 61 && z > -11 && z < 16) base = serviceGrade(x, z, base, !deck)
  if (x > 91 && x < 113 && z > 29 && z < 47) base = academicGrade(x, z, base, !deck)
  if (x > 96 && z < -21) base = entryGrade(x, z, base)
  if (z < -34.48 && z > -55.65) base = laneGrade(x, z, base, !deck)
  if (z < -61.59) base = bankHeight(x, z, base, !deck)
  if (z < -64) base = cedarGrade(x, z, base, !deck)
  base = terraceWall.grade(x, z, base, !deck)
  base = academicWell.grade(x, z, base, !deck)
  return pineGrade(x, z, inclineGrade(x, z, base), !deck)
}
export function surface(x, z) {
  return stair(x, z) ?? approach(x, z, ground(x, z))
}
export function terrainBed(x, z) {
  if (x >= -2.8 && x < 5.31 && z > 45.6 && z <= 50.16) return -4.686 - 0.45 * Math.max(0, z - 48.42)
  if (x >= 5.31 && x < 8.973 && z > 45.6 && z <= 49.17) return -4.676 - 0.265 * Math.max(0, x - 7.36)
  if (x > 20 && x < 29 && z > -29 && z < -20) {
    const [u, v] = local(seligAxis, x, z)
    if (u > 13.879 && u < 17.683 && v > 4.52 && v < 9.439)
      return Math.min(0.322, -0.763 + Math.max(0, v - 7.096) * 0.423)
  }
  if (x >= -9.85 && x <= -4.79 && Math.abs(z) >= 5 && Math.abs(z) < 21.04) return -0.16
  if (x >= -5 && x <= -1 && Math.abs(z) >= 5 && Math.abs(z) < 8) return 0.178
  // The terrain mesh has half-metre cells, wider than an individual
  // stair tread. Carry the apron level under the lowest nosing so the
  // mesh cannot form sawteeth against the round riser.
  if (x >= 0 && x < 9.5 && Math.abs(z) < 9.5) {
    const radius = Math.hypot(x, z)
    if (radius > 7.61 && radius < 9.11) return courtHeights[0] - 0.148
  }
  // Keep the terrain triangles that straddle the parapets below the treads.
  if (x > 112 && x < 119 && z < -24 && z > -43) {
    const [u, v] = local(legacyAxis, x, z)
    if (u > 23.56 && u < 25.735 && v > -8.602 && v < 7.293)
      return Math.min(ground(x, z), returnLevel(v) - 206 - 0.403)
  }
  const q = stair(x, z),
    base = approach(x, z, ground(x, z), false)
  return underWalk(x, z, q === null ? base : Math.min(base, q - 0.15))
}
