import test from 'node:test'
import assert from 'node:assert/strict'
import { Object3D, Vector3 } from 'three'
import { trees, ground, surface, blocked, random } from '../src/campus.js'
import { canopy } from '../src/canopy.js'
import { bankCrown } from '../src/foliage.js'
import { scaffolds } from '../src/branches.js'
import { broadleafGeometry, limbGeometry, twigSprays } from '../src/broadleaf.js'
import { longBoughs } from '../src/long-boughs.js'
import { stripBoughs, bankCover } from '../src/brush.js'

function checkMesh(g) {
  const p = g.attributes.position
  for (const attr of Object.values(g.attributes)) {
    assert.equal(attr.count, p.count)
    assert.ok(attr.array.every(Number.isFinite))
  }
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3()
  const at = (v, i) => v.fromBufferAttribute(p, g.index?.getX(i) ?? i)
  const count = g.index?.count ?? p.count
  for (let i = 0; i < count; i += 3) {
    at(a, i)
    at(b, i + 1).sub(a)
    at(c, i + 2).sub(a)
    assert.ok(b.cross(c).lengthSq() > 1e-14)
  }
  return count / 3
}

const broad = trees.filter((t) =>
  /^(planter|pineCorner|plaza|plazaSide|plazaBed|island|service|flagBank)$/.test(t[4]?.name),
)
test('All 752 measured deciduous tips remain on the curved wood and clear the approaches', () => {
  assert.equal(broad.length, 8)
  assert.equal(
    broad.reduce((n, t) => n + t[4].clumps.length, 0),
    752,
  )
  for (const low of [false, true]) {
    const fans = {
      broadTips: broadleafGeometry(low),
      liftedTips: broadleafGeometry(low, 'lifted'),
      bankTips: broadleafGeometry(low, 'bank'),
    }
    for (const fan of Object.values(fans)) {
      const { count, triangles, keep } = fan.userData.fronds
      assert.equal(checkMesh(fan), count * triangles)
      assert.ok(keep > 0 && keep < count)
    }
    const matrix = new Object3D(),
      p = new Vector3(),
      end = new Vector3()
    let triangles = 0
    for (const tree of broad) {
      const [x, z, , , crown] = tree
      const base = ground(x, z)
      const attachments = scaffolds(tree).flatMap((g) => g.tips)
      assert.equal(attachments.length, crown.clumps.length)
      assert.ok(crown.clumps.every((t) => attachments.includes(t)))
      let min = Infinity,
        max = -Infinity
      function place(kind, u, y, v, w, h, d, a, pitch, roll) {
        matrix.position.set(u, y, v)
        matrix.rotation.set(pitch, a, roll, 'YXZ')
        matrix.scale.set(w, h, d)
        matrix.updateMatrix()
        const pos = fans[kind].attributes.position
        triangles += pos.count / 3
        for (let j = 0; j < pos.count; j++) {
          p.fromBufferAttribute(pos, j).applyMatrix4(matrix.matrix)
          min = Math.min(min, p.y)
          max = Math.max(max, p.y)
          if (p.y < base + 4 && p.y - surface(p.x, p.z) < 1.8)
            assert.ok(blocked(p.x, p.z, 0.24), crown.name + ' crosses a walk at eye level')
        }
      }
      const wood = limbGeometry(tree, low, (q, s, a) =>
        place('bankTips', q.x, q.y, q.z, s, s * 0.787, s, a, 0, 0),
      )
      triangles += checkMesh(wood)
      const vertices = wood.attributes.position
      let i = 0
      twigSprays(tree, low, (u, y, v, w, h, d, tint, a, pitch, roll, kind) => {
        assert.deepEqual([u, y, v], crown.clumps[i++].slice(0, 3))
        end.set(u, y, v)
        let closest = Infinity
        for (let j = 0; j < vertices.count; j++)
          closest = Math.min(closest, p.fromBufferAttribute(vertices, j).distanceToSquared(end))
        assert.ok(closest < 0.004 ** 2, crown.name + ' detached twig')
        place(kind, u, y, v, w, h, d, a, pitch, roll)
      })
      assert.equal(i, crown.clumps.length)
      assert.ok(max <= crown.peak && max > crown.peak - 0.03)
      if (crown.name === 'planter') assert.ok(min - base > 2.1 && min - base < 2.31)
      else assert.ok(min >= crown.low && min < crown.low + 0.36)
    }
    assert.ok(triangles < (low ? 72000 : 106000))
  }
})

test('The four pines and the pair across Pine Street retain each independent whorl', () => {
  const group = trees.filter((t) => /^(stand|overlook)/.test(t[4]?.name))
  assert.equal(group.length, 6)
  for (const low of [false, true])
    for (const tree of group) {
      const origins = [],
        ends = []
      longBoughs(
        {
          register(_, geometry) {
            checkMesh(geometry)
          },
          shape(kind, x, y, z) {
            if (kind === 'needles' || kind === 'bankTips') origins.push([x, y, z])
          },
          beam(_, end) {
            ends.push(end)
          },
        },
        tree,
        null,
        null,
        random(271),
        low,
      )
      assert.deepEqual(
        origins,
        tree[4].clumps.map((p) => p.slice(0, 3)),
      )
      for (const [x, y, z] of origins) assert.ok(ends.some(([u, v, w]) => u === x && v === y && w === z))
    }
})

test('The low branch survey behind parking has no new stems on passable ground', () => {
  const cover = bankCover().filter((c) => c.strip && c.clear && c.h > 2.52)
  const branches = stripBoughs()
  assert.equal(branches.length, 115)
  assert.equal(cover.length, branches.length)
  for (const [
    i,
    {
      center: [x, y, z],
      base,
      stem,
      width,
      height,
    },
  ] of branches.entries()) {
    if (stem) {
      assert.ok(blocked(x, z, 0.24))
      for (let j = 0; j < 16; j++) {
        const a = (Math.PI * j) / 8
        assert.ok(blocked(x + 0.054 * Math.cos(a), z + 0.054 * Math.sin(a), 0.24))
      }
    }
    assert.deepEqual([x, z], [cover[i].x, cover[i].z])
    assert.ok(Math.abs(y + height - base - cover[i].h) < 1e-8)
    assert.ok(width <= cover[i].r)
    for (let j = 0; j < 24; j++) {
      const a = (j * Math.PI) / 12
      assert.ok(y - height - surface(x + width * Math.cos(a), z + width * Math.sin(a)) > 1.88)
    }
  }
})

test('Trees above retaining walls and parking edges keep their measured crown centers and elevations', () => {
  const banks = trees.map((t) => [t, bankCrown(t)]).filter(([, b]) => b)
  assert.equal(banks.length, 18)
  assert.equal(banks.filter(([[, , h]]) => h < 11).length, 8)
  assert.equal(banks.filter(([, b]) => b.lane).length, 11)
  assert.equal(banks.filter(([[x, z], b]) => Math.hypot(x - b.x, z - b.z) > 0.01).length, 14)
  for (const [[x, z, h, r], b] of banks) {
    const top = surface(x, z) + h
    const peaks = canopy.filter(
      ([u, v, H, R]) => R === r && Math.hypot(u - x, v - z) < 3 && Math.abs(ground(u, v) + H - top) < 0.01,
    )
    assert.equal(peaks.length, 1)
    const [u, v, up] = peaks[0]
    assert.deepEqual([b.x, b.z], [u, v])
    assert.ok(Math.abs(b.peak - ground(u, v) - up) < 0.001)
    assert.ok(Math.abs(b.base + b.h - top) < 0.001)
    assert.ok(b.base >= surface(x, z) && b.h > 0)
  }
})
