// Follow each measured or reconstructed walk at its original level.
// The reveal is an estimate. Lower the soil alongside it by about two
// inches, blending back to the elevation field across the outer bank.
import {
  pavingPaths as paths,
  hardscape,
  stairApron,
  entrancePads,
  tablePads,
  curbReturns,
  lotApron,
  crossings,
  lawnPanels,
  boulevardGrass,
  mulchBeds,
  roads,
  roadWidth,
  drives,
} from './grounds.js'
import { courtAprons, landingApron, northAsphalt } from './parking.js'
import { cedarEntries, cedarSidewalk, laneWalk } from './cedar-lots.js'
import { officeApron } from './office-drive.js'
import { bedEdge } from './office-stair.js'
import { checkerPath } from './garden-beds.js'
import { seligPaving } from './alumni.js'
import { serviceApron } from './auditorium.js'
import { avenueCurb } from './junction.js'

export const reveal = 0.052
const shoulder = 1.08
const ease = (k) => (k >= 1 ? 1 : k <= 0 ? 0 : k * k * (3 - 2 * k))
const bins = new Map()
const key = (x, z) => Math.floor(x / 4) + 1024 * Math.floor(z / 4)

function index(line, radius, layer, data) {
  const xs = line.map((p) => p[0]),
    zs = line.map((p) => p[1])
  const x0 = Math.floor((Math.min(...xs) - radius) / 4),
    x1 = Math.floor((Math.max(...xs) + radius) / 4)
  const z0 = Math.floor((Math.min(...zs) - radius) / 4),
    z1 = Math.floor((Math.max(...zs) + radius) / 4)
  for (let i = x0; i <= x1; i++)
    for (let j = z0; j <= z1; j++) {
      const k = i + 1024 * j
      if (!bins.has(k)) bins.set(k, { walks: [], plates: [], grass: [], aprons: [], asphalt: [] })
      bins.get(k)[layer].push(data)
    }
}
function segment([x, z], [u, v], radius) {
  const dx = u - x,
    dz = v - z
  return { x, z, dx, dz, radius, inv: 1 / (dx * dx + dz * dz || 1) }
}
function squared(x, z, s) {
  const a = x - s.x,
    b = z - s.z
  const t = Math.max(0, Math.min(1, (a * s.dx + b * s.dz) * s.inv))
  return (a - t * s.dx) ** 2 + (b - t * s.dz) ** 2
}
for (const line of [...paths, Object.assign(cedarSidewalk.slice(), { width: 1.441 })]) {
  if (!line.width) continue
  const radius = line.width / 2
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i]
    index([a, b], radius + shoulder, 'walks', segment(a, b, radius))
  }
}
// Keep the middle of every driveway flush across the sidewalk.
for (const [id, line] of [...roads, ...drives].entries()) {
  // Pine uses the measured curb instead of this road centerline.
  if (id === 0) continue
  for (let i = 1; i < line.length; i++) {
    const radius = (line.width ?? roadWidth(id, i)) * 0.5 - 0.43
    const a = line[i - 1],
      b = line[i]
    index([a, b], radius + 0.36, 'asphalt', segment(a, b, radius))
  }
}

// A junction of two walks is one slab. The union of the capsules used
// here matches the round joins and caps in the map and detail texture.
export function walkDistance(x, z) {
  const bin = bins.get(key(x, z))
  if (!bin) return 2
  let best = 2
  for (const s of bin.walks) best = Math.min(best, Math.sqrt(squared(x, z, s)) - s.radius)
  let plate = 2
  for (const pad of bin.plates) plate = Math.min(plate, polygonGap(x, z, pad))
  for (const lawn of bin.grass) plate = Math.max(plate, -polygonGap(x, z, lawn))
  return Math.min(best, plate)
}

const boundary = (poly) => poly.map((p, i) => segment(p, poly[(i + 1) % poly.length]))
function polygonGap(x, z, edges) {
  let inside = false,
    best = Infinity
  for (const s of edges) {
    if (s.z > z !== s.z + s.dz > z && x < s.x + (s.dx * (z - s.z)) / s.dz) inside = !inside
    best = Math.min(best, squared(x, z, s))
  }
  return (inside ? -1 : 1) * Math.sqrt(best)
}
// Carry the boundary around the wide entrance plazas too, subtracting
// the rounded turf islands between the two academic buildings.
for (const { line, flush } of hardscape) index(line, shoulder, flush ? 'aprons' : 'plates', boundary(line))
for (const pad of [...entrancePads, ...tablePads, ...courtAprons, stairApron])
  index(pad, shoulder, 'plates', boundary(pad))
for (const panel of [...lawnPanels, ...mulchBeds, bedEdge]) index(panel, shoulder, 'grass', boundary(panel))
// The reveal stops at the paved aprons under doors and stair flights.
// Curb returns and the stripes at street crossings also stay flush.
for (const apron of [
  ...courtAprons,
  ...curbReturns,
  ...boulevardGrass,
  ...seligPaving,
  checkerPath,
  ...laneWalk,
  ...cedarEntries,
  officeApron,
  serviceApron,
  bedEdge,
  landingApron,
  northAsphalt,
  lotApron,
  [...paths[47].slice(0, 3), ...avenueCurb.slice(0, 11).reverse()],
  ...crossings.map(([x, z, a, l, w]) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([u, v]) => [
      x + u * w * 0.5 * Math.cos(a) + v * (l * 0.5 + 0.23) * Math.sin(a),
      z - u * w * 0.5 * Math.sin(a) + v * (l * 0.5 + 0.23) * Math.cos(a),
    ]),
  ),
])
  index(apron, 0.36, 'aprons', boundary(apron))
export function exposedEdge(x, z) {
  const local = bins.get(key(x, z))
  if (!local) return 0
  let gap = 1
  for (const apron of local.aprons) gap = Math.min(gap, polygonGap(x, z, apron))
  for (const road of local.asphalt) gap = Math.min(gap, Math.sqrt(squared(x, z, road)) - road.radius)
  if (x > -10.5 && x < 10.5 && Math.abs(z) < 10.5) gap = Math.min(gap, Math.hypot(x, z) - 9.91)
  // The switchback decks, the broad return of the upper court, and the
  // two main lawn stairs have their own visible vertical edges.
  if (x < 0 && x > -11 && Math.abs(z) < 22)
    gap = Math.min(gap, Math.max(x + 0.28, Math.abs(z) - 20.92, -x - 9.73))
  if (x > -35 && x < -8 && z < -24) gap = Math.min(gap, Math.max(-33.1 - x, x + 9.59, -32.1 - z, z + 25.14))
  if (x > -5 && x < 1 && z > 34) gap = Math.min(gap, Math.max(-2.023 - x, x + 0.207, 34.94 - z, z - 45.75))
  if (x > 36 && x < 48 && z < 0) gap = Math.min(gap, Math.max(37.7 - x, x - 47, -7.5 - z, z + 2.72))
  if (x > -87 && x < -80 && z < -20) gap = Math.min(gap, Math.hypot(x + 83.4, z + 25.23) - 2.37)
  if (x > 125 && x < 145 && z > 48 && z < 64)
    gap = Math.min(gap, Math.max(127 - x, x - 143.6, 49 - z, z - 63.42))
  return ease(gap / 0.35)
}

export function vergeDrop(x, z, d = walkDistance(x, z)) {
  if (d <= 0 || d >= shoulder) return 0
  return reveal * ease((shoulder - d) / 0.97) * exposedEdge(x, z)
}
