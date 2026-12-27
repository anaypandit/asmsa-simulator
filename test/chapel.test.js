import test from 'node:test'
import assert from 'node:assert/strict'
import { auditorium } from '../src/interior/court.js'
import { buildLevel } from '../src/interior/level.js'
import { stepInside, visit, walkToRoom } from '../src/interior/visit.js'

test('Both wings open onto the stage and share a walkable crossover behind it', () => {
  const { floor } = auditorium.rooms.get('nave')
  const { nav, model } = buildLevel(floor)
  for (const [room, sign] of [
    ['green-room', -1],
    ['dressing', 1],
  ]) {
    const door = model.openings.find((d) => d.from === 'stage' && d.to === room)
    assert.ok(door)
    const side = { x: door.x + 0.57 * sign, z: door.z }
    const platform = { x: door.x - 0.57 * sign, z: door.z }
    assert.ok(nav.canWalk(side, platform) && nav.canWalk(platform, side))
    assert.equal(nav.upright(side.x, side.z), 0)
    assert.equal(nav.upright(platform.x, platform.z), 0.16)
    assert.ok(nav.route(side, nav.targets.get('lobby')).length)
    assert.ok(!nav.canWalk({ x: side.x, z: 10.82 }, { x: side.x, z: 11.92 }))
  }
  assert.ok(nav.route(nav.targets.get('green-room'), nav.targets.get('dressing')).every((p) => p.z > 15))
})

test('Every auditorium destination connects to the gallery without leaving the building', () => {
  const [lower, upper] = auditorium.floors
  for (const room of lower.rooms) {
    const a = visit(auditorium, room.id)
    for (const id of ['balcony', room.id]) {
      const to = auditorium.rooms.get(id)
      assert.ok(walkToRoom(a, id, to.room.name), room.id)
      const levels = new Set([a.floor])
      for (let i = 0; a.goal && i < 1200; i++) {
        stepInside(
          a,
          0.041,
          () => 0,
          { x: 0, y: 0 },
          true,
          { flat: true, reduced: true },
          () => {},
          () => {},
        )
        levels.add(a.floor)
        assert.ok(a.nav.open(a.p.x, a.p.z), id)
      }
      assert.equal(levels.size, 2)
      assert.ok(levels.has(upper))
      assert.equal(a.room.id, id)
      assert.ok(!a.goal)
      assert.ok(Math.abs(a.nav.upright(a.p.x, a.p.z)) < 0.17)
    }
  }
})
