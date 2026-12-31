import test from 'node:test'
import assert from 'node:assert/strict'
import { borders, coping, stations } from '../src/plaza-walk.js'
import { offsets, retainingWall } from '../src/plaza-coping.js'
import { rampRail } from '../src/ramp-rail.js'
import { MeshLambertMaterial } from 'three'

test('The rail and coping meet both faces at a bend without rolling or opening a gap', () => {
  for (const line of borders) {
    const sections = offsets(line)
    for (const [i, [x, z, y]] of line.entries()) {
      for (const neighbor of [line[i - 1], line[i + 1]]) {
        if (!neighbor) continue
        const [u, v] = neighbor,
          d = Math.hypot(u - x, v - z)
        for (const w of [-0.121, -0.092, 0.092, 0.121]) {
          const [a, h, b] = sections[i](y, w)
          assert.equal(h, y)
          const gap = Math.abs((a - x) * (v - z) - (b - z) * (u - x)) / d
          assert.ok(Math.abs(gap - Math.abs(w)) < 1e-7)
        }
      }
    }
  }
  const faces = []
  retainingWall({ poly: (p) => faces.push(p) }, borders[2], true)
  for (const height of coping) {
    assert.equal(
      faces.filter((p) => p.every(([x, h, z]) => h === height && Number.isFinite(x + z))).length,
      1,
    )
  }
})

test('The horizontal block courses stop below the sloping ramp cap', () => {
  const panels = []
  const simple = new MeshLambertMaterial()
  rampRail({ poly: (p, color) => panels.push({ p, color }), beam() {}, simple })
  const tops = panels.filter(({ color }) => color === '#aaa598')
  assert.ok(tops.length > 35)
  for (const { p } of tops) {
    assert.ok(p.every((q) => q[1] === p[0][1] || Math.abs(q[1] - p[0][1]) < 0.000001))
    for (const [x, y, z] of p) {
      const run = stations.slice(0, 6).map((row) => row[1])
      const under = run.slice(1).some(([u, h, v], i) => {
        const [a, b, c] = run[i]
        const dx = u - a,
          dz = v - c
        const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - c) * dz) / (dx * dx + dz * dz)))
        return Math.hypot(a + t * dx - x, c + t * dz - z) < 0.14 && y <= b + t * (h - b) - 0.078
      })
      assert.ok(under, [x, y, z].join())
    }
  }
})
