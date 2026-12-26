import { dist, move, surface } from './campus.js'
import { projections, inside } from './layout.js'

// Reserve the avatar's full height including a cap and the running stride.
// Measure clearance vertically from the same slab used for the walk.
export const headroom = 2.12
export function ceiling(x, z) {
  let h = Infinity
  for (const b of projections) if (b.y < h && inside(b, x, z, 0.325)) h = b.y
  return h
}
// Integrate in world space. A jump off the steps follows an arc even
// when the ground drops away. Never carry upward speed through a soffit.
export function gravity(p, dt, fromX = p.x, fromZ = p.z) {
  if (!p.jump && !p.vy) return
  const y = surface(fromX, fromZ) + p.jump + dt * (p.vy - 8 * dt)
  p.vy -= 16 * dt
  const top = ceiling(p.x, p.z) - headroom
  if (y >= top) p.vy = Math.min(0, p.vy)
  p.jump = Math.max(0, Math.min(y, top) - surface(p.x, p.z))
  if (!p.jump) p.vy = 0
}

export function turn(from, to, rate, dt) {
  const d = to - from
  return from + Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-rate * dt))
}
// Follows the same collision-tested polyline that is drawn on the ground.
// Always consume segments in order, even on a low frame rate device.
export function follow(p, trail, distance, dt, steer = true, stepper = move, sight = 3.4) {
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
    stepper(p, Math.sin(yaw) * step, Math.cos(yaw) * step)
    if (Math.hypot(p.x - x, p.z - z) < step * 0.99) return false
    distance -= step
    if (distance < 0.001) {
      p.face = turn(p.face, yaw, 15, dt)
      if (steer) {
        // Look several steps ahead, so one-metre bends at crossings
        // don't make the camera swing back and forth.
        const ahead = trail.find((q) => dist(p, q) > sight) ?? trail.at(-1)
        const heading = Math.atan2(ahead.x - p.x, ahead.z - p.z)
        p.yaw = turn(p.yaw, heading, 4.5, dt)
      }
      break
    }
  }
  return true
}
