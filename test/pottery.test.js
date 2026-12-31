import test from 'node:test'
import assert from 'node:assert/strict'
import { MeshLambertMaterial, Vector3 } from 'three'
import { tailor } from '../src/character-mesh.js'
import { seatedActor } from '../src/interior/visitors-pose.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'

test('Both art studios have clear return windows and a usable approach to the shelves', () => {
  const a = photoPlace(indoorViews.find((v) => v.code === 'ceramics'))
  assert.equal(a.room.classCode, '2104')
  for (const id of ['a1-ceramics-0', 'a1-meeting-3']) {
    const r = a.floor.rooms.find((q) => q.id === id)
    const edge = a.model.windows.find((w) => w.room === id && Math.abs(w.x - r.x0 - 0.175) < 0.001)
    const rack = a.model.obstacles.find(
      (o) => o.room === id && o.kind === 'furniture' && o.x < r.x0 + 0.6 && o.w > 3,
    )
    assert.ok(edge && rack)
    assert.ok(Math.abs(edge.z - rack.z) > (edge.w + rack.w) / 2 + 0.18)
    assert.ok(a.nav.open(rack.x + 0.696, rack.z))
    assert.ok(a.nav.route(a.p, { x: rack.x + 0.696, z: rack.z }).length)
  }
})

// Work in seat coordinates. Sample the actual skinned vertices so the
// check also sees variations in clothing, scale and elbow angle.
test('Painters reach each mug without passing through the desk and the potter clears the wheel', () => {
  for (const index of [0, 2, 3, 4, 5]) {
    const fabric = tailor(true)
    const actor = seatedActor(fabric, index)
    const { mesh } = fabric.finish(new MeshLambertMaterial())
    const { skinIndex } = mesh.geometry.attributes
    const wheel = index === 5
    const seat = {
      x: 0,
      z: 0,
      a: 0,
      y: wheel ? 0.4885 : 0.4705,
      room: 'a1-ceramics-0',
      style: wheel ? 'wheel' : 'chair',
    }
    const spot = { seat, activity: wheel ? 'throw' : 'paint', floor: 0 }
    const point = new Vector3()
    const arms = []
    for (let j = 0; j < skinIndex.count; j++) {
      const b = mesh.skeleton.bones[skinIndex.getX(j)]
      if (['Elbow', 'Wrist', 'Knuckles'].includes(b.name)) arms.push(j)
    }
    let painting = false,
      lifting = false
    for (let i = 0; i < 90; i++) {
      actor.pose(spot, i * 0.361)
      mesh.updateMatrixWorld(true)
      for (const k of arms) {
        const { x, y, z } = mesh.getVertexPosition(k, point)
        if (wheel) {
          if (Math.hypot(x, z - 0.601) < 0.18) assert.ok(y > 0.62)
        } else if (z > 0.2855) assert.ok(y > (z > 0.4215 ? 0.769 : 0.756))
      }
      for (const { elbow, wrist, grip } of actor.rig.sides) {
        const p = (b) => b.getWorldPosition(new Vector3())
        const a = p(wrist).sub(p(elbow)),
          b = p(grip).sub(p(wrist))
        assert.ok(a.angleTo(b) < Math.PI / 6)
      }
      if (wheel) continue
      const hand = actor.rig.sides[0].grip.getWorldPosition(point)
      const grasp = actor.tool.localToWorld(new Vector3(0, 0.111, 0))
      assert.ok(hand.distanceTo(grasp) < 0.003)
      const tip = actor.tool.getWorldPosition(point)
      const radius = Math.hypot(tip.x, tip.z - 0.552)
      if (tip.y < 0.891) {
        assert.ok(radius > 0.046 && radius < 0.05)
        painting = true
      }
      if (tip.y > 0.922) lifting = true
    }
    if (!wheel) assert.ok(painting && lifting)
    mesh.geometry.dispose()
    mesh.skeleton.dispose()
    mesh.material.dispose()
  }
})
