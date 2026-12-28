import { datum } from './elevation.js'
import { blocks, local, seligAxis, world } from './layout.js'

// Selig Hall, west end. The same two lanes are stacked twice. March
// 2025 laser heights alternate between the wall and the outer returns.
// The aerial resolves a ~0.27–0.30 m tread rhythm. Counts, the short
// extensions of the landings and the railing sections are estimates.
const near = -1.641,
  far = 1.603,
  inside = -18.276,
  outside = -21.001,
  end = -22.381
const levels = [206.377, 208.072, 209.493, 211.048, 212.478]
const run = (inside - outside) / 10
const flights = levels.slice(1).map((top, i) => {
  const outward = i % 2 === 0
  const a = outward ? 0.046 : near,
    b = outward ? far : -0.077
  const start = outward ? inside : outside,
    direction = outward ? -1 : 1
  const rise = (top - levels[i]) / (i === 0 ? 11 : 10)
  // Equal risers including the first and last one. On the top return
  // a short flat strip best fits the start of the measured slope.
  const height = (j) => levels[i] + (j + (i === 3 ? 0 : 1)) * rise
  const steps = Array.from({ length: 10 }, (_, j) => {
    const lip = start + direction * j * run
    return {
      left: Math.min(lip, lip + direction * run),
      right: Math.max(lip, lip + direction * run),
      a,
      b,
      y: height(j),
      lip,
    }
  })
  const at = (u) => {
    const j = Math.floor((direction * (u - start)) / run)
    return j < 0 ? levels[i] : j >= steps.length ? top : steps[j].y
  }
  return { i, a, b, steps, at, direction, wall: outward ? i : i + 1, outer: outward ? i + 1 : i }
})
export const westStair = { near, far, inside, outside, end, levels, flights }

// A level denotes the last landing reached. Keep the old landing while
// traversing a flight, so reversing and jumping cannot change storeys.
function lane(level, v) {
  const outgoing = level % 2 ? v <= 0 : v > 0
  return flights[outgoing ? level : level - 1]
}
export function westFloor(p, x, z) {
  const [u, v] = local(seligAxis, x, z)
  if (p.seligLevel === 0 && v > far && u >= inside) return null
  const f = lane(p.seligLevel, v)
  return (f ? f.at(u) : levels[p.seligLevel]) - datum
}

// Leave the tower out of the single-height routing grid. Only a walker
// entering the base from the path or a door can reach the upper runs.
// The gap to each rail includes the player's radius and half the post.
const clearance = 0.428
const turn = inside + clearance,
  back = outside - clearance
const mouth = local(seligAxis, blocks.seligStair.x, blocks.seligStair.z)[1] + blocks.seligStair.d / 2 + 0.36
const center = -17.724
const [entryX, entryZ] = world(seligAxis, center, mouth)
const inRun = (u) => u > back + 1e-6 && u < turn - 1e-6
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
export function westMove(p, dx, dz) {
  const x = p.x + dx,
    z = p.z + dz
  if (p.seligLevel == null && (Math.abs(x - entryX) > 0.65 || Math.abs(z - entryZ) > 0.65)) return false
  let [u, v] = local(seligAxis, x, z)
  if (p.seligLevel == null) {
    if (v > mouth || v < mouth - Math.hypot(dx, dz) - 1e-6 || u < turn || u > -17.39) return false
    p.seligLevel = 0
  }
  const level = p.seligLevel
  const current = local(seligAxis, p.x, p.z)[1]
  const f = lane(level, current)
  // In the lane, slide along the side guard. On a return, clear the
  // ends of both central rails before changing sides.
  if (inRun(u) && (!f || current < f.a + clearance - 1e-6 || current > f.b - clearance + 1e-6))
    u = level % 2 ? back : turn
  if (inRun(u)) {
    v = clamp(v, f.a + clearance, f.b - clearance)
    if (u <= outside) p.seligLevel = f.outer
    if (u >= inside) p.seligLevel = f.wall
  } else {
    v = clamp(v, near + clearance, level ? far - clearance : Infinity)
    // A shallow setback at the upper doors keeps the shoulder off the
    // handle while leaving the full opening clear at ground level.
    const wall = -17.61 + 0.22 * clamp((Math.abs(v) - 0.8) / 0.7, 0, 1)
    u = clamp(u, end + clearance, wall)
    if (v > mouth) p.seligLevel = null
  }
  ;[p.x, p.z] = world(seligAxis, u, v)
  return true
}

// The door on each upper return is about one riser above the steel
// platform. Tie the second floor to the auditorium gallery and use
// the measured separation of the landings for the upper storey.
// Six raised panels are visible on the inside at the end of the
// corridor. The outside finish is an interpretation of that photograph.
export const westLeaf = [
  [0.5, 0.538],
  [1.361, 0.514],
  [1.821, 0.216],
].flatMap(([y, h]) =>
  [-1, 1].map((s) => ({
    x: s * 0.207,
    y,
    w: 0.269,
    h,
  })),
)

const thresholdRise = 0.149
export const westDoors = [2, 4].map((level, index) => ({
  level,
  storey: index + 2,
  x: -16.96,
  z: -0.01,
  width: 1.162,
  base: levels[level] + thresholdRise,
}))

function landing(i, across) {
  const [x, z] = world(seligAxis, i % 2 ? (end + outside) / 2 : center, across)
  return { x, z, seligLevel: i }
}

// Positions on the ground grid and on the two stacked returns are
// distinct even when they have identical plan coordinates.
const [baseX, baseZ] = world(seligAxis, center, mouth + 0.45)
export const westBase = { x: baseX, z: baseZ }
// The paved throat between the rail and the building is narrower
// than the ordinary pin buffer. Keep its targets on the ground side.
export function westApproach(x, z) {
  if (Math.abs(x - baseX) > 2.45 || Math.abs(z - baseZ) > 2.45) return false
  const [u, v] = local(seligAxis, x, z)
  return u >= turn - 0.156 && u <= -17.47 && v > mouth + 0.23 && v < mouth + 2.32
}
export function westView() {
  const [tx, tz] = world(seligAxis, center, 0.461)
  return { area: 'Selig west stair', tx, tz, pitch: 0.134, framed: true }
}
export function westThreshold(door, offset = 0) {
  return { ...landing(door.seligLevel, door.z - offset), yaw: seligAxis.a - Math.PI / 2, pitch: 0.273 }
}
export function atWestDoor(p, level) {
  if (p.seligLevel !== level) return false
  const [u, v] = local(seligAxis, p.x, p.z)
  return u >= turn - 1e-6 && u <= -17.29 && v >= near + clearance - 1e-6 && v <= far - clearance + 1e-6
}

export function westLocation(p) {
  const entry = westDoors.find((d) => atWestDoor(p, d.level))
  return entry ? 'Selig · Floor ' + entry.storey : 'Selig west stair'
}

// A point partway down a lane can be reached from either end. Choose
// the end facing the requested landing, even after a mid-flight reversal.
// Cross between the two lanes only on the full-width returns.
export function westPath(p, goal = westBase) {
  const target = goal.seligLevel ?? 0
  let level = p.seligLevel ?? 0
  const [u, v] = local(seligAxis, p.x, p.z)
  const path = [{ x: p.x, z: p.z, seligLevel: p.seligLevel }]
  function align(i, f) {
    const q = landing(i, (f.a + f.b) / 2)
    const prev = path.at(-1)
    if (Math.hypot(prev.x - q.x, prev.z - q.z) > 0.000001) path.push(q)
  }
  if (p.seligLevel != null && inRun(u)) {
    const f = lane(level, v)
    level = target > f.i ? f.i + 1 : f.i
    align(level, f)
  }
  while (level !== target) {
    const next = level + Math.sign(target - level)
    const f = flights[Math.min(level, next)]
    align(level, f)
    align(next, f)
    level = next
  }
  path.push(goal)
  return path
}

export function westExit(p) {
  return p.seligLevel == null ? null : westPath(p)
}

const slabs = levels
  .map((y, i) => ({
    left: i % 2 ? end : inside,
    right: i % 2 ? outside : -16.934,
    a: near,
    b: far,
    y,
    thickness: i === 0 ? 0.262 : i % 2 ? 0.154 : 0.137,
  }))
  .concat(...flights.map((f) => f.steps))
function soffit(u, v, above, radius) {
  let top = Infinity
  for (const s of slabs) {
    if (s.y < above || u < s.left - radius || u > s.right + radius || v < s.a - radius || v > s.b + radius)
      continue
    top = Math.min(top, s.y - (s.thickness ?? 0.071))
  }
  return top
}
export function westCeiling(p) {
  const [u, v] = local(seligAxis, p.x, p.z)
  const floor = westFloor(p, p.x, p.z) ?? levels[0] - datum
  return soffit(u, v, floor + datum + 0.5, 0.325) - datum
}

// A camera can see between stacked landings, through the open side at
// the foot and over a guard, but not through a tread or a steel post.
export function westCamera(x, y, z, margin = 0.206) {
  const b = blocks.seligStair
  if (Math.abs(x - b.x) > 3.6 || Math.abs(z - b.z) > 3.4 || y > b.y + b.h + 1.7) return false
  const [u, v] = local(seligAxis, x, z)
  if (u < end - 0.28 || u > -16.65 || v < near - 0.28 || v > far + 0.28) return false
  const h = y + datum
  if (u > -17.231 - margin && Math.abs(v) < 0.72 + margin && h < 214.85 + margin) return true
  if (h > levels[4] + 1.085 + margin) return false
  if (soffit(u, v, h - margin, margin) < h + margin) return true
  const edge = Math.min(Math.abs(v - near), Math.abs(v - far)) < margin + 0.064
  if (edge) {
    if (Math.abs(u - inside) < margin + 0.064 && h < levels[4]) return true
    if (Math.min(Math.abs(u - end), Math.abs(u - outside)) < margin + 0.064 && h < levels[3]) return true
  }
  const rail = margin + 0.04
  for (const [i, deck] of levels.entries()) {
    if (h < deck - 0.189 - margin || h > deck + 1.085 + margin) continue
    if (i % 2) {
      if (u < outside + rail && (edge || u < end + rail)) return true
    } else if (u > inside - rail) {
      if (edge && (i || v < 0)) return true
      if (u < inside + rail && ((i === 0 && v < rail) || (i === 4 && v > -rail))) return true
    }
  }
  if (u < outside - rail || u > inside + rail) return false
  for (const f of flights) {
    if (Math.min(Math.abs(v - f.a), Math.abs(v - f.b)) > margin + 0.098) continue
    const railY =
      levels[f.outer] + ((u - outside) / (inside - outside)) * (levels[f.wall] - levels[f.outer])
    if (h > railY - 0.32 - 1.36 * margin && h < railY + 1.085 + 1.36 * margin) return true
  }
  return false
}

// A ray starting inside the coarse tower box otherwise selects Selig
// on every double tap, even through the open side toward the garden.
export function westContact(eye, dir, start, limit) {
  const end = Math.min(start + 10, limit)
  for (let t = start; t < end; t += 0.055)
    if (westCamera(eye.x + dir[0] * t, eye.y + dir[1] * t, eye.z + dir[2] * t, 0.029)) return t
  return Infinity
}
