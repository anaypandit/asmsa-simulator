import { clamp, half, sequence } from './model.js'

export const galleryRise = 3.102
// Estimated from the lower and upper outlines on pp. 24–25.
// Keep the lower pair of doors behind the curved gallery apron.
export const galleryFront = -4.615
export const galleryBend = 0.737
export const galleryDoors = -4.903
export const westStore = -6.235
export const bridgeDoor = -6.346
export const passageDoor = -5.46
export const passageWidth = 1.312
// The reverse construction photo shows the flight climbing to the
// right of the oak doors. The balcony is a view of the lower model,
// so draw the steps once and register the same tread field twice.
const first = -0.484,
  last = 4.048,
  front = -7.69
const back = -8.85,
  z = (back + front - 0.072) / 2,
  middle = (first + last) / 2
const run = last - first,
  steps = 18,
  pace = run / (steps - 1),
  rise = galleryRise / steps
const timber = 'oak #845738',
  trim = 'oak #573d2c',
  iron = 'metal #343535'
export function deckOutline(rail) {
  const point = (x, z) => [x - rail.x, z - rail.z]
  return [point(last, -8.953), point(last, front), point(first, front), point(first, -8.953)]
}
export function ceilingBlocks(rail) {
  const f = rail.at(-rail.x, -rail.z)
  function cover(a, b, u, v) {
    f.block((a + b) / 2, (u + v) / 2, b - a, v - u, 4.104, 0, 2.763, 'gallery')
  }
  cover(-5.105, 5.355, front, galleryFront + 0.066)
  cover(-5.105, first, -8.95, front)
  cover(last, 5.355, -8.95, front)
}
function joinery(g) {
  const panel = 'plaster #eeeae2'
  // The east store supplies the other half of this return.
  const r = g.at((first + 2.18) / 2, front)
  r.box(0, 0.067, 0.079, 2.18 - first, 0.134, 0.02, 'stone #767a70')
  r.block(0, 0, 2.18 - first, 0.145, 2.794, 0, 0, 'rail')
  g.box(middle, 2.946, front, run, 0.312, 0.146, timber)
  // Continuous guard around the upper opening, including the short end.
  function guard(q, w) {
    q.box(0, galleryRise + 0.045, 0, w, 0.089, 0.098, trim)
    q.box(0, galleryRise + 0.947, 0, w + 0.061, 0.065, 0.094, timber)
    q.box(0, galleryRise + 0.91, 0, w + 0.014, 0.023, 0.079, trim)
    sequence(-w / 2, w / 2, 1 + Math.ceil(w / 0.133), (x, i) => {
      const b = i % 8 === 0 ? 0.052 : 0.023
      q.box(x, galleryRise + 0.48, 0, b, 0.899, b, iron)
    })
  }
  guard(g.at(middle, front), run)
  guard(g.at(first, z, half), front - back)
  for (const [x, s] of [
    [first, -1],
    [last, 1],
  ]) {
    g.box(x + s * 0.023, 2.947, z, 0.061, 0.314, front - back, trim)
    g.box(x + s * 0.029, galleryRise + 0.002, z, 0.078, 0.017, front - back, timber)
  }
  const t = g.at(first, z)
  for (let i = 0; i < steps; i++) {
    const x = pace * i,
      y = (i + 1) * rise
    t.box(x + pace / 2, y / 2, 0, pace + 0.002, y, 1.096, 'oak #73513d')
    t.box(x + pace / 2 - 0.013, y - 0.016, 0, pace + 0.029, 0.032, 1.096, timber)
    t.box(x - 0.015, y - 0.023, 0, 0.035, 0.042, 1.097, trim)
    t.box(x + 0.025, y + 0.002, 0, 0.017, 0.005, 1.035, 'metal #b7a17c')
  }
  // A low stepped stringer leaves a clear sightline to the rising
  // rail through the open oak doors below the gallery.
  for (let i = 0; i < 10; i++) {
    const x = pace * i,
      y = (i + 1) * rise
    t.box(x + pace / 2, y / 2, front - z, pace + 0.003, y, 0.142, panel)
    t.box(x + pace / 2, y - 0.013, front - z - 0.013, pace + 0.012, 0.033, 0.146, timber)
    for (const j of [0.24, 0.74]) {
      const u = (i + j) * pace,
        h = 1.046 + j * rise - rise
      t.box(u, y + h / 2, 0.498, 0.026, h, 0.027, iron)
    }
  }
  t.box(run + 0.088, 1.428, 0, 0.144, 2.856, 1.105, panel)
  t.block(run + 0.071, 0, 0.145, 1.117, 2.922, 0, 0, 'wall')
  t.box(run + 0.09, 3.097, 0, 0.171, 0.012, 1.087, timber)
  // A wall-mounted handrail and a shorter run below the gallery guard.
  for (const s of [-1, 1]) {
    const end = s > 0 ? 10 : 17
    const point = (i) => [i * pace, 1.046 + i * rise, s * (s > 0 ? 0.498 : 0.456)]
    t.rod(point(0), point(end), 0.049, trim)
    for (const j of [0, end]) {
      const [x, y, u] = point(j)
      t.rod([x, y, u], [x, y, s * 0.571], 0.047, trim)
    }
    if (s < 0)
      for (let j = 1; j < end; j += 4) {
        const [x, y, u] = point(j)
        t.rod([x, y, u], [x, y - 0.071, u], 0.024, iron)
        t.rod([x, y - 0.071, u], [x, y - 0.071, s * 0.561], 0.024, iron)
      }
  }
  g.light(1.577, 3.726, z, 2.334, 0.56)
}
export function galleryFlight(f) {
  const { room, model } = f
  const g = f.at(-f.x, -f.z)
  const up = !!room.up,
    sign = up ? 1 : -1
  const edge = up ? first : last
  const landing = up ? -1.035 : 4.58
  if (up) {
    joinery(g)
    g.target(-1.123, z, half, -0.221)
    g.action(landing, z, 'floor', 'View from the balcony', 'balcony', half)
  } else {
    // The curved front boundary is a guard, not a full-height wall.
    // Let the arrival camera look over it without backing into the well.
    for (const b of model.obstacles)
      if (b.kind === 'wall' && b.z > galleryFront - galleryBend - 0.046) b.h = 1.002
    g.block(middle, front, run + 0.056, 0.107, 1.016, 0, -3.102, 'rail')
    g.block(first, z, 0.089, front - back, 1.016, 0, -3.102, 'rail')
    g.block(5.137, -5.723, 0.419, 0.497, 1.317, 0, 0.346, 'rail')
    g.target(0.124, -5.674, 0, 0.231)
    g.action(landing, z, 'floor', 'Return to the nave', 'nave', -half)
    g.action(-4.325, bridgeDoor, 'link', 'Continue to Selig Hall', 'selig-hall/bridge', -half)
  }
  model.rises.push({
    x: middle,
    z,
    w: run,
    d: 1.119,
    a: 0,
    recess: true,
    shaft: true,
    sample(x) {
      const step = clamp(Math.floor((x + run / 2) / pace) + 1, 1, steps)
      return step * rise - (up ? 0 : galleryRise)
    },
  })
  const at = (x) => ({ x, z })
  const destination = up ? room.up : room.down
  model.stairs.push({
    ...at(landing),
    room: room.id,
    sign,
    to: destination.id,
    label: destination.label,
    heading: sign * half,
    w: 1.096,
    travel: run,
    land: pace,
    steps,
    base: at(edge),
    start: at(edge),
    foot: at(edge - 0.03 * sign),
    turn: at(middle - 0.277 * sign),
    middle: at(middle),
    far: at(middle + 0.277 * sign),
    leave: at(up ? 4.58 : -1.035),
    crossed(p, prev) {
      return (
        Math.abs(p.z - z) < 0.579 &&
        sign * (p.x - middle) > 0.000001 &&
        sign * (prev.x - middle) <= 0.000001
      )
    },
  })
}
