// The two pairs of lobby doors line up in the school's two diagrams.
// March returns at the recessed entrance put the walk at 195.28 m,
// the west turning landing at 198.04 m and the gallery at 199.55 m.
// This is also the height of the gallery on the Whittington side.
// Use the same fitted dimensions for the two overlapping approaches.
export const cicDoorLine = -8.775
// On the exposed uphill return, 41 March points give a median u
// of -4.619 m. Follow the wall, eave and brick support independently.
export const hallEdge = -4.62
export const hallEave = -4.956
export const hallPier = { left: hallEdge - 0.088, right: hallEdge + 0.262, front: -11.873 }
export const lobbyGlassEnd = hallEdge - 0.282
export const lowWalk = 195.276
export const highWalk = 199.56
export const turnHeight = 198.042
export const lobbyDoor = -7.943
export const lobbyWidth = 3.294

// Back-project the school photograph onto the same recessed line as
// the two lobbies. All five office heads resolve to about 197.43 m.
// Narrow panes alternate with these lights, including a pair at the
// foot of the projecting room. These are exterior windows, not doors.
export const officeLights = [
  [-3.032, -1.273],
  [-0.725, 1.061],
  [2.63, 4.433],
  [6.029, 7.776],
  [10.367, 12.154],
]
export const officeSlots = [
  [-3.949, -3.533],
  [1.679, 2.101],
  [5.087, 5.427],
  [8.442, 8.77],
  [9.38, 9.808],
]
export const officeSill = 196.714
export const officeHead = 197.428
// The low planting bed is visible below these narrow lights. Its back
// edge is hidden by the projecting roof in the vertical photograph.
export const officeBed = { left: hallPier.right - 0.018, right: 12.847, front: -10.172, top: 195.107 }
// At the rear the lower room opens onto the covered flight. The
// opaque green screen beyond the walk continues all the way to grade.
export const rearDoor = 11.94
export const rearWidth = 1.196
export const rearFace = 17.65
export const rearStart = 10.775
export const rearEnd = 19.381
export const rearOuter = 19.875
export const rearInner = 17.44
export const rearGrade = 192.897

// The outdoor height map has only one layer. Switch to the community
// floor on the level part of the turn, before its steps go over the
// plaza. The glass doors are farther along the upper landing.
export const turnEntry = -13.881
// The lower transom and the jamb beside the top stair can be seen
// together in ASMSA's view of the landing. The remaining spacing and
// extension of these divisions down the lower entry are estimates.
export const stairTransom = 0.96
export const stairJambs = [turnEntry, -12.64, -11.402, -10.501]
export const turnEdge = -10.593
export const turnCenter = (turnEdge + cicDoorLine) / 2
export const deckFront = -11.901
export const crossStart = -13.404
export const crossEnd = -11.014
const crossCount = 9
const tread = (crossEnd - crossStart) / crossCount
const level = (i) => turnHeight + ((highWalk - turnHeight) * i) / crossCount
export const crossFlight = Array.from({ length: crossCount }, (_, i) => ({
  a: crossStart + i * tread,
  b: crossStart + (i + 1) * tread,
  y: level(i + 1),
}))
export function crossHeight(u) {
  return level(Math.min(crossCount, Math.max(0, Math.ceil((u - crossStart) / tread))))
}

// This apron and stair are seen from underneath as well as from above.
// Use identical geometry for the outdoor view and the room above it.
export function highApproach({ slab, rail }) {
  slab(turnEntry, crossStart, turnEdge, cicDoorLine, turnHeight)
  for (const { a, b, y } of crossFlight) slab(a, b, turnEdge, cicDoorLine, y)
  slab(crossEnd, hallEdge, deckFront, cicDoorLine, highWalk)
  const v = turnEdge + 0.061
  // Each turning post belongs to the run that ends at it.
  const guard = (a, b, h, k, n, firstPost = 1) => {
    const at = (t, off) => [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), h + t * (k - h) + off]
    for (let i = firstPost; i <= n; i++) rail(at(i / n, -0.102), at(i / n, 1.053), 0.049)
    for (const off of [0.123, 0.949, 1.058]) rail(at(0, off), at(1, off), off > 1 ? 0.052 : 0.031)
    const bars = Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.128)
    for (let i = 1; i < bars; i++)
      if ((i * n) % bars !== 0) rail(at(i / bars, 0.118), at(i / bars, 0.947), 0.021)
  }
  const x = crossEnd + 0.067,
    z = deckFront + 0.078
  const a = [crossStart - 0.079, v],
    b = [x, v],
    c = [x, z]
  guard(a, b, turnHeight + 0.094, highWalk, 3, 0)
  for (const h of [0.541, 0.916]) rail([turnEntry, turnEdge, turnHeight + h], [...a, turnHeight + h], 0.04)
  guard(b, c, highWalk, highWalk, 1)
  guard(c, [hallEdge - 0.017, z], highWalk, highWalk, 5)
  const glass = cicDoorLine - 0.184
  const left = [crossStart - 0.079, glass, turnHeight + 0.986]
  const right = [x, glass, highWalk + 0.899]
  rail([turnEntry, glass, left[2]], left, 0.052)
  rail(left, right, 0.052)
  rail(right, [x + 0.384, glass, right[2]], 0.052)
  for (let i = 0; i <= 3; i++) {
    const u = left[0] + (i / 3) * (right[0] - left[0])
    const y = left[2] + (i / 3) * (right[2] - left[2])
    rail([u, glass, y], [u, glass, y - 0.114], 0.033)
    rail([u, glass, y - 0.114], [u, cicDoorLine, y - 0.114], 0.033)
  }
}
