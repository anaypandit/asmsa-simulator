import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Euler, PerspectiveCamera, Scene, Vector3 } from 'three'
import { studioLights } from '../src/interior/studio-light.js'
import { visitors } from '../src/interior/visitors.js'
import { setViewpoint } from '../src/viewpoints.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'
import { triangleIndices } from '../src/interior/triangulate.js'
import { studioMarks } from '../tools/studio-landmarks.js'
import { roomProjection } from '../tools/room-projection.js'
import { checkFixtures } from '../tools/fixture-check.js'

const view = indoorViews.find((p) => p.code === 'studio')
assert.equal(view.url, 'https://www.flickr.com/photos/armathsciarts/53369348951/')
const { model, room, nav, p } = photoPlace(view)
const mine = (b) => b.room === room.id
const pieces = model.pieces.filter(mine)
const faces = model.polygons.filter(mine)

test('The CIC studio retains the wide view of the stand, softboxes, shelf and still life', () => {
  const fit = roomProjection(view.code, 1023, studioMarks)
  assert.equal(fit.n, 34)
  assert.equal(fit.w, 1023)
  assert.ok(fit.median < 1.8 && fit.maximum < 3.9, JSON.stringify(fit))
  assert.equal(view.pose[1], view.cameraHeight)
  assert.deepEqual([p.x, p.z], [view.pose[0], view.pose[2]])
})

test('A visitor can walk from the digital lab through the open doorway, past the tripod to the low lens and back', () => {
  const studio = nav.targets.get('fabrication')
  const digital = nav.targets.get('digital')
  const opening = model.openings.find((o) => o.to === 'fabrication' && o.from === 'digital')
  assert.ok(opening && opening.ajar > 0.9)
  for (const [x, z] of [
    [opening.x, opening.z],
    [-2.854, 0.239],
    [-3.549, 0.146],
    [-3.366, 1.681],
    [-3.832, 2.108],
    [-4.403, 3.372],
    [p.x, p.z],
    [-3.26, 3.875],
  ]) {
    assert.ok(nav.open(x, z), String([x, z]))
    assert.ok(nav.route(studio, { x, z }).length)
    assert.ok(nav.route({ x, z }, studio).length)
  }
  assert.ok(nav.route(digital, p).length)
  assert.ok(nav.route(p, digital).length)
  assert.ok(!nav.open(-2.9124, 0.7947))
  assert.ok(!nav.open(-3.29643, 2.94476))
})

test('Lamp stands, clips and vessels remain connected, with no degenerate custom faces', () => {
  const lampFaces = faces.filter((g) => g.mat === 'glow #fafcff')
  assert.equal(lampFaces.length, 2)
  for (const { vertices } of lampFaces) {
    assert.equal(vertices.length, 4)
    const pts = vertices.map((v) => new Vector3(...v))
    const widths = pts.map((v, i) => v.distanceTo(pts[(i + 1) % 4]))
    assert.ok(Math.abs(widths[0] - widths[2]) < 1e-6)
    assert.ok(Math.abs(widths[1] - widths[3]) < 1e-6)
    assert.ok(Math.abs(pts[1].clone().sub(pts[0]).dot(pts[3].clone().sub(pts[0]))) < 1e-6)
  }
  const desk = faces.find((g) => g.mat === '#383840')
  const dish = pieces.find((q) => q.kind === 'bowl')
  const paper = model.panels.find((q) => mine(q) && q.key === 'studio-paper')
  for (const [, y] of desk.vertices) {
    assert.ok(Math.abs(y - (dish.y - dish.h / 2)) < 1e-5)
    assert.ok(paper.y > y && paper.y - y < 0.001)
  }
  let triangles = 0
  for (const poly of faces) {
    const { vertices } = poly
    assert.ok(vertices.flat().every(Number.isFinite))
    const ind = triangleIndices(vertices)
    assert.equal(ind.length, vertices.length - 2)
    const v = vertices.map((a) => new Vector3(...a))
    for (const [i, j, k] of ind) {
      const a = v[j].clone().sub(v[i]),
        b = v[k].clone().sub(v[i])
      assert.ok(a.cross(b).length() > 1e-9)
      triangles++
    }
  }
  assert.ok(triangles < 5000)
  for (const k of pieces)
    assert.ok([k.x, k.y, k.z, k.w, k.h, k.d, k.a, k.pitch, k.roll].every(Number.isFinite))
  const { detached, buried, blocked } = checkFixtures(model)
  for (const group of [detached, buried, blocked]) assert.deepEqual(group, [])
})

test('Rectangular light reflections use the two diffusers and the tabletop panel', () => {
  const { value: rect } = studioLights(model, { Vector3, Euler })
  assert.equal(rect.length, 9)
  const lamps = faces.filter((q) => q.mat === 'glow #fafcff')
  for (const [i, { vertices }] of lamps.entries()) {
    const [p, u, v] = rect.slice(i * 3)
    for (const vertex of vertices) {
      const r = new Vector3(...vertex).sub(p)
      for (const dir of [u, v]) assert.ok(Math.abs(Math.abs(r.dot(dir)) - 1) < 1e-6)
    }
  }
  const led = pieces.find((q) => q.mat === 'glow #fff8ed')
  assert.ok(rect[6].distanceTo(led) < 1e-5)
  assert.ok(Math.abs(2 / rect[7].length() - led.w) < 1e-6)
  assert.ok(Math.abs(2 / rect[8].length() - led.h) < 1e-6)
})

test('Both camera grips touch the equipment and leave the pan handle clear', () => {
  const place = photoPlace(view)
  const eye = new PerspectiveCamera(60, 1, 0.028, 150)
  setViewpoint(eye, view)
  eye.updateMatrixWorld(true)
  const stand = model.seats.find((s) => s.style === 'operator')
  for (const seat of model.seats.filter(mine)) assert.ok(nav.open(seat.x, seat.z))
  const bodies = [
    pieces.find((q) => q.kind === 'soft' && q.w === 0.048 && q.d === 0.128),
    pieces.find((q) => q.kind === 'cylinder' && q.w === 0.122),
    pieces.find((q) => q.kind === 'cylinder' && q.w === 0.021 && q.h > 0.3 && q.z < 1 && q.y > 1.1),
  ].map((b) => ({ ...b, rot: new Euler(-b.pitch, -b.a, -b.roll, 'ZXY') }))
  const pos = new Vector3(),
    temp = new Vector3()
  for (const compact of [false, true]) {
    const scene = new Scene(),
      people = visitors(compact)
    try {
      for (const time of [0, 1.17, 3.12, 5.16, 7.44]) {
        people.update(scene, place, eye, time, true)
        const mesh = scene.children[0]
        mesh.updateMatrixWorld(true)
        const operator = mesh.skeleton.bones.map((b) => {
          while (b.parent !== mesh) b = b.parent
          return b.position.x === stand.x && b.position.z === stand.z
        })
        const best = [Infinity, Infinity, Infinity]
        for (const part of [mesh, ...mesh.children.filter((m) => m.isSkinnedMesh && m.visible)]) {
          const { index, attributes, drawRange } = part.geometry
          for (const i of new Set(index.array.subarray(0, drawRange.count))) {
            if (!operator[attributes.skinIndex.getX(i)]) continue
            part.getVertexPosition(i, pos)
            if (pos.y < 0.93 || pos.y > 1.51) continue
            for (let j = 0; j < bodies.length; j++) {
              const b = bodies[j]
              const { x, y, z } = temp.copy(pos).sub(b).applyEuler(b.rot)
              const side = j
                ? Math.hypot(x, z) - b.w / 2
                : Math.max(Math.abs(x) - b.w / 2, Math.abs(z) - b.d / 2)
              best[j] = Math.min(best[j], Math.max(side, Math.abs(y) - b.h / 2))
            }
          }
        }
        assert.ok(
          Math.abs(best[0]) < 0.002 && Math.abs(best[1]) < 0.002 && best[2] > 0.012,
          best.join(', '),
        )
      }
    } finally {
      people.dispose()
    }
  }
})
