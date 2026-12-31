import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Vector3 } from 'three'
import { benchMarks } from '../tools/chemistry-landmarks.js'
import { roomProjection } from '../tools/room-projection.js'
import { indoorViews, photoPlace, frameForRoom } from '../src/interior/viewpoints.js'
import { seatedActor } from '../src/interior/visitors-pose.js'
import { relaxWrist } from '../src/interior/desk-hands.js'
import { tailor } from '../src/character-mesh.js'
import { benchShape } from '../src/interior/bench-shapes.js'

const shot = indoorViews.find((s) => s.code === 'chemistry')
const walk = photoPlace(shot)
const { model, nav, room } = walk
const pieces = model.pieces.filter((p) => p.room === room.id)

test('Both chemistry views use the same floor, furnishings and aisle network', () => {
  const other = photoPlace(
    indoorViews.find((s) => s.code === 'elements'),
    walk,
  )
  assert.equal(other.room.id, room.id)
  assert.equal(other.model, model)
  assert.equal(frameForRoom(shot.building, shot.room)?.code, 'elements')
  assert.equal(frameForRoom(shot.building, shot.room, other.p)?.code, 'elements')
  assert.equal(frameForRoom(shot.building, shot.room, walk.p), shot)
  assert.ok(nav.route(walk.p, other.p).length)
  const { w, n, median, maximum } = roomProjection('chemistry', 1024, benchMarks)
  assert.equal(w, 1080)
  assert.equal(n, 25)
  assert.ok(median < 1.3 && maximum < 6.2)
})

test('The stand and the glassware sit on the finished surface, with the opening under the stem', () => {
  const legs = pieces.filter((p) => p.kind === 'footCast')
  const vial = pieces.find((p) => p.kind === 'bottle')
  const flask = pieces.find((p) => p.kind === 'conicalFlask' && p.z < 5)
  const stem = pieces.find(
    (p) => p.kind === 'cylinder' && p.w === 0.0064 && Math.hypot(flask.x - p.x, flask.z - p.z) < 0.001,
  )
  const slab = model.chemists[0].slab
  assert.equal(legs.length, 3)
  for (const p of [...legs, vial]) assert.ok(Math.abs(p.y - p.h / 2 - slab) < 1e-6)
  assert.ok(Math.abs(flask.y - flask.h / 2 - slab - 0.004) < 1e-6)
  assert.ok(stem.y - stem.h / 2 > flask.y && stem.y - stem.h / 2 < flask.y + flask.h / 2)
  const wash = pieces.find((p) => p.kind === 'basin' && p.d === 0.173)
  for (const arm of legs) {
    const x = arm.x + arm.w * 0.5 * Math.cos(arm.a)
    const z = arm.z - arm.w * 0.5 * Math.sin(arm.a)
    assert.ok(Math.abs(x - wash.x) > wash.w / 2 + 0.02 || Math.abs(z - wash.z) > wash.d / 2 + 0.02)
  }
  for (const compact of [true, false])
    for (const kind of [
      'footCast',
      'measure',
      'conicalFlask',
      'bottle',
      'hexBase',
      'sample',
      'sleeve',
      'bead',
    ]) {
      const g = benchShape(kind, compact)
      g.computeBoundingBox()
      const { min, max } = g.boundingBox
      assert.ok(min.y < -0.499 && max.y > 0.499)
      assert.ok(min.x >= -0.501 && max.x <= 0.501 && min.z >= -0.501 && max.z <= 0.501)
      assert.ok(g.attributes.normal.array.every(Number.isFinite))
      g.dispose()
    }
})

// Sample the skin, cuffs and fingers in their drawn poses. A check of
// wrist centres alone misses the thumbs and the inside of the elbow.
test('Moving visitors clear the chemistry bench, both tubes and the stand on desktop and mobile', () => {
  const rods = pieces.filter(
    (p) => p.z > 4.6 && p.z < 5.1 && p.h > 0.57 && p.w < 0.018 && p.kind === 'cylinder',
  )
  assert.equal(rods.length, 5)
  for (const touch of [true, false]) {
    const fabric = tailor(true)
    const actors = [0, 4].map((i) => seatedActor(fabric, i, 1, touch))
    const { mesh } = fabric.finish(new MeshBasicMaterial())
    const { index, attributes } = mesh.geometry
    const p = new Vector3()
    for (const [i, seat] of model.chemists.entries()) {
      const actor = actors[i]
      const { origin } = actor.rig
      assert.ok(nav.open(seat.x, seat.z, 0.18))
      const vertices = [
        ...new Set([
          ...index.array.slice(actor.first, actor.hands),
          ...index.array.slice(actor.apron, actor.gloves),
        ]),
      ].filter((id) => attributes.position.getY(id) > 0.645)
      for (let k = 0; k < 48; k++) {
        actor.pose({ seat, activity: 'chemistry', floor: 0 }, k * 0.237)
        relaxWrist(actor.rig)
        origin.updateMatrixWorld(true)
        let lowest = 2,
          pinch = 2
        for (const id of vertices) {
          p.fromBufferAttribute(attributes.position, id)
          mesh.applyBoneTransform(id, p)
          if (p.z > 5.201) continue
          lowest = Math.min(lowest, p.y)
          for (const rod of rods) {
            const distance = (rod.x - p.x) ** 2 + (rod.z - p.z) ** 2
            const wide = rod.x > 7.8 && p.y < 1.176
            assert.ok(distance > (wide ? 0.016 : rod.w * 0.5) ** 2)
          }
          if (!i && Math.abs(p.y - 1.188) < 0.026)
            pinch = Math.min(pinch, Math.hypot(p.x - seat.glassX - 0.031, p.z - seat.glassZ, p.y - 1.188))
        }
        assert.ok(lowest >= seat.slab && lowest < seat.slab + 0.009)
        if (!i) assert.ok(pinch > 0.009 && pinch < 0.017)
      }
    }
    mesh.skeleton.dispose()
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
})
