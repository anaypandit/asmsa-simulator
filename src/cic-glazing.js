import { highWalk } from './cic-lobby.js'

// The glass below the hall runs in a straight line. In IMG_2869 the
// heads, transoms and low rails on both sides of the post are collinear.
// The older glazing extends behind the green metal pier at the east end.
// Two lower and four upper scan returns suggest the approximate rail levels.
export const plazaGlass = {
  sill: 195.324,
  head: 198.231,
  rails: [195.846, 197.739],
  bays: [
    [13.264, 17.031, 3],
    [17.242, 19.176, 2],
  ],
}
export const lessonMullion = (plazaGlass.bays[1][0] + plazaGlass.bays[1][1]) / 2
export const lessonPier = 19.981

// The Morris rehearsal room looks over a rising annex roof. The three
// upright windows appear in the Morris studio photograph. Matching their
// heads, rails and the one visible sill gives a near-level sill line.
// Allow a little variation where the annex climbs. The upper plan
// and two strips of laser returns over the rear elevation guide the
// clerestories. All glass edges and rail heights are approximations.
export const studioSlots = [
  { z: 8.1, sill: 1.372 },
  { z: 11.94, sill: 1.395 },
  { z: 15.69, sill: 1.418 },
].map(({ z, sill }) => ({
  z,
  sill: highWalk + sill,
  w: 0.94,
  rail: highWalk + 2.438,
  head: highWalk + 3.048,
}))

// The shade is visible through the glass in the upper left of Kemp's
// studio photograph. Its height comes from the two strips of returns.
// The visible interior reveal constrains the first opening. The other
// one repeats that detail at the next shade and remains an inference.
export const studioClerestories = [
  { x: -12.071, w: 2.32, shadeStart: -13.336, shadeEnd: -10.806 },
  { x: -6.972, w: 2.24, shadeStart: -8.26, shadeEnd: -5.723 },
].map((light) => ({ ...light, sill: highWalk + 2.302, head: highWalk + 2.849, shadeHeight: 202.25 }))

// Five projecting metal shades on the lower rear wall. Their extents
// and fall come from the March returns. The high horizontal lights in
// the street photo constrain the glazing type but not all the mullions.
export const workshopLights = [
  [-9.671, -8.761, 1],
  [-6.539, -5.603, 1],
  [-4.238, 1.042, 3],
  [2.586, 3.472, 1],
  [5.246, 6.167, 1],
].map(([a, b, columns]) => ({
  a,
  b,
  columns,
  sill: 197.071,
  head: 197.796,
  z: a < -5 ? 17.58 : 17.69,
}))

// The east wall looks across Whittington Avenue. Fit the seven high
// lights and two pairs of vertical slots to IMG_2869, using the ends of
// the projecting shades in the March cloud to check the scale. Keep
// glass, sills, frames and the two classroom partitions in agreement.
export const avenueLights = [
  [-5.576, -4.021],
  [-3.404, -2.918, true],
  [-2.089, -1.636, true],
  [-1.121, 0.691],
  [1.247, 3.073],
  [4.006, 5.776],
  [6.31, 8.131],
  [8.737, 9.176, true],
  [10.194, 10.586, true],
  [11.09, 12.88],
  [13.501, 15.439],
].map(([a, b, slot = false]) => ({
  a,
  b,
  slot,
  head: 198.081,
  frame: 0.046,
  sill: slot ? 195.335 : 197.534,
  rails: slot ? [195.86] : [],
}))

// Two narrow lights flank the wall recess at the gallery end in the
// wind ensemble photos. Use the same lower frames on both sides and
// limit their clear glass to the underside of the gallery soffit.
export const hallSideLights = [
  { z: 8.221, w: 0.607 },
  { z: 17.319, w: 0.602 },
].map((light) => ({ ...light, base: 0.113, head: 2.512, transom: 3.048 }))

export const hallGalleryDoor = { z: 9.516, w: 1.041, head: 2.22 }

// Five openings and the number of framed guard panels visible in each.
// The canopy projects beyond the end rail. The wall of the hall is visible behind it.
export const galleryReturn = { a: 17.278, b: 20.024, z: -9.014, count: 2 }
export const galleryFace = 20.262
export const galleryBays = [
  [-6.935, -3.677, 2],
  [-0.991, 3.344, 3],
  [3.974, 8.499, 3],
  [10.917, 16.72, 4],
  [17.55, 19.623, 2],
]

// Eight bays above the plaza. The bars stagger rather than running
// across the full opening. Horizontal rails are heights over the sill.
// The four short verticals meet a rail from one side only.
export const hallFront = {
  left: -1.12,
  right: 13.588,
  head: (x) => 204.49 - 0.018 * x,
  cap: (x) => 206.113 - 0.088 * x,
}
const jambs = [hallFront.left, 0.718, 2.576, 4.398, 6.306, 8.201, 10.112, 12.026, hallFront.right]
const rails = [
  [0.492, 2.333],
  [1.082, 3.625],
  [2.346],
  [1.052, 4.131],
  [2.293],
  [0.513, 3.688],
  [1.047, 4.023],
  [2.305],
]
export function hallFrame(pane, member) {
  for (const [i, x] of jambs.entries()) {
    const h = hallFront.head(x)
    const major = i === 2 || i === 6
    member(x, major ? 0.204 : 0.091, highWalk, h, major)
    if (i === rails.length) break
    const end = jambs[i + 1],
      mid = (x + end) / 2,
      w = end - x
    pane(mid, w, highWalk, h)
    for (const height of rails[i]) {
      member(mid, w, highWalk + height - 0.033, highWalk + height + 0.033, false)
    }
    if (i === 1 || i === 4 || i === 7) member(x + w * 0.36, 0.051, highWalk, highWalk + rails[i][0], false)
    if (i === 6) member(mid, 0.063, highWalk + rails[i][0], highWalk + rails[i][1], false)
  }
}
