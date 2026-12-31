import test from 'node:test'
import assert from 'node:assert/strict'
import { readLink, interiorLink } from '../src/links.js'
import { buildingById } from '../src/interior/catalog.js'
import { rectangle } from '../src/interior/model.js'
import { findRooms } from '../src/interior/search.js'

import { checkOutlines } from '../tools/check-outlines.js'

const academic = buildingById('academic-building')

for (const floor of academic.floors.filter((f) => Number(f.label) >= 2)) {
  test('Academic ' + floor.label + ' fills the offset wings with no gaps or doubled floor slabs', () => {
    // Independent trace of the wall axes behind the A001 corner piers.
    const exterior = [
      [
        [-22.59, -6.152],
        [-22.389, -6.152],
        [-22.389, -6.457],
        [-21.718, -7.131],
        [-21.37, -7.131],
        [-21.37, -7.25],
        [1.15, -7.25],
        [1.15, 12.55],
        [-21.368, 12.55],
        [-21.368, 12.349],
        [-21.718, 12.349],
        [-22.389, 11.674],
        [-22.389, 11.328],
        [-22.59, 11.328],
      ],
      [
        [1.15, -10.657],
        [1.828, -10.657],
        [1.828, -11.461],
        [2.373, -12.017],
        [2.51, -12.017],
        [2.51, -12.22],
        [23.658, -12.22],
        [23.658, -12.019],
        [24.008, -12.019],
        [24.679, -11.344],
        [24.679, -10.998],
        [24.88, -10.998],
        [24.88, 6.562],
        [24.16, 6.562],
        [23.778, 6.945],
        [23.778, 7.67],
        [1.15, 7.67],
      ],
    ]
    if (floor.label === '2') exterior.push(rectangle(-7.11, 12.55, 1.59, 23.79))
    const shaft = rectangle(-3.914, -3.7, -1.555, 1.628)
    checkOutlines(floor, exterior)
    checkOutlines({ rooms: floor.rooms.filter((r) => r.elevator) }, [shaft])
  })
}

test('Academic classroom searches work with the two printed prefixes and identify older labels', () => {
  const codes = new Set()
  const groups = {}
  for (const { room: r, floor: f } of academic.rooms.values()) {
    if (!r.classCode) continue
    assert.ok(!codes.has(r.classCode), r.classCode)
    codes.add(r.classCode)
    groups[r.classSource] = (groups[r.classSource] || 0) + 1
    assert.equal(r.classCode[1], f.label)
    const prefixes = ['AB ', 'AB', 'Room ', '']
    if (f.label === '2' || f.label === '4') prefixes.push('AA', 'aa ')
    for (const prefix of prefixes) {
      const results = findRooms(prefix + r.classCode)
      assert.equal(results[0]?.r.id, r.id, prefix + r.classCode)
      assert.equal(results[0].total, 1)
    }
  }
  assert.deepEqual(groups, { 'Fall 2026': 23, '2024 diagram': 11 })
  assert.equal(findRooms('Sophie Germain')[0].r.id, 'a5-math-7')
  assert.equal(findRooms('composition lab A')[0].r.id, 'a3-art')
  assert.equal(findRooms('AA2401 circuits')[0].r.id, 'a4-circuits')
})

test('Former Academic room links lead to existing destinations with canonical share URLs', () => {
  for (const [before, after] of academic.previousRooms) {
    assert.ok(!academic.rooms.has(before), before)
    const saved = readLink('#inside/academic-building/' + before)
    assert.equal(saved.room, after)
    const next = new URL(interiorLink(saved.building, academic.rooms.get(after).room))
    assert.equal(next.hash, '#inside/academic-building/' + after)
    assert.equal(readLink(next.hash).room, after)
  }
})
