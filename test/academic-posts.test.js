import test from 'node:test'
import assert from 'node:assert/strict'
import { Euler, Matrix4 } from 'three'
import { buildingById } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'
import { contains } from '../src/interior/model.js'

const floors = buildingById('academic-building').floors.slice(1)
// Finish strokes on Harris A001, in PDF points at the top left.
// Controls are deliberately recorded in paper coordinates so changes
// to either side of an angled lining cannot move the reference.
const faces = [
  ['a1-ceramics-0', 254.4, 523.308, 227.38, 550.327],
  ['a1-meeting-3', 227.38, 1346.79, 254.4, 1373.81],
  ['ag-records', 1323.209, 307.656, 1301.762, 329.466],
  ['ag-north-d', 2306.385, 334.625, 2279.365, 307.605],
  ['ag-office-d', 2286.055, 1118.434, 2266.413, 1138.075],
]
const angled = (floor) => floor.parts.filter((e) => !e.other && Math.abs(e.dx * e.dz) > 0.45)
const testX = (u) => -22.59 + (47.47 * (u - 213.877)) / (2319.88 - 213.877)
const testZ = (v) => -12.22 + (24.77 * (v - 294.103)) / (1387.309 - 294.103)
test('The inside faces at all five ground-floor corners follow the two ends of each diagonal on A001', () => {
  const edges = angled(floors[0])
  const pieces = populate(floors[0]).pieces
  assert.equal(edges.length, faces.length)
  for (const [id, u1, v1, u2, v2] of faces) {
    const wall = edges.find((e) => e.room.id === id)
    assert.ok(wall, id)
    for (const [u, v] of [
      [u1, v1],
      [u2, v2],
    ]) {
      const x = testX(u) - wall.x,
        z = testZ(v) - wall.z
      const offset = z * wall.dx - x * wall.dz
      // At the southeast post the finish extends beyond both wall
      // axes. Check the actual box at each end of the diagonal.
      assert.ok(Math.abs(offset - 0.103) < 0.002, id + ' ' + offset)
      const finish = pieces.find(
        (p) => p.shell && p.room === id && p.h >= 3.18 && Math.abs(p.a - wall.a) < 0.0001,
      )
      assert.ok(finish, id)
      const along = (testX(u) - finish.x) * wall.dx + (testZ(v) - finish.z) * wall.dz
      assert.ok(Math.abs(along) < finish.w / 2 + 0.002, id)
    }
  }
})

// Project each oriented object onto the wall and object axes. Account
// for tilted furniture and the sweep of a shade blade. A print is a
// flat plane even when its texture metadata reports a unit depth.
function penetration(o, e) {
  const dx = e.x + (e.dx * e.len) / 2 - o.x,
    dz = e.z + (e.dz * e.len) / 2 - o.z
  if (Math.hypot(dx, dz) > e.len / 2 + Math.hypot(o.w, o.h, o.d || 0) * 0.5 + 0.105) return -1
  const m = new Matrix4().makeRotationFromEuler(
    new Euler(o.pitch || 0, o.a || 0, o.roll || 0, 'YXZ'),
  ).elements
  const axes = [
    [e.dx, e.dz],
    [e.dz, -e.dx],
  ]
  const size = [o.w, o.h, o.key ? 0 : o.d]
  for (let j = 0; j < 3; j++) {
    const s = Math.hypot(m[4 * j], m[4 * j + 2])
    if (s > 1e-6) axes.push([m[4 * j + 2] / s, -m[4 * j] / s])
  }
  let depth = Infinity
  for (const [x, z] of axes) {
    let d = Math.abs(x * e.dx + z * e.dz) * 0.5 * e.len + Math.abs(x * e.dz - z * e.dx) * 0.103
    for (let j = 0; j < 3; j++) d += Math.abs(x * m[4 * j] + z * m[4 * j + 2]) * size[j] * 0.5
    depth = Math.min(depth, d - Math.abs(dx * x + dz * z))
  }
  return depth
}

test('Corner returns exclude the old square tips and clear furnishings and ceiling fittings on five levels', () => {
  const corners = [
    [-22.59, -7.25],
    [-22.59, 12.55],
    [1.15, -12.22],
    [24.88, -12.22],
    [24.88, 7.67],
  ]
  for (const f of floors) {
    const model = populate(f)
    for (const [x, z] of corners) {
      assert.ok(!f.rooms.some((r) => contains(r.points, x, z)))
      const post = f.parts.filter(
        (e) =>
          !e.other &&
          Math.hypot(e.x - x, e.z - z) < 1.83 &&
          Math.hypot(e.x + e.dx * e.len - x, e.z + e.dz * e.len - z) < 1.83,
      )
      assert.equal(post.filter((e) => Math.abs(e.dx * e.dz) > 0.45).length, 1)
      for (const p of [
        ...model.pieces,
        ...model.panels,
        ...model.obstacles.filter((o) => o.kind === 'furniture'),
      ]) {
        if (p.shell || post[0].room.id !== p.room) continue
        for (const wall of post) {
          const d = penetration(p, wall)
          assert.ok(d < 0.002, [p.room, p.x, p.z, p.key || p.mat || p.kind, d].join(' '))
        }
      }
    }
  }
})

test('Whittington lab views use the same 175 mm setback as the outside frames', () => {
  const m = populate(floors[3])
  const slots = m.windows.filter((w) => w.room === 'a4-physics-5' || w.room === 'a4-physics-6')
  const end = slots.filter((w) => Math.abs(w.x - 24.705) < 0.001)
  assert.equal(end.length, 4)
  for (const z of [-10.5935, -4.2195, -0.3475, 6.0695]) {
    assert.ok(end.some((w) => Math.abs(w.z - z) < 0.001))
  }
  for (const p of slots) {
    const pane = m.pieces.find(
      (o) => o.room === p.room && o.mat === 'view #ffffff' && Math.hypot(o.x - p.x, o.z - p.z) < 0.001,
    )
    assert.ok(pane, p.room)
    assert.ok(Math.abs(pane.w - p.w) < 0.003)
  }
})
