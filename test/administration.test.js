import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingById } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'
import { officeCourtBays, officeCourtRows, courtInset } from '../src/office-entry.js'

const office = buildingById('administration')
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} relative to ${b}`)

test('The courtyard sash and sill heights line up on both sides of the facade', () => {
  for (const level of [2, 3]) {
    const floor = office.floors[level - 1]
    const m = populate(floor)
    const row = officeCourtRows[level - 2]
    const datum = level === 2 ? 205.72 : 209.997
    const bays = m.windows.filter((p) => p.z === -4.92 && p.x < 5).sort((a, b) => a.x - b.x)
    assert.equal(bays.length, officeCourtBays.length + (level === 2 ? 1 : 0))
    for (const [i, room] of [
      'turn' + level,
      'break' + level,
      'n' + level + '0',
      'n' + level + '1',
    ].entries()) {
      const w = bays[i],
        spec = officeCourtBays[i]
      assert.equal(w.room, room)
      close(w.x, spec.u)
      close(w.w, spec.width)
      close(w.base + datum, row[0])
      close(w.head + datum, row[2])
    }
    if (level === 2) {
      const w = bays.at(-1)
      assert.equal(w.room, 'n22')
      close(w.x, courtInset.u)
      close(w.w, courtInset.width)
      close(w.head + datum, courtInset.head)
    } else assert.ok(!m.windows.some((w) => w.room === 'n32'))
  }
})

test('Pine Street records room opens from the west and upper floor adds a workstation', () => {
  const m = populate(office.floors[0])
  const d = m.openings.find((p) => p.to === 'store3')
  const r = office.rooms.get(d.to).room
  assert.equal(d.from, 'avenue1')
  close(d.x, r.x0)
  close(d.a, -Math.PI / 2)
  close(r.z1, office.rooms.get(d.from).room.z1)
  assert.ok(d.z + d.w / 2 < r.z1)
  for (const level of [2, 3]) {
    const floor = populate(office.floors[level - 1])
    const stations = floor.seats.filter((s) => s.room === 'avenue' + level && s.style === 'office')
    assert.equal(stations.length, level)
    const doors = floor.openings.filter((p) => p.from === 'avenue' + level && p.to.startsWith('s' + level))
    assert.equal(doors.length, 5)
    const panels = floor.pieces.filter((p) => p.room === 'avenue' + level && p.mat === 'fabric #728584')
    assert.equal(panels.length, stations.length)
    for (const p of panels) {
      for (const d of doors) assert.ok(Math.abs(p.x - d.x) > (p.w + d.w) / 2 + 0.05, d.to)
    }
  }
})
