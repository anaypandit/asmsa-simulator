import {
  bounds,
  blocked,
  hitsObstacles,
  paths,
  roads,
  crossings,
  dist,
  clamp,
  surface,
  connected,
} from './campus.js'
import { inflate } from './elevation.js'
import { upperRoutes } from './upland.js'
import { westBase, westExit, westPath } from './selig-stair.js'
import { centerOffice, officeDeck } from './office-stair.js'
import { centerGarden } from './garden-stair.js'
import { centerFlight } from './auditorium.js'
import { pastCurb } from './cic-curb.js'
import { insideIncline } from './plaza-walk.js'
import { serviceCost } from './service-walk.js'
import { centerReturn } from './frontage.js'
import { avenueDistance, placeDistance, placeGap } from './junction.js'
import { pineLine, pineRoadEdge } from './pine-street.js'
import { roadWidth } from './grounds.js'
import { walkDistance } from './walk-edges.js'

// Keep directions on the walk beside the stone drainage bed and the
// two short flights at the west entrances. Free movement is unchanged.
const besideWestWalk = (x, z) =>
  (x > -87.65 && x < -79.86 && Math.abs(z) > 12.78 && Math.abs(z) < 23.68) ||
  (x > -96.28 && x < -86.36 && z > -10.12 && z < 13.64)

// Fine-grid distance field. A goal is fixed until a new landmark is chosen,
// so walking off-route needs only a fresh downhill trace, not a new search.
const [left, top, right, bottom] = bounds,
  W = 2 * (right - left) + 1,
  N = W * (2 * (bottom - top) + 1)
const index = (x, z) => {
  const i = Math.round((x - left) * 2),
    j = Math.round((z - top) * 2)
  return i < 0 || i >= W || j < 0 || j * W >= N ? -1 : i + j * W
}
const point = (i) => ({ x: (i % W) * 0.5 + left, z: Math.floor(i / W) * 0.5 + top })
// Precompute costs once, using the very same paths, road widths and crossings
// painted on the landscape. Streets stay traversable for arbitrary dropped pins.
const streets = roads.flatMap((line, i) =>
  line.slice(1).flatMap(([endX, endZ], j) => {
    if (!i && endX > pineLine[0][0] && endX <= pineLine.at(-1)[0]) return []
    const [x, z] = line[j],
      dx = endX - x,
      dz = endZ - z
    return { x, z, dx, dz, inv: 1 / (dx * dx + dz * dz), halfWidth: roadWidth(i, j + 1) / 2 }
  }),
)
export function roadEdge(x, z) {
  let edge = Math.min(avenueDistance(x, z), placeDistance(x, z))
  if (z > 33 && x >= pineLine[0][0] && x <= pineLine.at(-1)[0]) edge = Math.min(edge, pineRoadEdge(x, z))
  for (const b of streets) {
    const u = x - b.x,
      v = z - b.z
    const t = clamp((u * b.dx + v * b.dz) * b.inv, 0, 1)
    const d2 = (u - t * b.dx) ** 2 + (v - t * b.dz) ** 2
    if (d2 < 64) edge = Math.min(edge, Math.sqrt(d2) - b.halfWidth)
  }
  return edge
}
const zones = crossings.map(([x, z, a, span, width]) => ({
  x,
  z,
  span,
  width,
  c: Math.cos(a),
  s: Math.sin(a),
}))
export function crossingAt(x, z, margin = 0) {
  return zones.some((b) => {
    const u = x - b.x,
      v = z - b.z
    return (
      Math.abs(u * b.c - v * b.s) <= b.width / 2 - margin &&
      Math.abs(u * b.s + v * b.c) <= b.span / 2 + 0.23
    )
  })
}
// The long accessible approach between the two elevations can be
// farther than walking across the unmarked bends of Alumni Lane.
// Prefer marked crossings while still allowing dropped street pins.
// Balance off-path travel against distance. A five-to-nine ratio keeps
// walkers on the pavement without sending them hundreds of metres out
// of their way to avoid a short lawn. Crossings retain sidewalk priority.
const streetCost = 209,
  pathWeight = 5
/* global CAMPUS_COST */
let walk
export function routeCosts() {
  if (walk) return walk
  walk = typeof CAMPUS_COST === 'string' ? inflate(CAMPUS_COST) : calculateCosts()
  if (walk.length !== N) throw Error('Invalid route costs')
  return walk
}
function calculateCosts() {
  const walk = new Uint8Array(N)
  const pathCost = new Uint8Array(N)
  for (let i = 0; i < N; i++) {
    const { x, z } = point(i)
    if (!connected[i]) continue
    const edge = roadEdge(x, z)
    const rise = Math.hypot(
      surface(x + 0.4, z) - surface(x - 0.4, z),
      surface(x, z + 0.4) - surface(x, z - 0.4),
    )
    // Keep the grade signal on marked walks too. At the same distance
    // a gently sloping walk should beat a flight of treads. Still permit
    // stairs where a longer detour would take the walker far off course.
    pathCost[i] = pathWeight + Math.min(15, Math.floor(52 * rise * rise))
    walk[i] =
      crossingAt(x, z, 0.38) || (placeGap(x, z, 0.345) && avenueDistance(x, z) > 0.12)
        ? pathWeight
        : edge < 0.1
          ? streetCost
          : edge < 1.66
            ? 7
            : 9 + Math.min(22, Math.floor(rise * rise * 60))
    if (besideWestWalk(x, z) && walkDistance(x, z) > -0.04) walk[i] = Math.max(walk[i], 24)
    // Count the whole lane at the CIC elbow, including diagonal cells
    // missed by the sampled centreline. Slightly prefer the ramp on
    // similar journeys without losing the grade penalty or stair access.
    if (insideIncline(x, z)) {
      pathCost[i] -= 1
      walk[i] = pathCost[i]
    }
    if (pastCurb(x, z)) walk[i] = Math.max(walk[i], 24)
    walk[i] = serviceCost(x, z) || walk[i]
  }
  for (const line of [...paths, ...upperRoutes])
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [a, b] = line[i]
      const n = Math.ceil(3 * Math.hypot(a - x, b - z))
      for (let t = 0; t <= n; t++) {
        const k = index(x + ((a - x) * t) / n, z + ((b - z) * t) / n)
        if (walk[k] && walk[k] !== streetCost) walk[k] = pathCost[k]
      }
    }
  return walk
}
// Avoid rounding a corner across a roadway when smoothing the grid path.
function shortcut(a, b) {
  // Both flights and the intermediate landing share one rectangular
  // deck. A chord inside it cannot skip a turn or cross a planting bed.
  if (officeDeck(a.x, a.z) != null && officeDeck(b.x, b.z) != null) return clear(a, b, 0.391)
  const n = Math.ceil(dist(a, b) * 3)
  const start = walk[index(a.x, a.z)]
  for (let i = 1; i < n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n,
      z = a.z + ((b.z - a.z) * i) / n
    if (walk[index(x, z)] > 16 && start !== streetCost) return false
    if (besideWestWalk(x, z) && walkDistance(x, z) > -0.117) return false
    if (serviceCost(x, z) > 16) return false
    if (
      start !== streetCost &&
      roadEdge(x, z) < 0.18 &&
      !crossingAt(x, z, 0.24) &&
      !(placeGap(x, z, 0.345) && avenueDistance(x, z) > 0.12)
    )
      return false
  }
  return clear(a, b, 0.61)
}
export function clear(a, b, pad = 0.36) {
  if (hitsObstacles(a, b, pad) || blocked(b.x, b.z, pad)) return false
  // Visit every intersected half-metre terrain cell, including very
  // short corner cuts. Sample between crossings to avoid roundoff at
  // the half-open boundary shared by two cells.
  const dx = b.x - a.x,
    dz = b.z - a.z
  function first(x, delta, origin) {
    if (!delta) return Infinity
    const cell = Math.round((x - origin) * 2)
    return (origin + 0.5 * cell + 0.25 * Math.sign(delta) - x) / delta
  }
  let tx = first(a.x, dx, left),
    tz = first(a.z, dz, top)
  const stepX = 0.5 / Math.abs(dx),
    stepZ = 0.5 / Math.abs(dz)
  let t = 0
  while (t < 1) {
    const end = Math.min(1, tx, tz)
    const mid = (t + end) * 0.5
    if (blocked(a.x + dx * mid, a.z + dz * mid, pad)) return false
    if (tx === end) tx += stepX
    if (tz === end) tz += stepZ
    t = end
  }
  return true
}
function nearest(p, radius = 7) {
  for (let r = 0; r <= radius; r++) {
    let best = -1,
      d = Infinity
    for (let x = -r; x <= r; x++)
      for (let z = -r; z <= r; z++) {
        if (Math.max(Math.abs(x), Math.abs(z)) !== r) continue
        const k = index(p.x + x * 0.5, p.z + z * 0.5),
          q = point(k)
        if (walk[k] && dist(q, p) < d && clear(p, q)) {
          best = k
          d = dist(q, p)
        }
      }
    if (best >= 0) return best
  }
  return -1
}
// The avatar can stand around a corner from a route cell without
// being able to walk straight to its centre. This happens beside a
// tree at the top of the Pine bank and at a few slanted walls. Only
// search for a short two-leg connection when direct visibility fails.
// Both legs still have to clear the full player radius and the bank.
function connection(p) {
  const direct = nearest(p)
  if (direct >= 0 || blocked(p.x, p.z)) return { id: direct }
  for (const step of [0.125, 0.03125]) {
    const x = Math.round(p.x / step) * step,
      z = Math.round(p.z / step) * step
    let best,
      length = Infinity
    const span = step === 0.125 ? 7 : 24
    for (let i = -span; i <= span; i++)
      for (let j = -span; j <= span; j++) {
        const bend = { x: x + i * step, z: z + j * step }
        const d = dist(p, bend)
        if (d >= length || !clear(p, bend)) continue
        const id = nearest(bend, 2)
        if (id < 0) continue
        const via = d + dist(bend, point(id))
        if (via < length) {
          best = { id, bend }
          length = via
        }
      }
    if (best) return best
  }
  return { id: -1 }
}
export function navigatorTo(goal) {
  if (goal.seligLevel != null) {
    // Keep the grid on the ground. Join it to the exact switchback
    // route at the foot of the stair. Never flatten a landing to a pin.
    const ground = navigatorTo(westBase)
    const ascent = westPath(westBase, goal).slice(1)
    return (p) => {
      if (p.seligLevel != null) return westPath(p, goal)
      const line = ground(p)
      return line.length ? [...line, ...ascent] : []
    }
  }
  if (!walk) routeCosts()
  const { id: start, bend: arrival } = connection(goal),
    cost = new Int32Array(N).fill(1e8),
    next = new Int32Array(N).fill(-1)
  if (start < 0) return () => []
  const q = [[start]]
  cost[start] = 0
  for (let t = 0; t < q.length; t++) {
    if (!q[t]) continue
    for (const i of q[t]) {
      if (cost[i] !== t) continue
      for (const x of [-1, 0, 1])
        for (const z of [-W, 0, W]) {
          const j = i + x + z
          if (!walk[j] || !walk[i + x] || !walk[i + z] || Math.abs((j % W) - (i % W)) > 1) continue
          const d = t + walk[j] * (x && z ? 7 : 5)
          if (d >= cost[j]) continue
          cost[j] = d
          next[j] = i
          ;(q[d] ??= []).push(j)
        }
    }
  }
  return (p) => {
    const descent = westExit(p)
    if (descent) p = descent.at(-1)
    const { id, bend } = connection(p)
    if (id < 0 || cost[id] === 1e8) return []
    let i = id
    const raw = [{ x: p.x, z: p.z }]
    if (bend) raw.push(bend)
    while (i !== -1) {
      const cell = point(i)
      const centered = centerOffice(centerGarden(centerFlight(centerReturn(cell))))
      // Preserve the end connections at pins near the corners.
      raw.push(
        centered !== cell &&
          clear(raw.at(-1), centered) &&
          clear(centered, next[i] === -1 ? (arrival ?? goal) : point(next[i]))
          ? centered
          : cell,
      )
      i = next[i]
    }
    if (arrival) raw.push(arrival)
    raw.push(goal)
    const route = descent ?? [raw[0]]
    for (let a = 0; a < raw.length - 1; ) {
      let b = Math.min(a + 16, raw.length - 1)
      while (b > a + 1 && !shortcut(raw[a], raw[b])) b--
      route.push(raw[b])
      a = b
    }
    return route
  }
}
