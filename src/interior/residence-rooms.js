import { pantry, servery } from './servery.js'
import { dispenser, placeSetting } from './dining-details.js'
import { diningFront, diningLights } from '../layout.js'
import { loungeHeight, loungeProfile } from '../roofs.js'
import { returnStair } from './stairs.js'
import { sleeping } from './suites.js'
import { atrium, gallery, library, libraryAnnex } from './library.js'
import { tower, towerBay, endLounge, quietCommon } from './residence-tower.js'
import { supportRoom } from './support.js'
import { half, sequence } from './model.js'
import { sink } from './teach-details.js'
import {
  boardStand,
  table,
  chair,
  planter,
  cabinet,
  screen,
  sofa,
  book,
  cup,
  print,
  pendants,
  lineLight,
  chairs,
  ink,
  steel,
  maple,
  paper,
  moss,
  navy,
} from './furniture.js'

function cafeteriaSet(f, k) {
  const n = 4
  const round = k % 4 === 0
  table(f, round ? 1.159 : 1.49, round ? 1.159 : 0.824, 0.751, '#d7d4c4', round)
  for (let j = 0; j < n; j++) {
    const a = j < 2 ? 1 : -1
    const t = round
      ? f.at(0, 0, j * half + 0.42).at(0, -0.759)
      : f.at(((j % 2) - 0.5) * 0.739, -a * 0.596, j < 2 ? 0 : Math.PI)
    chair(t, chairs[(j + k * 3) % chairs.length])
  }
  const g = f.at(0, 0, (k % 2) * Math.PI, 0.751)
  dispenser(g)
  // Place service along the open edge of occupied tabletops and leave
  // clear space for each sitter's forearms.
  if ([2, 6, 10, 15].includes(k)) {
    const side = k === 2 || k === 15 ? 1 : -1
    for (const s of [-1, 1]) {
      if (k === 10 || k === 15) {
        placeSetting(f.at(side * 0.411, s * 0.185, s > 0 ? Math.PI : 0, 0.752), k)
      } else if ((k === 2 && s === -1) || (k === 6 && s === 1)) {
        placeSetting(f.at(0.407, s * 0.185, s > 0 ? Math.PI : 0, 0.752), k)
      }
    }
  } else if (k === 5 || k === 19) {
    book(f.at(-0.381, 0.028, 0.19, 0.751), 0.196, k === 19 ? navy : moss)
    cup(f.at(-0.566, 0.182, 0, 0.751), k === 19 ? paper : navy)
  }
}
function cafe(f, w) {
  // The dining room flares toward the upper lawn. Steel rafters carry
  // the plank deck, with two round sage ducts below the long beams.
  const metal = 'metal #353435',
    duct = 'metal #a7ae82'
  const hw = w / 2
  const frontX = diningFront.x - f.x
  // Narrow staggered rails cross the high lights. The three structural
  // bays continue along the roof above the two paired door openings.
  for (const { z, rails } of diningLights)
    for (const rail of rails)
      f.box(frontX + 0.074, rail, z - f.z, 0.115, 0.042, diningFront.width / 12, 'metal #848277')
  for (const z of diningFront.posts.slice(1, -1))
    f.cyl(frontX + 0.187, 4.16, z - f.z, 0.242, 8.32, 'metal #454440')
  f.box(frontX + 0.191, 3.173, 0, 0.23, 0.205, 15.67, metal)
  for (const y of [3.066, 3.278]) f.box(frontX + 0.177, y, 0, 0.291, 0.027, 15.752, metal)
  sequence(-7.54, 7.54, 15, (z) => {
    f.cylinder(frontX + 0.356, 3.157, z, 0.116, 0.174, 0.116, metal, 0, 0, -1.075)
    f.cylinder(frontX + 0.436, 3.116, z, 0.089, 0.022, 0.089, 'glow #ffeaba', 0, 0, -1.075)
  })
  function sideZ(s, x) {
    const edge = s === 1 ? 7.98 : 7.89
    return s * (edge - ((edge - 5.64) * (x + hw)) / w) - f.z
  }
  // Project the measured roof breaks onto the inner face of the deck.
  // Thickness and the small infill above the bay are model estimates.
  const top = (x) => loungeHeight(f.x + x) - f.model.floor.base - 0.201
  const section = [-hw, ...loungeProfile.map(([x]) => x - f.x).filter((x) => x > -hw && x < hw), hw]
  for (let i = 1; i < section.length; i++) {
    const l = section[i - 1],
      r = section[i]
    const edge = (x, s) => [x, top(x), sideZ(s, x) + s * 0.029]
    f.poly([edge(l, -1), edge(r, -1), edge(r, 1), edge(l, 1)], f.room.ceiling)
  }
  sequence(-hw + 0.15, hw - 0.06, 4, (x, j) => {
    const span = sideZ(1, x) - sideZ(-1, x) - 0.09
    const H = top(x)
    f.box(x, H - 0.182, 0, 0.095, 0.363, span, metal)
    for (const dh of [0.027, 0.335]) f.box(x, H - dh, 0, 0.203, 0.041, span, metal)
    for (const s of [-1, 1]) {
      const z = sideZ(s, x) - s * 0.137
      f.box(x, (H - 0.325) / 2, z, 0.149, H - 0.317, 0.184, metal)
      if (j !== 3) {
        const mid = x + (w - 0.21) / 6,
          zm = sideZ(s, mid)
        const a = s * Math.atan2(s === 1 ? 2.34 : 2.25, w)
        const t = f.at(mid, zm - s * 0.104, a)
        const head = Math.max(top(x - 0.12), top(mid)) + 0.095
        const panel = (w - 0.21) / 3 / Math.cos(a)
        t.box(0, (head + 3.22) / 2, -s * 0.066, panel + 0.046, head - 3.22, 0.096, 'slats #915127')
        // Continuous charcoal steel transom with miniature track lights.
        t.box(0, 3.148, -s * 0.163, panel + 0.045, 0.151, 0.182, metal)
        t.box(0, 3.248, -s * 0.157, panel + 0.045, 0.029, 0.042, 'glow #ffd579')
        for (const x of [-2.32, -0.791, 0.791, 2.32]) {
          t.box(x, 3.119, -s * 0.282, 0.046, 0.043, 0.19, metal)
          t.cylinder(x, 3.084, -s * 0.35, 0.099, 0.145, 0.099, metal, 0, s * 0.714)
          t.cylinder(x, 3.022, -s * 0.402, 0.081, 0.016, 0.081, 'glow #fff3cd', 0, s * 0.714)
        }
        for (const dy of [3.184, 5.35]) t.box(0, dy, -s * 0.108, panel + 0.045, 0.112, 0.202, metal)
        for (const x of [-1.426, 1.426]) t.light(x, 3.09, -s * 0.46, 2.983, 0.57)
      }
    }
  })
  for (const s of [-1, 1]) {
    const front = [-hw + 0.15, top(-hw + 0.15) - 1.024, s * 6.656],
      back = [hw - 0.13, top(hw - 0.13) - 1.041, s * 4.731]
    f.rod(front, back, 0.612, duct)
    for (let i = 1; i <= 12; i++) {
      const p = i / 13,
        x = front[0] * (1 - p) + back[0] * p,
        z = front[2] * (1 - p) + back[2] * p
      const y = front[1] * (1 - p) + back[1] * p
      f.rod(
        [x - 0.034, y + 0.003, z + s * 0.004],
        [x + 0.034, y - 0.003, z - s * 0.004],
        0.627,
        'metal #838a71',
      )
      if (i % 2 === 0) {
        f.rod([x, top(x), z], [x, y, z], 0.014, metal)
        f.box(x, y - 0.295, z - s * 0.031, 0.336, 0.048, 0.229, '#616554')
        for (let k = -2; k <= 2; k++)
          f.box(x + 0.052 * k, y - 0.322, z - s * 0.031, 0.014, 0.008, 0.183, 'metal #a4a495')
      }
    }
  }
  // Shallow purlins run up the slope between the transverse girders.
  for (let i = 1; i < section.length; i++) {
    const p = (x, u, drop) => [x, top(x) - drop, sideZ(-1, x) * (1 - u) + sideZ(1, x) * u]
    for (let k = 1; k < 10; k++) {
      const a = section[i - 1],
        b = section[i]
      f.beam(p(a, k / 10, 0.098), p(b, k / 10, 0.098), 0.059, 'metal #615447', 0.162)
      f.beam(p(a, k / 10, 0.179), p(b, k / 10, 0.179), 0.123, 'metal #796a5e', 0.022)
    }
  }
  // The glazed reading room occupies the actual storey above the
  // passage. Its desks, shelving and lamps are visible through the bay.
  const bay = f.at(hw - 0.192, 0, -half)
  bay.box(0, 3.743, 0, 9.146, 0.13, 0.572, 'metal #a9aaa0')
  bay.box(0, 3.557, -0.012, 11.294, 0.366, 0.204, 'metal #50545a')
  bay.box(0, 3.376, 0.026, 11.26, 0.054, 0.246, metal)
  bay.box(0, 7.298, 0.089, 11.24, 0.438, 0.318, 'plaster #e6e1cf')
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.849
    bay.beam([x, 3.709, 0.282], [x, 3.406, 0.042], 0.074, metal, 0.072)
  }
  // Brushed aluminum sill returns at the glazed reading-room bay.
  for (const s of [-1, 1]) {
    bay.box(s * 4.498, 5.483, 0.026, 0.126, 3.35, 0.274, 'metal #bebdb5')
    bay.box(s * 4.54, 5.487, 0.098, 0.057, 3.393, 0.391, 'plaster #e8e5da')
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      cafeteriaSet(
        f.at(-4.65 + j * 3.05, s * [4.81, 4.196, 3.953, 4.19][j], j % 2 ? 0.03 : -0.04),
        j + (s + 1) * 2,
      )
    for (let j = 0; j < 3; j++)
      cafeteriaSet(f.at(-4.15 + j * 3.42, s * 1.526, j % 2 ? 0.14 : -0.09), j + (s + 1) * 3 + 8)
    pendants(f.at(0, s * 3.18), top, 5.38, 10.38, 3)
    const row = f.at(-0.312, sideZ(s, -0.312) - s * 0.627, s * Math.atan2(2.29, w))
    table(row, 5.998, 0.668, 0.759, '#d4cdbd')
    for (let j = -3; j <= 3; j++)
      chair(row.at(j * 0.802, -s * 0.559, s > 0 ? 0.046 : Math.PI + 0.039), chairs[(j + 4) % chairs.length])
    for (const x of [-1.776, 1.776]) row.box(x, 0.831, 0.035, 0.168, 0.143, 0.121, 'metal #777a76')
  }
  for (const s of [-1, 1]) {
    cafeteriaSet(f.at(5.938, s * 1.474, s * 0.093), s < 0 ? 19 : 22)
    cafeteriaSet(f.at(-7.014, s * 1.573, -s * 0.142), s < 0 ? 24 : 28)
  }
  // The exterior sunshades are rendered by the outside camera.
  f.target(hw - 1.42, 0.17, -half - 0.047, -0.087)
}
function wingStair(f, w, d, H) {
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
  side.label(0, 1.709, 0, 1.711, 0.368, f.room.name + '   /   ' + f.model.floor.label, navy, paper)
  lineLight(f.at(-sign * (w / 2 - 1.012), -0.483, half), 2.506, H, 0.142)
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
  const wall = f.at(-w / 2 + 0.565, -2.842, half)
  const hot = wall.at(-0.934, 0)
  cabinet(hot, 3.661, 0.801, 0.873, inox)
  hood(hot, 3.879)
  for (let k = -2; k <= 2; k++) {
    const q = hot.at(k * 0.677, 0)
    for (const s of sides) q.cyl(0, 0.897, s * 0.172, 0.289, 0.039, graphite)
    for (const x of [-0.16, 0.16]) q.cylinder(x, 0.781, 0.453, 0.051, 0.062, 0.051, graphite, 0, half)
    if (k % 2 === 0) continue
    q.cyl(0, 1.043, -0.18, 0.306, 0.254, inox)
    q.cyl(0, 1.18, -0.18, 0.332, 0.028, steel)
    q.cyl(0, 1.211, -0.18, 0.092, 0.047, graphite)
    for (const s of sides) q.box(s * 0.17, 1.116, -0.18, 0.067, 0.032, 0.135, ink)
  }
  for (const x of [-3.639, 1.921, 3.341]) {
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
    bench.box(0, 0.248, 0, 3.412, 0.064, 0.918, inox)
    for (let i = -2; i <= 2; i++) {
      const q = bench.at(i * 0.646, 0)
      q.box(0, 0.352, 0, 0.579, 0.147, 0.339, 'metal #939b99')
      q.box(0, 0.418, 0, 0.594, 0.039, 0.377, inox)
      q.box(0, 0.938, 0, 0.561, 0.054, 0.365, i % 2 ? paper : '#79786a')
      if (i % 2) q.cyl(0, 1.034, 0, 0.304, 0.153, steel)
    }
  }
  f.target(0.72, d / 2 - 0.859, Math.PI + 0.166, 0.141)
}
function basin(sink) {
  const white = '#e8e9e5'
  cabinet(sink, 0.827, 0.44, 0.866, '#ada99f')
  sink.box(0, 0.909, -0.238, 0.845, 0.106, 0.03, 'stone #c0c2bd')
  sink.cyl(0, 0.884, 0.042, 0.444, 0.046, white, 0.298)
  sink.cyl(0, 0.908, 0.042, 0.394, 0.005, '#bebfb8', 0.248)
  sink.cyl(0, 0.912, 0.042, 0.32, 0.004, '#d1d2cc', 0.192)
  sink.cyl(0, 0.915, 0.026, 0.046, 0.006, steel)
  sink.cyl(0, 0.944, -0.149, 0.043, 0.162, steel)
  sink.soft(0, 1.025, -0.079, 0.043, 0.028, 0.189, steel)
  sink.box(0, 1.064, -0.131, 0.031, 0.015, 0.113, steel)
  sink.box(0, 1.571, -0.298, 0.719, 0.895, 0.044, steel)
  sink.mirror(0, 1.571, -0.273, 0.68, 0.861)
  sink.box(0, 2.134, -0.26, 0.699, 0.046, 0.139, steel)
  sink.box(0, 2.102, -0.242, 0.674, 0.033, 0.113, 'glow #fff9ed')
  sink.cyl(0.312, 0.955, -0.111, 0.079, 0.18, '#668887')
  sink.cyl(0.312, 1.061, -0.111, 0.022, 0.038, steel)
  sink.box(0.289, 1.083, -0.111, 0.076, 0.014, 0.027, white)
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
  stall.cylinder(0, 1.123, -0.285, 0.14, 0.043, 0.14, steel, 0, half)
  stall.box(0, 1.101, -0.237, 0.024, 0.115, 0.057, steel)
  stall.cyl(0, 1.583, -0.282, 0.026, 0.961, steel)
  stall.rod([0, 2.058, -0.282], [0, 1.992, -0.084], 0.026, steel)
  stall.cylinder(0, 1.984, -0.076, 0.129, 0.031, 0.129, steel, 0, -0.489)
  stall.block(0, 0.164, 0.911, 0.991, 2.146)
  const wc = f.at(w / 2 - 0.425, -d / 2 + 0.679, -half)
  wc.soft(0, 0.626, -0.228, 0.439, 0.419, 0.172, white)
  wc.soft(0, 0.846, -0.228, 0.449, 0.04, 0.183, paper)
  wc.cyl(0, 0.186, 0.01, 0.261, 0.363, white, 0.36)
  wc.cyl(0, 0.352, 0.045, 0.399, 0.122, white, 0.512)
  wc.cyl(0, 0.441, 0.046, 0.406, 0.043, paper, 0.524)
  wc.box(0.142, 0.748, -0.119, 0.092, 0.032, 0.04, steel)
  wc.block(0, 0, 0.448, 0.611, 0.86)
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
    for (const z of [-0.215, 0.19]) rail.rod([0, 0.757, z], [0, 0.344, z], 0.029, steel)
  }
  f.target(0.139, -d / 2 + (f.room.shared ? 1.935 : 1.577), -0.084, 0.172)
}
function laundry(f, w, d) {
  for (let i = 0; i < 4; i++) {
    const q = f.at((i - 1.5) * 0.871, -d / 2 + 0.516)
    q.soft(0, 0.518, 0, 0.803, 1.036, 0.769, '#e8e8e4')
    q.box(0, 0.925, 0.392, 0.761, 0.153, 0.035, 'metal #919799')
    q.box(0.203, 0.925, 0.412, 0.204, 0.09, 0.01, ink)
    q.label(0.203, 0.925, 0.419, 0.193, 0.079, i < 2 ? 'Wash' : 'Dry', ink, '#ccdede')
    for (let j = 0; j < 3; j++)
      q.box(-0.046 + j * 0.042, 0.918, 0.417, 0.025, 0.025, 0.013, j === 0 ? 'glow #a2d49d' : paper)
    q.cylinder(-0.156, 0.925, 0.426, 0.081, 0.065, 0.081, steel, 0, half)
    q.cylinder(0, 0.507, 0.397, 0.506, 0.103, 0.506, 'metal #bfc5c7', 0, half)
    q.cylinder(0, 0.507, 0.458, 0.412, 0.031, 0.412, '#43484b', 0, half)
    q.cylinder(0, 0.507, 0.481, 0.331, 0.023, 0.331, 'glass #a6b1bc', 0, half)
    q.block(0, 0.028, 0.803, 0.836, 1.047)
  }
  f.target(0.625, d / 2 - 0.688, Math.PI + 0.209, 0.378)
  table(f.at(-w / 2 + 0.613, 0.541, half), 1.951, 0.72, 0.958, paper)
  for (let i = 0; i < 4; i++)
    f.soft(
      -w / 2 + 0.61,
      1.014 + i * 0.089,
      0.64,
      0.51,
      0.102,
      0.658,
      i % 2 ? 'fabric #dfded7' : 'fabric #a2b5b1',
    )
}
export function residence(f, w, d, H) {
  if (f.room.wingLiving) {
    quietCommon(f, w, d)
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
    case 'health': {
      const cot = f.at(-w / 2 + 0.659, -0.623, half)
      cot.box(0, 0.321, 0, 1.976, 0.602, 0.761, '#cdcac1')
      cot.soft(0, 0.67, 0, 2.014, 0.123, 0.832, 'fabric #69888c')
      cot.soft(0.733, 0.774, 0, 0.432, 0.11, 0.589, 'fabric #eae9de', 0, 0, 0.081)
      cot.block(0, 0, 2.029, 0.841, 0.811)
      const desk = f.at(w / 2 - 0.587, -0.067, -half)
      table(desk, 1.783, 0.712, 0.761, maple)
      chair(desk.at(0, 0.652, Math.PI), navy, 'office')
      book(desk.at(0.436, 0.076, -0.237, 0.762), 0.253, navy)
      cup(desk.at(-0.498, -0.081, 0, 0.765))
      print(desk.at(0, -0.437, 0, 1.634), 1.528, 0.837, 5)
      cabinet(f.at(0.419, -d / 2 + 0.448), 2.068, 0.549, 0.916, paper)
      planter(f.at(-1.571, d / 2 - 0.594), 1.423)
      f.target(0.068, d / 2 - 0.496, Math.PI + 0.196, 0.216)
      break
    }
    case 'laundry':
      laundry(f, w, d)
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
    case 'theater': {
      const screenWall = boardStand(f.at(0, -d / 2 + 0.131), 3.839)
      screen(screenWall.at(0, 0, 0, 1.701), 3.372, 'Faris  ·  Nichols')
      for (const s of [-1, 1]) {
        for (const z of [0.31, 1.609]) sofa(f.at(s * 2.214, z, Math.PI), 2.53, 'fabric #435564')
        const front = f.at(s * 2.181, -d / 2 + 0.218)
        front.box(0, 1.921, 0, 0.312, 0.684, 0.201, '#242527')
        for (const y of [1.795, 2.034]) front.cylinder(0, y, 0.109, 0.202, 0.034, 0.202, '#131418', 0, half)
      }
      cabinet(f.at(0, -d / 2 + 0.629), 3.469, 0.536, 0.623, 'oak #6a503d')
      f.target(0.085, d / 2 - 0.606, Math.PI + 0.022, 0.127)
      break
    }
    default:
      return false
  }
  return true
}
