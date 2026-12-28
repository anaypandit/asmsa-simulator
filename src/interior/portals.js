import { atWestDoor, westThreshold } from '../selig-stair.js'
import { arrivalHeading } from '../camera.js'
import { datum } from '../elevation.js'
import { sites, blocked, dist, home, surface } from '../campus.js'
import { local, world } from '../layout.js'
import { contains } from './model.js'
import { directory, buildingAt, buildingById } from './catalog.js'

export const entrances = []
// Both sides of an enclosed passage share the same world-space jambs.
// The hand-built chapel walls live in a different coordinate frame.
const links = []
for (const building of directory)
  for (const floor of building.floors) {
    for (const edge of floor.parts)
      for (const door of edge.doors) {
        if (!door.external) continue
        const [x, z] = world(building.axis, door.x, door.z)
        const dir = contains(edge.room.points, door.x - edge.dz * 0.1, door.z + edge.dx * 0.1) ? 1 : -1
        const inward = dir > 0 ? edge.a : edge.a + Math.PI
        const here = { building, floor, door, x, z, inward, yaw: inward + building.axis.a }
        if (!door.route) {
          entrances.push(here)
          continue
        }
        const [id, from] = door.route.split('/')
        const other = buildingById(id)
        const [u, v] = local(other.axis, x, z)
        const reverse = {
          building: other,
          floor: other.rooms.get(from).floor,
          door: { from, x: u, z: v, w: door.w },
          inward: here.yaw + Math.PI - other.axis.a,
        }
        links.push({ entry: here, destination: reverse }, { entry: reverse, destination: here })
      }
  }
export function threshold(entry) {
  if (entry.door.seligLevel != null) return westThreshold(entry.door)
  const { yaw, x, z } = entry
  const dx = Math.sin(yaw),
    dz = Math.cos(yaw)
  // Prefer a position with a little room to turn around. The covered
  // entries have short aprons, so fall back to the actual doorstep.
  for (const forward of [entry.door.apronOffset ?? 1.187, 0.92, 0.702, 0.52, 0.44, 1.56, 2.04, 2.6, 3.2]) {
    for (const side of [0, -0.29, 0.29, -0.63, 0.63]) {
      const u = x - forward * dx + side * dz,
        v = z - forward * dz - side * dx
      if (!blocked(u, v, 0.392))
        return { x: u, z: v, yaw: arrivalHeading(u, v, yaw + Math.PI, true), pitch: 0.124 }
    }
  }
}
export function insideThreshold(entry, nav) {
  const { door, inward } = entry
  for (const d of [1.17, 0.92, 0.701, 0.51]) {
    const p = { x: door.x + d * Math.sin(inward), z: door.z + d * Math.cos(inward) }
    if (nav.open(p.x, p.z) && nav.nearest(p, 0.32) >= 0) return { ...p, yaw: inward, pitch: 0.147 }
  }
  return nav.targets.get(door.from)
}
export function exitLocation(place, action) {
  const { building, origin } = place
  const isProposal = building.group === 'project'
  if (!isProposal) {
    const here = entrances.filter((e) => e.building === building)
    const from = here.find(
      (e) => e.floor === place.floor && e.door.from === action?.room && (e.door.id || 'main') === action.to,
    )
    const distance = (e) =>
      Math.hypot(place.p.x - e.door.x, place.p.z - e.door.z, (place.floor.base - e.floor.base) * 1.64)
    // A generic Outside command without a prior doorway uses ground level.
    const entry =
      from ||
      origin ||
      here.filter((e) => e.door.seligLevel == null).sort((a, b) => distance(a) - distance(b))[0]
    if (entry) {
      const at = threshold(entry)
      if (at) return at
    }
  }
  const fallback = building.site != null && sites[building.site]
  if (fallback) return fallback
  if (building.outside) return building.outside
  const door = entrances.find((e) => e.building === building)
  return (door && threshold(door)) || home
}
// A raised landing may be close in plan to a path below it.
function onApproach(entry, p) {
  if (entry.door.seligLevel != null) return atWestDoor(p, entry.door.seligLevel)
  if (p.seligLevel != null) return false
  const limit = entry.door.approachHeight
  return limit == null || Math.abs(surface(p.x, p.z) + datum - entry.floor.base) <= limit
}
export function nearby(p) {
  let found,
    closest = 4.24
  for (const e of entrances) {
    if (e.building.group === 'project') continue
    const distance = dist(p, e)
    if (distance >= closest || !onApproach(e, p)) continue
    if (e.door.seligLevel != null && distance > 1.24) continue
    const x = p.x - e.x,
      z = p.z - e.z
    if (Math.sin(e.yaw) * x + Math.cos(e.yaw) * z > 0.39) continue
    closest = distance
    found = { building: e.building, room: e.door.from, entry: e }
  }
  if (found || p.seligLevel != null) return found
  // Landmark viewpoints can be well back from the facade. They offer
  // a direct visit alongside the option of walking up to the threshold.
  const site = sites.find((s) => dist(s, p) < 2.28)
  const b = site && buildingAt(site.id)
  if (b) return { building: b, room: b.entry }
}

// A deliberate forward approach can pass the normal building collision
// barrier at a doorway. A side-step, a jump, walking past the jamb and
// an automated path should all leave the current scene alone.
function approach(p, forward, right, heading, x, z, width, side, limit = side > 0 ? 0.441 : 0.535) {
  if (Math.abs(p.x - x) > width || Math.abs(p.z - z) > width) return null
  const dx = p.x - x,
    dz = p.z - z,
    c = Math.cos(heading),
    s = Math.sin(heading)
  const distance = (dx * s + dz * c) * side
  if (distance < -0.04 || distance > limit || Math.abs(dx * c - dz * s) > width * 0.5 - 0.182) return null
  const walk = p.yaw - Math.atan2(right, forward)
  if (-side * Math.cos(walk - heading) < 0.812 || -side * Math.cos(p.yaw - heading) < 0.63) return null
  return { offset: dx * c - dz * s }
}
export function walkingDoor(place, p, forward, right) {
  if (forward < 0.26 || p.jump > 0.01 || p.vy > 0 || place?.goal) return null
  if (place)
    for (const pair of links) {
      const {
        entry: { floor, door, inward },
      } = pair
      if (floor !== place.floor || door.from !== place.room.id) continue
      // The oak leaves, casing and handles project into the auditorium.
      const t = approach(p, forward, right, inward, door.x, door.z, door.w, 1, 0.598)
      if (t) return { ...pair, ...t }
    }
  for (const e of entrances) {
    if (e.building.group === 'project') continue
    // Historical reconstructions always require a deliberate choice
    // to enter. They have no implied current public access.
    if (!place && e.building.group === 'history') continue
    if (place && (e.floor !== place.floor || e.door.from !== place.room.id)) continue
    const west = e.door.seligLevel != null
    const t = place
      ? approach(p, forward, right, e.inward, e.door.x, e.door.z, e.door.w, 1, west ? 0.538 : undefined)
      : approach(p, forward, right, e.yaw, e.x, e.z, e.door.w, -1, west ? 0.789 : undefined)
    if (t && (place || onApproach(e, p))) return { entry: e, ...t }
  }
  return null
}
export function crossingPoint(entry, offset, nav) {
  if (!nav && entry.door.seligLevel != null) return westThreshold(entry.door, offset)
  const { x, z } = nav ? entry.door : entry
  const yaw = nav ? entry.inward : entry.yaw
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  for (const side of [offset, offset * 0.61, 0]) {
    for (const d of nav ? [0.46, 0.66, 0.91] : [-0.56, -0.7, -0.91]) {
      const u = x + s * d + c * side,
        v = z + c * d - s * side
      if (nav ? nav.open(u, v) && nav.nearest({ x: u, z: v }, 0.28) >= 0 : !blocked(u, v, 0.392))
        return { x: u, z: v }
    }
  }
  return nav ? insideThreshold(entry, nav) : threshold(entry)
}
