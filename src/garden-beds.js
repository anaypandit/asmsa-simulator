import { world, seligAxis, volume } from './layout.js'

// The StoryMap markers are visitor labels, not surveyed boundaries.
// Keep the entire block ring west of the walk. The wall, slope and
// foundations constrain the locations more closely than the tour pins.
export const spiralCenter = [-3.988, -33.13]
const bed = (x0, z0, x1, z1) =>
  [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ].map((q) => world(seligAxis, ...q))
export const displayBeds = [
  [
    [-7.72, -42.74],
    [-7.4, -43.39],
    [-6.75, -39.42],
    [-2.2, -36.38],
    [-1.75, -35.47],
    [-1.948, -34.52],
    [-2.081, -33.62],
    [-2.327, -29.58],
    [-2.593, -27.76],
    [-2.714, -21.02],
    [-9.65, -21.06],
  ],
  // West wing, facing the Diana Patch on the other side of the walk.
  bed(-16.9, -6.178, -4.18, -4.89),
  // Mouth of the turn toward Alumni Lane, below the west wing.
  [
    [2.98, -52.995],
    [8.73, -52.891],
    [10.271, -52.711],
    [11.89, -51.789],
    [12.639, -50.886],
    [13.058, -49.791],
    [12.53, -48.875],
    [11.43, -47.738],
    [8.53, -48.92],
    [4.39, -50.709],
    [2.38, -51.668],
  ],
  // Checkerboard. The path has a separate surface below the wing.
  bed(3.09, -7.276, 14.41, -4.921),
  bed(-4.742, -7.964, -2.783, -4.82),
]
export const checkerPath = bed(3.21, -8.579, 16.72, -7.274)
export const plantingBarriers = [
  { x: -6.141, z: -25.42, a: 0, w: 6.2, d: 8.34, h: 1.29, kind: 'planting' },
  { x: 8.944, z: -50.974, a: seligAxis.a, w: 5.542, d: 1.48, h: 1.65, kind: 'planting' },
  { x: spiralCenter[0], z: spiralCenter[1], a: 0, w: 2.6, d: 2.62, h: 0.54, kind: 'planting' },
  volume(seligAxis, 'planting', 4.29, 14.31, -7.227, -6.3, 203.88, 205.16),
]
