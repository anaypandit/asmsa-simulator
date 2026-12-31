import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { trees, flagpoles, blocked, surface } from '../src/campus.js'
import { ground } from '../src/elevation.js'
import { flagReturn } from '../src/path-stairs.js'
import { bedHeight, treeBeds, isLawnTree, lawnGeometry } from '../src/court-trees.js'
import { setViewpoint, viewpoints } from '../src/viewpoints.js'

test('Five beds follow their own measured rises over the grade on both graphics settings', () => {
  const stems = trees.filter(isLawnTree)
  assert.equal(stems.length, 5)
  assert.equal(Object.keys(treeBeds).length, stems.length)
  const rises = []
  for (const tree of stems) {
    const [x, z, , , c] = tree
    const h = bedHeight(c.name, 0)
    rises.push(h)
    assert.ok(h > 0 && h < 0.1)
    assert.ok(bedHeight(c.name, 0.35) < h)
    assert.ok(bedHeight(c.name, 0.68) < 0)
    for (const low of [true, false]) {
      const { beds } = lawnGeometry([tree], low)
      const p = beds.getAttribute('position')
      const normal = beds.getAttribute('normal')
      let inner = 0,
        borders = 0
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i),
          v = p.getZ(i),
          d = Math.hypot(u - x, v - z)
        assert.ok(Number.isFinite(normal.getX(i) + normal.getY(i) + normal.getZ(i)))
        const offset = p.getY(i) - ground(u, v)
        assert.ok(d < 0.95 && offset >= -0.09 && offset < h + 0.28)
        if (d < 0.098 && Math.abs(offset - h) < 0.015) inner++
        if (d > 0.53 && offset < 0) borders++
      }
      assert.ok(inner > 10 && borders > 5, c.name + ' edge and root')
      assert.ok(beds.index.count > 1000)
    }
  }
  assert.ok(Math.max(...rises) - Math.min(...rises) > 0.068)
})

test('The three shafts stand on the upper shelf and their visible tips match the school viewpoints', () => {
  for (const [x, z] of flagpoles) {
    assert.ok(z < flagReturn - 0.3)
    assert.ok(blocked(x, z))
    assert.ok(surface(x, z) > -0.09)
  }
  // Hand readings from B, C and D with a tolerance for indistinct finials.
  const camera = new PerspectiveCamera()
  for (const [name, w, marks] of [
    ['stairs', 1500, [[1134.4, 387.5]]],
    [
      'courtyard',
      1500,
      [
        [664.75, 620],
        [649.7, 598.2],
      ],
    ],
    [
      'clock',
      980,
      [
        [904.4, 305.8],
        [878.6, 280.5],
      ],
    ],
  ]) {
    const shot = viewpoints.find((p) => p.code === name)
    setViewpoint(camera, shot)
    camera.updateMatrixWorld()
    const h = (shot.lens[1] * w) / shot.lens[0]
    marks.forEach(([u, v], i) => {
      const [x, z, alt] = flagpoles[i]
      const tip = new Vector3(x, alt - 206 + 0.146, z).project(camera)
      const error = Math.hypot(((1 + tip.x) * w) / 2 - u, ((1 - tip.y) * h) / 2 - v)
      assert.ok(error < 12, name + ' finial ' + i + ' ' + error)
    })
  }
})
