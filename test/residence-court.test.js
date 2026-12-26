import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, Raycaster, Vector3 } from 'three'
import { halfWidth, halfDepth } from '../src/elevation.js'
import { world } from '../src/layout.js'
import { terrainBed, surface } from '../src/landings.js'
import { patch } from '../src/relief.js'
import { residenceArc, southAxis, southHalf, southTreads } from '../src/residence-court.js'
import { walkDistance } from '../src/walk-edges.js'
import { entrances, threshold, nearby } from '../src/interior/portals.js'
import { navigatorTo } from '../src/route.js'
import { follow } from '../src/walk.js'

test('The upper walk meets the driveway without filling the stone bed or the north pier recess', () => {
  assert.ok(walkDistance(-93, -8.96) < -0.45)
  assert.ok(walkDistance(-90, 0) > 1)
  assert.ok(walkDistance(-87.4, 0) < -0.65)
  assert.ok(walkDistance(-82, -21.2) > 0.27)
  assert.ok(walkDistance(-85.56, 24.61) > 0.7)
})

test('The two short drops beside the south wing clear the landscape at both mesh resolutions', () => {
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  const tile = (u, span) => Math.floor((u + span) / 32) * 32 - span
  for (const tolerance of [0.024, 0.06]) {
    const meshes = new Map()
    for (const [index, [a, b, y0, y1]] of southTreads.entries()) {
      if (index) {
        const rise = southTreads[index - 1][3] - y0
        assert.ok(rise > 0.115 && rise < 0.16)
      }
      for (const t of [0.003, 0.08, 0.37, 0.6, 0.89, 0.997])
        for (const v of [-0.995, -0.54, 0, 0.54, 0.995]) {
          const [x, z] = world(southAxis, a + t * (b - a), v * southHalf)
          const height = y0 + t * (y1 - y0)
          assert.ok(Math.abs(surface(x, z) - height) < 0.002)
          const row = tile(z, halfDepth)
          if (!meshes.has(row))
            meshes.set(row, new Mesh(patch(tile(x, halfWidth), row, terrainBed, tolerance)))
          ray.ray.origin.set(x, 35, z)
          assert.ok(ray.intersectObject(meshes.get(row))[0].point.y < height - 0.001)
        }
    }
  }
})

test('All four west thresholds can be approached and left along paved routes', () => {
  const drive = { x: -96.545, z: -5.173 }
  for (const id of ['n1west', 'n1steps', 's1west', 's1steps']) {
    const entry = entrances.find((e) => e.building.id === 'student-center' && e.door.id === id)
    const door = threshold(entry)
    assert.equal(nearby(door)?.entry, entry)
    const z = door.z < 0 ? -11 : 12.5
    const junction = { x: residenceArc(z), z }
    for (const [from, to] of [
      [door, junction],
      [junction, door],
      [door, drive],
      [drive, door],
    ]) {
      const walker = { ...from, face: 0 }
      const route = navigatorTo(to)(walker)
      for (let i = 0; route.length && i < 480; i++) {
        assert.ok(walkDistance(walker.x, walker.z) <= 0, id)
        assert.ok(follow(walker, route, 4 / 30, 1 / 30), id)
      }
      assert.ok(Math.hypot(walker.x - to.x, walker.z - to.z) < 0.1, id)
    }
  }
})
