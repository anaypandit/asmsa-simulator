import { surface, inside, trees, lamps, buildings, cars, props } from './campus.js'

// The line from the shoulder pivot to the desired camera can hit overhangs
// that don't obstruct the player's feet, notably the elevated connector.
import { blocks, projections } from './layout.js'
import { westCamera } from './selig-stair.js'
import { rearWall, visibleTree } from './district-returns.js'
import { contextRoofs } from './neighbors.js'
const solids = [...buildings, ...contextRoofs, ...cars, ...props]
  .filter((b) => b !== blocks.seligStair)
  .map((b) => ({
    ...b,
    top: (b.y ?? surface(b.x, b.z)) + b.h + 0.5,
    radius: Math.hypot(b.w, b.d) / 2 + 0.3,
  }))
const foliage = trees
  .filter(visibleTree)
  .map(([x, z, h, r, crown]) => ({ x, z, h, r, y: surface(x, z), crown }))
function inTree(t, x, y, z) {
  if (Math.abs(t.x - x) >= t.h || Math.abs(t.z - z) >= t.h || y >= t.y + t.h * 1.2) return false
  const d2 = (t.x - x) ** 2 + (t.z - z) ** 2
  if (!t.crown) return d2 < (y > t.y + t.h * 0.47 ? t.r * 0.81 : 0.26) ** 2
  // Keep the view open beneath and beside an asymmetric tree. The
  // columns at the trunk and the denser leaf clusters block the camera.
  if (d2 < 0.26 ** 2 && y <= t.y + t.h * 0.68) return true
  if (y < t.crown.low - 0.21 || y > t.crown.peak + 0.21) return false
  for (const [a, b, c, r] of t.crown.clumps)
    if ((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2 < (0.87 * r) ** 2) return true
  return false
}
// A ray can move no more than ten metres from the pivot. Restrict
// canopy checks to the neighboring trees for the entire sweep.
const nearby = new Map()
const key = (x, z) => Math.floor(x / 14) + Math.floor(z / 14) * 128
for (const t of foliage) {
  const r = t.r + 10.4
  for (let i = Math.floor((t.x - r) / 14); i <= Math.floor((t.x + r) / 14); i++)
    for (let j = Math.floor((t.z - r) / 14); j <= Math.floor((t.z + r) / 14); j++) {
      const k = i + j * 128
      if (!nearby.has(k)) nearby.set(k, [])
      nearby.get(k).push(t)
    }
}
const fixtures = lamps.map(([x, z, , flag, compact]) => ({
  x,
  z,
  flag,
  y: surface(x, z),
  h: compact === 'lot' ? 6.33 : compact === 'planter' ? 2.53 : compact ? 3.34 : 5,
}))

export function cameraDistance(target, delta, distance) {
  const grove = nearby.get(key(target.x, target.z))
  for (let i = 0.26; i <= distance + 0.22; i += 0.13) {
    const x = target.x + delta.x * i,
      y = target.y + delta.y * i,
      z = target.z + delta.z * i
    if (
      y < surface(x, z) + 0.28 ||
      westCamera(x, y, z) ||
      rearWall(x, y, z) ||
      projections.some((b) => y > b.y - 0.17 && y < b.y + b.h + 0.18 && inside(b, x, z, 0.18)) ||
      solids.some(
        (b) =>
          y < b.top &&
          Math.abs(b.x - x) < b.radius &&
          Math.abs(b.z - z) < b.radius &&
          inside(b, x, z, 0.19),
      ) ||
      grove?.some((t) => inTree(t, x, y, z)) ||
      fixtures.some(
        (f) =>
          Math.abs(f.x - x) < 1.4 &&
          Math.abs(f.z - z) < 1.4 &&
          y < f.y + f.h &&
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

// Prefer the nearest landmark, then turn toward open space if a stair,
// wall or tree would fill the frame. Test both eye and follow views.
export function arrivalHeading(x, z, preferred, framed = false) {
  const shoulder = { x, z, y: surface(x, z) + 1.27 }
  const eye = { ...shoulder, y: shoulder.y + 0.35 }
  let chosen = preferred,
    best = -Infinity
  for (let step = 0; step <= 12; step++) {
    for (const side of step > 0 && step < 12 ? [-1, 1] : [1]) {
      const yaw = preferred + (step * side * Math.PI) / 12
      const forward = cameraDistance(eye, cameraRay(yaw + Math.PI, 0.035), 7)
      const rear = cameraDistance(shoulder, cameraRay(yaw, 0.095), 5)
      if (!step && forward >= 5 && (framed || rear >= 3.8)) return preferred
      // Seeing beyond a doorstep matters more than a full boom length.
      // Preserve a sight line across Whittington when a wall behind
      // the player only shortens the boom. Otherwise prioritize clearance.
      const arm = framed ? Math.min(3.1, rear) : Math.min(4, rear)
      const score =
        Math.min(6, forward) * 1.42 + arm * 0.55 + Math.cos(yaw - preferred) * (framed ? 5.74 : 1.7)
      if (score > best) {
        best = score
        chosen = yaw
      }
    }
  }
  return chosen
}

// The first eye-level view should include the top of the Student Center.
// These are camera choices, independent of the measured reference lenses.
// Ease across aspect ratios so a small resize won't change the framing abruptly.
export function walkFov(aspect, magnification = 1) {
  const mix = Math.max(0, Math.min(1, (aspect - 0.63) / 1.1))
  const degrees = 78 - 18 * mix * mix * (3 - 2 * mix)
  return (360 / Math.PI) * Math.atan(Math.tan((degrees * Math.PI) / 360) / magnification)
}

export const courtyardPitch = -0.042
