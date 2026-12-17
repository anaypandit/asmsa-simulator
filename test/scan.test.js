import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { halfWidth, halfDepth } from '../src/elevation.js'
import { readScan } from '../src/scan.js'

test('Scan columns decode in one coordinate frame and retain separate returns', () => {
  const { positions, tones } = readScan(readFileSync(new URL('../src/scan.bin', import.meta.url), 'base64'))
  const width = 4 * halfWidth,
    size = width * 4 * halfDepth
  const high = new Float32Array(size).fill(-Infinity),
    low = new Float32Array(size).fill(Infinity)
  const counts = [0, 0, 0],
    previous = [-1, -1, -1]
  for (let i = 0; i < tones.length; i++) {
    const x = positions[3 * i],
      y = positions[3 * i + 1],
      z = positions[3 * i + 2]
    const column = Math.floor((x + halfWidth) * 2) + width * Math.floor((z + halfDepth) * 2)
    const layer = tones[i] & 15
    counts[layer]++
    assert.ok(x >= -halfWidth && x < halfWidth && z >= -halfDepth && z < halfDepth)
    assert.ok(column > previous[layer] && y >= -22 && y <= 57)
    previous[layer] = column
    if (layer === 0) high[column] = y
    if (layer === 1) {
      assert.ok(high[column] - y >= 0.54)
      low[column] = y
    }
    if (layer === 2) assert.ok(high[column] - y >= 1.14 && y - low[column] >= 1.14)
  }
  assert.deepEqual(counts, [474892, 161992, 96793])
  assert.throws(() => readScan('AAAA'), /./)
})
