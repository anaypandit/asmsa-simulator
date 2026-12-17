import test from 'node:test'
import assert from 'node:assert/strict'
import { sites } from '../src/campus.js'
import { destinationLink, readLink, destinations } from '../src/links.js'

test('A permanent link opens each distinct named landmark', () => {
  assert.equal(new Set(destinations).size, sites.length)
  for (const site of sites) {
    const url = new URL(destinationLink(site))
    assert.equal(url.host, 'anaypandit.github.io')
    assert.equal(url.pathname, '/asmsa-simulator/')
    assert.deepEqual(readLink(url.hash), { mode: 'visit', site })
    for (const mode of ['aerial', 'map', 'scan'])
      assert.deepEqual(readLink('#' + mode + '/' + destinations[site.id]), { mode, site })
  }
  for (const mode of ['map', 'aerial', 'tour', 'changes', 'scan'])
    assert.deepEqual(readLink('#' + mode), { mode })
})

test('Dropped pin links preserve metre coordinates and reject malformed URLs', () => {
  const target = { id: -1, x: -71.625791, z: 10.256263 }
  const pin = readLink(new URL(destinationLink(target)).hash)
  assert.equal(pin.mode, 'pin')
  assert.ok(Math.hypot(pin.x - target.x, pin.z - target.z) < 0.0001)
  for (const value of [
    '#',
    '',
    '#aerial/invalid',
    '#map/cic/extra',
    '#pin/1/0/0',
    '#pin//0',
    '#pin/0/NaN',
    '#pin/1e08/-4',
    '#pin/-191/1',
    '#pin/5/401',
    '#visit/0',
    '#visit/<script>',
    '#license',
  ]) {
    assert.equal(readLink(value), null)
  }
})

import { surface } from '../src/campus.js'
import { arrivalHeading, cameraDistance, cameraRay } from '../src/camera.js'

test('A pin on either upper stair landing opens toward the quad, clear of the closed door', () => {
  for (const z of [-6.5, 6.5]) {
    const x = -8.451
    const eye = { x, z, y: surface(x, z) + 1.62 }
    const look = arrivalHeading(x, z, Math.atan2(-5 - x, -z))
    assert.ok(Math.sin(look) > 0.9)
    assert.ok(cameraDistance(eye, cameraRay(look + Math.PI, 0.035), 7) > 5)
  }
  assert.equal(arrivalHeading(33.38, 0, -Math.PI / 2), -Math.PI / 2)
})
