import {
  world,
  origin,
  academicAxis,
  cicAxis,
  cabAxis,
  seligAxis,
  chapelAxis,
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
roof(
  'Upper lounge',
  origin,
  [
    [-42.76, -8.14],
    [-23.85, -6.17],
    [-23.85, 6.41],
    [-42.76, 8.29],
  ],
  (x) => 218.65 - 0.083 * x,
  'charcoal',
  0.24,
)

const office = 'Campus Administration'
const officeRoof = (u, v) => 214.405 + 0.0017 * u + 0.08586 * v
roof(office, cabAxis, rect(-12.82, 13.65, -6.24, 5.1), officeRoof)
roof(office, cabAxis, rect(-12.82, 6.93, 5.1, 7.88), officeRoof)
roof(office, cabAxis, rect(-12.82, -2.11, 7.88, 10.15), officeRoof)
roof(office, origin, rect(-1.28, 9.14, 28.8, 47.24), (_, z) => 212.109 + 0.08349 * z)
roof(
  'Clock tower',
  cabAxis,
  rect(-14.77, -10.41, 1.17, 5.01),
  (u, v) => 220.158 - 0.00484 * u + 0.09646 * v,
  'metal',
  0.19,
)

// The stepped hip on Selig Hall is separate from the two steep gables
// of the chapel. Exposed edges on these roofs have a pale stone trim.
const selig = 'Helen Selig Hall'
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
    'shingle',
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
    'shingle',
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
    'shingle',
    0.17,
  )
  roof(
    chapel,
    chapelAxis,
    rect(0.07, 0.07 + d * 3.78, 11.69, 15.7),
    (u) => 218.47 - 1.265 * Math.abs(u - 0.07),
    'shingle',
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
    0.86,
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

const academics = 'Academic Building'
roof(academics, academicAxis, rect(-23.35, 1.69, -7.82, 13.1), 216.724, 'flat', 0.19)
roof(academics, academicAxis, rect(0.69, 25.46, -12.72, 8.25), 216.715, 'flat', 0.19)
roof('Academic penthouse', academicAxis, rect(-4.41, 1.12, -4.12, 2.03), 220.02, 'flat', 0.21)
roof('Academic penthouse', academicAxis, rect(2.71, 8.89, -4.12, 2.03), 220.23, 'flat', 0.21)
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
  rect(-5.48, 17.58, -15.46, 18.06),
  (u, v) => 207.708 - 0.08431 * u + 0.00052 * v,
  'slate',
  0.26,
)
roof(
  creative,
  cicAxis,
  rect(-16.4, -5.46, -12.36, 17.82),
  (u, v) => 206.192 + 0.09732 * u - 0.00051 * v,
  'patina',
  0.18,
)
roof(creative, cicAxis, rect(17.33, 20.86, -10.19, 20.43), (u) => 205.0 - 0.0887 * u, 'patina', 0.19)
roof(creative, cicAxis, rect(9.14, 17.33, 17.76, 20.43), (u) => 205.0 - 0.0887 * u, 'patina', 0.19)

const wing = 'Former Pine Wing',
  cedar = 'Former Cedar Wing',
  old = 'Former St. Joseph’s'
roof(wing, pineAxis, rect(-15.27, 22.11, -9.57, 7.98), 219.773, 'tar', 0.2)
roof(wing, pineAxis, rect(-18.64, -15.27, -1.55, 7.73), 219.78, 'tar', 0.2)
roof(wing, pineAxis, rect(-21.87, -17.88, -0.22, 7.71), 222.33, 'tar', 0.2)
roof(wing, pineAxis, rect(22.1, 33.67, -2.16, 1.83), 219.77, 'tar', 0.2)
roof(cedar, cedarAxis, rect(-12.36, 13.89, -20.78, 1.27), 214.17, 'flat', 0.27)
roof(cedar, cedarAxis, rect(-14.47, -11.45, -12.27, -4.12), 217.13, 'flat', 0.22)
roof(cedar, cedarAxis, rect(-11.83, 13.39, 1.25, 17.67), 217.665, 'flat', 0.3)
roof(cedar, cedarAxis, rect(-6.2, 7.92, 1.06, 9.41), 218.463, 'flat', 0.18)
roof(cedar, cedarAxis, rect(7.29, 12.84, -5.7, 1.29), 218.46, 'flat', 0.18)
for (const [a, b, c, d] of [
  [-6.56, 6.61, -34.51, -23.82],
  [-6.22, 6.13, -23.82, 22.97],
  [-6.63, 6.56, 22.97, 33.07],
  [-5.57, 5.14, 33.07, 37.61],
]) {
  roof(old, legacyAxis, rect(a, b, c, d), (u) => 220.612 + 0.0136 * u, 'tar', 0.19)
}
roof(old, legacyAxis, rect(-7.31, 6.06, -46.82, -34.51), 219.921, 'tar', 0.19)
roof(old, legacyAxis, rect(-7.06, 5.21, 37.61, 45.96), 219.907, 'tar', 0.19)
roof(old, legacyAxis, rect(-5.98, 1.82, 45.17, 48.94), 224.48, 'tar', 0.19)
roof(old, legacyAxis, rect(-6.41, 1.83, 15.71, 19.33), 224.71, 'tar', 0.19)
roof(old, legacyAxis, rect(-27.62, -6.45, -15.95, -7.84), 216.57, 'flat', 0.22)
roof(old, legacyAxis, rect(-24.91, -11.67, -7.84, 6.77), 218.054, 'flat', 0.22)
roof(old, legacyAxis, rect(-36.91, -24.91, -8.21, 6.52), 213.74, 'flat', 0.19)
roof(old, legacyAxis, rect(-37.14, -27.44, 6.52, 36.33), (u) => 210.152 + (u + 34.2) * 0.025, 'tar', 0.2)
roof(old, legacyAxis, rect(-13.86, -7.46, -16.23, -8.24), 224.13, 'tar', 0.2)
roof(old, legacyAxis, rect(-7.46, -1.06, -8.22, -1.64), 224.14, 'tar', 0.2)
roof(old, legacyAxis, rect(-11.68, -5.64, 2.09, 6.55), 223.68, 'tar', 0.21)
roof(old, legacyAxis, rect(6.39, 8.91, -4.6, 2.73), 200.498, 'stone', 0.24)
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
for (const v of [-7.96, 2.19]) {
  roof(old, legacyAxis, rect(5.86, 7.04, v, v + 4.61), 223.1, 'stone', 2.62)
  for (const edge of [v, v + 3.79]) {
    roof(old, legacyAxis, rect(2.68, 5.86, edge, edge + 0.82), 223.11, 'stone', 2.62)
    for (const start of [2.71, 5.97])
      roof(old, legacyAxis, rect(start, start + 0.93, edge - 0.033, edge + 0.86), 223.59, 'stone', 0.56)
  }
}

roof(old, legacyAxis, rect(-11.68, -6.41, -8.28, 2.1), 220.62, 'tar', 0.2)
roof(old, legacyAxis, rect(-11.06, -8.02, -2.28, 2.12), 223.15, 'tar', 0.19)
roof(old, legacyAxis, rect(-1.27, 1.3, -43.03, -35.21), 222.3, 'tar', 0.18)
roof(old, legacyAxis, rect(-30.78, -27.5, 6.51, 33.8), 212.83, 'flat', 0.23)
roof(old, legacyAxis, rect(-35.25, -29.95, -5.05, -1.15), 217.94, 'flat', 0.21)
roof(old, legacyAxis, rect(-35.25, -29.95, 0.49, 4.29), 217.94, 'flat', 0.21)
roof(old, legacyAxis, rect(-33.95, -25.1, 4.59, 6.03), 215.23, 'flat', 1.56)
for (const u of [1.22, 5.28]) roof(cedar, cedarAxis, rect(u, u + 3.16, -10.01, -6.41), 217.92, 'flat', 0.21)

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
rim(academics, academicAxis, -23.37, 1.69, -7.89, 13.11, 217.21, 0.56, 0.46, 'cap', 'nsw')
rim(academics, academicAxis, 0.69, 25.45, -12.73, 8.27, 217.21, 0.57, 0.45, 'cap', 'nse')
roof(academics, academicAxis, rect(0.62, 1.17, -12.46, -7.76), 217.37, 'cap', 0.81)
roof(academics, academicAxis, rect(1.14, 1.68, 8.17, 12.93), 217.39, 'cap', 0.82)
rim('Academic penthouse', academicAxis, -4.41, 1.12, -4.12, 2.05, 220.51, 0.54, 0.39)
rim('Academic penthouse', academicAxis, 2.71, 8.89, -4.12, 2.05, 220.54, 0.42, 0.65)
rim('Academic canopy', academicAxis, -7.2, 1.76, 12.54, 23.92, 204.28, 0.54, 0.47, 'cap', 'swe')
rim(wing, pineAxis, -15.35, 22.22, -9.62, 8.02, 220.53, 0.82, 0.33, 'cap', 'nse')
rim(wing, pineAxis, -21.9, -17.89, -0.3, 7.81, 222.95, 0.72, 0.39)
rim(cedar, cedarAxis, -11.92, 13.44, -20.37, 1.25, 217.56, 3.51, 1.03, 'stone', 'nwe')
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
  const front = v1 === -3.35 ? 6.89 : 6.18
  roof(old, legacyAxis, rect(front - 0.58, front, v1, v2), v1 === -3.35 ? 221.8 : 221.1, 'stone', 1.23)
}
roof(old, legacyAxis, rect(-5.58, -5.02, 33.05, 37.61), 221.2, 'stone', 0.84)
roof(old, legacyAxis, rect(4.71, 5.2, 33.05, 37.61), 221.27, 'stone', 0.84)
roof(old, legacyAxis, rect(5.58, 6.9, -8.03, 6.94), 220.7, 'tar', 0.19)

// Multi-level service roofs. Keep the lower, wider flashing distinct
// from the pairs of raised units resolved in the scan.
roof(old, legacyAxis, rect(-36.95, -36.45, -7.84, 6.58), 214.61, 'stone', 0.98)
roof(old, legacyAxis, rect(-36.45, -25.06, 6.04, 6.57), 214.63, 'stone', 1.03)
roof(old, legacyAxis, rect(-26.82, -24.89, -1.68, 1.08), 216.39, 'flat', 2.72)
roof(old, legacyAxis, rect(-37.14, -30.7, 25.89, 26.36), 210.54, 'stone', 0.57)
roof(old, legacyAxis, rect(-27.63, -27.1, 6.63, 33.08), 210.79, 'stone', 0.84)
for (const v of [-11.98, -4.75]) {
  roof(cedar, cedarAxis, rect(1.17, 7.71, v, v + 0.82), 215.36, 'cap', 1.24)
}
roof(cedar, cedarAxis, rect(1.21, 2, -11.3, -4.4), 215.34, 'cap', 1.24)
roof(cedar, cedarAxis, rect(4.11, 4.94, -11.3, -4.4), 215.33, 'cap', 1.24)
roof(cedar, cedarAxis, rect(-11.42, 12.7, 0.86, 1.53), 217.82, 'cap', 3.75)
roof(old, legacyAxis, rect(-24.91, -11.71, 6.21, 6.77), 218.29, 'cap', 0.41)
roof(old, legacyAxis, rect(-13.86, -7.46, -16.23, -15.68), 224.4, 'cap', 0.48)
roof(old, chapelAxis, rect(15.73, 18.15, -10.77, -8.54), 225.03, 'tar', 0.21)
