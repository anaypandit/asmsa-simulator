import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { basinGeometry, tapGeometry } from '../src/interior/basin.js'
import { directory } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'

test('A basin has a lip, a recessed well and a closed underside, with all normals facing out', () => {
  const g = basinGeometry()
  const m = new T.Mesh(g, new T.MeshBasicMaterial())
  const hit = (x, y, z) => {
    const list = new T.Raycaster(
      new T.Vector3(x, y, z),
      new T.Vector3(0, -Math.sign(y), 0),
    ).intersectObject(m)
    assert.ok(list.length)
    return list[0]
  }
  const rim = hit(0.466, 2, 0.01),
    floor = hit(0.02, 2, 0.076),
    back = hit(0.02, -2, 0.076)
  assert.ok(rim.point.y > 0.49 && rim.normal.y > 0.94)
  assert.ok(Math.abs(floor.point.y + 0.452) < 0.00001 && floor.normal.y > 0.99)
  assert.ok(Math.abs(back.point.y + 0.5) < 0.00001 && back.normal.y < -0.99)
  const edges = new Map(),
    triangles = g.index.array
  for (let i = 0; i < triangles.length; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = triangles[i + j],
        b = triangles[i + ((j + 1) % 3)]
      const key = Math.min(a, b) + ',' + Math.max(a, b)
      edges.set(key, (edges.get(key) || 0) + (a < b ? 1 : -1))
    }
  }
  assert.ok([...edges.values()].every((n) => n === 0))
  m.material.dispose()
  for (const part of [g, tapGeometry()]) {
    part.computeBoundingBox()
    for (const key of ['x', 'y', 'z']) {
      assert.ok(part.boundingBox.max[key] <= 0.501 && part.boundingBox.min[key] >= -0.501)
    }
    for (const key of ['position', 'normal', 'uv'])
      assert.ok(part.attributes[key].array.every(Number.isFinite))
    part.dispose()
  }
})
test('Every recessed sink is supported around the rim and clear through the depth of the well', () => {
  let count = 0
  const data = []
  const shape = tapGeometry(),
    verts = shape.attributes.position
  for (const b of directory)
    for (const f of b.floors) {
      const model = populate(f)
      for (const q of model.pieces.filter((p) => p.kind === 'basin')) {
        count++
        const message = b.id + ' · ' + q.room
        const c = Math.cos(q.a),
          s = Math.sin(q.a)
        const top = q.y + 0.431 * q.h
        const ring = model.pieces.filter(
          (p) => p.room === q.room && p.kind === 'box' && !p.pitch && !p.roll,
        )
        const at = (x, y, z) => {
          const u = q.x + x * c + z * s,
            v = q.z - x * s + z * c
          return ring.find((p) => {
            if (Math.abs(y - p.y) > p.h / 2 + 0.000001) return false
            const dx = u - p.x,
              dz = v - p.z
            const t = Math.sin(p.a),
              r = Math.cos(p.a)
            return (
              Math.abs(dx * r - dz * t) < p.w / 2 + 0.000001 &&
              Math.abs(dx * t + dz * r) < p.d / 2 + 0.000001
            )
          })
        }
        let supported = 0
        for (const side of [-1, 1])
          for (const j of [-0.213, 0, 0.213]) {
            if (at(q.w * side * 0.462, top - 0.0001, q.d * j)) supported++
            if (at(q.w * j, top - 0.0001, q.d * side * 0.457)) supported++
          }
        for (let row of [-0.31, 0, 0.31])
          for (let col of [-0.26, 0, 0.26])
            for (let h of [-0.305, 0, 0.304]) {
              let q0 = at(row * q.w, q.y + q.h * h, col * q.d)
              assert.equal(q0, undefined, message + ' has a solid inside the bowl')
            }
        assert.equal(supported, 12, message + ' has an unsupported edge')
        if (q.w < 0.5) assert.ok(q.d < 0.35, message)
        const swivel = q.room === 'a3-art'
        const taps = model.pieces.filter((p) => p.room === q.room && p.kind === 'spout')
        if (swivel) assert.equal(taps.length, 1, message)
        const pipe = swivel ? taps[0] : taps.find((p) => Math.hypot(q.x - p.x, q.z - p.z) < 0.25)
        assert.ok(pipe, message)
        assert.ok(Math.abs(pipe.y - 0.5 * pipe.h - top) < 0.0001, message)
        // Check every vertex, including the return at the back of each faucet.
        const dx = pipe.x - q.x,
          dz = pipe.z - q.z
        const z0 = dx * s + dz * c
        let x0 = dx * c - dz * s,
          angle = pipe.a - q.a
        if (swivel) {
          // Swing the studio mixer around its stem toward each bowl.
          // The tap shape has a 197 mm reach in a 227 mm deep envelope.
          const half = (0.0985 / 0.227) * pipe.d
          const stem = x0 - half * Math.sin(angle)
          angle = -Math.sign(stem) * Math.abs(angle)
          x0 = stem + half * Math.sin(angle)
          assert.ok(Math.abs(x0 + half * Math.sin(angle)) < 0.36 * q.w, message)
          assert.ok(Math.abs(z0 + half * Math.cos(angle)) < 0.34 * q.d, message)
        } else if (q.room === 'a2-chemistry-7' && q.d === 0.173) {
          // A diagonal tap sits behind the near edge of the narrow
          // trough. Its outlet must be over the well, not the flange.
          const reach = (0.0985 / 0.227) * pipe.d
          assert.ok(Math.abs(x0 - reach * Math.sin(angle)) > 0.4 * q.w)
          assert.ok(Math.abs(z0 - reach * Math.cos(angle)) > 0.6 * q.d)
          assert.ok(Math.abs(x0 + reach * Math.sin(angle)) < 0.34 * q.w)
          assert.ok(Math.abs(z0 + reach * Math.cos(angle)) < 0.31 * q.d)
        } else assert.ok(Math.abs(x0) < 0.00001 && Math.abs(angle) < 0.00001, message)
        const cos = Math.cos(angle),
          sin = Math.sin(angle)
        for (let j = 0; j < verts.count; j++) {
          const u = verts.getX(j) * pipe.w,
            v = verts.getZ(j) * pipe.d
          const x = x0 + u * cos + v * sin
          const z = z0 - u * sin + v * cos
          const y = pipe.y + verts.getY(j) * pipe.h
          assert.equal(at(x, y, z), undefined, message + ' has a blocked faucet')
        }
        if (q.room === 'laundry' && b.id === 'selig-hall') {
          const drain = model.pieces.find(
            (p) =>
              p.room === q.room &&
              p.kind === 'cylinder' &&
              p.w === 0.058 &&
              p.h > 0.3 &&
              !p.pitch &&
              !p.roll,
          )
          assert.ok(drain, message)
          const end = drain.y + drain.h / 2
          assert.ok(
            end > q.y - q.h / 2 && end < q.y - 0.452 * q.h,
            'Drain must meet the underside of the bowl',
          )
        }
        if (q.room === 'n1rear')
          assert.ok(pipe.y + 0.5 * pipe.h < 1.248, 'Spring tap must clear the servery glass')
        data.push(q.room)
      }
    }
  shape.dispose()
  assert.equal(count, 60)
  assert.equal(data.filter((id) => id === 'a3-art').length, 2)
  assert.equal(data.filter((id) => id === 'n1front').length, 3)
  assert.ok(data.includes('n1rear') && data.includes('laundry') && data.includes('catering'))
})
