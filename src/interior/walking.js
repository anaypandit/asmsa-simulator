import { doorLayouts, restingPanels } from './doors.js'
import { cameraSolids } from './camera-solids.js'
import { roomAt, clamp } from './model.js'

// Keep arms clear of door jambs while permitting single-file walking
// between seats. The camera uses its own smaller radius and height.
export const radius = 0.241
// Both the clearance test and the response to a collision must ignore
// overhead obstacles. The camera still tests their full height range.
const walkThroughHeight = 2.06
function oriented(b) {
  b.c = Math.cos(b.a)
  b.s = Math.sin(b.a)
  b.hw = b.w * 0.5
  b.hd = b.d * 0.5
  return b
}
function localX(rect, x, z) {
  return (x - rect.x) * rect.c - (z - rect.z) * rect.s
}
function localZ(rect, x, z) {
  return (x - rect.x) * rect.s + (z - rect.z) * rect.c
}
function overlaps(rect, x, z, r) {
  const dx = Math.abs(localX(rect, x, z)) - rect.hw
  if (dx >= r) return false
  const dz = Math.abs(localZ(rect, x, z)) - rect.hd
  if (dz >= r) return false
  if (dx <= 0 || dz <= 0) return true
  return dx * dx + dz * dz < r * r
}
export function navigation(model, motionOnly = false) {
  const buckets = new Map(),
    { floor } = model
  const hash = (x, z) => Math.floor(x / 2.5) + Math.floor(z / 2.5) * 256
  function register(b) {
    oriented(b)
    const rx = Math.abs(b.c) * b.hw + Math.abs(b.s) * b.hd + 0.45
    const rz = Math.abs(b.s) * b.hw + Math.abs(b.c) * b.hd + 0.45
    for (let i = Math.floor((b.x - rx) / 2.5); i <= Math.floor((b.x + rx) / 2.5); i++)
      for (let j = Math.floor((b.z - rz) / 2.5); j <= Math.floor((b.z + rz) / 2.5); j++) {
        const k = i + j * 256
        if (!buckets.has(k)) buckets.set(k, [])
        buckets.get(k).push(b)
      }
  }
  model.obstacles.forEach(register)
  model.rises.forEach(oriented)
  function upright(x, z) {
    let high = 0
    for (const step of model.rises) {
      if (Math.abs(localX(step, x, z)) > step.hw || Math.abs(localZ(step, x, z)) > step.hd) continue
      const y = step.sample ? step.sample(localX(step, x, z), localZ(step, x, z)) : step.height
      if (step.recess) return y
      high = Math.max(high, y)
    }
    return high
  }
  function ceiling(x, z) {
    // Minimum clearance below the next flight, including its stringer.
    if (motionOnly) return upright(x, z) + 2.235
    const r = roomAt(floor, x, z)
    if (!r) return 0
    let high = r.height + (r.up && upright(x, z) > 0.01 ? r.up.rise : 0)
    // Dropped heads can cross a doorway where the ceiling height
    // changes. The head and trailing camera need the lower clearance.
    const nearby = buckets.get(hash(x, z))
    if (nearby)
      for (const b of nearby)
        if (b.kind === 'soffit' && overlaps(b, x, z, 0.12)) high = Math.min(high, b.bottom)
    return high
  }
  function safe(x, z, r = radius, y = null) {
    const candidates = buckets.get(hash(x, z))
    if (candidates)
      for (const b of candidates) {
        if (y !== null && (b.h < y - r || b.bottom > y + r)) continue
        if (y === null && b.bottom > walkThroughHeight) continue
        if (overlaps(b, x, z, r)) return false
      }
    return true
  }
  function open(x, z, r = radius) {
    return safe(x, z, r) && !!roomAt(floor, x, z)
  }
  const doors = doorLayouts(model, { open })
  restingPanels(doors, register)
  // A landing can be a shortcut in plan view but crossing its middle
  // activates a different floor. Only an explicit change-of-level leg
  // should do that. Manual movement still uses the physical surfaces.
  const flights = model.stairs.map((s) => ({
    s,
    x: s.middle.x,
    z: s.middle.z,
    limit: Math.hypot(s.w, s.land) * 0.5 + 0.12,
  }))
  function switches(a, b) {
    for (const { s, x, z, limit } of flights) {
      if (Math.abs(b.x - x) < limit && Math.abs(b.z - z) < limit && s.crossed(b, a)) return true
    }
    return false
  }
  function canWalk(from, to, r = radius) {
    const len = Math.hypot(to.x - from.x, to.z - from.z)
    const n = Math.ceil(len / 0.084)
    let previous = from
    for (let i = 1; i <= n; i++) {
      const x = from.x + ((to.x - from.x) * i) / n,
        z = from.z + ((to.z - from.z) * i) / n
      if (!safe(x, z, r)) return false
      if (flights.length) {
        const p = { x, z }
        if (switches(previous, p)) return false
        previous = p
      }
    }
    return true
  }
  function move(p, dx, dz) {
    const n = Math.ceil(Math.hypot(dx, dz) / 0.083)
    for (let i = 0; i < n; i++) {
      const x = p.x + dx / n,
        z = p.z + dz / n
      if (safe(x, z)) {
        p.x = x
        p.z = z
        continue
      }
      // Project the attempted step onto the tangent of a blocking
      // rectangle, so oblique walls don't feel like hidden stairs.
      let solved = false
      const list = buckets.get(hash(x, z))
      for (const b of list || []) {
        if (b.bottom > walkThroughHeight || !overlaps(b, x, z, radius)) continue
        const u = localX(b, x, z),
          v = localZ(b, x, z)
        const du = u - clamp(u, -b.hw, b.hw),
          dv = v - clamp(v, -b.hd, b.hd)
        const len = Math.hypot(du, dv)
        if (len < 0.001) continue
        const fix = (radius + 0.00001 - len) / len
        const tx = x + (du * b.c + dv * b.s) * fix,
          tz = z + (dv * b.c - du * b.s) * fix
        if (safe(tx, tz)) {
          p.x = tx
          p.z = tz
          solved = true
          break
        }
      }
      if (solved) continue
      if (safe(x, p.z)) p.x = x
      else if (safe(p.x, z)) p.z = z
    }
  }
  let limit
  function cameraLength(target, delta, length) {
    for (let t = 0.04; t <= length + 0.13; t += 0.067) {
      const x = target.x + t * delta.x,
        z = target.z + t * delta.z,
        y = target.y + t * delta.y
      if (!safe(x, z, 0.136, y) || y < upright(x, z) + 0.21 || y > ceiling(x, z) - 0.18) {
        length = Math.max(0.025, t - 0.135)
        break
      }
    }
    if (motionOnly || length <= 0.025) return length
    limit ??= cameraSolids(model.pieces)
    return limit(target, delta, length)
  }
  // The middle run of a three-flight stair only needs collision and height.
  if (motionOnly) return { upright, ceiling, canWalk, open, move, cameraLength }
  // One compact lattice per active floor. A cell outside the envelope
  // is never visited from a legal start. Include a little extra
  // clearance so an interpolated path never cuts a furniture corner.
  const routeRadius = radius + 0.017
  const dx = 0.18
  const { x0, z0, w, d } = floor
  const cols = Math.ceil(w / dx) + 3,
    rows = Math.ceil(d / dx) + 3,
    n = cols * rows
  const id = (x, z) => Math.round((x - x0) / dx) + 1 + (Math.round((z - z0) / dx) + 1) * cols
  const point = (i) => ({ x: x0 + ((i % cols) - 1) * dx, z: z0 + (((i / cols) | 0) - 1) * dx })
  const marks = new Uint8Array(n),
    back = new Int32Array(n),
    queue = new Uint32Array(n)
  const dirs = [-1, 1, cols, -cols, cols - 1, cols + 1, -cols - 1, -cols + 1]
  function allowed(i) {
    if (i < 0 || i >= n) return false
    if (!marks[i]) {
      const p = point(i)
      marks[i] =
        i % cols > 0 && i % cols < cols - 1 && i >= cols && i < n - cols && safe(p.x, p.z, routeRadius)
          ? 1
          : 2
    }
    return marks[i] === 1
  }
  // Only cells near a shared stair need the extra transition test.
  const landings = new Uint8Array(n)
  for (const { x, z, limit } of flights) {
    const center = id(x, z),
      extent = Math.ceil(limit / dx) + 1
    for (let r = -extent; r <= extent; r++) {
      const begin = center + r * cols - extent
      landings.fill(1, Math.max(0, begin), Math.max(0, begin + 2 * extent + 1))
    }
  }
  function expand(start, stop = -1) {
    back.fill(-1)
    let end = 1
    queue[0] = start
    back[start] = start
    for (let at = 0; at < end; at++) {
      const current = queue[at]
      if (current === stop) break
      for (const offset of dirs) {
        const next = current + offset
        if (back[next] !== -1 || !allowed(next)) continue
        if (Math.abs(offset) !== 1 && Math.abs(offset) !== cols) {
          if (!allowed(current + Math.sign(offset) * cols) || !allowed(next - Math.sign(offset) * cols))
            continue
        }
        if (landings[next] && switches(point(current), point(next))) continue
        back[next] = current
        queue[end++] = next
      }
    }
    return end
  }
  // Choose the closest safe position to the photographer's intended
  // eye point. Ask for a clear view forward before accepting a tie.
  function candidate(room, wanted, connected) {
    let best = Infinity,
      result
    for (let row = Math.floor((room.z0 - z0) / dx) + 1; row <= Math.ceil((room.z1 - z0) / dx) + 1; row++) {
      for (
        let col = Math.floor((room.x0 - x0) / dx) + 1;
        col <= Math.ceil((room.x1 - x0) / dx) + 1;
        col++
      ) {
        const i = row * cols + col
        if ((connected && back[i] < 0) || !allowed(i)) continue
        const p = point(i)
        const dist = (wanted.x - p.x) ** 2 + (wanted.z - p.z) ** 2
        if (dist >= best || roomAt(floor, p.x, p.z) !== room) continue
        let score = dist
        for (let t = 0.3; t < 2.4; t += 0.35) {
          if (!safe(p.x + t * Math.sin(wanted.yaw), p.z + t * Math.cos(wanted.yaw), 0.13, 1.51)) {
            score += (2.4 - t) ** 2 * 0.82
            break
          }
        }
        if (!safe(p.x, p.z, 0.4)) score += 0.105
        if (score < best) {
          best = score
          result = { ...wanted, ...p }
        }
      }
    }
    return result
  }
  const requested = (r) =>
    model.targets.get(r.id) || { x: r.x, z: r.z, yaw: r.w > r.d ? Math.PI * 0.5 : Math.PI, pitch: 0.14 }
  const home = floor.rooms.find((r) => r.id === floor.main) || floor.rooms[0]
  const seed = candidate(home, requested(home), false)
  if (!seed) throw Error('No floor space in ' + home.id)
  const reached = expand(id(seed.x, seed.z))
  const connected = new Uint8Array(n)
  for (let i = 0; i < reached; i++) connected[queue[i]] = 1
  const missing = []
  const targets = new Map()
  for (const r of floor.rooms) {
    const at = candidate(r, requested(r), true)
    if (!at) missing.push(r.id)
    else targets.set(r.id, at)
  }
  function nearest(dest, limit = 1.14, visible = false) {
    const center = id(dest.x, dest.z),
      s = Math.ceil(limit / dx)
    let best = limit * limit,
      result = -1
    for (let j = -s; j <= s; j++)
      for (let k = -s; k <= s; k++) {
        const i = center + j * cols + k
        if (!connected[i]) continue
        const p = point(i),
          d = (p.x - dest.x) ** 2 + (p.z - dest.z) ** 2
        if (d <= best && (!visible || canWalk(dest, p))) {
          best = d
          result = i
        }
      }
    return result
  }
  // A sidestep can leave the ordinary 18 cm grid. Search the immediate
  // area with shorter steps until a safe segment rejoins it. For a
  // curved gap around a chair leg, retry using the same sliding response
  // as manual walking. Round only the visited cells in that pass. Route
  // playback keeps the precise position and the full player radius.
  function leaveAisle(from, approach, slide = false) {
    if (!open(from.x, from.z)) return -1
    const step = dx / (slide ? 6 : 4)
    const cell = slide ? step / 4 : step
    const reach = slide ? 240 : 80,
      width = 2 * reach + 1
    const seen = new Uint8Array(width * width)
    const fringe = [{ x: from.x, z: from.z, u: reach, v: reach }]
    seen[reach * width + reach] = 1
    // Bound time spent on edge tracing even if the point is isolated.
    const limit = slide ? 4096 : seen.length
    for (let i = 0; i < fringe.length && i < limit; i++) {
      const p = fringe[i]
      const at = slide ? nearest(p, 2 * dx, true) : id(p.x, p.z)
      if (at >= 0 && connected[at] && canWalk(p, point(at))) {
        for (let k = p; k.previous; k = k.previous) approach.push({ x: k.x, z: k.z })
        return at
      }
      for (let dv = -1; dv <= 1; dv++)
        for (let du = -1; du <= 1; du++) {
          if (!du && !dv) continue
          let u = p.u + du,
            v = p.v + dv
          let x = from.x + (u - reach) * cell,
            z = from.z + (v - reach) * cell
          if (slide) {
            const next = { x: p.x, z: p.z }
            move(next, du * step, dv * step)
            x = next.x
            z = next.z
            u = reach + Math.round((x - from.x) / cell)
            v = reach + Math.round((z - from.z) / cell)
          }
          if (u < 0 || v < 0 || u >= width || v >= width || seen[v * width + u]) continue
          if (!open(x, z)) {
            if (!slide) seen[v * width + u] = 1
            continue
          }
          const q = { x, z, u, v, previous: p }
          if (!canWalk(p, q)) continue
          seen[v * width + u] = 1
          fringe.push(q)
        }
    }
    return -1
  }
  function route(from, dest) {
    const b = nearest(dest)
    if (b < 0) return []
    const approach = []
    let a = nearest(from, 1, true)
    if (a < 0) a = leaveAisle(from, approach)
    if (a < 0) a = leaveAisle(from, approach, true)
    if (a < 0) return []
    expand(a, b)
    if (back[b] < 0) return []
    const points = []
    for (let k = b; k !== a; k = back[k]) points.push(point(k))
    points.push(point(a), ...approach)
    const line = [{ x: from.x, z: from.z }]
    let i = points.length - 1
    while (i >= 0) {
      const first = line[line.length - 1]
      let end = i
      // Preserve the grid's clearance on shortcuts too, particularly at
      // counter corners. A manual starting position beside a wall can
      // still take the original short step out at the walking radius.
      while (end > 0 && canWalk(first, points[end - 1], routeRadius)) end--
      if (!canWalk(first, points[end])) return []
      line.push(points[end])
      i = end - 1
    }
    return line
  }
  function closest(dest, limit) {
    const i = nearest(dest, limit)
    return i < 0 ? null : point(i)
  }
  return {
    upright,
    ceiling,
    canWalk,
    open,
    move,
    cameraLength,
    doors,
    targets,
    missing,
    route,
    nearest,
    reached,
    closest,
  }
}
