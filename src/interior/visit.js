import { advanceStride, newStride } from '../stride.js'
import { turn, follow, headroom } from '../walk.js'
import { dist } from '../campus.js'
import { roomAt, clamp } from './model.js'
import { onMiddleRun, onTopRun } from './middle-walk.js'
import { buildLevel } from './level.js'
import { insideThreshold } from './portals.js'

export function visit(
  building,
  id,
  previous,
  entry,
  position,
  setup = previous?.building === building ? previous.model?.setup : undefined,
) {
  const { room, floor } = building.rooms.get(id)
  const { nav: active, model } =
    previous?.floor === floor && previous.model.setup === setup ? previous : buildLevel(floor, setup)
  const nav = active.through?.original || active
  const wanted = position || (entry ? insideThreshold(entry, nav) : nav.targets.get(id))
  const target =
    wanted && nav.open(wanted.x, wanted.z)
      ? wanted
      : nav.targets.get(id) || nav.targets.get(floor.main || floor.rooms[0].id)
  const p = { ...target, face: target.yaw, gait: newStride(), speed: 0, vy: 0, jump: 0 }
  return {
    model,
    nav,
    p,
    building,
    floor,
    room,
    trail: [],
    eyeMode: previous?.eyeMode ?? true,
    zoom: 3.1,
    lensZoom: 1,
    origin: entry || (previous?.building === building ? previous.origin : null),
  }
}

export function getRoom(a) {
  return roomAt(a.floor, a.p.x, a.p.z) || a.room
}

export function atDoor(a) {
  if (a.nav.through) return
  const { p, model } = a
  if (a.room.elevator) return model.actions.find((d) => d.room === a.room.id && d.kind === 'floors')
  let nearest,
    score = Infinity
  for (const door of model.actions) {
    const d = dist(p, door)
    if (d > (door.kind === 'exit' ? 1.92 : 2.04)) continue
    // Looking into an open lounge from a hall should not offer the
    // exterior door behind the camera. At the sill it remains usable
    // without turning, including for keyboard and touch users.
    if (door.kind === 'exit' && d > 0.939) {
      const ahead = (door.x - p.x) * Math.sin(p.yaw) + (door.z - p.z) * Math.cos(p.yaw)
      if (ahead < d * 0.084) continue
    }
    const facing = Math.cos(p.yaw - door.yaw)
    const cost = d - 0.27 * facing
    if (cost >= score) continue
    if (door.room !== a.room.id && d > 0.939) continue
    if (d > 0.92 && !a.nav.canWalk(p, door, 0.061)) continue
    score = cost
    nearest = door
  }
  return nearest
}

export function stopInside(a) {
  if (a.ride) a.ride.onward = null
  a.trail = []
  a.free = false
  a.goal = null
  a.orientation = null
}
export function goInside(a, target, name) {
  stopInside(a)
  if (!target) return false
  const line = a.nav.route(a.p, target)
  if (!line.length) return false
  a.trail = line.slice(1)
  a.goal = { target, name }
  return true
}
export function canWalkTo(a, floor) {
  if (!a) return false
  if (a.floor === floor) return true
  const sign = Math.sign(floor.base - a.floor.base)
  return a.building.floors.includes(floor) && a.model.stairs.some((s) => s.sign === sign)
}
// Plan just the current leg. The turn on the landing activates the
// next level, so we never need to retain a campus of furnished meshes.
function nextLeg(a, id, name, continuation) {
  const dest = a.building.rooms.get(id)
  if (!dest) return false
  if (dest.floor === a.floor) {
    const target = continuation ? continuation.point(a) : a.nav.targets.get(id)
    const line = target && a.nav.route(a.p, target)
    if (!line?.length) return false
    a.trail = line.slice(1)
    // Keep the final flight's upward or downward look only on the
    // steps. Ease back toward walking height once the last turn ends.
    a.goal = { target, name, continuation, levelOut: Boolean(a.goal?.flight) }
    return true
  }
  const sign = Math.sign(dest.floor.base - a.floor.base)
  const { through } = a.nav
  if (through?.flight.sign === sign) {
    a.trail = through.path(a.p, true)
    a.goal = { id, name, flight: through.flight, continuation }
    return true
  }
  const nav = through?.original || a.nav
  const cost = (q) => dist(a.p, q) + dist(q.leave, dest.room)
  const flights = a.model.stairs.filter((s) => s.sign === sign).sort((p, q) => cost(p) - cost(q))
  for (const flight of flights) {
    const { foot, turn, far, leave, x, z } = flight
    let start = a.nav.route(a.p, flight)
    if (!start.length || !nav.canWalk(start.at(-1), { x, z })) continue
    if (!nav.canWalk({ x, z }, foot) || !nav.canWalk(foot, turn)) continue
    // If already ascending on the requested flight, keep going.
    const nearTurn = !through && dist(a.p, turn) < dist(foot, turn) && a.nav.canWalk(a.p, turn)
    if (nearTurn) start = [a.p]
    else start.push({ x, z }, foot)
    a.trail = [...start.slice(1), turn, far, ...(flight.via || []), leave]
    a.goal = { id, name, flight, continuation }
    return true
  }
  return false
}
export function walkToRoom(a, id, name, continuation) {
  stopInside(a)
  return nextLeg(a, id, name, continuation)
}

export function stepInside(a, dt, held, stick, sprinting, prefs, note, notice) {
  const { p, nav } = a
  const x = p.x,
    z = p.z,
    base = a.floor.base
  const tx = held('ArrowLeft') - held('ArrowRight'),
    ty = held('ArrowDown') - held('ArrowUp')
  const forward = held('KeyW') - held('KeyS') + stick.y,
    right = held('KeyD') - held('KeyA') + stick.x
  const input = Math.hypot(forward, right)
  const fast = sprinting || held('ShiftLeft') || held('ShiftRight')
  const steer = !prefs.reduced && !a.free && !tx && !ty
  if (input > 0.05) stopInside(a)
  if (tx || ty) {
    a.orientation = null
    a.free = true
  }
  p.yaw += dt * 2.25 * tx
  p.pitch = clamp(p.pitch + dt * 1.25 * ty, a.eyeMode ? -1.27 : -0.4, 1.23)
  const pace = fast ? 4.67 : prefs.walk ? 1.45 : 2.57
  const speed = pace * (a.goal ? 1 : Math.min(input, 1))
  p.speed += (speed - p.speed) * (1 - Math.exp(-dt * 17))
  if (a.goal) {
    const { target, name, flight, id, continuation } = a.goal
    if (steer && (flight || a.goal.levelOut)) {
      const entering = flight && a.trail.length <= (flight.via ? 5 : 3)
      const pitch = entering ? (flight.sign > 0 ? -0.135 : 0.451) : 0.152
      p.pitch += (pitch - p.pitch) * (1 - Math.exp(-dt * 3.9))
    }
    if (!follow(p, a.trail, p.speed * dt, dt, steer, nav.move, 1.33)) {
      stopInside(a)
      notice('Walkway blocked. Choose a new point.')
    } else if (!a.trail.length && flight) {
      if (!nextLeg(a, id, name, continuation)) {
        stopInside(a)
        notice('Choose the room on the floor guide to continue.')
      }
    } else if (!a.trail.length) {
      stopInside(a)
      if (continuation) {
        a.room = getRoom(a)
        continuation.finish()
        return
      }
      if (name) notice('Arrived · ' + name, true)
      if (steer && target.yaw !== undefined) a.orientation = target
    }
  } else if (input > 0.05) {
    const angle = (prefs.flat ? Math.PI : p.yaw) - Math.atan2(right, forward)
    p.face = turn(p.face, angle, 19, dt)
    if (prefs.flat) p.yaw = p.face
    nav.move(p, Math.sin(angle) * p.speed * dt, Math.cos(angle) * p.speed * dt)
  } else if (a.orientation) {
    p.yaw = turn(p.yaw, a.orientation.yaw, 5, dt)
    p.face = turn(p.face, a.orientation.yaw, 7, dt)
    p.pitch += (a.orientation.pitch - p.pitch) * (1 - Math.exp(-dt * 5))
  }
  for (const flight of a.model.stairs) {
    if (nav.through) {
      if (flight !== nav.through.flight) continue
      const exit = nav.through.exited(p)
      if (!exit) break
      if (exit < 0) {
        a.nav = nav.through.original
        break
      }
    } else {
      if (flight.terminal?.entered(p)) {
        a.nav = onTopRun(a, flight)
        break
      }
      if (!flight.crossed(p, { x, z })) continue
      if (flight.middleRun) {
        a.nav = onMiddleRun(a, flight)
        break
      }
    }
    const target = a.building.rooms.get(flight.to)
    const upper = buildLevel(target.floor, a.model.setup)
    if (!upper.nav.open(p.x, p.z)) {
      p.x = x
      p.z = z
      stopInside(a)
      break
    }
    Object.assign(a, upper, target)
    notice('Floor ' + target.floor.label + ' · ' + target.room.name, true)
    break
  }
  a.room = getRoom(a)
  if (p.jump || p.vy) {
    const high = a.nav.upright(p.x, p.z)
    const y = base - a.floor.base + nav.upright(x, z) + p.jump + dt * (p.vy - 8 * dt)
    p.vy -= 16 * dt
    const top = a.nav.ceiling(p.x, p.z) - headroom
    if (y >= top) p.vy = Math.min(0, p.vy)
    p.jump = Math.max(0, Math.min(y, top) - high)
    if (!p.jump) p.vy = 0
  }
  if (advanceStride(p.gait, dt, Math.hypot(p.x - x, p.z - z), p.jump > 0.001)) note(119, 0.093, 0.019, 54)
}
