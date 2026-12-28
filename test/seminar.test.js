import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshLambertMaterial, Vector3 } from 'three'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { bentShell, sled } from '../src/interior/bent-shell.js'
import { tailor } from '../src/character-mesh.js'
import { seatedActor } from '../src/interior/visitors-pose.js'
import { solarPosition } from '../src/sun.js'

const shot = indoorViews.find((v) => v.code === 'writing')
const { model, nav, building } = photoPlace(shot)
const seats = (room) => model.seats.filter((s) => s.room === room && s.style === 'sled')

test('Both CIC classroom layouts have a walkable approach to each chair and the shared window is solid', () => {
  const panes = model.internalPanes.filter((q) => q.room === 'computing' && q.other === 'projects')
  assert.equal(panes.length, 2)
  for (const p of panes) {
    assert.equal(p.z, 9.948)
    assert.ok(p.w > 1.68 && !nav.open(p.x, p.z))
  }
  for (const [room, n] of [
    ['projects', 12],
    ['computing', 14],
  ]) {
    const start = nav.targets.get(room)
    const desks = model.pieces.filter((p) => p.kind === 'deskTop' && p.room === room)
    assert.equal(desks.length, n)
    assert.equal(seats(room).length, n)
    for (const [i, s] of seats(room).entries()) {
      const top = desks[i]
      assert.equal(s.y, 0.419)
      assert.ok(Math.abs(top.y + top.h / 2 - 0.711) < 1e-5)
      assert.ok(Math.abs(Math.hypot(top.x - s.x, top.z - s.z) - 0.494) < 0.012)
      const free = (u, v) => {
        const x = s.x + Math.cos(s.a) * u + Math.sin(s.a) * v,
          z = s.z + Math.cos(s.a) * v - Math.sin(s.a) * u
        return nav.open(x, z) && nav.route(start, { x, z }).length > 0
      }
      assert.ok(
        [-0.611, 0, 0.611].some((u) => [-0.614, 0].some((v) => free(u, v))),
        room + ' chair ' + i,
      )
    }
  }
})

test('The folded tops, curved chair shells and continuous sleds are closed on both graphics settings', () => {
  for (const compact of [true, false])
    for (const kind of ['deskTop', 'deskRail', 'deskChair', 'chairRail']) {
      const g = (kind.endsWith('Rail') ? sled : bentShell)(kind, compact)
      g.computeBoundingBox()
      assert.ok([...g.boundingBox.min, ...g.boundingBox.max].every((v) => Math.abs(v) < 0.502))
      assert.ok(g.attributes.normal.array.every(Number.isFinite))
      assert.ok(g.index.count / 3 <= (compact ? 500 : 960))
      const edges = new Map()
      const point = new Vector3(),
        key = (i) => point.fromBufferAttribute(g.attributes.position, i).toArray().join(',')
      for (let i = 0; i < g.index.count; i += 3) {
        const tri = Array.from(g.index.array.subarray(i, i + 3), key)
        assert.equal(new Set(tri).size, 3)
        for (let j = 0; j < 3; j++) {
          const a = tri[j],
            b = tri[(j + 1) % 3],
            pair = a < b ? a + ' ' + b : b + ' ' + a
          edges.set(pair, (edges.get(pair) || 0) + (a < b ? 1 : -1))
        }
      }
      assert.ok(
        [...edges.values()].every((v) => v === 0),
        kind + ' winding',
      )
    }
})

test('The morning sun reaches the writing surface through the tall Whittington light', () => {
  const aperture = model.windows.find((p) => p.room === shot.room && p.base < 0.12)
  const d = new Vector3(...solarPosition(new Date(shot.captured)).dir)
  d.applyAxisAngle(new Vector3(0, 1, 0), -building.axis.a)
  const s = seats(shot.room)[7]
  const note = model.pieces.find(
    (q) =>
      q.kind === 'box' && q.room === shot.room && q.h === 0.006 && Math.hypot(q.x - s.x, q.z - s.z) < 0.52,
  )
  // Point near the left margin of the paper. Check the reveal at
  // both faces of the masonry and the narrower opening at each jamb.
  const p = new Vector3(note.x - 0.059, note.y + 0.003, note.z - 0.015)
  for (const offset of [-0.105, -0.052, 0.052, 0.105]) {
    const q = p.clone().addScaledVector(d, (aperture.x + offset - p.x) / d.x)
    const frame = Math.abs(offset) < 0.08 ? 0.046 : 0
    assert.ok(q.y > aperture.base && q.y < aperture.head)
    assert.ok(Math.abs(q.z - aperture.z) < aperture.w / 2 - frame)
  }
})

test('The student’s fingers reach the notepad and the laptop keys clear the palms', () => {
  for (const [index, place, top] of [
    [10, 7, 0.717],
    [4, 7, 0.717],
    [11, 11, 0.729],
    [1, 0, 0.729],
  ]) {
    const f = tailor(true),
      actor = seatedActor(f, index)
    const { mesh } = f.finish(new MeshLambertMaterial())
    const seat = seats(shot.room)[place]
    const { geometry: g } = mesh
    const hand = actor.rig.sides[0]
    const ids = [...new Set(g.index.array.subarray(actor.first, actor.last))].filter((i) => {
      const bone = mesh.skeleton.bones[g.attributes.skinIndex.getX(i)]
      return bone === hand.wrist || bone === hand.grip
    })
    let contact = 1
    for (let j = 0; j < 24; j++) {
      actor.pose({ seat, activity: 'study', floor: 0 }, j * 0.19)
      mesh.updateMatrixWorld(true)
      const height = Math.min(...ids.map((i) => mesh.getVertexPosition(i, new Vector3()).y))
      assert.ok(height >= top - 0.0015 && height < top + 0.012, index + ' contact ' + height)
      contact = Math.min(contact, height - top)
    }
    assert.ok(contact < 0.003)
  }
})
