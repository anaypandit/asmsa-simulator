import { driveLip, driveWalk, upperDrain } from './residence-court.js'
import { origin, volume, segmentBox } from './layout.js'

// The road climbs around a separate asphalt court. Its short return
// beside the residence lawn sits about three metres below the shop bays.
// These outlines follow the edges of the dark ground returns and the
// July aerial, including the open turning aisle in front of the sheds.
const upperBend = [
  [-107.119, -20.816],
  [-106.706, -20.568],
  [-106.532, -20.096],
  [-106.412, -16.321],
  [-106.086, -15.496],
  [-105.386, -14.856],
  [-104.344, -14.394],
  [-103.321, -14.092],
  [-102.237, -14.124],
  [-101.342, -14.543],
  [-100.578, -15.18],
  [-99.797, -16.458],
  [-99.351, -17.906],
]
const lotCurb = [
  [-97.201, -5.728],
  [-99.712, -4.078],
  [-103.515, -1.849],
  [-106.814, -0.065],
  [-109.702, 1.453],
  [-110.143, 1.998],
  [-110.31, 2.624],
  [-110.14, 3.281],
  [-109.687, 3.791],
  [-109.003, 4.021],
  [-100.967, 4.372],
  [-100.38, 13.921],
]
export const upperLot = [
  [-214, -20.498],
  [-194.44, -20.74],
  [-170, -20.702],
  [-146.258, -20.825],
  [-134.117, -20.791],
  [-132.29, -11.09],
  [-128.534, -8.224],
  [-115.575, -8.326],
  [-115.28, -18.725],
  [-115.047, -20.818],
  [-110.23, -20.859],
  ...upperBend,
  [-96.213, -16.52],
  [-96.184, -9.309],
  ...lotCurb,
  [-105.446, 14.789],
  [-134.338, 16.01],
  [-164.856, 17.406],
  [-165.54, 18.086],
  [-165.967, 26.292],
  [-178.716, 26.335],
  [-181.822, 28.753],
  [-206.662, 30.188],
  [-214, 28.226],
]
// At the residence court the curved curb separates the turning aisle
// from the transverse walk and a stone bed, particularly clear in the
// 2025 city aerial. Hold the little wedge of turf north of the entrance.
export const courtTurn = [
  [-95.494, -30.149],
  [-90.252, -29.518],
  [-90.18, -27.538],
  ...driveLip,
  ...driveWalk.slice(1, 6),
  [-97.488, -7.738],
  [-95.775, -16.75],
]
export const lotMulch = [
  ...lotCurb.slice(0, -1),
  [-100.32, 4.18],
  [-99.1, 3.645],
  [-97.381, 2.628],
  [-95.87, 1.482],
  [-96.782, -2.104],
]
export const courtAprons = [driveWalk, upperDrain]
export const courtIsland = [
  [-90.18, -27.538],
  [-90.197, -29.328],
  [-90.062, -30.488],
  [-89.656, -31.859],
  [-87.63, -33.669],
  [-85.438, -33.893],
  [-83.717, -32.348],
  [-83.746, -29.181],
  [-84.335, -26.916],
  [-85.019, -24.35],
  [-86.318, -24.344],
  [-87.525, -24.675],
  [-88.515, -25.169],
  [-89.47, -25.823],
]
export const upperCurbs = [
  [
    [-205, -20.756],
    [-166.088, -20.731],
    [-134.157, -20.818],
  ],
  [
    [-115.467, -20.77],
    [-110.23, -20.815],
    ...upperBend,
    [-99.269, -19.805],
    [-99.26, -24.788],
    [-99.193, -29.861],
  ],
  lotCurb,
  courtIsland.slice(0, 7),
]
// Vertical returns roughly 46 m above the lot and two rectangular patches
// near 219 m NAVD88. Only the exterior silhouettes are represented.
export const mast = volume(origin, 'mast', -124.069, -122.827, -20.328, -19.002, 215.7, 262.13)
export const yard = [
  [-134.004, -21.194],
  [-115.616, -21.307],
  [-115.774, -8.196],
  [-130.981, -8.159],
  [-134.092, -11.002],
]
export const yardBlock = volume(origin, 'yard', -134.068, -115.696, -21.285, -8.18, 215.44, 219.492)
export const yardWalls = [
  volume(origin, 'yard', -134.068, -115.696, -21.285, -10.967, 215.44, 219.492),
  volume(origin, 'yard', -131.001, -115.696, -11.011, -8.18, 215.44, 218.325),
  segmentBox(yard[3], yard[4], 0.127, 2.24, 10.173),
]
// In the upper lot, fit the periodic paint reflectance against ground
// returns, independently for each side. The long rows are nearly parallel,
// with slight offsets in the angles of the individual stripes. The short,
// worn rows and the last bay at the turn use estimated widths and ends.
export const westRows = [
  [-170.62, -17.754, 26, 0.002, 2.741, 5.461, -1, 0, 0.058],
  [-170.896, -1.046, 25, 0.0127, 2.841, 5.314, -1, 0, 0.0304],
  [-162.187, 4.633, 31, 0.0127, 2.847, 5.335, 1, 0, 0.0207],
  [-193.107, 17.31, 9, 0.022, 2.873, 5.25, -1, 0, 0.051],
  [-192.939, 22.654, 9, 0.022, 2.887, 5.176, 1, 0, 0.048],
  [-194.917, 31.819, 7, 0.1, 2.89, 5.37, 1, 0, 0.018],
]

// Vehicle-sized groups of March returns above the asphalt. In this
// lot only, place generic cars in the corresponding stalls. Inferred
// orientation and body profiles are approximate. A dark roof can give
// few returns. The pairs below are stall number (from zero) and model.
export const observedBays = new Map(
  westRows.map((row, i) => [
    row,
    new Map(
      [
        [
          [6, 1],
          [16, 4],
        ],
        [
          [14, 1],
          [21, 0],
          [23, 3],
        ],
        [
          [8, 0],
          [20, 4],
          [29, 0],
        ],
        [[5, 1]],
        [],
        [
          [0, 1],
          [1, 3],
          [2, 1],
          [3, 4],
          [6, 0],
        ],
      ][i],
    ),
  ]),
)

// The service apron opens from the inside of the hairpin on Alumni Lane.
// Survey intensity resolves the concrete surface and the thin upper curb.
// Much of the far side of the island is rock, with a lawn at the west end.
const lawnEnd = [
  [-64.239, -52.749],
  [-74.448, -52.578],
  [-82.71, -52.258],
  [-84.974, -52.188],
  [-86.767, -51.637],
  [-88.272, -50.38],
  [-89.052, -48.633],
  [-89.137, -46.484],
  [-88.354, -44.834],
  [-86.961, -43.62],
  [-85.087, -42.998],
  [-81.943, -42.921],
  [-72.138, -43.068],
  [-64.371, -43.427],
]
// [x, toe of slope, crest] in the game frame. Keep these in sync
// with the rock placement to avoid loose stones on the asphalt.
export const northSlope = [
  [-64.292, -52.749, -43.427],
  [-60.179, -52.861, -44.117],
  [-55.047, -53.067, -44.873],
  [-51.119, -53.177, -45.384],
  [-46.561, -53.377, -46.027],
  [-42.111, -53.658, -46.933],
  [-39.974, -53.884, -46.989],
  [-33.776, -54.164, -46.891],
  [-27.615, -54.182, -46.783],
  [-20.306, -54.416, -46.702],
  [-19.005, -54.49, -47.176],
  [-15.572, -54.392, -47.497],
]
const toe = northSlope.map(([x, z]) => [x, z]),
  crest = northSlope.map(([x, , z]) => [x, z])
export const northRock = [...toe, ...crest.slice().reverse()]
export const northLawn = lawnEnd
export const northAsphalt = [
  [-96.75, -46.447],
  [-88.966, -46.534],
  ...lawnEnd.slice(8),
  ...crest.slice(1),
  [-18.474, -35.112],
  [-27.951, -33.362],
  [-29.33, -30.284],
  [-55.51, -30.125],
  [-81.991, -30.073],
  [-84.034, -30.154],
  [-83.944, -34.051],
  [-85.19, -34.984],
  [-87.769, -34.211],
  [-89.564, -32.482],
  [-90.502, -30.428],
  [-96.963, -29.872],
]
export const landingApron = [
  [-42.046, -46.901],
  [-32.16, -46.897],
  [-20.228, -46.709],
  [-18.483, -47.131],
  [-18.427, -32.25],
  [-27.92, -32.248],
  [-28.044, -36.417],
  [-42.048, -36.418],
]
export const studentCurbs = [
  [...lawnEnd, ...crest.slice(1)],
  toe,
  [
    [-83.413, -30.072],
    [-53.663, -30.109],
    // Leave a curb cut where the diagonal walk meets the ramp.
    [-34.72, -30.277],
  ],
]
export const northBays = [
  // Individual short painted bands at 2.74 m intervals, then five
  // blue pavement marks spaced farther apart at the concrete apron.
  [-66.951, -32.842, 12, 0.0032, 2.743, 5.411],
  [-40.975, -32.951, 5, 0.004, 4.002, 5.501, 0, 5],
]
