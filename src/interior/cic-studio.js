import { mounted } from './mounts.js'
import { stillLife } from './still-life.js'
import { frame, half } from './model.js'
import { ink, paper, maple, steel, book, cabinet } from './furniture.js'

const black = 'metal #383b3d',
  matte = 'rubber #222427'
function tripod(q, height, span) {
  q.cyl(0, height * 0.68, 0, 0.032, height * 0.646, black)
  q.cyl(0, height - 0.36, 0, 0.046, 0.072, ink)
  for (let i = 0; i < 3; i++) {
    const leg = q.at(0, 0, i * 2.094395)
    const rise = height * 0.667
    leg.rod([0, rise, 0], [0, 0.03, span], 0.026, black)
    leg.rod([0, rise * 0.369, span * 0.65], [0, 0.037, span], 0.019, steel)
    leg.rod([0, rise * 0.51, 0], [0, rise * 0.37, span * 0.65], 0.019, black)
    leg.soft(0, 0.029, span, 0.04, 0.058, 0.068, matte)
    leg.cyl(0, rise * 0.65, span * 0.36, 0.038, 0.047, ink)
  }
  q.block(0, 0, span * 1.43, span * 1.53, height)
  q.shade(0, 0, span * 1.34, span * 1.32, 0.408)
}
// Both diffusers are rectangular. Roll the front and rear hoops before
// tilting the whole unit so its stays meet the four corners cleanly.
function softbox(world, x, z, yaw, y, tilt, roll, w, h, depth) {
  const base = world.at(x, z, yaw)
  // Slim telescoping lighting stands spread only at floor level.
  base.cyl(0, 0.582, 0, 0.026, 1.164, black)
  base.cyl(0, (y + 1.027) / 2, 0, 0.018, y - 1.026, black)
  for (const h of [0.284, 0.479, 1.104, y - 0.137]) {
    base.cyl(0, h, 0, 0.037, 0.033, matte)
    base.rod([0, h, 0], [0.032, h + 0.023, 0.017], 0.01, black)
  }
  for (let i = 0; i < 3; i++) {
    const q = base.at(0, 0, (i * Math.PI * 2) / 3)
    q.rod([0, 0.477, 0], [0, 0.021, 0.296], 0.021, black)
    q.rod([0, 0.281, 0], [0, 0.155, 0.213], 0.012, black)
    q.soft(0, 0.016, 0.296, 0.037, 0.032, 0.052, matte)
  }
  base.block(0, 0, 0.434, 0.429, y)
  base.shade(0, 0, 0.501, 0.487, 0.348)
  const f = base.at(0, 0, 0, y)
  f.soft(0, 0.005, -0.008, 0.127, 0.141, 0.104, black, 0, tilt)
  f.cylinder(0, 0.015, -0.063, 0.101, 0.017, 0.101, matte, 0, half + tilt)
  f.cylinder(0, -0.063, 0.011, 0.043, 0.174, 0.043, black, 0, 0, half)
  f.cylinder(0.099, -0.063, 0.011, 0.047, 0.035, 0.047, matte, 0, 0, half)
  const vector = (x, h, d) => {
    const u = x * Math.cos(roll) - h * Math.sin(roll)
    const v = h * Math.cos(roll) + x * Math.sin(roll)
    return [u, v * Math.cos(tilt) - d * Math.sin(tilt), v * Math.sin(tilt) + d * Math.cos(tilt)]
  }
  const rectangle = (w, h, d) => [
    vector(w / 2, h / 2, d),
    vector(-w / 2, h / 2, d),
    vector(-w / 2, -h / 2, d),
    vector(w / 2, -h / 2, d),
  ]
  const front = rectangle(w, h, depth)
  const collar = rectangle(0.111, 0.112, 0.015)
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    f.poly([collar[i], collar[j], front[j], front[i]], 'fabric #1e2026')
    f.rod(collar[i], front[i], 0.008, black)
    f.rod(front[i], front[j], 0.014, matte)
  }
  f.poly(front, 'glow #fafcff')
  f.light(...vector(0, 0, depth + 0.08), 2.288, 1.293, '#e8efff', true)
  f.block(0, depth * 0.33, w * 0.61, depth * 0.621, h * 0.669, 0, -h * 0.419)
  f.block(0, depth * 0.81, w * 0.984, depth * 0.419, h * 1.02, 0, -h * 0.613)
}
function lens(q, l = 0.109) {
  q.cyl(0, l / 2, 0, 0.081, l, ink)
  for (const t of [0.161, 0.637, 0.933]) q.cyl(0, t * l, 0, 0.09, l * 0.127, matte)
  q.cyl(0, l * 0.824, 0, 0.083, 0.003, '#d8a464')
  q.cyl(0, l, 0, 0.066, 0.006, 'metal #194054')
  q.cyl(0, l + 0.004, 0, 0.054, 0.003, '#19232e')
}
// A wire shelf is visible behind the camera. Its equipment, cans and
// bags are generic examples. The grid and rear extent are inferred.
function rack(world) {
  const f = world.at(-4.317, -1.082)
  for (const x of [-0.475, 0.475])
    for (const z of [-0.228, 0.228]) {
      f.cyl(x, 1.045, z, 0.026, 2.09, black)
      f.cyl(x, 0.032, z, 0.04, 0.064, matte)
      for (const y of [0.101, 0.525, 1.116, 1.718]) f.cyl(x, y, z, 0.04, 0.066, matte)
    }
  for (const y of [0.101, 0.525, 1.116, 1.718]) {
    const s = f.at(0, 0, 0, y)
    for (const z of [-0.232, 0.232]) s.box(0, 0, z, 0.966, 0.051, 0.021, black)
    for (const x of [-0.478, 0.478]) s.box(x, 0, 0, 0.015, 0.043, 0.46, black)
    for (let i = -13; i <= 13; i++)
      s.rod([i * 0.035, 0.021, -0.238], [i * 0.035, 0.021, 0.238], 0.006, black)
  }
  caseBox(f.at(-0.131, -0.018, 0.023, 1.743), 1)
  f.soft(0.26, 1.778, 0.02, 0.211, 0.071, 0.278, ink)
  // Clamps, folded stands, a roll of paper, a small storage carton.
  const clamp = f.at(0.265, 0.025, -0.484, 1.814)
  clamp.soft(0, 0.03, 0, 0.155, 0.054, 0.064, black)
  clamp.rod([-0.04, 0.014, 0], [-0.088, 0.153, 0.011], 0.019, black)
  clamp.rod([0.023, 0.014, 0], [0.036, 0.151, 0.006], 0.015, black)
  clamp.soft(0.029, 0.149, 0.006, 0.062, 0.027, 0.026, matte)
  const mid = f.at(0, 0, 0, 1.141)
  for (let i = 0; i < 3; i++)
    book(
      mid.at(-0.274, 0.012, 0.36 - 0.121 * i, 0.003 + 0.035 * i),
      0.216,
      ['#344c66', '#7e7c6b', '#935a45'][i],
      0.031,
      0.242,
    )
  for (const [i, c] of ['#324282', '#efeee3', '#787c6d'].entries()) {
    const q = mid.at(-0.063 + 0.106 * i, 0.082 - 0.078 * (i % 2))
    q.bottle(0, 0.105, 0, 0.073, 0.21, 0.073, 'glaze ' + c)
    q.cyl(0, 0.212, 0, 0.04, 0.017, paper)
    q.sleeve(0, 0.081, 0, 0.074, 0.036, 0.074, '#d8d3c9')
  }
  mid.cylinder(0.304, 0.056, 0, 0.114, 0.273, 0.114, '#e8dfcd', 0, half)
  mid.cylinder(0.304, 0.056, 0.139, 0.066, 0.004, 0.066, '#78685a', 0, half)
  const lower = f.at(0, 0, 0, 0.551)
  caseBox(lower.at(0.184, -0.01), 0)
  lower.soft(-0.251, 0.081, 0.013, 0.31, 0.155, 0.212, ink)
  f.soft(-0.106, 0.309, 0.012, 0.437, 0.366, 0.287, 'fabric #c3a37d')
  f.soft(0.26, 0.26, 0.047, 0.205, 0.268, 0.25, 'fabric #494344')
  for (const s of [-1, 1]) f.soft(-0.107 + s * 0.15, 0.31, 0.014, 0.029, 0.369, 0.29, 'fabric #873f39')
  f.block(0, 0, 0.981, 0.48, 2.094)
  f.shade(0, 0, 1.12, 0.597, 0.434)
}

function reflector(world) {
  const q = world.at(-2.273, 0.746, -1.296)
  q.cylinder(0, 0.387, 0, 0.786, 0.018, 0.786, matte, 0, half + 0.193)
  q.cylinder(0, 0.389, 0.011, 0.754, 0.009, 0.754, 'metal #c59848', 0, half + 0.193)
  q.cylinder(0, 0.383, -0.012, 0.754, 0.009, 0.754, 'fabric #b5ada0', 0, half + 0.193)
  q.block(0, 0, 0.784, 0.176, 0.771)
  const stand = world.at(-2.385, 0.932)
  stand.cyl(0, 0.382, 0, 0.033, 0.759, black)
  stand.cyl(0, 0.843, 0, 0.019, 0.228, black)
  for (const h of [0.677, 0.749, 0.958]) stand.cyl(0, h, 0, 0.045, 0.038, matte)
  stand.rod([-0.06, 0.943, 0], [0.028, 0.966, 0.003], 0.013, black)
  for (let i = 0; i < 3; i++) {
    stand.at(0, 0, 0.367 + (2 * Math.PI * i) / 3).rod([0, 0.275, 0], [0, 0.011, 0.167], 0.013, black)
  }
  stand.block(0, 0, 0.257, 0.261, 0.988)
  const plate = mounted(world.at(-2.195, 0.346, -half), 0.008)
  plate.soft(0, 1.176, 0, 0.084, 0.131, 0.017, '#dfdacc')
  plate.soft(0, 1.176, 0.014, 0.036, 0.061, 0.013, paper)
}

function lcd(g, w, h) {
  // An illustrative live-view study, composed without photographic assets.
  g.scale(w / 360, h / 212)
  g.fillStyle = '#252930'
  g.fillRect(0, 0, 360, 212)
  g.fillStyle = '#4a4c52'
  g.fillRect(42, 15, 276, 181)
  g.fillStyle = '#363538'
  g.fillRect(42, 151, 276, 45)
  g.fillStyle = '#d5bd9f'
  g.fillRect(128, 95, 18, 70)
  for (let j = 0; j < 3; j++) {
    g.fillStyle = ['#af3325', '#92211a', '#d44223'][j]
    g.beginPath()
    g.arc(112 + j * 23, 67 + 12 * Math.cos(3.1 * j), 19, 0, 2 * Math.PI)
    g.fill()
  }
  g.fillStyle = '#981d17'
  g.fillRect(197, 118, 43, 47)
  g.fillRect(177, 164, 84, 9)
  g.font = '11px Arial, sans-serif'
  g.fillStyle = '#f6f2e8'
  g.fillText('M', 9, 19)
  g.fillText('1/100        F6.3         ISO 3200', 62, 207)
  g.lineWidth = 1
  g.strokeStyle = '#66dfb1'
  g.strokeRect(199, 130, 31, 24)
  g.strokeStyle = '#efede9'
  g.strokeRect(330, 17, 16, 9)
}
lcd.pixels = 288

function shootingCamera(world) {
  const base = world.at(-2.9124, 0.7947, -0.18)
  // Both positions face the same fixed camera. Keep them outside
  // the spread of the stand and the door's swept arc.
  const eyeDistance = 0.565
  base.at(0, -eyeDistance).seat(0, 'operator').tripod = eyeDistance
  world.at(-3.574, 1.14, 0.509).seat(0, 'observer')
  tripod(base, 1.205, 0.374)
  base.soft(0, 1.225, 0, 0.119, 0.076, 0.119, ink)
  base.rod([0.037, 1.221, 0.013], [0.16, 1.041, -0.264], 0.021, black)
  base.rod([0.157, 1.045, -0.26], [0.208, 0.97, -0.372], 0.033, matte)
  base.soft(0, 1.276, 0, 0.097, 0.027, 0.093, black, 0, 0.208)
  const f = base.at(0, 0, 0, 1.348)
  const tilt = 0.208
  const p = (x, h, z) => [
    x,
    h * Math.cos(tilt) - z * Math.sin(tilt),
    h * Math.sin(tilt) + z * Math.cos(tilt),
  ]
  f.soft(0, 0, 0, 0.164, 0.125, 0.09, matte, 0, tilt)
  f.soft(...p(-0.071, 0, 0.022), 0.048, 0.132, 0.128, ink, 0, tilt)
  f.soft(...p(0, 0.059, -0.009), 0.062, 0.051, 0.082, black, 0, tilt)
  f.soft(...p(0, 0.061, -0.054), 0.048, 0.034, 0.021, matte, 0, tilt)
  f.box(...p(0.006, -0.008, -0.047), 0.121, 0.078, 0.008, black, 0, tilt)
  f.panel(...p(0.006, -0.008, -0.052), 0.111, 0.066, 'studio-camera-lcd', lcd, Math.PI, -tilt, true)
  for (let i = 0; i < 3; i++)
    f.cylinder(...p(-0.068, -0.038 + i * 0.024, -0.049), 0.012, 0.006, 0.012, black, 0, half + tilt)
  for (const s of [-1, 1]) {
    f.cylinder(...p(s * 0.055, 0.066, 0.006), 0.032, 0.019, 0.032, black, 0, tilt)
    f.cylinder(...p(s * 0.055, 0.078, 0.006), 0.019, 0.006, 0.019, steel, 0, tilt)
    f.soft(...p(s * 0.081, 0.038, -0.008), 0.012, 0.019, 0.023, steel, 0, tilt)
    const strap = [
      [s * 0.081, 0.029, -0.006],
      [s * 0.095, -0.083, -0.019],
      [s * 0.114, -0.27, -0.069],
      [s * 0.125, -0.438, -0.129],
      [s * 0.079, -0.623, -0.156],
      [0, -0.665, -0.174],
    ]
    for (let i = 1; i < strap.length; i++) {
      f.beam(strap[i - 1], strap[i], 0.022, 'fabric #242427', 0.005)
      const edge = ([x, y, z]) => [x + s * 0.011, y, z + 0.003]
      f.rod(edge(strap[i - 1]), edge(strap[i]), 0.002, '#943e33')
    }
  }
  for (const [z, d, width, c] of [
    [0.047, 0.095, 0.017, steel],
    [0.095, 0.097, 0.095, ink],
    [0.087, 0.102, 0.028, matte],
    [0.138, 0.109, 0.021, matte],
    [0.145, 0.111, 0.004, '#c98847'],
    [0.163, 0.122, 0.041, ink],
    [0.183, 0.116, 0.006, matte],
    [0.186, 0.098, 0.005, 'metal #775744'],
    [0.189, 0.088, 0.003, 'glaze #192a38'],
    [0.191, 0.051, 0.0017, '#121820'],
  ])
    f.cylinder(...p(0, 0, z), d, width, d, c, 0, half + tilt)
  f.cylinder(...p(0, 0, 0.193), 0.04, 0.002, 0.04, 'glaze #0f1316', 0, half + tilt)
  // Grooves on the focus ring, an alignment mark and a knurled dial.
  const radial = (r, a, z) => p(r * Math.sin(a), r * Math.cos(a), z)
  for (let i = 0; i < 54; i++) {
    const a = (Math.PI * 2 * i) / 54
    f.rod(radial(0.06096, a, 0.147), radial(0.06096, a, 0.18), 0.00271, i % 2 ? matte : '#41403e')
    if (i % 3 === 0) {
      const x = -0.054 + 0.0147 * Math.cos(a),
        z = 0.006 + 0.0147 * Math.sin(a)
      f.rod(p(x, 0.057, z), p(x, 0.073, z), 0.00227, ink)
    }
    if (i % 9 === 0) f.rod(radial(0.0445, a, 0.189), radial(0.0477, a, 0.189), 0.0011, '#beb597')
  }
  f.ball(...p(0.044, 0.038, 0.14), 0.005, 0.005, 0.005, '#ce6533')
  f.soft(...p(0.051, 0.047, 0.047), 0.034, 0.011, 0.002, ink, 0, tilt)
  for (const s of [-1, 1]) f.rod(p(s * 0.029, 0.059, 0.039), p(s * 0.02, 0.078, 0.031), 0.005, '#5f6365')
  f.block(0, 0.041, 0.217, 0.302, 0.102, 0, -0.092)
}

function studioCeiling(world, H) {
  // Ceiling lamps are off for the light study. The light comes from
  // the two large diffusers, the low LED and the open classroom door.
  const q = world.at(-3.635, -0.603, 0, H)
  q.box(0, -0.012, 0, 0.602, 0.024, 0.603, '#998f83')
  for (let i = 0; i < 6; i++) {
    const w = 0.513 - 0.071 * i
    q.box(0, -0.029 - 0.009 * i, 0, w, 0.014, w, i % 2 ? '#b2aba1' : '#706d6b')
  }
  for (const i of [-2, 4]) {
    const a = q.at(0.30475, i * 0.6095)
    a.box(0, -0.012, 0, 1.216, 0.024, 0.609, '#8b8580')
    a.box(0, -0.024, 0, 1.161, 0.013, 0.563, '#d6d1cc')
    for (const j of [-1, 1]) a.box(0, -0.034, j * 0.172, 1.167, 0.009, 0.012, '#b5b3af')
  }
  world.light(-2.138, 1.538, -0.402, 2.386, 1.742, '#ffd4a5')
  world.light(-2.395, 1.763, 2.273, 2.057, 1.217, '#fffaf1')
}

export function studio(f, _w, _d, H) {
  const world = frame(f.model, 0, 0, 0, 0, f.room)
  // ASMSA DSC1-0870, October 2022. One lens, two bright rectangular
  // softboxes and a dark sweep provide a lesson in still-life lighting.
  softbox(world, -2.371, 1.747, -1.4663, 1.858, 0.21586, 0.06577, 0.503, 0.752, 0.40076)
  softbox(world, -4.3477, 1.0031, 0.33735, 1.9156, 0.02, -0.11942, 0.84488, 0.59826, 0.64688)
  shootingCamera(world)
  rack(world)
  reflector(world)
  stillLife(world)
  studioCeiling(world, H)
  f.target(-0.035, 1.36, Math.PI + 0.113, 0.218)
}
function caseBox(q, i) {
  q.soft(0, 0.106, 0, 0.478, 0.203, 0.353, ink)
  q.box(0, 0.161, 0, 0.499, 0.032, 0.369, black)
  for (const x of [-0.162, 0.162]) q.box(x, 0.143, 0.187, 0.047, 0.08, 0.019, steel)
  q.soft(0, 0.114, 0.194, 0.124, 0.039, 0.035, matte)
  q.box(-0.092, 0.064, 0.179, 0.122, 0.033, 0.003, i % 2 === 0 ? '#bea16b' : paper)
}
export function photoStore(f, w, d) {
  const cab = f.at(0, -d / 2 + 0.331)
  cabinet(cab, w - 0.257, 0.411, 0.857, maple)
  for (let i = 0; i < 4; i++) {
    const shelf = cab.at(0, 0, 0, 0.861 + i * 0.379)
    if (i) shelf.box(0, -0.018, 0, w - 0.258, 0.035, 0.423, maple)
    if (i === 1) for (let j = -1; j <= 1; j++) lens(shelf.at(j * 0.186, 0), 0.137)
    else caseBox(shelf, i)
  }
  for (const s of [-1, 1]) cab.box(s * (w * 0.5 - 0.143), 1.467, -0.051, 0.039, 1.254, 0.299, black)
  // Folded light stands on hooks.
  const rail = mounted(f.at(-w / 2 + 0.201, 0.019, half), 0.033)
  rail.box(0, 1.072, 0, 1.363, 0.133, 0.066, steel)
  for (const x of [-0.442, -0.157, 0.138, 0.433]) {
    const pole = rail.at(x, 0)
    pole.box(0, 1.067, 0.065, 0.025, 0.024, 0.127, steel)
    pole.box(0, 1.09, 0.122, 0.025, 0.062, 0.022, steel)
    for (const u of [-1, 0, 1]) pole.cyl(u * 0.033, 0.974, 0.075, 0.026, 1.239, black)
    for (const y of [0.411, 1.391]) pole.box(0, y, 0.079, 0.122, 0.054, 0.072, ink)
    pole.cyl(0, 1.668, 0.074, 0.039, 0.133, steel)
  }
  f.target(0, d / 2 - 0.559, Math.PI, 0.147)
}
