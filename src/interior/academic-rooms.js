import { mounted } from './mounts.js'
import { half, sequence, seed } from './model.js'
import { uprightPiano } from './teach-stage.js'
import { plant } from './academic-plant.js'
import { returnStair } from './stairs.js'
import {
  maple,
  oak,
  navy,
  teal,
  steel,
  paper,
  ink,
  planter,
  table,
  chair,
  sofa,
  cabinet,
  book,
  cup,
  computer,
  print,
  stacks,
} from './furniture.js'
import { sink } from './teach-details.js'

const trim = 'metal #545453',
  dark = 'oak #7b4331',
  neutral = 'fabric #56716c'
function panel(f, H, w = 0.607, d = 1.218) {
  f.box(0, H - 0.026, 0, w, 0.044, d, 'metal #aaa99e')
  f.box(0, H - 0.051, 0, w - 0.042, 0.017, d - 0.042, 'glow #fffced')
  for (let i = -1; i <= 1; i++) f.box(i * 0.169, H - 0.063, 0, 0.009, 0.015, d - 0.042, steel)
  f.light(0, H - 0.096, 0, 3.426, 0.947)
}
function wallLight(f, y) {
  f.box(0, y, 0, 1.229, 0.148, 0.114, 'metal #f4f3e9')
  f.soft(0, y, 0.061, 1.137, 0.113, 0.088, 'glow #fffbe9')
  for (const x of [-0.587, 0.587]) f.box(x, y, 0.064, 0.051, 0.131, 0.094, paper)
  f.light(0, y, 0.508, 2.648, 1.09)
}
function stairs(f, w, d, H) {
  const { east, up } = f.room
  const label = f.model.floor.label
  // A200 shows two normal runs plus a short turn to the second floor.
  // Its entry is at the opposite end of the core on all higher levels.
  const reverse = Number(label) >= 2
  const sign = (east ? -1 : 1) * (reverse ? -1 : 1)
  const bottom = label === 'B'
  // S-1 descends in two unequal runs at the east end of the basement.
  const longFlight =
    east && (bottom || label === '1')
      ? {
          sign: bottom ? 1 : -1,
          total: 24,
          second: 7,
          lead: 1.27,
          back: 1.778,
        }
      : null
  const travel = bottom ? 2.906 + longFlight.lead : east ? 2.906 : 2.722
  const near = east ? 1.494 : 1.434,
    far = w - near - travel
  const pad = reverse ? far : near
  const land = (reverse ? near : far) - 0.16
  const g = f.at(sign * (w / 2 - pad), 0, sign * half)
  const shortFlight =
    label === '1' || label === '2'
      ? {
          sign: reverse ? -1 : 1,
          total: 26,
          first: 12,
          count: 3,
          length: 0.762,
          otherLand: pad - 0.16,
        }
      : null
  returnStair(g, {
    w: 2.173,
    shortFlight,
    longFlight,
    enclosed: true,
    travel,
    land,
    steps: bottom ? 17 : 12,
    backSteps: bottom ? 7 : 11,
    closed: true,
    metal: 'metal #44423e',
    tread: 'rubber #a75f40',
    landing: f.room.floor,
    panel: 'uprights',
  })
  const base = mounted(g.at(0, pad - 0.132, Math.PI), 0.021)
  base.box(0, 1.524, 0, 0.626, 0.717, 0.042, '#36565a')
  base.label(0, 1.524, 0.023, 0.557, 0.571, label, null, paper)
  wallLight(base, H - 0.454)
  if (up) {
    const rise = up.rise * (label === '1' ? 23 / 26 : 1)
    const back = g.at(0, -(w - pad) + 0.128)
    const turn = rise * (bottom ? 17 / 24 : 12 / 23)
    wallLight(back, turn + 2.095)
    for (const s of [-1, 1]) {
      const y = s < 0 ? 0 : turn
      const x = s * (d / 2 - 0.194)
      const p = [x, y + 0.936, s < 0 ? 0 : -travel],
        q = [x, 0.936 + (s < 0 ? turn : rise), s < 0 ? -travel : bottom ? longFlight.back - travel : 0]
      const handrail = 'metal #53706b'
      g.rod(p, q, 0.045, handrail)
      if (s < 0 && label === '1') {
        const end = up.rise + 0.936
        g.rod([x, rise + 0.936, 0], [x, end, -shortFlight.length], 0.045, handrail)
        g.rod([x, end, -shortFlight.length], [x, end, -travel], 0.045, handrail)
        for (const t of [0.38, 0.82])
          g.rod([x, end, -travel * t], [x - 0.102, end - 0.079, -travel * t], 0.026, trim)
      }
      for (const t of [0.13, 0.5, 0.87]) {
        const h = p[1] + t * (q[1] - p[1]),
          z = p[2] + t * (q[2] - p[2])
        g.rod([x, h, z], [x + s * 0.097, h - 0.061, z], 0.026, trim)
      }
    }
  }
  if (label === 'B') {
    base.box(0, 0.937, 0, 1.835, 0.193, 0.042, navy)
    base.label(0, 0.937, 0.024, 1.825, 0.185, 'Basement layout unverified', navy, paper)
  }
  f.target(sign * (w / 2 - 0.592), sign * (up ? 0.536 : -0.536), -sign * half, up ? -0.157 : 0.417)
}

function entrance(f, w, d, H) {
  const label = f.model.floor.label,
    low = label === '1'
  const west = f.at(-w / 2 + 0.203, low ? -0.174 : 1.217, half)
  const east = f.at(w / 2 - 0.206, 1.46, -half)
  for (const x of [-2.346, 0.099, 2.545])
    for (const z of [-2.726, -0.314, 2.108]) {
      panel(f.at(x, z), H)
    }
  for (const x of [-1.636, 1.616]) {
    const q = f.at(x, 1.433)
    q.cyl(0, H - 0.046, 0, 0.159, 0.102, paper)
    q.ball(0, H - 0.102, 0, 0.123, 0.126, 0.123, 'metal #44433c')
  }
  if (low) {
    // Photo 4, A100. The wall of prints is on the right as one enters.
    // A101 marks the semicircular reception desk for removal.
    for (let j = 0; j < 2; j++)
      for (let i = -2; i <= 2; i++) {
        const x = i * 0.848
        print(east.at(x, 0, 0, 1.366 + j * 0.67), 0.641, 0.453, (j + 3) * (i + 4))
      }
    const group = east.at(-0.186, 0.574)
    sofa(group, 2.209, 'fabric #49676c')
    table(group.at(0, 1.118), 1.283, 0.592, 0.436, dark)
    book(group.at(0.163, 1.206, 0.185, 0.438), 0.252, '#596e52')
    planter(east.at(-1.827, 0.517), 1.738)
    for (const x of [-1.07, 0.07]) sofa(west.at(x, 0.557), 0.987, 'fabric #516675')
    table(west.at(-0.526, 1.738), 0.872, 0.547, 0.433, dark)
    // A100 photo 4 shows the two warm piers at the dark metal storefront.
    for (const s of [-1, 1]) {
      const pier = f.at(s * 1.685, 3.328)
      pier.box(0, H / 2, 0, 0.364, H, 0.292, 'brick #c29a71')
      pier.box(0, 0.061, 0, 0.373, 0.122, 0.303, '#61564e')
      pier.block(0, 0, 0.365, 0.294, H)
      planter(f.at(s * 3.234, 4.065), 1.473)
    }
    f.target(-0.029, 2.924, Math.PI + 0.236, 0.147)
  } else {
    sofa(west.at(-0.504, 0.558), 2.81, neutral)
    for (let i = -1; i <= 1; i++)
      print(west.at(i * 0.992 - 0.344, 0, 0, 1.774), 0.754, 0.831, i + Number(label))
    table(west.at(-0.491, 1.794), 1.69, 0.573, 0.409, oak)
    planter(west.at(-2.327, 0.594), 1.442)
    stacks(east.at(0.872, 0.22), 2.133, 1.501, 4)
    f.target(-0.361, d / 2 - 0.951, Math.PI + 0.157, 0.112)
  }
  // Solid side of the elevator core, with the level in large type.
  const band = f.at(0.026, -d / 2 + 0.138)
  band.box(0, H / 2, 0, 2.187, H, 0.117, 'plaster #5c716e')
  band.label(0, 1.896, 0.064, 1.064, 0.771, label, null, paper)
  band.label(0, 1.343, 0.064, 1.944, 0.212, low ? 'Academic Building' : f.model.floor.name, null, paper)
  band.box(0, 1.521, 0.064, 0.942, 0.017, 0.008, 'metal #dfc285')
}
function liftBank(f, w, d, H) {
  sequence(-3.414, 3.405, 4, (z) => panel(f.at(0.194, z), H))
  f.target(0.462, 3.537, Math.PI + 0.446, 0.158)
}
function niche(f, w, d, H) {
  if (f.room.id === 'a3-turn') return f.target(0, 0, 0, 0.164)
  panel(f.at(0, 0, w > d ? half : 0), H, 0.607, Math.min(1.218, Math.max(w, d) - 0.231))
  if (!f.room.through) print(f.at(0, -d / 2 + 0.131, 0, 1.589), 1.272, 0.887, 3)
  f.target(0.067, -d / 2 + 0.618, 0, 0.164)
}

function office(f, w, d) {
  // Work tables, computer equipment and storage echo A100's images.
  // No room is tied to an individual occupant.
  const k = seed(f.room.id)()
  const wood = k > 0.52 ? dark : 'oak #975d41'
  const corner = f.room.id === 'ag-north-c'
  const x = corner ? -0.036 : w > 6 ? -w * 0.231 : w > 3 ? (w < 3.84 ? -0.036 : -0.305) : 0
  const main = f.at(x, -d / 2 + 0.619)
  const length = Math.min(w - 0.586, corner ? 1.347 : w < 3.84 && w > 3 ? 1.571 : 1.809)
  table(main, length, 0.817, 0.746, wood)
  computer(main.at(0.119, -0.187, 0.022, 0.748), 'ASMSA', k > 0.437)
  book(main.at(-length * 0.315, 0.081, -0.198, 0.749), 0.21, teal)
  cup(main.at(length * 0.381, -0.129, 0, 0.748), paper)
  chair(main.at(-0.022, 0.752, Math.PI + 0.044), '#3a3e42', 'office')
  if (f.room.id === 'ag-office-a') {
    uprightPiano(f.at(w / 2 - 0.491, 0.056, -half))
    print(f.at(w / 2 - 0.166, 0.056, -half, 1.954), 1.233, 0.73, 6)
    stacks(f.at(-0.688, d / 2 - 0.341, Math.PI), 1.717, 1.033, 3)
  } else if (corner) {
    cabinet(f.at(w / 2 - 0.393, 1.081, -half), 1.723, 0.445, 0.911, wood)
  } else if (w > 3.151 && d > 3.169 && f.room.id !== 'ag-records') {
    const q = f.at(w / 2 - 0.394, w < 3.84 ? -d / 2 + 1.31 : -0.064, -half)
    cabinet(q, Math.min(d - 1.064, 2.211), 0.483, 0.876, wood)
    q.box(0.284, 1.072, 0.017, 0.301, 0.376, 0.307, '#253c4c')
    q.box(0.284, 1.076, 0.175, 0.213, 0.147, 0.019, '#eae7da')
    if (d > 3.9 && w < 6) {
      // The south gallery enters this office at the end of the wall.
      const inset = f.room.id === 'ag-office-a' ? 1.872 : 1.449
      chair(f.at(-w / 2 + 0.677, d / 2 - inset, Math.PI - 0.507), '#4b5c5d', 'soft')
    }
    if (d > 4.8) planter(f.at(w / 2 - 0.616, d / 2 - 0.655), 1.426)
  }
  if (w > 6) {
    const bench = f.at(w * 0.201, 0.007)
    table(bench, 1.426, 1.132, 0.744, dark)
    for (const s of [-1, 1])
      for (const t of [-1, 1]) chair(bench.at(0.386 * s, t * 0.823, t > 0 ? Math.PI : 0), ink, 'soft')
    sofa(f.at(-w / 2 + 0.615, 0.031, half), 1.991, neutral)
  }
  if (w <= 3 && d > 4.44) stacks(f.at(w / 2 - 0.343, 0.212, -half), 1.531, 1.726, 5)
  if (f.room.id === 'ag-office-a') f.target(-1.467, d / 2 - 1.068, Math.PI - 0.948, 0.322)
  else f.target(0.026, d / 2 - 0.509, Math.PI + 0.153, 0.297)
}
function fixture(g) {
  g.box(0, 0.388, -0.177, 0.397, 0.766, 0.119, paper)
  g.ball(0, 0.268, 0.026, 0.386, 0.319, 0.461, '#ece9e1')
  g.cyl(0, 0.397, 0.039, 0.387, 0.054, paper, 0.453)
  g.cyl(0, 0.426, 0.039, 0.282, 0.011, '#c6d1d1', 0.337)
  g.box(0.096, 0.783, -0.179, 0.082, 0.018, 0.039, steel)
  g.block(0, 0.011, 0.398, 0.499, 0.788)
}
function basin(g) {
  g = mounted(g, 0.191)
  g.box(0, 0.778, 0, 0.49, 0.138, 0.368, paper)
  g.cyl(0, 0.838, 0.018, 0.414, 0.037, paper, 0.289)
  g.cyl(0, 0.857, 0.021, 0.361, 0.018, '#c4cccd', 0.231)
  g.rod([0, 0.799, -0.122], [0, 0.997, -0.122], 0.039, steel)
  g.rod([0, 0.997, -0.122], [0, 0.997, -0.005], 0.037, steel)
  g.rod([0, 0.358, 0], [0, 0.758, 0], 0.058, steel)
  g.rod([0, 0.36, 0], [0, 0.36, -0.191], 0.056, steel)
  g.block(0, 0, 0.498, 0.381, 1.013)
  g.box(0, 1.533, -0.176, 0.507, 0.812, 0.029, steel)
  g.box(0, 1.534, -0.154, 0.472, 0.774, 0.017, '#b7c3bf')
  g.mirror(0, 1.534, -0.135, 0.477, 0.774)
  g.box(0, 2.023, -0.169, 0.355, 0.042, 0.052, steel)
  g.box(0, 2.023, -0.131, 0.512, 0.055, 0.093, 'glow #fffcec')
}

function wash(f, w, d) {
  const layout = f.room.fixture
  if (layout === 'pair') {
    for (const side of [-1, 1]) fixture(f.at(side * 0.837, -d / 2 + 0.345))
    const panel = f.at(0, -d / 2 + 0.801)
    panel.box(0, 1.121, 0, 0.042, 1.755, 1.413, 'metal #a8aba6')
    for (const z of [-0.622, 0.622]) panel.box(0, 0.133, z, 0.071, 0.271, 0.09, steel)
    panel.block(0, 0, 0.043, 1.423, 1.997)
    basin(f.at(-1.105, d / 2 - 0.381, Math.PI))
    f.target(1.07, 0.641, -2.758, 0.454)
    return
  }
  if (layout === 'long') {
    for (const z of [-2.022, -0.713]) fixture(f.at(-w / 2 + 0.356, z, half))
    for (const z of [-1.361, -0.042]) {
      const panel = f.at(-w / 2 + 0.854, z)
      panel.box(0, 1.076, 0, 1.437, 1.767, 0.046, 'metal #abb0ad')
      panel.box(0.661, 0.123, 0, 0.074, 0.261, 0.091, steel)
      panel.block(0, 0, 1.461, 0.046, 1.983)
    }
    for (const z of [0.788, 1.666]) basin(f.at(-w / 2 + 0.333, z, half))
    f.target(0.711, 1.776, Math.PI + 0.257, 0.328)
    return
  }
  if (layout === 'stall') {
    fixture(f.at(0.641, -d / 2 + 0.373))
    for (const x of [-0.441, 0.89])
      f.rod([x, 0.875, -d / 2 + 0.064], [x, 0.875, -d / 2 + 0.154], 0.032, steel)
    f.rod([-0.473, 0.875, -d / 2 + 0.154], [0.922, 0.875, -d / 2 + 0.154], 0.038, steel)
    f.target(-0.611, d / 2 - 0.463, 2.21, 0.469)
    return
  }
  if (layout === 'basins') {
    for (const z of [-1.148, -0.164]) basin(f.at(w / 2 - 0.315, z, -half))
    f.target(-0.708, 1.246, 2.345, 0.381)
    return
  }
  if (layout === 'west') {
    for (const z of [-1.562, -0.292, 0.682]) fixture(f.at(-w / 2 + 0.392, z, half))
    for (const z of [-0.882, 0.197, 1.125]) {
      const panel = f.at(-w / 2 + 0.885, z)
      panel.box(0, 1.078, 0, 1.512, 1.753, 0.046, 'metal #b8bbba')
      panel.box(0.688, 0.102, 0, 0.086, 0.218, 0.071, steel)
      panel.block(0, 0, 1.536, 0.055, 1.984)
    }
    basin(f.at(-w / 2 + 0.318, 1.762, half))
    f.target(0.621, 1.564, Math.PI + 0.135, 0.233)
    return
  }
  if (layout === 'compact' || (w < 2.1 && d < 2.22)) {
    fixture(f.at(w / 2 - 0.366, -d / 2 + 0.36))
    basin(f.at(-w / 2 + 0.414, -d / 2 + 0.307))
    f.target(0.042, d / 2 - 0.202, Math.PI, 0.586)
    return
  }
  const across = w > 2 * d
  const a = across ? f.at(w / 2 - 0.558, 0, -half) : f.at(w < 1.956 ? 0 : w / 2 - 0.651, -d / 2 + 0.544)
  a.box(0, 0.424, -0.287, 0.456, 0.848, 0.224, '#efede6')
  a.ball(0, 0.31, 0.003, 0.401, 0.327, 0.563, '#eeefeb')
  a.cyl(0, 0.416, 0.071, 0.433, 0.052, paper, 0.537)
  a.cyl(0, 0.444, 0.084, 0.322, 0.016, '#d0d5d1', 0.388)
  a.block(0, 0.014, 0.514, 0.882, 0.863)
  const wide = w > 2.248
  if (wide && d > 2.36) {
    const t = f.at(w / 2 - 1.227, -d / 2 + 0.881)
    t.box(0, 1.082, 0, 0.041, 1.831, 1.534, 'metal #abafac')
    for (const z of [-0.611, 0.643]) t.box(0, 0.166, z, 0.062, 0.331, 0.09, steel)
    t.block(0, 0, 0.061, 1.561, 2)
  }
  const z = across ? 0 : wide ? -0.297 : Math.max(-0.194, -d / 2 + 1.743)
  const q = f.at(-w / 2 + 0.39, z, half)
  cabinet(q, 0.844, 0.461, 0.865, '#aeaba3')
  sink(q.at(0, 0, 0, 0.88), 0.458)
  for (const x of [-0.273, 0.273]) q.box(x, 1.587, -0.274, 0.035, 0.794, 0.112, steel)
  q.box(0, 1.587, -0.231, 0.722, 1.017, 0.04, steel)
  q.box(0, 1.588, -0.206, 0.682, 0.976, 0.023, '#bccbd0')
  q.mirror(0, 1.588, -0.191, 0.682, 0.976)
  q.box(0, 2.133, -0.179, 0.83, 0.066, 0.109, 'glow #fffbed')
  if (w > 2 * d) f.target(w / 2 - 1.26, 0.128, -half - 0.086, 0.341)
  else f.target(0.136, d / 2 - 0.475, Math.PI + 0.186, 0.457)
}
function utility(f, w, d) {
  const kind = f.room.kind,
    stock = kind === 'ag-stock'
  if (stock && d < 1.27) {
    for (const s of [-1, 1]) {
      const q = f.at(s * (w / 2 - 0.216), 0, -s * half)
      const top = s < 0 ? 1.727 : 1.027
      for (const x of [-1, 1]) {
        for (const z of [-0.102, 0.102]) q.box((x * (d - 0.283)) / 2, top / 2, z, 0.025, top, 0.023, steel)
      }
      for (let i = 0; i < (s < 0 ? 5 : 3); i++) {
        const g = q.at(0, 0, 0, 0.287 + i * 0.354)
        g.box(0, 0, 0, d - 0.253, 0.033, 0.225, steel)
        for (let j = -1; j <= 1; j++)
          g.box(0.231 * j, 0.143, 0, 0.201, 0.251, 0.196, j % 2 ? '#b69b78' : '#8c918c')
      }
      q.block(0, 0, d - 0.253, 0.225, s < 0 ? 2.018 : 1.264)
    }
    f.target(-0.286, 0.048, half + 0.317, 0.257)
    return
  }
  if (stock) {
    const shelves = f.at(0, -d / 2 + 0.343)
    const span = Math.min(w - 0.27, 2.273)
    for (const s of [-1, 1])
      for (const j of [-1, 1])
        shelves.box(s * (span / 2 - 0.023), 1.031, j * 0.201, 0.036, 2.062, 0.034, trim)
    for (let i = 0; i < 5; i++) {
      const y = i * 0.457 + 0.161
      shelves.box(0, y, 0, span, 0.036, 0.443, steel)
      for (let j = -1; j <= 1; j++) {
        const x = j * span * 0.288
        const dim = span * 0.236
        shelves.box(x, y + 0.173, 0, dim, 0.299, 0.367, i % 2 ? '#bd9569' : '#c6c8c1')
        shelves.box(x, y + 0.223, 0.186, dim * 0.644, 0.063, 0.006, paper)
      }
    }
    shelves.block(0, 0, span, 0.456, 2.062)
    if (d < 2.7 && w > 2.9) f.target(-w / 2 + 0.891, d / 2 - 0.489, half + (d < 1.8 ? 0.295 : 0.463), 0.387)
    else if (d < 2.61 || w < 2.53)
      f.target(0.021, d / 2 - (w < 1.33 ? 0.509 : 0.186), d < 1.8 ? 2.446 : Math.PI, 0.31)
    else f.target(0, d / 2 - 0.64, Math.PI, 0.301)
    return
  }
  // The countertop ends before a low sidelight or the angled doorway.
  const run = {
    'ag-mail': [1.037, -1.301],
    'ag-break': [3.251, -0.279],
    'ag-copy': [2.126, -0.522],
    'ag-east-break': [1.789, 0.392],
  }[f.room.id]
  const [size, offset] = run || [Math.min(w - 0.38, 3.792), 0]
  const rear = f.at(offset, -d / 2 + 0.439)
  cabinet(rear, size, 0.635, 0.916, 'oak #b49a72')
  if (kind === 'ag-pantry') {
    // The fifth floor window has a deep ledge above the counter.
    const offsetFromSill = f.room.id === 'a5-kitchen' ? 0.071 : 0
    sink(rear.at(-size * 0.231, offsetFromSill, 0, 0.931), Math.min(0.66, size * 0.397))
    for (const x of [-0.247, 0.247]) rear.box(size * 0.242 + x, 0.921, 0, 0.036, 0.014, 0.342, ink)
    rear.box(size * 0.242, 1.096, 0, 0.593, 0.339, 0.418, 'metal #8b8a86')
    rear.box(size * 0.242, 1.087, 0.212, 0.43, 0.233, 0.012, '#232528')
    if (d > 2.335) {
      for (const s of [-1, 1]) cup(rear.at(size * 0.062, 0.147 * s, 0, 0.9145), s > 0 ? teal : navy)
      if (
        w > 2.32 &&
        !['ag-break', 'ag-south-break', 'ag-east-break', 'a4-kitchen', 'a5-kitchen'].includes(f.room.id)
      ) {
        table(f.at(-w / 2 + 0.555, 0.38, half), 0.944, 0.679, 0.752, maple)
        chair(f.at(-w / 2 + 1.227, 0.39, -half), teal)
      }
    }
  } else if (kind === 'ag-copy') {
    for (let k = 0; k < 3; k++) {
      const y = 1.045 + 0.26 * k
      rear.box(0, y, 0, 0.861, 0.261, 0.511, k === 2 ? '#c2c5c4' : '#53575b')
      rear.box(0, y - 0.002, 0.257, 0.831, 0.244, 0.012, k === 2 ? '#aaaead' : '#777d7d')
      rear.box(-0.089, y + 0.041, 0.266, 0.398, 0.069, 0.017, ink)
    }
    rear.box(-0.055, 1.719, -0.022, 0.719, 0.051, 0.395, steel)
    rear.box(-0.139, 1.752, -0.078, 0.479, 0.026, 0.262, ink)
    rear.box(0.302, 1.714, 0.136, 0.149, 0.08, 0.091, ink)
    rear.box(0.302, 1.822, 0.168, 0.206, 0.243, 0.068, ink, 0, -0.331)
    rear.box(0.302, 1.834, 0.205, 0.154, 0.181, 0.019, '#327480', 0, -0.331)
    if (size > 1.962)
      for (const y of [0.99, 1.141, 1.292]) {
        rear.box(-0.807, y, 0, 0.359, 0.151, 0.36, '#dadbd4')
        rear.box(-0.807, y, 0, 0.084, 0.152, 0.363, '#45708a')
      }
  } else {
    const casework = f.at(w / 2 - 0.339, 0.346, -half)
    const n = 6
    casework.box(0, 0.036, 0, 2.311, 0.072, 0.421, 'oak #744a2a')
    casework.box(0, 1.093, 0, 2.374, 2.064, 0.442, 'oak #9f744e')
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 9; j++) {
        const x = (i - 2.5) * 0.387,
          y = 0.239 + j * 0.21
        casework.box(x, y, 0.224, 0.351, 0.173, 0.017, '#504235')
        if ((i * j + i + j) % 5 === 3) casework.box(x, y - 0.039, 0.245, 0.311, 0.067, 0.075, paper)
      }
    casework.block(0, 0, 2.371, 0.469, 2.152)
    book(rear.at(0.132, 0.073, 0.177, 0.916), 0.231, teal)
  }
  f.target(0.096, d / 2 - 0.536, Math.PI - 0.187, 0.294)
}
function readingLounge(f, w, d) {
  const north = f.at(0, -d / 2 + 0.705)
  sofa(north, 2.529, neutral)
  for (const i of [-1, 0, 1]) print(north.at(i * 0.956, -0.541, 0, 1.673), 0.802, 0.863, i + 5)
  table(north.at(0, 1.236), 1.505, 0.675, 0.426, dark)
  book(north.at(0.211, 1.196, -0.195, 0.43), 0.235, navy)
  cup(north.at(-0.464, 1.341, 0, 0.43))
  stacks(f.at(-w / 2 + 0.345, 0.195, half), 1.537, 1.652, 5)
  chair(f.at(0.936, 1.148, Math.PI + 0.476), '#59574e', 'soft')
  planter(f.at(1.396, -1.021), 1.137)
  f.target(-0.746, 1.796, 2.884, 0.223)
}
function reception(f, w, d, H) {
  const desk = f.at(0.971, 0.355)
  cabinet(desk, 2.236, 0.691, 0.943, dark)
  cabinet(f.at(0.227, -1.019, half), 1.964, 0.644, 0.943, dark)
  computer(desk.at(-0.376, 0.116, Math.PI, 0.945))
  cup(desk.at(0.827, 0, 0, 0.946), paper)
  chair(desk.at(0.174, -0.843), ink, 'office')
  sofa(f.at(-w / 2 + 0.633, -0.516, half), 1.766, 'fabric #5b8173')
  planter(f.at(-w / 2 + 0.61, -1.983), 1.631)
  const hub = f.at(0.242, 0.046)
  hub.cyl(0, H - 0.413, 0, 0.029, 0.831, trim)
  hub.cyl(0, H - 0.712, 0, 0.284, 0.224, trim)
  for (let j = 0; j < 4; j++)
    hub.box(
      0.735 * Math.sin(j * half),
      H - 0.793,
      0.735 * Math.cos(j * half),
      0.155,
      0.033,
      1.174,
      'oak #7a543e',
      j * half,
      0.075,
    )
  f.target(-0.048, d / 2 - 0.546, Math.PI + 0.236, 0.116)
}
export function academicRoom(f, w, d, H) {
  switch (f.room.kind) {
    case 'ag-junction':
      panel(f.at(3.085, 0.037), H, 0.612, 1.215)
      panel(f.at(-1.604, -1.431, half), H)
      f.target(2.716, 0.401, -2.229, 0.151)
      break
    case 'ag-lounge':
      // The lab floor's lounge opens to the passage behind the stair.
      // Keep the south edge clear of the through route.
      {
        const side = f.at(-w / 2 + 0.708, -0.963, half)
        sofa(side, 2.613, 'fabric #51616c')
        table(side.at(0, 1.226), 1.471, 0.687, 0.444, oak)
        book(side.at(0.313, 1.226, 0.238, 0.446), 0.263, '#516a58')
        cup(side.at(-0.447, 1.228, 0, 0.446))
        for (const i of [-1, 0, 1]) print(side.at(i * 0.95, -0.558, 0, 1.72), 0.797, 0.889, i + 6)
        for (const s of [-1, 1]) chair(side.at(0.856 * s, 2.522, -s * 0.191 + Math.PI), '#436267', 'soft')
        planter(f.at(w / 2 - 0.695, -d / 2 + 0.697), 1.387)
        stacks(f.at(w / 2 - 0.361, -0.058, -half), 2.38, 1.173, 3)
        cabinet(f.at(-w / 2 + 0.403, 1.983, half), 1.761, 0.491, 0.911, maple)
        f.target(-0.191, 2.537, -2.897, 0.239)
      }
      break
    case 'ag-plant':
      plant(f, w, d, H)
      break
    case 'landing':
      stairs(f, w, d, H)
      break
    case 'academicLobby':
      entrance(f, w, d, H)
      break
    case 'ag-elevator':
      liftBank(f, w, d, H)
      break
    case 'ag-entry':
      f.target(0, d / 2 - 0.644, Math.PI, 0.115)
      break
    case 'ag-niche':
      niche(f, w, d, H)
      break
    case 'ag-office':
      office(f, w, d)
      break
    case 'ag-wash':
      wash(f, w, d)
      break
    case 'ag-books':
      stacks(f.at(0, d / 2 - 0.329, Math.PI), 2.928, 1.912, 5)
      stacks(f.at(w / 2 - 0.332, 0.061, -half), 1.527, 1.667, 4)
      f.target(-1.131, -0.899, 0.782, 0.223)
      break
    case 'ag-math-lounge':
      {
        const side = f.at(w / 2 - 0.71, 0.183, -half)
        sofa(side, 2.724, 'fabric #566367')
        table(side.at(0.018, 1.228), 1.522, 0.672, 0.421, oak)
        cup(side.at(-0.322, 1.166, 0, 0.425))
        book(side.at(0.271, 1.297, 0.219, 0.424), 0.213, '#4a5f77')
        for (let i = -1; i <= 1; i++) print(side.at(i * 0.981, -0.544, 0, 1.771), 0.817, 0.874, i + 9)
        planter(side.at(1.881, 0.073), 1.445)
        f.target(0.672, -2.484, -0.168, 0.214)
      }
      break
    case 'ag-reading':
      readingLounge(f, w, d)
      break
    case 'ag-stock':
    case 'ag-copy':
    case 'ag-mail':
    case 'ag-pantry':
      utility(f, w, d)
      break
    case 'ag-reception':
      reception(f, w, d, H)
      break
    default:
      return false
  }
  return true
}
