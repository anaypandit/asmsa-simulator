import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingById } from '../src/interior/catalog.js'
import { datum } from '../src/elevation.js'
import { surface, blocked } from '../src/campus.js'
import { cabAxis, world } from '../src/layout.js'
import { landingDoor, stairLandings } from '../src/office-stair.js'
import { entrances, nearby, threshold } from '../src/interior/portals.js'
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

test('The glazed landing door meets the top deck and never invites a walker underneath', () => {
  const entry = entrances.find((e) => e.building === office && e.door.id === 'landing')
  assert.equal(entry.door.from, 'office-end3')
  assert.equal(entry.floor.label, '3')
  close(entry.door.x, landingDoor.u)
  close(entry.door.z, landingDoor.v)
  close(entry.door.w, landingDoor.width)
  close(entry.floor.base + entry.door.clear, landingDoor.head)
  close(landingDoor.sill, stairLandings.at(-1)[2])
  const at = threshold(entry)
  assert.equal(nearby(at).entry, entry)
  close(surface(at.x, at.z) + datum, landingDoor.sill)
  assert.ok(Math.abs(entry.floor.base - landingDoor.sill) < 0.025)
  for (const [u, v] of [
    [13.24, 0],
    [16, 2.79],
    [16.22, 2.85],
  ]) {
    const [x, z] = world(cabAxis, u, v)
    assert.ok(!blocked(x, z))
    assert.ok(Math.hypot(x - entry.x, z - entry.z) < 4.24)
    assert.notEqual(nearby({ x, z })?.entry, entry)
  }
})

test('The stair return has two pale transoms and a blue screened bay below the landing', () => {
  for (const [i, room, split] of [
    [1, 'office-end2', 207.838],
    [2, 'director', 211.428],
  ]) {
    const floor = office.floors[i],
      m = populate(floor)
    const side = m.pieces.filter(
      (p) => p.room === room && Math.abs(p.x - 12.46) < 0.001 && p.mat.startsWith('view '),
    )
    const top = side.find((p) => p.z < 0 && p.mat.endsWith(' diffuse'))
    const bottom = side.find((p) => p.z < 0 && !p.mat.endsWith(' diffuse'))
    close(top.y - top.h / 2 + floor.base, split)
    close(bottom.y + bottom.h / 2 + floor.base, split)
    const light = m.windows.find((w) => w.room === room && w.x > 12.4 && w.z < 0)
    assert.ok(light.transmittance > 0 && light.transmittance < 1)
    if (i === 1) {
      const blue = side.find((p) => p.z > 0)
      assert.ok(blue.mat.endsWith(' diffuse'))
      close(blue.z, 2.908)
      close(blue.y - blue.h / 2, 0.064)
      const bay = m.windows.find((w) => w.room === room && w.x > 12.4 && w.z > 0)
      assert.ok(bay.transmittance < light.transmittance)
    }
  }
})
