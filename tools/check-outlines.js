import assert from 'node:assert/strict'

// A cross-section just above and below each vertex tests both ends of
// every straight partition. Coincident returns must meet to rounding
// precision even at the slanted doors of the chemistry and language wings.
function intervals(outlines, z) {
  const spans = []
  for (const path of outlines) {
    const hits = []
    path.forEach(([x1, z1], i) => {
      const [x2, z2] = path[(i + 1) % path.length]
      if (z1 > z !== z2 > z) hits.push(x1 + ((x2 - x1) * (z - z1)) / (z2 - z1))
    })
    assert.equal(hits.length % 2, 0)
    hits.sort((a, b) => a - b)
    for (let i = 0; i < hits.length; i += 2) spans.push([hits[i], hits[i + 1]])
  }
  spans.sort((a, b) => a[0] - b[0])
  const result = []
  for (const [left, right] of spans) {
    const prev = result.at(-1)
    if (!prev || left > prev[1] + 1e-7) result.push([left, right])
    else {
      assert.ok(Math.abs(left - prev[1]) < 1e-7, 'overlap at ' + left + ', ' + z)
      prev[1] = right
    }
  }
  return result.map((s) => s.map((x) => +x.toFixed(7)))
}

export function checkOutlines(floor, exterior, voids = []) {
  const outlines = [...voids, ...floor.rooms.map((r) => r.points)]
  const rows = new Set([...outlines, ...exterior].flat().map((p) => p[1]))
  for (const edge of rows)
    for (const z of [edge - 0.00001, edge + 0.00001])
      assert.deepEqual(intervals(outlines, z), intervals(exterior, z), floor.id + ' section at ' + z)
}
