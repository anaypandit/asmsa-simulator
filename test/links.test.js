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
    for (const mode of ['aerial', 'map', 'scan', 'measure'])
      assert.deepEqual(readLink('#' + mode + '/' + destinations[site.id]), { mode, site })
  }
  for (const mode of ['map', 'aerial', 'tour', 'changes', 'scan', 'measure'])
    assert.deepEqual(readLink('#' + mode), { mode })
})

test('Dropped pin links preserve metre coordinates and reject malformed URLs', () => {
  const target = { id: -1, x: -71.625791, z: 10.256263 }
  const pin = readLink(new URL(destinationLink(target)).hash)
  assert.equal(pin.mode, 'pin')
  assert.deepEqual(readLink('#pin/-191/1'), { mode: 'pin', x: -191, z: 1 })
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
    '#pin/-398.01/1',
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

import { projects } from '../src/changes.js'
import { datum } from '../src/elevation.js'
import { facets } from '../src/roofs.js'

test('Construction links keep plans, estimated areas and legacy roofs out of the walk list', () => {
  assert.equal(new Set(projects.map((p) => p.code)).size, projects.length)
  for (const project of projects) {
    const hash = '#changes/' + project.code
    assert.deepEqual(readLink(hash), { mode: 'changes', project })
    assert.equal(readLink(hash + '/unexpected'), null)
    assert.equal(readLink('#visit/' + project.code), null)
    assert.ok(!sites.includes(project))
  }
  assert.equal(readLink('#changes/no-such-project'), null)
  assert.equal(readLink('#visit/hospital-steps').site, sites[10])
  assert.ok(readLink('#visit/hospital-steps').site.legacy)
  const hospital = readLink('#changes/hospital').project
  assert.deepEqual(
    hospital.shapes,
    facets
      .filter((f) => f.group.startsWith('Former '))
      .map((f) => f.vertices.map(([x, y, z]) => ({ x, y: y - datum, z }))),
  )
  for (const [name, n, elevation, sqft] of [
    ['wellness', 19, 721.75, 8002],
    ['woodshop', 4, 718.25, 4023],
  ]) {
    const p = readLink('#changes/' + name).project
    const [polygon] = p.shapes
    assert.equal(p.kind, 'Plan outline')
    assert.equal(polygon.length, n)
    assert.ok(polygon.every((v) => Math.abs(((v.y + datum) * 3937) / 1200 - elevation) < 0.001))
    const area = polygon.reduce((sum, v, i) => {
      const q = polygon[(i + 1) % n]
      return sum + v.x * q.z - v.z * q.x
    }, 0)
    assert.ok(Math.abs((Math.abs(area) / 2) * (3937 / 1200) ** 2 - sqft) < 5)
  }
})

import { orbitLink } from '../src/links.js'
import { framing, lens } from '../src/orbit.js'
test('Shared aerial angles keep the place, facing, layer and scan divider', () => {
  const pin = { id: -1, x: -166.2, z: 34.312, yaw: 0.682 }
  for (const site of [null, ...sites, ...projects, pin]) {
    for (const [width, h] of [
      [320, 568],
      [2560, 1080],
      [780, 360],
      [390, 844],
    ]) {
      const pose = framing(site, width / h, h)
      pose.yaw += Math.PI * 44
      const layer = site?.preview ? 'design' : site?.project ? 'outline' : 'clean'
      const light = 'Dusk'
      for (const split of [null, 0, 57, 100]) {
        const link = orbitLink({ site, pose, layer, light, split })
        const saved = readLink(new URL(link).hash)
        assert.ok(saved?.orbit, link)
        if (site === pin) assert.deepEqual(saved.pin, { x: pin.x, z: pin.z })
        else assert.equal(saved.site ?? saved.project ?? null, site)
        assert.equal(saved.mode, site?.project ? 'changes' : split == null ? 'aerial' : 'scan')
        assert.equal(saved.orbit.light, light)
        assert.equal(saved.orbit.layer, layer)
        assert.equal(saved.orbit.split, split)
        const l = lens(pose, width / h),
          fromLink = lens(saved.orbit.pose, width / h)
        assert.ok(Math.hypot(l.x - fromLink.x, l.y - fromLink.y, l.z - fromLink.z) < 0.002)
        assert.equal(orbitLink({ site, ...saved.orbit }), link)
      }
    }
  }
})
test('Unknown orbit targets, layers, camera values and URLs fail closed', () => {
  const valid = '#orbit/campus/0~0~0~0~528000~83000~Day~labels~off'
  assert.ok(readLink(valid))
  for (const [from, to] of [
    ['campus', 'no'],
    ['campus', 'wellness'],
    ['campus', 'pin~10~999999999'],
    ['campus', 'pin~10'],
    ['528000', '-3200'],
    ['528000', '999999999'],
    ['83000', '0'],
    ['83000', '3e5'],
    ['83000', '1.6'],
    ['83000', '99999999999'],
    ['Day', 'today'],
    ['labels', 'outline'],
    ['off', '-1'],
    ['off', '101'],
    ['off', ''],
    ['off', 'off~0'],
    ['off', 'off/b'],
  ]) {
    assert.equal(readLink(valid.replace(from, to)), null)
  }
})
