import { flagReturn } from './path-stairs.js'
import { serviceSlab, serviceSoil } from './service-walk.js'
import { pad as bayPad, pullOff } from './cic-curb.js'
import { arcStation, southStation, westPads } from './residence-court.js'
import { pineBankWalk, pineLine, pineRoadEdge, officeCrossing } from './pine-street.js'
import { crossover, pineLadder, avenueCurb, walkEdge, channelReturn } from './junction.js'
import { cedarRows, cedarSidewalk } from './cedar-lots.js'
import { westRows, northBays } from './parking.js'
import { entryPaving, stairX, footV, pineSidewalk, academicWalkWidth } from './pine-entry.js'
import { pineSoil } from './academic-lawn.js'
import { incline, borders } from './plaza-walk.js'
import { walkToRamp, walkToStair, walkToEnd, northAprons } from './north-walk.js'
import { returnWalk } from './terraces.js'
import { formerEntrance, formerWalks, whittingtonDrive, formerApron } from './frontage.js'
import {
  world,
  cicAxis,
  academicAxis,
  chapelAxis,
  seligAxis,
  cedarAxis,
  legacyAxis,
  pineAxis,
  cabAxis,
} from './layout.js'
import { plazaPath, plazaPoint, cicSign, wallBed } from './cic-plaza.js'

// Centre lines estimated from the March 2025 return intensity and the July
// 2025 orthophoto. Road edges and lane widths vary in reality. Campus map,
// terrain painting, route costs and walking figures all use this geometry.
export const widths = [9.25, 10.712, 11.52, 6.6, 6.7]
export const roads = [
  [
    [-220, 75.75],
    [-200, 73.26],
    [-180, 70.2],
    [-151, 66],
    [-130, 63.74],
    [-109, 61.48],
    [-96, 59.94],
    [-87.62, 58.55],
    ...pineLine,
    [83, 35.421],
    [112, 21.424],
    [145.63, 5.305],
  ],
  [
    [-218, -105.93],
    [-203, -105.49],
    [-193, -105.1],
    [-183, -104.51],
    [-173, -103.73],
    [-163, -102.88],
    [-152, -101.99],
    [-142, -100.87],
    [-132, -99.71],
    [-122, -98.44],
    [-112, -97.19],
    [-102, -95.96],
    [-92, -94.82],
    [-82, -93.74],
    [-72, -92.79],
    [-62, -91.78],
    [-52, -91.01],
    [-42, -90.36],
    [-32, -89.81],
    [-22, -89.43],
    [-12, -89.14],
    [-2, -88.99],
    [8, -88.92],
    [18, -89.08],
    [28, -89.24],
    [38, -89.62],
    [48, -89.82],
    [58, -90.18],
    [68, -90.51],
    [78, -90.83],
    [88, -91.11],
    [98, -91.46],
    [108, -91.72],
    [118, -92.03],
    [128, -92.51],
    [143, -92.78],
  ],
  [
    [144.52, -114],
    [141.02, -98.3],
    [140.47, -82.1],
    [140.54, -66.18],
    [141.33, -47.73],
    [142.55, -23],
    [145.63, 5.9],
    [149.07, 35],
    [151.65, 57],
    [154.37, 80],
    [158.17, 112],
    [162.75, 151],
  ],
  [
    [-211, -9.944],
    [-184.38, -10.211],
    [-154.18, -10.492],
    [-143.43, -10.527],
    [-138.665, -9.634],
    [-134.438, -7.311],
    [-131.615, -5.393],
    [-128.447, -4.374],
    [-121.549, -4.375],
    [-114.789, -4.741],
    [-111.398, -5.696],
    [-106.856, -7.708],
    // Follow the opening between the two measured curbs around the
    // upper parking island before the street narrows downhill.
    [-101.754, -9.576],
    [-98.547, -11.758],
    [-96.421, -14.44],
    [-94.972, -17.73],
    [-94.834, -24.498],
    [-95.263, -30.514],
    [-94.813, -38.861],
    [-94.384, -43.891],
    [-93.726, -47.656],
    [-92.224, -50.753],
    [-90.104, -52.921],
    [-87.461, -54.291],
    [-84.934, -54.824],
    [-78.095, -54.969],
    [-69.833, -55.236],
    [-64.008, -55.42],
    [-56.812, -55.519],
    [-51.312, -55.652],
    [-44.767, -55.957],
    [-36.982, -56.462],
    [-30.841, -56.858],
    [-22.886, -57.116],
    [-15.426, -57.172],
    [-8.32, -57.173],
    [-0.68, -57.193],
    [11.314, -57.316],
    [20.459, -57.378],
    [26.282, -57.64],
    [30.721, -58.216],
    [33.326, -59.162],
    [34.83, -61.524],
    [35.197, -63.852],
    [35.206, -69.415],
    [35.242, -78.266],
    [35.377, -89.61],
  ],
  [
    [51.0, 51.5],
    [54.01, 66.95],
    [60.35, 121.35],
    [61.39, 138.66],
    [60.97, 147.36],
  ],
]
// Follow the near curb on Cedar. The bend is enough to affect how
// much of the upper walk can be reached at the west end.
const curb = roads[1].slice(1).map(([x, z], j) => {
  const [a, b] = roads[1][j]
  return { x, a, b, slope: (z - b) / (x - a) }
})
export function northLimit(x) {
  const { a, b, slope } = curb.find((end) => x <= end.x) ?? curb.at(-1)
  return b + (x - a) * slope + widths[1] * 0.5 + 0.052
}
// [centre x,z, yaw, span, width along road, optional count, bar width, painted span and side stripe]
export const crossings = [
  officeCrossing,
  [52.15, 56.58, -1.137, 8.03, 2.4],
  [147.106, 14.287, 1.7888, 13.32, 1.975, 9, 0.342, 10.952],
  pineLadder,
  crossover,
]

const arc = (r, start, end, n = 22, x = 0, z = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = start + ((end - start) * i) / n
    return [x + Math.cos(a) * r, z + Math.sin(a) * r]
  })
const track = (w, points) => Object.assign(points, { width: w })
const mixPoint = (a, b, t) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
const quadratic = (a, b, c, count) =>
  Array.from({ length: count }, (_, i) => {
    const t = i / count
    return mixPoint(mixPoint(a, b, t), mixPoint(b, c, t), t)
  })
// Round the small changes in direction across the lawn. Limit the cut
// at each observed waypoint to 7 cm and leave actual junctions alone.
function bend(width, points, round) {
  return track(width, roundCorners(points, round))
}
function roundCorners(points, round) {
  return points.flatMap((p, i) => {
    if (!i || i === points.length - 1 || !round(...p)) return [p]
    const a = points[i - 1],
      b = points[i + 1]
    const l = Math.hypot(a[0] - p[0], a[1] - p[1]),
      r = Math.hypot(b[0] - p[0], b[1] - p[1])
    const turn = Math.hypot((a[0] - p[0]) / l + (b[0] - p[0]) / r, (a[1] - p[1]) / l + (b[1] - p[1]) / r)
    if (turn < 0.033 || turn > 0.85) return [p]
    const trim = Math.min(0.48 * l, 0.48 * r, 0.28 / turn)
    const first = mixPoint(p, a, trim / l),
      last = mixPoint(p, b, trim / r)
    return [...quadratic(first, p, last, 5), last]
  })
}
const inPlaza = (u, v) => world(cicAxis, u, v)
const inCourt = (u, v) => world(academicAxis, u, v)
const academicJunction = inCourt(2.53, 18.25)
// A curved walk separates the two lawn panels between the academic
// portico and the CIC. The bend is visible in both return intensity
// and the elevated view of Whittington Avenue.
const curve = [
  [3.81, 17.67],
  [5.13, 17.31],
  [6.42, 17.2],
  [7.67, 17.21],
  [8.98, 17.39],
  [10.22, 17.72],
  [11.43, 18.19],
  [12.53, 18.89],
  [13.54, 19.78],
  [14.42, 20.69],
  [15.4, 21.61],
  [16.69, 22.08],
]
const onCurve = curve.map(([u, v]) => inCourt(u, v))
// The plaza lawn is concentric with the square inlays. The edge
// reads about 4.93 m in the aerial and 5.0 m in return intensity.
const cicTurf = arc(4.968, -1.637, -3.193, 22, 22.745, 21.433)
export const lawnPanels = [
  [
    [3.54, 18.98],
    [4.24, 18.41],
    [5.56, 17.99],
    [7.76, 18.16],
    [9.84, 18.93],
    [11.39, 19.91],
    [12.8, 21.11],
    [12.69, 21.83],
    [11.74, 22.96],
    [10.21, 23.61],
    [8.88, 23.48],
    [7.66, 22.77],
    [6.71, 21.95],
    [5.39, 21.47],
    [4.08, 20.92],
    [3.52, 20.18],
    [3.33, 19.6],
  ],
  [
    [0.4, 15.8],
    [4.1, 14.12],
    [9.46, 14.03],
    [14.74, 13.55],
    [16.69, 11.36],
    [18.68, 11.31],
    [19.45, 13.57],
    [22.31, 13.66],
    ...cicTurf,
    [16.15, 21.79],
    ...curve.slice(0, -1).reverse(),
    [2.53, 18.25],
    [1.09, 17.57],
  ],
].map((panel) => panel.map(([u, v]) => inCourt(u, v)))
// The inner island has a rounded edge, the wall-side corners are square.
const island = lawnPanels[0]
lawnPanels[0] = island.flatMap((p, i) =>
  quadratic(mixPoint(p, island.at(i - 1), 0.5), p, mixPoint(p, island[(i + 1) % island.length], 0.5), 4),
)

// Shared routing lines are explicitly separated from the much wider areas
// of paving outside the five main entrances.
export const pavingPaths = [
  // The lawn edge moves from about 10.3 m to 10.6 m from the
  // entrance centre. Offset the arc slightly toward the clock tower.
  track(1.523, arc(9.681, -Math.PI / 2, Math.PI / 2, 88, 0, 0.134)), //0
  // The grass-to-concrete edges in the airborne reflectance agree on
  // a roughly 29 m arc, interrupted by two broad paved junctions.
  track(1.625, [
    [-1.237, -29.05],
    [0.19, -29.05],
    [3.67, -29.03],
    ...arc(28.977, -1.335, 0.487, 68),
    [23.68, 15.6],
    [21.6, 16.65],
    [19.23, 17.93],
    [16.72, 19.37],
    [14.235, 20.789],
    [11.61, 22.046],
    [9.193, 23.088],
    [6.67, 23.988],
    [4.59, 24.482],
    [2.47, 24.738],
    [-1.024, 24.81],
  ]),
  // Both sides of the center have a straight concrete edge at the
  // lawn. The route bends around the bin and joins the raised apron.
  track(2.25, [
    [-0.816, -36.09],
    [-1.237, -29.05],
    [-1.251, -22.16],
    [-1.16, -10.09],
    [-0.812, -8.71],
    [1.012, -6.97],
    [1.39, 0],
    [1.504, 5.91],
    [-0.638, 8.91],
    [-1.186, 10.17],
    [-1.201, 19.918],
    [-1.04, 21.158],
    [-1.024, 24.81],
    [-1.021, 27.8],
  ]),
  // The intensity transition gives widths of about 1.55–1.61 m
  // on the straight walk to Selig Auditorium.
  track(1.591, [
    [0.2, 0],
    [9.34, 0.069],
    [28.977, 0.057],
    [39.723, 0.041],
    // End just inside the outer arc. Its far side borders soil.
    [45.736, 0.036],
  ]),
  track(1.762, [
    [7.79, -5.16],
    [14.03, -9.24],
    [16.48, -10.92],
    [20.18, -13.24],
    [23.3, -14.69],
    [26.2, -14.1],
    [28.47, -13.38],
  ]),
  bend(
    1.755,
    [
      [7.66, 5.41],
      [11.31, 7.71],
      [13.91, 9.44],
      [16.42, 11.25],
      [19.11, 12.96],
      [22.16, 15.07],
      [23.86, 15.73],
      [26.48, 15.32],
      [29.2, 16.081],
      [34.8, 19.74],
      [36.41, 18.82],
      [39.18, 19.47],
      [41.48, 20.24],
    ],
    (x) => x > 20,
  ),
  // The garden walk joins the arc alongside Selig. The strip between
  // the arc and the building is lawn with separate concrete pads.
  bend(
    1.64,
    [
      [11.8, -26.44],
      [14.5, -25.2],
      [17.32, -24.51],
      [20.08, -23.63],
      [21.4, -22.47],
      [23.29, -21.59],
      [25.78, -20.44],
      [25.8, -19.5],
      [23.6, -14.65],
    ],
    (x) => x < 24,
  ),
  // Leave the lobby apron on the lawn side of the planting bed,
  // following the visible walk to the entrance by the stair.
  track(0, [
    [-1.22, 26.23],
    [2.47, 24.738],
    [4.59, 24.482],
    [6.67, 23.988],
    [9.193, 23.088],
    [11.61, 22.046],
    [14.235, 20.789],
    [16.72, 19.37],
    [20.4, 18.53],
    [24.4, 15.31],
  ]),
  track(1.87, [
    [25.78, -20.44],
    [27.02, -22.45],
    [28.7, -25.36],
    [30.65, -26.75],
  ]),
  track(1.472, [
    [26.2, -14.1],
    [27.07, -10.33],
    [28.42, -6.73],
    [29.47, -6.2],
    [32.8, -6.345],
    [35.22, -6.481],
    [39.389, -6.674],
    [45.743, -6.767],
  ]),
  bend(
    1.648,
    [
      [39.389, -6.674],
      [39.579, -3.08],
      [39.658, -2.17],
      [39.723, 0.041],
      [39.754, 1.91],
      [39.628, 3.84],
      [39.384, 5.756],
      [39.025, 7.829],
      [38.549, 9.96],
      [37.992, 11.86],
      [37.32, 13.85],
      [36.56, 15.768],
      [35.529, 17.891],
      [34.711, 19.445],
    ],
    (x, z) => z > 1,
  ),
  // Fit the outer walk to the exposed concrete edges in the city
  // aerial and the bright strip in the laser returns. The approach
  // from the side landing straightens just before the first crosswalk.
  track(1.344, [
    [45.743, -6.767],
    [45.709, -4.934],
    ...Array.from({ length: 25 }, (_, i) => {
      const z = i - 4
      return [45.964 - 0.0012 * z - 0.01148 * z * z, z]
    }),
  ]),
  track(0, [
    [34.15, 18.84],
    [35.1, 25.21],
    [33.18, 29.09],
    [31.32, 31.87],
    [24.72, 38.63],
    [16.19, 45.86],
    // Stay on the driveway side of the low retaining wall. The
    // short flight above the wall serves the glazed corner separately.
    [13.69, 47.93],
    [12.062, 48.42],
    [9.435, 48.062],
    [6.78, 48.062],
    [5.383, 47.325],
    [1.425, 47.37],
    [-2.125, 47.49],
    [-3.393, 47.791],
    [-5.37, 48.78],
  ]),
  pineBankWalk,
  track(1.696, [
    [-5.37, 48.78],
    [-2.51, 47.52],
    [-1.115, 46.585],
    [-1.115, 45.205],
    [-1.115, 35.496],
    [-1.103, 34.776],
    [-1.041, 33.4],
    [-1.041, 31.31],
    [-1.06, 28.59],
    [0.2, 27.8],
  ]),
  // Approximate width includes the curb. The reflectance break stays
  // about 4.7 m from the road center through the academic entrance.
  track(academicWalkWidth, [
    pineBankWalk.at(-1),
    ...[55.8, 65.49, 80.01].map(pineSidewalk),
    inCourt(stairX, footV),
    pineSidewalk(131.79),
    [135.6, 16.726],
    [138.7, 15.79],
  ]),
  // Grass verge along Pine Terrace. Keep it traversable without
  // drawing a sidewalk or a driveway through the retaining wall.
  track(0, [
    pineSidewalk(55.8),
    inPlaza(-63.84, -40.88),
    inPlaza(-63.93, -38.17),
    inPlaza(-63.93, -25.07),
    inPlaza(-63.93, -11.77),
    inPlaza(-63.85, 4.733),
    inPlaza(-63.86, 22.98),
  ]),
  track(1.79, [
    pineSidewalk(65.49),
    inPlaza(-49.177, -43.02),
    inPlaza(-48.236, -41.94),
    inPlaza(-48.001, -40.39),
    inPlaza(-48.013, -34.45),
    inPlaza(-48.24, -31),
    inPlaza(-47.55, -27.39),
    inPlaza(-46.16, -25.62),
    inPlaza(-43.05, -24.16),
    inPlaza(-40.737, -23.763),
    inPlaza(-38.64, -23.576),
    inPlaza(-34, -23.545),
    inPlaza(-29.3, -23.487),
    inPlaza(-24.95, -21.03),
    [104.21, 70.64],
    academicJunction,
  ]),
  track(0, [
    [48.62, 43.01],
    [55.02, 40.14],
    [66.17, 35.36],
    [79.1, 28.96],
    [90.74, 23.97],
  ]),
  // Whittington and the CIC plaza.
  track(2, [
    [138.7, 15.79],
    inPlaza(22.6, -67.61),
    inPlaza(22.59, -55.84),
    inPlaza(22.51, -39.53),
    inPlaza(22.42, -29.97),
    // Stay on the school side of the concrete loading bay. The
    // warning surface opens toward the bay at the middle of this run.
    inPlaza(21.55, -27.838),
    inPlaza(20.254, -26.322),
    inPlaza(19.263, -25.036),
    inPlaza(18.638, -23.452),
    inPlaza(18.28, -21.568),
    inPlaza(18.264, -19.94),
    inPlaza(18.571, -17.462),
    inPlaza(18.991, -15.91),
    inPlaza(19.745, -14.633),
    inPlaza(21.034, -13.164),
    inPlaza(21.765, -12.224),
    inPlaza(22.37, -10.84),
    inPlaza(22.37, 19.94),
    inPlaza(22.56, 32.41),
  ]),
  track(2.03, [
    academicJunction,
    ...onCurve,
    inCourt(18.11, 22.23),
    inPlaza(3.92, -17.44),
    inPlaza(6.67, -17.75),
    plazaPoint(2.11, -1.461),
    plazaPoint(4.715, -1.392),
    plazaPoint(5.445, -1.103),
    ...plazaPath,
    [136.598, 60.973],
    [139.533, 62.12],
    inPlaza(18.007, -21.763),
    inPlaza(18.264, -19.94),
    bayPad.slice(0, 2),
  ]),
  track(1.63, [
    academicJunction,
    inCourt(2.57, 19.68),
    inCourt(2.73, 20.71),
    // Pass beneath the open portico, clear of the curved CIC stair.
    inPlaza(-15.01, -18.76),
    inPlaza(-16.48, -17.59),
    inPlaza(-16.95, -16.17),
    inPlaza(-16.778, -13.54),
    inPlaza(-18.91, -13.75),
    inPlaza(-20.93, -13.91),
    inPlaza(-21.043, -4.74),
    inPlaza(-21.036, 11.368),
    inPlaza(-21.1, 16.22),
    inPlaza(-26.47, 16.19),
  ]),
  track(0, [
    [143.83, 46],
    [145.51, 60.46],
  ]),
  track(0, [inPlaza(-40.46, -13.23), inPlaza(-40.46, -4.46), inPlaza(-40.46, 25.77)]),
  // The 2025 city imagery and ground reflectance agree on the taper.
  // Follow the edge of the turf, including the slight bend at the lounge.
  track(1.533, [
    [-91.353, -12.148],
    [-89.474, -12.797],
    [-80.96, -11.848],
    [-51.73, -8.472],
    [-46.091, -7.791],
    [-42.584, -7.259],
    [-42.561, 7.358],
    [-46.173, 7.882],
    [-51.73, 8.469],
    [-80.96, 11.911],
    arcStation(12.542),
  ]),
  track(1.517, [-12.483, -10.8, -9, -7, -5, -3, -1, 1, 3, 5, 7, 9, 11, 12.542].map(arcStation)),
  track(1.615, [
    ...[-12.483, -14.302, -16.731, -18.904, -20.25].map(arcStation),
    [-84.524, -22.151],
    [-83.4, -25.23],
    [-82.021, -28.862],
    [-64.09, -28.917],
    ...walkToRamp,
  ]),
  track(1.75, walkToStair),
  track(2.26, walkToEnd),
  track(1.564, [
    arcStation(12.542),
    southStation(13.657),
    southStation(19.2),
    arcStation(20.151),
    arcStation(22.494),
  ]),
  track(1.491, [arcStation(20.151), [-80.741, 20.167]]),
  track(1.542, [arcStation(22.494), [-82.641, 22.311], [-81.093, 22.244]]),
  track(0, [
    [-1.13, -35.05],
    [-1.18, -30.1],
    [-0.76, -28.8],
    [0.19, -29.05],
  ]),
  track(1.91, [
    [-5.58, -39.61],
    [-5.51, -42.54],
    world(seligAxis, -19.203, 2.57),
    world(seligAxis, -17.993, 2.583),
  ]),
  track(0, [
    [38.161, -71.55],
    [38.084, -75.55],
    [38.035, -78.242],
    [38.1, -82.246],
    [42, -82.97],
    [63, -83.74],
    [89.25, -84.69],
    [116, -85.34],
    [127.44, -85.69],
    [129.22, -71.96],
    [132.14, -47],
    [134.61, -23],
    [136.18, -5.12],
  ]),
  track(0, [
    [11.8, -30.76],
    [10.67, -27.43],
    [8.43, -26.28],
  ]),
  track(0, [
    [38.161, -71.55],
    [38.177, -69.115],
    [38.5, -67.734],
    [38.55, -64.3],
    [38.69, -59.13],
    [38.3, -54.52],
    [36.42, -51.72],
  ]),
  track(0, [
    [29.8, -75.43],
    [13.87, -74.096],
    [-11.44, -74.031],
  ]),
  // A short diagonal closes the triangular lawn by the garden-side
  // door. Its two edges are visible in the city aerial and the scan.
  track(1.638, [
    [8.027, -27.799],
    [6.481, -28.755],
    [5.461, -29.407],
    [4.235, -30.204],
    [3.14, -30.972],
    [2.071, -31.771],
    [1.047, -32.617],
    [0.028, -33.528],
    [-0.939, -34.394],
    [-0.86, -36.15],
    [-5.58, -39.61],
  ]),
  ...[-1, 1].map((s) =>
    track(
      1.58,
      returnWalk.map(([x, z]) => [x, z * s]),
    ),
  ),
  track(1.393, [arcStation(-20.25), [-83.814, -20.137], [-80.695, -20.105]]),
  track(1.541, [
    [-84.524, -22.151],
    [-82.644, -22.341],
    [-81.136, -22.336],
  ]),
  ...formerWalks.flatMap(([base, turn, top, drive]) => [
    track(2.42, [base, turn]),
    track(1.38, [turn, top, drive]),
  ]),
  track(1.95, [
    [126.81, -81.12],
    [128.86, -64.52],
    formerEntrance,
    [134.37, -19.53],
    [136.16, -4.9],
    [136.941, 0.48],
    [137.47, 3.76],
  ]),
  track(0, [
    [41.55, 20.11],
    [39.01, 22.01],
    [38.29, 25.04],
    [40.38, 31.69],
    [40.37, 34.7],
  ]),
  // The two approaches meet on the exterior landing under the bridge.
  track(1.913, [inCourt(stairX, footV), inCourt(stairX, -12.116), inCourt(stairX, -8.38)]),
  track(1.521, [
    pineSidewalk(80.01),
    inCourt(-20.631, -10.688),
    inCourt(-17.856, -10.629),
    inCourt(-15.27, -10.851),
    inCourt(-12.646, -11.095),
    inCourt(-9.166, -11.541),
    inCourt(-7.564, -12.094),
    inCourt(-5.746, -12.843),
    inCourt(stairX, -12.116),
  ]),
  track(1.84, incline),
  track(0, [
    [-11.44, -74.031],
    [-15, -74.033],
    [-15, -72.284],
    [-15, -68.11],
    [-15, -67.5],
    [-17.54, -67.5],
  ]),
  track(0, [
    [-17.54, -67.5],
    [-17.587, -73.733],
    [-39.85, -73.94],
    [-58.39, -74.837],
    [-78.55, -75.24],
  ]),
  track(0, [
    [-58.39, -74.837],
    [-58.371, -79.374],
    [-58.349, -84.648],
  ]),
  track(0, cedarSidewalk),
  track(0, [
    [-11.44, -74.031],
    [-11.44, -80.529],
    [-11.46, -81.652],
  ]),
  track(0, [
    [29.388, -81.909],
    [31.15, -81.61],
    [36.16, -81.9],
    [38.1, -82.246],
  ]),
  // The approach around the bend has variable width. The polygon in
  // courtAprons draws the concrete, this line keeps navigation on it.
  track(0, [
    [-96.545, -5.173],
    [-95.324, -6.482],
    [-94.069, -8.006],
    [-92.646, -9.926],
    [-91.328, -11.925],
  ]),
]
// The rail at the Academic Building stair and the fence uphill of it
// project over the sidewalk. Pass just to their street side without
// pulling the actual curb, surface, joints or slope around the posts.
export const paths = pavingPaths.slice()
paths.push(
  track(0, [
    [6.78, 48.062],
    [6.69, 46.502],
    [9.76, 46.502],
    [11.26, 46.502],
    [11.27, 43.49],
    [9.5, 41],
  ]),
)
const byRail = (x, d) => {
  const [, z] = pineSidewalk(x)
  return [x, z - d]
}
const pineSlab = pavingPaths[15]
paths[15] = track(pineSlab.width, [
  ...pineSlab.slice(0, 4),
  byRail(84.12, 0.208),
  byRail(85.37, 0.208),
  pineSidewalk(88.72),
  pineSidewalk(95.13),
  byRail(97.937, 0.285),
  byRail(98.722, 0.285),
  ...pineSlab.slice(4),
])
// The square insets trace two concentric arcs. Fit the paving separately
// from the curved seat and from the street stair. Projecting the 2020
// overhead view onto the slab gives their common centre. The 2025 city
// aerial also resolves nine dark squares along each exposed arc.
const pavingU = 6.188,
  pavingV = -17.757
export const plazaCentre = inPlaza(pavingU, pavingV)
const pavingArcs = [
  [4.02, 2.388, 0.359],
  [6.15, -1.472, 0.203],
]
export const rings = pavingArcs.map(([r, a, pitch]) =>
  arc(r, a - pitch / 2, a + 8.5 * pitch, 48, pavingU, pavingV).map(([u, v]) => inPlaza(u, v)),
)
export const plazaInlays = pavingArcs.flatMap(([r, first, pitch]) =>
  Array.from({ length: 9 }, (_, i) => {
    const a = first + i * pitch
    return [...inPlaza(pavingU + r * Math.cos(a), pavingV + r * Math.sin(a)), cicAxis.a - a]
  }),
)
// The white shoulder stripes run just outside the double center stripe
// for most of Cedar Street, including the widening by the old drop-off.
const shoulders = (side) =>
  roads[1].slice(0, -2).map(([x, z], i, points) => {
    const a = points[Math.max(0, i - 1)],
      b = points[Math.min(i + 1, points.length - 1)]
    const t = Math.atan2(b[1] - a[1], b[0] - a[0])
    const r = side * 3.493
    return [x - Math.sin(t) * r, z + Math.cos(t) * r]
  })
export const cedarLines = [shoulders(-1), shoulders(1)]
// Paving wraps around the stair bed and joins the asphalt drive.
// The dark linear feature near u = 16.5 is treated as a paving seam.
export const stairApron = [
  [10.903, -5.12],
  [11.429, -7.478],
  [12.644, -8.82],
  [14.239, -8.216],
  [17.107, -5.411],
  [19.495, -0.246],
  [20.375, 0.377],
  [22.13, 1.824],
  [21.715, 2.859],
  [19.54, 3.132],
  [18.194, 3.168],
  [16.47, 3.257],
  [15.181, 3.695],
  [14.32, 4.52],
  [13.176, 4.58],
  [12.209, 4.017],
  [12.298, -4.798],
].map((p) => world(cabAxis, ...p))
// There are five small rectangles of lower reflectance next to Selig.
// The school's panorama resolves the seats at both ends of the row.
// The separate, much larger slab by the old campus has an off-centre
// cluster of low returns. Treating this object as seating is an estimate.
export const courtPads = [
  ...[
    [-8.099, 6.981],
    [-4.428, 7.316],
    [4.338, 7.351],
    [7.564, 7.531],
    [10.976, 7.721],
  ].map(([u, v]) => {
    const [x, z] = world(seligAxis, u, v)
    return { x, z, a: seligAxis.a, left: -0.91, right: 0.91, start: -0.91, end: 0.91 }
  }),
  { x: 48.666, z: 12.6, a: 0.194, left: -2.183, right: 2.063, start: -1.172, end: 1.962 },
]
export const courtTables = courtPads.map(({ x, z, a }) => [x, z, a])
export const tablePads = courtPads.map((pad) => {
  const { left, right, start, end } = pad
  return [
    [left, start],
    [right, start],
    [right, end],
    [left, end],
  ].map((p) => world(pad, ...p))
})
export const entrancePads = [
  ...northAprons,
  ...westPads,
  [
    [26.62, -12.9],
    [29.42, -12.9],
    [30.51, -7.27],
    [35.4, -7.68],
    [35.4, -6.24],
    [28.73, -6.08],
  ],
  [
    [111.43, 66.84],
    [115.61, 66.82],
    [118.67, 67.9],
    [121.84, 70.23],
    [120.16, 71.62],
    [116.64, 68.89],
    [111.23, 68.34],
  ],
]
export const curbReturns = [
  [
    [138.661, 14.82],
    [140.758, 14.063],
    [141.336, 14.219],
    [141.709, 16.141],
    [139.512, 16.856],
  ],
  [
    [136.15, 3.703],
    [135.998, 2.082],
    [138.43, 1.973],
    [138.733, 3.551],
    [137.273, 4.244],
  ],
]
// Keep each pour's joint layout and soil reveal alongside its outline.
// Service aprons meet asphalt at grade. Two court junctions have their
// own cuts, and the CAB cuts follow the corner of the screen wall.
function pour(line, { axis, flush = false, cuts = true, origin = line[0] } = {}) {
  return { line, angle: axis?.a ?? 0, flush, cuts, origin }
}
export const seligFork = roundCorners(
  [
    [15.04, -9.26],
    [17.65, -10.55],
    [20.35, -11.43],
    [23.63, -12.08],
    [25.93, -12.21],
    [27.41, -12.19],
    [34, -13.45],
    [32.34, -15],
    [30.15, -20.12],
    [25.1, -19.28],
    [21.37, -20.01],
    [20.64, -17.8],
    [19.12, -15.61],
    [17.69, -13.36],
    [15.55, -11.28],
  ],
  (x, z) => x < 26.1 && z > -18,
)
// The west edge of the patio is the sharp reflectance transition
// at x=-46.19. It carries the tables as well as the two approaches.
export const cafePatio = [
  [-46.19, -7.932],
  [-41.495, -7.857],
  [-38.91, -7.622],
  [-38.91, 7.714],
  [-41.484, 7.981],
  [-46.19, 8.036],
]
export const hardscape = [
  pour(pullOff, { axis: cicAxis, flush: true }),
  pour(
    [
      [-17.75, 3.6],
      [-17.75, 7.68],
      [-11.46, 8.44],
      [-10.91, 6.41],
      [-10.81, 4.95],
      [13.57, 5.03],
      [13.89, 8.88],
      [15.73, 10.64],
      [22.63, 9.82],
      [23.33, 1.1],
      [10, 1.1],
    ].map(([u, v]) => world(seligAxis, u, v)),
    { axis: seligAxis },
  ),
  pour([
    [-4.5, -30],
    [-0.153, -30],
    [-0.15, -19.11],
    [-0.025, -10.17],
    [-0.02, -7],
    [-4.52, -7],
  ]),
  pour([
    [-4.49, 7],
    [-0.038, 7],
    [-0.063, 18.57],
    [-0.18, 24.57],
    [0.48, 28.85],
    [-2.008, 28.33],
    [-2.008, 20.788],
    [-2.965, 20.788],
    [-2.965, 7.91],
  ]),
  pour(seligFork, { cuts: false }),
  // Concrete aprons under the two short roofs west of the auditorium.
  ...[
    [-9.487, -6.237, -4.362, -1.793],
    [-10.748, -5.185, 9.335, 11.503],
  ].map(([l, r, a, b]) =>
    pour(
      [
        [l, a],
        [r, a],
        [r, b],
        [l, b],
      ].map(([u, v]) => world(chapelAxis, u, v)),
      { axis: chapelAxis },
    ),
  ),
  pour([
    [26.41, -14],
    [32.56, -13.7],
    [32.36, -10.1],
    [31.93, -8.42],
    [30.18, -7.06],
    [28.6, -9.93],
  ]),
  // One continuous apron on the building side of the lawn walk.
  // The lawn ends in two acute corners, with a diagonal concrete
  // connection from the stair to the landing across the drive.
  pour(
    [
      ...paths[1].slice(-11).reverse(),
      [25.71, 14.61],
      [26.04, 12.369],
      [34.52, 18.729],
      [35.948, 16.536],
      [43.638, 19.937],
      [40.384, 23.216],
      [37.325, 26.924],
      [33.197, 24.13],
      [30.89, 27.71],
      [18.2, 36.2],
      [1, 32.01],
      [-0.99, 28.61],
    ],
    { axis: cabAxis, origin: world(cabAxis, 4.116, -7.54) },
  ),
  pour(
    [
      [-2, 45.33],
      [3.63, 45],
      [10.47, 42.4],
      [11.78, 44.09],
      [12.44, 45.761],
      [10.47, 49.583],
      [10.07, 52.06],
      [4.35, 51.221],
      [-3.45, 51.587],
      [-7.963, 51.177],
      [-9.191, 49.951],
      [-9.085, 46.651],
      [-7.55, 45.768],
    ],
    { flush: true },
  ),
  pour(
    [
      [91.3, 64.55],
      [106.19, 61.6],
      [114.79, 62],
      [112, 71.45],
      [109.59, 77.25],
      [99.18, 79.51],
      [96.11, 70.25],
    ],
    { axis: academicAxis },
  ),
  pour(
    [
      inCourt(22.45, 15.85),
      inCourt(24.17, 11.64),
      inCourt(27.68, 4.88),
      inCourt(31.37, 5.72),
      inCourt(33.28, 7.13),
      inCourt(35.23, 9.34),
      inCourt(36.16, 9.96),
      inCourt(37.04, 9.91),
      inCourt(37.73, 9.33),
      inCourt(38.45, 8.97),
      inCourt(40.7, 8.84),
      [147.89, 69.15],
      [142.13, 70.91],
      [136.21, 74.25],
      [124.33, 74.26],
      [114.09, 79.11],
      [106, 78.34],
      inCourt(3.76, 21.61),
      inCourt(5.11, 20),
      inCourt(10.94, 19.4),
      inCourt(16.85, 21.25),
      ...cicTurf
        .slice()
        .reverse()
        .map(([u, v]) => inCourt(u, v)),
    ],
    { cuts: false },
  ),
  pour(
    [
      [-16, -10],
      [-16, -11.96],
      [-10.81, -12.02],
      [0.46, -20.13],
      [17.04, -17.35],
      [18.65, -15.081],
      [24.59, -17.26],
      [24.54, -10.08],
      [23.48, -10.06],
      [23.48, 20.32],
      [18.3, 19.91],
      [16, 8],
    ].map(([u, v]) => inPlaza(u, v)),
    { axis: cicAxis },
  ),
  pour(
    [
      [39.32, -10.61],
      [48.34, -11.34],
      [50.33, -11.58],
      [50.04, -6.65],
      [45.67, -6.12],
      [39.32, -6.02],
    ],
    { axis: chapelAxis },
  ),
  // The service-side landing returns down the back of a narrow
  // bed. Keep its toe separate from the curved walk on the lawn.
  pour(serviceSlab, { axis: chapelAxis, cuts: false }),
  pour(
    [
      [35, -8.89],
      [38.73, -9.08],
      [38.26, -5.21],
      [35.12, -4.87],
    ],
    { axis: chapelAxis },
  ),
  pour(
    [
      [108, 73.94],
      [114.96, 74.2],
      [120.58, 72.55],
      [116.59, 79.96],
      [104.9, 81.03],
      [103, 77.01],
    ],
    { axis: academicAxis },
  ),
  pour(cafePatio, { cuts: false }),
  pour(
    [
      [16.5, -10.44],
      [21.23, -10.93],
      [21.41, 21.27],
      [8.15, 21.75],
      [8.44, 20.2],
    ].map(([u, v]) => inPlaza(u, v)),
    { axis: cicAxis },
  ),
  pour(
    [
      [-15.62, -25.34],
      [-14.41, -26.239],
      [-8.487, -25.76],
      [13.648, -23.92],
      [14.085, -18.627],
      [-5.827, -17.142],
      [-12.146, -18.732],
      [-15.11, -21.259],
    ].map(([u, v]) => world(cedarAxis, u, v)),
    { axis: cedarAxis, flush: true },
  ),
  pour(lotLineAtRear(), { axis: cicAxis, flush: true }),
  pour(entryPaving, { axis: academicAxis }),
  pour(formerApron, { axis: legacyAxis, flush: true }),
  pour(
    [
      [-45.45, -16.122],
      [-39.047, -15.842],
      [-37.384, -9.117],
      [-37.595, 24.241],
      [-43.238, 23.504],
      [-43.926, -7.766],
    ].map(([u, v]) => world(legacyAxis, u, v)),
    { axis: legacyAxis, flush: true },
  ),
  pour(
    [
      [-21.303, 7.09],
      [21.737, 5.238],
      [21.649, 7.942],
      [14.728, 8.859],
      [12.643, 9.49],
      [7.662, 9.222],
      [4.212, 9.268],
      [-1.246, 9.987],
      [-21.731, 9.683],
    ].map(([u, v]) => world(pineAxis, u, v)),
    { axis: pineAxis, flush: true },
  ),
]
// Approximate stone sizes. The large one beside the glass bay is visible
// in the school's 2024 Clock tower and Above the lawn photographs.
export const officeStones = [
  [11.75, -5.93, 0.86, 0.78, 0.79],
  [9.03, -5.41, 0.74, 0.43, 0.6],
  [7.89, -5.18, 0.46, 0.25, 0.39],
  [-7.085, -8.127, 0.736, 0.528, 0.626],
  [-4.63, -8.022, 0.676, 0.381, 0.491],
  [1.513, -7.969, 0.804, 0.325, 0.514],
].map(([u, v, w, h, d], i) => {
  const [x, z] = world(cabAxis, u, v)
  return { x, z, w, h, d, a: cabAxis.a + Math.cos(i * 2.13) * 0.26 }
})
// Low planted borders and wood-chip beds beside the walks.
export const mulchBeds = [
  pineSoil,
  [
    [8.15, 6.51],
    [13.56, 6.446],
    [13.777, 8.996],
    [12.875, 9.837],
    [10.21, 10.039],
    [8.572, 9.173],
  ].map(([u, v]) => world(pineAxis, u, v)),
  arc(1.026, -Math.PI, Math.PI, 19, -15.283, 9.445).map(([u, v]) => world(pineAxis, u, v)),
  [
    [18.15, 11.78],
    [19.32, 13.55],
    [22.62, 13.67],
    [23.99, 12.56],
    [25.57, 9.36],
    [27.24, 5.71],
    [27.99, 3.25],
    [27.669, -11.759],
    [24.179, -12.122],
    [23.568, 7.32],
    [17.777, 7.49],
  ].map((p) => inCourt(...p)),
  ...[-1, 1].map((s) =>
    [
      [-81.816, s > 0 ? 19.13 : 19.25],
      [-81.904, 13.547],
      [-80.865, 12.752],
      [-51.52, 9.157],
      [-44.77, 8.395],
      [-41.15, 7.88],
      [-41.15, 12.33],
      [-51.65, 12.33],
      [-51.78, 13.71],
      [-79.37, 13.71],
      [-79.643, s > 0 ? 19.13 : 19.25],
    ].map(([x, z]) => [x, s * z]),
  ),
  [
    [-4.95, -19.91],
    [-4.94, -5.6],
    [-2.85, -5.6],
    [-2.85, -20.91],
    [-4.96, -20.91],
  ],
  [
    [-4.95, 19.91],
    [-4.94, 5.6],
    [-2.85, 5.6],
    [-2.85, 7.846],
    [-2.368, 7.86],
    [-2.368, 10.249],
    [-2.85, 10.258],
    [-2.85, 20.91],
    [-4.96, 20.91],
  ],
  [
    [-2.084, flagReturn],
    [-3.155, flagReturn],
    [-3.6, 35.488],
    [-4.54, 35.281],
    [-5.26, 34.81],
    [-6.73, 32.44],
    [-9.48, 22.32],
    [-7.28, 20.79],
    [-2.084, 20.83],
  ],
  [
    [26.8, -24.82],
    [30.43, -25.89],
    [32.03, -16.8],
    [30.186, -14.378],
    [25.27, -16.45],
    [26.77, -20.32],
  ],
  [
    [29.87, -9.6],
    [48.42, -9.87],
    [42.56, -7.94],
    [32.11, -7.46],
  ],
  serviceSoil,
  // Return the service screen planting at the end of the brick wall.
  // The glazed lobby beside it opens onto the wider paved apron.
  [
    world(cabAxis, -10.87, -7.54),
    [4.65, 24.57],
    [6.42, 24.22],
    world(cabAxis, 4.116, -9.05),
    world(cabAxis, 4.116, -7.41),
  ],
  // The smaller bed ends at the foot of the metal stair. Its angled
  // return follows the photographs, with an estimated corner location.
  [
    [7.16, -4.78],
    [7.25, -5.47],
    [9.58, -6.57],
    [11.72, -7.44],
    [12.46, -6.54],
    [12.46, -4.78],
  ].map(([u, v]) => world(cabAxis, u, v)),
  [
    [108.56, 60.02],
    [127.95, 55.46],
    [130.26, 57.99],
    [127.51, 60.06],
    [121.58, 60.37],
    [121.2, 59.96],
    [119.01, 61.32],
    [118.5, 62.27],
    [115, 63.01],
    [110.13, 65.86],
  ],
  wallBed.map(([u, v]) => world(cicSign, u, v)),
]
// The return intensity drops sharply at the Whittington gutter. A narrow
// grass strip sits between that line and the walk, interrupted at the plaza.
export const boulevardGrass = [
  [
    [23.31, -10.27],
    [23.25, 18.63],
    [23.31, 19.12],
    [23.73, 19.52],
    [24.45, 19.65],
    [24.56, -11.95],
    [24.03, -11.53],
    [23.57, -11.01],
  ],
  [
    [23.36, -68.24],
    [23.31, -29.63],
    [23.72, -28.64],
    [24.41, -27.85],
    [24.42, -68.24],
  ],
  [
    [23.27, 26.52],
    [23.24, 37.36],
    [24.53, 37.36],
    [24.49, 25.72],
  ],
].map((line) => line.map(([u, v]) => inPlaza(u, v)))
export const warningPads = [
  bayPad,
  ...[
    [22.23, 19.53, cicAxis.a, 1.64, 0.63],
    [22.32, 25.911, cicAxis.a, 1.69, 0.63],
  ].map(([u, v, ...rest]) => [...inPlaza(u, v), ...rest]),
]
export const drives = [
  // Pine Street climbs beyond the school. A separate paved spur rises
  // more steeply toward the old field. Littlepine is on the opposite side.
  track(6.12, [
    [-83.48, 57.48],
    [-92.1, 52.28],
    [-104.42, 51.12],
    [-125.8, 49.85],
    [-163.22, 47.06],
    [-203.54, 44.95],
    [-214.61, 43.29],
  ]),
  track(4.55, [
    [-79.43, 56.76],
    [-76.14, 77.3],
    [-70.88, 108.72],
    [-65.19, 146.12],
  ]),
  track(7.14, [
    [145.63, 5.92],
    [160.61, 1.18],
    [175.66, -2.64],
  ]),
  track(6.28, [
    [151.04, -73.84],
    [154.85, -58.35],
    [160.63, -42.6],
    [173.1, -17.12],
    [177.84, -4.37],
    [185.2, 27.11],
    [195.82, 76.54],
    [201.92, 98.01],
    [208.88, 122.25],
  ]),
  track(5.85, [
    [-205, -6.8],
    [-214.51, -13.19],
    [-216.71, -22.92],
    [-219.1, -27.35],
  ]),
  track(4.63, [
    [-198.16, -103.34],
    [-196.43, -83.41],
    [-192.73, -72.68],
    [-172.4, -66.32],
  ]),
  track(5.134, whittingtonDrive),
  // Paving between the rear of the former chapel and the old campus.
  // The bright strip on the uphill side ends at the lawn.
  track(
    4.152,
    [
      [-56.83, -32.1],
      [-51.63, -25.82],
      [-48.183, -18.953],
      [-44.328, -14.191],
      [-42.34, -8.26],
      [-41.191, 5],
      [-41.11, 11],
      [-41.639, 18.462],
      [-41.616, 22.678],
    ].map(([u, v]) => world(legacyAxis, u, v)),
  ),
  track(
    5.411,
    [
      [-23, 11.672],
      [-17, 11.61],
      [2, 11.421],
      [15, 11.67],
      [18.713, 11.271],
      [20.334, 10.995],
    ].map(([u, v]) => world(pineAxis, u, v)),
  ),
  // These two strips meet on the uphill side. The bright bank and its
  // cut separate them by up to four metres at the Pine Wing end.
  track(
    5.073,
    [
      [-18.32, 21.911],
      [-15.463, 16.617],
      [-13.692, 14.859],
      [-10.194, 13.948],
      [-5.948, 12.898],
      [0.157, 11.364],
      [6.164, 9.795],
      [11.238, 8.305],
      [16.864, 6.91],
      [19.418, 6.069],
      [21.64, 4.491],
    ].map(([u, v]) => world(cabAxis, u, v)),
  ),
  track(
    5.364,
    [
      [-12.759, 15.082],
      [-11.826, 18.029],
      [-9.172, 21.007],
      [-6.924, 22.081],
      [-3.132, 21.908],
      [1.615, 21.467],
      [6.066, 21.936],
      [10.672, 22.988],
      [15.823, 24.383],
      [18.579, 25.171],
    ].map(([u, v]) => world(cabAxis, u, v)),
  ),
  track(
    5.762,
    [
      [-12.727, 18.023],
      [-10.192, 21.995],
      [-10.954, 25.934],
    ].map(([u, v]) => world(cabAxis, u, v)),
  ),
  track(5.939, [
    [-94.361, -39.367],
    [-86.986, -38.994],
    [-81.762, -39.048],
    [-67.533, -39.053],
    [-49.456, -40.527],
    [-40.081, -41.49],
    [-22.43, -41.742],
  ]),
  track(6.22, [
    [97.73, 80.06],
    [101.28, 105.85],
    [104, 109.83],
    [109.76, 113.156],
    [148.31, 108.92],
    [157.92, 107.22],
  ]),
]
// Boundaries of the service drive, bays and two gravel islands west of
// Whittington. A continuous strip of asphalt descends along the CIC. Only
// the apron across the sidewalk is concrete. The aisle has no centre path.
function lotLine(points) {
  return points.map(([u, v]) => inPlaza(u, v))
}
function lotLineAtRear() {
  return lotLine([
    [-47.974, -44.998],
    [-41.24, -47.652],
    [-41.163, -26.321],
    [-36.272, -25.876],
    [-36.789, -24.137],
    [-43.624, -24.664],
    [-46.03, -25.576],
    [-47.465, -27.304],
    [-47.914, -30.313],
  ])
}
const upperEdge = [
  [-60.99, -6.08],
  [-60.96, -37.26],
  [-60.61, -40.16],
  [-57.2, -40.061],
  [-53.14, -38.54],
  [-48.54, -37.3],
  [-48.0, -30],
  [-47.67, -26.95],
  [-46.31, -25.69],
  [-44.28, -24.22],
  [-37.99, -24.016],
  [-33.903, -23.77],
  [-28.734, -20.631],
  [-22.4, -15.54],
  [-16.69, -14.63],
  [-16.3, 16.81],
  [9.894, 17.83],
  [9.66, 20.023],
  [20.514, 20.142],
  [21.324, 19.821],
  [23.49, 20.07],
  [23.49, 25.84],
]
const outerEdge = [
  [21.301, 25.87],
  [19.319, 26.26],
  [17.31, 26.47],
  [8.47, 27.51],
  [-9.84, 29.143],
  [-22.13, 30.476],
  [-32.16, 32.202],
  [-40.71, 31.62],
]
export const lowerPavement = lotLine([
  ...upperEdge,
  ...outerEdge,
  [-50.27, 29.92],
  [-54.93, 28.103],
  [-54.943, -4.274],
  [-55.398, -5.19],
  [-56.416, -5.922],
])
export const lotBoundary = lotLine(outerEdge)
export const terraceCurb = lotLine([
  [-64.922, -38.76],
  [-64.82, -32.58],
  [-64.79, -12.67],
  [-64.74, 7.09],
  [-64.88, 25.063],
  [-65.73, 42.07],
])
export const gravelEdge = lotLine([
  [-60.935, -40.772],
  [-58.875, -41.72],
  [-51.717, -43.931],
  [-50.027, -43.67],
  [-49.126, -42.476],
  [-48.724, -37.256],
  [-53.04, -38.466],
  [-57.253, -39.913],
  [-60.976, -39.994],
])
export const medianIslands = [
  lotLine([
    [-47.91, -10.21],
    ...arc(6.583, Math.PI, 2 * Math.PI, 26, -41.44, -10.091),
    [-35.28, -9.811],
    [-39.14, -9.85],
    [-39.79, -9.04],
    [-39.65, 26.173],
    [-43.09, 26.321],
    [-43.14, -9.08],
    [-43.71, -9.73],
    [-47.54, -9.68],
  ]),
  lotLine([
    [-27.63, 16.85],
    [-19.18, 16.86],
    [-16.16, 17.21],
    [-15.96, 19.933],
    [-16.42, 22.43],
    [-18.42, 23.47],
    [-20.87, 23.59],
    ...arc(6.74, Math.PI * 0.528, Math.PI, 15, -20.94, 16.85),
  ]),
]
export const lotApron = lotLine([
  [20.44, 19.996],
  [23.286, 19.096],
  [24.53, 18.64],
  [24.53, 26.64],
  [23.19, 26.186],
  [20.54, 25.833],
])
export const lots = [
  [181.78, 109.72, 33.18, 69.32, 0.1165],
  [195.12, 29.15, 15.89, 75.26, 0.1165],
  [157.52, -57.5, 24.4, 28.1, 0.1165],
  [-148.23, -74.38, 80, 28.37, 0.017],
  [-114.58, -52.48, 22.58, 18.16, 0.01],
]
export const parkingRows = [
  ...northBays,
  ...cedarRows,
  ...westRows,
  // The last two bays face the upper wall near the access aisle.
  [...inPlaza(-58.35, -21.81), 10, cicAxis.a + Math.PI / 2, 3.05, 5.19, 0, 2],
  // The three rows have different pitches, visible in the individual
  // bright bands of paint in the airborne intensity data.
  [...inPlaza(-45.89, 6.032), 10, cicAxis.a + Math.PI / 2, 3.048],
  [...inPlaza(-37.035, 8.027), 12, cicAxis.a + Math.PI / 2, 3.026],
  [...inPlaza(-24.738, 1.246), 9, cicAxis.a + Math.PI / 2, 2.7432],
]
// The Whittington junction widens and splits at Central and Park.
// Follow the March intensity boundary, including curbside parking.
export const channel = [
  ...avenueCurb.slice().reverse(),
  [131.638, -84.134],
  [130.927, -85.448],
  [128.995, -86.269],
  [124.361, -86.93],
  [124.138, -98.721],
  [131.491, -99.172],
  [133.191, -99.868],
  [134.63, -101.952],
  [135.116, -105.521],
  [135.047, -117.31],
  [134.627, -123.02],
  [132.756, -131.471],
  [129.486, -139.84],
  [135.449, -142.67],
  [142.873, -123.409],
  [148.006, -142.556],
  [174.799, -143.417],
  [166.961, -124.331],
  [190.994, -132.361],
  [190.944, -124.269],
  [176.716, -118.197],
  ...walkEdge,
  ...channelReturn,
]
// The two bands converge at the start of the turning pocket. Keep the
// stripe independent of the navigation axis through the widened junction.
export const turnLine = [
  [139.837, -82.165],
  [139.59, -77.762],
  [139.18, -72.24],
  [138.802, -66.957],
  [138.722, -62.81],
  [138.93, -56.213],
  [139.304, -53.571],
  [139.818, -51.816],
  [141.31, -47.94],
  [142.115, -45.21],
  [142.417, -41.46],
  [142.824, -31.94],
  [142.901, -23.41],
  [143.282, -17.786],
  [144.361, -8.876],
  [145.63, 5.9],
]
// The former two-way upper approach narrows to a single lane.
export function roadWidth(i, end) {
  if (i !== 3 || end < 16) return widths[i]
  if (end < 21) return 8.557
  if (end < 24) return 7.03
  if (end < 31) return 5.299
  if (end >= 43) return 5.07
  return 5.426
}
export function roadDistance(x, z, i) {
  if (i === 0 && x >= pineLine[0][0] && x <= pineLine.at(-1)[0]) return pineRoadEdge(x, z)
  const l = roads[i]
  let best = Infinity
  for (let j = 1; j < l.length; j++) {
    const [a, b] = l[j - 1],
      dx = l[j][0] - a,
      dz = l[j][1] - b
    const k = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)))
    best = Math.min(best, Math.hypot(x - a - k * dx, z - b - k * dz) - roadWidth(i, j) / 2)
  }
  return best
}
export function streetDistance(x, z) {
  let best = Infinity
  for (let i = 0; i < roads.length; i++) best = Math.min(best, roadDistance(x, z, i))
  return best
}

export const wallsByStreet = borders
