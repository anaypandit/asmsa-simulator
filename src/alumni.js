import { local, origin, segmentBox, volume, world, seligAxis } from './layout.js'
import { gardenApron, gardenLevel } from './garden-stair.js'
import { retainingCut } from './retaining.js'

// The return intensity of the upper walk, the sharp step in the low
// echoes, and the curved edge in the state image distinguish two walls.
// The first follows the lane. The other curves toward the back porch.
// At the west end, returns on the first stair are at street level.
// The wall crest begins beside that stair, near x = −8.46 m.
export const alumniWall = retainingCut(
  origin,
  [
    [-8.458, -53.443, 206.013, 204.432],
    [-4.27, -53.469, 206.092, 203.856],
    [-0.618, -53.483, 205.998, 203.442],
    [3.177, -53.455, 205.857, 202.951],
    [6.284, -53.48, 205.806, 202.567],
    [9.264, -53.5, 205.782, 202.139],
    [10.163, -53.516, 205.772, 202.024],
    [11.33, -53.526, 204.277, 201.896],
    [13.2, -53.516, 203.763, 201.643],
    [16.35, -53.539, 203.517, 201.236],
    [19.757, -53.561, 203.043, 200.804],
    [21.94, -52.441, 202.928, 200.587],
    [24.242, -51.142, 202.844, 200.446],
    [26.76, -49.818, 202.649, 200.311],
    [29.116, -49.218, 202.548, 200.225],
    [32.064, -48.172, 202.436, 200.206],
    [34.143, -47.104, 202.405, 200.264],
    [36.995, -45.351, 202.431, 200.472],
    [38.928, -43.917, 202.561, 200.712],
    [40.512, -42.362, 202.603, 200.94],
    [41.508, -41.074, 202.652, 201.152],
    [42.584, -39.392, 202.784, 201.453],
    [43.478, -37.367, 202.953, 201.795],
    [43.751, -36.395, 202.162, 201.974],
  ],
  { railTo: 7 },
)
export const alumniBend = retainingCut(
  origin,
  [
    [9.608, -53.366, 205.798, 205.473],
    [11.065, -52.804, 205.816, 204.282],
    [12.662, -51.889, 205.804, 203.983],
    [13.954, -50.658, 205.849, 204.48],
    [14.706, -49.162, 205.894, 204.749],
    [...world(seligAxis, -2.354, -10.165), 205.976, 205.018],
  ],
  { railTo: 4 },
)
// The lane wall turns back at the opening behind the west wing. The
// 2025 returns fall from about 206 m to 205.02 m over 2.6 m, between
// two narrow lines of higher returns at the sides. The garden photograph
// shows the cap and upper landing. The division into treads is inferred.
export const porchReturn = retainingCut(seligAxis, [
  [-2.353, -7.92, 205.981, 205.024],
  [-2.682, -6.853, 205.974, 205.031],
  [-2.645, -5.244, 206.017, 205.107],
])
export const laneCuts = [alumniWall, alumniBend, porchReturn]
export const porchFlight = {
  west: -4.799,
  long: 0.442,
  north: -9.918,
  south: -8.104,
  top: -0.019,
  rise: 0.16,
  count: 6,
}
export const porchTreads = Array.from({ length: porchFlight.count + 1 }, (_, j) => {
  const { west, long, top, rise } = porchFlight
  return { from: west + (j - 1) * long, to: west + j * long, y: top - j * rise }
})
// At the two ends the planter lips meet the outside of the coping,
// stopping short of the steps. A perpendicular offset at the mitre
// would erroneously extend a terrain triangle over the entire flight.
export function lipOffset(p, d) {
  if (p === alumniBend.line.at(-1))
    return world(seligAxis, -2.354 - d, -10.165 + 0.106 * Math.min(1, d / 0.352))
  if (p === porchReturn.line[0]) return world(seligAxis, -2.353 - d, -7.92 - 0.045 * Math.min(1, d / 0.352))
  return [p.x + p.nx * d, p.z + p.nz * d]
}
const porchSides = [-10.047, -7.976]
export const porchCaps = porchSides.map((v) => [-4.945, -2.332, v - 0.146, v + 0.146])
export function byGarden(x, z) {
  if (x >= -12.5 && x <= -8.5 && z >= -54.5 && z <= -42 && gardenLevel(x, z) !== null) return true
  if (x < -5.1 || x > 18.226 || z > -42.5 || z < -52.64) return false
  const [u, v] = local(seligAxis, x, z)
  return u > -20.5 && u < 0.972 && v > -11.175 && v < -5.841
}
function porchGrade(u, v, base, bed) {
  const { west, long, north, south, top, rise, count } = porchFlight
  const width = bed ? 0.427 : 0.061
  const edge = Math.max(north - v, v - south)
  if (u < -6.35 || u > -1.21 || edge > width + 0.55) return base
  const n = (u - west) / long
  const h = bed
    ? top - rise * Math.min(count, Math.max(0, n + 0.97)) - 0.014
    : top - rise * Math.min(count, Math.max(0, Math.floor(n) + 1))
  const t = Math.max(0, Math.min(1, (u + 6.35) / 1.055, (-1.21 - u) / 0.827, (width + 0.55 - edge) / 0.55))
  return base + (h - base) * t
}
const lowerWalk = [
  [-3.476, -51.279],
  [-1.475, -51.697],
  [0.734, -51.601],
  [4.13, -50.119],
  [8.621, -48.272],
  [12.33, -46.653],
  [...world(seligAxis, -4.704, -7.916)],
]
const outer = [
  [...world(seligAxis, -4.704, -6.176)],
  [8.131, -46.657],
  [3.62, -48.438],
  [0.471, -49.93],
  [-1.837, -49.837],
  [-3.472, -49.128],
]
export const seligPaving = [
  gardenApron,
  [...lowerWalk, ...outer],
  // Recessed door at the east end of the Student Union.
  [
    [16.923, -2.774],
    [16.923, -4.965],
    [17.13, -6.834],
    [16.223, -7.646],
    [15.271, -7.725],
    [15.22, -8.959],
    [16.476, -8.837],
    [17.673, -8.369],
    [18.695, -7.223],
    [18.961, -5.43],
    [18.917, -2.774],
  ].map((p) => world(seligAxis, ...p)),
  // Extend the concrete to both landings without filling the Diana bed.
  [
    [-6.362, -9.918],
    [-0.79, -9.918],
    [-0.79, -8.104],
    [-4.77, -8.104],
    [-4.77, -7.29],
    [-6.362, -7.29],
  ].map((p) => world(seligAxis, ...p)),
  [
    [-8.212, -48.343],
    [-3.186, -48.677],
    [-3.641, -50.066],
    [-2.03, -50.792],
    [-0.683, -49.968],
    [-2.023, -47.92],
    [-1.196, -45.452],
    [-3.131, -40.727],
    [-6.264, -42.018],
    [-6.483, -43.488],
  ],
  [
    [-2.455, -9.824],
    [2.651, -9.519],
    [13.217, -9.227],
    [15.742, -8.871],
    [17.53, -7.91],
    [17.693, -6.544],
    [14.961, -7.264],
    [1.732, -7.485],
    [1.342, -5.848],
    [-2.719, -5.731],
  ].map((p) => world(seligAxis, ...p)),
]
// The foundation beds are thicker under the western row of windows.
export const seligBeds = [
  [-16.901, -2.666, -6.141],
  [3.025, 16.631, -6.397],
]
export const seligBase = volume(origin, 'base', -8.059, -3.206, -52.19, -48.429, 205.841, 206.715)
export const alumniBarriers = [
  ...laneCuts.flatMap((o) => o.barriers),
  seligBase,
  volume(seligAxis, 'planting', -4.712, -2.794, -7.906, -5.343, 204.762, 206.119),
  ...porchCaps.map(([a, b, c, d]) => volume(seligAxis, 'wall', a, b, c, d, 204.71, 206.068)),
  ...seligBeds.map(([a, b, v]) =>
    volume(seligAxis, 'planting', a, b, v, -4.87, 203.766, a < 0 ? 207.621 : 206.019),
  ),
  segmentBox([-8.11, -52.14], [-3.232, -52.562], 0.142, 1.853, 0.06),
]
export const eastBedHeight = (u) => -1.142 - 0.00842 * u
export function laneGrade(x, z, base, bed) {
  if (x > 29.81 && x < 33.883 && z > -35.856 && z < -31.281) {
    const [u, v] = local(seligAxis, x, z)
    const t = Math.max(
      0,
      Math.min(1, (u - 16.296) / 0.707, (19.852 - u) / 1.041, (v + 5.628) / 1.037, (-v - 2.179) / 0.914),
    )
    base += t * (-2.446 - 0.0062 * (u - 17) - base)
  }
  if (x < -11.3 || x > 45.81 || z < -55.64 || z > -34.5) return base
  const low = alumniWall.grade(x, z, base, bed)
  // The east wing has a continuous shallow fall up to the point where
  // it turns downhill. Keep the six rows of clay tiles on one plane.
  if (x >= 16.3 && x < 34.472 && z < -34.5) {
    const [u, v] = local(seligAxis, x, z)
    const t = Math.max(
      0,
      Math.min(1, (u - 0.842) / 2.11, (15.725 - u) / 1.629, (v + 10.971) / 1.418, (-v - 4.239) / 0.976),
    )
    if (t > 0) return low + t * (eastBedHeight(u) - low)
  }
  if (x < 7.56 || x > 16.9 || z < -53.324) return low
  // At the junction the upper terrace meets the back of the lower
  // cap. Fade only the soil, leaving the two road edges independent.
  const back = low + (alumniBend.grade(x, z, low, bed) - low) * Math.min(1, (z + 53.324) / 0.756)
  const [u, v] = local(seligAxis, x, z)
  return porchGrade(u, v, porchReturn.grade(x, z, back, bed), bed)
}
