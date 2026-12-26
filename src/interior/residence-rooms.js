import { loungeHeight, loungeProfile } from '../roofs.js'
import { returnStair } from './stairs.js'
import { sleeping } from './suites.js'
import { atrium, gallery, library, libraryAnnex } from './library.js'
import { tower, towerBay, endLounge } from './residence-tower.js'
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
  const g = f.at(0.263, 0.037, (k % 4) * half, 0.751)
  g.box(0, 0.073, 0, 0.175, 0.143, 0.123, 'metal #777c7b')
  g.box(0, 0.141, 0, 0.133, 0.019, 0.085, ink)
  g.soft(0, 0.158, 0, 0.083, 0.039, 0.04, paper)
  for (const s of [-1, 1]) {
    const x = -0.174
    g.cyl(x, 0.046, s * 0.047, 0.054, 0.092, 'glass #e8e5da')
    g.cyl(x, 0.09, s * 0.047, 0.057, 0.019, steel)
    g.cyl(x, 0.036, s * 0.047, 0.042, 0.071, s === 1 ? ink : paper)
  }
  if (k === 2 || k === 5) {
    book(f.at(-0.29, 0.05, 0.19, 0.751), 0.196, k === 2 ? navy : moss)
    cup(f.at(-0.513, 0.196, 0, 0.751), k === 2 ? paper : navy)
  }
}
function cafe(f, w) {
  // The dining room flares toward the upper lawn. Steel rafters carry
  // the plank deck, with two round sage ducts below the long beams.
  const metal = 'metal #353435',
    duct = 'metal #a7ae82'
  const hw = w / 2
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
  sequence(-hw + 0.15, hw - 0.06, 7, (x, j) => {
    const span = sideZ(1, x) - sideZ(-1, x) - 0.09
    const H = top(x)
    f.box(x, H - 0.182, 0, 0.095, 0.363, span, metal)
    for (const dh of [0.027, 0.335]) f.box(x, H - dh, 0, 0.203, 0.041, span, metal)
    for (const s of [-1, 1]) {
      const z = sideZ(s, x) - s * 0.137
      f.box(x, (H - 0.325) / 2, z, 0.149, H - 0.317, 0.184, metal)
      if (j !== 6) {
        const mid = x + w / 12,
          zm = sideZ(s, mid)
        const a = s * Math.atan2(s === 1 ? 2.34 : 2.25, w)
        const t = f.at(mid, zm - s * 0.104, a)
        const head = Math.max(top(x - 0.12), top(mid)) + 0.095
        t.box(0, (head + 3.22) / 2, -s * 0.066, w / 6 + 0.046, head - 3.22, 0.096, 'slats #915127')
        // Continuous charcoal steel transom with miniature track lights.
        t.box(0, 3.148, -s * 0.163, w / 6 + 0.045, 0.151, 0.182, metal)
        t.box(0, 3.248, -s * 0.157, w / 6 + 0.045, 0.029, 0.042, 'glow #ffd579')
        for (const x of [-0.785, 0.785]) {
          t.box(x, 3.119, -s * 0.282, 0.046, 0.043, 0.19, metal)
          t.cylinder(x, 3.084, -s * 0.35, 0.099, 0.145, 0.099, metal, 0, s * 0.714)
          t.cylinder(x, 3.022, -s * 0.402, 0.081, 0.016, 0.081, 'glow #fff3cd', 0, s * 0.714)
        }
        for (const dy of [3.184, 5.35]) t.box(0, dy, -s * 0.108, w / 6 + 0.045, 0.112, 0.202, metal)
        t.light(0, 3.09, -s * 0.46, 2.983, 0.57)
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
  for (let j = 0; j < 9; j++) {
    const x = -hw + 0.92 + j * 1.985
    const span = sideZ(1, x) * 2
    if (j % 3 === 0) continue
    f.box(x, top(x) - 0.054, 0, 0.066, 0.111, span, 'metal #776354')
  }
  // The glazed reading room occupies the actual storey above the
  // passage. Its desks, shelving and lamps are visible through the bay.
  const bay = f.at(hw - 0.192, 0, -half)
  bay.box(0, 3.743, 0, 9.896, 0.13, 0.572, 'metal #a9aaa0')
  bay.box(0, 3.557, -0.012, 11.294, 0.366, 0.204, 'metal #50545a')
  bay.box(0, 3.376, 0.026, 11.26, 0.054, 0.246, metal)
  bay.box(0, 7.298, 0.089, 11.24, 0.438, 0.318, 'plaster #e6e1cf')
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.955
    bay.beam([x, 3.709, 0.282], [x, 3.406, 0.042], 0.074, metal, 0.072)
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      cafeteriaSet(f.at(-4.65 + j * 3.05, s * (j < 2 ? 4.81 : 4.01), j % 2 ? 0.03 : -0.04), j + (s + 1) * 2)
    for (let j = 0; j < 3; j++)
      cafeteriaSet(f.at(-4.15 + j * 3.42, s * 1.526, j % 2 ? 0.14 : -0.09), j + (s + 1) * 3 + 8)
    pendants(f.at(0, s * 3.18), top, 5.38, 10.38, 3)
    const row = f.at(-0.312, sideZ(s, -0.312) - s * 0.627, s * Math.atan2(2.29, w))
    table(row, 5.998, 0.668, 0.759, '#d4cdbd')
    for (let j = -3; j <= 3; j++)
      chair(row.at(j * 0.802, -s * 0.559, s > 0 ? 0.046 : Math.PI + 0.039), chairs[(j + 4) % chairs.length])
    for (const x of [-1.776, 1.776]) row.box(x, 0.831, 0.035, 0.168, 0.143, 0.121, 'metal #777a76')
  }
  // The exterior sunshades are rendered by the outside camera.
  f.target(hw - 1.42, 0.17, -half - 0.047, -0.087)
}
function wingStair(f, w, d, H) {
  const sign = f.room.id.startsWith('s') ? -1 : 1
  const q = f.at(sign * (w / 2 - 1.496), d / 2 - 1.408)
  returnStair(q, { w: 2.601, land: 1.142, travel: 2.65, steps: 11, metal: 'metal #545a58' })
  const side = f.at(-sign * (w / 2 - 0.139), -0.944, sign * half)
  side.label(0, 1.709, 0, 1.711, 0.368, f.room.name + '   /   ' + f.model.floor.label, navy, paper)
  lineLight(f.at(-sign * (w / 2 - 1.012), -0.483, half), 2.506, H, 0.142)
  f.target(-sign * 1.52, d / 2 - 0.769, Math.PI - sign * 0.819, 0.084)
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
function backsplash(g, width) {
  for (let k = 0; k < 12; k++) {
    const step = width / 5.374
    for (let j = 0; j <= 5; j++) {
      const l = Math.max(0, (j - 0.47 * (k % 2)) * step)
      const r = Math.min(width, (j + 1 - 0.47 * (k % 2)) * step)
      g.box(
        (l + r - width) / 2,
        1.106 + k * 0.184,
        0.017,
        r - l - 0.008,
        0.178,
        0.051,
        ['#c6c2b4', '#817f79', '#777775', '#d9d6c5', '#b5b0a7'][(j + k * 3 + k * j) % 5],
      )
    }
  }
}
function servery(f, w, d, H) {
  const dark = 'metal #40403b'
  const cap = 'metal #c3c6c5'
  const hw = w / 2,
    hd = d / 2
  backsplash(f.at(0, -hd + 0.131), w - 0.226)
  for (const s of [-1, 1]) {
    const wall = f.at(s * (hw - 0.125), 0, -s * half)
    const end = d / 2 - 0.116
    if (s === 1) {
      // Leave the connection to the north passage entirely open.
      for (const side of [-1, 1]) backsplash(wall.at((side * (end + 1.241)) / 2, 0), end - 1.241)
    } else backsplash(wall.at(3.021, 0), 4.158)
    for (const z of [-d * 0.317, d * 0.32]) {
      const q = f.at(s * (hw - 0.534), z, -s * half)
      cabinet(q, d * 0.285, 0.736, 0.934, 'metal #b6b9b8')
      if (s === -1 && z < 0) hood(q, d * 0.298)
      else if (s === -1) sink(q.at(0, 0, 0, 0.937))
      else
        for (let j = -2; j <= 2; j++) {
          const r = q.at(j * 0.389, 0.05)
          for (let k = 0; k < 6 + Math.abs(j) * 3; k++)
            r.cyl(0, 0.947 + k * 0.014, 0, 0.242, 0.022, k % 2 ? '#41767b' : '#3564a1')
        }
    }
  }
  const t = f.at(0, -0.62, half)
  t.box(0, 0.427, 0, 4.51, 0.855, 1.041, cap)
  t.box(0, 0.891, 0, 4.63, 0.102, 1.157, cap)
  t.block(0, 0, 4.61, 1.14, 1.632)
  for (let i = -4; i <= 4; i++) {
    const x = i * 0.482
    t.box(x, 0.943, 0, 0.456, 0.053, 0.682, dark)
    t.box(
      x,
      0.972,
      0,
      0.403,
      0.022,
      0.619,
      ['#89a344', '#d7ac6c', '#b96238', '#6a863c', '#caa66f'][(i + 4) % 5],
    )
    for (let j = 0; j < 5; j++)
      t.ball(
        x + Math.sin(j * i) * 0.113,
        0.989,
        j * 0.118 - 0.228,
        0.132,
        0.071,
        0.113,
        j % 2 ? '#dab65a' : '#7b9142',
      )
  }
  for (const x of [-2.14, 0, 2.14])
    for (const s of [-1, 1]) {
      t.rod([x, 0.91, s * 0.372], [x, 1.611, s * 0.249], 0.031, steel)
      t.box(x, 1.603, s * 0.278, 0.068, 0.055, 0.57, steel)
    }
  for (const s of [-1, 1]) t.box(0, 1.409, s * 0.459, 4.54, 0.491, 0.014, 'glass #d6e2ed', 0, -s * 0.58)
  t.box(0, 1.63, 0, 4.58, 0.032, 0.883, 'glass #dcf4fa')
  for (let j = 0; j < 3; j++) {
    const g = t.at(j * 0.756 - 0.746, 0, 0, 1.673)
    g.cyl(0, 0.06, 0, 0.484, 0.119, 'metal #8c7056')
    g.cyl(0, 0.105, 0, 0.507, 0.034, steel)
    for (let k = 0; k < 9; k++)
      g.ball(
        Math.sin(2.4 * k) * 0.144,
        0.139 + k * 0.009,
        Math.cos(2.4 * k) * 0.146,
        0.117,
        0.116,
        0.105,
        ['#cea13c', '#88ab57', '#a74029'][j],
      )
  }
  const dishes = t.at(-2.816, 0)
  cabinet(dishes, 0.932, 0.878, 0.871, steel)
  for (const x of [-0.229, 0.058, 0.337])
    for (const z of [-0.179, 0.183])
      for (let j = 0; j < 6; j++) {
        const q = dishes.at(x, z, 0, 0.866 + 0.027 * j)
        q.cyl(0, 0.041, 0, 0.211, 0.056, z > 0 ? '#306699' : '#208a97')
        q.cyl(0, 0.072, 0, 0.218, 0.011, z > 0 ? '#3a83b1' : '#229faa')
      }
  for (let i = -8; i <= 8; i++) f.box(0, H - 0.046, i * 0.619, w, 0.074, 0.034, '#414142')
  for (let j = -3; j <= 3; j++) f.box(j * 0.623, H - 0.058, 0, 0.035, 0.073, d, '#424344')
  for (const s of [-1, 1])
    for (let i = -4; i <= 4; i++) {
      const q = f.at(s * 1.243, i * 1.135 + 0.138)
      q.cyl(0, H - 0.153, 0, 0.018, 0.15, steel)
      q.cylinder(0, H - 0.242, 0, 0.113, 0.173, 0.113, ink, 0, 0, -s * 0.333)
      q.cylinder(-s * 0.029, H - 0.329, 0, 0.095, 0.017, 0.095, 'glow #fff5d6', 0, 0, -s * 0.333)
      q.light(0, H - 0.34, 0, 2.537, 1.114)
    }
  f.target(-1.046, hd - 0.817, Math.PI - 0.21, 0.212)
}
function bathroom(f, w, d) {
  const q = f.at(0, -d / 2 + 0.426)
  cabinet(q.at(0.467, 0), 0.827, 0.44, 0.866, '#ada99f')
  q.cyl(0.471, 0.883, 0, 0.431, 0.069, paper, 0.288)
  q.rod([0.47, 0.902, -0.149], [0.47, 1.051, -0.149], 0.034, steel)
  q.rod([0.47, 1.051, -0.149], [0.47, 1.051, -0.064], 0.025, steel)
  q.box(0.472, 1.571, -0.245, 0.719, 0.895, 0.044, 'metal #c1ceca')
  q.mirror(0.472, 1.571, -0.22, 0.68, 0.861)
  q.box(-0.433, 0.038, 0.024, 0.849, 0.077, 0.712, '#d7d5cd')
  q.box(-0.433, 1.066, 0.305, 0.849, 2.096, 0.025, 'glass #c7dfdd')
  q.rod([-0.461, 1.483, -0.21], [-0.461, 1.877, -0.201], 0.028, steel)
  q.block(-0.433, 0, 0.845, 0.655, 2.15)
  f.box(0.037, 0.479, d / 2 - 0.243, 0.442, 0.86, 0.22, paper)
  f.ball(0.037, 0.301, d / 2 - 0.374, 0.409, 0.318, 0.585, paper)
  f.cyl(0.037, 0.422, d / 2 - 0.399, 0.432, 0.052, paper, 0.597)
  f.block(0.037, d / 2 - 0.38, 0.448, 0.607, 0.86)
  f.target(-0.667, 0.411, Math.PI - 0.572, 0.517)
}
function laundry(f, w, d) {
  for (let i = 0; i < 4; i++) {
    const q = f.at((i - 1.5) * 0.871, -d / 2 + 0.516)
    q.soft(0, 0.518, 0, 0.803, 1.036, 0.769, '#e8e8e4')
    q.box(0, 0.925, 0.392, 0.761, 0.153, 0.035, 'metal #919799')
    q.box(0.145, 0.925, 0.412, 0.286, 0.093, 0.01, ink)
    q.cylinder(-0.156, 0.925, 0.426, 0.081, 0.065, 0.081, steel, 0, half)
    q.cylinder(0, 0.507, 0.397, 0.506, 0.103, 0.506, 'metal #bfc5c7', 0, half)
    q.cylinder(0, 0.507, 0.458, 0.412, 0.031, 0.412, '#43484b', 0, half)
    q.cylinder(0, 0.507, 0.481, 0.331, 0.023, 0.331, 'glass #a6b1bc', 0, half)
    q.label(0, 1.347, -0.382, 0.824, 0.16, i < 2 ? 'Wash' : 'Dry', '#49565f')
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
    case 'bedroom':
    case 'double':
      sleeping(f, w, d)
      break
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
