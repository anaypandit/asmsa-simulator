import { dist } from '../campus.js'
import { navigatorTo } from '../route.js'
import { buildingById } from './catalog.js'
import { entrances, threshold, crossingPoint } from './portals.js'
import { canWalkTo, visit, walkToRoom } from './visit.js'

const outdoor = (b) => b?.group === 'campus' || b?.group === 'survey'
const hall = buildingById('selig-hall'),
  chapel = buildingById('auditorium')

// An archive or a design has no route from the present-day grounds.
// When already viewing one of these buildings, its internal walks work
// independently. The auditorium gallery is reached by the upper bridge.
export function offersWalk(a, b, floor) {
  if (b === a?.building) return canWalkTo(a, floor) || b === chapel
  return (!a || outdoor(a.building)) && outdoor(b)
}

function openings(b) {
  return entrances
    .filter((e) => e.building === b)
    .map((entry) => {
      const apron = threshold(entry)
      return apron && { entry, apron }
    })
    .filter(Boolean)
}
const interiorCost = (entry, pt, floor) =>
  dist(entry.door, pt) + 3.61 * Math.abs(floor.base - entry.floor.base)
function chooseDoors(start, player, building, destination) {
  const from = start
    ? openings(start.building).map((g) => ({ ...g, cost: interiorCost(g.entry, start.p, start.floor) }))
    : [{ apron: player, cost: 0 }]
  const to = openings(building).map((g) => ({
    ...g,
    cost: interiorCost(g.entry, destination.room, destination.floor),
  }))
  // Evaluate the actual ground distance around walls and banks. Start
  // the distance fields from the smaller set to avoid one per entrance.
  const flip = from.length < to.length
  let pair,
    score = Infinity
  for (const origin of flip ? from : to) {
    const field = navigatorTo(origin.apron)
    for (const end of flip ? to : from) {
      if (origin.cost + end.cost + dist(origin.apron, end.apron) >= score) continue
      const path = field(end.apron)
      if (!path.length) continue
      const length = path.slice(1).reduce((n, p, i) => n + dist(p, path[i]), 0)
      const cost = origin.cost + end.cost + length
      if (cost >= score) continue
      pair = flip ? [origin, end] : [end, origin]
      score = cost
    }
  }
  return pair
}
function chapelLink(up, leaving) {
  const [a, b] = up ? ['balcony', 'bridge'] : ['nave', 'passage']
  return leaving ? { kind: 'link', room: a, to: hall, id: b } : { kind: 'link', room: b, to: chapel, id: a }
}
// Each leg ends at a real door or at the selected room. Keep poses
// and room IDs only. Routes on higher floors are calculated on arrival.
export function trip(a, player, b, id) {
  const target = b.rooms.get(id)
  if (!target || !offersWalk(a, b, target.floor)) return []
  const last = { kind: 'room', room: id }
  if (a?.building === b && (b !== chapel || a.floor === target.floor)) return [last]
  const legs = []
  let start = a,
    building = b,
    destination = target,
    link = null
  if (a?.building === chapel && (a.floor.viewOf || b === hall || b === chapel)) {
    const step = chapelLink(!!a.floor.viewOf, true)
    legs.push(step)
    const point = hall.rooms.get(step.id)
    start = { building: hall, p: point.room, floor: point.floor }
  }
  if (b === chapel && (target.floor.viewOf || start?.building === hall)) {
    link = chapelLink(!!target.floor.viewOf, false)
    building = hall
    destination = hall.rooms.get(link.room)
  }
  if (start?.building !== building) {
    const pair = chooseDoors(start, player, building, destination)
    if (!pair) return []
    const [from, to] = pair
    if (from.entry) legs.push({ kind: 'exit', ...from, room: from.entry.door.from })
    legs.push({ kind: 'outside', ...to })
  }
  if (link) legs.push(link)
  legs.push(last)
  return legs
}

export function linkPosition(a, portal) {
  const gate = a.model.actions.find((s) => s.kind === 'link' && s.to === portal)
  if (!gate) return null
  const q = a.nav.closest(gate, 0.65)
  if (q) return { ...q, yaw: gate.yaw, pitch: 0.103 }
}
export function joinRooms(a, b, id) {
  const dest = visit(b, id, a)
  const point = linkPosition(dest, a.building.id + '/' + a.room.id)
  if (point) Object.assign(dest.p, point, { yaw: point.yaw + Math.PI, face: point.yaw + Math.PI })
  return dest
}
export function indoorLeg(a, step, name, finish) {
  if (step.kind === 'room') return walkToRoom(a, step.room, name)
  const point =
    step.kind === 'exit'
      ? (here) => crossingPoint(step.entry, 0, here.nav)
      : (here) => linkPosition(here, step.to.id + '/' + step.id)
  return walkToRoom(a, step.room, name, { point, finish })
}
