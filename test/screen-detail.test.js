import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { terrainSectors, pixelsPerMetre, scatterDetail, plantDetail } from '../src/screen-detail.js'
import { nursery } from '../src/nursery.js'

function view(height = 900, zoom = 1, mirror = 0) {
  const camera = new T.PerspectiveCamera(60, 1.6, 0.05, 4000)
  camera.zoom = zoom
  camera.position.set(0, 0, 1)
  camera.updateMatrixWorld()
  camera.updateProjectionMatrix()
  const renderer = { domElement: { height }, getRenderTarget: () => (mirror ? { height: mirror } : null) }
  return [renderer, null, camera]
}

test('The terrain sectors retain every triangle and share normals and UVs across their edges', () => {
  const hill = new T.PlaneGeometry(130, 78, 13, 8)
  hill.rotateX(-Math.PI / 2)
  const p = hill.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, 3 * Math.sin(i * 0.173))
  hill.computeVertexNormals()
  const sectors = terrainSectors(hill, 43)
  assert.ok(sectors.length > 4)
  const seen = []
  const faces = (indices) => {
    const out = []
    for (let n = 0; n < indices.length; n += 3) out.push(indices.slice(n, n + 3).join('/'))
    return out.sort()
  }
  for (const g of sectors) {
    for (const key in hill.attributes) assert.equal(g.attributes[key], hill.attributes[key])
    assert.equal(g.index, sectors[0].index)
    const { start, count } = g.drawRange
    assert.equal(start, seen.length)
    assert.equal(count % 3, 0)
    for (let i = start; i < start + count; i++) {
      const v = new T.Vector3().fromBufferAttribute(p, g.index.array[i])
      assert.ok(g.boundingBox.containsPoint(v))
      assert.ok(g.boundingSphere.distanceToPoint(v) < 1e-6)
      seen.push(g.index.array[i])
    }
  }
  assert.deepEqual(faces(seen), faces(hill.index.array))
})

test('Lens zoom, the mirror target and the nearest depth control projected size', () => {
  const [r, , c] = view()
  const sphere = new T.Sphere(new T.Vector3(0, 0, -33), 4)
  const size = pixelsPerMetre(r, c, sphere)
  assert.ok(Math.abs(size - (450 * Math.sqrt(3)) / 30) < 1e-5)
  sphere.center.x = -14
  assert.equal(pixelsPerMetre(r, c, sphere), size)
  const [m, , z] = view(900, 2, 225)
  assert.equal(pixelsPerMetre(m, z, sphere), size / 2)
  const aerial = new T.OrthographicCamera(-15, 15, 10, -10)
  assert.equal(pixelsPerMetre(r, aerial, sphere), 45)
})

test('Distant gravel returns at telephoto scale and the next draw has the full instance buffer', () => {
  const stones = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 110)
  stones.position.z = -100
  stones.updateMatrixWorld()
  scatterDetail(stones, 0.2)
  function count(...args) {
    stones.onBeforeRender(...args)
    const n = stones.count
    stones.onAfterRender(...args)
    assert.equal(stones.count, 110)
    return n
  }
  const drawing = count(...view())
  assert.ok(drawing > 0 && drawing < 110)
  assert.equal(count(...view(900, 6)), 110)
  assert.equal(count(...view(900, 1, 120)), 0)
  assert.equal(count(...view()), drawing)
})

test('Plant details keep the complete core and share geometry between near and far beds', () => {
  for (const low of [false, true]) {
    const library = {}
    nursery({ register: (k, g) => (library[k] = g) }, low)
    for (const key of ['cedar', 'bramble', 'sedge']) {
      const geo = library[key]
      const { triangles, count, keep } = geo.userData.fronds
      const core = geo.attributes.position.count / 3 - triangles * count
      assert.equal(core, key === 'sedge' ? 0 : low ? 80 : 192)
      const bed = new T.InstancedMesh(geo, new T.MeshBasicMaterial(), 1)
      plantDetail(bed, [[new T.Matrix4()]])
      function draw(d, zoom = 1) {
        bed.position.z = -d
        bed.updateMatrixWorld()
        const args = view(900, zoom)
        bed.onBeforeRender(...args)
        const size = geo.drawRange.count / 3
        bed.onAfterRender(...args)
        assert.equal(geo.drawRange.count, Infinity)
        return size
      }
      assert.equal(draw(227), core + keep * triangles)
      assert.equal(draw(5), geo.attributes.position.count / 3)
      assert.equal(draw(100, 8), draw(5))
      assert.ok(draw(32) > draw(75))
    }
  }
})
