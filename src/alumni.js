import { origin, segmentBox, volume, world, seligAxis } from './layout.js'
import { retainingCut } from './retaining.js'

// The return intensity of the upper walk, the sharp step in the low
// echoes, and the curved edge in the state image distinguish two walls.
// The first follows the lane. The other curves toward the back porch.
export const alumniWall = retainingCut(
  origin,
  [
    [-9.267, -53.423, 205.421, 204.432],
    [-8.166, -53.437, 206.083, 204.314],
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
    [14.851, -47.704, 205.887, 204.97],
    [14.196, -46.129, 205.888, 205.01],
    [13.566, -44.891, 205.924, 205.031],
    [13.071, -43.346, 206.017, 205.107],
  ],
  { railTo: 8 },
)
export const laneCuts = [alumniWall, alumniBend]
const lowerWalk = [
  [-3.476, -51.279],
  [-1.475, -51.697],
  [0.734, -51.601],
  [4.13, -50.119],
  [8.621, -48.272],
  [12.33, -46.653],
  [13.898, -46.107],
]
const outer = [
  [12.428, -44.98],
  [8.131, -46.657],
  [3.62, -48.438],
  [0.471, -49.93],
  [-1.837, -49.837],
  [-3.472, -49.128],
]
export const seligPaving = [
  [...lowerWalk, ...outer],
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
    [-1.425, -9.324],
    [2.651, -9.337],
    [13.217, -9.163],
    [15.742, -8.871],
    [17.53, -7.91],
    [17.693, -6.544],
    [14.961, -7.264],
    [1.732, -7.485],
    [1.342, -5.848],
    [-1.691, -5.731],
  ].map((p) => world(seligAxis, ...p)),
]
// The foundation beds are thicker under the western row of windows.
export const seligBeds = [
  [-16.901, -1.76, -6.586],
  [3.025, 16.631, -6.397],
]
export const seligBase = volume(origin, 'base', -8.059, -3.206, -52.19, -48.429, 205.841, 206.715)
export const alumniBarriers = [
  ...laneCuts.flatMap((o) => o.barriers),
  seligBase,
  ...seligBeds.map(([a, b, v]) =>
    volume(seligAxis, 'planting', a, b, v, -4.87, 203.766, a < 0 ? 207.621 : 206.019),
  ),
  segmentBox([-8.11, -52.14], [-3.232, -52.562], 0.142, 1.853, 0.06),
]
export function laneGrade(x, z, base, bed) {
  if (x < -11.3 || x > 45.81 || z < -55.64 || z > -34.5) return base
  const low = alumniWall.grade(x, z, base, bed)
  if (x < 7.56 || x > 16.9 || z < -53.324) return low
  // At the junction the upper terrace meets the back of the lower
  // cap. Fade only the soil, leaving the two road edges independent.
  return low + (alumniBend.grade(x, z, low, bed) - low) * Math.min(1, (z + 53.324) / 0.756)
}
