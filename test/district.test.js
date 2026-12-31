import test from 'node:test'
import assert from 'node:assert/strict'
import { FrontSide, Raycaster, ShapeUtils, Vector2, Vector3 } from 'three'
import { districtBuildings } from '../src/skyline.js'
import { localHouse } from '../src/district-houses.js'
import { outlines } from '../src/skyline-data.js'
import { border, cedarCover } from '../src/valley.js'
import { halfDepth, hillLeft, valley, valleyX } from '../src/elevation.js'
import { northLimit, widths } from '../src/grounds.js'
import { replacesRoof } from '../src/upland.js'

const area = (foot) => Math.abs(ShapeUtils.area(foot.map((p) => new Vector2(...p))))

test('District walls face out, roofs face up, and the original ground coverage survives ridge cuts', () => {
  const mesh = districtBuildings()
  const { position, normal, envelope } = mesh.geometry.attributes
  assert.equal(mesh.material.side, FrontSide)
  assert.ok(mesh.receiveShadow && mesh.castShadow)
  assert.ok(position.count / 3 < 7350)
  for (const attr of Object.values(mesh.geometry.attributes)) {
    assert.equal(attr.count, position.count)
    assert.ok(attr.array.every(Number.isFinite))
  }
  let roofArea = 0,
    ordinary = 0
  const at = (i) => new Vector3().fromBufferAttribute(position, i)
  for (let i = 0; i < position.count; i += 3) {
    const a = at(i),
      cross = at(i + 1)
        .sub(a)
        .cross(at(i + 2).sub(a))
    const n = new Vector3().fromBufferAttribute(normal, i)
    assert.ok(Math.abs(n.length() - 1) < 0.000001)
    // The two near houses have overhangs and overlapping hipped
    // roofs, checked against the laser samples in district-houses.
    if (envelope.getW(i) > 7.5) continue
    ordinary++
    if (envelope.getW(i) < 0) {
      assert.ok(cross.y > 0 && n.y > 0)
      roofArea += cross.y * 0.5
    } else assert.ok(Math.abs(n.y) < 0.000001)
  }
  assert.ok(ordinary < 4450)
  const district = outlines.filter((row) => !replacesRoof(row[6]))
  assert.equal(district.length, 119)
  const active = district.filter((row) => !localHouse(row))
  assert.equal(active.length, 117)
  assert.ok(Math.abs(roofArea - active.reduce((n, row) => n + area(row[6]), 0)) < 0.1)
  // Shoot inwards from just in front of a clockwise wall on each
  // envelope. Back-facing or missing walls fail independently of area.
  const ray = new Raycaster()
  ray.far = 0.12
  for (const [, , , , , , foot] of active) {
    const [[a, b], [u, v]] = foot
    const x = (a + u) / 2,
      z = (b + v) / 2
    const dir = new Vector3(v - b, 0, a - u).normalize()
    ray.set(new Vector3(x, valley(x, z) + 0.25, z).addScaledVector(dir, -0.065), dir)
    assert.ok(
      ray.intersectObject(mesh).some((hit) => Math.abs(hit.distance - 0.065) < 0.001),
      [x, z],
    )
  }
})

test('Cedar ground tints stay behind the far sidewalk at both texture densities', (t) => {
  for (const ring of cedarCover) for (const [x, z] of ring) assert.ok(z < northLimit(x) - widths[1] - 2)
  const context = {
    drawImage() {},
    getImageData(_x, _y, w, h) {
      return { data: new Uint8ClampedArray(4 * w * h) }
    },
    putImageData(image) {
      this.image = image
    },
  }
  const canvas = { getContext: () => context }
  const before = globalThis.document
  t.after(() => {
    if (before === undefined) delete globalThis.document
    else globalThis.document = before
  })
  globalThis.document = { createElement: () => canvas }
  for (const k of [1, 2]) {
    const layer = border(context, { width: 2 * valleyX * k })
    const alpha = (x, z) =>
      context.image.data[
        4 * (Math.floor((x - hillLeft) * k) + layer.width * Math.floor((z + halfDepth) * k)) + 3
      ]
    for (let x = -168; x <= 104; x += 4) {
      const far = northLimit(x) - widths[1]
      assert.equal(alpha(x, far - 1.55), 0)
      assert.equal(alpha(x, far - 4.5), 255)
    }
  }
})
