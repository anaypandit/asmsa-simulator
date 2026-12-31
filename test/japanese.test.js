import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Scene, Vector3 } from 'three'
import { academic } from '../src/interior/academic-plan.js'
import { visit } from '../src/interior/visit.js'
import { visitors } from '../src/interior/visitors.js'
import { checkFixtures } from '../tools/fixture-check.js'

const place = visit(academic, 'a3-japanese')
const { room, model, nav } = place
const here = (p) => p.room === room.id
const seats = model.seats.filter(here)
const pieces = model.pieces.filter(here)
const panels = model.panels.filter(here)
const desks = pieces.filter((p) => p.mat === 'resin #aaaeb4')

test('The 2307 lesson keeps the divided board clear of the windows and pairs paper with flat worktops', () => {
  assert.equal(room.classCode, '2307')
  const board = panels.filter((p) => p.key === 'japanese-cities' || p.key === 'japanese-map')
  assert.equal(board.length, 2)
  assert.equal(board[0].z, board[1].z)
  const seam = Math.abs(board[0].x - board[1].x) - (board[0].w + board[1].w) / 2
  assert.ok(seam > 0 && seam < 0.021)
  const windows = model.windows.filter(here)
  assert.equal(windows.length, 6)
  for (const leaf of board)
    for (const win of windows) {
      if (Math.abs(win.z - leaf.z) > 0.2) continue
      assert.ok(Math.abs(win.x - leaf.x) > (win.w + leaf.w) / 2)
    }
  assert.equal(desks.length, 9)
  for (const d of desks) {
    const trim = pieces.find((p) => p.x === d.x && p.z === d.z && p.mat === 'rubber #292942')
    assert.ok(trim && d.pitch === 0 && d.roll === 0)
    assert.ok(Math.abs(d.y + d.h / 2 - 0.752) < 1e-6)
    assert.ok(Math.abs(d.y - d.h / 2 - trim.y - trim.h / 2) < 1e-6)
  }
  assert.ok(panels.filter((p) => p.key === 'japanese-worksheet').length >= 12)
  assert.equal(panels.filter((p) => p.key === 'notebook-screen').length, 4)
})

test('All four doors in 2307 connect to the teaching wall, reading area and every chair', () => {
  const { detached, blocked, buried } = checkFixtures(model)
  assert.deepEqual([...detached, ...blocked, ...buried], [])
  const start = nav.targets.get(room.id)
  const reaches = (x, z) =>
    nav.open(x, z) && nav.route({ x, z }, start).length && nav.route(start, { x, z }).length
  const doors = model.openings.filter((p) => p.from === room.id || p.to === room.id)
  assert.equal(doors.length, 4)
  for (const d of doors) assert.ok(reaches(d.x, d.z))
  for (const [x, z] of [
    [-17.84, 11.915],
    [-21.91, 7.685],
    [-13.09, 11.58],
    [-7.631, 8.481],
    [-12.49, 7.856],
    [-14.3, 4.35],
  ])
    assert.ok(reaches(x, z))
  assert.equal(seats.filter((s) => s.style === 'dark').length, 26)
  for (const s of seats) {
    if (!s.y) continue
    const c = Math.cos(s.a),
      v = Math.sin(s.a)
    const beside = (u, w) => reaches(s.x + c * u + v * w, s.z + c * w - v * u)
    assert.ok(
      [-0.608, 0, 0.608].some((d) => beside(d, -0.608) || beside(d, 0)),
      s.x + ',' + s.z,
    )
    assert.ok(!nav.open(s.x, s.z))
  }
  for (const d of desks) assert.ok(!nav.open(d.x, d.z))
})

test('The instructor can gesture while seated visitors clear the aprons, square legs and desk edges', () => {
  const cam = new PerspectiveCamera(60, 1.5, 0.038, 184)
  cam.position.set(-13.97, 1.62, 4.45)
  cam.lookAt(-17.83, 1.3, 11.44)
  cam.updateMatrixWorld()
  const v = new Vector3()
  const legs = pieces.filter((p) => p.h > 0.5 && p.w === 0.035 && p.d === 0.035)
  const rails = pieces.filter((p) => p.mat === 'metal #28292f' && p.w > 1 && p.y < 0.752)
  assert.equal(legs.length, 40)
  assert.equal(rails.length, 20)
  for (const compact of [true, false]) {
    const scene = new Scene(),
      crowd = visitors(compact)
    let low = Infinity,
      high = -Infinity
    for (const t of [0, 1.58, 2.65, 3.916, 6, 7.334]) {
      crowd.update(scene, place, cam, t, true)
      scene.updateMatrixWorld(true)
      const mesh = scene.children[0],
        g = mesh.geometry
      const roots = mesh.skeleton.bones.map((b) => {
        while (b.parent !== mesh) b = b.parent
        return seats.find((s) => s.x === b.position.x && s.z === b.position.z)
      })
      const students = new Set()
      for (const i of new Set(g.index.array.subarray(0, g.drawRange.count))) {
        const bone = g.attributes.skinIndex.getX(i),
          name = mesh.skeleton.bones[bone].name
        const s = roots[bone]
        if (!s || !['Knuckles', 'Heel', 'Knee', 'Thigh'].includes(name)) continue
        mesh.getVertexPosition(i, v)
        if (name === 'Heel') assert.ok(v.y >= -0.0001)
        if (name === 'Knuckles') {
          if (!s.y) {
            low = Math.min(low, v.y)
            high = Math.max(high, v.y)
          } else {
            students.add(s)
            assert.ok(v.y > 0.752 && v.y < 0.88)
          }
        } else if (t === 0 && s.y) {
          for (const leg of legs) assert.ok(Math.hypot(v.x - leg.x, v.z - leg.z) > 0.03)
          if (name !== 'Thigh') continue
          for (const p of rails) {
            const dx = v.x - p.x,
              dz = v.z - p.z
            const c = Math.cos(p.a),
              b = Math.sin(p.a)
            if (Math.abs(c * dx - b * dz) < p.w / 2 && Math.abs(b * dx + c * dz) < p.d / 2)
              assert.ok(v.y < p.y - p.h / 2)
          }
        }
      }
      assert.ok(students.size >= (compact ? 2 : 6))
    }
    assert.ok(low < 1.09 && high > 1.44)
    crowd.dispose()
  }
})
