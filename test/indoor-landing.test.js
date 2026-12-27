import test from 'node:test'
import assert from 'node:assert/strict'
import { directory } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { stepInside, visit } from '../src/interior/visit.js'

// A complete traverse can look fine while one frame samples the wrong
// storey. Land on the dividing line, starting from either side. Use
// the flight's own direction for rotated and mirrored stairwells.
test('Walking across the exact center of a landing preserves world height', () => {
  const stride = 1 / 16,
    pace = 2.57
  for (const building of directory) {
    for (const floor of building.floors) {
      if (!floor.rooms.some((r) => r.stair)) continue
      const scene = { ...buildLevel(floor), floor }
      for (const s of scene.model.stairs) {
        const dx = s.far.x - s.turn.x,
          dz = s.far.z - s.turn.z
        const length = Math.hypot(dx, dz)
        const x = dx / length,
          z = dz / length
        const name = building.id + ' ' + s.room + ' to ' + s.to
        const a = visit(building, s.room, scene, null, {
          x: s.middle.x - stride * x,
          z: s.middle.z - stride * z,
          yaw: 0,
          pitch: 0.12,
        })
        const height = () => a.floor.base + a.nav.upright(a.p.x, a.p.z)
        const level = height()
        a.p.speed = pace
        for (const [index, direction] of [1, 1, -1, -1].entries()) {
          stepInside(
            a,
            stride / pace,
            () => 0,
            { x: x * direction, y: -z * direction },
            false,
            { flat: true, reduced: true },
            () => {},
            () => {},
          )
          assert.ok(Math.abs(height() - level) < 0.001, name + ' height changed by ' + (height() - level))
          assert.ok(a.nav.open(a.p.x, a.p.z), name)
          if (index % 2 === 0) assert.ok(Math.hypot(a.p.x - s.middle.x, a.p.z - s.middle.z) < 1e-6, name)
          if (index === 1) assert.ok(a.nav.through || a.floor === building.rooms.get(s.to).floor, name)
        }
        assert.equal(a.floor.id, floor.id, name)
        assert.ok(!a.nav.through, name)
      }
    }
  }
})
