import { officeEave, lobbyEave } from './office-roof.js'
import { academicRoof } from './academic-corners.js'
import { hallEave } from './cic-lobby.js'
import {
  world,
  origin,
  academicAxis,
  cicAxis,
  cabAxis,
  streetPorch,
  lawnPorch,
  seligAxis,
  chapelAxis,
  chapelCanopy,
  pineAxis,
  cedarAxis,
  legacyAxis,
} from './layout.js'

// Visible roof planes in local metres with absolute elevations in NAVD88.
// The renderer and tools/check-survey.py read this same list. Slopes are
// fitted to the March 2025 airborne laser returns. Rakes, small parapets,
// seams and the way adjoining planes meet are architectural interpretations.
export const facets = []
const rect = (a, b, c, d) => [
  [a, c],
  [b, c],
  [b, d],
  [a, d],
]
function roof(group, axis, outline, plane, finish = 'metal', thickness = 0.25) {
  const vertices = outline.map(([u, v]) => {
    const [x, z] = world(axis, u, v)
    return [x, typeof plane === 'function' ? plane(u, v) : plane, z]
  })
  facets.push({ group, axis, vertices, finish, thickness })
}

const residence = 'Student Center'
const crown = (x) => 225.86 + 0.08591 * x
const inner = -24.02,
  outer = -8.33
// The two residential eaves are very slightly asymmetric about the tower.
// Keep both hips tied to the centre roof at the mitre.
roof(
  residence,
  origin,
  [
    [inner, -11.17],
    [outer, -27.18],
    [outer, 27.34],
    [inner, 11.33],
  ],
  crown,
  'charcoal',
  0.29,
)
for (const d of [-1, 1]) {
  const edge = d < 0 ? -27.18 : 27.34,
    seam = d < 0 ? -11.17 : 11.33
  const wing = (_, z) => 222.843 + 0.08484 * Math.abs(z)
  roof(residence, origin, rect(-80.84, inner, seam, edge), wing, 'charcoal', 0.26)
  roof(
    residence,
    origin,
    [
      [inner, seam],
      [inner, edge],
      [outer, edge],
    ],
    (_, z) => wing(0, z),
    'charcoal',
    0.26,
  )
  roof(
    'Student Center tower',
    origin,
    rect(-8.09, 0.12, 0, 6.06 * d),
    (_, z) => 227.698 + 0.1475 * Math.abs(z),
    'butterfly',
    0.29,
  )
}
// The laser profile shows the shallow front overhang, pitched middle,
// short fall and level apron at the junction with the main block.
// Each row is X, north edge, south edge and elevation in metres.
export const loungeProfile = [
  [-42.771, -8.077, 8.254, 222.031],
  [-41.533, -8.102, 8.263, 221.996],
  [-41.455, -8.104, 8.266, 222.092],
  [-27.131, -6.438, 6.632, 220.902],
  [-26.201, -6.315, 6.494, 220.548],
  [-23.859, -6.086, 6.317, 220.523],
]
export function loungeHeight(x) {
  for (let i = 1; i < loungeProfile.length; i++) {
    const [x0, , , h0] = loungeProfile[i - 1],
      [x1, , , h1] = loungeProfile[i]
    if (x <= x1) return h0 + (h1 - h0) * Math.max(0, (x - x0) / (x1 - x0))
  }
  return loungeProfile.at(-1)[3]
}
for (let i = 1; i < loungeProfile.length; i++) {
  const [x0, a, b] = loungeProfile[i - 1],
    [x1, c, d] = loungeProfile[i]
  roof(
    'Upper lounge',
    origin,
    [
      [x0, a],
      [x1, c],
      [x1, d],
      [x0, b],
    ],
    loungeHeight,
    i === 1 ? 'grating' : 'charcoal',
    0.24,
  )
}

const office = 'Campus Administration'
const { start: left, end: right, line: lip, height: officeRoof } = officeEave
// Use the break in return strength on the bright metal roofs. Weak
// returns continue beyond the edge in both passes. See tools/check-office-roof.py.
roof(office, cabAxis, rect(left, right, lip, 4.81), officeRoof, 'officeMetal')
roof(office, cabAxis, rect(left, 6.385, 4.81, 7.67), officeRoof, 'officeMetal')
roof(office, cabAxis, rect(left, -2.662, 7.67, 9.91), officeRoof, 'officeMetal')
roof(
  office,
  origin,
  rect(lobbyEave.start, lobbyEave.end, lobbyEave.line, 46.941),
  lobbyEave.height,
  'lobbyMetal',
)
roof(
  'Clock tower',
  cabAxis,
  rect(-14.507, -10.713, 1.412, 4.712),
  (u, v) => 220.158 - 0.00484 * u + 0.09646 * v,
  'metal',
  0.19,
)

// Lower and lawn-side lobby canopies slope gently away from the doors.
roof(office, origin, rect(0.764, 8.159, 45.783, 47.761), streetPorch, 'metal', 0.198)
roof(office, origin, rect(0.263, 5.689, 27.517, 29.672), lawnPorch, 'metal', 0.189)

// The stepped hip on Selig Hall is separate from the two steep gables
// of the chapel. Exposed edges on these roofs have a pale stone trim.
const selig = 'Helen Selig Hall'
roof(
  selig,
  seligAxis,
  rect(-16.91, -13.17, 5.01, 7.148),
  (u, v) => 209.60065 + 0.00039 * u - 0.07865 * v,
  'metal',
  0.158,
)
roof(
  selig,
  seligAxis,
  rect(14.004, 17.36, 5.01, 7.118),
  (u, v) => 208.4663 + 0.00092 * u - 0.087779 * v,
  'metal',
  0.157,
)
// The shallow central bay breaks the line of the back eave. A
// separate small rectangle falls toward the downhill path below.
roof(selig, seligAxis, rect(-1.815, 1.837, -6.415, -3.28), 217.145, 'flat', 0.173)
roof(
  selig,
  seligAxis,
  rect(-1.683, 1.692, -8.192, -6.112),
  (_, v) => 207.697 + 0.0824 * (v + 6.552),
  'metal',
  0.163,
)
const ridgeA = -12.04,
  ridgeB = 12.16
for (const d of [-1, 1]) {
  const edge = d * 5.47 + 0.05
  roof(
    selig,
    seligAxis,
    [
      [-17.48, edge],
      [17.61, edge],
      [ridgeB, 0.05],
      [ridgeA, 0.05],
    ],
    (_, v) => 218.869 - 0.496 * Math.abs(v - 0.05),
    'seligSteel',
    0.16,
  )
}
roof(selig, seligAxis, rect(-2.49, 0.6, -1.35, 5.43), 219.98, 'flat', 0.2)
for (const [u, r] of [
  [-17.48, ridgeA],
  [17.61, ridgeB],
]) {
  roof(
    selig,
    seligAxis,
    [
      [u, -5.42],
      [u, 5.52],
      [r, 0.05],
    ],
    (x) => 218.869 - 2.713 * Math.abs((x - r) / (u - r)),
    'seligSteel',
    0.16,
  )
}
roof('Selig link', chapelAxis, rect(-11.82, -5.06, -8.32, -4.48), 212.578, 'flat', 0.22)
const chapel = 'Selig Auditorium'
for (const d of [-1, 1]) {
  roof(
    chapel,
    chapelAxis,
    rect(0.03, 0.03 + d * 5.61, -9.28, 11.82),
    (u) => 220.29 - 1.26 * Math.abs(u - 0.03),
    'chapel',
    0.17,
  )
  roof(
    chapel,
    chapelAxis,
    rect(0.07, 0.07 + d * 3.78, 11.478, 15.321),
    (u) => 218.47 - 1.265 * Math.abs(u - 0.07),
    'chapel',
    0.16,
  )
  // Short raised stone coping at the three gable ends.
  for (const [a, b] of [
    [-9.36, -8.58],
    [11.22, 11.92],
  ])
    roof(
      chapel,
      chapelAxis,
      rect(0.03, 0.03 + d * 5.49, a, b),
      (u) => 221.11 - 1.26 * Math.abs(u - 0.03),
      'stone',
      0.88,
    )
  roof(
    chapel,
    chapelAxis,
    rect(0.07, 0.07 + d * 3.78, 14.96, 15.68),
    (u) => 219.25 - 1.26 * Math.abs(u - 0.07),
    'stone',
    0.23,
  )
}
roof('Auditorium entry', chapelAxis, rect(-9.46, -5.08, 9.16, 11.35), 209.15, 'flat', 0.22)
roof(
  'Auditorium entry',
  chapelAxis,
  rect(-9.48, 9.57, 11.28, 16.92),
  (_, v) => 210.1148 - 0.01884 * v,
  'flat',
  0.26,
)

roof(
  'Auditorium entry',
  chapelAxis,
  rect(...chapelCanopy.edges),
  (u, v) => 209.236 + 0.013 * u - 0.047 * (v - 17.66),
  'bronze',
  0.142,
)

const academics = 'Academic Building'
roof(academics, academicAxis, academicRoof(false), 216.724, 'flat', 0.19)
roof(academics, academicAxis, academicRoof(true), 216.715, 'flat', 0.19)
roof(
  'Academic penthouse',
  academicAxis,
  rect(-4.51, 1.56, -4.2, 2.11),
  (u, v) => 220.002 - 0.009 * u - 0.004 * v,
  'flat',
  0.21,
)
roof('Academic penthouse', academicAxis, rect(2.96, 9.04, -4.2, 2.11), 220.245, 'flat', 0.21)
roof(
  'Academic canopy',
  academicAxis,
  rect(-7.2, 1.76, 12.55, 23.92),
  (u, v) => 203.94 + 0.0117 * u - 0.0059 * v,
  'flat',
  0.39,
)
roof('Former connector', academicAxis, rect(-3.91, -0.64, -33.14, -7.15), 204.38, 'flat', 0.16)

const creative = 'Creativity & Innovation'
roof(
  creative,
  cicAxis,
  rect(hallEave, 17.58, -15.46, 18.06),
  (u, v) => 207.708 - 0.08431 * u + 0.00052 * v,
  'slate',
  0.26,
)
// The narrow break in the uphill eave exposes the stair landing.
// Returns at 198.05 m belong to the turning step, below this roof.
for (const outline of [
  rect(-16.4, hallEave + 0.02, -12.36, -10.112),
  rect(-11.586, hallEave + 0.02, -10.112, -9.196),
  rect(-16.4, hallEave + 0.02, -9.196, 17.82),
])
  roof(creative, cicAxis, outline, (u, v) => 206.192 + 0.09732 * u - 0.00051 * v, 'patina', 0.18)
// Low roof above the parking edge. This third green plane falls toward
// the academic building, at right angles to the pitch of the larger roof.
export const lowerCic = (u, v) => 198.5343 + 0.002466 * u + 0.090076 * v
roof(creative, cicAxis, rect(-19.63, -15.9, 6.71, 17.78), lowerCic, 'patina', 0.156)
roof(creative, cicAxis, rect(17.33, 20.86, -10.19, 20.43), (u) => 205.0 - 0.0887 * u, 'patina', 0.19)
roof(creative, cicAxis, rect(9.14, 17.33, 17.76, 20.43), (u) => 205.0 - 0.0887 * u, 'patina', 0.19)

const wing = 'Former Pine Wing',
  cedar = 'Former Cedar Wing',
  old = 'Former St. Joseph’s'
roof(wing, pineAxis, rect(-15.27, 22.11, -9.57, 7.98), 219.773, 'tar', 0.2)
roof(wing, pineAxis, rect(-18.64, -15.27, -1.55, 7.73), 219.78, 'tar', 0.2)
roof(wing, pineAxis, rect(-21.87, -17.779, -0.25, 7.777), 222.33, 'tar', 0.2)
roof(wing, pineAxis, rect(22.1, 33.67, -2.16, 1.83), 219.77, 'tar', 0.2)
roof(cedar, cedarAxis, rect(-11.65, 13.18, -20.02, 1.27), 214.17, 'flat', 0.27)
// The projecting bands are separate from the parapet above them. The
// 2025 returns trace four bays on Cedar and five on the downhill face.
export const cedarFront = [
  [-10.57, -6.784],
  [-5.611, 0.196],
  [1.253, 7.048],
  [8.102, 12.016],
]
export const cedarFlanks = [
  [-18.996, -12.434],
  [-11.438, -4.491],
  [-3.426, 0.715],
  [2.062, 8.864],
  [9.915, 16.38],
]
for (const [a, b] of cedarFront) roof(cedar, cedarAxis, rect(a, b, -20.939, -19.61), 214.257, 'cap', 0.237)
for (const [i, [a, b]] of cedarFlanks.entries()) {
  if (i !== 1) roof(cedar, cedarAxis, rect(-12.52, -11.07, a, b), 214.263, 'cap', 0.235)
  roof(cedar, cedarAxis, rect(12.62, 14.102, a, b), 214.264, 'cap', 0.235)
}
roof(cedar, cedarAxis, rect(-14.47, -11.45, -12.27, -4.12), 217.13, 'flat', 0.22)
roof(cedar, cedarAxis, rect(-11.83, 13.39, 1.25, 17.67), 217.665, 'flat', 0.3)
roof(cedar, cedarAxis, rect(-6.2, 7.92, 1.06, 9.41), 218.463, 'flat', 0.18)
// The cap goes behind the second unit and jogs out at the corner.
// It rises about 24 cm across the full width of the return.
const cedarCap = (u) => 218.057 + 0.04357 * u
roof(cedar, cedarAxis, rect(7.11, 12.592, -4.263, 1.217), cedarCap, 'flat', 0.196)
roof(cedar, cedarAxis, rect(7.941, 12.592, -6.226, -4.263), cedarCap, 'flat', 0.196)
for (const [a, b, c, d] of [
  [-6.56, 6.61, -34.51, -23.82],
  [-6.22, 6.13, -23.82, 22.97],
  [-6.63, 6.56, 22.97, 33.07],
  [-5.57, 5.14, 33.07, 37.61],
]) {
  roof(old, legacyAxis, rect(a, b, c, d), (u) => 220.612 + 0.0136 * u, 'tar', 0.19)
}
roof(old, legacyAxis, rect(-7.31, 6.06, -46.82, -34.51), 219.921, 'tar', 0.19)
roof(old, legacyAxis, rect(-12.953, -6.858, 37.19, 45.691), 199.437, 'tar', 0.15)
roof(old, legacyAxis, rect(-12.993, -12.435, 37.17, 45.743), 200.281, 'stone', 0.172)
roof(old, legacyAxis, rect(-12.444, -6.881, 45.173, 45.745), 200.244, 'stone', 0.175)
roof(old, legacyAxis, rect(-7.06, 5.21, 37.61, 45.96), 219.907, 'tar', 0.19)
roof(
  old,
  legacyAxis,
  rect(-5.89, 1.98, 45.28, 49.04),
  (u, v) => 222.578 - 0.0012 * u + 0.0403 * v,
  'tar',
  0.19,
)
roof(old, legacyAxis, rect(-6.41, 1.83, 15.71, 19.33), 224.71, 'tar', 0.19)
roof(
  old,
  legacyAxis,
  rect(-27.62, -6.45, -16.04, -7.84),
  (u, v) => 216.48 - 0.0007 * u - 0.0066 * v,
  'flat',
  0.22,
)
roof(
  old,
  legacyAxis,
  rect(-24.96, -11.67, -7.84, 6.77),
  (u, v) => 218.04 - 0.0014 * u + 0.0125 * v,
  'flat',
  0.22,
)
roof(old, legacyAxis, rect(-36.91, -24.91, -8.21, 6.52), 213.74, 'flat', 0.19)
roof(
  old,
  legacyAxis,
  rect(-37.14, -27.44, 6.52, 36.33),
  (u, v) => 211.294 + 0.0332 * u + 0.0009 * v,
  'tar',
  0.2,
)
roof(
  old,
  legacyAxis,
  rect(-13.98, -7.585, -16.27, -8.52),
  (u, v) => 224.112 + 0.0071 * u - 0.0057 * v,
  'tar',
  0.2,
)
roof(
  old,
  legacyAxis,
  rect(-7.51, -1.02, -7.36, -1.77),
  (u, v) => 224.077 + 0.0039 * u - 0.0322 * v,
  'tar',
  0.2,
)
roof(
  old,
  legacyAxis,
  rect(-11.76, -5.61, 2.08, 6.66),
  (u, v) => 223.426 - 0.0324 * u - 0.0015 * v,
  'tar',
  0.21,
)
roof(old, legacyAxis, rect(6.39, 8.91, -4.6, 3.27), 200.498, 'stone', 0.24)
// The fluted shoulders project a full two metres above the main cornice.
for (const v of [-3.94, 2.739]) {
  roof(old, legacyAxis, rect(7.86, 9.26, v - 0.527, v + 0.53), 202.564, 'stone', 0.239)
}
roof(old, legacyAxis, rect(8.483, 9.19, -3.51, 2.277), 201.189, 'stone', 0.372)
roof(old, legacyAxis, rect(8.73, 12.51, -4.47, 2.96), 199.021, 'flat', 0.21)
roof(
  old,
  legacyAxis,
  rect(12.46, 24.49, -7.21, 5.83),
  (u, v) => 200.157 - 0.00222 * (u - 17) - 0.00263 * v,
  'flat',
  0.23,
)
// The two stepped crowns on the Whittington elevation are open to the
// lower roof behind them. The short returns stand above the main plane.
for (const [a, b] of [
  [-7.949, -3.334],
  [2.128, 6.587],
]) {
  roof(old, legacyAxis, rect(6.348, 6.946, a, b), 223.206, 'stone', 2.76)
  for (const edge of [a, b - 1.11]) {
    roof(old, legacyAxis, rect(2.668, 6.376, edge, edge + 1.11), 223.211, 'stone', 2.73)
    for (const start of [2.71, 5.978])
      roof(old, legacyAxis, rect(start, start + 0.942, edge + 0.024, edge + 1.063), 223.586, 'stone', 0.56)
  }
}

roof(old, legacyAxis, rect(-11.68, -6.41, -8.28, 2.1), 220.62, 'tar', 0.2)
roof(old, legacyAxis, rect(-11.06, -8.4, -2.28, 1.75), 223.15, 'tar', 0.19)
roof(old, legacyAxis, rect(-1.27, 1.3, -43.03, -35.21), 222.3, 'tar', 0.18)
roof(
  old,
  legacyAxis,
  rect(-30.86, -27.69, 6.51, 33.8),
  (u, v) => 213.639 + 0.0283 * u + 0.0008 * v,
  'flat',
  0.23,
)
export const coolingBays = [
  [-5.05, -1.15],
  [0.49, 4.29],
]
for (const [a, b] of coolingBays) roof(old, legacyAxis, rect(-35.25, -29.95, a, b), 217.94, 'flat', 0.21)
roof(old, legacyAxis, rect(-33.95, -25.1, 4.59, 6.03), 215.23, 'flat', 1.56)

// Raised parapets and the two older, taller gable-end caps. Rendered
// depth goes slightly below the adjoining roof to avoid gaps.
function rim(group, axis, a, b, c, d, y, depth, width = 0.42, finish = 'cap', edges = 'nswe') {
  for (const [side, outline] of [
    ['n', rect(a, b, c, c + width)],
    ['s', rect(a, b, d - width, d)],
    ['w', rect(a, a + width, c + width, d - width)],
    ['e', rect(b - width, b, c + width, d - width)],
  ]) {
    if (edges.includes(side)) roof(group, axis, outline, y, finish, depth)
  }
}
for (const east of [false, true]) {
  const edge = academicRoof(east),
    inset = academicRoof(east, east ? 0.45 : 0.46)
  // The last edge of each outline is shared with the other wing.
  for (let i = 1; i < edge.length; i++)
    roof(
      academics,
      academicAxis,
      [edge[i - 1], edge[i], inset[i], inset[i - 1]],
      217.21,
      'cap',
      east ? 0.57 : 0.56,
    )
}
roof(academics, academicAxis, rect(0.62, 1.17, -11.401, -7.76), 217.37, 'cap', 0.81)
roof(academics, academicAxis, rect(1.14, 1.68, 8.17, 12.93), 217.39, 'cap', 0.82)
rim('Academic penthouse', academicAxis, -4.51, 1.56, -4.2, 2.11, 220.47, 0.58, 0.44, 'cap', 'nsw')
rim('Academic penthouse', academicAxis, 2.96, 9.04, -4.2, 2.11, 220.51, 0.42, 0.74, 'cap', 'nse')
roof('Academic penthouse', academicAxis, rect(7.98, 8.42, -3.5, 1.43), 220.5, 'cap', 0.44)
roof('Academic penthouse', academicAxis, rect(3.11, 8.03, 0.65, 1.4), 220.461, 'cap', 0.35)
rim('Academic canopy', academicAxis, -7.2, 1.76, 12.54, 23.92, 204.28, 0.54, 0.47, 'cap', 'swe')
rim(wing, pineAxis, -15.35, 22.22, -9.62, 8.02, 220.53, 0.82, 0.33, 'cap', 'nse')
rim(wing, pineAxis, -21.9, -17.775, -0.305, 7.817, 222.95, 0.72, 0.39)
roof(wing, pineAxis, rect(-15.325, -14.674, -9.314, -1.431), 220.516, 'cap', 0.826)
roof(wing, pineAxis, rect(-18.475, -15.316, -1.63, -1.225), 220.527, 'cap', 0.829)
roof(wing, pineAxis, rect(-18.603, -18.228, -1.617, -0.249), 220.544, 'cap', 0.835)
roof(wing, pineAxis, rect(-17.772, -15.343, 7.369, 7.788), 220.526, 'cap', 0.817)
rim(cedar, cedarAxis, -11.92, 13.44, -20.37, 1.25, 217.56, 0.336, 1.03, 'stone', 'nwe')
// Parapets step at the two projecting ends and at the junctions
// with the Pine and Cedar wings. The long rear edge is nearly flush.
rim(old, legacyAxis, -7.3, 6.11, -46.82, -34.51, 221.54, 1.69, 0.7, 'stone', 'nw')
rim(old, legacyAxis, -7.3, 6.11, -46.82, -34.51, 221.39, 1.56, 0.72, 'stone', 'e')
rim(old, legacyAxis, -7.21, 5.32, 37.61, 45.97, 221.55, 1.73, 0.76, 'stone', 'sw')
rim(old, legacyAxis, -7.21, 5.32, 37.61, 45.97, 221.31, 1.56, 0.63, 'stone', 'e')
roof(old, legacyAxis, rect(-6.7, 5.54, -34.97, -34.19), 221.81, 'stone', 2.02)
roof(old, legacyAxis, rect(-6.72, 4.82, 37.15, 37.83), 221.02, 'stone', 1.29)
for (const [a, b, c, d] of [
  [-6.64, 6.61, -34.55, -23.82],
  [-6.69, 6.56, 22.98, 33.05],
]) {
  roof(old, legacyAxis, rect(a, a + 0.51, c, d), 221.51, 'stone', 1.17)
  roof(old, legacyAxis, rect(b - 0.54, b, c, d), 221.8, 'stone', 1.24)
}
for (const [v1, v2] of [
  [-23.82, -7.96],
  [-3.35, 2.19],
  [6.8, 22.98],
]) {
  const front = v1 === -3.35 ? 6.57 : 6.18
  roof(old, legacyAxis, rect(front - 0.58, front, v1, v2), v1 === -3.35 ? 221.958 : 221.151, 'stone', 1.23)
}
roof(old, legacyAxis, rect(-5.58, -5.02, 33.05, 37.61), 221.2, 'stone', 0.84)
roof(old, legacyAxis, rect(4.71, 5.2, 33.05, 37.61), 221.27, 'stone', 0.84)
roof(old, legacyAxis, rect(5.58, 6.57, -8.03, 6.94), 220.7, 'tar', 0.19)

// Multi-level service roofs. Keep the lower, wider flashing distinct
// from the pairs of raised units resolved in the scan.
roof(old, legacyAxis, rect(-36.95, -36.45, -7.84, 6.58), 214.61, 'stone', 0.98)
roof(old, legacyAxis, rect(-35.86, -35.45, -7.41, 6.36), 214.977, 'cap', 1.32)
roof(old, legacyAxis, rect(-35.42, -30.97, -1.15, 0.49), 215.195, 'cap', 1.596)
roof(old, legacyAxis, rect(-36.87, -35.18, 6.19, 7.23), 216.16, 'cap', 6.102)
roof(old, legacyAxis, rect(-36.45, -25.06, 6.04, 6.57), 214.63, 'stone', 1.03)
roof(old, legacyAxis, rect(-26.82, -24.89, -1.68, 1.08), 216.39, 'flat', 2.72)
roof(old, legacyAxis, rect(-37.14, -30.7, 25.89, 26.36), 210.54, 'stone', 0.57)
roof(old, legacyAxis, rect(-27.73, -27.34, 6.63, 32.86), 210.79, 'stone', 0.84)
for (const v of [-11.98, -4.75]) {
  roof(cedar, cedarAxis, rect(1.17, 7.71, v, v + 0.82), 215.36, 'cap', 1.24)
}
roof(cedar, cedarAxis, rect(1.21, 2, -11.3, -4.4), 215.34, 'cap', 1.24)
roof(cedar, cedarAxis, rect(5.13, 5.59, -11.3, -4.4), 215.33, 'cap', 1.24)
// The larger rooftop units have a higher strip along one long side.
for (const u of [1.31, 5.28]) {
  roof(cedar, cedarAxis, rect(u, u + 3.39, -9.923, -5.873), 217.932, 'metal', 0.28)
  roof(cedar, cedarAxis, rect(u + 2.55, u + 3.39, -9.469, -6.196), 218.315, 'cap', 0.65)
}
roof(cedar, cedarAxis, rect(-1.88, -0.41, -15.47, -13.76), 215.085, 'cap', 1.02)
roof(cedar, cedarAxis, rect(-5.85, -5.01, -2.71, -1.77), 214.912, 'cap', 0.87)
roof(cedar, cedarAxis, rect(-11.42, 12.7, 0.86, 1.53), 217.82, 'cap', 3.75)
roof(old, legacyAxis, rect(-24.91, -11.71, 6.21, 6.77), 218.29, 'cap', 0.41)
roof(old, legacyAxis, rect(-27.58, -13.96, -16.06, -15.59), 216.975, 'cap', 0.55)
roof(old, legacyAxis, rect(-27.67, -27.25, -15.66, -8.17), 216.952, 'cap', 0.55)
roof(old, legacyAxis, rect(-26.44, -25.23, -14.06, -12.62), 217.424, 'cap', 0.93)
roof(old, legacyAxis, rect(-18.52, -17.13, -10.68, -9.09), 217.55, 'cap', 1.1)
roof(old, legacyAxis, rect(-36.04, -34.49, 27.65, 29.57), 210.96, 'flat', 0.89)
roof(old, legacyAxis, rect(-35.19, -30.05, -1.57, -1.1), 218.21, 'cap', 0.39)
roof(old, legacyAxis, rect(-35.19, -30.05, 3.85, 4.35), 218.22, 'cap', 0.39)
// Short parapets and changes in fall around the tall service volumes.
rim(old, legacyAxis, -13.98, -7.585, -16.27, -8.52, 224.416, 0.43, 0.599, 'cap')
rim(old, legacyAxis, -7.51, -1.02, -7.36, -1.77, 224.467, 0.51, 0.484, 'cap', 'nwe')
rim(old, legacyAxis, -11.76, -5.61, 2.08, 6.66, 223.951, 0.44, 0.425, 'cap', 'nsw')
rim(old, legacyAxis, -5.89, 1.98, 45.28, 49.04, 224.843, 0.71, 0.48, 'cap', 'swe')
roof(old, legacyAxis, rect(-2.18, 1.18, 43.99, 45.33), 221.66, 'tar', 1.85)
// The tall block stops at the inner edge of a lower return. Its broad
// ledge continues into the shoulder above the short roof to the south.
roof(old, legacyAxis, rect(-7.67, -5.758, -15.93, -8.29), 221.132, 'stone', 4.73)
roof(old, legacyAxis, rect(-11.742, -5.763, -8.54, -7.714), 221.116, 'stone', 3.09)
roof(old, legacyAxis, rect(-11.859, -11.385, -7.72, 2.13), 220.846, 'cap', 0.39)
roof(old, chapelAxis, rect(15.73, 18.15, -10.77, -8.54), 225.03, 'tar', 0.21)
