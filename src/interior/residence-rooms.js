import { toilet, vanitySink as basin } from './bath-fixtures.js'
import { washDay } from './student-laundry.js'
import { studentRoom } from './student-rooms.js'
import { diningRoof } from './dining-overhead.js'
import { kitchenDetails } from './kitchen-details.js'
import { pantry, servery } from './servery.js'
import {
  diningChair,
  diningTable,
  dispenser,
  lunchPlate,
  placeSetting,
  tableCard,
} from './dining-details.js'
import { returnStair } from './stairs.js'
import { sleeping } from './suites.js'
import { atrium, gallery, library, libraryAnnex } from './library.js'
import { tower, towerBay, endLounge, towerStair } from './residence-tower.js'
import { supportRoom } from './support.js'
import { half, sequence } from './model.js'
import { sink } from './teach-details.js'
import { table, cabinet, book, cup, ink, steel, paper, moss, navy } from './furniture.js'

function cafeteriaSet(f, k) {
  const n = 4
  const round = k % 4 === 0 && k !== 4
  diningTable(f, k === 19 ? 1 : k, round)
  for (let j = 0; j < n; j++) {
    const a = j < 2 ? 1 : -1
    const t = round
      ? f.at(0, 0, j * half + 0.42).at(0, -0.759)
      : f.at(((j % 2) - 0.5) * 0.739, -a * 0.596, j < 2 ? 0 : Math.PI)
    const offset = round ? 0 : Math.sin(k * 1.73 + j * 3.72)
    diningChair(t.at(0, -0.012 * offset, 0.087 * offset), j + k * 4 + (k === 3 || k === 4 ? 2 : 0))
  }
  const g = f.at(0, 0, (k % 2) * Math.PI, 0.751)
  if (k === 4) {
    // Two small square tops together at the courtyard end.
    f.box(0, 0.751, 0, 0.008, 0.002, 0.81, 'metal #71665b')
  } else dispenser(k === 3 ? g.at(-0.009, -0.228, -0.084) : g, k)
  if ([0, 1, 7, 9, 11, 13, 19, 22, 28].includes(k))
    tableCard(g.at(-0.204, -0.016, 0.064 * ((k % 4) - 1)), k % 3 === 1)
  // Place service along the open edge of occupied tabletops and leave
  // clear space for each sitter's forearms.
  if ([2, 6, 10, 15].includes(k)) {
    const side = k === 2 || k === 15 ? 1 : -1
    for (const s of [-1, 1]) {
      if (k === 10 || k === 15) {
        placeSetting(f.at(side * 0.411, s * 0.185, s > 0 ? Math.PI : 0, 0.751), k)
      } else if ((k === 2 && s === -1) || (k === 6 && s === 1)) {
        placeSetting(f.at(0.407, s * 0.185, s > 0 ? Math.PI : 0, 0.751), k)
      }
    }
  } else if (k === 3) {
    placeSetting(f.at(-0.386, -0.171, 0, 0.751), 17)
  } else if (k === 5 || k === 7) {
    book(f.at(-0.381, 0.028, 0.19, 0.751), 0.196, k === 7 ? navy : moss)
    cup(f.at(-0.566, 0.182, 0, 0.751), k === 7 ? paper : navy)
  }
}
function cafe(f, w) {
  const { hw, sideZ, flare } = diningRoof(f, w)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const k = j + (s + 1) * 2
      if (k === 3) cafeteriaSet(f.at(4.303, -2.812, -0.023), k)
      else if (k === 2) cafeteriaSet(f.at(1.081, -2.727, -0.035), k)
      else if (k === 4) cafeteriaSet(f.at(-4.349, 4.323, half), k)
      else
        cafeteriaSet(f.at(-4.568 + j * 2.957, s * [4.406, 3.627, 3.606, 4.043][j], j % 2 ? 0.03 : -0.04), k)
    }
    for (let j = 0; j < 3; j++)
      cafeteriaSet(f.at(-3.142 + j * 2.749, s * 1.454, j % 2 ? 0.14 : -0.09), j + (s + 1) * 3 + 8)
    const center = s < 0 ? 0.28 : -0.664
    const row = f.at(center, sideZ(s, center) - s * 0.695, s * Math.atan2(flare(s), w))
    const last = s < 0 ? 1 : 3
    for (let i = -3; i <= last; i += 2) diningTable(row.at(i * 0.748, 0), 1, false, 0.668)
    for (let j = -3; j <= last; j++)
      diningChair(row.at(j * 0.802, -s * 0.469, s > 0 ? 0.046 : Math.PI + 0.039), j + 4)
    placeSetting(row.at(0.867, -s * 0.056, s < 0 ? Math.PI : 0, 0.751), s < 0 ? 4 : 8)
    for (const x of [-1.776, s < 0 ? 0.524 : 1.776]) {
      const at = row.at(x, s * 0.121, s > 0 ? Math.PI : 0, 0.751)
      dispenser(at, x < 0 ? 1 : 2)
      tableCard(at.at(0.197, 0, 0.145), x < 0)
    }
  }
  // P0662 shows a round two-top at the near end of this row. Keep its
  // seats on the short axis of the aisle, clear of the lobby approach.
  const end = f.at(3.512, -5.314, -0.064)
  diningTable(end, 5, true)
  dispenser(end.at(-0.068, 0.279, -half, 0.751), 17)
  lunchPlate(end.at(0.052, -0.079, 0.77, 0.751), 17)
  for (const s of [-1, 1]) diningChair(end.at(-s * 0.759, 0, s * half), s + 1)
  for (const s of [-1, 1]) {
    cafeteriaSet(f.at(s < 0 ? 5.564 : 5.235, s < 0 ? -1.162 : 1.474, s * 0.039), s < 0 ? 19 : 22)
    cafeteriaSet(f.at(-5.934, s * 1.573, -s * 0.142), s < 0 ? 24 : 28)
  }
  // The exterior sunshades are rendered by the outside camera.
  f.target(hw - 1.42, 0.17, -half - 0.047, -0.087)
}
function wingStair(f, w, d) {
  const sign = f.room.id.startsWith('s') ? -1 : 1
  const q = f.at(sign * (w / 2 - 1.496), d / 2 - Math.min(1.878, d - 3.96))
  returnStair(q, {
    mirrored: sign < 0,
    w: 2.601,
    land: 1.142,
    travel: 2.65,
    steps: 11,
    metal: 'metal #545a58',
  })
  const side = f.at(-sign * (w / 2 - 0.139), -0.944, sign * half)
  side.box(0, 1.709, -0.024, 1.734, 0.39, 0.042, steel)
  side.label(0, 1.709, 0, 1.711, 0.368, f.room.name + '   /   ' + f.model.floor.label, navy, paper)
  // Mount the light on the wall at each landing. Above the flights
  // there is open air to the underside of the next stair.
  const lamp = side.at(-sign * 0.242, 0.092, 0, 2.547)
  lamp.box(0, 0, -0.065, 1.563, 0.168, 0.152, 'metal #747779')
  lamp.box(0, 0, 0.023, 1.464, 0.115, 0.029, 'glow #fff9e9')
  lamp.light(0, -0.088, 0.119, 2.392, 0.924)
  f.target(-sign * 0.562, d / 2 - 0.589, Math.PI - sign * 0.114, 0.038)
}
const inox = 'metal #b9bcb9'
const graphite = 'metal #393b3d'
function hood(f, span) {
  f.box(0, 2.433, -0.016, span, 0.457, 0.953, inox)
  f.box(0, 2.208, 0.041, span - 0.099, 0.061, 0.801, graphite)
  f.box(0, 2.962, -0.214, span * 0.612, 0.611, 0.507, inox)
  f.box(0, 2.193, 0.374, span * 0.819, 0.027, 0.073, 'glow #fff6dd')
  const count = Math.ceil(span / 0.147)
  const limit = span / 2 - 0.189
  sequence(-limit, limit, count, (x) => f.box(x, 2.161, 0.036, 0.035, 0.047, 0.557, inox))
}
function kitchen(f, w, d) {
  const sides = [-1, 1]
  // Leave the near jamb clear so the modeled leaf can swing into
  // the kitchen without crossing the numbered clock in the servery.
  const wall = f.at(-w / 2 + 0.565, -3.255, half)
  const hot = wall.at(-0.863, 0)
  cabinet(hot, 3.661, 0.801, 0.873, inox)
  hood(hot, 3.879)
  for (let k = -2; k <= 2; k++) {
    const q = hot.at(k * 0.677, 0)
    for (const s of sides) q.cyl(0, 0.892, s * 0.172, 0.289, 0.042, graphite)
    for (const x of [-0.16, 0.16]) q.cylinder(x, 0.781, 0.448, 0.051, 0.075, 0.051, graphite, 0, half)
    if (k % 2 === 0) continue
    q.cyl(0, 1.04, -0.18, 0.306, 0.257, inox)
    q.cyl(0, 1.18, -0.18, 0.332, 0.028, steel)
    q.cyl(0, 1.211, -0.18, 0.092, 0.047, graphite)
    for (const s of sides) q.box(s * 0.17, 1.116, -0.18, 0.067, 0.032, 0.135, ink)
  }
  for (const x of [-3.34, 1.921, 3.341]) {
    const q = wall.at(x, 0.117)
    q.box(0, 1.142, 0, 1.234, 2.283, 0.906, inox)
    q.block(0, 0, 1.247, 0.983, 2.284)
    for (const k of sides) {
      const p = q.at(k * 0.305, 0.455)
      p.box(0, 1.101, 0, 0.593, 1.829, 0.055, 'metal #a5a8a7')
      p.rod([-k * 0.21, 0.836, 0.079], [-k * 0.21, 1.597, 0.079], 0.025, graphite)
      for (const h of [0.855, 1.58]) p.rod([-k * 0.21, h, 0], [-k * 0.21, h, 0.089], 0.022, graphite)
    }
    for (let j = 0; j < 5; j++) q.box(0, 2.057 + j * 0.04, 0.457, 0.992, 0.018, 0.037, graphite)
  }
  const sinkLine = f.at(w / 2 - 0.556, -0.476, -half)
  cabinet(sinkLine, d - 2.432, 0.791, 0.892, inox)
  for (const j of [-1, 0, 1]) sink(sinkLine.at(j * 0.668, 0, 0, 0.893))
  for (const z of [-3.824, 2.525]) {
    const bench = f.at(-0.052, z, half)
    table(bench, 3.626, 1.114, 0.913, inox)
    bench.box(0, 0.248, 0, 3.464, 0.064, 0.961, inox)
    for (let i = -2; i <= 2; i++) {
      const q = bench.at(i * 0.646, 0)
      q.box(0, 0.352, 0, 0.579, 0.147, 0.339, 'metal #939b99')
      q.box(0, 0.418, 0, 0.594, 0.039, 0.377, inox)
      q.box(0, 0.938, 0, 0.561, 0.054, 0.365, i % 2 ? paper : '#79786a')
      if (i % 2) q.cyl(0, 1.034, 0, 0.304, 0.153, steel)
    }
  }
  kitchenDetails(f, w, d)
  f.target(0.72, d / 2 - 0.859, Math.PI + 0.166, 0.141)
}
// Typical suites share a pair of basins opposite the shower and WC.
// The end and corner variants have a single basin. Fittings are
// representative. The doors are arranged to clear the side aisle.
function bathroom(f, w, d) {
  const q = f.at(0, -d / 2 + 0.426)
  const white = '#e8e9e5'
  q.box(0, 1.128, -0.332, w - 0.148, 2.256, 0.029, 'tile #dddcd3')
  q.box(0, 2.254, -0.329, w - 0.148, 0.023, 0.048, steel)
  const stall = q.at(-w / 2 + 0.58, 0)
  stall.box(0, 0.038, 0.184, 0.911, 0.077, 1.032, white)
  stall.cyl(0, 0.079, 0, 0.097, 0.008, steel)
  stall.box(0, 0.104, 0.661, 0.911, 0.059, 0.067, white)
  stall.box(0, 1.085, 0.64, 0.911, 1.986, 0.016, 'glass #a8d0d0')
  stall.box(0.448, 1.083, 0.162, 0.018, 2.064, 0.956, 'glass #a8d0d0')
  for (const s of [-1, 1]) {
    stall.box(s * 0.446, 1.099, 0.639, 0.024, 2.069, 0.032, steel)
    stall.box(s * 0.448, 1.099, -0.306, 0.024, 2.069, 0.032, steel)
    stall.box(0, 1.113 + s * 1.005, 0.639, 0.913, 0.036, 0.039, steel)
    stall.box(s * 0.448, 2.118, 0.164, 0.032, 0.036, 0.961, steel)
    stall.box(0.334, 1.147 + s * 0.134, 0.674, 0.016, 0.016, 0.056, steel)
  }
  stall.rod([0.334, 1.001, 0.696], [0.334, 1.292, 0.696], 0.019, steel)
  stall.cylinder(0, 1.123, -0.285, 0.14, 0.071, 0.14, steel, 0, half)
  stall.box(0, 1.101, -0.237, 0.024, 0.115, 0.057, steel)
  stall.cyl(0, 1.583, -0.282, 0.026, 0.961, steel)
  stall.rod([0, 2.058, -0.282], [0, 1.992, -0.084], 0.026, steel)
  stall.cylinder(0, 1.984, -0.076, 0.129, 0.031, 0.129, steel, 0, -0.489)
  stall.block(0, 0.164, 0.911, 0.991, 2.146)
  // Leave room between the folded stall door and the front of the fixture.
  toilet(f.at((w / 2 - 1.092) * 0.5 + 0.461, -d / 2 + 0.449))
  const divider = q.at(-w / 2 + 1.092, 0.261)
  divider.box(0, 1.152, 0, 0.071, 2.304, 1.169, 'tile #e5e2d9')
  divider.block(0, 0, 0.071, 1.169, 2.304)
  const vanity = f.at(0, d / 2 - 0.434, Math.PI)
  vanity.box(0, 1.13, -0.33, w - 0.183, 2.26, 0.031, 'tile #d1d5d0')
  if (f.room.shared) {
    for (const s of [-1, 1]) {
      basin(vanity.at(s * 0.416, 0))
      const wall = vanity.at(s * 0.882, 0.036)
      wall.box(0, 1.15, 0, 0.079, 2.3, 0.732, 'plaster #d5d3c8')
      wall.block(0, 0, 0.079, 0.732, 2.3)
    }
    const partition = f.at(-w / 2 + 1.092, -d / 2 + 1.407)
    partition.box(0, 1.152, 0, 0.074, 2.304, 0.268, 'tile #e5e2d9')
    partition.block(0, 0, 0.076, 0.268, 2.3)
    partition.box(0.424, 2.164, 0.118, 0.808, 0.099, 0.068, steel)
    partition.box(0.822, 1.073, 0.118, 0.057, 2.146, 0.068, steel)
    const panel = partition.at(0.059, 0.11, half)
    panel.box(0.396, 1.053, 0, 0.785, 2.081, 0.047, 'oak #bca17b')
    panel.block(0.396, 0, 0.785, 0.053, 2.101)
    panel.box(0.724, 1.009, 0.041, 0.082, 0.057, 0.036, steel)
    partition.box(0.454, 2.234, 0.116, 0.98, 0.161, 0.079, 'plaster #d5d3c8')
    const face = f.at(w / 2 - 0.374, -d / 2 + 1.517)
    face.box(0, 1.152, 0, 0.521, 2.304, 0.08, 'tile #e5e2d9')
    face.block(0, 0, 0.525, 0.078, 2.302)
  } else {
    basin(vanity)
    const rail = vanity.at(0.802, 0.044)
    rail.rod([0, 0.757, -0.246], [0, 0.757, 0.208], 0.034, steel)
    for (const z of [-0.215, 0.19]) {
      rail.rod([0, 0.757, z], [0, 0.015, z], 0.029, steel)
      rail.cyl(0, 0.012, z, 0.108, 0.024, steel)
    }
  }
  f.target(0.139, -d / 2 + (f.room.shared ? 1.935 : 1.577), -0.084, 0.172)
}
export function residence(f, w, d, H) {
  if (f.room.studentSpace) {
    studentRoom(f, w, d, H)
    return true
  }
  if (f.room.endLounge) {
    endLounge(f, w, d, H)
    return true
  }
  switch (f.room.kind) {
    case 'linen':
    case 'supportShop':
      supportRoom(f, w, d, H)
      break
    case 'libraryAnnex':
      libraryAnnex(f, w, d, H)
      break
    case 'tower-stair':
      towerStair(f, w, d, H)
      return true
    case 'towerBay':
      towerBay(f, w, d, H)
      break
    case 'glassTower':
    case 'tower':
      tower(f, w, d, H)
      break
    case 'cafe':
      cafe(f, w, d, H)
      break
    case 'wingStair':
      wingStair(f, w, d, H)
      break
    case 'atrium':
      atrium(f, w, d, H)
      break
    case 'library':
      library(f, w, d, H)
      break
    case 'bedroom': {
      sleeping(f, w, d)
      break
    }
    case 'bath':
      bathroom(f, w, d)
      break
    case 'laundry':
      washDay(f, w, d, H)
      break
    case 'sc-pantry':
      pantry(f, w, d)
      break
    case 'sc-kitchen':
      kitchen(f, w, d, H)
      break
    case 'servery':
      servery(f, w, d, H)
      break
    case 'gallery':
      gallery(f, w, d, H)
      break
    default:
      return false
  }
  return true
}
