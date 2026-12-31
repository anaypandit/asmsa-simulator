import { outlines } from './skyline-data.js'
import { nearLine } from './upland.js'
import { rearEdges } from './district-sites.js'

// Two adjoining properties on Central Avenue were joined by the 2025
// roof mask. Cut at existing vertices only. The retained half-metre
// cells give median heights for 111–121, the projecting storefront at
// 135 and the setback tower. Heights are relative to NAVD88 206 m.
// 'against' gives the neighbouring surface at a shared edge. Only draw
// the wall above it, once. The outer perimeter still casts the shade.
function centralPlates([, , , , , tone, points]) {
  const shops = -6.57,
    front = -10.3,
    tower = 16.46
  const retail = [...points.slice(0, 10), points[17], points[18], ...points.slice(33)]
  const projection = points.slice(9, 18)
  const high = points.slice(18, 34)
  const part = (h, foot, wall, against, street, floors) => [
    h,
    h,
    0,
    0,
    1,
    tone,
    foot,
    { wall, against, street, floors },
  ]
  return [
    part(shops, retail, '#8e503c', { 9: front, 11: tower }, frontage(retail, 1, 9, 15, -6.57, -4.28, 4), 2),
    part(front, projection, '#b9ac93', { 8: shops }, frontage(projection, 2, 3, 10, -10.3, -5.79, 5), 1),
    part(tower, high, '#baac90', { 15: shops }, frontage(high, 1, 2, 10, -6.66, 2.598, 3), 10),
  ]
}

// City survey HS-57 shows three five-bay upper sections. For HS-58,
// March returns resolve seven deck levels from -6.65 to 8.93, with
// alternating screens repeating about every 9 m. Carry one projection
// across the simplified street edges so the pattern doesn't restart.
function frontage(foot, first, end, count, datum, pitch, style) {
  const [x, z] = foot[first],
    dx = foot[end][0] - x,
    dz = foot[end][1] - z
  const scale = count / (dx * dx + dz * dz)
  return (i, p) =>
    i >= first && i < end
      ? [((p[0] - x) * dx + (p[2] - z) * dz) * scale, (p[1] - datum) / pitch, style]
      : null
}

// Opposite frontage at 110–128 Central. The 2017 city survey and the
// 2025 flight lines agree on two taller volumes. Trace each step as a
// chord across the existing outline. The four interpolated points are
// on existing edges, preserving the entire silhouette in plan.
function westPlates([, , , , , tone, p]) {
  const edgePoint = (i, j, t) => p[i].map((a, k) => a + (p[j][k] - a) * t)
  const a = edgePoint(0, 1, 0.15),
    b = edgePoint(4, 5, 0.85),
    c = edgePoint(0, 23, 0.6),
    d = edgePoint(7, 8, 0.25)
  const first = [a, ...p.slice(1, 5), b]
  const second = [b, p[5], p[6], c, p[0], a]
  const third = [p[6], p[7], d, ...p.slice(20, 24), c]
  const last = [d, ...p.slice(8, 21)]
  const h0 = -3.07,
    h1 = -4.96,
    h2 = -2.49,
    h3 = -5.82
  const part = (h, foot, wall, against, floors, start, end, count) => {
    const style = foot === first ? 6.25 : floors === 3 ? 6 : 7
    const street = frontage(foot, start, end, count, h, -(h + 15.05) / floors, style)
    return [h, h, 0, 0, 1, tone, foot, { wall, against, street, floors }]
  }
  return [
    part(h0, first, '#985d49', { 5: h1 }, 3, 0, 1, 3),
    part(h1, second, '#b69c7b', { 2: h2, 5: h0 }, 2, 3, 5, 4),
    part(h2, third, '#d2c9b8', { 2: h3, 7: h1 }, 3, 3, 7, 8),
    part(h3, last, '#bd9d72', { 13: h2 }, 2, 8, 13, 10),
  ]
}

export function plates(group) {
  if (group === outlines[98]) return westPlates(group)
  return group === outlines[99] ? centralPlates(group) : [group]
}

// Only the Whittington house lies within the ten-metre camera sweep.
// Guard the actual rear wall in place of the false trunks. Test the
// closed perimeter before the boom can enter it from the playing side.
export function rearWall(x, y, z) {
  return (
    z > 122.66 &&
    x > 104.9 &&
    x < 132.78 &&
    y < 4.52 &&
    rearEdges.some(([edge, base, top, radius]) => y >= base && y < top && nearLine(edge, x, z, radius))
  )
}

// Audited half-metre canopy samples. The nearby set overlaps measured
// roofs and has low July vegetation response. The distant hits form
// tight clusters at roof level around the edges of
// 110–124 and 135 Central. Preserve overhanging trees rooted off the
// roofs, the raw canopy samples and the collision grid. No broad cut.
const echoes = new Map()
for (const [x, z] of [
  // Across Cedar, beyond the southern boundary, and along Central
  [-73.75, -113.25],
  [-81.25, -116.25],
  [-82.75, -108.75],
  [-76.75, -107.25],
  [-25.25, 139.75],
  [-37.75, 140.75],
  [-28.75, 132.25],
  [-19.75, 140.25],
  [-31.75, 140.25],
  [80.75, 143.25],
  // The first hit is the cupola rising to NAVD88 212.09 m.
  [126.25, 133.25],
  // The pediment and curved porch rise 6.6 m and 5.8 m above the
  // hillside here. Both sit beyond the old simplified roof mask.
  [131.75, 132.75],
  [130.25, 138.75],
  [116.25, 125.75],
  [121.25, 129.75],
  [122.75, 138.75],
  [115.25, 138.75],
  [110.75, 129.75],
  [110.75, 141.75],
  [110.75, 135.75],
  [106.25, 126.75],
  [207.75, -122.25],
  [195.75, -124.75],
  [192.75, -108.75],
  [191.75, -120.75],
  [197.75, -119.25],
  [202.25, -125.25],
  [190.25, -114.75],
  [199.25, -113.25],
  [203.75, -117.75],
  // Four-metre background cells (peak positions on the same half-metre grid)
  // The front parapets and rear edge yielded narrow high-intensity
  // groups in the raw returns. One such peak appears on both grids.
  // South gable at Whittington, on the 1.35:1 pitch.
  [124.75, 140.75],
  [207.75, -129.25],
  [209.25, -129.75],
  [219.25, -133.25],
  [223.25, -119.25],
  [218.25, -118.25],
  [294.75, -209.75],
  [295.25, -206.25],
  [245.75, -202.25],
  [251.75, -200.75],
  [254.25, -200.75],
  [295.75, -201.75],
  [296.75, -201.75],
  [294.25, -195.25],
]) {
  if (!echoes.has(x)) echoes.set(x, new Set())
  echoes.get(x).add(z)
}

export const roofEcho = (x, z) => echoes.get(x)?.has(z) ?? false
export const visibleTree = ([x, z, , , detail]) => !!detail || !roofEcho(x, z)
