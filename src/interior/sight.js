import { roomAt } from './model.js'

// Conservative horizontal portal traversal. Project each opening onto
// the current interval of view directions. A desk may be in another
// room and still be visible through several aligned doorways.
const tau = 2 * Math.PI
function portal(x, z, a, width, to) {
  const h = width * 0.5 + 0.148
  return { x, z, c: Math.cos(a), s: Math.sin(a), h, to }
}

export function sightLines(model) {
  const graph = new Map()
  const rooms = model.floor.rooms
  const simple = !!model.floor.viewOf || rooms.some((r) => r.handmade)
  for (const r of rooms) graph.set(r.id, { room: r, doors: [] })
  for (const edge of model.floor.parts) {
    if (!edge.other || !edge.doors.length) continue
    const t = edge.doors.some((d) => d.style === 'glass') ? [{ t: edge.len / 2, w: edge.len }] : edge.doors
    for (const d of t) {
      const [x, z] = edge.point(d.t)
      for (const [r, other] of [
        [edge.room, edge.other],
        [edge.other, edge.room],
      ]) {
        graph.get(r.id).doors.push(portal(x, z, edge.a, d.w, graph.get(other.id)))
      }
    }
  }
  for (const { room, other, x, z, a, w } of model.internalPanes || []) {
    for (const [here, there] of [
      [room, other],
      [other, room],
    ]) {
      graph.get(here).doors.push(portal(x, z, a, w, graph.get(there)))
    }
  }
  for (const win of model.windows) {
    const entry = graph.get(win.room)
    if (entry) entry.doors.push(portal(win.x, win.z, win.a, win.w))
  }
  const all = new Set(rooms.map((r) => r.id))
  function visible(x, z, angle, halfAngle = Math.PI) {
    const origin = roomAt(model.floor, x, z)
    if (simple || !origin) return { rooms: all, exterior: true }
    const seen = new Set(),
      ranges = new Map()
    let exterior = false
    function visit(node, lo, hi, skip) {
      const prev = ranges.get(node)
      if (prev && prev[0] <= lo && prev[1] >= hi) return
      if (prev) {
        prev[0] = Math.min(lo, prev[0])
        prev[1] = Math.max(hi, prev[1])
      } else ranges.set(node, [lo, hi])
      const r = node.room
      seen.add(r.id)
      // A shared atrium can see glazing from another elevation.
      if (r.stack || r.openAir) exterior = true
      const center = (lo + hi) / 2
      for (const d of node.doors) {
        if (skip && d.to === skip) continue
        const dx = d.x - x,
          dz = d.z - z
        // Near a reveal, err on the side of drawing both rooms.
        const run = dx * d.c - dz * d.s
        if (Math.abs(run) <= d.h + 0.17 && Math.abs(dx * d.s + dz * d.c) < 0.34) {
          if (!d.to) exterior = true
          else visit(d.to, lo, hi, node)
          continue
        }
        const a = Math.atan2(dx - d.h * d.c, dz + d.h * d.s)
        const b = Math.atan2(dx + d.h * d.c, dz - d.h * d.s)
        const diff = b - a - Math.round((b - a) / tau) * tau
        const mid = a + diff / 2
        const radius = Math.abs(diff) / 2 + 0.086
        const bearing = mid + Math.round((center - mid) / tau) * tau
        const low = Math.max(lo, bearing - radius),
          high = Math.min(hi, bearing + radius)
        if (low > high) continue
        if (!d.to) exterior = true
        else visit(d.to, low, high, node)
      }
    }
    // Split a wide lens into two intervals so no portal can straddle
    // the angular wrap. A distinct traversal is used on each side.
    for (const sign of [-1, 1]) {
      ranges.clear()
      visit(
        graph.get(origin.id),
        angle + Math.min(0, sign * halfAngle),
        angle + Math.max(0, sign * halfAngle),
      )
    }
    return { rooms: seen, exterior }
  }
  return visible
}

export function viewCone(eye) {
  const m = eye.projectionMatrix.elements
  const pitch = Math.abs(eye.rotation.x)
  // Keep both off-centre photo crops and reflected window views
  // conservative. An edge far from the optical axis can see another
  // doorway even when the middle of the frame is a solid wall.
  const h = (1 + Math.abs(m[8])) / m[0],
    v = (1 + Math.abs(m[9])) / m[5],
    roll = Math.abs(Math.sin(eye.rotation.z))
  const depth = Math.cos(pitch) - Math.sin(pitch) * (v + roll * h)
  const span = depth < 0.014 ? Math.PI : Math.atan2(h + roll * v, depth) + 0.12
  return [eye.position.x, eye.position.z, eye.rotation.y + Math.PI, span]
}
