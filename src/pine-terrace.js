import { datum } from './elevation.js'
import { cicAxis, local, volume, world } from './layout.js'
import { retainingCut } from './retaining.js'

// The long fall beside Pine Terrace is hidden under several trees in
// the aerial. A section at each parking stripe separates the upper grass
// strip and lower asphalt. At the bend the wall drops under the rock fill.
const face = [
  [-39.7, 197.672, 197.28],
  [-37.2, 198.01, 197.37],
  [-34.7, 198.399, 197.46],
  [-32.2, 198.72, 197.561],
  [-29.7, 199.043, 197.682],
  [-27.2, 199.395, 197.78],
  [-24.7, 199.81, 197.89],
  [-22.2, 200.14, 197.99],
  [-19.7, 200.516, 198.079],
  [-17.2, 200.913, 198.243],
  [-14.7, 201.3, 198.32],
  [-12.2, 201.721, 198.453],
  [-9.7, 202.079, 198.55],
  [-6.041, 202.62, 198.72],
].map((row) => [-60.952, ...row])
export const terraceWall = retainingCut(
  cicAxis,
  [
    ...face,
    [-59.39, -5.962, 201.52, 198.64],
    [-58.45, -5.94, 200.87, 198.61],
    [-57.43, -5.95, 200.092, 198.55],
    [-56.416, -5.922, 199.536, 198.508],
    [-55.4, -5.2, 199.394, 198.492],
    [-54.94, -4.19, 199.38, 198.54],
    [-54.94, 0, 199.696, 198.75],
    [-54.94, 5, 200.106, 198.982],
    [-54.94, 10, 200.516, 199.215],
    [-54.94, 15, 200.954, 199.448],
    [-54.94, 20, 201.4, 199.68],
    [-54.94, 24, 201.795, 199.866],
    [-54.94, 26, 202.12, 199.959],
    [-54.94, 28.1, 202.32, 200.057],
  ],
  { railTo: face.length - 1 },
)

// On the building side a narrow, lower strip follows the windows.
// Its floor stays near 195.4 m even as the outside walk climbs west.
export const academicWell = retainingCut(cicAxis, [
  [-41.119, -29.317, 197.376, 195.57],
  [-41.134, -26.016, 197.252, 195.478],
  [-40.763, -25.325, 197.153, 195.452],
  [-39.628, -24.978, 196.952, 195.482],
  [-37.257, -24.992, 196.763, 195.426],
  [-33.58, -24.958, 196.502, 195.384],
  [-30.291, -24.885, 196.195, 195.414],
  [-27.34, -24.848, 195.934, 195.45],
  [-25.056, -24.821, 195.578, 195.495],
])
// Independent fits to bright first returns on the concrete at the top
// of the window well. [u, NAVD88 height at v = -23.7, rise per metre v].
// The pavement pitches toward the lot near the corner, then levels out.
const wellSections = [
  [-46.0, 197.26, -0.086],
  [-45.2, 197.227, -0.097],
  [-44.4, 197.206, -0.094],
  [-43.6, 197.146, -0.123],
  [-42.8, 197.082, -0.141],
  [-42.0, 197.024, -0.13],
  [-41.2, 196.957, -0.132],
  [-40.4, 196.882, -0.149],
  [-39.6, 196.822, -0.166],
  [-38.8, 196.756, -0.153],
  [-38.0, 196.683, -0.145],
  [-37.2, 196.624, -0.134],
  [-36.4, 196.582, -0.08],
  [-35.6, 196.521, -0.053],
  [-34.8, 196.46, -0.043],
  [-34.0, 196.391, -0.025],
  [-33.2, 196.325, 0.002],
  [-32.4, 196.259, 0.018],
  [-31.6, 196.187, 0.02],
  [-30.8, 196.12, 0.005],
  [-30.0, 196.054, -0.013],
  [-29.2, 195.987, 0.017],
  [-28.4, 195.894, 0.041],
  [-27.6, 195.805, 0.033],
  [-26.8, 195.732, 0.012],
]
export function wellGrade(x, z, base, bed) {
  if (x < 74 || x > 100 || z < 60 || z > 74) return base
  const [u, v] = local(cicAxis, x, z)
  const weight = Math.min(
    1,
    (u + 46) / 1.6,
    (-26.8 - u) / 1.36,
    (v + 26.68) / 1.16,
    (-21.19 - v) / 1.25,
    (v + 25.14 + Math.max(0, -40.94 - u) * 0.55) / 0.59,
  )
  if (weight <= 0) return academicWell.grade(x, z, base, bed)
  let i = 1
  while (wellSections[i][0] < u) i++
  const a = wellSections[i - 1],
    b = wellSections[i]
  const t = (u - a[0]) / (b[0] - a[0])
  const across = Math.min(0.69, v + 23.7)
  const level = (row) => row[1] + across * row[2] - datum
  const fitted = level(a) + (level(b) - level(a)) * t
  const influence = weight * weight * (3 - 2 * weight)
  return academicWell.grade(x, z, base + (fitted - base) * influence, bed, influence)
}
export const terracePole = world(cicAxis, -62.28, -40.36)
export const terraceStop = world(cicAxis, -64.733, -39.617)
export const terraceBarriers = [
  ...terraceWall.barriers,
  ...academicWell.barriers,
  volume(cicAxis, 'pole', -62.445, -62.115, -40.525, -40.195, 197.292, 208.65),
  volume(cicAxis, 'post', -64.792, -64.674, -39.676, -39.558, 197.415, 200.58),
  volume(cicAxis, 'screen', -46.875, -41.04, -39.946, -33.72, 196.761, 199.42),
  volume(cicAxis, 'bed', -43.384, -41.038, -31.013, -26.22, 196.84, 198.5),
]
