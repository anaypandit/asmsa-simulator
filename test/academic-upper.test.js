import test from 'node:test'
import assert from 'node:assert/strict'
import { readLink, interiorLink } from '../src/links.js'
import { buildingById } from '../src/interior/catalog.js'
import { rectangle } from '../src/interior/model.js'
import { findRooms } from '../src/interior/search.js'

const academic = buildingById('academic-building')

// A cross-section just above and below each vertex tests both ends of
// every straight partition. Coincident returns must meet to rounding
// precision even at the slanted doors of the chemistry and language wings.
function intervals(outlines, z) {
  const spans = []
  for (const path of outlines) {
    const hits = []
    path.forEach(([x1, z1], i) => {
      const [x2, z2] = path[(i + 1) % path.length]
      if (z1 > z !== z2 > z) hits.push(x1 + ((x2 - x1) * (z - z1)) / (z2 - z1))
    })
    assert.equal(hits.length % 2, 0)
    hits.sort((a, b) => a - b)
    for (let i = 0; i < hits.length; i += 2) spans.push([hits[i], hits[i + 1]])
  }
  spans.sort((a, b) => a[0] - b[0])
  const result = []
  for (const [left, right] of spans) {
    const prev = result.at(-1)
    if (!prev || left > prev[1] + 1e-7) result.push([left, right])
    else {
      assert.ok(Math.abs(left - prev[1]) < 1e-7, 'overlap at ' + left + ', ' + z)
      prev[1] = right
    }
  }
  return result.map((s) => s.map((x) => +x.toFixed(7)))
}

for (const floor of academic.floors.filter((f) => Number(f.label) >= 2)) {
  test('Academic ' + floor.label + ' fills the offset wings with no gaps or doubled floor slabs', () => {
    const exterior = [rectangle(-22.59, -7.25, 1.15, 12.55), rectangle(1.15, -12.22, 24.88, 7.67)]
    if (floor.label === '2') exterior.push(rectangle(-7.11, 12.55, 1.59, 23.79))
    const shaft = rectangle(-3.914, -3.7, -1.555, 1.628)
    const outlines = [shaft, ...floor.rooms.map((r) => r.points)]
    const rows = new Set([...outlines, ...exterior].flat().map((p) => p[1]))
    for (const edge of rows)
      for (const z of [edge - 0.00001, edge + 0.00001])
        assert.deepEqual(intervals(outlines, z), intervals(exterior, z), 'Section at ' + z)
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
