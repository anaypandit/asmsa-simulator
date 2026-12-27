import { local, world, segmentBox } from './layout.js'
import { treadFinish } from './pavement-finish.js'

// A separate stair follows the uphill side of the garden retaining wall.
// The 2025 aerial resolves the change in direction and repeated bands.
// The laser profile gives two runs, a flat turn and the two end levels.
// Individual nosings, railings and exact widths are inferred.
const half = 0.827
const turn = 2.15
function flight(x, z, a, from, to, low, high, count) {
  // Center the steps on the fitted slope, with the first and last risers
  // half a pitch in from the level parts of the laser profile.
  const pitch = (to - from) / count
  const start = from + pitch / 2
  const end = to - pitch / 2
  const treads = Array.from({ length: count - 1 }, (_, i) => [
    start + i * pitch,
    start + (i + 1) * pitch,
    low + ((i + 1) * (high - low)) / count,
  ])
  return { x, z, a, from, to, low, high, start, end, treads, half }
}
const lower = flight(-9.24, -48, 0.048, -6.1, -0.055, -1.431, turn, 18)
const upper = flight(-9.58, -46.7, -0.469, 0.27, 4.126, turn, 4.768, 14)
// Start on the edge of Alumni Lane. The upper apron ends against
// the outside wall of the raised enclosure.
lower.treads.unshift([-6.34, lower.start, -1.407])
const apronEnd = (u) => (-38.819 - upper.z + u * Math.sin(upper.a)) / Math.cos(upper.a)
const apronHeight = (v) => upper.high + 0.028 * Math.max(0, v - upper.end)
export const gardenRuns = [lower, upper]
const sides = [-half, half]
const toe = sides.map((u) => world(lower, u, lower.end))
const crest = sides.map((u) => world(upper, u, upper.start))
const landing = [toe[0], crest[0], crest[1], toe[1]]
const margins = sides.map((u, i) => [
  world(lower, u, lower.treads[0][0]),
  toe[i],
  crest[i],
  world(upper, u, apronEnd(u)),
])
export const gardenApron = [...margins[0], ...margins[1].reverse()]
// Set the first posts back on the second step so that a walker on the
// narrow shoulder of Alumni Lane can pass across the foot of the stairs.
const railLines = sides.map((u, i) => [
  [...world(lower, u, lower.start + 0.418), lower.treads[2][2]],
  [...toe[i], turn],
  [...crest[i], turn],
  [...world(upper, u, upper.end), upper.high],
])
export const stairGuards = railLines.flatMap((line) =>
  line.slice(1).map((b, i) => {
    const a = line[i]
    return segmentBox(a, b, 0.052, b[2] - a[2] + 1.13, a[2] - 0.13)
  }),
)
export function gardenLevel(x, z) {
  for (const axis of gardenRuns) {
    const [u, v] = local(axis, x, z)
    if (Math.abs(u) > half) continue
    if (axis === upper && v >= upper.end && v <= apronEnd(u)) return apronHeight(v)
    for (const [a, b, y] of axis.treads) if (v >= a && v < b) return y
  }
  // Test all four edges of the flat, skewed landing.
  for (let i = 0; i < 4; i++) {
    const [a, b] = landing[i],
      [c, d] = landing[(i + 1) % 4]
    if ((x - a) * (d - b) < (z - b) * (c - a)) return null
  }
  return turn
}
// Keep the guide between the rails when the half-metre grid alternates sides.
export function centerGarden(p) {
  if (p.x < -13.48 || p.x > -8.55 || p.z < -54.64 || p.z > -39.4) return p
  for (const run of gardenRuns) {
    const [u, v] = local(run, p.x, p.z)
    if (Math.abs(u) > 0.46 || v < run.start - 0.34 || v > run.end + 0.3) continue
    const [x, z] = world(run, 0, v)
    return { x, z }
  }
  return p
}
const clamp = (t) => Math.max(0, Math.min(1, t))
// The ground-only raster runs under the backfill here. Keep the soil
// on the high side of the wall, underneath the treads and the turn.
export function gardenGrade(x, z, base, bed) {
  const wall = clamp((-8.09 + 0.42 * clamp((z + 46) / 10) - x) / 0.335)
  if (!wall) return base
  if (z > -48.51 && z < -34.71) {
    const h = 2.39 + 0.238 * (z + 46) + Math.max(0, -8.48 - x) * 0.254 * clamp((-36 - z) / 4)
    const f = clamp(Math.min((z + 48.51) * 1.22, (-34.71 - z) * 0.81, (x + 11.24) / 1.28))
    base += wall * f * Math.max(0, h - base)
  }
  const [u, v] = local(lower, x, z),
    [r, s] = local(upper, x, z)
  const run = v < lower.end ? lower : upper
  const along = run === lower ? v : s
  // Across the turning slab, interpolate perpendicular distance from
  // each run to keep the bank continuous on the outside edges.
  const mix =
    v <= lower.end ? 0 : s >= upper.start ? 1 : (v - lower.end) / (v - lower.end + upper.start - s)
  const side = Math.abs(u + mix * (r - u))
  const t = clamp((along - run.from) / (run.to - run.from))
  const distance = Math.max(0, lower.from - v, s - apronEnd(r))
  const weight = wall * clamp(Math.min((1.95 - side) / 1.06, (1.23 - distance) / 0.86))
  // The landing crosses the narrow public shoulder. The coarser soil
  // triangles need extra clearance under the first riser at its corners.
  const toeClearance = (v - lower.start + (bed ? 0.24 : 0.1)) / 0.27
  const cut = clamp(Math.min((1.28 - side) / 0.41, toeClearance, (upper.end + 0.5 - s) / 0.5))
  const recess = bed || side > half ? 0.029 + 0.16 * cut : 0
  const y = s > upper.end ? apronHeight(s) : run.low + (run.high - run.low) * t
  return base + weight * (y - recess - base)
}

export function drawGardenStair({ shape, poly, beam }) {
  const top = '#c3bba8',
    edge = '#a79d89',
    rail = '#4a4d4a'
  for (const axis of gardenRuns)
    for (const [a, b, h] of axis.treads) {
      const [x, z] = world(axis, 0, (a + b) / 2)
      shape('box', x, h - 0.409, z, half * 2, 0.738, b - a, edge, axis.a, treadFinish)
      shape('box', x, h - 0.02, z, half * 2, 0.04, b - a, top, axis.a, treadFinish)
    }
  function pad(slab) {
    poly(slab, top, treadFinish)
    for (let i = 0; i < 4; i++) {
      const a = slab[i],
        b = slab[(i + 1) % 4]
      poly([a, b, [b[0], b[1] - 0.78, b[2]], [a[0], a[1] - 0.78, a[2]]], edge, treadFinish)
    }
  }
  pad(landing.map(([x, z]) => [x, turn, z]))
  pad(
    [
      [-half, upper.end],
      [-half, apronEnd(-half)],
      [half, apronEnd(half)],
      [half, upper.end],
    ].map(([u, v]) => {
      const [x, z] = world(upper, u, v)
      return [x, apronHeight(v), z]
    }),
  )
  const point = ([x, z, h], y) => [x, h + y, z]
  for (const line of railLines)
    for (let j = 1; j < line.length; j++) {
      const a = line[j - 1],
        b = line[j]
      const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.75)
      for (let i = 0; i < n + (j === line.length - 1 ? 1 : 0); i++) {
        const p = a.map((c, k) => c + ((b[k] - c) * i) / n)
        beam(point(p, -0.115), point(p, 0.97), 0.049, rail, 'cyl')
      }
      beam(point(a, 0.955), point(b, 0.955), 0.046, rail, 'cyl')
    }
}
