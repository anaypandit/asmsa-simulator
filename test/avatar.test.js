import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { avatar, choices } from '../src/avatar.js'
import { newStride, advanceStride } from '../src/stride.js'
import { createWalkers } from '../src/walkers.js'
import { blocked } from '../src/campus.js'

test('A single life-size mesh retains its rig and fabric shading through wardrobe changes', () => {
  const { root, animate, customize } = avatar()
  const { geometry, skeleton } = root
  assert.ok(root.isSkinnedMesh)
  assert.equal(geometry.groups.length, 0)
  for (const attr of Object.values(geometry.attributes)) assert.ok(attr.array.every(Number.isFinite))
  const { skinWeight, skinIndex, color } = geometry.attributes
  assert.ok(skinIndex.array.every((i) => i < skeleton.bones.length))
  const w = new T.Vector4()
  for (let i = 0; i < skinWeight.count; i++) {
    w.fromBufferAttribute(skinWeight, i)
    assert.ok(Math.abs(w.x + w.y + w.z + w.w - 1) < 1e-6)
  }
  animate(0, null, 0, true)
  root.updateMatrixWorld(true)
  const point = new T.Vector3()
  const bounds = new T.Box3()
  for (let i = 0; i < geometry.drawRange.count; i++) {
    bounds.expandByPoint(root.getVertexPosition(geometry.index.getX(i), point))
  }
  assert.ok(Math.abs(bounds.min.y) < 1e-6 && bounds.max.y > 1.73 && bounds.max.y < 1.82)
  customize({})
  const original = color.array.slice()
  const bare = geometry.drawRange.count
  for (const key of Object.keys(choices)) {
    customize({ [key]: 1, cap: true })
    assert.ok(geometry.drawRange.count > bare)
    assert.ok(color.array.some((v, i) => v !== original[i]))
    customize({})
    assert.equal(geometry.drawRange.count, bare)
    assert.deepEqual(color.array, original)
  }
  assert.equal(root.geometry, geometry)
  assert.equal(root.skeleton, skeleton)
})

test('Reduced motion freezes idle gestures, blinking and breathing', () => {
  const { root, animate } = avatar()
  function matrices(time) {
    animate(time, null, 0, true)
    root.updateMatrixWorld(true)
    return root.skeleton.bones.map((bone) => bone.matrixWorld.elements.slice())
  }
  assert.deepEqual(matrices(0), matrices(1.43))
})

test('Rendered sneakers stay grounded on slopes and clear stair edges at oblique angles', () => {
  const { root, animate } = avatar()
  const { position } = root.geometry.attributes
  const tread = []
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) < 0.1095) tread.push(i)
  }
  assert.ok(tread.length)
  const v = new T.Vector3()
  for (const level of [
    () => 0,
    (x, z) => 0.2 * x + 0.28 * z,
    (x, z) => -0.2 * x - 0.1 * z,
    (x, z) => (z - 0.57 * x > 0.11 ? 0.161 : 0),
    (x, z) => (z + 0.31 * x < -0.092 ? -0.161 : 0),
  ]) {
    for (const speed of [0, 1.45, 3.85, 8.3]) {
      for (let i = 0; i < 48; i++) {
        const gait = { ...newStride(), speed, phase: i / 48 }
        const pose = animate(0, gait, 0, false, level)
        root.updateMatrixWorld(true)
        const gaps = [Infinity, Infinity]
        for (const index of tread) {
          root.getVertexPosition(index, v)
          const side = position.getX(index) < 0 ? 0 : 1
          gaps[side] = Math.min(gaps[side], v.y - level(v.x, v.z))
        }
        for (const [side, leg] of pose.legs.entries()) {
          assert.ok(gaps[side] >= -1e-5, 'Shoe penetrated the ground')
          if (leg.contact) assert.ok(gaps[side] < 0.004, 'Planted shoe left the ground')
        }
      }
    }
  }
})

test('The torso rises and falls gradually while both shoes follow individual stair treads', () => {
  const { animate } = avatar()
  const dt = 1 / 60
  for (const rise of [-0.16, 0.16]) {
    for (const speed of [1.45, 3.85]) {
      const gait = { ...newStride(), speed }
      let previous
      for (let i = 0; i < 240; i++) {
        const d = 0.1 + i * speed * dt
        const floor = rise * Math.floor(d / 0.32)
        const level = (x, z) => rise * Math.floor((d + z) / 0.32) - floor
        advanceStride(gait, dt, speed * dt, false)
        const pose = animate(i * dt, gait, 0, false, level)
        const height = floor + pose.hip
        if (i) assert.ok(Math.abs(height - previous) < Math.abs(rise) / 2)
        previous = height
      }
    }
  }
})

test('Walkers share one mesh and one shadow batch, give way at the lawn and respect visibility settings', () => {
  const scene = new T.Scene()
  const update = createWalkers(scene, new T.MeshBasicMaterial())
  const [people, shadows] = scene.children
  assert.ok(people.isSkinnedMesh && shadows.isInstancedMesh)
  const camera = new T.Vector3(17, 20, 0)
  const state = { mode: 'title', p: { x: 0, z: 0 } }
  const opts = { walkers: true }
  const actors = people.children.filter((child) => child.isBone)
  const previous = new Map()
  let near = 0
  for (let i = 0; i < 1200; i++) {
    update(state, opts, camera, 0.1, 'Day')
    const lawn = actors
      .map((actor) => actor.position)
      .filter((p) => p.lengthSq() && p.distanceTo(camera) < 44)
    near = Math.max(near, lawn.length)
    for (const [j, point] of lawn.entries()) {
      assert.ok(!blocked(point.x, point.z, 0.28))
      const last = previous.get(point)
      if (last?.frame === i - 1) assert.ok(point.distanceTo(last.point) < 0.21, 'Walker jumped out of lane')
      previous.set(point, { point: point.clone(), frame: i })
      for (let k = 0; k < j; k++) assert.ok(point.distanceTo(lawn[k]) > 0.58)
    }
  }
  assert.ok(near >= 3)
  assert.ok(people.geometry.drawRange.count > 0 && shadows.count > 0)
  update(state, opts, camera, 0.1, 'Night')
  assert.ok(!people.visible && !shadows.visible)
  update(state, { ...opts, reduced: true }, camera, 0.1, 'Day')
  assert.ok(!people.visible && !shadows.visible)
  update(state, opts, camera.set(-400, 20, -200), 0.1, 'Day')
  assert.equal(people.geometry.drawRange.count, 0)
  assert.equal(shadows.count, 0)
})
