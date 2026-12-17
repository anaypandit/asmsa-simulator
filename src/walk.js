import { dist, move } from './campus.js'
export function turn(from, to, rate, dt) {
  const d = to - from
  return from + Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-rate * dt))
}
// Follows the same collision-tested polyline that is drawn on the ground.
// Always consume segments in order, even on a low frame rate device.
export function follow(p, trail, distance, dt, steer = true) {
  let next
  while (trail.length) {
    next = trail[0]
    const d = dist(p, next)
    if (d < 0.001) {
      trail.shift()
      continue
    }
    const step = Math.min(d, distance)
    const yaw = Math.atan2(next.x - p.x, next.z - p.z)
    const x = p.x,
      z = p.z
    move(p, Math.sin(yaw) * step, Math.cos(yaw) * step)
    if (Math.hypot(p.x - x, p.z - z) < step * 0.99) return false
    distance -= step
    if (distance < 0.001) {
      p.face = turn(p.face, yaw, 15, dt)
      if (steer) {
        // Look several steps ahead, so one-metre bends at crossings
        // don't make the camera swing back and forth.
        const ahead = trail.find((q) => dist(p, q) > 3.4) ?? trail.at(-1)
        const heading = Math.atan2(ahead.x - p.x, ahead.z - p.z)
        p.yaw = turn(p.yaw, heading, 4.5, dt)
      }
      break
    }
  }
  return true
}
