import { glassRoof } from '../upland.js'
import { half, sequence, seed } from './model.js'
import { outsideDoor } from './workshop-doors.js'

const end = 5.805,
  base = 220.65,
  slope = 0.01493
const grade = (x) => 0.09 - slope * x
const round = 'metal #bbc4be',
  rail = 'metal #869692',
  dark = 'metal #505d59'
const steel = 'metal #9daca9',
  gasket = '#415148',
  view = 'view #ffffff'
const sides = [-1, 1]

// Same ten intervals, rolled shoulders and longitudinal fall as the
// exterior in glasshouse.js. The floor is a slightly sloped pad. The
// profile is mirrored only across the ridge, never along its slope.
function shell(f) {
  const rim = [
    [0.23],
    [2.32],
    [2.535, 222.636],
    [2.688, 222.51],
    [2.762, 222.343],
    [2.796, 222.095],
    [2.806, 221.83],
    [2.817, 220.976],
  ]
  const profile = (x) => {
    const side = rim.map(([v, h]) => [x, (h ? h - slope * x : glassRoof(x, v)) - base, v])
    return [
      ...side
        .slice()
        .reverse()
        .map(([u, y, v]) => [u, y, -v]),
      [x, glassRoof(x, 0) - base, 0],
      ...side,
    ]
  }
  const start = profile(-end),
    finish = profile(end)
  const panel = (a, b, c, d, m) => f.poly([a, b, c, d], m)
  const foot = (x, z) => [x, grade(x), z]
  panel(foot(-end, -2.82), foot(end, -2.82), foot(end, 2.82), foot(-end, 2.82), 'stone #88877c')
  f.model.rises.push({ x: f.x, z: f.z, w: 11.64, d: 5.65, a: 0, height: 0.09, sample: grade })
  for (let j = 1; j < start.length; j++) {
    const film = [start[j - 1], start[j], finish[j], finish[j - 1]]
    f.poly(film, view)
    // A second, faint, inner skin catches the sun on the rolled sheet.
    // The live exterior remains visible through both halves of the roof.
    f.poly(
      film.map(([x, h, z]) => [x, h - 0.008, z * 0.996]),
      j === 7 || j === 10 ? 'glass #dbe6df' : 'glass #d5e6dc',
    )
  }
  // Closely spaced seams above the aisle suggest the ribbed cover.
  // They remain transparent and sit just inside the structural hoops.
  for (const s of sides) {
    const from = (x) => [x, glassRoof(x, 0.23) - base - 0.013, s * 0.23]
    const to = (x) => [x, glassRoof(x, 2.32) - base - 0.017, s * 2.32]
    sequence(-end + 0.145, end - 0.145, 79, (x) => {
      panel(from(x - 0.006), from(x + 0.006), to(x + 0.006), to(x - 0.006), 'glass #f2f2e4')
    })
    // Keep the third-person camera inside the taper at each shoulder.
    for (let j = 0; j < 4; j++) {
      const z = 1.006 + 0.474 * j
      const bottom = Math.max(2.067, glassRoof(end, z + 0.123) - base)
      f.block(0, s * z, end * 2, 0.475, 3.196, 0, bottom, 'ceiling')
    }
  }
  for (const k of [0, 3, 8, 13, 16]) f.rod(start[k], finish[k], k === 8 ? 0.076 : 0.047, round)
  for (const s of sides) {
    const z = s * 2.812
    panel(
      foot(-end, z),
      foot(end, z),
      [end, grade(end) + 0.36, z],
      [-end, grade(-end) + 0.36, z],
      '#7f8b7f',
    )
    for (const h of [0.21, 0.36, 1.21])
      f.beam([-end, grade(-end) + h, z], [end, grade(end) + h, z], 0.063, rail)
    f.model.windows.push({ x: f.x, z, w: 11.6, a: 0, base: 0.36, head: 2.24, room: f.room.id })
  }
  sequence(-end, end, 11, (x, i) => {
    const p = profile(x)
    const r = i === 0 || i === 10 ? 0.079 : 0.044
    for (let k = 1; k < p.length; k++) f.rod(p[k - 1], p[k], r, round)
    for (const s of sides) {
      const z = s * 2.8,
        H = grade(x) + 1.21
      f.cyl(x, H, z, 0.078, 0.099, dark)
      f.box(x, grade(x) + 0.144, z, 0.113, 0.27, 0.072, round)
      if (i === 1 || i === 9) f.rod([x, grade(x) + 0.327, z], [Math.sign(x) * end, 1.75, z], 0.027, round)
    }
    if (i > 0 && i < 10 && i % 2 === 1) {
      const h = grade(x) + 2.211
      f.rod([x, h, -1.778], [x, h, 1.778], 0.032, rail)
      for (const s of sides) f.rod([x, h, s * 0.99], [x, h + 0.647, 0], 0.021, round)
      f.cyl(x, h, 0, 0.071, 0.053, rail)
    }
  })
  for (const s of sides) {
    const x = s * end,
      points = profile(x)
    f.poly(points, view)
    const door = f.at(x, 0, -s * half, grade(x))
    for (const z of [-2.28, -1.43, -0.637, 0.637, 1.43, 2.28]) {
      const H = glassRoof(x, z) - base - grade(x)
      door.box(z, H / 2, 0, 0.052, H, 0.057, round)
    }
    door.box(0, 1.715, 0, 5.492, 0.045, 0.058, steel)
    door.box(0, 0.133, 0, 5.62, 0.272, 0.056, '#929e93')
    door.box(0, 0.286, 0.01, 5.62, 0.055, 0.086, round)
    if (s < 0) {
      // Opaque louvres on the closed end, glazed leaf on the court end.
      door.box(0, 1.053, 0.047, 1.237, 2.099, 0.058, rail)
      door.box(0, 1.028, 0.079, 1.115, 1.869, 0.029, gasket)
      for (let j = 0; j < 19; j++) door.box(0, 0.186 + j * 0.093, 0.103, 1.094, 0.03, 0.119, round, 0, 0.64)
      for (const k of sides) door.box(k * 0.564, 1.01, 0.099, 0.049, 1.898, 0.085, round)
      for (const y of [0.111, 1.96]) door.box(0, y, 0.103, 1.188, 0.057, 0.093, steel)
      f.model.windows.push({ x, z: 0, w: 5.46, a: half, base: 0.3, head: 2, room: f.room.id })
    } else {
      outsideDoor(f, 'main', 2.119, true)
      for (const k of sides) {
        door.box(k * 0.603, 1.052, 0.06, 0.064, 2.096, 0.093, dark)
        door.box(k * 0.547, 1.054, 0.056, 0.053, 2.06, 0.063, round)
        for (const t of [0.53, 1.45]) door.box(k * 0.532, t, 0.105, 0.044, 0.875, 0.036, steel)
      }
      for (const y of [0.06, 1.012, 2.036]) door.box(0, y, 0.062, 1.176, 0.084, 0.092, round)
      door.box(0, 0.168, 0.075, 1.08, 0.275, 0.062, rail)
      door.box(0, 2.114, 0.052, 1.368, 0.084, 0.124, dark)
      door.rod([0.515, 1.02, 0.1], [0.515, 1.02, 0.186], 0.033, rail)
      door.rod([0.526, 1.02, 0.187], [0.332, 1.02, 0.187], 0.031, dark)
      door.box(0, 2.295, 0.067, 0.696, 0.193, 0.035, '#2c5f4d')
      door.label(0, 2.295, 0.086, 0.65, 0.17, 'Outside', null)
    }
  }
  // Seams divide the broad asphalt pad. They follow the slope rather
  // than floating over the downhill edge.
  sequence(-3.87, 3.87, 4, (x) => f.box(x, grade(x) + 0.001, 0, 0.011, 0.003, 5.6, '#625e55'))
  for (const s of sides) f.box(0, 0.092, 0.84 * s, 11.56, 0.004, 0.014, '#635e54', 0, 0, -Math.atan(slope))
}

// Each blade grows in sections from a raised vein to two bent edges.
// A few profiles cover trailing ivy, upright broad leaves and narrower
// lance-shaped foliage without resorting to billboards.
const foliage = [
  ['#254f30', '#38652c', '#477933', '#679343', '#7fa13d'],
  ['#1c432b', '#2e5836', '#396a45', '#50834c', '#729e55'],
  ['#385c24', '#4d732d', '#628d30', '#79a438', '#8bb248'],
  ['#264728', '#3f692d', '#58783b', '#628948', '#82a055'],
]
const blossoms = ['#d85e40', '#d7ae3d', '#efe9e0', '#d9739d']
function blade(f, rise, reach, width, lift, bend, palette, index) {
  let prev = [0, 0, 0],
    left = prev,
    right = prev
  const count = width > 0.05 ? 6 : 4
  for (let i = 1; i <= count; i++) {
    const t = i / count,
      arc = 4 * t * (1 - t)
    const x = bend * t * t,
      y = rise * t + arc * lift,
      z = reach * t
    const p = [x, y, z]
    const w = width * arc ** 0.702 * (1.19 - 0.428 * t)
    const a = [x - w, y - w * 0.29, z - w * 0.13]
    const b = [x + w, y - w * 0.32, z + w * 0.14]
    const tone = index + (i > count * 0.55 ? 1 : 0)
    if (i === count) {
      f.poly([prev, left, p], palette[tone])
      f.poly([right, prev, p], palette[tone + 1])
    } else {
      f.poly(i === 1 ? [prev, a, p] : [prev, left, a, p], palette[tone])
      f.poly(i === 1 ? [prev, p, b] : [right, prev, p, b], palette[tone + 1])
    }
    prev = p
    left = a
    right = b
  }
}
function flower(f, k, scale, skew) {
  const color = blossoms[k],
    center = k === 1 ? '#996331' : '#efb43c'
  for (let j = 0; j < 7; j++) {
    const p = f.at(0, 0, skew + (j * 2 * Math.PI) / 7)
    p.ball(
      0,
      0.004,
      0.023 * scale,
      0.032 * scale,
      0.014 * scale,
      0.044 * scale,
      color,
      0,
      j % 2 ? -0.33 : -0.52,
    )
  }
  f.ball(0, 0.011, 0, 0.034 * scale, 0.026 * scale, 0.034 * scale, center)
}
function plant(f, h, style, rnd, bloom) {
  const palette = foliage[style],
    skew = rnd() * 6.28
  const stems = style === 1 ? 2 : 3
  const width = h * (style === 1 ? 0.164 : style === 2 ? 0.097 : 0.132)
  for (let i = 0; i < stems; i++) {
    const g = f.at(0, 0, skew + (i * 6.283) / stems)
    const H = h * (0.8 + 0.2 * rnd()),
      Z = h * (0.08 + 0.16 * rnd())
    const n = style === 1 ? 7 : 5
    g.rod([0, 0.002, 0], [0, H, Z], 0.008, palette[1])
    for (let j = 0; j < n; j++) {
      const t = 0.07 + (0.826 * j) / n
      const p = g.at(0, Z * t, j * 2.399 + rnd() * 0.86, H * t)
      const reach = Math.min(0.29, h * 0.51) * (0.92 + 0.36 * rnd() - t * 0.35)
      blade(
        p,
        H * (0.39 * t - 0.086),
        reach,
        width * (1.13 - 0.47 * t),
        H * (0.21 - 0.09 * t),
        (rnd() - 0.5) * width,
        palette,
        (i + j) % 3,
      )
    }
    const head = g.at(0, Z, 0, H)
    blade(head.at(0, 0, rnd() * 2), h * 0.084, h * 0.196, width * 0.51, h * 0.025, 0.015, palette, 2)
    if (bloom) {
      flower(head, style, 0.81 + rnd() * 0.45, skew)
      const bud = g.at(0, 0.814 * Z, skew + i, H * 0.814)
      bud.beam([0, 0, 0], [0, H * 0.115, 0.053], 0.005, palette[1])
      flower(bud.at(0, 0.053, 0, H * 0.115), style, 0.689, skew + 0.51)
    }
  }
}
function pot(f, w, material, empty = false) {
  const h = w * 0.786
  f.cyl(0, h * 0.038, 0, w * 0.714, h * 0.076, material)
  const ring = (angle, t, r) => [Math.sin(angle) * w * r, t * h, Math.cos(angle) * w * r]
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8,
      b = a + Math.PI / 8
    f.poly(
      [ring(a, 0.053, 0.351), ring(b, 0.053, 0.351), ring(b, 0.87, 0.442), ring(a, 0.87, 0.442)],
      material,
    )
  }
  f.cyl(0, h * 0.903, 0, w, 0.194 * h, material)
  f.cyl(0, h * 0.813, 0, w * 0.912, 0.033 * h, '#70482f')
  f.cyl(0, h, 0, w * 0.887, 0.004, empty ? '#673e2a' : '#403529')
  if (!empty) {
    f.cyl(0, 0.011, 0, w * 1.02, 0.022, '#705545')
    f.cyl(0, 0.02, 0, w * 0.953, 0.011, '#493a2d')
    for (let i = 0; i < 12; i++) {
      const t = i * 2.399,
        d = w * (0.253 + 0.151 * Math.sin(t * 0.814))
      f.box(
        Math.sin(t) * d,
        h + 0.002,
        Math.cos(t) * d,
        0.009,
        0.005,
        0.013,
        i % 4 ? '#604532' : '#9a8a6b',
        t,
      )
    }
  }
  return h
}
function basket(f, height, k, rnd) {
  const p = f.at(0, 0, 0, 1.561)
  const h = pot(p, 0.283, k % 2 ? '#9c5134' : '#6d5f50', true)
  const top = p.at(0, 0, 0, h)
  for (let i = 0; i < 3; i++) {
    const strut = p.at(0, 0, i * 2.0944)
    strut.rod([0, h - 0.012, 0.12], [0, height - 1.561, 0], 0.006, rail)
  }
  const palette = foliage[k % 4]
  plant(top, 0.23, k % 4, rnd, k % 2)
  for (let i = 0; i < 9; i++) {
    const g = top.at(0, 0, i * 0.698 + rnd() * 0.277)
    const reach = 0.182 + 0.063 * rnd(),
      drop = 0.157 + 0.273 * rnd()
    g.beam([0, 0, 0], [0, 0.027, reach], 0.006, palette[0])
    g.beam([0, 0.027, reach], [0, -drop, reach + 0.046], 0.005, palette[1])
    for (let j = 0; j < 6; j++) {
      const t = j / 5
      const leaf = g.at(
        0,
        reach + t * 0.046,
        (j % 2 ? 1 : -1) * (0.718 + rnd()),
        0.027 - (drop + 0.027) * t,
      )
      blade(leaf, -0.05 - 0.057 * rnd(), 0.054 + 0.051 * rnd(), 0.037, 0.032, 0.013, palette, (j + k) % 3)
    }
  }
}
function bench(f, span, k, rnd) {
  const w = span,
    d = 1.421,
    h = 0.773
  for (const s of sides) {
    const g = f.at(s * (w * 0.5 - 0.12), 0)
    for (const j of sides) {
      const offset = grade(g.x) - f.y
      g.box(0, 0.36 + offset * 0.5, j * 0.596, 0.046, 0.72 - offset, 0.046, steel)
      g.box(0, 0.023 + offset, j * 0.596, 0.112, 0.045, 0.102, dark)
      g.beam([0, 0.414, j * 0.594], [0, 0.729, j * 0.284], 0.025, round)
    }
    g.box(0, 0.197, 0, 0.034, 0.045, 1.266, rail)
    f.box(0, 0.211, s * 0.539, w, 0.042, 0.033, rail)
    f.box(0, h - 0.035, s * 0.689, w, 0.092, 0.05, steel)
  }
  f.box(0, h - 0.061, 0, w - 0.025, 0.058, d - 0.072, 'metal #757f73')
  sequence(-0.626, 0.626, 17, (t) => f.box(0, h - 0.021, t, w - 0.017, 0.035, 0.043, round))
  sequence(-w * 0.5 + 0.05, w * 0.5 - 0.05, 9, (x) => f.box(x, h - 0.009, 0, 0.024, 0.025, d - 0.065, rail))
  f.block(0, 0, w, d, 1.335)
  f.shade(0, 0, w - 0.11, 1.2, 0.47)
  const style = k % 4
  if (k === 2 || k === 5) {
    for (const s of sides) {
      const tray = f.at(s * 0.504, 0, 0, h)
      tray.box(0, 0.055, 0, 0.901, 0.11, 1.246, '#394339')
      for (const side of sides) tray.box(side * 0.443, 0.116, 0, 0.035, 0.048, 1.267, gasket)
      for (let a = 0; a < 4; a++)
        for (let b = 0; b < 5; b++) {
          const cell = tray.at(0.208 * (a - 1.5), 0.238 * (b - 2), 0, 0.113)
          cell.box(0, 0, 0, 0.188, 0.033, 0.212, '#55412f')
          const height = 0.076 + rnd() * 0.087
          cell.beam([0, 0, 0], [0, height, 0], 0.006, foliage[style][1])
          for (let j = 0; j < 5; j++) {
            const p = cell.at(0, 0, j * 2.377 + rnd() * 0.52, 0.018 + height * j * 0.163)
            blade(p, 0.019 + 0.033 * rnd(), 0.087 - 0.007 * j, 0.031, 0.019, 0.013, foliage[style], j % 3)
          }
        }
    }
  } else {
    sequence(-0.808, 0.808, 4, (x, i) => {
      for (const s of sides) {
        const station = f.at(x + (rnd() - 0.5) * 0.08, s * 0.319 + (rnd() - 0.5) * 0.14, 0, h)
        const diameter = 0.207 + rnd() * 0.145
        const y = pot(
          station,
          diameter,
          k === 1 ? '#617460' : i % 3 === 0 ? '#55544a' : s === 1 ? '#aa6144' : '#975338',
        )
        const top = station.at(0, 0, 0, y)
        const tall = s > 0 && k % 2 === 1
        plant(
          top,
          0.274 + (tall ? 0.368 : 0.178) * rnd(),
          style,
          rnd,
          style !== 1 && (s > 0 || i % 2 === 1),
        )
        if (s > 0 && i % 2 === 0) {
          top.box(0.038, 0.06, 0.061, 0.033, 0.137, 0.004, '#f2e3ba', 0, 0.137)
          top.box(0.038, 0.098, 0.069, 0.025, 0.007, 0.005, '#745b37', 0, 0.137)
        }
      }
    })
  }
  // Empty clay pots and nested flats under selected benches.
  if (k % 2) {
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.311
      const p = f.at(x, 0.144, 0, grade(f.point(x, 0)[0]) - f.y)
      for (let j = 0; j < (i % 2 ? 3 : 2); j++) pot(p.at(0, 0, 0, 0.071 * j), 0.236, '#ac684a', true)
    }
  } else {
    sequence(-0.886, 0.886, 9, (x) => f.box(x, 0.231, 0, 0.033, 0.022, 1.087, steel))
    for (const i of sides) {
      const a = f.at(0.464 * i, 0, 0, 0.242)
      a.box(0, 0.118, 0, 0.708, 0.236, 0.68, '#464f4c')
      for (let t = 0; t < 4; t++) a.box(0, 0.061 + t * 0.059, 0, 0.745, 0.031, 0.722, '#5f6b5f')
    }
  }
}
export function glasshouseInterior(f) {
  shell(f)
  const rnd = seed('upper greenhouse')
  for (const s of sides) {
    sequence(-3.485, 3.485, 4, (x, k) => {
      const a = f.at(x, 1.673 * s, s > 0 ? Math.PI : 0, grade(x))
      bench(a, 2.215, k + (s > 0 ? 4 : 0), rnd)
    })
    sequence(-4.644, 4.644, 5, (x, i) => {
      if ((s < 0 && i === 1) || (s > 0 && i === 3)) return
      const rise = grade(x)
      basket(f.at(x, s * 1.492, 0, rise), 2.211, i + (s > 0 ? 3 : 0), rnd)
    })
  }
  // A slim high luminaire in the ridge, clear of the crossing straps.
  for (const x of [-3.475, 0, 3.475]) {
    const h = glassRoof(x, 0) - base
    f.box(x, h - 0.148, 0, 1.065, 0.054, 0.064, rail)
    f.box(x, h - 0.176, 0, 1.008, 0.018, 0.055, 'glow #fffbe2')
    for (const j of sides) f.cyl(x + j * 0.384, h - 0.073, 0, 0.009, 0.14, steel)
    f.light(x, h - 0.2, 0, 2.081, 0.61)
  }
  f.target(4.72, 0.042, -half - 0.008, 0.156)
}
