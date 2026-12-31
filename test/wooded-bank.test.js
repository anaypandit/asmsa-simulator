import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { blocked, ground, surface, trees } from '../src/campus.js'
import { inflate } from '../src/elevation.js'
import { profile, midCover } from '../src/brush-data.js'
import { bankLayers, bankMat, vineColumns } from '../src/wooded-bank.js'
import { sidewalkOffset, pineCurb } from '../src/pine-street.js'
import { foliage } from '../src/foliage.js'

test('The March branch grid keeps its measured cells, heights and echo counts', () => {
  const [x0, z0, y0, pitch, nx, nz, ny] = profile
  const n = nx * nz * ny
  const data = inflate(midCover)
  assert.equal(data.length, 2 * n)
  assert.equal(data.subarray(n).filter(Boolean).length, 4096)
  const layers = bankLayers()
  const indices = new Set()
  for (const { x, y, z, h, count, host, strip } of layers) {
    const col = Math.floor((x - x0) / pitch)
    const row = Math.floor((z - z0) / pitch)
    const layer = Math.floor((h - y0) / pitch)
    const i = (layer * nz + row) * nx + col
    indices.add(i)
    const bin = (value, start) => (((value - start) * 16) / pitch) % 16
    assert.equal(bin(x, x0), (data[i] & 15) + 0.5)
    assert.equal(bin(z, z0), (data[i] >> 4) + 0.5)
    assert.ok(Math.abs(bin(h, y0) - (data[i + n] & 15) - 0.5) < 1e-8)
    assert.equal(count, data[i + n] >> 4)
    assert.ok(count >= 3 && count <= 15)
    assert.equal(y, ground(x, z) + h)
    if (host) {
      assert.ok(h >= 5.6 && h < 13.6)
      assert.ok(y < ground(host[0], host[1]) + host[2])
      assert.ok(Math.hypot(x - host[0], z - host[1]) <= 1.35 * host[3])
    } else {
      assert.ok(h > 0.53 && h < 5.6)
      assert.ok(!strip && blocked(x, z, 0.19))
    }
  }
  assert.equal(indices.size, layers.length)
  assert.ok(layers.length > 3700 && layers.filter((t) => t.strip).length > 350)
  for (const { x, z, h, width } of bankMat()) {
    assert.ok(h > 0 && h <= 1.53)
    assert.ok(blocked(x, z, 0.2))
    assert.ok(sidewalkOffset(x, z) - 1.42 * width > 0.975)
  }
  const vines = vineColumns()
  assert.ok(vines.length > 8)
  for (const [[x, , z], ...points] of vines) {
    assert.ok(trees.some((tree) => tree[0] === x && tree[1] === z))
    assert.equal(points.length, 3)
    for (const [u, , v] of points) assert.ok(Math.hypot(x - u, z - v) < 2.4)
  }
})

function checkMesh(g) {
  const p = g.attributes.position
  for (const attr of Object.values(g.attributes)) {
    assert.equal(attr.count, p.count)
    assert.ok(attr.array.every(Number.isFinite))
  }
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3()
  const at = (v, i) => v.fromBufferAttribute(p, g.index?.getX(i) ?? i)
  const n = g.index?.count ?? p.count
  for (let i = 0; i < n; i += 3) {
    at(a, i)
    at(b, i + 1).sub(a)
    at(c, i + 2).sub(a)
    assert.ok(b.cross(c).lengthSq() > 1e-14)
  }
  return n / 3
}

test('Full and compact plants preserve the whorls, shoulder and upper parking clearance', (t) => {
  // Record the real plant batches before upload. Painting the textures is
  // immaterial to the geometry, so the test needs neither WebGL nor a DOM.
  const document = globalThis.document
  const ctx = new Proxy({}, { get: () => () => {} })
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
  t.after(() => {
    if (document) globalThis.document = document
    else delete globalThis.document
  })
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const tips = new Map()
  for (const [, , , , crown] of trees)
    if (crown?.name.startsWith('stand')) for (const p of crown.clumps) tips.set(p.slice(0, 3).join(), crown)
  const upper = new Map(
    bankLayers()
      .filter((t) => t.host)
      .map((t) => [[t.x, t.y, t.z].join(), t.host]),
  )
  const shapes = new Set(['needles', 'canes', 'vineEnds', 'bankVines', 'cutRoots', 'hedgeShoot'])
  const matrix = new T.Object3D(),
    p = new T.Vector3()
  const anchors = []
  for (const low of [false, true]) {
    const models = new Map()
    const centers = new Set(),
      whorls = new Set()
    let count = 0
    foliage(
      {
        flush() {},
        beam() {},
        register(name, g) {
          if (!shapes.has(name)) return
          models.set(name, { g, triangles: checkMesh(g) })
        },
        shape(name, x, y, z, w, h, d, color, yaw, material, pitch = 0, roll = 0) {
          if (!shapes.has(name)) return
          const { g, triangles } = models.get(name)
          count += triangles
          const key = [x, y, z].join()
          const host = name === 'bankVines' && upper.get(key)
          const crown = name === 'needles' && tips.get(key)
          if (host) centers.add(key)
          if (crown) whorls.add(key)
          matrix.position.set(x, y, z)
          matrix.rotation.set(pitch, yaw, roll, 'YXZ')
          matrix.scale.set(w, h, d)
          matrix.updateMatrix()
          for (let i = 0; i < g.attributes.position.count; i++) {
            p.fromBufferAttribute(g.attributes.position, i).applyMatrix4(matrix.matrix)
            if (crown) assert.ok(p.y <= crown.peak && p.y >= crown.low)
            if (host) {
              assert.ok(p.y <= ground(host[0], host[1]) + host[2])
              if (host[4]) assert.ok(p.y >= host[4].low)
            }
            if (p.z >= 50 && p.x < pineCurb[0][0]) {
              // Outside the west end of the surveyed sidewalk, the line
              // from sidewalkOffset is an extrapolation. Test headroom.
              assert.ok(p.y - surface(p.x, p.z) > 2.225 || blocked(p.x, p.z, 0.19))
            } else if (p.z >= 50) {
              const gap = sidewalkOffset(p.x, p.z)
              assert.ok(gap > 0)
              if (gap < 0.975) assert.ok(name === 'cutRoots' && p.y - surface(p.x, p.z) < 0.053)
            } else if (p.y - surface(p.x, p.z) < 2.225) assert.ok(blocked(p.x, p.z, 0.19))
          }
        },
      },
      low,
    )
    assert.equal(models.size, shapes.size)
    assert.ok(count < (low ? 101000 : 156000))
    assert.equal(whorls.size, tips.size)
    assert.ok(centers.size > 2500)
    anchors.push(centers)
  }
  assert.deepEqual(anchors[0], anchors[1])
})
