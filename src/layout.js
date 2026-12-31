import { loungePier, westLights, nearPier } from './wing-bays.js'
import { datum } from './elevation.js'
import { courtPosts } from './lancet.js'
import {
  hallEdge,
  hallEave,
  cicDoorLine,
  crossEnd,
  deckFront,
  highWalk,
  rearStart,
  rearOuter,
} from './cic-lobby.js'

// +x heads downhill, +z toward Pine Street. A positive yaw turns +z toward
// +x. The model uses metres. All elevations in this table are NAVD88 heights.
// Roof edges and visible wall clusters constrain the volumes. Eaves, infill,
// glazing recesses and ground-floor setbacks are interpreted from photos.
export function local(b, x, z) {
  const c = Math.cos(b.a),
    s = Math.sin(b.a)
  return [(x - b.x) * c - (z - b.z) * s, (x - b.x) * s + (z - b.z) * c]
}
export function world(b, u, v) {
  const c = Math.cos(b.a),
    s = Math.sin(b.a)
  return [b.x + u * c + v * s, b.z - u * s + v * c]
}
export function inside(b, x, z, pad = 0) {
  const [u, v] = local(b, x, z)
  return Math.abs(u) < b.w * 0.5 + pad && Math.abs(v) < b.d * 0.5 + pad
}
export const origin = { x: 0, z: 0, a: 0 }
export const academicAxis = { x: 104, z: 51, a: 0.1165 }
export const cicAxis = { x: 125, z: 88, a: 0.1165 }
export const cabAxis = { x: 18, z: 29, a: Math.PI / 6 }
// Pools of light visible on both long elevations in the two December
// 2024 photographs. Fixture sizes, intensity and color are approximate.
// Local axis, face, actual wall plane, distance along the wall and
// lamp elevation relative to the campus datum. Mount the housings on
// the same planes as the siding and project their glow from the lens.
export const officeFixtures = [
  [cabAxis, 'z+', 8.65, -7.714, 7.66],
  [cabAxis, 'z+', 6.43, -0.453, 7.622],
  [cabAxis, 'z+', 4.032, 8.114, 7.392],
  [cabAxis, 'x+', 12.46, 3.326, 3.064, 0.148],
  [cabAxis, 'z-', -4.87, -9.497, 6.803],
  [cabAxis, 'z-', -4.92, -1.827, 6.748],
  [cabAxis, 'z-', -4.92, 5.731, 6.741],
  [cabAxis, 'x+', 12.46, 0.194, 6.992],
  [origin, 'z+', 45.79, 0.856, 7.406],
  // The two lower lamps sit by the single transomed leaf on the
  // lawn and on the street return, clear of the double-height glass.
  // The lower sconce beside the glass leaf has a short projection in
  // both C and D. The last field locates its smaller lens.
  [cabAxis, 'z-', -4.92, 3.943, 3.236, 0.164],
  [origin, 'x+', 8.213, 40.856, -1.169],
]
// The narrow cap projects in front of the tall end of the screen.
// Keep collision and rendering together. The depth is estimated.
export const screenCap = [-10.91, -7.971, -8.045, -7.496, 205.568, 206.103]
// Share the canopy pitch with its soffit ribs and downlights.
export const streetPorch = (x, z) => 207.27747 + 0.006892 * x - 0.05815 * z
export const lawnPorch = (x, z) => 206.428 + 0.001424 * x + 0.082716 * z
export const officeLights = officeFixtures.map(([axis, side, plane, t, y, offset = 0.329]) => {
  const outside = plane + (side[1] === '+' ? offset : -offset)
  const [x, z] = side[0] === 'x' ? world(axis, outside, t) : world(axis, t, outside)
  return [x, z, y]
})
export const seligAxis = { x: 13.27, z: -37.48, a: -0.434 }
export const chapelAxis = { x: 38.94, z: -24, a: 0.038 }
// March 2025 roof returns and the three-step landing in ASMSA’s lawn photo.
// The paired uprights below the canopy are estimates.
export const chapelCanopy = {
  edges: [-1.265, 1.312, 16.59, 18.426],
  posts: [-1.135, 1.048],
}
export const pineAxis = { x: 61, z: 21, a: 0.477 }
export const cedarAxis = { x: 56, z: -60, a: 0.1165 }
export const legacyAxis = { x: 92, z: -30, a: 0.122 }

export function volume(axis, kind, u1, u2, v1, v2, base, top) {
  const [x, z] = world(axis, (u1 + u2) / 2, (v1 + v2) / 2)
  return { x, z, a: axis.a, w: u2 - u1, d: v2 - v1, y: base - datum, h: top - base, kind }
}
// The glazed lounge widens toward the upper lawn. Side strips and the
// central volume share this outer line with the glass walls below the eaves.
// Hursley’s two oblique courtyard views distinguish the glass,
// columns and the airfoils. The strong returns around x=-41.5
// correspond to the screen. The ground-level doors are farther in.
const center = 0.052,
  pitch = 1.251
export const diningFront = {
  x: -39.04,
  center,
  width: 12 * pitch,
  doors: [center - 4 * pitch, center + 4 * pitch],
  clear: 1.985,
  doorHead: 2.172,
  columnX: -40.776,
  posts: [-3, -1, 1, 3].map((i) => center + i * 2.543),
  shadeX: -41.5,
  blades: Array.from({ length: 16 }, (_, i) => 216.105 + i * 0.319),
}
export const diningLights = Array.from({ length: 12 }, (_, i) => ({
  z: diningFront.center + ((i - 5.5) * diningFront.width) / 12,
  rails: i % 2 === 0 ? [4.05, 6.24, 7.61] : [4.92, 6.99],
}))

export const loungeSides = [-1, 1].map((sign) => {
  const a = [diningFront.x, diningFront.center + (sign * diningFront.width) / 2],
    b = [-23.65, sign * 5.64]
  return { ...segmentBox(a, b, 0.08, 8.63, 7.23), sign }
})
function sideFill(side) {
  const { sign, w } = side
  // Trim the sloped volumes at the plane of the door. A straight return
  // below covers the corners without extending into the paved approach.
  const trim = 2.48 * Math.abs(Math.tan(side.a))
  return volume(
    side,
    'lounge',
    -w / 2 + trim,
    w / 2,
    sign > 0 ? -2.48 : 0,
    sign > 0 ? 0 : 2.48,
    213.23,
    221.86,
  )
}

const chapelPost = (v) =>
  volume(
    chapelAxis,
    'link',
    courtPosts.u - 0.048,
    courtPosts.u + 0.048,
    v - 0.049,
    v + 0.049,
    206.452,
    209.006,
  )
export const blocks = {
  student: volume(origin, 'center', -23.65, -9.56, -25.52, 25.58, 206.2, 224.83),
  tower: volume(origin, 'tower', -9.56, -0.44, -5.44, 5.46, 206.44, 227.58),
  // Halfway along the lawn both wings jog outward below continuous eaves.
  north: volume(origin, 'wing', -79.94, -51.83, -26.85, -13.55, 213.22, 224.85),
  northFront: volume(origin, 'wing', -51.84, -23.61, -25.42, -12.09, 213.22, 224.85),
  south: volume(origin, 'wing', -79.94, -51.83, 13.67, 26.98, 213.22, 224.85),
  southFront: volume(origin, 'wing', -51.84, -23.61, 12.24, 25.57, 213.22, 224.85),
  lounge: volume(origin, 'lounge', diningFront.x, -23.62, -5.68, 5.84, 213.23, 221.86),
  loungeReturn: volume(
    origin,
    'lounge',
    diningFront.x,
    diningFront.x + 0.34,
    center - diningFront.width / 2 + 0.01,
    center + diningFront.width / 2 - 0.01,
    213.2,
    221.774,
  ),
  loungeNorth: sideFill(loungeSides[0]),
  loungeSouth: sideFill(loungeSides[1]),

  // The CAB steps back twice on Pine. The courtyard is a storey above the low approach.
  cabEnd: volume(origin, 'cabEnd', -0.16, 8.213, 29.67, 45.79, 201.7, 215.45),
  // The darker three-column joint sits back from both street faces.
  cabJoint: volume(origin, 'cabEnd', 8.09, 10.811, 34.033, 39.281, 201.46, 214.54),
  cabA: volume(cabAxis, 'cab', -11.406, -3.356, -4.87, 8.65, 201.7, 214.88),
  cabB: volume(cabAxis, 'cab', -3.376, 5.748, -4.92, 6.43, 201.7, 214.76),
  cabC: volume(cabAxis, 'cab', 5.728, 12.46, -4.92, 4.032, 201.7, 214.54),

  selig: volume(seligAxis, 'selig', -16.96, 16.96, -4.9, 5.01, 204.11, 216.04),
  seligBay: volume(seligAxis, 'selig', -1.743, 1.741, -6.191, -4.86, 204.633, 217.157),
  seligStair: volume(seligAxis, 'selig', -22.483, -16.93, -1.763, 1.738, 206.196, 213.615),
  chapel: volume(chapelAxis, 'chapel', -5.23, 5.48, -9.08, 11.48, 206.1, 213.54),
  lobby: volume(chapelAxis, 'link', -9.19, 9.24, 11.47, 16.59, 205.94, 209.8),
  lobbyAnnex: volume(chapelAxis, 'link', -9.184, -8.979, 9.243, 9.449, 206.312, 209.15),
  chapelLeft: chapelPost(courtPosts.vs[0]),
  chapelRight: chapelPost(courtPosts.vs[1]),
  chapelPorch: volume(chapelAxis, 'chapel', -6.28, -5.21, -4.628, -1.562, 205.74, 209.6),

  // Two staggered volumes share an enclosed mechanical level on their roofs.
  academicWest: volume(academicAxis, 'academic', -22.59, 1.46, -7.25, 12.55, 195.31, 216.72),
  academicEast: volume(academicAxis, 'academic', 0.84, 24.88, -12.22, 7.67, 195.31, 216.72),
  cicCity: volume(cicAxis, 'cic', hallEdge, 17.17, cicDoorLine, 17.69, 193.84, 205.92),
  cicWest: volume(cicAxis, 'cic', -15.91, hallEdge + 0.03, cicDoorLine, 17.58, 195.26, 204.6),
  cicLow: volume(cicAxis, 'cic', -19.36, -15.87, 6.83, 17.58, 196.37, 199.54),
  cicStreet: volume(cicAxis, 'cic', 17.1, 20.47, -9.79, 17.34, 192.71, 203.01),
  cicStair: volume(cicAxis, 'cic', 9.25, rearStart, 17.65, 20.15, 192.71, 203.08),
  cicBack: volume(cicAxis, 'cic', rearStart, 19.39, rearOuter, 20.15, 192.71, 203.08),

  seligLink: volume(chapelAxis, 'link', -11.63, -5.18, -8.12, -4.68, 206.14, 212.54),
  pine: volume(pineAxis, 'old', -15.12, 21.97, -9.52, 6.514, 199.23, 219.77),
  pineEnd: volume(pineAxis, 'old', -18.6, -15.1, -1.43, 7.51, 199.23, 219.76),
  pineStep: volume(pineAxis, 'old', -21.76, -17.99, -0.19, 7.56, 199.23, 222.34),
  pineLink: volume(pineAxis, 'old', 21.93, 31.41, -2.04, 1.76, 198.74, 219.78),
  cedar: volume(cedarAxis, 'old', -11.47, 12.96, -19.93, 1.18, 196.12, 214.21),
  cedarSide: volume(cedarAxis, 'old', -11.47, 12.96, 1.15, 17.35, 196.12, 217.67),
  cedarTower: volume(cedarAxis, 'old', -14.38, -11.45, -12.14, -4.19, 196.12, 217.15),
  rear: volume(legacyAxis, 'old', -36.82, -27.58, 5.89, 36.7, 200.0, 210.14),
  // Changes in depth along the long street frontage of the historic block.
  hospitalNorth: volume(legacyAxis, 'old', -7.18, 5.95, -46.75, -34.39, 195.61, 219.95),
  hospitalNorthBay: volume(legacyAxis, 'old', -6.49, 6.35, -34.4, -23.86, 195.61, 220.66),
  hospital: volume(legacyAxis, 'old', -6.08, 5.98, -23.87, 23, 195.61, 220.66),
  hospitalSouthBay: volume(legacyAxis, 'old', -6.56, 6.36, 22.99, 33.07, 195.61, 220.66),
  hospitalSouth: volume(legacyAxis, 'old', -6.91, 5.06, 33.06, 45.84, 195.61, 219.85),
  hospitalLow: volume(legacyAxis, 'old', -12.952, -6.858, 37.18, 45.695, 196.14, 200.266),
  hospitalFacade: volume(legacyAxis, 'old', 5.94, 6.78, -8.03, 6.95, 195.61, 220.67),
  hospitalEnd: volume(legacyAxis, 'old', -5.91, 1.78, 45.8, 48.92, 196.3, 224.48),
  hospitalLink: volume(legacyAxis, 'old', -27.62, -6.08, -15.94, 6.44, 196.21, 217.98),
  service: volume(legacyAxis, 'old', -36.82, -24.85, -7.82, 6.63, 197.31, 213.73),
  entry: volume(legacyAxis, 'old', 6.01, 8.71, -4.434, 3.228, 195.06, 200.53),
}
// The three historic façades have distinct viewpoints. Classify by volume,
// so one long wing never changes ownership partway down its roof.
for (const [name, b] of Object.entries(blocks))
  if (b.kind === 'old') b.landmark = name.startsWith('pine') ? 6 : name.startsWith('cedar') ? 7 : 10
// The glazed west ends are recessed. The large brick blades project
// through the glazing, between two separate paved approaches.
export const endPiers = [-1, 1].map((side) => {
  const fill = (x, z1, z2, top) =>
    volume(origin, 'wing', x, -79.902, side < 0 ? -z2 : z1, side < 0 ? -z1 : z2, 212.79, top)
  return {
    side,
    blade: fill(-81.464, side < 0 ? 21.064 : 20.931, side < 0 ? 21.617 : 21.49, 223.657),
    corner: volume(
      origin,
      'wing',
      loungePier.west,
      loungePier.east,
      side < 0 ? -westLights(side).inner : nearPier(side),
      side < 0 ? -nearPier(side) : westLights(side).inner,
      212.79,
      223.468,
    ),
    metal: fill(-80.566, side < 0 ? 23.08 : 22.992, side < 0 ? 26.85 : 26.98, 224.411),
    stair: fill(-80.314, side < 0 ? 21.607 : 21.486, side < 0 ? 23.081 : 22.993, 223.442),
  }
})
// Split the two west ends below the roof so the same recess is open
// on the map, in the occlusion mesh and in the walking collision grid.
export function wingFootprint(b) {
  if (b !== blocks.north && b !== blocks.south) return [b]
  const sign = Math.sign(b.z)
  const x0 = b.x - b.w / 2,
    x1 = b.x + b.w / 2,
    t = loungePier.west
  const inner = sign * westLights(sign).inner,
    outer = b.z + (sign * b.d) / 2
  return [
    { ...b, x: (t + x1) * 0.5, w: x1 - t },
    { ...b, x: (x0 + t) * 0.5, w: t - x0, z: (inner + outer) * 0.5, d: Math.abs(outer - inner) },
  ]
}
export const buildings = [
  ...Object.values(blocks).flatMap(wingFootprint),
  ...endPiers.flatMap(({ blade, corner, metal, stair }) => [blade, corner, metal, stair]),
]
export const bridge = volume(academicAxis, 'bridge', -3.88, -0.67, -33.14, -7.15, 199.235, 204.38)
export const porchColumns = [13.11, 23.68].flatMap((u) =>
  [-6.43, 5.01].map((v) =>
    volume(legacyAxis, 'column', u - 0.24, u + 0.24, v - 0.24, v + 0.24, 192.76, 199.24),
  ),
)
export const pinePiers = [-14.746, -7.441, -0.143, 7.143, 14.431, 21.711]
export const pineSupports = pinePiers.map((t) =>
  volume(pineAxis, 'pier', t - 0.371, t + 0.371, 6.32, 7.964, 196.01, 205.713),
)
export const supports = [
  // Separate pier pairs leave a view underneath the old connector.
  // The Academic Building end straddles a short exterior stair.
  ...[
    [-4.123, -3.525],
    [-1.008, -0.435],
  ].flatMap(([a, b]) => [
    volume(academicAxis, 'pier', a, b, -32.036, -30.426, 194.8, 204.561),
    volume(academicAxis, 'pier', a, b, -16.095, -14.865, 194.52, 204.563),
  ]),
  volume(academicAxis, 'column', -7.03, -6.26, 22.65, 23.8, 195.39, 199.2),
  volume(academicAxis, 'column', 0.64, 1.53, 22.65, 23.8, 195.28, 199.2),
]
// Several buildings share a canopy type. Retain ownership when a user
// taps the overhang outside the footprint on the map or in the 3D view.
const cover = (landmark, ...args) => ({ ...volume(...args), landmark })
export const projections = [
  cover(1, origin, 'canopy', 0.764, 8.159, 45.766, 47.761, 204.269, 204.705),
  cover(1, origin, 'canopy', 0.263, 5.689, 27.517, 29.672, 208.436, 208.916),
  cover(2, seligAxis, 'canopy', -16.91, -13.17, 5.01, 7.148, 208.88, 209.24),
  cover(2, seligAxis, 'canopy', 14.004, 17.36, 5.01, 7.174, 207.691, 208.06),
  cover(2, seligAxis, 'canopy', -1.66, 1.665, -8.173, -6.14, 207.267, 207.769),
  cover(3, chapelAxis, 'canopy', ...chapelCanopy.edges, 209.06, 209.3),
  cover(3, chapelAxis, 'canopy', -9.46, -5.08, 9.16, 11.47, 208.839, 209.15),
  cover(3, chapelAxis, 'canopy', -8.624, -6.22, -4.334, -1.856, 208.845, 209.108),
  cover(3, chapelAxis, 'deck', 10.868, 12.481, 16.581, 19.314, 206.273, 206.506),
  bridge,
  cover(6, pineAxis, 'overhang', -15.13, 21.99, 6.32, 8.05, 205.395, 219.83),
  cover(4, academicAxis, 'canopy', -7.12, 1.6, 12.45, 23.89, 199.03, 204.28),
  cover(5, cicAxis, 'overhang', rearStart, 20.54, 17.31, 20.13, 197.98, 203.1),
  cover(5, cicAxis, 'overhang', hallEave, 17.17, -15.28, cicDoorLine, 198.21, 206.15),
  cover(5, cicAxis, 'overhang', -15.91, hallEdge + 0.03, -12.36, cicDoorLine, 203.81, 204.53),
  cover(5, cicAxis, 'deck', crossEnd, hallEdge, deckFront, cicDoorLine, 198.41, highWalk),
  cover(0, origin, 'glazed bay', -0.56, 1.33, -1.75, 1.75, 213.12, 220.56),
  cover(1, cabAxis, 'clock', -14.14, -11.07, 1.67, 4.61, 214.01, 220.71),
  cover(10, legacyAxis, 'porch', 12.46, 24.49, -7.21, 5.83, 199.22, 200.14),
  cover(10, legacyAxis, 'portico', 8.65, 12.48, -4.45, 2.96, 198.676, 199.02),
  cover(9, origin, 'café shade', -41.69, diningFront.x, -7.92, 8.06, 216.042, 222.029),
  cover(9, origin, 'café brow', -42.77, -41.69, -8.08, 8.254, 221.711, 222.032),
  cover(9, origin, 'café drip edge', -39.918, diningFront.x, -7.65, 7.751, 215.348, 215.395),
]
export function segmentBox([x, z], [a, b], width, height, y = undefined) {
  return {
    x: (x + a) / 2,
    z: (z + b) / 2,
    a: Math.atan2(z - b, a - x),
    w: Math.hypot(a - x, b - z),
    d: width,
    h: height,
    y,
  }
}

// A stepped wall encloses the lower strip between the building and the
// asphalt. Trace its three levels and return walls from the March scan.
// Keep the gap in the returns closed with a simple screen in the game.
const wallV = (u) => 21.451 - 0.0792 * u
export const driveEnclosure = [
  [-16.28, 17.489, -16.28, wallV(-16.28), 197.784],
  [-16.28, wallV(-16.28), -7.745, wallV(-7.745), 197.79],
  [-7.745, wallV(-7.745), -2.902, wallV(-2.902), 196.975],
  [-2.902, wallV(-2.902), -1.283, wallV(-1.283), 196.554, true],
  [-1.283, wallV(-1.283), 4.431, wallV(4.431), 196.554],
  [4.431, wallV(4.431), 4.431, 17.552, 196.541],
].map(([u, v, endU, endV, top, screen]) => ({
  ...segmentBox(
    world(cicAxis, u, v),
    world(cicAxis, endU, endV),
    screen ? 0.121 : 0.311,
    top - 194.02,
    194.02 - datum,
  ),
  top,
  screen,
}))
