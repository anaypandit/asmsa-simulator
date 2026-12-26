import { clamp, frame, newModel } from './model.js'
import { navigation } from './walking.js'

// In plan the middle run overlaps the stair one storey above or below.
// A visitor between the two turns needs the middle treads and rails,
// while room searches and the map continue to use the departure floor.
export function onMiddleRun(place, flight) {
  const original = place.nav
  const { travel, land, w, sign, base, middleRun: run, via } = flight
  const m = newModel(place.floor)
  const g = frame(m, base.x, base.z, flight.heading - Math.PI)
  const c = Math.cos(g.a),
    s = Math.sin(g.a)
  const along = (p) => (p.x - base.x) * s + (p.z - base.z) * c
  const side = (p) => sign * ((p.x - base.x) * c - (p.z - base.z) * s)
  const near = run.otherLand,
    far = travel + land
  for (const dir of [-1, 1]) {
    g.block(dir * (w / 2 - 0.055), (near - far) / 2, 0.087, near + far + 0.081, 6, 0, -6, 'rail')
  }
  g.block(0, -far + 0.052, w, 0.101, 6, 0, -6, 'rail')
  g.block(0, near - 0.052, w, 0.101, 6, 0, -6, 'rail')
  g.block(0, -travel / 2, 0.135, travel + 0.044, 6, 0, -6, 'rail')
  const n = run.total - run.first - run.count
  const rise = run.rise / run.total
  m.rises.push({
    x: g.x,
    z: g.z,
    a: g.a,
    w: w + 0.4,
    d: 2 * (far + 0.4),
    recess: true,
    sample: (x, z) => {
      const t = sign === 1 ? travel + z : -z
      // Count up from the bottom edge even on the way back down.
      const height = run.first + clamp(Math.ceil((n * t) / travel), 0, n)
      return (height - (sign === 1 ? 0 : run.total)) * rise
    },
  })
  const motion = navigation(m, true)
  const through = {
    original,
    flight,
    // While the player is on the center run, both turns are available
    // for a manual reversal or a new automatic destination.
    exited(p) {
      if (side(p) >= 0) return 0
      return along(p) > 0 ? 1 : -1
    },
    path(p, forward) {
      const cross = forward ? via[0] : flight.far
      const across = forward ? via[1] : flight.turn
      const goal = forward ? flight.leave : flight
      const prefix = []
      if (!motion.canWalk(p, cross)) prefix.push(along(p) > -travel * 0.5 ? via[0] : flight.far)
      return [...prefix, cross, across, goal]
    },
  }
  return {
    ...original,
    ...motion,
    through,
    route(p, dest) {
      const tail = original.route(flight, dest)
      if (!tail.length) return []
      return [p, ...through.path(p, false), ...tail.slice(1)]
    },
  }
}
