import { cabAxis, local, segmentBox, volume, world } from './layout.js'

// Two levels in the narrow strip below the Administration wing. Pavement
// returns follow a shallow crossfall across the much steeper driveway.
// The drop toward the building is lost in parts of the bare-earth grid.
export const driveFoot = -9.718
export const driveEnd = 5.732
export const driveLip = (u) => 8.779 - 0.2586 * u
export const driveway = (u, v) => 203.11958 + 0.153273 * u - 0.0217123 * v - 0.00163005 * u * u
export const lowerWalk = (u) => 201.236 + 0.0104 * Math.max(0, u + 8) + 0.0458 * Math.max(0, u)
const clip = (x) => Math.max(0, Math.min(1, x))
const at = (u, v) => world(cabAxis, u, v)
export const officeApron = [
  [7.58, 39.083],
  [10.914, 38.945],
  at(-10.59, 8.28),
  at(-3.81, 8.19),
  at(-3.755, 6.07),
  at(5.77, 6.06),
  at(driveEnd, driveLip(driveEnd) + 0.16),
  at(driveFoot, driveLip(driveFoot) + 0.13),
  at(-11.22, 12.24),
  [14.45, 45.881],
  [12.247, 47.349],
  [9.434, 50.427],
  [7.59, 49.154],
]
// At the stair end, the laser returns change from the mixed heights of
// the stone bed to a smoother dark strip along the drive. Continue its
// edge across the occlusion by the overhang with a short rounded end.
export const rockToe = (u) =>
  Math.min(
    6.35 + (u - driveEnd) * 0.96,
    7.551 - 0.207 * (u - driveEnd) - 0.099 * Math.max(0, u - 11.57) - 0.52 * Math.max(0, u - 13.823),
  )
export function rockHeight(u, v) {
  const edge = rockToe(u),
    weight = clip((edge - v) / (edge - 4.301))
  const high = 205.532 - 0.033 * Math.max(0, u - 12) ** 2
  return driveway(u, v) + (high - driveway(u, v)) * weight
}
const lowerEdge = [driveEnd, 6.765, 11.57, 13.823, 14.627].map((u) => [u, rockToe(u)])
export const rockBand = [[driveEnd, 3.976], ...lowerEdge, [13.674, 4.375], [12.46, 3.966]].map((p) =>
  at(...p),
)
export const servicePave = [
  at(-10.18, driveLip(-10.18) - 0.026),
  at(driveEnd, driveLip(driveEnd) - 0.036),
  ...lowerEdge.map((p) => at(...p)),
  at(15.063, 3.63),
  at(16.448, 3.22),
  at(17.46, 6.38),
  at(14.367, 7.877),
  at(11.14, 8.746),
  at(7.26, 9.787),
  at(2.262, 10.42),
  at(-7.686, 12.736),
  at(-10.55, 12.846),
]
export const driveObstacles = [
  ...lowerEdge.slice(1).map((b, i) => segmentBox(at(...lowerEdge[i]), at(...b), 0.122, 1.917, -2.225)),
  volume(cabAxis, 'stones', driveEnd, 14.256, 3.994, 5.086, 203.61, 205.52),
  segmentBox(at(driveFoot, driveLip(driveFoot)), at(driveEnd, driveLip(driveEnd)), 0.294, 3.166, -4.96),
  volume(
    cabAxis,
    'return',
    driveEnd - 0.12,
    driveEnd + 0.126,
    6.32,
    driveLip(driveEnd) + 0.07,
    201.34,
    204.18,
  ),
  volume(cabAxis, 'cabinet', -8.403, -6.02, 8.62, 9.159, 201.135, 203.658),
]
export function driveGrade(x, z, base, bed) {
  if (x < 7.5 || x > 35.4 || z < 24.58 || z > 49.47) return base
  const [u, v] = local(cabAxis, x, z)
  // At the glazed corner the ground points stop just short of the
  // recessed wall. Continue the 201.3 m apron around this threshold.
  const edge = driveLip(u)
  if (v < 3.5 || v > Math.max(9.55, edge + 3.39)) return base
  const d = v - edge
  // The 2025 ground returns drop to the drive by z = 47.55. Ease the
  // apron out at both the straight and diagonal edges before the grade mask ends.
  const blend = clip(
    Math.min(
      (x - 7.56) / 0.67,
      (z - 37.87) / 1.14,
      (47.55 - z) / 0.74,
      (0.62 - d) / 0.91,
      (-u - 9.312) / 2.437,
    ),
  )
  const corner = 201.303 + 0.082 * clip((44 - z) / 4.66)
  base += blend * (corner - 206 - base)
  if (u < driveFoot - 1.876 || u > 15.176) return base
  if (u > driveEnd) {
    const w = clip(Math.min((15.176 - u) / 1.264, (v - 3.76) / 0.426, (9.55 - v) / 1.503))
    const y =
      bed && u < driveEnd + 0.58 && v < driveLip(driveEnd) + 0.61
        ? lowerWalk(driveEnd) - 0.058
        : rockHeight(u, v)
    return base + w * (y - 206 - base)
  }
  const high = driveway(u, v) - 206
  const low = lowerWalk(u) - 206
  const weight = clip(Math.min((u - driveFoot + 1.876) / 1.878, (v - 4.07) / 1.45, (3.39 - d) / 1.964))
  if (!weight) return base
  if (d <= 0) return base + weight * (low - base)
  const newY = bed && d < 0.59 ? low - 0.058 : high
  return base + weight * (newY - base)
}

// Use the actual driveway surface material up to the rim, over the
// depressed ground mesh. Share the corner so the two strips never cross.
export function driveCover(tri) {
  const point = (u, v, drop) => {
    const [x, z] = at(u, v)
    const y = u >= driveEnd ? rockHeight(u, v) : driveway(u, v)
    return [x, y - 206 - drop, z]
  }
  const quad = (a, b, c, d) => {
    tri([a, c, b])
    tri([a, d, c])
  }
  const n = 23
  const around = (u) => driveLip(u) + 1.912
  let u = driveFoot - 0.77
  for (let j = 1; j <= n; j++) {
    const a = u
    u = driveFoot - 0.77 + ((driveEnd - driveFoot + 0.77) * j) / n
    const lip = (q) => point(q, driveLip(q) + 0.085, 0)
    const toe = (q) => point(q, around(q), 0.047)
    quad(lip(a), lip(u), toe(u), toe(a))
  }
  const side = (a, f) =>
    point(a, 6.31 + f * (around(u) - 6.31), 0.026 * (a - u) + 0.047 * Math.max(0, 1.785 * f - 0.785))
  for (const a of [u, u + 0.89]) {
    const b = a + 0.89
    const edge = (driveLip(u) + 0.085 - 6.31) / (around(u) - 6.31)
    for (const [j, k] of [
      [0, edge],
      [edge, 1],
    ])
      quad(side(a, j), side(b, j), side(b, k), side(a, k))
  }
  // The last portion is underneath the rock bed at the upper return.
  for (const [a, b] of [
    [u, u + 0.89],
    [u + 0.89, u + 1.78],
  ]) {
    quad(point(a, 4.085, 0), point(b, 4.085, 0), side(b, 0), side(a, 0))
  }
}

// Stone coping, vertical wall, infill over the terrain cut and two rails.
// The rail height, brackets, support spacing and equipment are estimates.
export function driveRail(F) {
  const { bar, face, box } = F
  const iron = '#60584d'
  const stone = '#b8ac97'
  const post = (u, d = 0, y = 0) => [u, driveLip(u) + d, driveway(u, driveLip(u) + d) + y]
  const foot = (u, d = 0) => [u, driveLip(u) + d, lowerWalk(u) - 0.28]
  const n = 11
  for (let j = 0; j <= n; j++) {
    const u = driveFoot + ((driveEnd - driveFoot) * j) / n
    bar(post(u, 0, 0.028), post(u, 0, 0.961), 0.052, iron, 'cyl')
    box(
      u - 0.083,
      u + 0.083,
      driveLip(u) - 0.071,
      driveLip(u) + 0.071,
      post(u)[2] + 0.052,
      post(u)[2] + 0.126,
      '#84796c',
    )
    if (!j) continue
    const a = u - (driveEnd - driveFoot) / n
    for (const h of [0.471, 0.941]) bar(post(a, 0, h), post(u, 0, h), 0.05, iron, 'cyl')
    face([foot(a, -0.114), foot(u, -0.114), post(u, -0.114, 0.09), post(a, -0.114, 0.09)], '#958b78')
    face(
      [post(a, -0.137, 0.094), post(u, -0.137, 0.094), post(u, 0.14, 0.094), post(a, 0.14, 0.094)],
      stone,
    )
    face(
      [post(a, 0.14, 0.094), post(u, 0.14, 0.094), post(u, 0.14, -0.32), post(a, 0.14, -0.32)],
      '#d0c3ac',
    )
  }
  // Short return against the southeast end of the cut.
  const u = driveEnd
  box(u - 0.114, u + 0.09, 6.29, driveLip(u) + 0.067, 201.36, post(u)[2] + 0.073, stone)
  const end = -0.979
  for (const h of [0.471, 0.941]) bar(post(u, 0, h), post(u, end, h), 0.049, iron, 'cyl')
  bar(post(u, end), post(u, end, 0.96), 0.044, iron, 'cyl')
  face([post(u, -0.122, 0.093), post(u, 0.14, 0.093), post(u, 0.14, -0.36), post(u, -0.122, -0.36)], stone)
  // A group of plain cabinets on the lower apron.
  box(-8.456, -6.071, 8.638, 9.15, 201.142, 201.396, '#ada68e')
  for (const [a, b, y] of [
    [-8.314, -7.849, 202.537],
    [-7.79, -6.875, 203.422],
    [-6.81, -6.156, 202.526],
  ]) {
    box(a, b, 8.68, 9.008, 201.386, y, '#858884')
    box(a + 0.035, b - 0.035, 9.002, 9.048, 201.507, y - 0.053, '#969892')
    box(a - 0.035, b + 0.035, 8.679, 9.072, y - 0.059, y, '#6a706f')
  }
}
