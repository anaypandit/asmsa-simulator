import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {
  cutoutGeometry,
  lavatoryGeometry,
  trapGeometry,
  pedestalGeometry,
  lidGeometry,
} from '../src/interior/basin.js'
import { directory } from '../src/interior/catalog.js'
import { populate } from '../src/interior/level.js'
import { photoPlace } from '../src/interior/viewpoints.js'
import { doorApproach } from '../src/interior/doors.js'
import { roomProjection } from '../tools/room-projection.js'
import { vanityView, vanityMarks } from '../tools/vanity-landmarks.js'

test('The Selig fit uses a reachable point, a closed leaf and measured image coordinates', () => {
  const { nav, p } = photoPlace({ ...vanityView, building: 'selig-hall' })
  assert.equal(p.x, vanityView.pose[0])
  assert.equal(p.z, vanityView.pose[2])
  const door = nav.doors.find((t) => t.d.to === vanityView.room)
  assert.equal(doorApproach(door, p, p), 0)
  const { n, median, maximum } = roomProjection('suite', 590, vanityMarks, vanityView)
  assert.equal(n, 25)
  assert.ok(median < 2.1 && maximum < 10)
})

function checkShell(g) {
  const edges = new Map()
  const idx = g.index.array
  for (let i = 0; i < idx.length; i += 3)
    for (let j = 0; j < 3; j++) {
      const a = idx[i + j],
        b = idx[i + ((j + 1) % 3)]
      const key = Math.min(a, b) + ',' + Math.max(a, b)
      const edge = edges.get(key) || { n: 0, winding: 0 }
      edge.n++
      edge.winding += a < b ? 1 : -1
      edges.set(key, edge)
    }
  assert.ok([...edges.values()].every((edge) => edge.n === 2 && edge.winding === 0))
}

test('The ceramic meshes are closed with outward normals. Both wells slope to a recessed drain', () => {
  const chrome = trapGeometry()
  const forms = [lavatoryGeometry(false), lavatoryGeometry(true), pedestalGeometry(), lidGeometry()]
  const material = new T.MeshBasicMaterial()
  for (const g of forms) checkShell(g)
  for (const g of forms.slice(0, 2)) {
    const mesh = new T.Mesh(g, material)
    function hit(x, y) {
      const ray = new T.Raycaster(new T.Vector3(x, y, 0.009), new T.Vector3(0, -Math.sign(y), 0))
      return ray.intersectObject(mesh)[0]
    }
    const rim = hit(0.473, 1),
      well = hit(0.004, 1),
      base = hit(0.004, -1)
    assert.ok(rim.point.y > 0.495 && rim.normal.y > 0.9)
    assert.ok(Math.abs(well.point.y + 0.418) < 1e-5 && well.normal.y > 0.98)
    assert.ok(Math.abs(base.point.y + 0.5) < 1e-5 && base.normal.y < -0.98)
    for (let i = 1; i < 46; i++)
      assert.ok(hit(i * 0.01, 1).point.y + 1e-5 >= hit(i * 0.01 - 0.01, 1).point.y)
  }
  for (const g of [...forms, chrome]) {
    for (const key of ['position', 'normal', 'uv'])
      assert.ok(g.attributes[key].array.every(Number.isFinite))
    for (const v of g.attributes.position.array) assert.ok(Math.abs(v) <= 0.5001)
    g.dispose()
  }
  material.dispose()
})

test('The oval countertop is open through the middle and meets the underside of the ceramic lip', () => {
  const frame = cutoutGeometry()
  const rim = lavatoryGeometry(true)
  const mat = new T.MeshBasicMaterial()
  const counter = new T.Mesh(frame, mat)
  counter.scale.set(0.96, 0.35, 0.96)
  counter.position.y = 0.477 - 0.175
  counter.updateMatrixWorld()
  const bowl = new T.Mesh(rim, mat)
  for (let i = 0; i < 97; i++) {
    const angle = 0.035 + (i * Math.PI * 2) / 97
    const at = (r, mesh) => {
      const ray = new T.Raycaster(
        new T.Vector3(r * Math.cos(angle), 1, r * Math.sin(angle)),
        new T.Vector3(0, -1, 0),
      )
      return ray.intersectObject(mesh)[0]
    }
    assert.equal(at(0.47, counter), undefined)
    assert.ok(Math.abs(at(0.478, counter).point.y - 0.477) < 0.00001)
    assert.ok(at(0.478, bowl).point.y > 0.49)
  }
  mat.dispose()
  frame.dispose()
  rim.dispose()
})

test('Vanities have real openings, supported rims, open faucets and connected exposed drains', () => {
  let count = 0,
    exposed = 0,
    feet = 0
  for (const b of directory)
    for (const floor of b.floors) {
      const m = populate(floor)
      const all = m.pieces
      for (const p of all.filter((p) => p.kind === 'pedestal')) {
        assert.ok(Math.abs(p.y - p.h * 0.5) < 0.0001, b.id + ' ' + p.room + ' foot')
        feet++
      }
      for (const q of all.filter((p) => p.kind === 'vanity' || p.kind === 'oval')) {
        count++
        const message = b.id + ' ' + q.room
        const room = all.filter((p) => p.room === q.room)
        const surfaces = room.filter((p) => p.kind === 'box' && !p.roll && !p.pitch)
        const s = Math.sin(q.a),
          c = Math.cos(q.a)
        const level = q.y + 0.477 * q.h
        const at = (x, y, z) =>
          surfaces.find((p) => {
            if (Math.abs(p.y - y) > 0.5 * p.h + 1e-6) return false
            const u = q.x + x * c + z * s - p.x,
              v = q.z - x * s + z * c - p.z
            const co = Math.cos(p.a),
              si = Math.sin(p.a)
            return (
              Math.abs(u * co - v * si) < p.w * 0.5 + 1e-6 && Math.abs(u * si + v * co) < p.d * 0.5 + 1e-6
            )
          })
        for (const sign of [-1, 1])
          for (const i of [-0.33, 0, 0.33]) {
            assert.ok(at(q.w * sign * 0.498, level - 0.0001, q.d * i), message + ' side rim')
            assert.ok(at(q.w * i, level - 0.0001, q.d * sign * 0.498), message + ' front rim')
          }
        for (const i of [-0.245, 0, 0.245])
          for (const j of [-0.245, 0, 0.245])
            for (const y of [-0.42, -0.18, 0.29, 0.47])
              assert.equal(at(q.w * i, q.y + q.h * y, q.d * j), undefined, message + ' solid inside bowl')
        const distance = (p, z = 0) => Math.hypot(p.x - q.x - z * s, p.z - q.z - z * c)
        if (q.kind === 'oval') {
          const cut = room.find((p) => p.kind === 'cutout' && distance(p) < 0.0001)
          assert.ok(cut && Math.abs(cut.y + cut.h * 0.5 - level) < 1e-6, message + ' slab')
          assert.ok(
            Math.abs(cut.w - q.w * 0.96) < 1e-6 && Math.abs(cut.d - q.d * 0.96) < 1e-6,
            message + ' cutout',
          )
        }
        const tap = -q.d * 0.5 - 0.039
        assert.ok(at(0, level - 0.001, tap), message + ' faucet support')
        assert.ok(
          room.some(
            (p) =>
              p.kind === 'cylinder' &&
              p.w === 0.054 &&
              Math.abs(p.y - 0.006 - level) < 1e-5 &&
              distance(p, tap) < 0.001,
          ),
          message + ' base',
        )
        assert.ok(
          room.some(
            (p) =>
              p.kind === 'cylinder' &&
              p.w === 0.02 &&
              Math.abs(p.y - level - 0.086) < 0.0001 &&
              distance(p) < q.d * 0.46,
          ),
          message + ' outlet',
        )
        const plug = room.find((p) => p.kind === 'cylinder' && p.w === 0.055 && distance(p) < 0.001)
        assert.ok(plug && Math.abs(plug.y - 0.001 - q.y + 0.418 * q.h) < 0.0001, message + ' stopper')
        const trap = room.find((p) => p.kind === 'trap' && distance(p, -0.069) < 0.001)
        if (!trap) continue
        exposed++
        assert.ok(Math.abs(trap.y + trap.h * 0.5 - q.y + 0.492 * q.h) < 1e-5, message + ' drain connection')
        const outlet = room.find(
          (p) =>
            p.kind === 'cylinder' &&
            p.w === 0.04 &&
            p.pitch === Math.PI / 2 &&
            Math.abs(trap.y + 0.003 - p.y) < 0.0001 &&
            distance(p, -0.141 - p.h * 0.5) < 0.0001,
        )
        assert.ok(outlet && outlet.h > 0, message + ' trap to wall')
      }
    }
  assert.deepEqual([count, exposed, feet], [228, 75, 155])
})
