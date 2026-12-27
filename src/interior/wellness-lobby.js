import { uprightLetters, wallArt } from './wellness-signs.js'
import { frame, half, sequence } from './model.js'
import { angle, diag, ft } from './wellness.js'
import { book, cabinet, chair, ink, navy, paper, steel } from './furniture.js'
import { pong } from './game-tables.js'

// All high bay dimensions use the diagonal grid of A2.01, in feet.
// Elevations A10.01 give a 15 ft light line. A6.13 and A7.01 show
// the rising roof. The soffit offset is an estimate within that shell.
const middle = 12.28
const wide = 14.88 * ft
const ceiling = (u) => (25.04 - u / 12) * ft
const center = 24.36
const plaster = 'plaster #e4e3df'
const white = 'metal #d8d6d1'
const oak = 'oak #563c32'
const aluminum = 'metal #acaaa5'
const glow = 'glow #fff7e8'

function diagonal(f, u, v, yaw = 0) {
  const [x, z] = diag(u, v)
  return frame(f.model, x * ft, z * ft, angle + yaw, 0, f.room)
}

// Both 8 ft rings are offset from the room axis. Cut each hanger to
// the moving roof plane instead of giving the uphill cables a gap.
function fixtures(f) {
  const y = 15 * ft
  for (const [u, v] of [
    [10.69, 18.16],
    [13.74, 36.63],
  ]) {
    const g = diagonal(f, u, v)
    const rim = (i, h) => [Math.cos((i * Math.PI) / 26) * 4 * ft, h, Math.sin((i * Math.PI) / 26) * 4 * ft]
    for (let i = 0; i < 52; i++) {
      g.beam(rim(i, y + 0.044), rim(i + 1, y + 0.044), 0.058, 'metal #4b4746', 0.073)
      g.beam(rim(i, y + 0.009), rim(i + 1, y + 0.009), 0.054, glow, 0.024)
      if (i % 13 === 0) {
        const [x, , z] = rim(i, y)
        g.rod([x, y + 0.063, z], [x, ceiling(u + x / ft), z], 0.009, steel)
      }
    }
    g.light(0, y - 0.16, 0, 4.342, 1.278, '#fff6ed', true)
  }
  for (const [u, v] of [
    [8.27, 7.46],
    [15.74, 12.44],
    [10.69, 18.16],
    [16.03, 26.11],
    [8.59, 28.1],
    [13.74, 36.63],
    [8.25, 41.02],
  ]) {
    const g = diagonal(f, u, v)
    g.rod([0, y + 1.469, 0], [0, ceiling(u), 0], 0.014, ink)
    g.cyl(0, y + 0.787, 0, 0.286, 1.448, '#f6f3ed')
    g.cyl(0, y + 0.058, 0, 0.287, 0.111, 'metal #383536')
    g.cyl(0, y, 0, 0.215, 0.011, glow)
    g.light(0, y - 0.044, 0, 2.954, 0.815, '#ffecdd')
  }
}

function roof(f) {
  const g = diagonal(f, middle, center)
  const w = wide / 2,
    d = 22.56 * ft,
    h = ceiling(middle)
  g.poly(
    [
      [-w - 0.06, ceiling(4.84), -d - 0.066],
      [w + 0.07, ceiling(19.72), -d - 0.066],
      [w + 0.06, ceiling(19.72), d + 0.025],
      [-w - 0.05, ceiling(4.84), d + 0.025],
    ],
    'deck #ad896a',
  )
  // The lower triangle beyond the line of high glazing covers the desk
  // and connects to the corridor ceiling over the table-tennis area.
  const side = f.room.points
  const flat = frame(f.model, 0, 0, 0, 0, f.room)
  const [u, z] = diag(4.84, 1.8)
  flat.poly(
    [
      [u * ft, 9.5 * ft, z * ft],
      [side[4][0], 9.5 * ft, side[4][1]],
      [side[5][0], 9.5 * ft, side[5][1]],
    ],
    plaster,
  )
  const high = diagonal(f, 4.765, center, half)
  const bottom = 9.5 * ft,
    base = 18.61 * ft,
    head = base + (4 + 8 / 12) * ft
  const span = (40 + 5 / 12) * ft
  high.box(0, (bottom + base) / 2, 0, d * 2 + 0.045, base - bottom, 0.154, plaster)
  high.box(0, (head + ceiling(4.76)) / 2, 0, d * 2 + 0.045, ceiling(4.76) - head, 0.151, plaster)
  high.box(0, (base + head) / 2, 0, span, head - base, 0.021, 'view #fff')
  for (const s of [-1, 1])
    high.box(
      (s * (d + span / 2)) / 2,
      (base + head) / 2,
      0,
      d - span / 2 + 0.026,
      head - base,
      0.159,
      plaster,
    )
  for (const y of [base, head]) high.box(0, y, 0.003, span, 0.052, 0.169, white)
  sequence(-span / 2, span / 2, 13, (x) =>
    high.box(x, (base + head) / 2, 0.006, 0.048, head - base, 0.169, white),
  )
  for (const s of [-1, 1])
    high.box((s * span) / 6, (base + head) / 2, 0.005, 0.229, head - base, 0.198, white)
  f.model.windows.push({ room: f.room.id, x: high.x, z: high.z, a: high.a, w: span, base, head })
  // Seven shallow open-web frames below the wood decking.
  for (const j of [7.45, 12.45, 18.1, 26.1, 28.1, 36.64, 41.04]) {
    const q = diagonal(f, middle, j)
    const xyz = (x, depth) => [x, h - x / 12 - depth, 0]
    for (const t of [0.036, 0.305]) q.beam(xyz(-w, t), xyz(w, t), 0.036, white, 0.062)
    for (let i = 0; i < 11; i++) {
      const lo = -w + (wide * i) / 11,
        hi = -w + (wide * (i + 1)) / 11
      q.beam(xyz(lo, 0.036), xyz((lo + hi) / 2, 0.305), 0.018, white)
      q.beam(xyz((lo + hi) / 2, 0.305), xyz(hi, 0.036), 0.018, white)
    }
  }
  // The two end elevations slope in opposite directions when viewed
  // from inside. Clip the head with a bevel above the four top lights.
  for (const o of f.model.openings.filter((d) => d.from === 'welcome' && d.external)) {
    const face = frame(f.model, o.x, o.z, o.a, 0, f.room)
    const hw = (6 + 2 / 12) * ft,
      top = (22 + 4.5 / 12) * ft,
      slope = o.id === 'north' ? -1 / 12 : 1 / 12
    const level = (t) => top + (t * slope + hw / 12)
    const near = 0.124
    face.poly(
      [
        [-hw - 0.05, level(-hw), near],
        [hw + 0.05, level(hw), near],
        [hw + 0.05, 7.683, near],
        [-hw - 0.05, 7.683, near],
      ],
      plaster,
    )
    face.beam([-hw - 0.018, level(-hw), near], [hw + 0.018, level(hw), near], 0.058, aluminum, 0.087)
    face.box(0, 13.226 * ft, 0, hw * 2 + 0.041, 1.251 * ft, 0.248, white)
    for (const y of [12.61, 13.84]) face.box(0, y * ft, 0.126, hw * 2 + 0.04, 0.025, 0.016, aluminum)
  }
}

// Sawn walnut panels, approximate reveal widths from A10.01.
function column(g, w, h, thick) {
  const cols = Math.round(w / 0.565),
    rows = Math.ceil(h / 2.51)
  g.box(0, h / 2, 0, w, h, thick, '#382c27')
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const x = w * ((i + 0.5) / cols - 0.5)
      const y = (h * (j + 0.5)) / rows
      for (const side of [-1, 1])
        g.box(x, y, (thick / 2 + 0.005) * side, w / cols - 0.009, h / rows - 0.01, 0.013, oak)
      if (i === 0)
        for (const side of [-1, 1])
          g.box(side * (w / 2 + 0.004), y, 0, 0.012, h / rows - 0.01, thick - 0.005, oak)
    }
  g.box(0, 0.052, 0, w + 0.016, 0.102, thick + 0.013, '#41332e')
  g.block(0, 0, w, thick + 0.024, h)
}

function interiors(f) {
  // The high lintel runs along the 23 ft opening into the gym. Both
  // long walls have an inset uplight in the October lighting revision.
  const span = 22.56 * ft
  for (const s of [-1, 1]) {
    const g = diagonal(f, s === 1 ? 19.29 : 4.76, center, -s * half)
    const underside = (s === 1 ? 10 : 9.5) * ft
    if (s === 1) {
      const h = ceiling(19.29)
      g.box(0, (underside + h) / 2, -0.053, span * 2 + 0.025, h - underside, 0.191, 'plaster #adaaaa')
    }
    g.box(0, underside + 0.041, 0.045, span * 2, 0.082, 0.186, white)
    g.box(0, underside + 0.078, 0.127, span * 2, 0.161, 0.024, plaster)
    g.box(0, underside + 0.105, 0.095, span * 2, 0.013, 0.051, glow)
    for (let j = -2; j <= 2; j++)
      g.light(j * span * 0.401, underside + 0.192, 0.121, 1.811, 0.365, '#fff1dc')
    for (const y of [underside + 0.207, 4.53, 4.564, 5.352]) {
      g.box(0, y, 0.084, span * 2, 0.009, 0.01, '#9a958f')
    }
  }
  const east = diagonal(f, 19.074, 16.624, -half)
  // Original graphic interpretation of the bid-set wall band.
  east.panel(0, 5.014, 0.04, 7.006, 3.785, 'wellness-wall-drawing', wallArt)
  const pillar = diagonal(f, 19.226, 31.112, -half)
  column(pillar, 1.639, ceiling(19.2), 0.437)
  const jamb = diagonal(f, 19.323, 35.198, -half)
  jamb.box(0, 1.524, 0.024, 0.784, 3.048, 0.132, 'plaster #aaa9a9')
  uprightLetters(jamb.at(0, 0.098, 0, 1.545), 'ESPORTS', 0.578, 2.823)
  jamb.block(0, 0.024, 0.783, 0.138, 3.048)
  // The west beam crosses the low ceiling. The lower columns stop at
  // that beam, leaving the glazed ribbon above them uninterrupted.
  column(diagonal(f, 4.193, 29.89, half), 1.008, 3.304, 0.438)
  column(diagonal(f, 4.412, 3.317, half), 0.861, 3.308, 0.316)
  const panels = frame(f.model, 64.8 * ft, 67.18 * ft, half, 0, f.room)
  for (let j = -2; j <= 2; j++) {
    panels.box(j * 0.945, 1.445, 0.099, 0.943, 2.886, 0.044, 'plaster #cf9442')
    panels.box(j * 0.945, 0.046, 0.124, 0.944, 0.092, 0.021, '#56544f')
  }
  const desk = diagonal(f, 3.59, 34.04, half)
  cabinet(desk, 1.672, 0.623, 0.817, 'oak #65483d')
  desk.box(0, 0.966, 0.269, 1.752, 0.355, 0.114, 'stone #e2dbce')
  desk.box(0, 1.128, 0.248, 1.814, 0.066, 0.342, 'stone #ece6de')
  desk.box(0.686, 0.54, -0.429, 0.317, 1.085, 0.853, 'stone #e0d8cb')
  desk.box(0.686, 1.116, -0.448, 0.353, 0.085, 0.919, 'stone #e9e3dc')
  chair(desk.at(0.054, -0.697), '#665856', 'office')
  book(desk.at(0.194, -0.106, 0.081, 0.827), 0.23, navy)
  desk.block(0.686, -0.519, 0.319, 0.753, 1.117)
}

// Millimetre-scale seams between the molded pieces. A single jacket
// round the arc avoids the radial cracks of a row of rectangular cushions.
function cushion(p, outline, y, h, mat) {
  const n = outline.length
  const face = outline.map(([x, z]) => [x, y + h - 0.009, z])
  const centroid = outline.reduce(([u, v], [x, z]) => [u + x / n, v + z / n], [0, 0])
  const lip = face.map(([x, y, z]) => [
    x * 0.982 + centroid[0] * 0.018,
    y + 0.009,
    z * 0.982 + centroid[1] * 0.018,
  ])
  p.poly(lip, mat)
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      a = face[i],
      b = face[j]
    p.poly([[a[0], y, a[2]], [b[0], y, b[2]], b, a], mat)
    p.poly([a, b, lip[j], lip[i]], mat)
  }
}
function upholstered(p, shade) {
  const fabric = 'fabric ' + shade
  const rim = (theta, r) => [Math.sin(theta) * r, Math.cos(theta) * r]
  const arc = (r) => Array.from({ length: 21 }, (_, i) => rim(-0.944 + (1.445 * i) / 20, r))
  const outer = arc(1.419),
    inner = arc(0.733)
  const branch = [
    [1.245, 0.878],
    [1.966, 1.234],
    [2.274, 0.675],
    [1.486, 0.225],
    [1.526, -0.596],
    [1.012, -0.596],
    [0.97, 0.249],
  ]
  cushion(p, [...outer, ...branch, ...inner.slice().reverse()], 0.038, 0.401, fabric)
  cushion(
    p,
    [...outer, [1.245, 0.878], [1.966, 1.234], [2.067, 1.063], [1.243, 0.613], ...arc(1.217).reverse()],
    0.438,
    0.349,
    fabric,
  )
  // Dark piping between the sector and the branching return.
  const a = outer.at(-1),
    b = inner.at(-1)
  p.rod([a[0], 0.786, a[1]], [a[0] * 0.861, 0.788, a[1] * 0.861], 0.009, '#474039')
  p.rod([a[0] * 0.856, 0.438, a[1] * 0.856], [b[0], 0.44, b[1]], 0.008, '#564837')
  for (let j = 0; j <= 6; j++) {
    const edge = p.at(0, 0, -0.865 + (1.294 * j) / 6)
    edge.box(0, 0.026, 1.073, 0.303, 0.052, 0.526, ink)
    edge.block(0, 1.072, 0.292, 0.664, 0.786)
  }
  p.block(1.238, -0.149, 0.501, 0.88, 0.456)
  p.block(1.03, 0.676, 0.845, 0.654, 0.788, 0.553)
  p.block(1.644, 0.734, 1.044, 0.623, 0.788, -0.512)
  p.box(1.238, 0.025, -0.149, 0.439, 0.048, 0.804, ink)
  p.box(1.505, 0.025, 0.693, 1.124, 0.048, 0.518, ink, -0.512)
}

function seating(f) {
  // A12.01 pairs each large table with a branching upholstered seat.
  // Dimensions and positions from the symbols, colors from A9.02.
  for (const [u, v, dir, color] of [
    [11.2, 16.78, 1, '#75675e'],
    [12.27, 29.3, -1, '#687758'],
  ]) {
    const p = diagonal(f, u, v, dir * half)
    upholstered(p, color)
    p.cyl(0, 0.019, 0, 0.529, 0.036, steel)
    p.cyl(0, 0.353, 0, 0.174, 0.689, steel)
    p.cyl(0, 0.714, 0, 1.512, 0.039, 'stone #e5e1db')
    p.cyl(0, 0.735, 0, 0.084, 0.006, 'metal #938b82')
    p.block(0, 0, 1.212, 1.212, 0.736)
    for (const [x, z, cover] of [
      [-0.698, -0.287, '#99958d'],
      [0.207, -0.67, '#918e82'],
      [2.211, -0.016, '#948b86'],
    ]) {
      const stool = p.at(x, z)
      stool.cyl(0, 0.251, 0, 0.59, 0.403, 'fabric ' + cover)
      stool.cyl(0, 0.462, 0, 0.602, 0.036, 'fabric ' + cover)
      for (const t of [-1, 1])
        for (const s of [-1, 1]) stool.cyl(0.156 * t, 0.04, 0.157 * s, 0.047, 0.08, ink)
      stool.block(0, 0, 0.501, 0.501, 0.486)
      stool.shade(0, 0, 0.563, 0.563)
    }
    const small = p.at(1.794, 0.069)
    small.cyl(0, 0.362, 0, 0.191, 0.711, paper)
    small.cyl(0, 0.716, 0, 0.686, 0.031, 'stone #e8e3d9')
    small.block(0, 0, 0.519, 0.512, 0.73)
  }
}

export function lobby(f) {
  roof(f)
  fixtures(f)
  interiors(f)
  seating(f)
  pong(frame(f.model, 69.45 * ft, 67.76 * ft, half, 0, f.room))
  diagonal(f, middle, 42.82).target(0.118, 0, Math.PI - 0.021, 0.033)
}
