import test from 'node:test'
import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { trees, ground, surface, blocked } from '../src/campus.js'
import { lawnGeometry, isLawnTree } from '../src/court-trees.js'
import { shrubGeometry } from '../src/court-shrubs.js'
import { nursery } from '../src/nursery.js'
import { viewpoints, setViewpoint } from '../src/viewpoints.js'

const lawn = trees.filter(isLawnTree)

function checkMesh(g) {
  const { position, normal, tangentAxis } = g.attributes
  for (const attr of Object.values(g.attributes)) {
    assert.equal(attr.count, position.count)
    assert.ok(attr.array.every(Number.isFinite))
  }
  const v = new Vector3()
  for (const attr of [normal, tangentAxis].filter(Boolean)) {
    for (let i = 0; i < attr.count; i++)
      assert.ok(Math.abs(v.fromBufferAttribute(attr, i).lengthSq() - 1) < 0.00001)
  }
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3()
  const point = (v, i) => v.fromBufferAttribute(position, g.index?.getX(i) ?? i)
  const count = g.index?.count ?? position.count
  for (let j = 0; j < count; j += 3) {
    point(a, j)
    point(b, j + 1).sub(a)
    point(c, j + 2).sub(a)
    assert.ok(b.cross(c).lengthSq() > 1e-14, 'zero-area triangle or missing vertex')
  }
  return count / 3
}

// A segment may clear at its lower ring and cross the walk before
// reaching the next. Slice the actual edges at standing head height.
function checkClearance(g, base) {
  const p = g.attributes.position,
    idx = g.index.array
  const a = new Vector3(),
    b = new Vector3()
  const limit = 1.8
  for (let i = 0; i < idx.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      a.fromBufferAttribute(p, idx[i + k])
      b.fromBufferAttribute(p, idx[i + ((k + 1) % 3)])
      if (a.y < base + 0.35 || a.y > base + limit + 0.13) continue
      const h = a.y - surface(a.x, a.z)
      if (h > limit) continue
      assert.ok(blocked(a.x, a.z), 'low limb in walking space')
      const y = b.y - surface(b.x, b.z)
      if (y > limit) {
        a.lerp(b, (limit - h) / (y - h))
        assert.ok(blocked(a.x, a.z), 'limb crosses walking space at head level')
      }
    }
  }
}

test('All five lawn trunks retain the sampled twig groups, visible heights and walking clearances', () => {
  assert.equal(lawn.length, 5)
  assert.equal(
    lawn.reduce((sum, t) => sum + t[4].clumps.length, 0),
    184,
  )
  for (const low of [false, true]) {
    let triangles = 0
    for (const tree of lawn) {
      const [x, z, , radius, crown] = tree
      const { trunks, leaves } = lawnGeometry([tree], low)
      triangles += checkMesh(trunks) + checkMesh(leaves)
      const p = trunks.attributes.position
      const base = ground(x, z)
      const tip = new Vector3(),
        v = new Vector3()
      for (const [u, y, w] of crown.clumps) {
        tip.set(u, y, w)
        let d = Infinity
        for (let i = 0; i < p.count; i++)
          d = Math.min(d, v.fromBufferAttribute(p, i).distanceToSquared(tip))
        assert.ok(d < 0.005 ** 2, crown.name + ' has a detached terminal twig')
      }
      checkClearance(trunks, base)
      leaves.computeBoundingBox()
      const { min, max } = leaves.boundingBox
      assert.ok(min.y >= crown.low && max.y <= crown.peak)
      assert.ok(max.y > crown.peak - 0.12)
      const a = leaves.attributes.position
      for (let i = 0; i < a.count; i++)
        assert.ok(Math.hypot(a.getX(i) - crown.cx, a.getZ(i) - crown.cz) < 1.65 * radius)
    }
    assert.ok(triangles < (low ? 30000 : 56000))
  }
})

// The first and last vertex on a section meet at the bark texture seam.
// Average only the unique points, independent of the number of sides.
function sections(g) {
  const { position, uv } = g.attributes
  const v = new Vector3()
  const centers = []
  for (let i = 0; i < position.count; ) {
    let end = i
    while (end + 1 < position.count && uv.getY(end + 1) === uv.getY(i)) end++
    if (end - i >= 3 && Math.abs(uv.getX(end) - uv.getX(i) - 1) < 1e-5) {
      const p = new Vector3()
      for (let j = i; j < end; j++) p.add(v.fromBufferAttribute(position, j))
      centers.push(p.divideScalar(end - i))
    }
    i = end + 1
  }
  return centers
}

test('The same lower fork follows the clock and stair photographs at both levels of detail', () => {
  const tree = lawn.find((t) => t[4].name === 'court4')
  const [x, z] = tree
  const root = new Vector3(x, ground(x, z), z)
  // Approximate pixel picks on school images C (980 px) and D (1500 px).
  // Compare relative to the foot since the retained campus coordinates and
  // the architectural camera fits still leave a small image offset.
  const refs = [
    [
      'clock',
      980,
      [
        [257, 515],
        [262, 441],
        [243, 417],
        [230, 365],
      ],
    ],
    [
      'stairs',
      1500,
      [
        [1152, 932],
        [1155, 854],
        [1166, 838],
        [1173, 793],
      ],
    ],
  ].map(([code, width, marks]) => {
    const shot = viewpoints.find((view) => view.code === code)
    const cam = new PerspectiveCamera()
    setViewpoint(cam, shot)
    cam.updateMatrixWorld()
    const height = (width * shot.lens[1]) / shot.lens[0]
    const project = (v) => {
      const p = v.clone().project(cam)
      return [(1 + p.x) * width * 0.5, (1 - p.y) * height * 0.5]
    }
    const [u, v] = project(root)
    assert.ok(Math.hypot(u - marks[0][0], v - marks[0][1]) < 15)
    return (p, j) => {
      const [a, b] = project(p)
      return Math.hypot(a - u - (marks[j][0] - marks[0][0]), b - v - (marks[j][1] - marks[0][1]))
    }
  })
  for (const low of [false, true]) {
    const rings = sections(lawnGeometry([tree], low).trunks)
    assert.ok(rings.some((p) => p.distanceTo(root) < 0.003))
    for (let j = 1; j <= 3; j++)
      assert.ok(
        rings.some((p) => refs.every((error) => error(p, j) < 6)),
        'fork mismatch at pick ' + j,
      )
  }
})

test('Courtyard hedges preserve the near and far sets of complete sprays and stay within the planted bed', () => {
  for (const low of [false, true]) {
    const original = {}
    nursery({ register: (name, geo) => (original[name] = geo) }, low)
    for (const upright of [false, true]) {
      const old = original[upright ? 'cedar' : 'bramble']
      old.computeBoundingBox()
      const prev = old.attributes.position
      let limit = 0
      for (let i = 0; i < prev.count; i++) limit = Math.max(limit, Math.hypot(prev.getX(i), prev.getZ(i)))
      const g = shrubGeometry(low, upright)
      const { count, keep, triangles } = g.userData.fronds
      assert.equal(checkMesh(g), count * triangles)
      assert.ok(keep > 0 && keep < count)
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        assert.ok(Math.hypot(p.getX(i), p.getZ(i)) <= limit)
        assert.ok(p.getY(i) <= old.boundingBox.max.y && p.getY(i) >= old.boundingBox.min.y)
      }
    }
  }
})
