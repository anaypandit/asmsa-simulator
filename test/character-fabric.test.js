import test from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial, Vector3, PerspectiveCamera, Scene } from 'three'
import { tailor } from '../src/character-mesh.js'
import { shirt } from '../src/character-clothes.js'
import { skeleton } from '../src/character-rig.js'
import { peopleLight } from '../src/interior/people-light.js'
import { visitors } from '../src/interior/visitors.js'
import { setViewpoint } from '../src/viewpoints.js'
import { indoorViews, photoPlace } from '../src/interior/viewpoints.js'

// Remove all the opposite triangle sides within each panel. An edge
// left on the sleeve must have a partner on the body, even mid-gesture.
function edges(g) {
  const open = new Map(),
    tri = g.index.array
  for (let i = 0; i < tri.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = tri[i + j],
        b = tri[i + ((j + 1) % 3)]
      if (!open.delete(b + '/' + a)) open.set(a + '/' + b, [a, b])
    }
  }
  return Array.from(open.values())
}

test('Both seams of the cotton and fleece tops stay joined through a raised-arm pose', () => {
  for (const short of [true, false]) {
    const fabric = tailor(),
      rig = skeleton(fabric)
    shirt({ ...fabric, visitor: true }, rig, {
      Jacket: '#8d342c',
      Skin: { finish: 1, color: '#fff' },
      short,
    })
    const { mesh } = fabric.finish(new MeshBasicMaterial())
    const outline = edges(mesh.geometry)
    const { finish, position, normal } = mesh.geometry.attributes
    assert.equal(outline.length, 64)
    const start = new Vector3(),
      end = new Vector3()
    const hash = (i) => start.fromBufferAttribute(position, i).toArray().join(',')
    const chest = new Map(outline.filter(([a]) => finish.getX(a) === 5).map(([a, b]) => [hash(a), [a, b]]))
    const sleeves = outline.filter(([a]) => finish.getX(a) === 7)
    assert.equal(chest.size, 32)
    assert.equal(sleeves.length, 32)
    for (let k = 0; k <= 16; k++) {
      for (const { s, arm, elbow } of rig.sides) {
        arm.rotation.set((-1.35 * k) / 16, 0.05 * s, (k / 16) * s * 1.191)
        elbow.rotation.x = -0.955
      }
      mesh.updateMatrixWorld(true)
      for (const [i, j] of sleeves) {
        const [a, b] = chest.get(hash(j))
        assert.equal(hash(i), hash(b))
        assert.ok(start.fromBufferAttribute(normal, i).dot(end.fromBufferAttribute(normal, b)) > 0.999)
        mesh.getVertexPosition(a, start)
        mesh.getVertexPosition(j, end)
        assert.ok(start.distanceTo(end) < 1e-6)
      }
    }
    mesh.geometry.dispose()
    mesh.material.dispose()
    mesh.skeleton.dispose()
  }
})

test('Safety lenses follow the head, change reflections with the room, and leave with the activity', () => {
  for (const compact of [false, true]) {
    const scene = new Scene(),
      eye = new PerspectiveCamera(62, 1.5, 0.038, 184)
    const light = peopleLight(),
      crowd = visitors(compact, light)
    let releases = 0,
      disposed = 0,
      geometry
    for (const [code, count] of [
      ['chemistry', 2],
      ['motion', 1],
      ['study', 0],
      ['chemistry', 2],
    ]) {
      const shot = indoorViews.find((v) => v.code === code)
      const place = photoPlace(shot)
      const floor = { interiorDay: { value: 1 } }
      if (code === 'motion') floor.benchPanes = { value: [{}] }
      else if (code === 'chemistry') floor.labMap = { value: {} }
      light.use(floor)
      setViewpoint(eye, shot)
      crowd.update(scene, place, eye, 2, true)
      scene.updateMatrixWorld(true)
      const lenses = []
      scene.traverseVisible((o) => {
        if (o.name === 'Goggle lenses') lenses.push(o)
      })
      assert.equal(lenses.length, count)
      if (!count) continue
      const mat = lenses[0].material
      if (!geometry) {
        geometry = lenses[0].geometry
        geometry.addEventListener('dispose', () => disposed++)
      }
      assert.equal(mat.uniforms, floor)
      mat.addEventListener('dispose', () => releases++)
      for (const mesh of lenses) {
        assert.equal(mesh.parent.name, 'Head')
        assert.equal(mesh.material, mat)
        assert.equal(mesh.geometry, geometry)
        assert.ok(mesh.material.transparent && !mesh.material.depthWrite)
      }
      crowd.update(scene, place, eye, 3, true)
      assert.equal(scene.getObjectByName('Goggle lenses')?.material, mat)
    }
    crowd.update(scene, {}, eye, 0, false)
    assert.ok(!scene.getObjectByName('Goggle lenses'))
    assert.equal(releases, 3)
    crowd.dispose()
    assert.equal(disposed, 1)
  }
})
