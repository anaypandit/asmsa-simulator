import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Euler, MeshLambertMaterial, PerspectiveCamera, Quaternion, Scene, Vector3 } from 'three'
import { tailor } from '../src/character-mesh.js'
import { parishPole } from '../src/junction.js'
import { blocked, surface } from '../src/campus.js'
import { setViewpoint } from '../src/viewpoints.js'
import { visitors } from '../src/interior/visitors.js'
import { seatedActor } from '../src/interior/visitors-pose.js'
import { bowedSet } from '../src/interior/bowed-strings.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { lessonMarks, secondLesson } from '../tools/lesson-landmarks.js'
import { roomProjection } from '../tools/room-projection.js'

const shot = indoorViews.find((s) => s.code === 'strings')
test('The CIC corner, music stand, maple desk and street align from both camera positions', () => {
  for (const second of [false, true]) {
    const { n, median, maximum } = roomProjection(
      shot.code,
      1080,
      lessonMarks(second),
      second ? secondLesson : undefined,
    )
    assert.equal(n, second ? 33 : 35)
    assert.ok(median < (second ? 5.1 : 3.5))
    assert.ok(maximum < (second ? 12.5 : 15))
  }
  const [x, z, h] = parishPole
  assert.ok(blocked(x, z, 0.032))
  assert.ok(Math.abs(206 + surface(x, z) + h - 203.78) < 0.01)
})

test('The two offices are entered separately with a clear route around both chairs and the case', () => {
  const place = photoPlace(shot)
  const { nav, p, model } = place
  const panel = model.mirrors.find((q) => q.room === shot.room)
  assert.ok(panel && panel.x > 17.24 && panel.z < -6.99)
  for (const id of ['street', 'strings']) {
    const opening = model.openings.find((t) => t.to === id && t.from === 'technology')
    assert.ok(opening && opening.w > 0.85)
    assert.ok(nav.route(p, nav.targets.get(id)).length > 1)
  }
  const other = nav.targets.get('street')
  assert.equal(nav.canWalk(p, other), false)
  assert.ok(nav.canWalk(p, { x: 19.31, z: -6.44 }, 0.272))
  for (const [x, z] of [
    [19.986, -7.47],
    [18.31, -7.54],
    [17.51, -6.42],
  ]) {
    assert.ok(nav.open(x, z))
    assert.ok(nav.route({ x, z }, p).length)
  }
  assert.equal(nav.open(17.68, -7.28), false)
})

test('Each instrument disappears with its player and returns without leaking into a different room', () => {
  for (const compact of [true, false]) {
    const scene = new Scene(),
      people = visitors(compact)
    const place = photoPlace(shot)
    const camera = new PerspectiveCamera(60, 1.5, 0.038, 184)
    const seats = place.model.seats.filter((s) => s.room === shot.room)
    const play = (seat, enabled = true) => {
      setViewpoint(camera, shot)
      if (seat) camera.position.set(seat.x, 1.61, seat.z)
      camera.updateMatrixWorld()
      people.update(scene, place, camera, 2, enabled)
      return scene.getObjectByName('Bowed instruments')
    }
    assert.equal(play(null, false), undefined)
    const mesh = play()
    const { drawRange, index } = mesh.geometry
    const visitorsMesh = scene.getObjectByName('Seated visitors')
    const body = visitorsMesh.geometry
    // The camera moves from a close-up to a seat. Compare visible
    // players using their rig because the face tessellation can change.
    function players() {
      const ids = new Set()
      visitorsMesh.traverseVisible((node) => {
        if (!node.isSkinnedMesh) return
        const g = node.geometry
        for (const i of g.index.array.subarray(0, g.drawRange.count)) {
          const b = node.skeleton.bones[g.attributes.skinIndex.getX(i)]
          if (b.name === 'Eyelids') ids.add(b.slot)
        }
      })
      return [...ids].sort((a, b) => a - b)
    }
    const pair = players()
    assert.equal(pair.length, 2)
    const n = body.drawRange.count
    assert.ok(n > 0 && drawRange.count === index.count && index.count < 27000)
    assert.equal(play(seats[0]), mesh)
    assert.ok(drawRange.start > 0 && drawRange.start + drawRange.count === index.count)
    const first = drawRange.start,
      solo = players()
    assert.equal(solo.length, 1)
    assert.equal(play(seats[1]), mesh)
    assert.equal(drawRange.start, 0)
    assert.equal(drawRange.count, first)
    assert.equal(players().length, 1)
    assert.deepEqual(
      [...players(), ...solo].sort((a, b) => a - b),
      pair,
    )
    assert.equal(play(), mesh)
    assert.equal(drawRange.count, index.count)
    assert.equal(play(null, false), undefined)
    assert.equal(body.drawRange.count, 0)
    assert.deepEqual(players(), [])
    const elsewhere = indoorViews.find((s) => s.code === 'morris')
    setViewpoint(camera, elsewhere)
    camera.updateMatrixWorld()
    people.update(scene, photoPlace(elsewhere), camera, 4, true)
    assert.equal(scene.getObjectByName('Bowed instruments'), undefined)
    assert.equal(play(), mesh)
    assert.equal(body.drawRange.count, n)
    people.dispose()
    assert.equal(scene.children.length, 0)
  }
})

// Transform visible vertices into the stand's tilted frame. Loose world
// bounds alone cannot distinguish a bow above the lid from one through it.
function localBounds(p) {
  const inverse = new Quaternion().setFromEuler(new Euler(p.pitch, p.a, p.roll, 'YXZ')).invert()
  const hi = new Vector3(p.w, p.h, p.d).multiplyScalar(0.5)
  const box = new Box3(hi.clone().negate(), hi)
  const local = new Vector3()
  return (point) => box.containsPoint(local.copy(point).sub(p).applyQuaternion(inverse))
}
test('The strings meet the bow, hands stay joined and both strokes clear the stand', () => {
  const { model } = photoPlace(shot)
  const chairs = model.seats.filter((s) => s.room === shot.room)
  const stand = model.pieces.filter((p) => p.room === shot.room && p.pitch === -0.735).map(localBounds)
  assert.ok(stand.length > 8)
  const world = (node) => node.getWorldPosition(new Vector3())
  const point = new Vector3()
  for (const [i, seat] of chairs.entries()) {
    const fabric = tailor(true)
    const actor = seatedActor(fabric, 4 + i)
    const { mesh } = fabric.finish(new MeshLambertMaterial())
    mesh.geometry.setDrawRange(actor.first, actor.hands - actor.first)
    const instruments = bowedSet(null, actor.skin, actor.skin)
    instruments.show(new Scene(), i + 1)
    const activity = i ? 'viola' : 'violin'
    const prop = instruments[activity]
    const { left, right, body, stick } = prop
    const vertices = [mesh, instruments.mesh].map((m) => {
      const {
        drawRange: { start, count },
        index,
      } = m.geometry
      return [m, new Set(index.array.subarray(start, start + count))]
    })
    const spot = { seat, floor: 0, activity }
    let lo = 1,
      hi = 0
    for (let j = 0; j <= 100; j++) {
      actor.pose(spot, j * 0.114, prop)
      mesh.updateMatrixWorld(true)
      instruments.mesh.updateMatrixWorld(true)
      for (const [k, hand] of [right, left].entries()) {
        const { grip, wrist, elbow } = actor.rig.sides[k]
        const root = hand.wrist.localToWorld(hand.base.clone())
        const knuckles = hand.wrist.parent.localToWorld(hand.centre.clone())
        assert.ok(root.distanceTo(world(wrist)) < 0.001)
        assert.ok(knuckles.distanceTo(world(grip)) < 0.001)
        assert.ok(
          world(wrist)
            .sub(world(elbow))
            .angleTo(world(grip).sub(world(wrist))) < 0.26,
        )
      }
      const z = 0.068 - (0.046 * (stick.position.y - 0.158)) / 0.327
      assert.ok(Math.abs(stick.position.z - z) < 0.001)
      assert.ok(Math.abs(body.scale.x * stick.scale.x - 1) < 1e-8)
      lo = Math.min(lo, stick.position.x)
      hi = Math.max(hi, stick.position.x)
      if (j % 3) continue
      for (const [m, indices] of vertices)
        for (const k of indices) {
          m.getVertexPosition(k, point)
          if (
            point.y < 0.72 ||
            point.y > 1.14 ||
            point.x < 17.79 ||
            point.x > 18.55 ||
            Math.abs(point.z + 8.13) > 0.43
          )
            continue
          assert.equal(
            stand.some((hit) => hit(point)),
            false,
            'stand intersection on frame ' + j,
          )
        }
    }
    assert.ok(hi - lo > 0.194)
    for (const [m] of vertices) {
      m.skeleton.dispose()
      m.material.dispose()
      m.geometry.dispose()
    }
  }
})
