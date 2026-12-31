import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Vector3 } from 'three'
import { blocked, surface } from '../src/campus.js'
import { cameraDistance, cameraRay } from '../src/camera.js'
import { districtBuildings } from '../src/skyline.js'
import { cedarSite, whittingtonSite } from '../src/district-sites.js'
import { shingle, entry, overhead, sash } from '../src/district-house-mesh.js'

const mesh = districtBuildings()
const { position, normal, envelope } = mesh.geometry.attributes

test('Steep roofs, dormer, garage, rear turret and cupola follow selected 2025 roof returns', () => {
  // Direct class-1 samples from USGS AR_Western_5_B24 passes 438
  // and 439 in the shared metre frame. These are fit checks. The
  // highest recorded return is just below the tip of the finial.
  const points = [
    [-80.922, -112.683, 3.62],
    [-82.222, -108.484, 1.03],
    [-75.59, -105.6, -2.8],
    [-72.69, -110.089, 3.24],
    [-65.685, -110.076, -2.37],
    [-61.435, -113.772, -3.55],
    [-71.785, -112.67, 0.78],
    [-70.388, -115.638, -3.4],
    [-64.745, -120.7, -0.94],
    [118.536, 134.689, 3.01],
    [109.054, 130.173, 1.34],
    [111.754, 126.852, 1.19],
    [112.943, 139.628, 1.1],
    [123.742, 139.504, 2.74],
    [116.34, 125.438, 3.92],
    [126.335, 133.353, 6.09],
    [131.505, 132.671, -4.02],
    [119.184, 125.831, -4.37],
  ]
  const ray = new Raycaster(new Vector3(), new Vector3(0, -1, 0))
  for (const [x, z, h] of points) {
    ray.ray.origin.set(x, 25, z)
    const hit = ray.intersectObject(mesh)[0]
    assert.ok(hit && hit.face.normal.y > 0, [x, z])
    assert.ok(Math.abs(hit.point.y - h) < 0.18, [x, z, h, hit.point.y])
  }
})

test('The Cedar openings face the road, and the Whittington lantern stays open between posts', () => {
  let custom = 0
  for (let i = 0; i < position.count; i += 3) {
    const kind = envelope.getW(i)
    if (kind < 7.5) continue
    custom++
    if (kind === shingle) assert.ok(normal.getY(i) > 0.1)
  }
  assert.ok(custom < 2900)
  function look(site, u, v, y, du, dv) {
    const [x, z] = site([u, v])
    const [a, b] = site([u + du, v + dv])
    const ray = new Raycaster(
      new Vector3(x, y, z),
      new Vector3(a - x, 0, b - z).normalize(),
      0,
      Math.hypot(du, dv),
    )
    const hit = ray.intersectObject(mesh)[0]
    return hit ? envelope.getW(hit.face.a) : null
  }
  for (const u of [-3.28, -1.08, 1.12, 3.32]) {
    assert.equal(look(cedarSite, u, 6, -0.33, 0, -2), sash)
  }
  assert.equal(look(cedarSite, 0.27, 6.3, -4.87, 0, -2.1), entry)
  assert.equal(look(cedarSite, 13.17, 7, -5.29, 0, -5), overhead)
  assert.equal(look(cedarSite, 16.98, 7, -5.29, 0, -5), sash)
  assert.equal(look(whittingtonSite, 1.83, 0, 2.55, -3.66, 0), null)
  assert.ok(look(whittingtonSite, 1.83, 0.493, 2.55, -3.66, 0))
})

test('Camera sweeps stop in front of the curved wall, porch and eaves seen from CIC', () => {
  const ray = new Raycaster()
  ray.far = 10
  let count = 0
  for (const x of [106.25, 109.75, 113.25, 116.25, 118.75, 121.25, 124.25, 125.75]) {
    const z = 119,
      target = new Vector3(x, surface(x, z) + 1.27, z)
    assert.ok(!blocked(x, z))
    for (const yaw of [Math.PI, Math.PI + 0.21, Math.PI - 0.21]) {
      for (const pitch of [0.095, 0.49, 0.81]) {
        const direction = cameraRay(yaw, pitch, new Vector3())
        ray.set(target, direction)
        const hit = ray.intersectObject(mesh)[0]
        if (!hit) continue
        const gap = cameraDistance(target, direction, 10)
        assert.ok(gap < hit.distance - 0.13, [x, yaw, pitch, gap, hit.distance])
        count++
      }
    }
  }
  assert.ok(count > 36)
})
