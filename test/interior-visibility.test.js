import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingById } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'
import { hiddenSection, hiddenShell, showBuilding, studentSection } from '../src/interior/visibility.js'
import { screened } from '../src/interior/sight.js'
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

test('Only continuous opaque partitions can suppress a reflection, at any yaw', () => {
  for (let a = 0; a < Math.PI * 2; a += 0.191) {
    const c = Math.cos(a),
      s = Math.sin(a)
    const point = (u, v) => ({ x: 5 + c * u + s * v, z: 3 - s * u + c * v })
    const eye = { ...point(0, 4), y: 1.62 }
    const panel = { ...point(0, 0), w: 3, h: 1.3, y: 1.32, a }
    const wall = (u0, v0, u1, v1, h = 3) => {
      const p = point(u1, v1)
      return { ...point(u0, v0), u: p.x, v: p.z, h }
    }
    const left = wall(-3, 3, 0, 2),
      right = wall(0, 2, 3, 1)
    assert.equal(screened([left, right], eye, panel), true)
    assert.equal(screened([left, wall(3, 1, 0.01, 2)], eye, panel), false)
    assert.equal(screened([wall(-3, 2, 3, 2, 1.93)], eye, panel), false)
    assert.equal(screened([wall(-3, 6, 3, 5), wall(-3, -0.01, 3, -1)], eye, panel), false)
    assert.equal(screened([wall(-4, -1, 4, 5)], eye, panel), true)
  }
})

test('Morris cannot see the distant elevator mirror through the intervening walls', () => {
  const m = populate(buildingById('cic').floors.find((f) => f.id === 'community'))
  const cab = m.mirrors.find((p) => p.room === 'elevator-2')
  assert.ok(cab)
  assert.ok(screened(m.partitions, { x: -6.237, y: 1.51, z: 12.547 }, cab))
  const eye = { x: cab.x + Math.sin(cab.a) * 0.53, z: cab.z + Math.cos(cab.a) * 0.53, y: 1.592 }
  assert.equal(screened(m.partitions, eye, cab), false)
})
