import { local } from './layout.js'

// Ground controls on the tapering lawn, walkway arc and parking aisle tie
// the 2025 city aerial to the USGS returns. The two obscured door pairs
// follow the laser transitions and ASMSA's photograph, not the roof edge.
export const residenceArc = (z) => -87.401 + z * (0.01123 + z * (0.005889 - 0.00003158 * z))
export const arcStation = (z) => [residenceArc(z), z]

// The west arc continues around the end of the south wing. Two closely
// spaced bands cross the sunlit walk. The laser profile resolves a second
// drop under the building's shadow. The two pairs of risers are inferred.
export const southAxis = { x: -85.788, z: 16.5, a: -Math.atan2(1, 0.183) }
export const southHalf = 0.782
export function southStation(z) {
  return [southAxis.x + 0.183 * (z - southAxis.z), z]
}
// Start and end along the flight, top levels relative to 206 m NAVD88.
export const southTreads = [
  [-2.34, -1.166, 7.773, 7.73],
  [-1.166, -0.844, 7.601, 7.601],
  [-0.844, 0.918, 7.472, 7.426],
  [0.918, 1.254, 7.282, 7.282],
  [1.254, 2.36, 7.138, 7.117],
]
export function southGrade(x, z, base, deck) {
  const [u, v] = local(southAxis, x, z)
  const weight = Math.min(1, (3.75 - Math.abs(u)) / 0.99, (2.06 - Math.abs(v)) / 1.08)
  if (weight <= 0) return base
  const lerp = (a, b, lo, hi) => lo + (hi - lo) * Math.max(0, Math.min(1, (u - a) / (b - a)))
  if (deck && Math.abs(v) <= southHalf)
    for (const [a, b, h0, h1] of southTreads) if (u >= a && u <= b) return lerp(a, b, h0, h1)
  // Hold a level apron on both ends, recess the earth between them to
  // clear the nosings and connect the planting beds to the sloping sides.
  const surface = u < 0 ? lerp(-1.77, -0.53, 7.773, 7.448) : lerp(0.56, 1.84, 7.448, 7.117)
  const recess = deck ? 0 : 0.012 + 0.177 * Math.min(1, Math.max(0, (2.11 - Math.abs(u)) / 0.52))
  return base + weight * (surface - recess - base)
}

// One nearly rectangular pad at the south end, two narrow approaches
// around the pier at the north end. Both stop at the glazed thresholds.
export const westPads = [
  [
    [-85.31, -22.04],
    [-85.0, -23.61],
    [-83.91, -23.97],
    [-82.68, -23.94],
    [-82.62, -23.149],
    [-79.91, -23.149],
    [-79.91, -21.574],
    [-83.574, -21.574],
    [-83.696, -20.805],
    [-79.91, -20.805],
    [-79.91, -19.401],
    [-85.199, -19.401],
  ],
  [
    [-85.48, 19.365],
    [-79.91, 19.365],
    [-79.91, 23.185],
    [-82.068, 23.185],
    [-82.156, 23.528],
    [-84.473, 23.53],
    [-84.848, 23.428],
    [-85.104, 23.159],
    [-85.763, 20.19],
  ],
]

// The dark gray surface behind the residence lawn is distinctly lighter
// than asphalt in the returns. Angular rocks border its far side.
export const riprap = [
  [-96.645, -4.711],
  [-95.91, -3.21],
  [-95.21, -0.437],
  [-94.793, 2.151],
  [-94.559, 5.82],
  [-94.167, 8.719],
  [-93.528, 10.966],
  [-92.55, 12.615],
  [-91.565, 13.45],
  [-90.247, 13.739],
]
export const courtStone = [
  ...riprap,
  [-89.534, 13.601],
  [-87.158, 12.421],
  ...[12.421, 10, 8, 6, 4, 2, 0, -2, -4, -6, -8, -9.7].map((z) => [residenceArc(z), z]),
  [-91.98, -9.665],
  [-94.323, -6.416],
]
export const driveLip = [
  [-90.185, -25.216],
  [-90.169, -22.144],
  [-90.36, -19.69],
  [-90.621, -17.574],
  [-91.075, -15.55],
  [-91.64, -13.636],
]
export const driveWalk = [
  [-91.64, -13.636],
  [-92.424, -11.846],
  [-93.402, -10.113],
  [-94.535, -8.513],
  [-95.802, -7.004],
  [-97.201, -5.728],
  [-96.193, -4.554],
  [-94.621, -5.933],
  [-93.196, -7.621],
  [-91.726, -9.694],
  [-87.14, -9.607],
  [-86.325, -12.244],
  [-87.02, -13.345],
]
export const upperDrain = [
  [-90.18, -27.538],
  [-88.69, -27.412],
  [-88.664, -26.635],
  [-88.947, -26.118],
  [-90.173, -25.218],
]
export const islandBed = [
  [-90.07, -25.152],
  [-89.47, -25.823],
  [-88.515, -25.169],
  [-87.525, -24.675],
  [-86.318, -24.344],
  [-85.019, -24.35],
  [-85.644, -21.931],
  [-86.689, -22.221],
  [-87.843, -22.795],
  [-89.077, -23.727],
]
// Pale transverse bands in the small bank between the two parking aisles.
export const bankDividers = [
  [
    [-104.42, 0.296],
    [-103.12, 0.985],
    [-102.35, 1.785],
    [-102.03, 2.774],
    [-101.61, 4.34],
  ],
  [
    [-100.9, -1.772],
    [-100.01, -0.53],
    [-99.78, 1.118],
    [-99.1, 2.743],
    [-99.18, 3.273],
  ],
  [
    [-97.871, -3.54],
    [-97.191, -2.212],
    [-95.97, 1.48],
  ],
]
