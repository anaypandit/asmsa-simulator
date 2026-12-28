import { connectLevels } from './stairs.js'
import { bounds, rectangle, clamp } from './model.js'

// Floor outlines use the same metre coordinates and axis rotation as
// the exterior. Split each straight wall at neighbours' corners. This
// lets long halls meet a row of rooms without generating duplicate walls
// or asking two adjacent spaces to agree on the same doorway by eye.
export function level(id, label, name, base, height, options = {}) {
  return { id, label, name, base, height, rooms: [], links: [], exits: [], ...options }
}
export function room(floor, id, name, kind, boundary, options = {}) {
  const points = Array.isArray(boundary[0]) ? boundary : rectangle(...boundary)
  const r = { id, name, kind, points, ...bounds(points), height: floor.height, ...options }
  floor.rooms.push(r)
  return r
}
export function link(floor, from, to, width = 1.45, at = null, style = 'door') {
  const opening = { from, to, width, at, style }
  floor.links.push(opening)
  return opening
}
// A stop is an ordinary furnished room in the floor mesh. The same
// threshold locates the opening in the partition, the sliding doors,
// the landing controls and the player's arrival in the next car.
export function cab(floor, landing, outline, [x, z, yaw, width], line = '') {
  const id = ['elevator', line.toLowerCase(), floor.label.toLowerCase()].filter(Boolean).join('-')
  const elevator = { landing, x, z, yaw, width, line, head: 2.218 }
  const r = room(floor, id, line ? 'Elevator ' + line : 'Elevator', 'elevator', outline, {
    lamps: false,
    windows: false,
    height: 2.592,
    ceiling: 'metal #b9b7b0',
    wall: 'metal #7b7871',
    floor: 'stone #9e978b',
    keywords: 'lift cab floor selector',
    elevator,
  })
  const opening = link(floor, landing, r.id, width, [x, z], 'arch')
  opening.clear = elevator.head
  return r
}
export function exit(floor, from, x, z, width = 1.65, options = {}) {
  floor.exits.push({ from, at: [x, z], width, ...options })
}
const eps = 0.002
function segment(room, idx) {
  const [x, z] = room.points[idx],
    [u, v] = room.points[(idx + 1) % room.points.length]
  const len = Math.hypot(u - x, v - z)
  if (len < eps) throw Error('Zero length edge in ' + room.id)
  const dx = (u - x) / len,
    dz = (v - z) / len
  return {
    room,
    idx,
    x,
    z,
    u,
    v,
    len,
    dx,
    dz,
    a: Math.atan2(-dz, dx),
    at: ([s, t]) => (s - x) * dx + (t - z) * dz,
    distance: ([s, t]) => (t - z) * dx - (s - x) * dz,
  }
}
function shared(s, t) {
  if (Math.abs(s.distance([t.x, t.z])) > eps || Math.abs(s.distance([t.u, t.v])) > eps) return
  const lo = Math.max(0, s.at([t.u, t.v])),
    hi = Math.min(s.len, s.at([t.x, t.z]))
  if (hi - lo > eps) return { lo, hi, other: t.room }
}
function piece(line, start, end, other) {
  const { dx, dz, a, room, idx } = line
  const x = line.x + dx * start,
    z = line.z + dz * start
  const len = end - start
  return {
    x,
    z,
    a,
    len,
    idx,
    room,
    other,
    dx,
    dz,
    doors: [],
    point: (t) => [x + dx * t, z + dz * t],
    at: ([s, t]) => (s - x) * dx + (t - z) * dz,
    cost([s, t]) {
      const u = clamp(this.at([s, t]), 0, len)
      return Math.hypot(s - x - u * dx, t - z - u * dz)
    },
  }
}
export function partitions(floor) {
  const lines = floor.rooms.flatMap((r) => r.points.map((_, i) => segment(r, i)))
  const edges = []
  for (const line of lines) {
    const neighbours = []
    for (const l of lines)
      if (l.room !== line.room) {
        const match = shared(line, l)
        if (match) neighbours.push(match)
      }
    neighbours.sort((a, b) => a.lo - b.lo)
    let start = 0
    for (const { lo, hi, other } of neighbours) {
      if (lo < start - eps) throw Error('Overlapping walls by ' + line.room.id + ' and ' + other.id)
      if (lo - start > eps) edges.push(piece(line, start, lo))
      // Keep the actual facade on the building side of a shared
      // outdoor walk so its doors and windows use the same dimensions.
      if (!!line.room.openAir !== !!other.openAir ? other.openAir : line.room.id < other.id)
        edges.push(piece(line, lo, hi, other))
      start = hi
    }
    if (line.len - start > eps) edges.push(piece(line, start, line.len))
  }
  for (const opening of [...floor.links, ...floor.exits]) {
    const { from, to, width, at, style } = opening
    const matches = edges.filter(
      (edge) =>
        (edge.room.id === from && edge.other?.id === to) ||
        (edge.room.id === to && edge.other?.id === from),
    )
    const score = (e) => (at ? e.cost(at) : -e.len)
    const edge = matches.sort((a, b) => score(a) - score(b))[0]
    if (!edge || (at && edge.cost(at) > 0.1))
      throw Error('Missing wall ' + from + ' to ' + (to || at) + ' at ' + floor.id)
    const full = style === 'open',
      buffer = full ? 0 : 0.15
    const w = full ? edge.len : Math.min(width, edge.len - buffer * 2)
    if (w < 0.82) throw Error('Opening too narrow in ' + from + ' to ' + to)
    const t = clamp(at ? edge.at(at) : edge.len / 2, w / 2 + buffer, edge.len - w / 2 - buffer)
    const [x, z] = edge.point(t)
    edge.doors.push({ ...opening, x, z, t, w, side: from === edge.room.id ? 1 : -1, external: !to })
  }
  for (const edge of edges) {
    // A fitted counter is solid at the floor, with an open view above.
    // Only the spans between the two passage openings hold furniture.
    if (
      !edge.doors.length &&
      edge.other &&
      (edge.room.counterEdge === edge.other.id || edge.other.counterEdge === edge.room.id)
    )
      edge.counter = true
    edge.doors.sort((a, b) => a.t - b.t)
    for (let i = 1; i < edge.doors.length; i++) {
      const p = edge.doors[i - 1],
        q = edge.doors[i]
      if (p.t + p.w / 2 > q.t - q.w / 2 + eps) throw Error('Overlapping openings in ' + edge.room.id)
    }
  }
  return edges
}
export function finish(building) {
  const rooms = new Map()
  for (const floor of building.floors) {
    for (const room of floor.rooms) {
      if (rooms.has(room.id)) throw Error('Duplicate room ' + room.id + ' in ' + building.id)
      if (room.elevator)
        room.elevator.labels = building.floors
          .filter((f) => f.rooms.some((r) => r.elevator?.line === room.elevator.line))
          .map((f) => f.label)
      rooms.set(room.id, { floor, room })
    }
    Object.assign(floor, bounds(floor.rooms.flatMap((r) => r.points)))
    floor.parts = partitions(floor)
  }
  connectLevels(building)
  if (!rooms.has(building.entry)) throw Error('No starting room in ' + building.id)
  return { ...building, rooms }
}
