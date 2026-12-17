import test from 'node:test'
import assert from 'node:assert/strict'
import { buildings, local } from '../src/layout.js'
import { drives } from '../src/grounds.js'

test('Campus drives and their rounded edges stay outside every modeled building', () => {
  let n = 0
  for (const [id, line] of drives.entries()) {
    const radius = line.width / 2
    assert.ok(line.length >= 2 && radius > 0)
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [u, v] = line[i]
      const len = Math.hypot(u - x, v - z)
      const steps = Math.ceil(len / 0.15)
      assert.ok(steps > 0)
      // Distance to a closed rectangle can shrink by at most the
      // distance moved. Half a sampling interval covers the gaps.
      const margin = len / (2 * steps)
      for (const b of buildings) {
        if (
          Math.hypot(b.x - (x + u) / 2, b.z - (z + v) / 2) >
          (Math.hypot(b.w, b.d) + len) / 2 + radius + 0.1
        )
          continue
        for (let j = 0; j <= steps; j++) {
          const [s, t] = local(b, x + ((u - x) * j) / steps, z + ((v - z) * j) / steps)
          const d = Math.hypot(Math.max(0, Math.abs(s) - b.w / 2), Math.max(0, Math.abs(t) - b.d / 2))
          assert.ok(d > radius + margin, 'Drive ' + id + ' next to ' + b.kind)
          n++
        }
      }
    }
  }
  assert.ok(n > 0)
})
