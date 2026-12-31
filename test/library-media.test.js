import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingById } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { cameraRay } from '../src/camera.js'

const { floor } = buildingById('student-center').rooms.get('s2rear')
const { model, nav } = buildLevel(floor)

test('The audiovisual cases sit on two shelf levels and their labels wrap around the bases', () => {
  const faces = model.panels.filter((p) => p.key.startsWith('sugg-dvd-'))
  const tape = model.panels.filter((p) => p.key.startsWith('sugg-tape-'))
  assert.equal(new Set(faces.map((p) => p.y)).size, 2)
  assert.equal(new Set(tape.map((p) => p.key)).size, 3)
  assert.equal(tape.length, faces.length)
  const shelves = model.pieces.filter((p) => p.room === 's2rear' && p.h < 0.04 && p.d > 0.25)
  for (const p of faces) {
    const base = p.y - p.h / 2
    const shelf = shelves.find(
      (s) =>
        Math.abs(s.y + s.h / 2 - base) < 0.0001 &&
        Math.abs(s.x - p.x) + p.w / 2 < s.w / 2 &&
        p.z > s.z - s.d / 2 &&
        p.z + 0.135 < s.z + s.d / 2,
    )
    assert.ok(shelf, 'The full depth of the case needs support')
    const band = tape.find((q) => q.x === p.x && q.y > base && q.y < p.y)
    assert.ok(band && band.h >= 0.025 && band.h <= 0.035)
    assert.ok(band.y - band.h / 2 > base && band.z < p.z && p.z - band.z < 0.001)
    assert.ok(band.w >= p.w)
  }
})

test('The media shelf is reachable between the study tables with a clear rear camera', () => {
  const at = { x: -20.512, z: 13.787 }
  assert.ok(nav.open(at.x, at.z, 0.244))
  for (const room of ['reading', 's2rear', 's2support']) {
    const start = nav.targets.get(room)
    assert.ok(nav.route(start, at)?.length && nav.route(at, start)?.length, room)
  }
  assert.ok(nav.canWalk({ x: at.x, z: 12.4 }, at))
  assert.ok(nav.cameraLength({ ...at, y: 1.35 }, cameraRay(0, 0.12), 3.1) > 1.9)
})

test('Display copies stand on at least three central stacks', () => {
  const jackets = model.panels.filter((p) => p.room === 'reading' && p.key.startsWith('jacket'))
  const stacks = model.pieces.filter((p) => p.room === 'reading' && p.h === 0.044 && p.d === 0.616)
  const onDisplay = stacks.filter((s) =>
    jackets.some(
      (p) =>
        p.y > s.y + s.h / 2 &&
        Math.abs(s.x - p.x) + p.w / 2 < s.w / 2 &&
        Math.abs(s.z - p.z) + 0.09 < s.d / 2,
    ),
  )
  assert.ok(onDisplay.length >= 3)
})
