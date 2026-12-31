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
  const side = (p) => run.hand * sign * ((p.x - base.x) * c - (p.z - base.z) * s)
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
      // Match the tolerance at the edge of the outgoing lane in
      // returnStair. At the dividing line a tiny sine/cosine residue
      // must not switch the visitor to the floor below the landing.
      if (side(p) >= -1e-8) return 0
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

// S-1 ends above the fifth floor. The final platform occupies the
// same plan area as the 4–5 turn below it. Switch to this walkable
// surface on the first treads, where both height samples coincide.
export function onTopRun(place, flight) {
  const original = place.nav
  const { base, w, travel, land, terminal: top } = flight
  const m = newModel(place.floor)
  const g = frame(m, base.x, base.z, flight.heading - Math.PI)
  const far = travel + land,
    near = 0.929
  const walk = top.run
  for (const side of [-1, 1])
    g.block(side * (w / 2 - 0.055), (near - far) / 2, 0.087, far + near + 0.08, 5, 0, 0, 'rail')
  g.block(0, -far + 0.052, w, 0.101, 5, 0, 0, 'rail')
  g.block(w / 4, (near - walk) / 2, w / 2 + 0.136, walk + near + 0.138, 5, 0, 0, 'rail')
  m.rises.push({
    x: g.x,
    z: g.z,
    a: g.a,
    w: w + 0.4,
    d: 2 * (far + 0.35),
    sample: (_, z) => top.height(-z),
    shaft: true,
    recess: true,
  })
  const motion = navigation(m, true)
  const lane = top.start
  const toe = top.exit
  function back(p) {
    const path = [toe]
    if (!motion.canWalk(p, lane)) path.unshift(top.turn)
    return path
  }
  const through = {
    original,
    flight,
    exited(p) {
      return top.distance(p) < 0.023 ? -1 : 0
    },
    path(p) {
      return [...back(p), flight, flight.foot, flight.turn, flight.far, flight.leave]
    },
  }
  return {
    ...original,
    ...motion,
    through,
    ceiling: original.ceiling,
    cameraLength: (...args) => Math.min(original.cameraLength(...args), motion.cameraLength(...args)),
    route(p, to) {
      if (top.contains(to) && motion.open(to.x, to.z))
        return [p, ...(motion.canWalk(p, to) ? [] : [top.turn]), to]
      const tail = original.route(toe, to)
      return tail.length ? [p, ...back(p), ...tail.slice(1)] : []
    },
  }
}
