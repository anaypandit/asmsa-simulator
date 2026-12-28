import {
  avenueLimit,
  streetParking,
  cornerLights,
  signPosts,
  placeMarkers,
  pinePole,
  pineHydrant,
} from './junction.js'
import { bedWalls, cheekWalls } from './pine-landing.js'
import { upperCrowns } from './hillside-data.js'
import { meadowClearance, grove } from './upland.js'
import { parkedCar } from './vehicles.js'
import { bluffs, rockBarrier, bankZ, sectionAt } from './bluff.js'
import { alumniBarriers, byGarden } from './alumni.js'
import { cedarBarriers } from './cedar-lots.js'
import { mast, yardBlock, yardWalls, observedBays } from './parking.js'
import { loadingEdge, stairBank, besideFlight } from './auditorium.js'
import { entranceBarriers } from './pine-entry.js'
import { terraceBarriers } from './pine-terrace.js'
import { driveObstacles } from './office-drive.js'
import { pineBarriers } from './pine-walls.js'
import { insideIncline } from './plaza-walk.js'
import { rampBarriers } from './north-walk.js'
import { plantingBarriers } from './garden-beds.js'
import { gardenBlocks } from './garden-walls.js'
import { stairBlocks } from './terraces.js'
import { edgeWalls, besideReturns, formerWalks } from './frontage.js'
import { contextFootprints } from './neighbors.js'
import { canopy } from './canopy.js'
import { ground, inflate } from './elevation.js'
import { chapelPiers } from './lancet.js'
import { westFloor, westMove } from './selig-stair.js'
import { individualTree } from './branches.js'
import { lawnBarriers } from './academic-lawn.js'
import { plazaBarriers } from './cic-plaza.js'
import { terraceBarriers as cicTerraceBarriers, besideCicStair } from './cic-terrace.js'
import { surface, plazaPoint, cicSign, cicReturn, plazaSeat, officeHandrails } from './landings.js'
import {
  buildings,
  inside,
  local,
  driveEnclosure,
  diningFront,
  world,
  seligAxis,
  cabAxis,
  screenCap,
  academicAxis,
  legacyAxis,
  pineAxis,
  cicAxis,
  chapelAxis,
  chapelCanopy,
  porchColumns,
  pineSupports,
  supports,
  segmentBox,
  volume,
} from './layout.js'
import { flagWall } from './flag-walk.js'
import { courtHandrails, northHandrails } from './path-stairs.js'
import { officeRails, nextToStair } from './office-stair.js'
import { pineStops } from './pine-stone.js'
import { sidewalkOffset } from './pine-street.js'
import {
  paths,
  parkingRows,
  streetDistance,
  wallsByStreet,
  northLimit,
  courtTables,
  officeStones,
} from './grounds.js'

export { ground, gridNorth as north } from './elevation.js'
export { surface, plazaSteps } from './landings.js'
export { buildings, local, world, inside } from './layout.js'
export { roads, paths, lots, crossings, widths } from './grounds.js'
export const PI = Math.PI,
  TAU = PI * 2
export const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function random(seed = 1701) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

export const bounds = [-398, -93, 166, 119]
export const sites = [
  [
    'Student Center',
    'Residential campus',
    20.4,
    0,
    -5,
    0,
    'Three radial paths meet at the semicircular steps. The glass tower connects this lawn to the higher residence court. The Student Center opened in 2012.',
  ],
  [
    'Campus Administration',
    'Clock tower',
    10.4,
    8.6,
    11.5,
    32,
    'The clock rises above the bend in the Campus Administration Building. The Pine Street entrance sits a floor below the courtyard. ASMSA completed the building in 2025.',
  ],
  [
    'Helen Selig Hall',
    'Residential campus',
    9.15,
    -12.36,
    12.5,
    -37.82,
    'The restored convent sits along Alumni Lane. Its pale brick, low hipped roof and narrow link to the former chapel date from different phases of the site.',
  ],
  [
    'Selig Auditorium',
    'Former chapel',
    34.8,
    11.6,
    38.9,
    -20.5,
    'The round window and two gables mark the former chapel. ASMSA completed the preservation project here and at Selig Hall in 2022.',
  ],
  [
    'Academic Building',
    'Whittington Avenue',
    78,
    82,
    100,
    51.55,
    'Look for the staggered blocks, tall recessed windows and covered drop-off. The elevated connector above Pine Street belongs to the former hospital complex.',
  ],
  [
    'Creativity & Innovation Complex',
    'Whittington Avenue',
    144.44,
    58.15,
    125.8,
    83.4,
    'The CIC opened in 2019. Its upper glass wall projects over the stepped plaza. The staircase and ramp sit beside two stepped bays behind a low curved wall.',
  ],
  [
    'Pine Wing',
    'Former hospital · legacy',
    39,
    46.24,
    63,
    21,
    'ASMSA vacated the city-owned hospital in May 2025. The game shows its historic exterior. Demolition is planned.',
  ],
  [
    'Cedar Wing',
    'Former hospital · legacy',
    38.1,
    -82.246,
    56,
    -65.9,
    'This wing of the former hospital faces Cedar Street. The building is shown for historical context. Its current condition is unverified.',
  ],
  [
    'Native Pollinator Garden',
    'Student Center slope',
    0.2,
    -30.36,
    -4.08,
    -32.948,
    'Students began planting in November 2020. Visit eight beds from the hill to the back of Selig Hall. Planting and bloom times are illustrative.',
  ],
  [
    'Upper residence court',
    'Student Center',
    -76.5,
    0.18,
    -54,
    0,
    'About seven metres above the main lawn, two residence wings frame a grass court and the glazed lounge. Behind the court, ASMSA broke ground on the wellness project in December 2026.',
  ],
  [
    'Former St. Joseph’s Hospital',
    'Whittington Avenue · legacy',
    ...formerWalks[1][0],
    ...world(legacyAxis, 1.46, -0.652),
    'The 1927 hospital later housed ASMSA. Look up the stone steps toward the canopy and the crosses high on the parapet. ASMSA moved out in May 2025. The city plans to demolish the complex.',
  ],
  [
    'Greenhouse · 2025',
    'Upper hill',
    -230.42,
    39.49,
    -240.91,
    44.24,
    'This greenhouse stood above the Student Center lot in 2025. Follow the gravel track to the old clearing. Later plans call for moving the greenhouse as part of the wellness project.',
  ],
].map(([name, area, x, z, tx, tz, info], id) => ({
  legacy: [6, 7, 10].includes(id),
  id,
  name,
  area,
  x,
  z,
  tx,
  tz,
  info,
  zoom: id === 11 ? 4.6 : id === 10 ? 7.26 : [6, 7].includes(id) ? 9.9 : id === 8 ? 4.16 : 6,
  pitch: [-0.125, 0.038, 0.028, 0.026, -0.106, 0.034, -0.197, -0.179, 0.248, 0.06, -0.203, 0.063][id],
  yaw: Math.atan2(tx - x, tz - z),
}))
export const home = { x: 33.38, z: 0, yaw: -PI / 2 }
export const trees = [
  ...Array.from({ length: 5 }, (_, i) => individualTree('court' + i)),
  [...world(academicAxis, -6.127, -15.069), 5.583, 1.954],
  individualTree('planter'),
  individualTree('pineCorner'),
  individualTree('plaza'),
  individualTree('plazaSide'),
  individualTree('service'),
  individualTree('plazaBed'),
  // Four distinct crowns on the Whittington lawn. Place trunks on
  // grass, away from the historic drive and its overhanging branches.
  [...world(legacyAxis, 33.167, 35.23), 17.294, 6.79],
  [...world(legacyAxis, 25.818, -31.734), 11.56, 5.864],
  [...world(legacyAxis, 33.938, -42.474), 11.938, 4.347],
  [...world(legacyAxis, 11.794, -47.973), 18.507, 6.529],
  [...world(pineAxis, -15.283, 9.445), 7.524, 1.737],
  // Grass climbs behind the upper lot. These local crowns reach
  // about 220.3, 221.6 and 220.8 m, respectively.
  [-107.16, -37.1, 10.28, 4.18],
  [-103.21, -28.91, 7.965, 4.32],
  [-112.16, -27.26, 6.011, 3.65],
  [-108.53, -68.11, 16.56, 6.22],
  [-102.145, -73.614, 20.6, 6.72],
  [-83.68, -47.324, 7.242, 2.911],
  [-115.1, -76.89, 13.48, 6.06],
  [-3.72, -30.58, 5.58, 1.83],
  individualTree('island'),
  ...Array.from({ length: 4 }, (_, i) => individualTree('stand' + i)),
  // Lower echo band seen between the flags and the long pine trunks.
  individualTree('flagBank'),
  individualTree('overlook'),
  individualTree('overlookSide'),
  [154.316, -45.835, 4.962, 2.28],
  [157.84, -2.31, 6.964, 3.104],
  [168.535, -6.843, 21.889, 6.215],
  [155.463, -15.549, 7.112, 2.69],
  [156.236, -29.079, 6.964, 2.27],
]
// Filter representative peaks away from curbs and the individually placed trees.
const detail = trees.slice()
for (const [x, z, h, r] of canopy) {
  // Overlapping peaks on the island include a broad continuous
  // crown, a transformer bank and high wires above a clear walk.
  if (x > 147.86 && x < 177.1 && z > -57.419 && z < 3.223) continue
  // At the uphill end of the Pine Wing, stacked returns in a vertical
  // line follow the roof and wall. There is no crown above the grass.
  if (Math.hypot(x - 41.75, z - 29.25) < 0.8) continue
  // A lower local maximum on the high side of the Pine Street
  // stand belongs to the same overhanging bough as the measured crown.
  if (Math.hypot(x + 6.25, z - 35.25) < 0.4) continue
  // Near Whittington a lamp arm, two suspended lines and the top
  // of the bell tower also generate multiple returns. The July image
  // shows an open sidewalk and stone forecourt under those peaks.
  if (x > 151.9 && x < 181.41 && z > 1.79 && z < 25.01) continue
  if (
    streetDistance(x, z) < 0.89 ||
    detail.some(([a, b, _, d]) => Math.hypot(x - a, z - b) < (r + d) * 0.63)
  )
    continue
  if (buildings.some((b) => inside(b, x, z, 1.3)) || contextFootprints.some((b) => inside(b, x, z, 1.85)))
    continue
  if (x >= -90.29 && x < -15.68 && z > -69.1 && z < -60.481) {
    const row = sectionAt(bluffs[0], x)
    const back = bankZ(row, row[7]) + 0.324
    if (z < back) {
      const height = h + ground(x, z) - surface(x, back)
      trees.push([x, back, Math.max(3.16, height), Math.min(r, Math.max(1.64, height * 0.542))])
      continue
    }
  }
  if (x > 52 && x < 68 && z > 52 && z < 93) {
    const [u, v] = local(cicAxis, x, z)
    // The narrow peak at the street corner is a pole. Three taller
    // canopies overhang the retaining wall from the high side.
    if (Math.hypot(u + 62.28, v + 40.36) < 2.46) continue
    if (u > -61.58 && u < -59.18 && v < -4.31 && v > -21.5) {
      const stem = world(cicAxis, -62.06, v)
      trees.push([...stem, h + ground(x, z) - surface(...stem), r])
      continue
    }
  }
  // The crowns over the uphill car row extend several metres past
  // its curb. The low branch returns are on the wooded bank behind it.
  if (x > -195 && x < -182 && z >= 30 && z < 35.5) {
    const edge = 35.19 - 0.055 * (x + 188)
    trees.push([x, edge, h + ground(x, z) - surface(x, edge), r])
    continue
  }
  // Crown peaks overhang the line of parking on Pine. Preserve their
  // absolute height when setting the stems behind the parking curb.
  if (x > -55.1 && x < -9.47 && z > 41.23 && z < 47.91) {
    const toe = 41.404 + Math.max(0, x + 40) * 0.109
    const back = Math.min(z, toe)
    trees.push([x, back, h + ground(x, z) - surface(x, back), r])
    continue
  }
  // Keep trunks on the far side of the CIC drive when a crown peak
  // overhangs the asphalt. The airborne data sees the tops of the trees.
  if (x > 83 && x < 153 && z > 103 && z < 130) {
    const [u, v] = local(cicAxis, x, z)
    const edge = Math.min(32.45, 29.37 - 0.108 * u)
    if (u > -38 && u < 21 && v > 23.53 && v < edge) {
      trees.push([...world(cicAxis, u, edge + 0.34), h, r])
      continue
    }
  }
  trees.push([x, z, h, r])
}
trees.push(...grove(upperCrowns, trees, ground))
export const tables = [
  // Movable furniture on the Selig lawn and the isolated slab
  // between the outer walk and the former hospital.
  ...courtTables,
  // The patio tables move between photographs. Two clusters have
  // raised returns. The third dark patch is less certain.
  [-44.538, -4.032, 0.072],
  [-44.315, 0.857, -0.134],
  [-44.378, 3.383, 0.018],
]
// The three upright clusters beside the CAB have unequal top elevations.
// Pole heights include an allowance for the finials above the fabric.
export const flagpoles = [
  [-2.51, 31.38, 212.26],
  [-2.55, 33.25, 213.81],
  [-2.57, 35.12, 212.22],
]
// [x, z, angle, banner, fixture type]. Only one residence court lamp
// has a likely return. The other spacings follow the upper lawn photo.
export const lamps = [
  ...[
    [-74.592, -12.153],
    [-64.941, -11.051],
    [-55.616, -9.963],
    [-72.451, 11.966],
    [-62.958, 10.781],
    [-53.59, 9.61],
  ].map(([x, z]) => [x, z, 0, 0, 'tube']),
  // Heads and heights are approximate. One low fixture is visible
  // above the planter in the upper campus panorama.
  [-2.95, 9.41, 0, 0, 'planter'],
  [-2.434, -28.885, 0, 0, 'disk'],
  ...[-7.304, 17.14].map((v) => [...world(cicAxis, -41.488, v), cicAxis.a, 0, 'lot']),
  [112.19, 69.93, 0, 0, 'flare'],
  [119.73, 66.02, 0, 0, 'flare'],
  [140.558, 52.666, 0, 0, 'flare'],
  [91.38, 70.02, 0, 1],
  [-87.54, -27.78, 0, 1],
  [-77.754, -43.673, -1.57, 0, 'lot'],
  [-49.377, -45.989, -1.57, 0, 'lot'],
  [-20.084, -47.162, -1.57, 0, 'lot'],
  [...world(cicAxis, -61.36, -23.94), cicAxis.a, 1, 'lot'],
]
export const bins = [
  [0.36, 4.619, 'square'],
  [3.719, 28.021, 'square'],
  [27.87, -15.95],
  [106.42, 66.76],
]
export const curbCars = streetParking.map(([x, z, a]) => parkedCar(x, z, a))
export const props = [
  ...curbCars,
  ...[...cornerLights, ...signPosts, pinePole].map((post) => {
    const [x, z, h] = post
    const plaque = placeMarkers.includes(post)
    return {
      x,
      z,
      h,
      w: 0.18,
      d: plaque ? 1.004 : 0.18,
      a: plaque ? 0.068 : 0,
      y: ground(x, z),
      kind: 'post',
    }
  }),
  {
    x: pineHydrant[0],
    z: pineHydrant[1],
    y: ground(...pineHydrant),
    a: 0.116,
    kind: 'hydrant',
    w: 0.34,
    d: 0.34,
    h: 0.96,
  },
  ...rockBarrier,
  ...cedarBarriers,
  ...alumniBarriers,
  ...loadingEdge.barriers,
  ...stairBank.barriers,
  ...terraceBarriers,
  ...driveEnclosure,
  volume(cicAxis, 'wall', 19.39, 20.54, 19.88, 20.14, 192.68, 198.32),
  volume(cicAxis, 'box', -21.31, -19.37, 20.223, 21.73, 197.027, 199.16),
  volume(cicAxis, 'hydrant', 23.416, 23.748, 16.54, 16.89, 192.451, 193.42),
  ...bedWalls,
  ...cheekWalls,
  ...officeHandrails.map(([a, b]) => {
    const rail = segmentBox(a, b, 0.072, a[2] - b[2] + 1.132, b[2] - 206 - 0.14)
    // Include the round end posts beyond the centers of the rails.
    rail.w += 0.072
    return rail
  }),
  ...[14.304, 17.227].map((t) => volume(seligAxis, 'wall', t - 0.12, t + 0.12, 4.96, 9.18, 204.94, 207.34)),
  ...[14.077, 17.281].map((t) =>
    volume(seligAxis, 'wall', t - 0.052, t + 0.052, 4.96, 7.157, 206.412, 207.784),
  ),
  // Low plinths beside the rear porch are visible in the two laser swaths.
  volume(seligAxis, 'base', 1.574, 3.097, -8.36, -5.09, 204.635, 206.598),
  ...[-1.452, 1.451].map((t) =>
    volume(seligAxis, 'post', t - 0.064, t + 0.064, -8.031, -7.868, 204.926, 207.496),
  ),
  volume(seligAxis, 'return', 16.92, 17.353, 4.56, 5.136, 204.94, 206.64),
  ...chapelPiers
    .filter((pier) => !pier.upper)
    .map(({ side, outer, v, width, base }) =>
      volume(
        chapelAxis,
        'pier',
        Math.min(outer, side),
        Math.max(outer, side),
        v - width / 2,
        v + width / 2,
        base,
        213.36,
      ),
    ),
  ...chapelCanopy.posts.map((t) =>
    volume(chapelAxis, 'post', t - 0.046, t + 0.046, 18.053, 18.355, 206.4, 209.13),
  ),
  ...flagpoles.map(([x, z, top]) => ({
    x,
    z,
    w: 0.16,
    d: 0.16,
    a: 0,
    y: surface(x, z),
    h: top - 206 - surface(x, z),
  })),
  ...bins.map(([x, z, type]) => ({
    x,
    z,
    w: type === 'square' ? 0.68 : 0.55,
    d: type === 'square' ? 0.68 : 0.55,
    a: 0,
    y: surface(x, z),
    h: 1.05,
  })),
  mast,
  ...yardWalls,
  ...pineSupports,
  ...supports,
  ...porchColumns,
  ...diningFront.posts.map((z) => ({
    kind: 'post',
    x: diningFront.columnX,
    z,
    y: surface(diningFront.columnX, z) - 0.08,
    a: 0,
    w: 0.219,
    d: 0.219,
    h: 8.62,
  })),
  ...edgeWalls,
  ...pineBarriers,
  ...driveObstacles,
  ...pineStops,
  ...entranceBarriers,
  ...wallsByStreet.flatMap((line, j) =>
    line
      .slice(1)
      .map((p, i) =>
        segmentBox(line[i], p, 0.25, (j === 1 ? 1.17 : 0.48) + Math.max(p[2], line[i][2]) + 13.8, -13.8),
      ),
  ),
  ...tables.map(([x, z, a]) => ({ x, z, a, w: 1.89, d: 1.89, h: 0.8, y: ground(x, z) })),
  ...stairBlocks,
  ...gardenBlocks,
  ...rampBarriers,
  ...officeRails,
  ...officeStones.filter((s) => s.h > 0.3).map((s) => ({ ...s, kind: 'stones', y: ground(s.x, s.z) })),
  ...flagWall,
  ...courtHandrails,
  ...northHandrails,
  volume(cabAxis, 'screen', -10.866, 4.164, -7.606, -4.9, 205.402, 207.58),
  volume(cabAxis, 'screen', ...screenCap),
  cicSign,
  cicReturn,
  volume(cicAxis, 'return', 17.12, 19.59, -10.63, -9.76, 192.15, 195.04),
  ...Array.from({ length: 10 }, (_, i) => {
    const { start, end, inside, outside } = plazaSeat
    const centre = (t) => plazaPoint((inside + outside) / 2, start + ((end - start) * t) / 10)
    return segmentBox(centre(i), centre(i + 1), outside - inside, 0.755, -12.427)
  }),
  ...plazaBarriers,
  ...cicTerraceBarriers,
  ...lawnBarriers,
  { x: -5.72, z: -30.32, a: 0, w: 5.8, d: 2.52, h: 1.45 },
  ...plantingBarriers,
]
export const cars = []
const northCars = random(562),
  plazaCars = random(759158455)
for (const row of parkingRows) {
  const [x, z, count, a, pitch = 2.83, , , accessible = 0, bay = 0] = row
  const observed = observedBays.get(row)
  const rng = x > 40 ? plazaCars : northCars
  for (let j = 0; j < count - accessible; j++) {
    const [X, Z] = world({ x, z, a }, (j - (count - 1) / 2) * pitch, 0)
    if (
      (observed ? !observed.has(j) : rng() < 0.64) ||
      streetDistance(X, Z) < 2.45 ||
      buildings.some((b) => inside(b, X, Z, 2.5))
    )
      continue
    if (inside(yardBlock, X, Z, 2.5) || contextFootprints.some((b) => inside(b, X, Z, 2.5))) continue
    if (paths.some((line) => line.some(([u, v]) => Math.hypot(u - X, v - Z) < 3.28))) continue
    const y = ground(X, Z)
    const strip = [-2, 2].map((v) => ground(...world({ x: X, z: Z, a: a + bay }, 0, v)))
    if (Math.abs(strip[1] - strip[0]) > 0.44 || Math.abs(strip[0] - y) > 0.3) continue
    const heading = a + bay + ((observed ? row[6] < 0 : rng() < 0.5) ? PI : 0)
    // A car just outside the camera ray can still fill half the arrival
    // frame. Keep the first bays around all landing points empty.
    if (sites.some((s) => Math.hypot(s.x - X, s.z - Z) < 8)) continue
    cars.push(parkedCar(X, Z, heading, observed?.get(j)))
  }
}
export const obstacles = [
  ...buildings,
  ...contextFootprints,
  ...props,
  ...cars,
  ...[...trees, ...lamps].map(([x, z, h]) => ({
    x,
    z,
    w: h > 8 ? 0.48 : 0.29,
    d: h > 8 ? 0.48 : 0.29,
    a: 0,
    h: 4,
    y: ground(x, z),
  })),
]

// Spatial hash of collision rectangles. Precompute trigonometry for movement,
// path planning and controller sweeps on phones.
const buckets = new Map()
function bucketKey(i, j) {
  return i + j * 128
}
for (const b of obstacles) {
  const r = Math.hypot(b.w, b.d) * 0.5 + 2
  const obj = { ...b, c: Math.cos(b.a), s: Math.sin(b.a) }
  for (let i = Math.floor((b.x - r) / 10); i <= Math.floor((b.x + r) / 10); i++) {
    for (let j = Math.floor((b.z - r) / 10); j <= Math.floor((b.z + r) / 10); j++) {
      const k = bucketKey(i, j)
      if (!buckets.has(k)) buckets.set(k, [])
      buckets.get(k).push(obj)
    }
  }
}

// Check the whole line against the oriented post and wall footprints.
// Even a 10 cm sample interval can miss the clipped corner of a handrail.
// The separating axes are the two local axes and the segment normal.
export function hitsObstacles(a, b, pad = 0.36) {
  const mx = (a.x + b.x) / 2,
    mz = (a.z + b.z) / 2,
    dx = b.x - mx,
    dz = b.z - mz
  const minI = Math.floor(Math.min(a.x, b.x) / 10),
    maxI = Math.floor(Math.max(a.x, b.x) / 10)
  const minJ = Math.floor(Math.min(a.z, b.z) / 10),
    maxJ = Math.floor(Math.max(a.z, b.z) / 10)
  for (let i = minI; i <= maxI; i++)
    for (let j = minJ; j <= maxJ; j++) {
      const bucket = buckets.get(bucketKey(i, j))
      if (!bucket) continue
      for (const r of bucket) {
        const x = mx - r.x,
          z = mz - r.z
        const u = x * r.c - z * r.s,
          du = dx * r.c - dz * r.s,
          w = r.w * 0.5 + pad
        if (Math.abs(u) >= w + Math.abs(du)) continue
        const v = x * r.s + z * r.c,
          dv = dx * r.s + dz * r.c,
          d = r.d * 0.5 + pad
        if (Math.abs(v) >= d + Math.abs(dv)) continue
        if ((!du && !dv) || Math.abs(du * v - dv * u) < Math.abs(dv) * w + Math.abs(du) * d) return true
      }
    }
  return false
}

// Abrupt changes in the DEM correspond to walls and cut banks. Avoid them
// during play, including when choosing an arbitrary pin on the atlas.
const cols = (bounds[2] - bounds[0]) * 2 + 1
const rows = (bounds[3] - bounds[1]) * 2 + 1
// The standalone build packs these two masks losslessly. Node tools and
// unbundled tests run the underlying algorithms on the source terrain.
/* global CAMPUS_SLOPES, CAMPUS_REACH */
export const steep = typeof CAMPUS_SLOPES === 'string' ? inflate(CAMPUS_SLOPES) : computeSlopes()
function computeSlopes() {
  const steep = new Uint8Array(cols * rows)
  for (let r = 0; r < rows; r++)
    for (let i = 0; i < cols; i++) {
      const x = bounds[0] + i / 2,
        z = bounds[1] + r / 2
      const grade = Math.hypot(
        surface(x + 0.38, z) - surface(x - 0.38, z),
        surface(x, z + 0.38) - surface(x, z - 0.38),
      )
      // The switchbacks have solid side walls. Adjacent treads may differ
      // by an entire storey across a wall. Compare grades on the runs only.
      const terrace = x >= -9.97 && x <= -1.1 && Math.abs(z) >= 4.9 && Math.abs(z) <= 21.24
      const onRamp =
        x >= -30 && x <= -9.5 && z >= -47.6 && z <= -25.46 && (z >= -32.23 || (x >= -18.69 && x <= -15.34))
      // Both edges of the Selig entrance cut have collision walls too.
      const sunkenLanding = x > 21.1 && x < 27.81 && z > -28.1 && z < -20.65
      const byCedarStair = x >= -16.47 && x <= -14.04 && z >= -74.75 && z <= -66.56
      if (
        !terrace &&
        !onRamp &&
        !sunkenLanding &&
        !byCedarStair &&
        grade > 0.63 &&
        !besideCicStair(x, z) &&
        !besideReturns(x, z) &&
        !besideFlight(x, z) &&
        !nextToStair(x, z)
      )
        steep[r * cols + i] = 1
    }
  return steep
}
export function steepGround(x, z) {
  const a = Math.round((x - bounds[0]) * 2),
    b = Math.round((z - bounds[1]) * 2)
  return steep[a + b * cols] === 1
}
// The route grid needs additional clearance from the edge of each drop.
function margin(grid) {
  const mask = new Uint8Array(grid.length)
  for (let i = 0; i < grid.length; i++)
    if (grid[i]) {
      for (const d of [-cols, 0, cols]) for (let k = -1; k <= 1; k++) mask[i + d + k] = 1
    }
  return mask
}
const risk = margin(steep)
function conflict(x, z, pad) {
  // Leave the planner a small margin when walking along a map boundary.
  const rim = Math.max(0, pad - 0.36)
  if (
    x < bounds[0] + rim ||
    x > bounds[2] - rim ||
    (x > 151 - rim && x > avenueLimit(z) - rim) ||
    z > bounds[3] - rim ||
    z < Math.max(bounds[1], northLimit(x)) + rim
  )
    return true
  // The 2025 walk extends over the overgrown terrace, independent of the
  // proposed field, shop and wellness center in the design layers.
  if (x < -182 + rim) {
    if (meadowClearance(x, z) < rim) return true
  } else if (x < -94 + rim && (z > 26 - rim || (z < -45 + rim && x < -106 + rim))) return true
  if (
    (x < -98 + rim && z > 18.325 - (x + 133) * 0.06046 - rim && x > -165 - rim) ||
    (z > 65 - rim && x < 42 + rim && z > 68 + x * 0.15 - rim) ||
    // The 2025 returns show dense growth at the lip of the cut bank.
    (z > 56 && x > -54.8 && x < 41.3 && sidewalkOffset(x, z) > 0.975 - rim)
  )
    return true
  const index = Math.round((x - bounds[0]) * 2) + Math.round((z - bounds[1]) * 2) * cols
  const guardedStair = x >= -16.97 && x <= -14.059 && z >= -74.683 && z <= -66.596
  if (
    steep[index] ||
    (pad > 0.5 &&
      risk[index] &&
      !insideIncline(x, z) &&
      !besideCicStair(x, z) &&
      !guardedStair &&
      !besideReturns(x, z) &&
      !nextToStair(x, z))
  )
    return true
  const bucket = buckets.get(bucketKey(Math.floor(x / 10), Math.floor(z / 10)))
  if (bucket)
    for (const b of bucket) {
      const u = x - b.x,
        v = z - b.z
      if (Math.abs(u * b.c - v * b.s) < b.w * 0.5 + pad && Math.abs(u * b.s + v * b.c) < b.d * 0.5 + pad)
        return true
    }
  return false
}
// Flood the navigation lattice from the lawn. Narrow gaps left between
// overlapping walls and turf on isolated ledges cannot be pin destinations.
export const connected = typeof CAMPUS_REACH === 'string' ? inflate(CAMPUS_REACH) : access()
if (steep.length !== cols * rows || connected.length !== steep.length) throw Error('Invalid terrain masks')
const flood = margin(connected)
function access() {
  const flood = new Uint8Array(steep.length)
  const connected = new Uint8Array(steep.length)
  const start = Math.round((home.x - bounds[0]) * 2) + Math.round((home.z - bounds[1]) * 2) * cols
  const q = new Int32Array(steep.length)
  let head = 0,
    tail = 0
  function add(i) {
    if (flood[i] || i < 0 || i >= steep.length) return
    flood[i] = 1
    const x = bounds[0] + (i % cols) * 0.5,
      z = bounds[1] + Math.floor(i / cols) * 0.5
    // The 1.38 m returns and the passage beneath Selig’s canopy are
    // rotated off the .5 m grid. A .66 m buffer would close both routes.
    // Allow the avatar radius plus a smaller margin at these passages.
    // The last flagpole and the handrail force a slight dogleg after
    // the planter. Keep 43.5 cm clear as we cross the upper landing.
    const atFlagTurn = x >= -2 && x <= -1.5 && z >= 34.5 && z <= 35.5
    const atNorthSteps = x > -86 && x < -81 && z > -28 && z < -22
    const atChapel = x > 37.5 && x < 41.5 && z > -7.5 && z < -3.4
    // On the narrow shoulder of Alumni Lane, z = -54.5 brushes the
    // asphalt. The next row is clear of the wall for a single walker.
    const shoulder = z === -54 && x >= -14 && x <= 20
    if (
      conflict(
        x,
        z,
        besideReturns(x, z) ||
          besideFlight(x, z) ||
          nextToStair(x, z) ||
          shoulder ||
          byGarden(x, z) ||
          besideCicStair(x, z)
          ? 0.397
          : atChapel || atNorthSteps || atFlagTurn
            ? 0.435
            : 0.66,
      )
    )
      return
    connected[i] = 1
    q[tail++] = i
  }
  add(start)
  while (head < tail) {
    const i = q[head++]
    if (i % cols) add(i - 1)
    if (i % cols < cols - 1) add(i + 1)
    add(i - cols)
    add(i + cols)
  }
  return connected
}
export function blocked(x, z, pad = 0.36) {
  if (conflict(x, z, pad)) return true
  const index = Math.round((x - bounds[0]) * 2) + Math.round((z - bounds[1]) * 2) * cols
  return !flood[index]
}
// A flat campus coordinate cannot identify a tread in a stacked flight.
export function footing(p, x = p.x, z = p.z) {
  return (p.seligLevel == null ? null : westFloor(p, x, z)) ?? surface(x, z)
}
export function move(p, dx, dz) {
  const steps = Math.ceil(Math.hypot(dx, dz) / 0.13)
  for (let i = 0; i < steps; i++) {
    if (westMove(p, dx / steps, dz / steps)) continue
    if (!blocked(p.x + dx / steps, p.z + dz / steps)) {
      p.x += dx / steps
      p.z += dz / steps
      continue
    }
    if (!blocked(p.x + dx / steps, p.z)) p.x += dx / steps
    if (!blocked(p.x, p.z + dz / steps)) p.z += dz / steps
  }
}
