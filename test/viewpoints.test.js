import assert from 'node:assert/strict'
import test from 'node:test'
import { PerspectiveCamera, Vector3 } from 'three'
import { viewpoints, setViewpoint } from '../src/viewpoints.js'
import { previews } from '../src/preview-data.js'
import { viewpointLink, readLink } from '../src/links.js'
import { sites, blocked, surface } from '../src/campus.js'
import { navigatorTo } from '../src/route.js'

test('Every photo link identifies a static reference and a reachable place to walk', () => {
  assert.equal(new Set(viewpoints.map((v) => v.code)).size, 8)
  assert.deepEqual(Object.keys(previews).sort(), viewpoints.map((v) => v.code).sort())
  assert.equal(readLink('#view').shot, viewpoints[0])
  for (const hash of [
    '#view/',
    '#view/__proto__',
    '#view/clock/more',
    '#view/https://other.test/',
    '#view/wrong',
  ])
    assert.equal(readLink(hash), null)
  for (const shot of viewpoints) {
    assert.deepEqual(readLink(new URL(viewpointLink(shot)).hash), { mode: 'view', shot })
    const source = new URL(shot.url)
    assert.equal(source.protocol, 'https:')
    assert.ok(['www.asmsa.org', 'blog.mcelroymetal.com'].includes(source.host))
    const bytes = Buffer.from(previews[shot.code], 'base64')
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
    const [x, y, z] = shot.pose
    const here = shot.walk ? { x, z } : sites[shot.site]
    assert.equal(blocked(here.x, here.z, 0.8), false, shot.code)
    assert.ok(navigatorTo(sites[shot.site])(here).length)
    if (shot.walk) assert.ok(y - surface(x, z) > 1.2 && y - surface(x, z) < 2.25)
  }
})

test('Photo framing projects the optical axis to the fitted principal point, including zoom and pan', () => {
  const camera = new PerspectiveCamera(46, 1, 0.08, 3200)
  for (const shot of viewpoints) {
    const [w, h, , cx, cy] = shot.lens
    for (const crop of [
      { scale: 1, u: 0.5, v: 0.5 },
      { scale: 2, u: 0.28, v: 0.39 },
    ]) {
      const { scale, u, v } = crop
      setViewpoint(camera, shot, crop)
      camera.updateMatrixWorld()
      const focus = new Vector3(0, 0, -31).applyMatrix4(camera.matrixWorld).project(camera)
      assert.ok(Math.abs(focus.x - 2 * (cx / w - u) * scale) < 1e-9)
      assert.ok(Math.abs(focus.y + 2 * (cy / h - v) * scale) < 1e-9)
      assert.ok(Math.abs(camera.aspect - w / h) < 1e-9)
    }
  }
})
