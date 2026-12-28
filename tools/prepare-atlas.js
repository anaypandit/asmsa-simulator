// Optional. Run from the repository with a local copy of Natural Earth's
// public-domain 1:110m country polygons. See docs/SOURCES.md for the URL.
import { deflateSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const source = readFileSync(process.argv[2])
assert.equal(
  createHash('sha256').update(source).digest('hex'),
  '6866c877d39cba9c357620878839b336d569f8c662d3cfab4cb1dbe2d39c977f',
)
const { features } = JSON.parse(source)
assert.equal(features.length, 177)

import { project } from '../src/interior/wall-projection.js'

// Keep only the ink information the printer needs. Consecutive vertices
// are only a few pixels apart, even along a 2,000 km boundary.
const rings = []
const labels = []
const points = []
for (const { geometry, properties: p } of features) {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  for (const polygon of polygons)
    for (const [i, line] of polygon.entries()) {
      const start = points.length
      let x = 0,
        y = 0
      for (const pt of line) {
        const [u, v] = project(pt).map(Math.round)
        if (u === x && v === y) continue
        points.push(u - x, v - y)
        x = u
        y = v
      }
      const count = (points.length - start) / 2
      if (count < 3) points.length = start
      else rings.push([i ? -1 : (p.MAPCOLOR7 + 6) % 7, count])
    }
}
for (const { properties: p } of features.sort((a, b) => a.properties.MIN_LABEL - b.properties.MIN_LABEL)) {
  if (p.MIN_LABEL > 4.7 || p.CONTINENT === 'Antarctica') continue
  const [x, y] = project([p.LABEL_X, p.LABEL_Y]).map(Math.round)
  const t = p.MIN_LABEL < 2.7 ? p.ABBREV.toUpperCase() : p.ADM0_A3
  if (
    !Number.isFinite(x + y) ||
    labels.some(([name, u, v]) => Math.abs(u - x) < (name.length + t.length) * 2.68 && Math.abs(v - y) < 10)
  )
    continue
  labels.push([t, x, y, p.MIN_LABEL < 2.7 ? 9 : 7.2])
}
// Signed first differences sorted into low and high byte planes.
const bytes = Buffer.alloc(2 * points.length)
for (const [i, n] of points.entries()) {
  assert.ok(n >= -32768 && n <= 32767)
  bytes[i] = n & 255
  bytes[i + points.length] = n >> 8
}
const blob = deflateSync(bytes, { level: 9 }).toString('base64')
writeFileSync(
  'src/interior/atlas-data.js',
  [
    '// Country outlines from Natural Earth 1:110m. See tools/prepare-atlas.js and docs/SOURCES.md.',
    'export const rings=' + JSON.stringify(rings),
    'export const labels=' + JSON.stringify(labels),
    "export const blob='" + blob + "'",
    '',
  ].join('\n'),
)
console.log(labels.length, 'labels,', points.length / 2, 'vertices,', blob.length, 'base64 bytes')
