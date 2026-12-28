import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingById } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { insideWell, shaftX, turnX } from '../src/interior/library-well.js'

const student = buildingById('student-center')
const roomLevel = (id) => {
  const { floor, room } = student.rooms.get(id)
  return { room, ...buildLevel(floor) }
}

test('The curved gallery edge never permits walking on the empty side of the stair', () => {
  for (const id of ['reading', 'gallery']) {
    const { room, nav, model } = roomLevel(id)
    let probes = 0
    for (let x = turnX; x < shaftX; x += 0.047)
      for (let z = -3.3; z < 3.3; z += 0.049) {
        if (Math.abs(z) <= 1.55 || !insideWell(x, z)) continue
        assert.ok(!nav.open(room.x + x, z, 0.014))
        probes++
      }
    assert.ok(probes > 4200)
    for (const step of model.stairs.filter((s) => s.room === id)) {
      assert.ok(nav.open(step.x, step.z))
      assert.ok(nav.canWalk(step, step.foot))
      assert.ok(nav.canWalk(step.foot, step.turn))
    }
  }
})

test('The bay borrows daylight from the café and leaves headroom at every desk', () => {
  const { model, nav } = roomLevel('reading')
  const window = model.windows.find((w) => w.room === 'reading' && w.borrowed)
  assert.ok(window.w > 8 && window.head > 2.5)
  for (let z = -4.25; z <= 4.25; z += 0.17) {
    const height = nav.ceiling(-22.86, z)
    assert.ok(height >= window.head && height < 2.6)
  }
  const chairs = model.seats.filter((p) => p.room === 'reading' && p.style === 'chair')
  assert.equal(chairs.length, 3)
  for (const chair of chairs) {
    const standing = [-1, 1].map((i) => ({ x: chair.x + 0.094, z: chair.z + i * 0.471 }))
    assert.ok(standing.some((p) => nav.open(p.x, p.z) && nav.route(nav.targets.get('reading'), p).length))
  }
  const { model: upper } = roomLevel('gallery')
  const clerestory = upper.windows.find((p) => p.room === 'gallery')
  assert.ok(clerestory && !clerestory.borrowed && clerestory.base + upper.floor.base > 220.523)
})

test('Both open books have a supporting stack and a walkable approach from the central aisle', () => {
  const { nav, model } = roomLevel('reading')
  const books = model.panels.filter((p) => p.key === 'curves' || p.key === 'fronds')
  const stacks = model.pieces.filter((p) => p.room === 'reading' && p.h === 0.044 && p.d === 0.616)
  assert.equal(books.length, 2)
  assert.equal(stacks.length, 10)
  for (const page of books) {
    const top = stacks.find(
      (p) => Math.abs(p.x - page.x) < (p.w - page.w) / 2 && Math.abs(p.z - page.z) < (p.d - page.h) / 2,
    )
    assert.ok(top)
    assert.ok(Math.abs(top.y + top.h / 2 + 0.022 - page.y) < 0.001)
  }
  const readers = model.seats.filter((s) => s.room === 'reading' && s.y === 0)
  assert.equal(readers.length, 3)
  const entrance = { x: -19.297, z: 5.166 }
  for (const s of readers) {
    assert.ok(nav.open(s.x, s.z))
    assert.ok(nav.route(entrance, s)?.length)
    if (s.style === 'stack')
      assert.ok(books.some((p) => p.x === s.x && Math.abs(p.z - s.z - 0.598) < 0.001))
  }
  assert.ok(nav.canWalk(entrance, { x: entrance.x, z: -3.89 }))
})
