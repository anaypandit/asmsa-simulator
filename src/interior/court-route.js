import { dist } from '../campus.js'
import { world } from '../layout.js'
import { entrances, threshold } from './portals.js'
import { previewCache, previewLegs } from './preview.js'

// The lower lawn and residence court share a building. They are separated
// by more than a storey and cannot be joined by a straight outdoor line.
// Restrict the shortcut to the tower and the two public-facing café doors.
const lobby = entrances.find((e) => e.building.id === 'student-center' && e.door.from === 'tower')
const cafe = entrances.filter((e) => e.building === lobby.building && e.door.from === 'cafe')
const court = (p) => p.x >= -93 && p.x < -22 && Math.abs(p.z) < 13.63
const lawn = (p) => p.x > -7 && p.z > -60 && p.z < 78 && p.seligLevel == null
export function acrossCenter(a, b) {
  return (court(a) && lawn(b)) || (lawn(a) && court(b))
}

const outside = (entry) => ({ kind: 'outside', entry, apron: threshold(entry) })
const leave = (entry) => ({ kind: 'exit', entry, apron: threshold(entry), room: entry.door.from })
const distance = (line) => line.slice(1).reduce((sum, p, i) => sum + dist(line[i], p), 0)

// Compare complete paths. In particular, a closer door can leave the
// walker on the wrong side of a planting bed or café seating bay.
export function* crossingRoute(player, goal, openAir, prefs, cache = previewCache()) {
  if (!openAir.length || !acrossCenter(player, goal)) return
  const length = distance(openAir)
  let best
  for (const door of cafe) {
    const [enter, exit] = court(player) ? [door, lobby] : [lobby, door]
    const legs = [outside(enter), leave(exit), { kind: 'outside', apron: goal }]
    if (!legs[0].apron || !legs[1].apron) continue
    const route = yield* previewLegs(null, player, legs, prefs, cache)
    if (!route || route.distance + 5 > length || route.distance >= (best?.distance ?? Infinity)) continue
    best = route
  }
  if (!best) return
  const lift = best.steps.some((s) => s.kind === 'elevator')
  const line = []
  for (const step of best.steps) {
    for (const p of step.line) {
      if (step.building) {
        const [x, z] = world(step.building.axis, p.x, p.z)
        line.push({ x, z, indoor: true })
      } else line.push(p)
    }
  }
  return { line, lift, legs: best.legs, outdoors: length, distance: best.distance }
}
