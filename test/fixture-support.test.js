import assert from 'node:assert/strict'
import test from 'node:test'
import { buildingById } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'
import { newModel, frame, half } from '../src/interior/model.js'
import { mounted, wallGap } from '../src/interior/mounts.js'
import { roomProjection } from '../tools/room-projection.js'
import { twinMarks } from '../tools/twin-landmarks.js'
import { checkFixtures } from '../tools/fixture-check.js'

const close = (a, b, tolerance = 0.0001) => assert.ok(Math.abs(a - b) < tolerance, `${a} vs ${b}`)
function sample() {
  const room = { id: 'paper', height: 3.3 }
  const m = newModel({ rooms: [room] })
  return { m, f: frame(m, 0, 0, 0, 0, room) }
}

test('A mount follows a rotated wall and stops at a doorway or a distant partition', () => {
  const { m, f } = sample()
  const a = 0.653,
    span = f.at(-1.912, 0.437, a)
  m.walls.push({ x: span.x, z: span.z, a: a + Math.PI, w: 3, d: 0.144, h: 2.9 })
  const plate = span.at(0.818, 0.196, 0, 1.83)
  close(wallGap(plate), 0.124)
  const next = mounted(plate, 0.017)
  close(wallGap(next), 0.017)
  assert.equal(mounted(next, 0.017), next)
  for (const g of [
    span.at(1.734, 0.189),
    span.at(0, 0.17, half),
    span.at(0.3, 0.449),
    span.at(0, 0.21, 0, 3.1),
  ])
    assert.equal(mounted(g, 0.028), g)
})

test('A suspended sign needs a path to a surface, even when the sign and its frame touch', () => {
  const { m, f } = sample()
  f.box(0, 1.674, 0, 1.361, 0.472, 0.048, 'frame')
  f.label(0, 1.674, 0.027, 1.131, 0.294, 'Studio')
  assert.equal(checkFixtures(m).detached[0][0], 2)
  for (const x of [-0.55, 0.55]) f.rod([x, 1.909, 0], [x, 3.3, 0], 0.019, 'steel')
  assert.deepEqual(checkFixtures(m).detached, [])
})

test('The rotating doorway volume distinguishes an angled rail from an overlapping decoration', () => {
  const { m, f } = sample()
  const a = 0.763
  m.openings.push({ x: 0, z: 0, a, from: 'paper', to: 'studio', style: 'door', w: 1.21, h: 2.27 })
  const g = f.at(0, 0, a)
  g.box(0, 1.12, 0.35, 4.64, 0.062, 0.039, 'rail')
  g.box(0, 2.539, 0, 2.34, 0.242, 0.052, 'lintel')
  assert.deepEqual(checkFixtures(m).blocked, [])
  g.box(-0.12, 1.691, 0.139, 1.75, 1.207, 0.045, 'noticeboard')
  const flags = checkFixtures(m).blocked
  assert.equal(flags.length, 1)
  assert.match(flags[0][2], /noticeboard/)
})

test('The pair in 2402 sits on the west return past the elevator, and the physics shelf stops at the wall', () => {
  const campus = buildingById('academic-building')
  const id = 'a4-classroom-7'
  const { floor, room } = campus.rooms.get(id)
  const m = populate(floor)
  const wall = m.walls.find((p) => Math.abs(p.x - room.x0) < 0.001 && p.z > 4 && p.z < 7)
  const backs = m.pieces.filter(
    (p) => p.room === id && p.x < room.x0 + 0.2 && p.mat === '#674f3c' && p.w > 1,
  )
  assert.equal(backs.length, 2)
  for (const p of backs) {
    close(p.x - p.d / 2, wall.x + wall.d / 2, 0.002)
    assert.ok(Math.abs(p.z - wall.z) + p.w / 2 < wall.w / 2)
  }
  const shelf = m.pieces.find(
    (p) => p.room === 'a4-physics-5' && p.w > 3 && p.h < 0.06 && Math.abs(p.y - 1.7) < 0.0001,
  )
  const side = m.walls.find((p) => p.x === 14.852 && p.z < -9)
  close(shelf.x - shelf.d / 2, side.x + side.d / 2, 0.003)
  assert.deepEqual(checkFixtures(m).blocked, [])
})

test('The Wellness Center board hangs wholly on the solid wall beside the supply door', () => {
  const { floor } = buildingById('wellness').rooms.get('crosshall')
  const m = populate(floor)
  const door = m.openings.find((p) => p.from === 'crosshall' && p.to === 'utility')
  const board = m.pieces.find((p) => p.room === 'crosshall' && p.mat === 'oak #a6814e')
  const wall = m.walls.find((p) => p.x > door.x && p.z === door.z && p.w > board.w)
  assert.ok(board.x - board.w / 2 > door.x + door.w / 2)
  assert.ok(Math.abs(board.x - wall.x) + board.w / 2 < wall.w / 2)
  close(board.z + board.d / 2, door.z - wall.d / 2)
  assert.equal(m.panels.filter((p) => p.key.startsWith('fitness-notice-')).length, 5)
  assert.deepEqual(checkFixtures(m).blocked, [])
})

test('The office door frame ends at the photographed return beside the desk', () => {
  const { floor } = buildingById('student-center').rooms.get('s1front')
  const m = populate(floor, undefined, 'february')
  const opening = m.openings.find((p) => p.from === 's1front' && p.to === 's1office')
  const post = m.pieces.find((p) => p.room === 's1front' && p.w === 0.125 && p.h === 2.728)
  close(post.z - post.d / 2, opening.z + opening.w / 2 - 0.058)
  assert.deepEqual(checkFixtures(m).blocked, [])
})

test('A frame spanning a change in wall thickness stays clear at both ends', () => {
  const { m, f } = sample()
  const axis = f.at(0.3, -0.6, 0.582)
  for (const [x, d] of [
    [-0.8, 0.144],
    [0.8, 0.206],
  ]) {
    const q = axis.at(x, 0)
    m.walls.push({ x: q.x, z: q.z, w: 1.6, h: 3, d, a: q.a })
    q.box(0, 1.5, 0, 1.6, 3, d, 'plaster')
  }
  const frame = axis.at(-0.25, 0.121, 0, 1.66)
  const original = mounted(frame, 0.001)
  original.panel(0, 0, 0.023, 1.18, 0.81, 'map', () => {})
  assert.equal(checkFixtures(m).buried.length, 1)
  m.panels.length = 0
  const corrected = mounted(frame, 0.001, 0.13, 1.18)
  corrected.panel(0, 0, 0.023, 1.18, 0.81, 'map', () => {})
  assert.deepEqual(checkFixtures(m).buried, [])
})

test('The twin atlas clears both walls and all 27 photo marks remain within ten pixels', () => {
  const { floor } = buildingById('student-center').rooms.get('s2ei0a')
  const m = populate(floor)
  const atlas = m.panels.find((p) => p.key === 'double-atlas')
  const walls = m.walls.filter(
    (w) => Math.abs(w.x - atlas.x) < 0.2 && Math.abs(w.z - atlas.z) < (w.w + atlas.w) / 2,
  )
  assert.equal(walls.length, 2)
  for (const wall of walls) assert.ok(atlas.x - 0.023 > wall.x + wall.d * 0.5)
  assert.deepEqual(checkFixtures(m).buried, [])
  const { n, maximum, median } = roomProjection('twin', 900, twinMarks)
  assert.equal(n, 27)
  assert.ok(maximum < 10 && median < 2.3)
})
