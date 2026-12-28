import { world, local, academicAxis as axis, segmentBox, volume } from './layout.js'
import { datum } from './elevation.js'

// Ground returns in the shadow of the connector give two short runs of
// level pavement. The stair count, rails, paving seams and flanking beds
// are interpreted from public exterior views, not a measured stair plan.
const at = (u, v) => world(axis, u, v)
export const stairX = -2.272
// The reflectance break beside the Academic Building follows a single
// straight line. The sidewalk's axis also fixes the foot of the steps.
const streetAngle = 0.449
const footAngle = streetAngle - axis.a
const cosFoot = Math.cos(footAngle),
  sinFoot = Math.sin(footAngle)
export const footV = -17.632
const stairCentre = at(stairX, footV)
export const pineSidewalk = (x) => [x, stairCentre[1] - (x - stairCentre[0]) * Math.tan(streetAngle)]
export const academicWalkWidth = 2.082
// The cap straddles the reflectance line. Sample on the paving side
// of the vertical reveal to keep the cap flush with the walk.
export const pineLip = (x) => [
  x,
  pineSidewalk(x)[1] - (academicWalkWidth / 2 - 0.018) / Math.cos(streetAngle),
]
export const stairLimits = [-3.574, -0.961]
export const stairRails = [-3.405, -1.128]
export const entryFloor = 195.503 - datum
export const entryBase = 194.759 - datum
export const entryStart = -16.404
export const entryEnd = -15.034
export const entryTreads = Array.from({ length: 5 }, (_, i) => [
  entryStart + (i * (entryEnd - entryStart)) / 4,
  i === 4 ? -7.116 : entryStart + ((i + 1) * (entryEnd - entryStart)) / 4,
  entryBase + ((i + 1) * (entryFloor - entryBase)) / 5,
])

// The short stone edge turns away from the diagonal sidewalk toward
// the grass slope below the second teaching block.
export const entryEdge = [
  [-0.537, -16.004, 195.383],
  [0.941, -16.662, 195.392],
  [2.603, -17.281, 195.404],
  [4.354, -17.934, 195.389],
  [5.427, -18.29, 195.331],
  [5.995, -18.297, 195.225],
  [6.502, -18.089, 195.098],
  [6.82, -17.746, 195.069],
]
export const hillRail = [
  [-17.58, -11.698, 195.834],
  [-14.618, -11.91, 195.772],
  [-12.484, -12.132, 195.636],
  [-10.003, -12.521, 195.548],
  [-8.083, -12.983, 195.494],
  [-6.632, -13.442, 195.475],
  [-4.005, -14.328, 195.48],
]
const blocks = (line, width, height) =>
  line.slice(1).map(([u, v, high], i) => {
    const [a, b, top] = line[i]
    return segmentBox(at(a, b), at(u, v), width, Math.max(high, top) + height - 193.99, 193.99 - datum)
  })
export const entranceBarriers = [
  ...blocks(entryEdge, 0.31, 0.053),
  ...blocks(hillRail, 0.069, 1.003),
  ...stairRails.map((u) =>
    volume(axis, 'rail', u - 0.031, u + 0.031, entryStart - 0.253, entryEnd + 0.509, 194.758, 196.44),
  ),
  volume(axis, 'base', -4.019, -0.516, -33.311, -30.558, 194.216, 197.457),
  volume(axis, 'seat', -6.586, -4.765, -11.332, -9.546, 195.447, 196.289),
]
export const entryPaving = [
  [-3.779, -16.856],
  [-0.768, -17.253],
  [-0.707, -14.561],
  [0.903, -12.241],
  [0.855, -6.79],
  [-7.35, -6.931],
  [-7.275, -8.415],
  [-10.06, -9.391],
  [-14.788, -9.497],
  [-17.309, -9.463],
  [-19.279, -9.661],
  [-20.852, -10.542],
  [-21.888, -11.377],
  [-21.094, -12.047],
  [-18.584, -11.657],
  ...hillRail.map(([u, v]) => [u, v]),
].map((p) => at(...p))
export const entryBeds = [
  [
    [-21.58, -9.372],
    [-17.49, -9.576],
    [-13.491, -9.762],
    [-8.793, -9.725],
    [-6.982, -8.419],
    [-7.114, -6.933],
    [-22.517, -6.835],
  ],
  [
    [-1.037, -16.05],
    ...entryEdge.map(([u, v]) => [u, v]),
    [7.58, -15.26],
    [15.846, -15.045],
    [20.283, -15.097],
    [23.053, -14.081],
    [24.277, -12.143],
    [1.329, -12.111],
    [-0.984, -14.647],
  ],
  [
    [-8.937, -12.655],
    [-8.854, -14.863],
    [-6.812, -15.775],
    [-4.413, -16.466],
    [-3.505, -16.206],
    [-3.495, -14.331],
  ],
].map((line) => line.map((p) => at(...p)))

export function entrySteps(x, z) {
  const [u, v] = local(axis, x, z)
  if (u >= stairLimits[0] && u <= stairLimits[1]) {
    for (const [a, b, h] of entryTreads) if (v >= a && v < b) return h
  }
  return null
}
export function academicGrade(x, z, y, bed) {
  const [u, v] = local(axis, x, z)
  if (u < -8.86 || u > 7.64 || v < -19.961 || v > -6.054) return y
  const cross = Math.abs(u - stairX)
  const blend = (target, k) => {
    y += (target - y) * Math.max(0, Math.min(1, k))
  }
  // Smooth the foot of the steps into the crossfall of Pine Street.
  const slope = Math.max(0, Math.min(1, (v - entryStart) / (entryEnd - entryStart)))
  const height = entryBase + (entryFloor - entryBase) * slope
  // The diagonal sidewalk descends across the entrance. Its sloping
  // slab ends at a short apron, not at the centreline of the sidewalk.
  // Resolve the tangent and transverse offset at the foot of the stair.
  const along = (u - stairX) * cosFoot - (v - footV) * sinFoot
  const offset = (v - footV) * cosFoot + (u - stairX) * sinFoot
  const foot = 194.673 - 0.095 * along + 0.014 * offset
  blend(foot - datum, Math.min((3.51 - Math.abs(along)) / 1.698, (1.68 - Math.abs(offset)) / 0.775))
  const landing =
    height +
    Math.max(0, Math.min(1, (cross - 1.274) / 0.75, (entryStart + 0.57 - v) / 0.57)) *
      Math.max(0, foot - datum - entryBase)
  const join = Math.min(1, Math.max((v + 16.819) / 0.36, (offset - 0.856) / 0.53))
  blend(landing, Math.min((2.04 - cross) / 0.68, join, (-6.054 - v) / 1.049))
  if (v > -14.199 && u < 0.61) {
    blend(
      entryFloor,
      Math.min((u + 8.86) / 2.298, (0.61 - u) / 0.739, (v + 14.199) / 1.106, (-6.054 - v) / 1.049),
    )
  }
  if (u > -0.58 && u < 6.84) {
    for (let i = 1; i < entryEdge.length; i++) {
      const [a, b, lo] = entryEdge[i - 1]
      const [c, d, hi] = entryEdge[i]
      if (u < a || u > c) continue
      const f = (u - a) / (c - a)
      const offset = v - b - (d - b) * f
      const cap = lo + (hi - lo) * f - datum
      const base = entryBase - 0.096 - 0.094 * u
      const front = offset < (bed ? 0.55 : -0.026)
      blend(
        front ? base : cap - 0.054,
        Math.min((u + 0.58) / 0.37, (6.82 - u) / 1.56, (1.377 + offset) / 0.968, (1.997 - offset) / 1.219),
      )
    }
  }
  // A half-metre terrain triangle may be wider than a tread. Recess
  // it within the two piers, behind the vertical faces of the stair.
  if (bed && v >= entryStart - 0.085 && v <= entryEnd + 0.283 && cross < 1.515)
    y = Math.min(y, Math.max(entryBase - 0.036, height - 0.194))
  return y
}
