import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingById } from '../src/interior/catalog.js'
import { buildLevel } from '../src/interior/level.js'
import { roomAt } from '../src/interior/model.js'
import { findRooms } from '../src/interior/search.js'
import { readLink, interiorLink } from '../src/links.js'

const main = buildingById('hospital-steps')
const pine = buildingById('pine-wing')
const cedar = buildingById('cedar-wing')
const room = (building, id) => building.rooms.get(id).room

test('The former classroom wing and fourth-floor library occupy the spaces between their neighbors', () => {
  const lab = room(main, 'l1-computer')
  assert.equal(room(main, 'l1-cse-east').z1, lab.z0)
  assert.equal(room(main, 'l1-cse-west').z0, lab.z1)
  const f = main.floors[3]
  const library = room(main, 'l4-library')
  assert.equal(library.x0, room(main, 'l4-west').x1)
  assert.equal(library.x1, room(main, 'l4-rear').x0)
  assert.equal(roomAt(f, library.x, -10), library)
  assert.equal(roomAt(f, library.x, 4), library)
  for (const n of [4, 5]) assert.equal(room(main, 'l' + n + '-front-suite').name, 'Front lounge')
  for (const n of [2, 3, 6, 7]) assert.equal(room(main, 'l' + n + '-front-suite').suite, true)
  assert.equal(findRooms('computer science')[0].b.id, 'cic')
  assert.equal(findRooms('historical computer science')[0].b, main)
})

test('Pine lounge and paired entry positions follow the floor-specific diagrams', () => {
  const lounges = [4, 5, 6, 7].map((n) => room(pine, 'l' + n + '-lounge'))
  assert.ok(lounges[0].w > 10 && lounges.slice(1).every((r) => r.w < 4.2))
  assert.ok(lounges[1].x > lounges[2].x && lounges[2].x > lounges[3].x)
  for (const n of [4, 5, 6, 7]) {
    const id = 'l' + n + '-street-'
    const { floor } = pine.rooms.get(id + '0')
    for (let i = 0; i < 10; i++) {
      const r = room(pine, id + i)
      const entry = floor.links.find((edge) => edge.to === r.id)
      assert.ok(entry.at)
      assert.ok((entry.at[0] - r.x) * (i % 2 ? 1 : -1) > 0.68)
    }
  }
})

test('The Cedar garage returns around the mower room and the medical floor has both cross passages', () => {
  const f = cedar.floors[0]
  assert.equal(roomAt(f, 8, 6).id, 'l1-mower')
  assert.equal(roomAt(f, 6, 6).id, 'l1-garage')
  const ward = cedar.floors[3]
  assert.ok(room(cedar, 'l4-station').points.length > 8)
  for (const link of ['l4-middle', 'l4-link']) {
    for (const corridor of ['l4-branch', 'l4-main'])
      assert.ok(ward.links.some((l) => l.from === corridor && l.to === link && l.style === 'open'))
  }
})

test('Each historic doorway has a clear walking line in both directions', () => {
  for (const b of [main, pine, cedar])
    for (const floor of b.floors) {
      const { nav } = buildLevel(floor)
      for (const edge of floor.parts)
        for (const door of edge.doors) {
          if (door.external) continue
          const dx = 0.617 * Math.sin(edge.a),
            dz = 0.617 * Math.cos(edge.a)
          const from = { x: door.x - dx, z: door.z - dz },
            to = { x: door.x + dx, z: door.z + dz }
          assert.ok(nav.canWalk(from, to) && nav.canWalk(to, from), b.id + ' ' + door.from + ' ' + door.to)
        }
    }
})

test('Retired historic selections resolve directly to canonical rooms', () => {
  for (const building of [main, pine, cedar]) {
    for (const [old, id] of building.previousRooms) {
      assert.equal(building.rooms.has(old), false)
      assert.equal(building.rooms.has(id), true)
      assert.equal(readLink('#inside/' + building.id + '/' + old).room, id)
      const hash = new URL(interiorLink(building, room(building, id))).hash
      assert.equal(readLink(hash).room, id)
    }
  }
})
