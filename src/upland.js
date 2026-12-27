import { volume, inside } from './layout.js'

// A virtual walking edge, tied to the earlier clearing and the turn at
// the end of the parking lot. These limits do not define title or access.
const edges = [
  [-398, -19, -8],
  [-392, -21, 1],
  [-384, -22, 18.5],
  [-376, -22, 26],
  [-369, -22.3, 29],
  [-356, -25, 37],
  [-343, -30.5, 48],
  [-326, -36, 54],
  [-316, -39.5, 52],
  [-303, -38, 45],
  [-294, -34.4, 46.8],
  [-287, -28, 46.5],
  [-278, -13, 46.5],
  [-267, -8.5, 46.5],
  [-256, -1.5, 47.6],
  [-247, 5.7, 50.6],
  [-241, 7.2, 53.3],
  [-232, 7.4, 49.65],
  [-224, 7.2, 45.4],
  [-220, 1, 45.9],
  [-216, -14.7, 46.3],
  [-212, -21.18, 46.5],
  [-204, -21.22, 35.8],
  [-196, -21.22, 34],
  [-186, -21.22, 31],
  [-182, -21.22, 26],
]
// Signed clearance is used to feather the ground texture into the street
// backdrop. The north end is narrower than the road on the other side.
export function meadowClearance(x, z) {
  const t = Math.min(-182, Math.max(-398, x))
  let a = 0,
    b = edges.length - 1
  while (b - a > 1) {
    const i = (a + b) >> 1
    if (t < edges[i][0]) b = i
    else a = i
  }
  const p = edges[a],
    q = edges[b]
  const r = (t - p[0]) / (q[0] - p[0])
  return Math.min(x + 398, z - (p[1] + (q[1] - p[1]) * r), p[2] + (q[2] - p[2]) * r - z)
}

// The longer axis rises toward the far end. The secondary object is
// an unidentified small, level-topped return visible in July too.
export const glasshouseAxis = { x: -240.914, z: 44.243, a: -0.20909 }
export const smallAxis = { x: -271.48, z: 32.59, a: -0.6272 }
export const greenhouse = {
  ...volume(glasshouseAxis, 'greenhouse', -5.815, 5.815, -2.754, 2.754, 220.54, 223.72),
  landmark: 11,
}
export const shelter = volume(smallAxis, 'context', -1.81, 1.81, -0.933, 0.933, 223.23, 225.9)
export const glassRoof = (u, v) => 223.6186 - 0.01493 * u - 0.36834 * Math.abs(v) - 0.000762 * v ** 4

// The old asphalt spur curves uphill toward the greenhouse pad. At the
// junction a pair of dirt tracks lead across the bank to the old field.
// Curved continuation toward Cedar. The strongest ground-intensity
// signal is in the bends under the trees. Width varies at the turn.
export const driveExit = [
  [-276.2, -106.7],
  [-275.5, -98],
  [-273.85, -94],
  [-270.19, -88],
  [-265.17, -82],
  [-257.45, -73],
  [-249.86, -64],
  [-246, -58],
  [-242.49, -52],
  [-239.83, -46],
  [-236.62, -40],
  [-233.61, -34],
  [-230.55, -28],
  [-228.5, -24],
  [-225, -18.75],
  [-222.34, -15.43],
  [-218.58, -12.23],
  [-214.54, -10.1],
  [-211.02, -9.944],
]
export const entryFlare = [
  [-231.36, -22.5],
  [-225.79, -15.3],
  [-222.5, -10.92],
  [-219.81, -7.76],
  [-217.31, -3.62],
  [-215.21, 1],
  [-213.74, 6.8],
  [-211.04, 6.72],
  [-205.41, -7.74],
  [-210.92, -13.71],
  [-214.89, -14.54],
  [-220.5, -18.49],
  [-225.55, -24.88],
]
export const lotHead = [
  [-195, -20.74],
  [-212, -20.61],
  [-214.3, -17.24],
  [-214.02, -14.94],
  [-213.05, -12.2],
  [-211.94, -8.55],
  [-210.39, -4.7],
  [-213.52, 1.13],
  [-212.24, 3.93],
  [-211.82, 10],
  [-212.11, 16],
  [-212.52, 21.59],
  [-214.5, 27.22],
  [-215.78, 30.62],
  [-216.64, 36.59],
  [-216.48, 41.98],
  [-213.4, 45.35],
  [-208.8, 45.2],
  [-208.15, 41.18],
  [-208.2, 38],
  [-207.9, 36.39],
  [-206.65, 35.93],
  [-201.82, 35.2],
  [-197.49, 34.85],
  [-193.1, 34.42],
  [-190.88, 34.14],
  [-184.31, 33.84],
  [-183.04, 30.44],
  [-177.3, 27.37],
  [-171.82, 25.86],
  [-187, 19],
]
export const pad = [
  [-214.56, 41.46],
  [-220.93, 40.92],
  [-225.84, 41.95],
  [-228.48, 38.15],
  [-231.86, 36.41],
  [-234.74, 33.43],
  [-236.73, 32.15],
  [-243.35, 33.83],
  [-247.34, 39.61],
  [-248.74, 42.21],
  [-249.14, 46.4],
  [-246.71, 49.53],
  [-243.09, 51.65],
  [-241.66, 52.4],
  [-240.16, 55.08],
  [-235.39, 55.49],
  [-232.66, 53.41],
  [-231.2, 49.12],
  [-227.25, 47.19],
  [-212.45, 46.45],
]
export const gravelRoad = [
  [-285.66, 36.66],
  [-280.63, 38.84],
  [-276, 40.05],
  [-270.76, 42.08],
  [-266.54, 42.72],
  [-261.11, 43.19],
  [-256.29, 41.66],
  [-253.25, 38.41],
  [-249.69, 31.24],
  [-246.25, 24.1],
  [-243.78, 18.37],
  [-240.16, 14.42],
  [-239.93, 9.92],
  [-240.68, 7.98],
]
export const wheelTrack = [
  [-214.96, 10.43],
  [-222.24, 10.51],
  [-228.61, 10.35],
  [-235.11, 10.59],
  [-238.61, 12.04],
  ...gravelRoad.slice(0, -2).reverse(),
  [-290.46, 35.9],
  [-297.48, 36.81],
]
export const upperRoutes = [
  [
    [-191, 10.37],
    [-209.66, 10.48],
    [-210, 18],
    [-211, 30],
    [-213.3, 41.54],
    [-221.2, 43.02],
    [-229.71, 42.6],
    [-232.69, 40.35],
  ],
  gravelRoad.slice(0, -1).reverse(),
  wheelTrack.slice(0, 6),
  [
    [-232.69, 40.35],
    [-239.11, 37.6],
    [-244.77, 37.8],
    [-249.71, 38.71],
    [-253.25, 38.41],
  ],
]

// The earlier skyline had a coarse envelope in the same footprint.
// Use the outline centroid so polygon winding and vertex order do not matter.
export function replacesRoof(foot) {
  if (!foot.some(([x, z]) => inside(greenhouse, x, z, 2))) return false
  const sum = foot.reduce(([a, b], [x, z]) => [a + x, b + z], [0, 0])
  return inside(greenhouse, sum[0] / foot.length, sum[1] / foot.length, 0.5)
}
// Approximate clearing for viewing the bid design, retaining the trees
// outside the work area along the old pad and adjacent road.
export const buildingClearing = (x, z) =>
  x >= -252 &&
  x <= -217 &&
  z >= -7.7 &&
  z < 39.5 &&
  (z <= 10.5 || x > -252 + 0.264 * (z - 10.5)) &&
  (z >= 0 || x < -218 + z * 0.5)
export const inGrove = (x, z) => {
  if (x > -206) return false
  // Follow the bounds of the finer hillside crown survey. The narrow
  // drive approaches the lower edge of the grove on both bends.
  const detailed = x >= -406 && Math.abs(z) <= 70 && (x >= -380 || z <= 33)
  return meadowClearance(x, z) > (detailed ? -42 : -15.5)
}

// Vegetation around the gravel road was visible through the survey's
// canopy gaps. For the near stems use the mapped tree symbols on C200
// and a nearby crown height. Elsewhere retain separated canopy peaks.
const roadsideTrees = [
  [-249.7, 52.95],
  [-242.85, 55.8],
  [-242.01, 53.01],
  [-244.5, 51.59],
  [-255.59, 47.4],
  [-258.44, 47.22],
  [-244.36, 33.14],
  [-244.5, 31.05],
  [-239.09, 26.66],
  [-233.8, 27.33],
  [-232.19, 35.19],
  [-238.16, 20.86],
  [-237.39, 18.31],
  [-231.43, 12.11],
]
export function nearLine(line, x, z, f) {
  for (let i = 1; i < line.length; i++) {
    const [u, v] = line[i - 1]
    const dx = line[i][0] - u,
      dz = line[i][1] - v
    const t = Math.max(0, Math.min(1, ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz)))
    if ((x - u - t * dx) ** 2 + (z - v - t * dz) ** 2 < f * f) return true
  }
  return false
}
export function grove(peaks, existing, ground) {
  const result = []
  function allowed(x, z) {
    if (x > -219 && z >= -20 && z < 47) return false
    if (z < -2 && nearLine(driveExit, x, z, 4.51)) return false
    if (x > -252 && x < -225 && z > 36.8 && z < 49) return false
    if (x > -245.4 && x < -228.9 && z < 37 && z > 31.7) return false
    if (x > -237 && x < -220 && z > 38.8 && z < 47) return false
    return !upperRoutes.some((line) => nearLine(line, x, z, 1.36)) && !nearLine(wheelTrack, x, z, 1.45)
  }
  for (const [x, z] of roadsideTrees) {
    if (nearLine(wheelTrack, x, z, 0.91)) continue
    let best = 5.2,
      peak
    for (const t of peaks) {
      const d = Math.hypot(t[0] - x, t[1] - z)
      if (d < best) {
        best = d
        peak = t
      }
    }
    if (!peak) continue
    const [u, v, h, r] = peak
    result.push([x, z, Math.max(3.2, ground(u, v) + h - ground(x, z)), Math.min(3.28, r)])
  }
  for (const [x, z, h, r] of peaks) {
    if (!inGrove(x, z) || !allowed(x, z)) continue
    if (x > -216 && existing.some(([u, v]) => Math.hypot(x - u, z - v) < 3.6)) continue
    if (result.some(([u, v, , s]) => Math.hypot(x - u, z - v) < 0.61 * (r + s))) continue
    result.push([x, z, h, r])
  }
  return result
}
