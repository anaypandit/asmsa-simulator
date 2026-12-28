import { half, frame, seed, sequence } from './model.js'
import {
  book,
  cabinet,
  chair,
  chalk,
  graphite,
  ink,
  navy,
  oak,
  paper,
  steel,
  table,
  teal,
} from './furniture.js'
import { board, notes, pencils } from './teach-details.js'
import { laptop } from './teach-class.js'

// A slotted dynamics rail, wheeled carts and two spirit levels reproduce
// the gray demonstration surface and orange/blue measuring instruments.
function track(f, length, color) {
  const n = length * 0.5
  f.box(0, 0.029, 0, length, 0.054, 0.207, steel)
  for (const s of [-1, 1]) {
    f.box(0, 0.062, 0.084 * s, length, 0.014, 0.015, graphite)
    f.box(s * (n - 0.025), 0.083, 0, 0.049, 0.157, 0.227, ink)
    const car = f.at(s * length * 0.285, 0)
    car.box(0, 0.149, 0, 0.254, 0.091, 0.177, s === 1 ? color : '#b53829')
    car.box(0, 0.192, 0, 0.227, 0.012, 0.16, graphite)
    car.box(0, 0.146, 0.092, 0.128, 0.034, 0.004, '#e0e4e1')
    for (const x of [-0.084, 0.084])
      for (const z of [-0.085, 0.085]) car.cylinder(x, 0.111, z, 0.081, 0.031, 0.081, ink, 0, half)
  }
  f.block(0, 0, length, 0.229, 0.2)
}

function cradle(f) {
  const bar = 'metal #a8a895'
  f.box(0, 0.019, 0, 0.658, 0.038, 0.367, oak)
  for (const s of [-1, 1]) {
    const z = s * 0.131
    f.rod([-0.261, 0.038, z], [-0.261, 0.536, z], 0.021, bar)
    f.rod([0.261, 0.038, z], [0.261, 0.536, z], 0.021, bar)
    f.rod([-0.27, 0.537, z], [0.27, 0.537, z], 0.021, bar)
    for (let k = -2; k <= 2; k++) f.rod([0.088 * k, 0.531, z], [0.088 * k, 0.16, 0], 0.005, ink)
  }
  for (let i = -2; i <= 2; i++) f.ball(0.088 * i, 0.16, 0, 0.088, 0.088, 0.088, steel)
  f.block(0, 0, 0.663, 0.367, 0.546)
}

function level(f) {
  f.box(0, 0.036, 0, 0.527, 0.072, 0.046, '#de5220')
  for (let i = -1; i <= 1; i++) {
    const q = f.at(i * 0.174, 0)
    q.box(0, 0.036, 0.022, 0.092, 0.054, 0.009, '#f5f1d8')
    q.box(0, 0.036, 0.027, 0.081, 0.038, 0.006, graphite)
    q.box(0, 0.036, 0.031, 0.066, 0.025, 0.004, '#aab747')
    q.box(0, 0.036, 0.035, 0.022, 0.02, 0.004, paper)
  }
}

export function physics(f, w, d) {
  if (f.room.id === 'a4-physics-6') return physicsLab(frame(f.model, 0, 0, 0, 0, f.room), f.room.height)
  const rnd = seed(f.room.id),
    side = f.room.name === 'Physical science' ? 1 : -1
  const l = (d - 3.44) * 0.49
  for (const s of [-1, 1])
    for (const j of [-1, 1]) {
      const bench = f.at(s * (1.117 + (w - 7.1) * 0.374), j * (l / 2 + 0.525), s * half)
      table(bench, l, 0.914, 0.858, '#aaa9a6')
      const top = bench.at(0, 0, 0, 0.858)
      if (s === -j * side) {
        track(top.at(0, -0.066), l - 0.247, '#1f4cbd')
        level(top.at(-l * 0.157, 0.249, 0.093))
      } else {
        cradle(top.at(0.248, -0.155, 0.086))
        if (l > 1.9) book(top.at(-0.657, -0.139, 0.073), 0.262, navy)
        notes(top.at(-0.313, 0.143, 0.075))
      }
      for (const k of [-1, 1]) chair(bench.at(k * l * 0.221, 0.655, Math.PI + rnd() * 0.132), navy, 'stool')
    }
  const wall = f.at(-0.406, -d * 0.5 + 0.202)
  board(wall, 4.391)
  const extra = f.at(side * (w * 0.5 - 0.132), -0.241, -side * half)
  const width = d * 0.463
  extra.box(0, 1.582, 0, width, 1.352, 0.059, steel)
  extra.box(0, 1.582, 0.026, width - 0.051, 1.297, 0.021, chalk)
  extra.box(0, 0.894, 0.047, width, 0.026, 0.113, steel)
  extra.box(-width * 0.27, 0.923, 0.064, 0.132, 0.041, 0.063, graphite)
  extra.block(0, 0.03, width, 0.143, 2.263, 0, 0.876)
  const desk = f.at(side * (w * 0.5 - 0.585), d * 0.5 - 1.385, -side * half)
  table(desk, 1.827, 0.793, 0.761)
  chair(desk.at(side === 1 ? -0.214 : 0.336, 0.613, Math.PI + 0.17), navy)
  book(desk.at(0.247, 0.086, -0.15, 0.761))
  pencils(desk.at(-0.173, -0.073, 0, 0.761))
  level(desk.at(-0.432, 0.177, 0.177, 0.761))
  // Follow the angled return at the storeroom. The tall shelving is
  // fastened to the short wall, clear of the east stair and outer glass.
  const store = frame(f.model, f.room.x0 + 0.348, -10.007, half, 0, f.room)
  const span = 6.063
  cabinet(store, span * 0.619, 0.546, 0.905)
  const top = store.at(0, 0.035, 0, 0.905)
  track(top.at(-span * 0.153, 0), span * 0.253, '#14518d')
  level(top.at(span * 0.12, 0.038))
  pencils(top.at(span * 0.211, -0.035))
  top.box(0, 0.795, -0.212, span * 0.566, 0.059, 0.195, oak)
  top.block(0, -0.212, span * 0.566, 0.201, 0.825, 0, 0.76)
  for (const i of [-1, 1]) {
    top.box(i * span * 0.208, 0.665, -0.289, 0.034, 0.243, 0.044, steel)
    top.beam([i * span * 0.208, 0.543, -0.279], [i * span * 0.208, 0.769, -0.145], 0.027, steel)
  }
  sequence(-span * 0.229, span * 0.229, 6, (x, i) => {
    const w = 0.279 + rnd() * 0.151,
      h = 0.148 + rnd() * 0.166
    top.box(x, 0.825 + h / 2, -0.186, w, h, 0.221, i % 3 ? graphite : navy)
    top.box(x, 0.825 + h / 2, -0.072, w * 0.476, 0.059, 0.01, paper)
  })
  f.target(0.054, d * 0.5 - 0.798, Math.PI + 0.163 * side, 0.251)
}

// A white plug-in board, green jump leads and a laptop appear in
// ASMSA's 2023 physics photograph. Use short curved segments so the
// leads have round silhouettes even at tabletop height.
function leads(q, i, material) {
  let p = [-0.084 + i * 0.019, 0.032, -0.021]
  for (let j = 1; j <= 8; j++) {
    const t = j / 8
    const next = [
      p[0] + 0.015 + 0.001 * i,
      0.032 + (0.112 - 0.013 * i) * Math.sin(Math.PI * t) ** 0.54,
      -0.021 + t * 0.047 + i * 0.007,
    ]
    q.rod(p, next, 0.0043, material)
    p = next
  }
}
function circuit(g, which) {
  g.box(0, 0.018, 0, 0.279, 0.035, 0.132, paper)
  for (const s of [-1, 1]) {
    g.box(0, 0.036, s * 0.051, 0.25, 0.002, 0.003, s < 0 ? '#bf5945' : '#2d6997')
    for (let i = 0; i < 14; i++) g.box(i * 0.017 - 0.109, 0.036, s * 0.028, 0.007, 0.002, 0.021, '#686d67')
  }
  for (let i = 0; i < 3; i++)
    leads(g, i, i === 1 ? '#3b875c' : i === 0 ? '#66a652' : which ? '#c78725' : '#439946')
  for (const i of [-1, 1]) {
    const x = 0.093 + i * 0.016
    g.cyl(x, 0.056, -0.031, 0.007, 0.038, steel)
    g.ball(x, 0.079, -0.031, 0.017, 0.022, 0.017, i === 1 ? '#d24931' : '#318453')
  }
  g.block(0, 0, 0.274, 0.134, 0.143)
}
function scope(g, which) {
  g.soft(0, 0.136, 0, 0.407, 0.247, 0.259, '#d8d6c6')
  g.box(-0.073, 0.143, 0.132, 0.213, 0.172, 0.013, '#37424a')
  g.panel(
    -0.073,
    0.143,
    0.14,
    0.199,
    0.154,
    'wave-' + which,
    (c, w, h) => {
      c.fillStyle = '#15272f'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#43606c'
      for (let i = 0; i < 10; i++) c.fillRect(i * w * 0.1, 0, 1, h)
      for (let i = 0; i < 8; i++) c.fillRect(0, i * h * 0.125, w, 1)
      c.strokeStyle = which ? '#9ef0da' : '#efd373'
      c.lineWidth = h * 0.019
      c.beginPath()
      for (let i = 0; i <= 144; i++)
        c.lineTo((w * i) / 144, h * (0.5 + 0.276 * (which ? Math.sin(i * 0.129) : Math.cos(i * 0.102))))
      c.stroke()
    },
    0,
    0,
    true,
  )
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) {
      const x = 0.084 + j * 0.061,
        y = 0.192 - i * 0.049
      g.cylinder(x, y, 0.145, 0.032, 0.028, 0.032, i === 2 ? '#373d45' : 'metal #a6adb1', 0, half)
      g.box(x, y + 0.007, 0.161, 0.003, 0.011, 0.003, '#232522')
    }
  for (const s of [-1, 1]) g.box(s * 0.14, 0.012, 0, 0.079, 0.024, 0.137, ink)
  g.block(0, 0, 0.409, 0.269, 0.267)
}

export function circuits(f, w, d) {
  const rnd = seed('physics-bench')
  board(f.at(0, -d / 2 + 0.219), 4.037)
  const cabinetWall = f.at(w / 2 - 0.49, -0.054, -half)
  cabinet(cabinetWall, 5.683, 0.667, 0.895, 'oak #a28b66')
  const top = cabinetWall.at(0, 0, 0, 0.898)
  for (const i of [-1, 0, 1]) scope(top.at(1.749 * i, 0, 0.019 * i), i === 1)
  for (const k of [-1, 1]) {
    const line = f.at(k * 1.526, -0.259, -k * half)
    table(line, 5.072, 1.018, 0.866, 'stone #b0ada5')
    for (let i = 0; i < 3; i++) {
      const a = line.at((i - 1) * 1.558, 0.032)
      chair(a.at(0.06, 0.765, Math.PI - 0.051 + rnd() * 0.1), navy, 'stool')
      const q = a.at(0, 0, 0, 0.868)
      laptop(q.at(-0.321, -0.121, 0.033 + rnd() * 0.095), i !== 2)
      circuit(q.at(0.083, 0.091, 0.137), i % 2 === 0)
      if (i === 1) scope(q.at(0.478, -0.268, -0.095), k === 1)
      else notes(q.at(0.477, -0.058, -0.112))
      pencils(q.at(-0.617, -0.313), teal)
      q.box(0.537, 0.029, 0.289, 0.198, 0.054, 0.115, '#244f85')
    }
  }
  f.target(-2.416, d / 2 - 0.769, 2.726, 0.223)
}

function lensKit(q, t) {
  q.box(0, 0.036, 0, 1.57, 0.072, 0.167, 'metal #52575d')
  for (const side of [-1, 1]) q.box(0, 0.076, side * 0.044, 1.529, 0.014, 0.019, steel)
  for (const [i, x] of [-0.574, t ? 0.124 : -0.042, 0.529].entries()) {
    const g = q.at(x, 0)
    g.box(0, 0.103, 0, 0.14, 0.058, 0.156, graphite)
    g.cyl(0, 0.237, 0, 0.018, 0.248, steel)
    if (i === 2) g.box(0, 0.366, 0, 0.019, 0.285, 0.277, paper)
    else if (i === 0) {
      g.soft(-0.012, 0.371, 0, 0.258, 0.191, 0.219, 'metal #373f4d')
      g.cylinder(0.123, 0.371, 0, 0.135, 0.034, 0.135, ink, 0, 0, half)
      g.cylinder(0.143, 0.371, 0, 0.087, 0.016, 0.087, t ? 'glow #fcf6db' : '#879194', 0, 0, half)
    } else {
      g.ball(0, 0.363, 0, 0.026, 0.215, 0.215, 'glass #bfdbdf')
      for (let j = 0; j < 16; j++) {
        const at = (a) => [
          0,
          0.363 + 0.109 * Math.cos((a * Math.PI) / 8),
          0.109 * Math.sin((a * Math.PI) / 8),
        ]
        g.rod(at(j), at(j + 1), 0.016, 'metal #393e43')
      }
    }
  }
  q.block(0, 0, 1.579, 0.229, 0.497)
}

export function optics(f, w, d, H) {
  // The diagram shows a compact room between two classrooms. Dark
  // roller shades sit inside the outside wall's window reveals.
  board(f.at(-0.112, -d / 2 + 0.224), 2.805)
  for (const s of [-1, 1]) {
    const g = f.at(1.373 * s, -0.066, s * half)
    table(g, 2.914, 1.002, 0.864, 'stone #908c81')
    lensKit(g.at(-0.189, -0.031, 0, 0.866), s > 0)
    notes(g.at(1.019, 0.043, 0.168, 0.866))
    for (const x of [-0.743, 0.743]) chair(g.at(x, 0.761, Math.PI + s * 0.033), graphite, 'stool')
  }
  for (const window of f.model.windows.filter((q) => q.room === f.room.id)) {
    const shade = frame(f.model, window.x, window.z, window.a, 0, f.room)
    shade.box(0, H - 0.159, 0.163, window.w + 0.035, 0.098, 0.103, steel)
    shade.box(0, H / 2 + 0.469, 0.164, window.w - 0.019, H - 1.274, 0.029, 'fabric #647078')
    shade.box(0, 1.091, 0.166, window.w + 0.01, 0.033, 0.044, graphite)
  }
  f.target(0.008, d / 2 - 0.812, Math.PI - 0.188, 0.253)
}

export function instruments(f, w, d) {
  for (const s of [-1, 1]) {
    const span = s < 0 ? d - 0.977 : 3.704,
      k = span / 5.511
    const q = f.at(s * (w / 2 - 0.536), s < 0 ? -0.044 : -1.017, -s * half)
    cabinet(q, span, 0.681, 0.911, oak)
    const ledge = q.at(0, -0.036, 0, 0.917)
    track(ledge.at(-1.127 * k, 0.082), 2.305 * k, '#2149a5')
    cradle(ledge.at(0.849 * k, -0.044))
    scope(ledge.at(1.947 * k, 0.038), s < 0)
    for (const t of [-1, 0, 1]) q.box(t * (span / 2 - 0.281), 1.6, -0.25, 0.044, 1.382, 0.041, steel)
    for (let i = 0; i < 3; i++) {
      const y = 1.428 + i * 0.421
      q.box(0, y, -0.067, span - 0.139, 0.038, 0.423, steel)
      for (const t of [-1, 0, 1])
        q.box(t * (span / 2 - 0.281), y - 0.032, -0.076, 0.036, 0.031, 0.35, steel)
      const count = s < 0 ? 4 : 2
      for (let j = -count; j <= count; j++) {
        const x = 0.538 * j
        q.box(x, y + 0.135, -0.078, 0.433, 0.231, 0.298, (i + j) % 3 ? '#acafa9' : '#546777')
        q.box(x, y + 0.154, 0.073, 0.214, 0.073, 0.012, paper)
      }
    }
  }
  const block = f.at(0.037, -0.021)
  table(block, 1.17, 2.739, 0.841, 'stone #aaa699')
  for (const i of [-1, 1]) lensKit(block.at(0.24 * i, 0, half, 0.843), i < 0)
  f.target(1.482, 2.32, 3.691, 0.264)
}

// The physics lab turns around the little office. Keep the wheeled
// tracks level on the bench tops, even in the room above the hillside.
function physicsLab(q, H) {
  for (const x of [20.771, 23.336])
    for (const z of [-2.368, 0.57, 3.469, 6.253]) {
      const l = q.at(x, z)
      l.box(0, H - 0.026, 0, 0.623, 0.052, 1.226, steel)
      l.box(0, H - 0.052, 0, 0.581, 0.015, 1.172, 'glow #fffbeb')
      l.light(0, H - 0.083, 0, 3.137, 0.864)
    }
  board(q.at(22.123, -3.817), 4.282)
  for (const [i, z] of [-2.097, 1.106, 4.297].entries()) {
    const t = q.at(22.063, z)
    table(t, 3.178, 0.937, 0.861, 'stone #b0ada7')
    const top = t.at(0, 0, 0, 0.863)
    if (i === 1) {
      cradle(top.at(-0.792, -0.127))
      lensKit(top.at(0.541, -0.082), false)
      notes(top.at(-0.789, 0.228, 0.111))
    } else {
      track(top.at(-0.358, -0.052), 2.09, '#2353ad')
      level(top.at(-0.331, 0.223, -0.011))
      laptop(top.at(1.107, -0.136, -0.134), i === 0)
      book(top.at(0.609, 0.216, -0.088), 0.21, navy)
    }
    for (const x of [-0.932, 0.177, 1.19]) chair(t.at(x, 0.788, Math.PI + x * 0.062), navy, 'stool')
  }
  const end = q.at(18.126, 5.532, half)
  cabinet(end, 3.498, 0.622, 0.93, oak)
  for (let i = -1; i <= 1; i++) scope(end.at(i * 0.893, 0.017, i * 0.018, 0.934), i === 0)
  const ledge = q.at(22.011, 7.164, Math.PI)
  cabinet(ledge, 3.876, 0.653, 0.93, oak)
  level(ledge.at(-1.262, 0.023, 0, 0.933))
  cradle(ledge.at(0, 0.005, 0, 0.933))
  scope(ledge.at(1.391, 0.028, 0, 0.934), false)
  q.target(20.052, -0.573, 0.646, 0.212)
}
