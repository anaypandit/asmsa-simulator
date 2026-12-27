import { half } from './model.js'
import { ink, paper, steel, table } from './furniture.js'

const shells = ['#2c8496', '#76a9c4', '#8b8c57', '#68676a', '#b8b694', '#6e6559', '#83a7af']

// The side views show small flared backs with tapered openings, curved
// seats and tubular steel frames. Keep the seat anchor and order used
// by the seated visitors, including the height of the moulded edge.
export function diningChair(f, k) {
  const color = shells[k % shells.length]
  f.seat(0.4705, 'chair')
  f.soft(0, 0.448, 0, 0.456, 0.045, 0.438, color, 0, -0.031)
  for (const s of [-1, 1]) {
    for (const end of [-1, 1]) {
      const x = s * 0.229,
        z = end * 0.217
      f.box(x, 0.014, z, 0.028, 0.028, 0.028, ink)
      f.rod([x, 0.026, z], [s * 0.188, 0.418, end * 0.157], 0.024, steel)
    }
    f.rod([s * 0.188, 0.418, -0.157], [s * 0.188, 0.418, 0.157], 0.026, steel)
    f.rod([s * 0.187, 0.418, -0.157], [s * 0.179, 0.526, -0.161], 0.022, steel)
    // There is an opening above the seat as well as two fans of narrow
    // slots in the back. The outer slots are taller and wider.
    const back = (u, t, lip = 0) => [
      s * u * (0.203 + 0.036 * t),
      (0.568 - 0.067 * u * u) * (1 - t) + t * (0.831 + 0.038 * u * u),
      -0.217 - 0.061 * t + 0.076 * u * u + lip,
    ]
    let start = 0
    const strip = (a, b, low, high) =>
      f.poly([back(a, low), back(b, low), back(b, high), back(a, high)], color)
    for (let i = 0; i < 6; i++) {
      const t = i / 5
      const x = 0.163 + t * 0.656
      const width = 0.023 + t * 0.034
      strip(start, x, 0, 1)
      strip(x, x + width, 0, 0.301 - t * 0.164)
      strip(x, x + width, 0.341 + t * t * 0.327, 1)
      start = x + width
    }
    strip(start, 1, 0, 1)
    const curve = [0, 0.208, 0.406, 0.615, 0.825, 1]
    f.poly([...curve.map((u) => back(u, 1)), ...curve.reverse().map((u) => back(u, 1, 0.017))], color)
    f.poly([back(1, 0), back(1, 1), back(1, 1, 0.017), back(1, 0, 0.017)], color)
    const foot = [s * 0.213, 0.453, -0.133]
    f.poly([back(0.757, 0), back(1, 0), foot, [s * 0.17, 0.453, -0.174]], color)
    f.poly([back(1, 0, 0.017), back(1, 0), foot, [s * 0.213, 0.453, -0.118]], color)
  }
  f.block(0, -0.015, 0.461, 0.454, 0.879)
}

// Sage fabric ducts hung along the sloping roof. The dining photo
// shows staggered perforations and silver loops above each seam.
export function diningDuct(f, front, back, side, top) {
  const flangeClip = 'metal #736e60'
  const dx = back[0] - front[0],
    dy = back[1] - front[1],
    dz = back[2] - front[2]
  const span = Math.hypot(dx, dz),
    length = Math.hypot(span, dy)
  const duct = f.at(front[0], front[2], Math.atan2(-dz, dx), front[1])
  const point = (t, up = 0, across = 0) => [
    span * t - (dy * up) / length,
    dy * t + (span * up) / length,
    across,
  ]
  duct.rod(point(0), point(1), 0.612, 'fabric #9ea879')
  duct.rod(point(0, 0.413), point(1, 0.413), 0.033, steel)
  // Lay one repeated transparent strip on a lower facet of the tube.
  // In the strip's local frame the holes follow the grade of the duct.
  const angle = (3 * Math.PI) / 16
  const pitch = Math.asin((span / length) * Math.sin(angle))
  const yaw = Math.atan2((dy / length) * Math.sin(angle), -side * Math.cos(angle))
  const grade = dy / length / Math.cos(pitch)
  const width = length / 13 - 0.061,
    height = Math.abs(grade) * width + 0.094
  function perforations(g, w, h) {
    g.fillStyle = '#2f3826'
    for (let i = 0; i < 13; i++) {
      const t = (i + 0.5) / 13 - 0.5
      const x = w * (0.5 + t * Math.sqrt(1 - grade * grade))
      const y = h * (0.5 + (side * grade * t * width + (i % 2 ? 0.008 : -0.008)) / height)
      g.beginPath()
      g.ellipse(x, y, (0.014 * w) / width, (0.014 * h) / height, 0, 0, 2 * Math.PI)
      g.fill()
    }
  }
  for (let i = 0; i < 13; i++) {
    const mid = point((i + 0.5) / 13, -0.301 * Math.sin(angle), -side * 0.301 * Math.cos(angle))
    duct.panel(...mid, width, height, 'dining-duct-' + side, perforations, yaw, pitch)
    const p = (i + 0.017) / 13
    duct.rod(point(p - 0.001), point(p + 0.001), 0.623, '#848d65')
    const loop = point(p, 0.413)
    duct.beam(point(p - 0.002, 0.414), point(p + 0.002, 0.414), 0.048, flangeClip)
    for (const s of [-1, 1]) {
      const shoulder = point(p, 0.373, s * 0.161)
      duct.beam(shoulder, loop, 0.015, steel)
      duct.beam(point(p, 0.207, s * 0.211), shoulder, 0.015, steel)
    }
    if (i % 2 === 0) {
      const y = top(front[0] + (loop[0] * dx) / span) - front[1]
      duct.rod(loop, [loop[0], y, 0], 0.013, steel)
    }
  }
  duct.rod(point(0.985), point(1), 0.653, 'metal #869075')
  for (const p of [0.973, 0.98]) duct.rod(point(p - 0.001), point(p + 0.001), 0.627, '#858961')
}

export function diningTable(f, k, round, depth = 0.828) {
  const top = ['#c6bbac', '#c7baac', '#b6987b', '#ded9cd', '#bc9582'][k % 5]
  if (round) {
    f.cyl(0, 0.009, 0, 0.59, 0.018, ink)
    return table(f, 1.159, 1.159, 0.751, top, true)
  }
  f.soft(0, 0.721, 0, 1.49, 0.041, depth - 0.004, 'metal #70675e')
  f.soft(0, 0.741, 0, 1.494, 0.02, depth, top)
  f.box(0, 0.673, 0, 1.217, 0.051, 0.111, steel)
  const foot = depth / 2 - 0.091
  for (const s of [-1, 1]) {
    const q = f.at(s * 0.578, 0)
    q.cyl(0, 0.366, 0, 0.064, 0.634, steel)
    for (const j of [-1, 1]) {
      q.rod([0, 0.072, 0], [0, 0.036, j * foot], 0.043, steel)
      q.cyl(0, 0.016, j * foot, 0.052, 0.032, ink)
    }
    q.shade(0, 0, 0.068, 2 * foot, 0.62)
  }
  f.block(0, 0, 1.49, depth, 0.751)
}

// Small, reusable folded cards. The illustrations represent types of
// service, with no date or claim about today's menu.
export function tableCard(f, salad) {
  const width = 0.103,
    height = 0.212
  const paint = (g, w, h) => {
    g.scale(w / 100, h / 200)
    g.fillStyle = '#f8f3e3'
    g.fillRect(0, 0, 100, 200)
    g.fillStyle = salad ? '#4d7857' : '#9b432d'
    g.fillRect(0, 15, 100, 37)
    g.fillStyle = '#fff8e8'
    g.font = 'bold 16px Arial'
    g.textAlign = 'center'
    g.fillText(salad ? 'SALAD BAR' : 'DELI', 50, 39, 89)
    for (const [x, y, w, h, color] of [
      [50, 109, 32, 13, '#d6a553'],
      [50, 101, 34, 8, '#477354'],
      [31, 95, 11, 6, '#c36b39'],
      [66, 93, 13, 9, '#bf432d'],
      [50, 86, salad ? 12 : 32, 11, salad ? '#749033' : '#e6b44b'],
    ]) {
      g.fillStyle = color
      g.beginPath()
      g.ellipse(x, y, w, h, 0, 0, 2 * Math.PI)
      g.fill()
    }
    g.fillStyle = '#3b4c51'
    for (let i = 0; i < 4; i++) g.fillRect(18, 144 + i * 8, i === 3 ? 38 : 64, 3)
  }
  f.box(0, 0.005, 0, width + 0.012, 0.01, 0.084, 'metal #777970')
  for (const s of [-1, 1]) {
    const q = f.at(0, s * 0.019, s > 0 ? 0 : Math.PI)
    q.box(0, 0.113, 0, width, height, 0.004, paper, 0, -0.163)
    q.panel(0, 0.113, 0.003, width, height, 'dining-card-' + salad, paint, 0, -0.163)
  }
}

// The dining photos show small, square metal napkin dispensers, menu
// inserts and clear tumblers. The cards and food are our own illustrations.
function insert(g, w, h) {
  g.fillStyle = '#ede9db'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#26565b'
  g.fillRect(0, 0, w, h * 0.36)
  g.fillStyle = '#f8efe2'
  g.textAlign = 'center'
  g.font = 'bold ' + Math.floor(0.174 * h) + 'px Arial'
  g.fillText('DOLPHIN BAY', w * 0.5, h * 0.242, 0.91 * w)
  g.fillStyle = '#eeee99'
  g.fillRect(w * 0.122, h * 0.294, w * 0.756, h * 0.016)
  for (const [x, c] of [
    [0.22, '#58784e'],
    [0.499, '#cb724a'],
    [0.78, '#bc943a'],
  ]) {
    g.fillStyle = c
    g.beginPath()
    g.arc(x * w, h * 0.564, 0.105 * w, 0, 2 * Math.PI)
    g.fill()
    g.fillStyle = '#2e4649'
    g.fillRect((x - 0.106) * w, h * 0.749, 0.212 * w, 0.054 * h)
    g.fillRect((x - 0.08) * w, h * 0.849, 0.16 * w, 0.033 * h)
  }
}

function waterGlass(f, drink) {
  f.cyl(0, 0.071, 0, 0.081, 0.142, 'glass #dbebee')
  f.cyl(0, 0.007, 0, 0.077, 0.013, 'glaze #a5aaa5')
  const step = Math.PI / 8
  const rim = (a, radius) => [Math.sin(a) * radius, 0.142, Math.cos(a) * radius]
  for (let i = 0; i < 16; i++) {
    const a = i * step,
      b = (i + 1) * step
    f.poly([rim(a, 0.042), rim(b, 0.042), rim(b, 0.038), rim(a, 0.038)], 'glaze #c5c9be')
    if (i % 4 === 0)
      f.beam([0.037 * Math.sin(a), 0.012, 0.037 * Math.cos(a)], rim(a, 0.041), 0.0019, 'glaze #bfc4bc')
  }
  const level = drink ? 0.041 : 0.083
  f.cyl(0, 0.012 + level / 2, 0, 0.073, level, drink ? 'glaze #ba314f' : 'glass #626964')
  for (let j = 0; j < 3; j++)
    f.pebble(
      0.022 * Math.sin(j * 2),
      level + 0.013,
      0.019 * Math.cos(j * 2),
      0.027,
      0.024,
      0.031,
      drink ? 'glaze #d5777a' : 'glass #dbe5d6',
      j * 0.38,
    )
}

export function dispenser(f, k) {
  // A curved stainless lid over the darker casing, with a single folded
  // tissue drawn from the slot. The inserts sit behind the rolled edges.
  const lid = 'brushed #c2bdad'
  f.box(0, 0.071, 0, 0.187, 0.131, 0.118, 'brushed #575654')
  f.box(0, 0.007, 0, 0.194, 0.014, 0.127, 'metal #433f3c')
  f.box(0, 0.14, 0, 0.137, 0.013, 0.123, lid)
  f.box(0, 0.147, 0, 0.129, 0.004, 0.024, ink)
  for (const s of [-1, 1]) {
    f.box(s * 0.079, 0.137, 0, 0.038, 0.013, 0.123, lid, 0, 0, -s * 0.167)
    f.box(s * 0.091, 0.073, 0, 0.007, 0.119, 0.124, 'metal #908b7f')
    const q = f.at(0, s * 0.059, s === 1 ? 0 : Math.PI)
    if (k % 3 !== 0) q.panel(0, 0.075, 0.001, 0.159, 0.102, 'cafe-insert', insert)
  }
  if (k % 4 !== 1) {
    const a = [-0.057, 0.148, 0],
      b = [0.053, 0.148, 0]
    const c = [-0.065, 0.177, 0.005],
      d = [0.062, 0.169, -0.011]
    f.poly([a, b, d, c], paper)
    f.poly([c, d, [0.047, 0.152, 0.022], [-0.046, 0.158, 0.031]], '#eee9d9')
  }
  if (k === 3 || k === 17) {
    const berry = k === 17
    waterGlass(berry ? f.at(0.001, -0.275) : f.at(-0.194, 0.019), berry)
    return
  }
  for (const s of [-1, 1]) {
    const x = s * 0.031
    f.cyl(x, 0.039, 0.112, 0.05, 0.078, 'glass #e8e5da')
    f.cyl(x, 0.083, 0.112, 0.053, 0.017, steel)
    f.cyl(x, 0.093, 0.112, 0.039, 0.004, 'metal #888879')
    f.cyl(x, 0.034, 0.112, 0.042, 0.065, s === 1 ? ink : paper)
  }
}

export function lunchPlate(plate, n) {
  plate.cyl(0, 0.008, 0, 0.226, 0.015, '#e8e4d7')
  plate.cyl(0, 0.015, 0, 0.255, 0.01, paper)
  plate.cyl(0, 0.021, 0, 0.197, 0.002, '#d9d7cc')
  if (n % 3 === 2) {
    // A portion of roasted vegetables on the two plates near the windows.
    const colors = ['#b56420', '#d9902c', '#d4ab5c', '#87a657', '#6c8939']
    for (let j = 0; j < 22; j++) {
      const angle = j * 2.4
      const radius = 0.017 * Math.sqrt(j)
      const x = radius * Math.cos(angle),
        z = radius * Math.sin(angle)
      plate.pebble(x, 0.034, z, 0.039, 0.029, 0.032, colors[j % 5], angle, j * 0.131)
      if (j < 9) plate.pebble(x, 0.054, z, 0.04, 0.023, 0.029, colors[j % 3], -angle, 0.318)
    }
    return
  }
  const roll = plate.at(0.016, 0.026, (n - 0.5) * 0.124)
  roll.soft(0, 0.044, 0, 0.13, 0.043, 0.081, '#bb8042')
  roll.soft(0, 0.067, 0, 0.134, 0.012, 0.085, '#568038', 0.12)
  roll.soft(0, 0.076, 0, 0.124, 0.013, 0.077, '#ce532b')
  roll.soft(0, 0.096, 0, 0.136, 0.037, 0.082, '#e7b16b')
  for (const i of [-1, 0, 1]) roll.soft(i * 0.034, 0.115, 0, 0.006, 0.003, 0.043, '#9d642a', -0.315)
  for (let j = 0; j < 7; j++) {
    const bean = plate.at(0, 0, (j - 3) * 0.302)
    bean.pebble(0, 0.033, -0.077, 0.038, 0.026, 0.024, j % 2 === 0 ? '#8fa548' : '#df8a41', j * 0.383)
  }
}

export function placeSetting(q, n) {
  const teal = n % 3 === 0
  const tray = teal ? '#447982' : '#7a6354'
  q.soft(0, 0.009, 0, 0.426, 0.018, 0.302, tray)
  for (const s of [-1, 1]) {
    q.soft(0, 0.017, s * 0.147, 0.422, 0.015, 0.009, tray)
    q.soft(s * 0.207, 0.017, 0, 0.01, 0.015, 0.29, tray)
  }
  lunchPlate(q.at(0.023, 0.002, 0, 0.0175), n)
  q.box(0.174, 0.021, 0.007, 0.043, 0.005, 0.184, paper)
  q.rod([0.172, 0.0275, -0.074], [0.172, 0.0275, 0.054], 0.008, steel)
  for (const i of [-1, 0, 1]) q.box(0.172 + i * 0.006, 0.031, 0.065, 0.003, 0.004, 0.033, steel)
  const tumbler = q.at(-0.156, 0.079)
  tumbler.cyl(0, 0.08, 0, 0.083, 0.124, 'glass #e0f4f0')
  tumbler.cyl(0, 0.033, 0, 0.075, 0.023, '#d4d3ca')
  tumbler.cyl(0, 0.07, 0, 0.071, 0.077, teal ? '#b85350' : '#b9762e')
  tumbler.cylinder(0.01, 0.112, 0, 0.027, 0.018, 0.021, '#ecd6b3', 0, 0.437, half / 4)
}
