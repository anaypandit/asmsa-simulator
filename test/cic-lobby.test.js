import test from 'node:test'
import assert from 'node:assert/strict'
import { blocked, dist, surface } from '../src/campus.js'
import { cicAxis, world } from '../src/layout.js'
import { clear, navigatorTo } from '../src/route.js'
import { follow } from '../src/walk.js'
import { datum } from '../src/elevation.js'
import { rearSteps } from '../src/cic-back.js'
import { diagonalAxis, plazaDiagonal } from '../src/cic-diagonal.js'
import { workshopLights } from '../src/cic-glazing.js'
import {
  cicDoorLine,
  crossFlight,
  highWalk,
  lobbyDoor,
  lowWalk,
  officeHead,
  officeLights,
  officeSill,
  rearFace,
  turnCenter,
  turnEdge,
  turnHeight,
} from '../src/cic-lobby.js'
import { buildLevel } from '../src/interior/level.js'
import { entrances, crossingPoint, threshold } from '../src/interior/portals.js'

const entries = entrances.filter((e) => e.building.id === 'cic')
const entry = (id) => entries.find((e) => e.door.id === id)
const point = (u, v) => {
  const [x, z] = world(cicAxis, u, v)
  return { x, z }
}
const close = (a, b) => assert.ok(Math.abs(a - b) < 0.001, a + ' vs ' + b)
const height = ({ x, z }) => surface(x, z) + datum

function walk(a, b, limit) {
  for (const [from, to] of [
    [a, b],
    [b, a],
  ]) {
    const p = { ...from, yaw: 0, face: 0 }
    const path = navigatorTo(to)(p)
    let length = 0
    assert.ok(path.length >= 2)
    for (let i = 1; i < path.length; i++) {
      assert.ok(clear(path[i - 1], path[i]))
      length += dist(path[i - 1], path[i])
    }
    assert.ok(length < limit)
    for (let n = 0; n < 240 && path.length; n++) assert.ok(follow(p, path, 0.14, 0.022))
    assert.ok(dist(p, to) < 0.05)
  }
}

test('The upper CIC entrance crosses its level turn before the flight above the plaza', () => {
  assert.deepEqual(entries.map((e) => e.door.id).sort(), ['plaza', 'rear', 'terrace'])
  const e = entry('terrace')
  const { model, nav } = buildLevel(e.floor)
  close(e.floor.base, highWalk)
  walk(point(-13.71, -18.5), threshold(e), 10.72)
  const low = height(point(-14.51, -12.11))
  for (let i = 0; i < 6; i++) {
    const v = -12.03 + ((i + 0.5) * (turnEdge + 12.03)) / 6
    const p = point(-14.51, v)
    assert.ok(!blocked(p.x, p.z))
    close(height(p), low + ((turnHeight - low) * (i + 1)) / 6)
  }
  for (const side of [-0.19, 0, 0.19]) {
    const a = crossingPoint(e, side),
      b = crossingPoint(e, side, nav)
    close(height(a), turnHeight)
    close(nav.upright(b.x, b.z) + e.floor.base, height(a))
    assert.ok(nav.route(b, nav.targets.get('oaklawn')).length)
  }
  for (const { a, b, y } of crossFlight) {
    const u = (a + b) / 2
    assert.ok(nav.open(u, turnCenter))
    close(nav.upright(u, turnCenter) + e.floor.base, y)
  }
  const doors = model.openings.filter((d) => d.from === 'terrace-landing' && d.to === 'west-lobby')
  assert.equal(doors.length, 2)
  close((doors[0].x + doors[1].x) / 2, lobbyDoor)
  for (const d of doors) {
    close(d.z, cicDoorLine)
    const p = point(d.x, turnCenter)
    assert.ok(!blocked(p.x, p.z))
    assert.ok(Math.abs(height(p) - lowWalk) < 0.052)
    close(nav.upright(d.x, turnCenter) + e.floor.base, highWalk)
  }
})

test('The CIC rear landing is reached from Whittington under the metal screen', () => {
  const e = entry('rear')
  close(e.door.z, rearFace)
  close(e.floor.base, lowWalk)
  close(height(threshold(e)), lowWalk)
  walk(point(21.689, 18.706), threshold(e), 10.51)
  for (const { a, b, y } of rearSteps) {
    const p = point((a + b) / 2, 18.699)
    assert.ok(!blocked(p.x, p.z))
    close(height(p), y)
  }
  for (const u of [11.88, 14.314, 17.12, 19.84]) assert.ok(blocked(...world(cicAxis, u, 20.06)))
})

test('Five short steps descend beside the planter on the diagonal path to the round plaza', () => {
  const where = (u, v) => {
    const [x, z] = world(diagonalAxis, u, v)
    return { x, z }
  }
  assert.equal(plazaDiagonal.length, 6)
  for (const [i, { a, b, y }] of plazaDiagonal.entries()) {
    if (i) close(plazaDiagonal[i - 1].y - y, 0.16)
    for (const side of [-0.37, 0, 0.29]) {
      const p = where((a + b) / 2, side)
      assert.ok(!blocked(p.x, p.z))
      close(height(p), y)
    }
  }
  walk(where(-2.05, -0.05), where(1.74, -0.05), 4.3)
})

test('The CIC lower office strip and rear lights match the interior wall openings', () => {
  const e = entry('plaza')
  close(e.door.z, cicDoorLine)
  close(e.door.x, lobbyDoor)
  const { model } = buildLevel(e.floor)
  const check = (a, b, sill, head, front) => {
    const pane = model.windows.find(
      (w) => Math.abs(w.x - (a + b) / 2) < 0.001 && (front ? w.z < 0 : w.z > 17.5),
    )
    assert.ok(pane, 'missing light at ' + a)
    close(pane.w, b - a)
    close(pane.base + e.floor.base, sill)
    close(pane.head + e.floor.base, head)
  }
  for (const [a, b] of officeLights) check(a, b, officeSill, officeHead, true)
  for (const { a, b, sill, head } of workshopLights) check(a + 0.0465, b - 0.0465, sill, head, false)
  assert.ok(model.windows.some((w) => w.room === 'technology' && w.z === cicDoorLine && w.w > 3.75))
})
