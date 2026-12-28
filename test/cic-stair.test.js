import test from 'node:test'
import assert from 'node:assert/strict'
import { mountedLetters } from '../src/cic-lettering.js'
import { stairJambs, stairTransom } from '../src/cic-lobby.js'
import { groupedPanes } from '../src/interior/pane.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'

const shot = indoorViews.find((v) => v.code === 'landing')
const { model, nav } = photoPlace(shot)
const close = (a, b) => Math.abs(a - b) < 1e-6
const coincident = (a, b) => a.every((value, i) => close(value, b[i]))

test('Oaklawn guard panels meet the sloping flight and the side return at the landing', () => {
  const panels = model.polygons.filter((p) => p.mat.startsWith('perforated '))
  const landing = panels.filter((p) => p.room === shot.room && p.vertices.every(([x]) => close(x, -10.992)))
  assert.equal(landing.length, 2)
  // Both ends of the top and bottom rails turn a corner here. The
  // inclined section belongs to the lower level and the return to this one.
  for (const [j, room] of [
    [0, shot.room],
    [1, 'plaza'],
  ]) {
    for (const i of j === 0 ? [0, 3] : [1, 2]) {
      const pt = landing[j].vertices[i]
      assert.ok(
        panels.some(
          (p) => !landing.includes(p) && p.room === room && p.vertices.some((v) => coincident(v, pt)),
        ),
      )
    }
  }
  const grip = model.pieces.filter((p) => p.room === 'plaza' && p.mat.startsWith('satin ') && p.h > 4)
  assert.equal(grip.length, 4)
  const stair = model.stairs.find((s) => s.sign === -1)
  const steps = model.pieces.filter(
    (p) => p.room === 'plaza' && p.mat.startsWith('stoneCast ') && p.h === 0.042 && p.z < stair.base.z,
  )
  assert.equal(steps.length, stair.steps)
  for (const p of steps) {
    assert.ok(close(nav.upright(p.x, p.z), p.y + p.h / 2))
    const returns = grip.filter((q) => q.z < stair.base.z)
    assert.equal(returns.length, 2)
    assert.ok(returns.every((q) => Math.abs(q.z - p.z) + q.w / 2 < p.w / 2))
  }
})

test('The stair window faces the flight and clears the wall-side grip', () => {
  const pane = groupedPanes(model).find((p) => p.bay && p.room === 'terrace-landing')
  assert.ok(pane.c > 0.99)
  const frames = model.pieces.filter((p) => p.room === pane.room && p.mat === '#e2e1d9')
  for (const x of stairJambs.slice(1)) assert.ok(frames.some((p) => close(p.x, x) && p.h > 3))
  assert.ok(frames.some((p) => close(p.y, stairTransom) && p.w > 4))
  const tube = model.pieces.find(
    (p) => p.h > 4 && p.kind === 'cylinder' && p.mat.startsWith('satin ') && p.z < -8,
  )
  assert.ok(tube.z - tube.w / 2 > Math.max(...frames.map((p) => p.z + p.d / 2)))
  assert.ok(pane.z < tube.z && tube.z < shot.pose[2])
})

test('The two lines of mounted letters sit on the header above a clear passage to the lift', () => {
  const signs = model.panels.filter((p) => p.surface === 'letters')
  assert.deepEqual(
    signs.map((p) => p.key),
    ['OAKLAWN FOUNDATION', 'COMMUNITY CENTER'],
  )
  const header = model.obstacles.find((o) => o.kind === 'soffit' && o.w > 5 && o.room === shot.room)
  for (const p of signs) {
    const geo = mountedLetters(p.key)
    geo.computeBoundingBox()
    const { min, max } = geo.boundingBox
    assert.ok(geo.attributes.position.array.every(Number.isFinite))
    assert.ok(max.x - min.x > 0.96 && max.y - min.y > 0.96 && close(max.z - min.z, 1))
    assert.ok(Math.abs(p.z + p.d / 2 - (header.z - header.d / 2)) < 0.002)
    assert.ok(p.y - p.h / 2 > header.bottom && p.y + p.h / 2 < header.h)
    geo.dispose()
  }
  const door = model.openings.find((p) => p.from === shot.room && p.to === 'gallery-lift')
  for (const x of [door.x, signs[0].x]) {
    const a = { x, z: door.z - 1.4 },
      b = { x, z: door.z + 0.27 }
    assert.ok(nav.canWalk(a, b) && nav.canWalk(b, a))
    for (let z = a.z; z < b.z; z += 0.05) assert.ok(nav.ceiling(x, z) - nav.upright(x, z) > 2.06)
  }
})
