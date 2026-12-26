import { highWalk } from './cic-lobby.js'

// The Morris rehearsal room looks over a rising annex roof. The three
// upright windows appear in the ensemble photograph. The upper plan
// and two strips of laser returns over the rear elevation guide the
// clerestories. All glass edges and rail heights are approximations.
export const studioSlots = [
  { z: 8.1, sill: 1.01 },
  { z: 11.94, sill: 1.26 },
  { z: 15.69, sill: 1.52 },
].map(({ z, sill }) => ({
  z,
  sill: highWalk + sill,
  w: 0.94,
  rail: highWalk + 2.45,
  head: highWalk + 3.11,
}))

export const studioClerestories = [
  { x: -11.99, w: 2.06, shadeStart: -13.06, shadeEnd: -10.89 },
  { x: -6.88, w: 2.06, shadeStart: -8.26, shadeEnd: -5.74 },
].map((light) => ({ ...light, sill: 201.611, head: 202.142, shadeHeight: 202.25 }))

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
