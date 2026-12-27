import { cicAxis, local, world, segmentBox, volume } from './layout.js'
import { datum } from './elevation.js'
import { rearBarriers } from './cic-back.js'
import { diagonalAxis, diagonalEdge, diagonalReturn } from './cic-diagonal.js'
import { hallPier, cicDoorLine, officeBed, turnEdge, turnEntry, turnHeight } from './cic-lobby.js'

// West end of the CIC plaza, between the Academic portico and the
// glazed return. In the ground grid the whole corner reads as pavement.
// The full March returns rise to a distinct landing at 197.01 m. The
// City's 2025 aerial and the two school silhouettes show the different
// widths of the narrow flight and the broader tiers. Six further steps
// reach the measured 198.04 m turn below a break in the high roof.
const cx = -7.65,
  cz = -13.745,
  outer = 7.7,
  inner = 5.985,
  end = -12.03
const pitch = 0.0465,
  count = 11,
  top = 197.013,
  rise = 0.16
const round = (i, r) => [cx - r * Math.cos(i * pitch), cz - r * Math.sin(i * pitch)]
const step = (i) => top - rise * i
const straight = Array.from({ length: 6 }, (_, i) => ({
  v: end + ((turnEdge - end) * i) / 6,
  y: top + ((turnHeight - top) * (i + 1)) / 6,
}))
const at = (p) => world(cicAxis, ...p)
export const terraceLine = Array.from({ length: count }, (_, i) => at(round(i - 0.5, (inner + outer) / 2)))
export function terraceHeight(x, z) {
  if (x < 107 || x > 111.5 || z < 71.5 || z > 81.5) return null
  const [u, v] = local(cicAxis, x, z)
  if (v > cicDoorLine) return null
  if (v >= cz) {
    if (u < cx - outer || u > (v > turnEdge ? turnEntry : cx - inner)) return null
    for (let i = straight.length - 1; i >= 0; i--) if (v >= straight[i].v) return straight[i].y - datum
    return top - datum
  }
  const r = Math.hypot(cx - u, cz - v)
  if (r < inner || r > outer) return null
  const i = Math.ceil(Math.atan2(cz - v, cx - u) / pitch)
  return i < count ? step(i) - datum : null
}

// A lateral grade sample can hit the low paving through a guardrail.
// Keep collision active on both sides while routing between the rails.
export function besideCicStair(x, z) {
  if (x > 117 && x < 121 && z > 70 && z < 74) {
    const [u, v] = local(diagonalAxis, x, z)
    return Math.abs(u) < 1.593 && Math.abs(v) < 0.828
  }
  if (x > 137 && x < 148 && z > 102 && z < 108) {
    const [u, v] = local(cicAxis, x, z)
    return u > 10.71 && u < 20.52 && v > 17.342 && v < 19.88
  }
  if (x < 107 || x > 111.5 || z < 71.5 || z > 81.5) return false
  const [u, v] = local(cicAxis, x, z)
  const radial = Math.hypot(cx - u, Math.max(0, cz - v))
  return v < cicDoorLine && radial > inner && radial < outer && v > cz - 3.98
}

// Each broad band turns back into the wall after leaving roughly every
// second step. Keep their end stations shared with the stair nosings.
function band(i) {
  const t = i / 5
  const [a, b] = round(i * 2, inner)
  const c = -13.16 + t * 2.872,
    d = -13.401 - t * 0.08,
    e = -13.448 + t * 2.805
  const points = []
  for (let j = 0; j <= 10; j++) {
    const f = j / 10,
      q = 1 - f
    const bezier = (A, B, C, D) => q ** 3 * A + 3 * q * f * (q * B + f * C) + f ** 3 * D
    points.push([
      bezier(a, a + 0.155 + t * 0.73, c, c),
      bezier(b, b + 0.02 + t * 0.435, d - 0.222 - t * 1.69, d),
    ])
  }
  points.push([c - 0.024, d + 0.31], [e, -12.05], [e, cicDoorLine])
  return points
}
const tiers = Array.from({ length: 6 }, (_, i) => band(i))
const rails = [outer - 0.072, inner + 0.072].map((r) => {
  const line = [
    { pt: [cx - r, end], y: top },
    { pt: [cx - r, cz + 0.257], y: top },
  ]
  for (let i = 0; i < count; i++) {
    // The large brick pier projects over one side of the flight.
    // Turn the outer rail in slightly as it passes the pier.
    const inset = r > 7 ? [0, 0, 0.03, 0.068, 0.116, 0.151, 0.11, 0.063, 0.032, 0, 0][i] : 0
    line.push({ pt: round(i, r - inset), y: step(i) })
  }
  line.push({ pt: round(count - 0.13, r), y: step(count - 1) })
  return line
})
const railTop = [
  [
    [cx - outer + 0.072, cicDoorLine - 0.184],
    [cx - outer + 0.072, turnEdge],
    [cx - outer + 0.072, end],
  ],
  [
    [turnEntry, turnEdge],
    [cx - inner - 0.072, turnEdge],
    [cx - inner - 0.072, end],
  ],
]
const mass = (a, b, w, y, floor, kind) => ({
  ...segmentBox(at(a), at(b), w, y - floor, floor - datum),
  kind,
})
export const terraceBarriers = [
  ...rearBarriers,
  diagonalEdge,
  diagonalReturn,
  volume(
    cicAxis,
    'bed',
    officeBed.left,
    officeBed.right,
    officeBed.front,
    cicDoorLine,
    193.451,
    officeBed.top,
  ),
  volume(cicAxis, 'pier', -15.91, -15.38, -12.36, -10.112, 195.06, 204.39),
  volume(cicAxis, 'pier', hallPier.left, hallPier.right, hallPier.front, cicDoorLine, 194.2, 198.21),
]
for (const [a, b, c] of railTop) {
  terraceBarriers.push(mass(a, b, 0.088, turnHeight + 0.937, 194.85, 'rail'))
  terraceBarriers.push(mass(b, c, 0.088, turnHeight + 0.937, 194.85, 'rail'))
}
// Transition between the outdoor path and the overlapping balcony.
terraceBarriers.push(
  mass([turnEntry, turnEdge], [turnEntry, cicDoorLine], 0.056, turnHeight, 194.85, 'wall'),
)
for (const line of rails)
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i]
    terraceBarriers.push(mass(a.pt, b.pt, 0.096, a.y + 0.947, 194.85, 'rail'))
  }
// Keep walkers off the tall tier faces and on the adjacent stair.
for (let j = 0; j < 5; j++) {
  const center = (k) => tiers[j][k].map((u, i) => (u + tiers[j + 1][k][i]) / 2)
  for (let k = 0; k < 12; k += 3)
    terraceBarriers.push(mass(center(k), center(k + 3), 0.64, step(2 * j + 2), 194.85, 'wall'))
  terraceBarriers.push(mass(center(12), center(13), 0.65, step(2 * j + 2), 194.85, 'wall'))
}

export function cicTerrace({ bar, face }, finish) {
  const tread = '#d6cbb9',
    front = '#a39888',
    rail = '#444343'
  const deck = (a, b, c, d, y) =>
    face(
      [
        [...a, y],
        [...b, y],
        [...c, y],
        [...d, y],
      ],
      tread,
      finish,
    )
  const side = (a, b, y, low = 194.81) =>
    face(
      [
        [...a, y],
        [...b, y],
        [...b, low],
        [...a, low],
      ],
      front,
      finish,
    )
  const edge = (a, b, y, low) => {
    side(a, b, y, low)
    bar([...a, y - 0.017], [...b, y - 0.017], 0.033, '#e3d9c9')
  }
  const shoulder = [cx - inner, end],
    corner = [cx - outer, end]
  deck(corner, shoulder, round(0, inner), round(0, outer), top)
  side(corner, round(0, outer), top)
  for (let i = 0; i < count; i++) {
    const a = round(i, outer),
      b = round(i, inner),
      y = step(i)
    edge(a, b, y, i + 1 === count ? 194.85 : y - rise)
    if (!i) continue
    const c = round(i - 1, outer),
      d = round(i - 1, inner)
    deck(c, d, b, a, y)
    side(c, a, y)
    side(b, d, y)
  }
  for (const [i, { v, y }] of straight.entries()) {
    const next = straight[i + 1]?.v ?? turnEdge
    const a = [cx - outer, v],
      b = [cx - inner, v],
      c = [cx - inner, next],
      d = [cx - outer, next]
    deck(d, c, b, a, y)
    edge(a, b, y, i ? straight[i - 1].y : top)
    side(a, d, y)
    side(c, b, y)
  }
  const a = [cx - outer, turnEdge],
    b = [turnEntry, turnEdge],
    c = [turnEntry, cicDoorLine],
    d = [cx - outer, cicDoorLine]
  deck(d, c, b, a, turnHeight)
  side(a, d, turnHeight)
  side(c, b, turnHeight)
  side([cx - inner, turnEdge], b, turnHeight)
  // Turn the outer handrail into the rail on the glass side of the stair.
  const post = railTop[0][0]
  bar([...post, turnHeight - 0.026], [...post, turnHeight + 0.922], 0.048, rail, 'cyl')
  bar([...post, turnHeight + 0.916], [turnEntry, post[1], turnHeight + 0.986], 0.052, rail, 'cyl')
  for (const [p, q, t] of railTop) {
    for (const h of [0.916, 0.541]) {
      const w = h > 0.6 ? 0.049 : 0.034
      bar([...p, turnHeight + h], [...q, turnHeight + h], w, rail, 'cyl')
      bar([...q, turnHeight + h], [...t, top + h], w, rail, 'cyl')
    }
    for (const [p0, y] of [
      [q, turnHeight],
      [t, top],
    ])
      bar([...p0, y - 0.097], [...p0, y + 0.918], 0.045, rail, 'cyl')
  }
  for (let i = 0; i < tiers.length; i++) {
    const line = tiers[i]
    const y = step(2 * i)
    for (let j = 1; j < line.length; j++) {
      const a = line[j - 1],
        b = line[j]
      if (i) deck(tiers[i - 1][j - 1], tiers[i - 1][j], b, a, y)
      else
        face(
          [
            [...shoulder, y],
            [...b, y],
            [...a, y],
          ],
          tread,
          finish,
        )
      edge(a, b, y, i === tiers.length - 1 ? 194.84 : y - 2 * rise)
    }
  }
  for (const line of rails) {
    for (let k = 0; k < line.length; k++) {
      const a = line[k],
        b = line[k + 1]
      if (b) {
        for (const h of [0.916, 0.541])
          bar([...a.pt, a.y + h], [...b.pt, b.y + h], h > 0.6 ? 0.049 : 0.034, rail, 'cyl')
      }
      if (k === 1 || k === 5 || k === 8 || k === line.length - 1) {
        const bottom = k === line.length - 1 ? step(count) - 0.083 : a.y - rise - 0.026
        bar([...a.pt, bottom], [...a.pt, a.y + 0.925], 0.044, rail, 'cyl')
      }
    }
  }
}
