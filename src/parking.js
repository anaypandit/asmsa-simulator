import { origin, volume, segmentBox } from './layout.js'

// The road climbs around a separate asphalt court. Its short return
// beside the residence lawn sits about three metres below the shop bays.
// These outlines follow the edges of the dark ground returns and the
// July aerial, including the open turning aisle in front of the sheds.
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
  [-106.98, -20.916],
  [-106.13, -19.672],
  [-105.586, -17.253],
  [-104.791, -15.402],
  [-102.494, -14.183],
  [-101.31, -14.162],
  [-99.943, -15.396],
  [-99.16, -16.802],
  [-96.212, -15.52],
  [-96.184, -9.309],
  [-103.515, -1.849],
  [-109.706, 1.771],
  [-110.551, 2.874],
  [-110.191, 4.016],
  [-108.718, 4.451],
  [-100.897, 4.907],
  [-100.38, 13.921],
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
export const courtTurn = [
  [-95.494, -27.645],
  [-90.957, -26.938],
  [-90.855, -22.932],
  [-90.779, -18.027],
  [-91.095, -13.45],
  [-88.792, -13.311],
  [-87.711, -10.824],
  [-87.203, -3.178],
  [-86.229, 10.42],
  [-86.361, 11.577],
  [-87.357, 12.52],
  [-90.118, 12.923],
  [-92.004, 12.69],
  [-93.595, 11.71],
  [-94.324, 9.621],
  [-95.201, -1.37],
  [-96.714, -5.418],
  [-98.512, -5.739],
  [-99.712, -6.025],
]
// The wedge between the red curb and diagonal end walk is grass.
// The brighter inner strip in the 2025 scan continues north to that
// wedge. The photograph also shows a cut in the curb beside the pad.
export const courtAprons = [
  [
    [-91.169, -13.643],
    [-89.047, -13.58],
    [-87.54, -13.414],
    [-86.178, -12.63],
    [-86.535, -10.007],
    [-88.884, -9.884],
    [-92.064, -9.962],
    [-92.17, -12.079],
  ],
  [
    [-90.693, -24.484],
    [-89.913, -25.94],
    [-85.34, -22.957],
    [-86.24, -21.653],
  ],
  [
    [-87.301, 10.02],
    [-85.496, 10.07],
    [-85.11, 12.201],
    [-84.076, 13.275],
    [-85.89, 17.175],
    [-86.987, 16.861],
  ],
]
export const courtIsland = [
  [-90.687, -26.632],
  [-90.756, -29.501],
  [-89.656, -31.859],
  [-87.63, -33.669],
  [-85.438, -33.893],
  [-83.717, -32.348],
  [-84.61, -28.44],
  [-85.481, -26.286],
  [-86.897, -24.7],
  [-89.67, -25.461],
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
    [-107.202, -20.88],
    [-106.278, -19.581],
    [-105.586, -17.253],
    [-104.791, -15.402],
    [-102.494, -14.183],
    [-101.31, -14.162],
    [-99.943, -15.396],
    [-98.312, -18.042],
  ],
  [[-100.483, -4.94], ...upperLot.slice(21, 28)],
  [...courtIsland, courtIsland[0]],
  courtTurn.slice(8, 17),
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
