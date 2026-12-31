// Compare normalized distances along the published floor plates. The
// two bounding edges register each span. Neither they nor the interior
// lines are independent survey checkpoints. See docs/INTERIORS.md.
import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { buildingById } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'

const rows = readFileSync(new URL('../docs/plan-control.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
const groups = new Map()
for (const row of rows) {
  const [id, level, page, axis, left, a, right, b, edge, x] = row.split(',')
  const building = buildingById(id)
  function lookup(key) {
    const [name, side] = key.split('.')
    const { room, floor } = building.rooms.get(name)
    assert.equal(floor.label, level, key)
    assert.equal(side[0], axis === 'u' ? 'x' : 'z', key)
    assert.ok(Number.isFinite(room[side]))
    return room[side]
  }
  assert.ok(+b > +x && +x > +a, edge)
  const predicted = lookup(left) + ((lookup(right) - lookup(left)) * (x - a)) / (b - a)
  const offset = lookup(edge) - predicted
  if (process.argv.includes('--detail'))
    console.log(id, level, page, edge, predicted.toFixed(3), offset.toFixed(3))
  if (!groups.has(building)) groups.set(building, [])
  groups.get(building).push(Math.abs(offset))
}
for (const [building, errors] of groups) {
  errors.sort((x, y) => x - y)
  const stat = (q) => {
    const k = (errors.length - 1) * q,
      lo = Math.floor(k)
    const v = errors[lo] + (k - lo) * (errors[Math.ceil(k)] - errors[lo])
    return v < 0.001 ? '<0.001' : v.toFixed(3)
  }
  console.log(
    building.name,
    errors.length,
    'lines in metres, median',
    stat(0.5),
    'p90',
    stat(0.9),
    'max',
    stat(1),
  )
}

// Administration only. Count overlapping wall junctions once for each
// run and charge only half the thickness at the exterior centerline.
// This is a sensitivity check on how area is counted. No definition of
// the architect's reported area has been assumed.
const building = buildingById('administration')
function area(r) {
  return (
    Math.abs(
      r.points.reduce((sum, [x, y], i, p) => {
        const [a, b] = p[(i + 1) % p.length]
        return sum + x * b - y * a
      }, 0),
    ) / 2
  )
}
const feet = (m) => (m / 0.09290304).toFixed(0)
let total = 0,
  wall = 0,
  voids = 0
for (const f of building.floors) {
  const m = populate(f)
  const plate = f.rooms.reduce((a, r) => a + area(r), 0)
  const wallRuns = m.walls.reduce((a, w) => a + w.w * w.d * (w.external ? 0.5 : 1), 0)
  let cut = 0
  for (const r of f.rooms)
    if (r.stair && r.down) {
      const slabs = m.pieces.filter(
        (p) =>
          p.room === r.id &&
          p.kind === 'box' &&
          Math.abs(p.y + p.h / 2) < 0.001 &&
          p.mat === (r.floor || f.finish),
      )
      assert.ok(slabs.length > 0)
      cut += area(r) - slabs.reduce((a, p) => a + p.w * p.d, 0)
    }
  total += plate
  wall += wallRuns
  voids += cut
  console.log(f.name, feet(plate), 'sq ft, wall strips', feet(wallRuns), 'stair opening', feet(cut))
}
console.log(
  'All plates',
  feet(total),
  'sq ft, without stair openings',
  feet(total - voids),
  'without openings and wall strips',
  feet(total - voids - wall),
)

// A001 states 10,146 ft². Compare the two offset rectangular bays,
// counting the lift core separately and the inset at the entry.
const academic = buildingById('academic-building')
const room = (id) => academic.rooms.get(id).room
const base = academic.rooms.get('entry').floor
const sum = base.rooms.filter((r) => !r.elevator).reduce((v, r) => v + area(r), 0)
const lift = room('ag-files').w * (room('entry').z0 - room('ag-files').z1)
const recess = (room('entry').w - room('vestibule').w) * (room('vestibule').z1 - room('entry').z1)
const west = room('a1-ceramics-0')
const end = room('ag-office-d')
const joint = room('entry').x1
const extent =
  (joint - west.x0) * (room('vestibule').z1 - west.z0) + (end.x1 - joint) * (end.z1 - room('ag-north-a').z0)
// Cross-sectional areas behind the five post profiles in the two
// otherwise rectangular wings. See the independent end-wall traces in
// academic-upper.test.js. This is a check on clipping and adjacency.
const posts = 1.2453915 + 3.1748385
assert.ok(
  Math.abs(extent - sum - lift - recess - posts) < 0.00001,
  'Academic ground plate has a gap or overlap',
)
console.log(
  'Academic first floor',
  feet(sum),
  'sq ft, lift core',
  feet(lift),
  'recess',
  feet(recess),
  'corner posts',
  feet(posts),
  'two bounding rectangles',
  feet(extent),
)
