import { world, segmentBox } from './layout.js'
import { datum } from './elevation.js'

// Breaklines retain the two different surface heights at one horizontal
// coordinate. Walkers, camera, paving and the vertical faces share them.
// Points run with the high ground on the (-dz, dx) side of each segment.
// Entries are [u, v, crest, foot] with both heights in NAVD88 metres.
export function retainingCut(axis, stations, options = {}) {
  const line = stations.map(([u, v, top, foot]) => {
    const [x, z] = world(axis, u, v)
    return { x, z, high: top - datum, low: foot - datum }
  })
  const spans = line.slice(1).map((b, i) => {
    const a = line[i],
      dx = b.x - a.x,
      dz = b.z - a.z
    const len = Math.hypot(dx, dz)
    return { a, b, dx, dz, len, nx: -dz / len, nz: dx / len }
  })
  // Miter the return so its coping and the soil behind it touch.
  for (const [i, p] of line.entries()) {
    const a = spans[Math.max(0, i - 1)],
      b = spans[Math.min(i, spans.length - 1)]
    const f = 1 / (1 + a.nx * b.nx + a.nz * b.nz)
    p.nx = (a.nx + b.nx) * f
    p.nz = (a.nz + b.nz) * f
  }
  const back = (p) => [p.x + p.nx * 0.134, p.z + p.nz * 0.134]
  const railTo = options.railTo ?? 0,
    railStart = options.railStart ?? 0
  const barriers = spans.map(({ a, b }, i) => {
    const base = Math.min(a.low, b.low) - 0.23
    const top = Math.max(a.high, b.high) + (i >= railStart && i < railTo ? 1.05 : 0.114)
    return segmentBox(back(a), back(b), 0.376, top - base, base)
  })
  const xs = line.map((p) => p.x),
    zs = line.map((p) => p.z)
  const xmin = Math.min(...xs) - 2,
    xmax = Math.max(...xs) + 2,
    zmin = Math.min(...zs) - 2,
    zmax = Math.max(...zs) + 2
  function grade(x, z, base, bed, paved = 0) {
    if (x < xmin || x > xmax || z < zmin || z > zmax) return base
    let best = 1.82 * 1.82,
      hit = null,
      t = 0,
      high = false
    for (const s of spans) {
      const u = x - s.a.x,
        v = z - s.a.z
      const k = Math.min(1, Math.max(0, (u * s.dx + v * s.dz) / (s.len * s.len)))
      const d = (u - s.dx * k) ** 2 + (v - s.dz * k) ** 2
      if (d >= best) continue
      hit = s
      best = d
      t = k
      // Beyond the end plane of a segment the closest point may be
      // a shared corner. Both spans must agree on its high side.
      const normal = k === 0 ? s.a : k === 1 ? s.b : s
      high = (u - k * s.dx) * normal.nx + (v - k * s.dz) * normal.nz > 0
    }
    if (!hit) return base
    const { a, b, len } = hit
    // Round the exposed ends into the bank while keeping vertical
    // corners sharp. In the rendered mesh leave room for the half-metre
    // triangles under the crest. A separate strip closes that narrow gap.
    const end = Math.min(a === line[0] ? t * len : 10, b === line.at(-1) ? (1 - t) * len : 10)
    const dist = Math.sqrt(best)
    const alpha = Math.min(1, end / 0.762, (1.82 - dist) / 0.953)
    const lo = a.low + t * (b.low - a.low)
    const hi = a.high + t * (b.high - a.high)
    // A fitted pavement beside the cap can have its own cross slope.
    // The lower face and terrain cut remain independent of that fit.
    const upper = hi + (base - hi) * paved
    const target = high && dist > (bed ? 0.688 : 0.138) ? upper : lo - (bed && dist < 0.45 ? 0.044 : 0)
    return base + alpha * (target - base)
  }
  return { line, spans, barriers, grade, railTo, railStart, coping: options.coping ?? 0.078 }
}
