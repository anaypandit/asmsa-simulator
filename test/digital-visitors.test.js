import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera, Scene, Vector3 } from 'three'
import { visitors } from '../src/interior/visitors.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { setViewpoint } from '../src/viewpoints.js'

const shot = indoorViews.find((view) => view.code === 'digital')
const place = photoPlace(shot)
const { model } = place
const tables = model.pieces.filter(
  (q) => q.room === 'digital' && q.h === 0.03 && Math.abs(q.y - 0.735) < 1e-5,
)
const seats = model.seats.filter((s) => s.workstation)
function onTable(x, z) {
  return tables.some((b) => {
    const c = Math.cos(b.a),
      s = Math.sin(b.a)
    return (
      Math.abs((x - b.x) * c - (z - b.z) * s) < b.w / 2 && Math.abs((z - b.z) * c + (x - b.x) * s) < b.d / 2
    )
  })
}

// Check the posed skin from the actual gallery view. A wrist joint
// can clear the table even while a lower sleeve or fingertip clips it.
function sample(mesh, touch) {
  const v = new Vector3()
  const rig = mesh.skeleton.bones.map((bone) => {
    let root = bone,
      arm
    while (root.parent !== mesh) {
      if (root.name === 'Arm') arm = root
      root = root.parent
    }
    if (!arm) return
    const seat = seats.find((s) => s.x === root.position.x && s.z === root.position.z)
    if (!seat) return
    const { id, mouse, keys } = seat.workstation
    const key = id + (arm.position.x < 0 ? 'R' : 'L')
    const stats = (touch[key] ??= { desk: Infinity, keys: Infinity, mouse: Infinity })
    return { seat, mouse, keys, stats }
  })
  for (const part of [mesh, ...mesh.children.filter((m) => m.isSkinnedMesh && m.visible)]) {
    const { index, drawRange, attributes } = part.geometry
    for (const i of new Set(index.array.subarray(0, drawRange.count))) {
      const tag = rig[attributes.skinIndex.getX(i)]
      if (!tag) continue
      const { seat, mouse, keys, stats } = tag
      const { x, y, z } = part.getVertexPosition(i, v)
      // The lower hand on the lap is entirely beneath the slab.
      if (y > 1.08 || y < 0.72 || !onTable(x, z)) continue
      const c = Math.cos(seat.a),
        s = Math.sin(seat.a)
      const u = (x - seat.x) * c - (z - seat.z) * s,
        f = (x - seat.x) * s + (z - seat.z) * c
      stats.desk = Math.min(stats.desk, y - 0.75)
      if (Math.abs(u - keys[0]) < 0.136 && Math.abs(f - keys[1]) < 0.054)
        stats.keys = Math.min(stats.keys, y - 0.7607)
      const r = ((u - mouse[0]) / 0.0285) ** 2 + ((f - mouse[1]) / 0.0535) ** 2
      if (r < 1) stats.mouse = Math.min(stats.mouse, y - 0.763 - 0.016 * Math.sqrt(1 - r))
    }
  }
}

for (const compact of [false, true]) {
  test(
    'Digital lab sleeves and hands clear the worktops and meet the controls, ' +
      (compact ? 'compact' : 'full'),
    () => {
      const people = visitors(compact),
        scene = new Scene(),
        eye = new PerspectiveCamera(60, 1, 0.028, 150)
      setViewpoint(eye, shot)
      eye.updateMatrixWorld(true)
      const contact = {}
      try {
        for (const t of [0, 0.63, 1.29, 2.68, 3.91, 5.5, 7.77, 10.36, 12.58, 16.96]) {
          people.update(scene, place, eye, t, true)
          const mesh = scene.children[0]
          mesh.updateMatrixWorld(true)
          sample(mesh, contact)
        }
      } finally {
        people.dispose()
      }
      for (const key of compact ? ['0R', '2R', '3R'] : ['0R', '2R', '3R', '7R'])
        assert.ok(contact[key]?.mouse < 0.005, key)
      for (const key of compact ? ['0L', '2L', '4L', '4R'] : ['0L', '2L', '4L', '4R', '5L', '5R'])
        assert.ok(contact[key]?.keys < 0.006, key)
      assert.ok(contact['3L']?.desk < 0.009)
      for (const [key, { desk, keys, mouse }] of Object.entries(contact)) {
        assert.ok(desk >= 0 && keys > -0.001 && mouse > -0.001, key + ' ' + [desk, keys, mouse].join(', '))
      }
    },
  )
}
