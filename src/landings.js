import { gardenLevel, gardenGrade } from './garden-stair.js'
import { bayGrade } from './cic-curb.js'
import { southGrade } from './residence-court.js'
import { flagWalk } from './flag-walk.js'
import { courtStair, stairBank, northBank, northSteps, landingRecess } from './path-stairs.js'
import { walkGrade } from './path-grades.js'
import { wingSteps } from './lancet.js'
import { courtPads } from './grounds.js'
import { vergeDrop } from './walk-edges.js'
import { returnSteps, apronGrade, stairReturn, split } from './pine-landing.js'
import { driveGrade } from './office-drive.js'
import { officeDeck } from './office-stair.js'
import { serviceGrade, sideLevel } from './auditorium.js'
import { laneGrade } from './alumni.js'
import { bankHeight } from './bluff.js'
import { cedarStair, cedarGrade } from './cedar-lots.js'
import { terraceWall, wellGrade } from './pine-terrace.js'
import { academicGrade, entrySteps, entryFloor, entryEnd } from './pine-entry.js'
import { pineGrade } from './pine-walls.js'
import { lawnGrade } from './academic-lawn.js'
import { terraceHeight } from './cic-terrace.js'
import { rearHeight } from './cic-back.js'
import { diagonalGrade, diagonalHeight, diagonalTop } from './cic-diagonal.js'
import { inclineGrade, underWalk } from './plaza-walk.js'
import { northLevel, northApproach, atRampBase } from './north-walk.js'
import { treadLevel } from './terraces.js'
import { entryLevel, entryGrade, returnLevel, stairHeight, entranceV, halfFlight } from './frontage.js'
import { ground, hillSurface } from './elevation.js'
import { legacyAxis, cicAxis, academicAxis, chapelAxis, seligAxis, local } from './layout.js'

import {
  signEdge,
  signStart,
  signHead,
  signLevel,
  signSoil,
  wallApproach,
  signRim,
  stairSurface,
  entrySurface,
} from './cic-plaza.js'
export {
  signEdge,
  signStart,
  signReturn,
  signTip,
  cicSign,
  cicReturn,
  signHead,
  signRim,
  centreU,
  centreV,
  circleOrigin,
  plazaPoint,
  plazaSteps,
} from './cic-plaza.js'

export const courtRadii = [8.95, 8.56, 8.17]
export const courtHeights = [0.092, 0.241, 0.39]
// At each end of the semicircle the ground climbs to the planting
// wall. Set each straight return into that plane where it reaches the
// tread height. The exact lengths are inferred between scan samples.
export const courtRun = 0.97
const courtRise = courtHeights[2] - courtHeights[1]
const courtBase = courtHeights[0] - courtRise
const courtPlane = (x) => Math.min(0.377, courtBase - (x * courtRise) / courtRun)
// Curved seat and planting pocket just above the street stair. The cap
// near 194.16 m is distinct from the flatter paving either side of it.
export const plazaSeat = {
  start: -0.932,
  end: 0.654,
  inside: 2.626,
  back: 3.17,
  outside: 4.242,
  cap: -11.838,
}
const landing = signLevel - 206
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
]
// The December 2024 Pine Street view resolves a third rail midway
// across the shorter side flight. The endpoints and height are estimates.
export const officeHandrails = [
  ...[-2.479, 4.916].map((x) => [
    [x, 48.536, 201.496],
    [x, 50.086, 200.858],
  ]),
  [
    [7.711, split + 0.093, 201.496],
    [9.344, split + 0.093, 200.925],
  ],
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
const tableLevels = courtPads.map((pad) => ({ ...pad, height: ground(pad.x, pad.z) }))
// Explicit caps extend a little beyond the paved area in the aerial.
// Their faces supersede the narrow soil verge beneath the stairwell.
export const seligReturns = [
  [13.236, 14.234, 4.95, 9.393, -0.452, 0.381],
  // The east strip rises with the walk to the auditorium. Its seventh
  // coordinate gives the top at the building end of the strip.
  [17.207, 18.294, 4.95, 9.393, -0.452, 0.383, 0.469],
  [13.236, 14.234, 4.95, 7.306, 0.38, 0.428],
  [13.92, 17.645, 9.221, 9.85, -0.08, 0.372],
]
export function seligEdgeHeight(strip, v) {
  const [, , start, end, , low, high = low] = strip
  return low + ((high - low) * (end - v)) / (end - start)
}
function seligCap(x, z) {
  if (x < 21 || x > 28 || z < -28 || z > -20) return null
  const [u, v] = local(seligAxis, x, z)
  let high = null
  for (const strip of seligReturns) {
    const [left, right, start, end] = strip
    if (u >= left && u <= right && v >= start && v <= end)
      high = Math.max(high ?? 0, seligEdgeHeight(strip, v))
  }
  return high
}
// On the chapel lawn the scan steps from about +0.40 m to grade.
// The photograph resolves three risers and a pair of flowerpots.
export const chapelFlight = [
  [16.56, 18.43, 0.46, 1.53],
  [18.43, 20.194, 0.397, 1.008],
  [20.194, 20.546, 0.266, 0.839],
  [20.546, 20.905, 0.134, 0.839],
]
// Keep the paved return level on the inside of the angled wall.
function signApron(u, v) {
  return v < signEdge(u) ? signSoil(u) - 206 : landing
}

const besideGarden = (x, z) => x > -15.14 && x < -7.6 && z > -56 && z < -34.7
function stair(x, z) {
  if (besideGarden(x, z)) return gardenLevel(x, z)
  if (x > 28 && x < 35.5 && z > -15.23 && z < -11.79) {
    const [u, v] = local(chapelAxis, x, z)
    for (const [l, r, a, b, y] of wingSteps) if (u >= l && u < r && v >= a && v < b) return y
  }
  if (x >= -2.9 && x <= -0.79 && z >= 34.94 && z < 45.731) return courtStair(x, z)
  if (x > -16 && x < -14 && z < -66) return cedarStair(x, z)
  if (x > 97 && x < 103 && z > 33 && z < 46) return entrySteps(x, z)
  if (x >= -2.62 && x < 8.79 && z >= 45.73 && z < 50.02)
    for (const [l, r, a, b, y] of officeWalk) if (x >= l && x < r && z >= a && z < b) return y
  if (x >= 7.603 && x < 9.31 && z > 45.72 && z < 50.36) {
    const level = returnSteps(x, z)
    if (level !== undefined) return level
  }
  if (x > 20 && x < 29 && z > -29 && z < -20) {
    const [u, v] = local(seligAxis, x, z)
    if (u >= 14.285 && u <= 17.265) for (const [a, b, y] of seligSteps) if (v >= a && v < b) return y
  }
  if (x > 44 && x < 47 && z > -6.34 && z < -2.78) return sideLevel(x, z)
  if (x > 37 && x < 42 && z > -7.58 && z < -3.02) {
    const [u, v] = local(chapelAxis, x, z)
    for (const [a, b, y, w] of chapelFlight) if (v >= a && v < b && Math.abs(u + 0.21) < w) return y
  }
  if (x > -86 && x < -81 && z > -28 && z < -22) {
    const y = northSteps(x, z)
    if (y !== null) return y
  }
  if (x <= -9.6 && z <= -25.3) return northLevel(x, z)
  if (x < -0.8 && x >= -9.57 && Math.abs(z) <= 20.86) {
    const y = treadLevel(x, Math.abs(z))
    if (y !== null) return y
  }
  if (x > 113 && z < -25) return entryLevel(x, z)
  if (x > -3 && x < 9 && Math.abs(z) < 9) {
    if (x < 0) {
      if (Math.abs(z) > 7.74 || x >= -0.81)
        for (let i = 2; i >= 0; i--)
          if (x >= -(i + 1) * courtRun && Math.abs(z) <= courtRadii[i]) return courtHeights[i]
    } else {
      const r2 = x * x + z * z
      for (let i = 2; i >= 0; i--) if (r2 <= courtRadii[i] ** 2) return courtHeights[i]
    }
  }
  if (x > 130 && x < 137 && z > 59 && z < 65) return stairSurface(x, z)
  if (x > 107 && x < 111.5 && z > 71.5 && z < 81.5) return terraceHeight(x, z)
  if (x > 117 && x < 121 && z > 70 && z < 74) return diagonalHeight(x, z)
  if (x > 137 && x < 147 && z > 102 && z < 108) return rearHeight(x, z)
  return null
}

// The bare-earth DEM interpolates through stair risers. Blend the adjacent
// pavement into the reconstructed flights over a narrow transition strip.
function approach(x, z, base, deck = true) {
  const raw = base
  base = walkGrade(x, z, base)
  if (x > -39 && x < -27 && z > -34 && z < -24) base = northApproach(x, z, base)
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
    const threshold = (z > 0 ? 7.178 : 7.155) + 0.016 * Math.max(0, Math.abs(z) - 20.23)
    base += (threshold - base) * across * depth
  }
  if (x > -89 && x < -82 && z > 12 && z < 21) base = southGrade(x, z, base, deck)
  if (x > -87 && x < -80 && z > -29 && z < -21) base = northBank(x, z, base, deck)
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
  if (x > -0.95 && x < 5.7 && z > 25.1 && z < 30.84) {
    // Upper Administration lobby, just below the 205.72 m sill.
    const apron = Math.max(
      0,
      Math.min(1, (x + 0.95) / 1.04, (5.7 - x) / 1.14, (z - 25.1) / 1.82, (30.84 - z) / 0.92),
    )
    base += (-0.305 + 0.004 * (z - 29.5) - base) * apron
  }
  if (x > 19 && x < 32 && z > -31 && z < -18) {
    const [u, v] = local(seligAxis, x, z)
    // Keep the sloping cells below both shoulders of the stairwell.
    const near = Math.max(
      0,
      Math.min(1, (3.89 - Math.abs(u - 15.765)) / 0.96, (v - 3.4) / 0.93, (11.52 - v) / 1.06),
    )
    base += (0.352 + 0.002 * (9.85 - v) - base) * near
  }
  if ((x > 0 && x < 23 && z > -38 && z < -23) || (x > 45 && x < 52 && z > 10 && z < 16)) {
    // Apply the sampled elevation over each slab, including the
    // off-centre one between the footpath and the former hospital.
    for (const pad of tableLevels) {
      const [u, v] = local(pad, x, z)
      const edge = Math.max(pad.left - u, u - pad.right, pad.start - v, v - pad.end)
      const mix = Math.max(0, Math.min(1, (0.77 - edge) / 0.6))
      base += (pad.height - base) * mix * mix * (3 - 2 * mix)
    }
  }
  // The bare-earth model falls through the canopies. Match the
  // court apron to its sill and the other walk to the lower tread.
  if (x > 28 && x < 35.5 && z > -29.5 && z < -10.45) {
    const [u, v] = local(chapelAxis, x, z)
    const west = Math.max(
      0,
      Math.min(1, (u + 10.29) / 0.966, (-u - 5.086) / 0.839, (v + 4.68) / 0.429, (-v - 0.578) / 1.127),
    )
    const wing = Math.max(
      0,
      Math.min(1, (u + 11.108) / 1.146, (-u - 8.917) / 0.595, (v - 9.035) / 0.448, (12.579 - v) / 0.989),
    )
    base += west * (0.527 + 0.009 * (u + 6.28) - base)
    base += wing * (0.238 + 0.012 * (10.5 - v) - base)
    // Ease the planting edge up to the side of the platform. The
    // near-wall cells of the DEM fall through its raised corner.
    const bank = Math.max(
      0,
      Math.min(1, (u + 8.946) / 0.855, (-u - 4.75) / 0.658, (v - 7.894) / 1.21, (10.387 - v) / 0.845),
    )
    base += bank * (0.389 - base)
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
  if (x > 134 && x < 142.8 && z > 69.4 && z < 78.6) {
    const [u, v] = local(cicAxis, x, z)
    // The raised corner of the CIC plaza is supported by the freestanding
    // name wall. Stop the level area at the radial edge of the last bay.
    const border = u < signStart ? signRim(u) : signEdge(u)
    if (
      !deck &&
      u > signHead - 0.03 &&
      u < signStart + 0.081 &&
      v > signRim(u) - 0.144 &&
      v < signEdge(u) + 0.056
    )
      base = Math.min(base, signSoil(u) - 206 - 0.157)
    if (deck && u > 11.62 && u < 17.25 && v > border - 0.042 && v < -8.764) {
      const t = Math.min(1, (u - 11.62) / 1.5)
      return base + (signApron(u, v) - base) * t
    }
  }

  const side = Math.abs(z)
  if (x >= -3.2 && x < 0 && side >= 7.74 && side < 10.6) {
    const f = Math.min(1, (10.6 - side) / 1.49, (x + 3.2) / 0.2)
    base += (courtPlane(x) - base) * f
  } else if (x >= 0 && x < 10.2 && side < 10.6) {
    const r = Math.hypot(x, z)
    const run = 1.1 + 0.55 * Math.max(0, 1 - x)
    if (r >= courtRadii[0] && r < courtRadii[0] + run) {
      const t = Math.max(0, (r - 9.11) / (run - 0.16))
      base += (courtBase - base) * (1 - t)
    }
  }
  if (x > 129 && x < 143 && z > 58 && z < 75) base = entrySurface(x, z, base, deck)
  if (x > 137 && x < 147.5 && z > 68.8 && z < 76.5) base = wallApproach(x, z, base)
  if (x > 116 && x < 125 && z > 69 && z < 77) base = diagonalGrade(x, z, base, deck)
  if (x > 43 && x < 61 && z > -11 && z < 16) base = serviceGrade(x, z, base, !deck)
  if (x > 91 && x < 113 && z > 29 && z < 47) base = academicGrade(x, z, base, !deck)
  if (x > 96 && z < -21) base = entryGrade(x, z, base)
  if (z < -31.281 && z > -55.65) base = laneGrade(x, z, base, !deck)
  if (besideGarden(x, z)) base = gardenGrade(x, z, base, !deck)
  if (z < -61.59) base = bankHeight(x, z, base, !deck)
  if (z < -64) base = cedarGrade(x, z, base, !deck)
  base = terraceWall.grade(x, z, base, !deck)
  base = wellGrade(x, z, base, !deck)
  if ((x > 134.8 && x < 138 && z > 43.32 && z < 49.47) || (x > 116.3 && x < 122.2 && z > 26.4 && z < 30.7))
    base = lawnGrade(x, z, base, deck)
  base = driveGrade(x, z, base, !deck)
  if (x > 7.6 && x < 15.36 && z > 43.47 && z < 52.47) base = apronGrade(x, z, base, !deck)
  // The east edge of Selig's stairwell and the adjoining walk rise
  // together toward the auditorium. Keep the flat landing below its
  // own wall instead of continuing it into the pitched pavement.
  if (x > 23 && x < 34 && z > -31 && z < -15) {
    const [u, v] = local(seligAxis, x, z)
    const cross = Math.abs(u - (19.096 + (4.508 - v) * (v < 4.508 ? 0.569 : 0.101)))
    const along = Math.min(1, (v - 2.28) / 1.89, (11.95 - v) / 1.58)
    const mix = Math.max(0, Math.min(along, (1.885 - cross) / 0.819, (u - 17.278) / 0.843))
    const road = seligEdgeHeight(seligReturns[1], v) + Math.max(0, 4.95 - v) * 0.014
    const recess = deck
      ? 0
      : 0.033 * Math.max(0, Math.min(1, (18.84 - u) / 0.59, (v - 4.22) / 0.69, (9.92 - v) / 0.56))
    base += mix * (road - recess - base)
  }
  // Ease the side approach into the lowest step. The scanned apron
  // continues around the glazed corner slightly above this landing.
  if (x > -5.56 && x < 0.695 && z > 18.56 && z < 35.11) base = flagWalk(x, z, base, raw)
  if (x > -4.2 && x < 0.5 && z > 33 && z < 46.96) base = stairBank(x, z, base, deck)
  // The glazed façade is set back from the first return of the
  // sunshade. Carry the outside apron up to both doors in one plane.
  if (x > -47.46 && x < -38.35 && Math.abs(z) < 8.98) {
    const blend = Math.min(1, (x + 47.46) / 1.23, (-38.35 - x) / 0.61, (8.98 - Math.abs(z)) / 0.911)
    const plane = 7.18 + 0.01191 * (x + 39.04) + 0.00209 * z
    base += blend * (plane - base)
  }
  // At the ends of the planting beds the elevation raster fades
  // under the building. The last exposed returns are nearly level.
  if (x > -26.9 && x < -22.94 && side > 5.1 && side < 12.85) {
    const weight = Math.min(
      1,
      (x + 26.9) / 2.17,
      (-22.94 - x) / 0.64,
      (side - 5.1) / 1.12,
      (12.85 - side) / 0.85,
    )
    base += weight * ((z < 0 ? 7.177 : 7.2) - base)
  }
  base = bayGrade(x, z, base, deck)
  return pineGrade(x, z, inclineGrade(x, z, base), !deck)
}
export function surface(x, z) {
  if (x < -185) return hillSurface(x, z)
  return officeDeck(x, z) ?? seligCap(x, z) ?? stair(x, z) ?? approach(x, z, ground(x, z)) - vergeDrop(x, z)
}
export function terrainBed(x, z) {
  return foundation(x, z) - vergeDrop(x, z)
}
// Measure both faces of a sidewalk from this undisturbed grade. The
// terrain mesh applies the vertical reveal after clipping its faces.
export function foundation(x, z) {
  if (x < -185) return hillSurface(x, z)
  // Limit the cut to the actual foot of the four front risers. Continuing
  // the slope past the final tread produced an extra step in the sidewalk.
  if (x >= -2.8 && x < 5.31 && z > 45.6 && z <= 50.16) {
    // A little more clearance under the handrails catches the triangles
    // that span the outside corners on the coarser terrain setting.
    const corners = 0.1 * Math.max(0, Math.abs(x - 1.22) - 3.18)
    return Math.max(-5.14 - corners, Math.min(-4.55, -4.686 - 0.45 * (z - 48.42)))
  }
  if (x >= 5.31 && x < 8.443 && z > 45.6 && z < split) return -4.652 - 0.235 * Math.max(0, x - 7.57)
  if (x >= 5.31 && x < 9.196 && z >= split - 0.418 && z <= stairReturn(x) + 0.185)
    return -4.686 - 0.368 * Math.max(0, x - 7.685)
  if (x > 20 && x < 29 && z > -29 && z < -20) {
    const [u, v] = local(seligAxis, x, z)
    if (u > 13.879 && u < 17.683 && v > 4.52 && v < 9.439)
      return Math.min(0.322, -0.763 + Math.max(0, v - 7.096) * 0.423)
  }
  if (x >= -9.85 && x <= -4.79 && Math.abs(z) >= 5 && Math.abs(z) < 21.04) return -0.16
  if (x >= -3 && x <= 0 && Math.abs(z) >= 7.5 && Math.abs(z) <= 9.11) return courtPlane(x)
  if (x >= -5 && x <= -1 && Math.abs(z) >= 5 && Math.abs(z) < 8) return 0.178
  // The terrain mesh has half-metre cells, wider than an individual
  // stair tread. Carry the apron level under the lowest nosing so the
  // mesh cannot form sawteeth against the round riser.
  if (x >= 0 && x < 9.5 && Math.abs(z) < 9.5) {
    const radius = Math.hypot(x, z)
    if (radius > 7.61 && radius < 9.11) return courtBase
  }
  // Keep the terrain triangles that straddle the parapets below the treads.
  if (x > 112 && x < 119 && z < -24 && z > -43) {
    const [u, v] = local(legacyAxis, x, z)
    if (u > 23.56 && u < 25.735 && v > -8.602 && v < 7.293)
      return Math.min(ground(x, z), returnLevel(v) - 206 - 0.403)
  }
  if (x > 115 && x < 132 && z > -39 && z < -30) {
    const [u, v] = local(legacyAxis, x, z)
    if (Math.abs(v - entranceV) < halfFlight + 0.54) {
      // Under the parapets, trim a strip slightly wider than the
      // treads, stopping at the level of the approach from Whittington.
      const y = stairHeight(u)
      if (y !== null) return Math.min(ground(x, z), Math.max(-14.704, y - 0.183))
    }
  }
  const q = stair(x, z),
    base = approach(x, z, ground(x, z), false)
  if (q !== null && besideGarden(x, z)) return Math.min(base, q - 0.012)
  if (atRampBase(x, z)) return Math.min(base, q - 0.008)
  if (q === diagonalTop && x > 117 && x < 121 && z > 70 && z < 74) return Math.min(base, q - 0.022)
  // At the side of the Academic Building landing people walk onto
  // the slab from level pavement. Recess the ground by only enough
  // to prevent depth conflicts here, reserving the full cut for steps.
  if (q === entryFloor && x > 97 && x < 103 && z > 33 && z < 46) {
    const [, v] = local(academicAxis, x, z)
    if (v > entryEnd + 0.68) return Math.min(base, q - 0.008)
  }
  return underWalk(x, z, q === null ? base : Math.min(base, q - landingRecess(x, z, q)))
}
