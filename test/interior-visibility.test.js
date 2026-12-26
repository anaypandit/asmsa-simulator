import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingById } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'
import { hiddenSection, hiddenShell, showBuilding, studentSection } from '../src/interior/visibility.js'
import { footprints } from '../src/interior/footprints.js'
import { wingPlan } from '../src/wing-bays.js'

const center = buildingById('student-center')
const shells = [center.id, 'north-wing', 'south-wing']

test('A visitor sees the opposite residence through glass from every court-facing floor', () => {
  for (const f of center.floors) {
    for (const room of f.rooms) {
      const wing = room.x < wingPlan.east && Math.abs(room.z) > 11.7
      const section = wing ? (room.z < 0 ? 2 : 3) : 1
      const shell = hiddenShell(center.id, room)
      assert.equal(shell, shells[section - 1], room.name)
      assert.equal(hiddenSection(shell), studentSection(room.x, room.z))
      for (const part of shells) assert.equal(showBuilding(part, shell), part !== shell)
      for (const part of ['cafe', 'student-tower']) assert.equal(showBuilding(part, shell), wing)
      assert.equal(showBuilding('administration', shell), true)
    }
  }
  for (const floor of center.floors.slice(-3)) {
    for (const s of [-1, 1]) {
      const lounge = floor.rooms.find((r) => r.id === (s < 0 ? 'n' : 's') + floor.label + 'lounge')
      assert.equal(hiddenSection(hiddenShell(center.id, lounge)), s < 0 ? 2 : 3)
    }
  }
  assert.equal(hiddenShell(center.id, { x: -41.4, z: 7.89 }), 'student-center')
})
test('The selected shed never suppresses the other workshop or the campus', () => {
  for (const id of ['shop-west', 'shop-east', 'auditorium', 'cic']) {
    const selected = hiddenShell(id, { x: -77, z: -15 })
    assert.equal(hiddenSection(selected), 0)
    assert.equal(showBuilding(id, selected), false)
    for (const shell of ['shop-west', 'shop-east', 'auditorium', 'cic', ...shells]) {
      assert.equal(showBuilding(shell, selected), shell !== id)
      assert.equal(showBuilding(shell, null), true)
    }
  }
})

test('Both café entrances keep their transoms clear and remain usable', () => {
  const m = populate(center.floors.find((f) => f.main === 'atrium'))
  const doors = m.openings.filter((d) => d.external && d.id?.startsWith('upper'))
  assert.equal(doors.length, 2)
  assert.ok(doors.every((d) => d.plaque === false && d.transom))
  const signs = m.panels.filter((p) => p.key.startsWith('EXIT|'))
  assert.equal(signs.length, 4)
  assert.ok(signs.every((p) => p.room !== 'cafe' && p.lit))
  assert.equal(m.actions.filter((a) => a.kind === 'exit' && a.room === 'cafe').length, 2)
})

test('Floor contact shadows align to rotated objects and ignore overhead shelves and exits', () => {
  const object = { a: Math.PI / 2, x: -3, z: 9, w: 2, d: 0.36, bottom: 0, kind: 'furniture' }
  const model = {
    floor: { x0: -6, z0: 6, w: 10, d: 8 },
    obstacles: [object, { ...object, x: 0, bottom: 1 }, { ...object, x: 2, kind: 'exit' }],
    shadows: [],
    pieces: [{ x: -4, z: 12, a: 0, h: 0.18, w: 0.07, d: 0.07, y: 0.09 }],
  }
  for (const compact of [false, true]) {
    const { footTex, footFrame } = footprints(model, compact)
    const map = footTex.value,
      frame = footFrame.value
    const { width, height, data } = map.image
    assert.ok(data instanceof Uint8Array)
    assert.equal(data.length, width * height)
    const sample = (x, z) =>
      data[
        Math.floor((x - frame.x) * frame.z * width) + Math.floor((z - frame.y) * frame.w * height) * width
      ]
    assert.ok(sample(-3, 9.83) < 190)
    assert.ok(sample(-4, 12) < 225)
    assert.equal(sample(-2.17, 9), 255)
    assert.equal(sample(0, 9), 255)
    assert.equal(sample(2, 9), 255)
    map.dispose()
  }
})
