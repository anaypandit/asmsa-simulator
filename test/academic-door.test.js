import test from 'node:test'
import assert from 'node:assert/strict'
import { Matrix4, MeshBasicMaterial, PerspectiveCamera, Scene, Vector3, Vector4 } from 'three'
import { academicEntrance, automaticOpening, thresholdView, alignThreshold } from '../src/automatic-door.js'
import { doorLayouts, entrancePreview, liveDoors } from '../src/interior/doors.js'
import { entrances, walkingDoor, crossingPoint } from '../src/interior/portals.js'
import { sliders, sliderLeaf } from '../src/interior/sliders.js'
import { atDoor, visit } from '../src/interior/visit.js'
import { radius } from '../src/interior/walking.js'
import { local } from '../src/layout.js'

const entry = entrances.find((e) => e.building.id === 'academic-building' && e.door.from === 'vestibule')
const inside = visit(entry.building, entry.door.from, null, entry)
const { model, nav } = inside
const outer = sliders(model).find((door) => door.d.automatic)
const inner = doorLayouts(model, nav).find((door) => door.d.storefront)
const { x, z, frame, travel, track, clear } = academicEntrance
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-5, a + ' vs ' + b)

test('2108A retains the exit, its side glazing and the separate hinged pair at 2108B', () => {
  assert.equal(outer.d.w, 2.24)
  assert.equal(outer.d.h, clear)
  assert.equal(inner.angle, Math.PI / 2)
  assert.deepEqual(inner.leaves, [-1, 1])
  close(z - inner.d.z, academicEntrance.depth)
  const panes = model.windows.filter((w) => w.room === 'vestibule' && w.z === z).sort((a, b) => a.x - b.x)
  assert.equal(panes.length, 3)
  close(panes[0].x - panes[0].w / 2, x - frame / 2)
  close(panes[2].x + panes[2].w / 2, x + frame / 2)
  for (const i of [0, 1]) close(panes[i].x + panes[i].w / 2, panes[i + 1].x - panes[i + 1].w / 2)
  const center = model.pieces.filter(
    (p) =>
      Math.abs(p.z - z) < 0.14 &&
      Math.abs(p.x - x) - p.w / 2 < travel &&
      p.y - p.h / 2 < 2.12 &&
      p.y + p.h / 2 > 0.07,
  )
  assert.deepEqual(
    center.map((p) => p.mat),
    ['view #fff opening'],
  )
  const action = atDoor({ ...inside, p: { x, z: z - 0.54, yaw: 0 } })
  assert.equal(action.kind, 'exit')
  assert.equal(action.label, 'Go outside')
  close(action.x, x)
  close(action.z, z - 0.54)
})

test('Each leaf travels behind the fixed glass without crossing the sill, header or brick', () => {
  for (const side of outer.leaves) {
    const parts = []
    sliderLeaf(outer, side, (u, y, v, w, h, d) => {
      const inset = side * u - w / 2
      assert.ok(inset >= 0 && inset + w + travel < frame / 2)
      assert.ok(v - d / 2 > 0.055 && v + d / 2 < 0.125)
      assert.ok(y + 0.003 - h / 2 > 0.023 && y + 0.003 + h / 2 < clear - 0.039)
      parts.push(inset)
    })
    assert.ok(Math.min(...parts) < 0.001)
  }
})

test('The projected storefront matches every live part on the first indoor frame', () => {
  const scene = new Scene()
  const mat = new MeshBasicMaterial()
  const materials = { find: () => ({ mat, color: mat.color }), aperture: { value: new Vector4() } }
  const sample = { floor: { rooms: [] }, openings: [outer.d, inner.d], pieces: [] }
  const live = liveDoors(scene, materials, sample, { doors: [inner] })
  const p = { x, z: z - 0.46 }
  live.update(p, { position: p }, 1 / 60, false)
  close(materials.aperture.value.w, travel)
  entrancePreview(sample)
  const matrices = []
  for (const mesh of scene.children)
    for (let i = 0; i < mesh.count; i++) {
      const matrix = new Matrix4()
      mesh.getMatrixAt(i, matrix)
      matrices.push(matrix)
    }
  for (const piece of sample.pieces) {
    const pos = new Vector3(piece.x, piece.y, piece.z)
    if (piece.slide) {
      close(z - pos.z, track)
      pos.x += piece.slide.dx
      pos.z += piece.slide.dz
    }
    const expected = new Matrix4()
      .makeRotationY(piece.a)
      .scale(new Vector3(piece.w, piece.h, piece.d))
      .setPosition(pos)
    const i = matrices.findIndex((m) =>
      m.elements.every((v, j) => Math.abs(v - expected.elements[j]) < 1e-5),
    )
    assert.ok(i >= 0, 'Unmatched ' + piece.mat + ' at ' + pos.toArray())
    matrices.splice(i, 1)
  }
  assert.equal(matrices.length, 0)
  const far = { x, z: z - 4.6 }
  for (let i = 0; i < 168; i++) live.update(far, { position: far }, 1 / 60, false)
  close(materials.aperture.value.w, 0)
  live.dispose()
  mat.dispose()
})

test('Either sensor finishes opening at rest, holds, closes, and reverses for a returning walker', () => {
  for (const sign of [-1, 1]) {
    const drive = {}
    const move = (d, dt = 1 / 60) => automaticOpening(drive, 0, d * sign, dt, false)
    assert.equal(move(3.5), 0)
    const first = move(2)
    assert.ok(first > 0 && first < 1)
    for (let i = 0; i < 67; i++) move(2)
    assert.equal(move(3.5, 1), 1)
    const closing = move(3.5, 0.2)
    assert.ok(closing > 0 && closing < 1)
    assert.ok(move(2) > closing)
    for (let i = 0; i < 171; i++) move(3.5)
    assert.equal(move(3.5), 0)
    assert.equal(move(sign < 0 ? 1.29 : 1.02, 0.09), 1)
    assert.equal(automaticOpening({ stroke: 0 }, 0, 2 * sign, 0.01, true), 1)
  }
})

test('The full approach remains walkable and the camera stays clear of the open leaves', () => {
  for (const offset of [-0.937, -0.45, 0, 0.45, 0.937]) {
    const a = crossingPoint(entry, offset, nav)
    const b = crossingPoint(entry, offset)
    const [u, v] = local(entry.building.axis, b.x, b.z)
    close(a.x, u)
    close(a.z, z - 0.46)
    close(v, z + 0.56)
    const leave = { ...a, z: z - 0.44, yaw: 0 }
    const enter = {
      x: b.x + 0.03 * Math.sin(entry.yaw),
      z: b.z + 0.03 * Math.cos(entry.yaw),
      yaw: entry.yaw,
    }
    close(walkingDoor(null, enter, 1, 0).offset, offset)
    close(walkingDoor(inside, leave, 1, 0).offset, offset)
    assert.equal(walkingDoor(null, { ...enter, jump: 0.2 }, 1, 0), null)
    assert.equal(walkingDoor(inside, leave, 0, 1), null)
    for (const d of [-0.44, 0.53]) {
      const camera = new PerspectiveCamera(75, 2.4, d < 0 ? 0.038 : 0.071, 184)
      camera.position.set(a.x, 1.62, z + d)
      const yaw = (d < 0 ? 0 : Math.PI) + 0.84
      camera.rotation.set(-0.33, yaw + Math.PI, 0, 'YXZ')
      alignThreshold(camera, thresholdView(a.x - x, d, yaw, 6, d < 0), 0, 0.425, 1.62, 0.76)
      camera.updateMatrixWorld()
      assert.ok(Math.abs(camera.position.x - x) + radius < travel)
      for (const i of [-1, 1])
        for (const j of [-1, 1])
          assert.ok((new Vector3(i, j, -1).unproject(camera).z - z) * Math.sign(d) > 0.006)
    }
  }
})
