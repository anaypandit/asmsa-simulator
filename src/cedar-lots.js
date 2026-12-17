import { origin, segmentBox, volume } from './layout.js'
import { datum } from './elevation.js'
import { retainingCut } from './retaining.js'

// Street edge, west ramp, two different parking levels and their return.
// These heights come from sections across the sharp break in the March
// 2025 returns. The steep, exposed rock uphill has a separate profile.
export const westLip = retainingCut(origin, [
  [-91.038, -85.535, 199.78, 198.946],
  [-88, -85.214, 199.709, 198.889],
  [-85, -84.882, 199.669, 198.803],
  [-80, -84.328, 199.545, 198.702],
  [-75, -83.814, 199.469, 198.605],
  [-70, -83.505, 199.358, 198.527],
  [-65, -83.011, 199.224, 198.393],
  [-61.403, -82.693, 199.16, 198.274],
])
const eastEdge = [
  [-55.067, -82.247, 199.092, 198.202],
  [-51, -81.989, 199.094, 198.151],
  [-47, -81.745, 199.094, 198.11],
  [-43, -81.487, 199.077, 198.074],
  [-39, -81.281, 199.08, 198.01],
  [-35, -81.149, 199.016, 197.894],
  [-31, -81.097, 199.013, 197.782],
  [-27, -81.037, 198.991, 197.712],
  [-23, -80.855, 199.015, 197.571],
  [-19, -80.669, 199.004, 197.487],
  [-15.644, -80.553, 199.035, 197.256],
]
const split = [
  [-15.696, -78.239, 199.035, 197.247],
  [-15.703, -76.236, 199.077, 197.228],
  [-15.732, -74.092, 199.166, 197.223],
  [-15.739, -72.03, 199.311, 197.286],
  [-15.738, -69.88, 199.44, 197.311],
  [-15.739, -68.221, 199.594, 197.428],
  [-15.744, -66.438, 199.716, 197.541],
]
export const eastLip = retainingCut(origin, [...eastEdge, ...split], {
  railStart: eastEdge.length - 1,
  railTo: eastEdge.length + split.length - 2,
})
// East sidewalk along the lane. Just behind it, a narrow lower
// rectangle stays near 195.7 m as the sidewalk rises to 197.2 m.
export const wingDrop = retainingCut(
  origin,
  [
    [39.061, -77.946, 195.883, 195.743],
    [39.173, -76.088, 196.153, 195.746],
    [39.276, -74.012, 196.489, 195.742],
    [39.416, -72.014, 196.819, 195.808],
    [39.544, -70.052, 197.175, 195.725],
    [40.655, -70.143, 197.258, 195.724],
    [41.534, -70.29, 197.459, 195.727],
  ],
  { railStart: 1, railTo: 5 },
)
export const cedarCuts = [westLip, eastLip, wingDrop]
export const laneWalk = [
  [
    [37.312, -85.05],
    [43.268, -84.793],
    [44.246, -78.651],
    [42.413, -78.379],
    [42.621, -70.66],
    [39.766, -70.018],
    [40.226, -62.092],
    [43.971, -61.668],
    [37.166, -62.319],
  ],
  [
    [30.872, -85.044],
    [33.091, -84.949],
    [32.664, -61.201],
    [18.607, -60.115],
    [18.369, -60.831],
    [30.934, -61.038],
  ],
]

// Open steel stair. The upper and lower echoes are both present in the
// same scan. A run of 16 equal risers fits the tread returns to about
// 5 cm. The exact widths and rail spacing remain an interpretation.
export const flight = {
  left: -15.739,
  right: -14.26,
  bottom: -72.284,
  top: -68.11,
  end: -66.553,
  low: 197.342 - datum,
  high: 199.788 - datum,
  count: 16,
}
const f = flight
const rise = (f.high - f.low) / f.count,
  run = (f.top - f.bottom) / (f.count - 1)
export const cedarTreads = Array.from({ length: f.count }, (_, i) => ({
  y: f.low + (i + 1) * rise,
  z: f.bottom + i * run,
  end: i + 1 === f.count ? f.end : f.bottom + (i + 1) * run,
}))
export function onCedarStair(x, z) {
  return x >= f.left && x <= f.right && z >= f.bottom && z <= f.end
}
export function cedarStair(x, z) {
  if (!onCedarStair(x, z)) return null
  return cedarTreads[Math.min(f.count - 1, Math.floor((z - f.bottom) / run))].y
}
export function cedarGrade(x, z, base, bed) {
  if (x > 35) return wingDrop.grade(x, z, base, bed)
  if (x < -94 || x > -12 || z < -88 || z > -64) return base
  for (const cut of cedarCuts) base = cut.grade(x, z, base, bed)
  // A landing bridges over the lower paving. Carry the flatter asphalt
  // under the treads and join the upper level on its west side.
  if (x > -17.16 && x < -13.11 && z > -74.1 && z < -65.783) {
    const alpha = Math.max(0, Math.min(1, (-13.11 - x) * 1.257, (z + 74.1) * 0.846, (-65.783 - z) * 1.56))
    if (x > f.left - (bed ? 0.66 : 0)) {
      const floor = f.low - (bed ? 0.046 : 0.017) + 0.026 * (z - f.bottom)
      base += alpha * (floor - base)
    } else if (z > f.top - 0.35) {
      const weight = Math.min(1, (z - f.top + 0.35) / 0.528, (x + 17.16) / 1.163)
      base += alpha * weight * (f.high - base)
    }
  }
  return base
}

export const cedarDecks = [
  [
    [-91.293, -85.532],
    ...westLip.line.map((p) => [p.x, p.z]),
    ...eastLip.line.slice(0, eastEdge.length).map((p) => [p.x, p.z]),
    [-15.673, -66.422],
    [-20.748, -66.94],
    [-27.97, -66.66],
    [-37.31, -65.016],
    [-53.6, -64.979],
    [-61.93, -65.201],
    [-72.31, -65.94],
    [-84.9, -67.212],
    [-87.848, -67.522],
    [-87.63, -75.956],
    [-92.123, -76.335],
  ],
  [
    [-15.664, -80.576],
    [-6.233, -80.409],
    [12.51, -80.438],
    [20.481, -80.807],
    [26.929, -81.089],
    [29.977, -81.132],
    [30.187, -66.564],
    [19.56, -66.544],
    [12.51, -65.633],
    [1.16, -65.887],
    [-10.481, -66.185],
    [-15.697, -66.406],
  ],
]
// Edges of the three street openings, in the gap in the concrete.
export const cedarEntries = [
  [
    [-61.557, -87.628],
    [-54.914, -87.051],
    [-55.009, -81.918],
    [-61.413, -82.438],
  ],
  [
    [-15.82, -84.411],
    [-8.794, -84.331],
    [-8.684, -80.165],
    [-15.657, -80.217],
  ],
  [
    [19.74, -84.214],
    [27.652, -84.442],
    [27.422, -80.632],
    [19.852, -80.423],
  ],
]
export const cedarWalk = [
  [-104.01, -89.764],
  [-95, -88.812],
  [-85, -87.661],
  [-75, -86.643],
  [-65, -85.543],
  [-55, -84.685],
  [-45, -83.925],
  [-35, -83.418],
  [-25, -82.986],
  [-15, -82.74],
  [-5, -82.555],
  [6, -82.492],
  [17, -82.537],
  [25.458, -82.851],
  [29.388, -82.929],
]
export const cedarSidewalk = cedarWalk.map(([x, z]) => [x, z + 1.02])
export const cedarGrass = [
  [-91.871, -86.631],
  [-81.14, -85.568],
  [-65, -83.768],
  [-55, -83.042],
  [-45, -82.299],
  [-35, -81.816],
  [-25, -81.468],
  [-14, -81.249],
  [-4, -81.021],
  [6, -80.963],
  [13.967, -80.973],
  [24.189, -81.327],
  [27.557, -81.71],
]
export const cedarPoles = [
  [-70.408, -86.081, 208.93],
  [-32.407, -83.63, 208.62],
  [3.422, -82.576, 211.48],
  [31.138, -82.849, 211.52],
  [31.361, -64.122, 208.5],
]
export const cedarBarriers = [
  ...westLip.barriers,
  ...wingDrop.barriers,
  // The cut continues under the landing. Leave a clear exit onto the
  // upper lot beyond the last post.
  ...eastLip.barriers.slice(0, -1),
  ...cedarPoles.map(([x, z, h]) =>
    volume(origin, 'pole', x - 0.156, x + 0.156, z - 0.156, z + 0.156, 194, h),
  ),
  volume({ x: -96, z: -78, a: -0.128 }, 'slab', 4.344, 5.806, -4.643, -2.164, 199.52, 200.672),
  volume({ x: -96, z: -78, a: -0.128 }, 'slab', 4.345, 6.438, -0.32, 1.598, 199.607, 200.681),
  segmentBox([f.right, f.bottom], [f.right, f.end], 0.077, f.high - f.low + 1.1, f.low),
  segmentBox([f.left, f.end], [f.right, f.end], 0.09, f.high - f.low + 1.1, f.low),
]

// [x,z,count,row yaw,pitch,paint length,stop,marked spaces,bay yaw].
// The 2023 state image resolves angled paint on the lower level. Slanted
// stalls run the opposite way on the west side of the return wall.
export const cedarRows = [
  [-76.872, -80.911, 7, -0.092, 3.678, 5.457, -1, 0, -0.566],
  [-37.345, -78.456, 9, -0.046, 3.666, 5.417, -1, 0, -0.636],
  [-71.372, -69.774, 10, -0.065, 3.071, 5.149, 1],
  [-37.806, -68.967, 11, 0.024, 3.028, 5.258, 1],
  [4.597, -78.162, 7, 0.004, 3.718, 5.398, 0, 0, 0.672],
  [4.073, -69.658, 7, 0.002, 3.928, 5.59, 0, 0, -0.709],
]
