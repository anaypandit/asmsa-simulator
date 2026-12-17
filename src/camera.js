import { surface, inside, trees, lamps, buildings, cars, props } from './campus.js'

// The line from the shoulder pivot to the desired camera can hit overhangs
// that don't obstruct the player's feet, notably the elevated connector.
const bridge = { x: 93, z: 30, a: 0.11, w: 4.45, d: 33 }
const solids = [...buildings, ...cars, ...props].map((b) => ({
  ...b,
  top: (b.y ?? surface(b.x, b.z)) + b.h + 0.5,
  radius: Math.hypot(b.w, b.d) / 2 + 0.3,
}))
const foliage = trees.map(([x, z, h]) => ({ x, z, h, y: surface(x, z) }))
const fixtures = lamps.map(([x, z, , flag]) => ({ x, z, flag, y: surface(x, z) }))

export function cameraDistance(target, delta, distance) {
  for (let i = 0.26; i <= distance + 0.22; i += 0.13) {
    const x = target.x + delta.x * i,
      y = target.y + delta.y * i,
      z = target.z + delta.z * i
    if (
      y < surface(x, z) + 0.28 ||
      (y > -3.15 && y < 0.58 && inside(bridge, x, z, 0.18)) ||
      solids.some(
        (b) =>
          y < b.top &&
          Math.abs(b.x - x) < b.radius &&
          Math.abs(b.z - z) < b.radius &&
          inside(b, x, z, 0.19),
      ) ||
      foliage.some(
        (t) =>
          Math.abs(t.x - x) < t.h &&
          Math.abs(t.z - z) < t.h &&
          y < t.y + t.h * 1.2 &&
          Math.hypot(t.x - x, t.z - z) < (y > t.y + t.h * 0.47 ? t.h * 0.4 : 0.29),
      ) ||
      fixtures.some(
        (f) =>
          Math.abs(f.x - x) < 1.4 &&
          Math.abs(f.z - z) < 1.4 &&
          y < f.y + 5 &&
          Math.hypot(f.x - x, f.z - z) < (f.flag && y > f.y + 1.65 ? 0.8 : 0.22),
      )
    )
      return Math.max(0.17, i - 0.23)
  }
  return distance
}

export function cameraRay(yaw, pitch, vector = {}) {
  vector.x = -Math.sin(yaw) * Math.cos(pitch)
  vector.y = Math.sin(pitch)
  vector.z = -Math.cos(yaw) * Math.cos(pitch)
  return vector
}
