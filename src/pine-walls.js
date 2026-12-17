import { world, local, cabAxis, pineAxis, segmentBox } from './layout.js'

// Transects across the Pine Street slope in the administration building's
// local frame. [u, outside face v, high side, low side]. Heights are local
// metres. Interpolate between breaks, especially across sparse tree cover.
// The upper cut faces the drive. The second, stone wall faces the street.
export const bank = [
  [-9.36, 20.13, -5.71, -6.037],
  [-7.98, 20.27, -5.729, -6.228],
  [-5.96, 19.896, -5.566, -6.367],
  [-3.51, 19.332, -5.378, -6.422],
  [-1.5, 18.875, -5.232, -6.327],
  [0.136, 18.612, -5.116, -6.251],
  [2.61, 18.451, -4.934, -6.081],
  [4.61, 18.367, -4.827, -6.019],
  [5.683, 18.401, -4.808, -5.99],
  [6.698, 18.667, -4.801, -5.971],
  [8.62, 19.207, -4.796, -5.957],
  [10.946, 19.991, -4.802, -5.944],
  [13.08, 20.332, -4.79, -5.948],
  [15.267, 20.578, -4.802, -5.96],
  [17.31, 20.806, -4.81, -5.93],
  [18.991, 20.993, -4.862, -5.956],
]
export const roadside = [
  [-1.19, 25.04, -6.39, -6.86],
  [0.017, 25.644, -6.164, -7.018],
  [2.04, 26.461, -6.196, -7.207],
  [5.62, 27.829, -6.296, -7.599],
  [9.22, 28.943, -6.41, -7.792],
  [12.299, 29.585, -6.486, -8.01],
  [15.611, 30.292, -6.704, -8.199],
  [19.344, 30.78, -6.86, -8.349],
  [25.622, 31.527, -7.233, -8.741],
  [31.95, 32.249, -7.542, -8.993],
  [38.17, 32.75, -7.748, -9.339],
  [46.241, 33.201, -7.929, -9.751],
  [51.14, 33.43, -8.07, -9.982],
  [56.43, 33.661, -8.639, -10.322],
  [61.006, 33.943, -9.31, -10.685],
  [66.213, 34.289, -9.835, -11.048],
  [70.72, 34.51, -10.216, -11.417],
  [73.042, 34.752, -10.391, -11.548],
  [75.152, 34.988, -10.603, -11.746],
  [79.382, 35.294, -10.877, -12.125],
  [83.069, 35.553, -11.244, -12.342],
  [86.769, 35.829, -11.467, -12.593],
  [89.637, 36.049, -11.666, -12.803],
  [90.193, 36.092, -11.711, -12.872],
  [91.454, 36.219, -12.575, -12.955],
]
// On the opposite side of the driveway there is a second short cut.
// Keep the break where the asphalt slopes down to the street.
export const avenueReturn = [
  [103.735, 37.042, -13.441, -13.846],
  [104.351, 37.075, -13.016, -13.927],
  [106.21, 37.192, -13.028, -14.013],
  [108.915, 37.391, -13.14, -14.167],
  [111.133, 37.573, -13.31, -14.314],
  [112.674, 37.682, -13.358, -14.409],
  [113.343, 37.725, -14.059, -14.452],
]
const pineLevels = [bank, roadside, avenueReturn]
const at = (u, v) => world(cabAxis, u, v)
export const wallFaces = pineLevels.map((line) =>
  line.map(([u, v, top, bottom]) => [...at(u, v), top, bottom]),
)
export const pineBarriers = pineLevels.flatMap((line) =>
  line.slice(1).map(([u, v, top, low], j) => {
    const [u0, v0, high, bottom] = line[j]
    const base = Math.min(bottom, low) - 0.22
    return segmentBox(at(u0, v0 - 0.141), at(u, v - 0.141), 0.386, Math.max(top, high) + 0.109 - base, base)
  }),
)

// Preserve the DEM between cuts. At the two lips, pull the coarse mesh
// beneath the cap so it cannot stick out through the visible vertical face.
// The collision volumes protect the discontinuities and the very ends
// feather back into the underlying slope.
export function pineGrade(x, z, base, bed = false) {
  if (x > 43 && x < 89 && z > 12 && z < 45) {
    // Retain the broad crossfall at the west end and the raised
    // planting pocket. Few first returns reach past the deep piers.
    const [a, b] = local(pineAxis, x, z)
    if (a > -23.58 && a < 22.486 && b > 4.843 && b < 11.351) {
      const bed = Math.max(0, Math.min(1, (a - 6.846) / 2.013, (14.874 - a) / 2.615, (10.411 - b) / 2.474))
      const slope = Math.max(0, Math.min(1, (10.417 - b) / 2.156)) * Math.max(0, Math.min(1, -a * 0.387))
      const edge = 198.808 - Math.min(0, a) * 0.0469 - Math.max(0, a - 3.945) * 0.0257
      const y =
        edge + 0.379 * slope + 0.647 * bed + 0.052 * Math.max(0, Math.min(1, (10.13 - b) / 3.096)) - 206
      const q = Math.max(
        0,
        Math.min(1, (a + 23.58) / 1.471, (22.486 - a) / 1.545, (b - 4.843) / 1.158, (11.351 - b) / 1.562),
      )
      base += (y - base) * q
    }
  }
  if (x < 18 || x > 138 || z < 2 || z > 57) return base
  const [u, v] = local(cabAxis, x, z)
  if (v < 16.8 || v > 39.82) return base
  const line = v < 23 ? bank : u > 98 ? avenueReturn : roadside
  if (u < line[0][0] || u > line.at(-1)[0]) return base
  const tEdge = Math.max(0, Math.min(1, (u - line[0][0]) / 1.13, (line.at(-1)[0] - u) / 1.13))
  for (let i = 1; i < line.length; i++) {
    const [ub, vb, hb, lb] = line[i]
    if (u > ub) continue
    const [ua, va, ha, la] = line[i - 1]
    const t = (u - ua) / (ub - ua),
      d = v - va - (vb - va) * t
    if (d < -1.531 || d > 1.335) return base
    const hi = ha + (hb - ha) * t,
      lo = la + (lb - la) * t
    if (bed && d > -0.69 && d < 0.344) return base + (lo - 0.043 - base) * tEdge
    const delta = d >= -0.14 ? lo - base : hi - base
    const gain = Math.min(1, (d + 1.531) / 0.859, (1.335 - d) / 0.719)
    return base + delta * gain * tEdge
  }
  return base
}

export const bankGrass = [
  [-10.29, 16.881],
  [-9.56, 16.656],
  [-6.78, 16.237],
  [-0.128, 14.34],
  [5.124, 12.669],
  [9.832, 11.377],
  [14.649, 9.929],
  [18.972, 7.47],
  [18.932, 12.702],
  [18.328, 13.135],
  ...bank
    .slice()
    .reverse()
    .map(([u, v]) => [u, v - 0.205]),
  [-10.036, 19.45],
  [-10.356, 18.63],
  [-10.397, 17.67],
].map((p) => at(...p))
export const gutter = [
  ...roadside.map(([u, v]) => at(u, v - 0.05)),
  ...roadside
    .slice()
    .reverse()
    .map(([u, v]) => at(u, v + (u < 10 ? 4.1 : 3.14))),
]
export const verge = [
  [-0.24, 24.859],
  [1.14, 24.331],
  [3.816, 23.624],
  [7.773, 23.479],
  [12.467, 23.898],
  [19.647, 24.727],
  [27.787, 25.871],
  [38.502, 27.464],
  [46.211, 27.89],
  [53.61, 27.938],
  [62.78, 28.416],
  [70.551, 28.739],
  ...roadside
    .filter(([u]) => u <= 70.72)
    .slice()
    .reverse()
    .map(([u, v]) => [u, v - 0.163]),
].map((p) => at(...p))
