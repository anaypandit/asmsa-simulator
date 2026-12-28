import { mounted } from './mounts.js'
import { musicEnd, windRehearsal } from './cic-winds.js'
import { scienceFair } from './cic-showcase.js'
import { half, seed } from './model.js'
import { ink, maple, oak, paper, planter, ring, steel, table } from './furniture.js'

// A low platform changes the walking surface, including under the feet
// of the avatars. Keep its local frame for the furnishings on the deck.
function deck(f, w, d, h, mat, edge) {
  f.box(0, h * 0.5, 0, w, h, d, mat)
  f.box(0, h - 0.021, d * 0.5, w, 0.039, 0.018, edge)
  const { x, z, a } = f
  f.model.rises.push({ x, z, a, w, d, height: h + f.y })
  f.shade(0, 0, w, d, 0.37)
  return f.at(0, 0, 0, h)
}

// The wide projected welcome slide in the architect's rendering uses
// the whole front elevation. This illustration is drawn from the same
// column rhythm and materials as the simulator's CIC facade.
function welcome(g, w, h) {
  g.scale(w / 900, h / 506)
  const rect = (x, y, W, H, c) => {
    g.fillStyle = c
    g.fillRect(x, y, W, H)
  }
  const poly = (c, ...pts) => {
    g.fillStyle = c
    g.beginPath()
    pts.forEach(([x, y]) => g.lineTo(x, y))
    g.closePath()
    g.fill()
  }
  rect(0, 0, 900, 506, '#ecece0')
  const rand = seed('ridge')
  for (let k = 0; k < 3; k++) {
    const points = []
    for (let x = 0; x <= 900; x += 3)
      points.push([x, 305 + 35 * k + 16 * Math.sin(x * 0.011 + k) + 19 * Math.cos(0.02 * x) + rand() * 9])
    poly(['#c1cbbb', '#a9baad', '#749487'][k], ...points, [900, 506], [0, 506])
  }
  rect(0, 464, 900, 42, '#687b72')
  poly('#7b5241', [36, 250], [307, 192], [579, 290], [579, 447], [36, 422])
  poly('#bc8565', [36, 250], [307, 192], [307, 456], [36, 431])
  poly('#6d8978', [309, 162], [593, 273], [593, 367], [309, 310])
  for (let k = 0; k < 6; k++) {
    const x = 319 + k * 46,
      y = 202 + k * 15
    poly('#334745', [x, y], [x + 32, y + 12], [x + 32, y + 69], [x, y + 57])
  }
  poly('#37424c', [19, 146], [277, 69], [351, 108], [351, 349], [19, 307])
  poly('#526369', [19, 146], [277, 69], [277, 337], [19, 307])
  for (let k = 0; k < 8; k++) {
    const x = 40 + k * 27,
      y = 171 - k * 7,
      end = 278 + k * 1.62
    poly('#bdcfd1', [x, y], [x + 25, y - 6], [x + 25, end + 1.5], [x, end])
    rect(x, y + 26 - k * 2, 25, 1.8, '#476063')
    rect(x, end - 28, 25, 1.8, '#476063')
  }
  poly('#455759', [46, 329], [238, 342], [238, 444], [46, 431])
  for (let k = 0; k < 6; k++) rect(57 + k * 27, 343 + k * 1.4, 22, 85, '#afc6bd')
  for (let k = 0; k < 4; k++) rect(72 - k * 6, 430 + k * 10, 189 + 12 * k, 8, '#d8d2bf')
  rect(0, 483, 900, 23, '#1b4556')
  g.textAlign = 'right'
  g.fillStyle = '#193b55'
  g.font = '700 67px Georgia'
  g.fillText('ASMSA', 836, 118)
  rect(699, 143, 136, 4, '#bc8e3b')
  g.font = '500 32px Arial'
  g.fillText('Oaklawn Foundation', 836, 204)
  g.fillText('Community Center', 836, 243)
}
function projection(g, w) {
  g = mounted(g, 0.0455)
  const h = (w * 9) / 16
  g.box(0, 0, 0.014, w + 0.105, h + 0.108, 0.09, ink)
  g.box(0, 0.5 * h + 0.096, 0.034, w + 0.304, 0.134, 0.159, 'metal #80817a')
  g.panel(0, 0, 0.061, w, h, 'oaklawn-welcome', welcome, 0, 0, true)
  for (const s of [-1, 1]) {
    const x = (w * 0.5 + 0.594) * s
    g.box(x, 0.3, 0.144, 0.353, 0.762, 0.378, '#28282b')
    g.box(x, 0.3, 0.346, 0.348, 0.754, 0.022, 'fabric #161619')
    g.box(x, -0.005, 0.359, 0.056, 0.037, 0.004, 'metal #bab6ae')
  }
}
function forumCeiling(f, w, d, H) {
  // Dark recessed channels between the tile rafts. Six wide luminous
  // hoops, seen in the concept and echoed by the fair photographs.
  const wide = (w - 0.76) / 2,
    deep = d - 0.224
  for (const side of [-1, 1]) {
    const q = f.at(side * wide * 0.5 + (side < 0 ? 1.234 : 0), 0)
    const width = wide - (side < 0 ? 2.835 : 0.34),
      depth = deep - 0.35
    q.box(0, H - 0.114, 0, width, 0.219, depth, '#514e4a')
    q.box(0, H - 0.224, 0, width - 0.044, 0.041, depth - 0.044, 'tile #e3ded2')
    for (let i = -2; i <= 2; i++)
      for (let j = -1; j <= 1; j++) {
        const x = i * width * 0.195,
          z = j * depth * 0.34
        q.cyl(x, H - 0.247, z, 0.235, 0.038, 'metal #878681')
        q.cyl(x, H - 0.269, z, 0.177, 0.011, 'glow #fff3d6')
        if (f.room.id === 'oaklawn-music') q.light(x, H - 0.3, z, 5.317, 1.07, '#fbfcff')
        else if (i % 2 === 0) q.light(x, H - 0.292, z, 3.11, 0.45)
      }
    for (const s of [-1, 1]) {
      const vent = q.at(s * width * 0.304, -depth * 0.36)
      vent.box(0, H - 0.248, 0, 0.622, 0.018, 0.612, '#6f716e')
      for (let k = 0; k < 5; k++)
        vent.box(0, H - 0.265 - k * 0.013, 0, 0.562 - k * 0.1, 0.017, 0.552 - k * 0.1, 'metal #a19e93')
    }
    const music = f.room.id === 'oaklawn-music'
    const offset = f.room.id === 'oaklawn-plaza' ? 1.009 : music ? 12.74 - f.z : 0
    ring(
      f.at((side < 0 ? 3.192 : 10.493) - f.x, offset),
      music ? 1.424 : 2.37,
      H - 0.24,
      music ? 1.45 : 1.46,
    )
  }
  for (const side of [-1, 1]) {
    const h = side > 0 ? 0.151 : 0.315
    const outside =
      (side < 0 && f.room.id === 'oaklawn-plaza') || (side > 0 && f.room.id === 'oaklawn-music')
    if (outside) f.box(0.646, H - 0.16, side * (d * 0.5 - 0.25), w - 1.72, 0.315, 0.31, 'plaster #cecabe')
    f.box(
      side * (w * 0.5 - 0.25) + (side < 0 ? 1.145 : 0),
      H - h * 0.5,
      0,
      0.31,
      h,
      d - 0.224,
      'plaster #cecabe',
    )
    if (f.room.id !== 'oaklawn') continue
    // Folded leaves at each return and a pair of overhead tracks mark
    // the two divisions. When closed, each half of the jamb is
    // rendered with the room that can see it.
    const rail = f.at(0, (side * d) / 2)
    for (const t of [-1, 1]) {
      rail.box(0, H - 0.117, t * 0.083, w - 0.278, 0.201, 0.065, 'metal #6d6b64')
      rail.box(0, H - 0.22, t * 0.083, w - 0.265, 0.011, 0.043, 'metal #373a35')
      const pocket = rail.at(t * (w / 2 - 0.517), 0, -t * half)
      if (side > 0 && f.model.setup === 'ensemble') {
        pocket.box(t * 0.418, (H - 0.25) / 2, 0.023, 0.692, H - 0.25, 0.865, 'metal #4b4b50')
        pocket.block(0, 0.023, 1.528, 0.865, H - 0.249)
        continue
      }
      pocket.box(0, (H - 0.287) / 2, 0, 1.476, H - 0.287, 0.781, 'metal #726f68')
      for (let i = 0; i < 8; i++) {
        const y = (H - 0.419) / 2 + 0.053
        pocket.box(0, y, (i - 3.5) * 0.093, 1.528, H - 0.419, 0.083, 'fabric #b0a797')
      }
      pocket.box(0, (H - 0.317) / 2 + 0.032, 0.406, 1.502, H - 0.317, 0.082, 'fabric #948d83')
      pocket.block(0, 0.023, 1.528, 0.865, H - 0.249)
    }
  }
}
function banquetSeat(f) {
  f.seat(0.482, 'banquet')
  // Simple sled frames keep the many identical padded seats inexpensive.
  const legs = 'metal #756e61',
    cloth = 'fabric #8b8579'
  for (const s of [-1, 1]) {
    const x = s * 0.21
    f.beam([x, 0.032, -0.209], [x, 0.445, -0.169], 0.023, legs)
    f.beam([x, 0.032, 0.217], [x, 0.445, 0.165], 0.023, legs)
    f.box(x, 0.02, 0.004, 0.028, 0.04, 0.453, legs)
    f.beam([x, 0.397, -0.18], [x, 0.638, -0.216], 0.021, legs)
  }
  f.box(0, 0.444, 0, 0.463, 0.076, 0.448, cloth)
  f.soft(0, 0.754, -0.228, 0.456, 0.414, 0.067, cloth, 0, -0.128)
  f.block(0, -0.019, 0.473, 0.485, 0.97)
}
function eventTable(f, random, k) {
  const radius = 0.893
  table(f, 2 * radius, 2 * radius, 0.752, k % 3 ? 'oak #b78f66' : 'oak #be976a', true, false)
  // Thin chords follow the edge of a round top. A square obstacle
  // at full diameter extends into four of the chairs.
  const bands = 9,
    step = (2 * radius) / bands
  for (let j = 0; j < bands; j++) {
    const z = (j - 4) * step,
      width = 2 * Math.sqrt(radius ** 2 - (Math.abs(z) + step * 0.44) ** 2)
    f.block(0, z, width, step, 0.752)
  }
  f.cyl(0, 0.422, 0, 0.182, 0.549, 'metal #534e49')
  for (let i = 0; i < 6; i++) {
    const g = f.at(0, 0, (i * Math.PI) / 3).at(0, -1.148 - random() * 0.087, (random() - 0.5) * 0.145)
    banquetSeat(g)
  }
  if (k % 4 === 0) {
    const a = f.at(0.18, 0.467, 0.28, 0.752)
    a.box(0, 0.007, 0, 0.243, 0.014, 0.312, '#1f475c')
    a.box(0.019, 0.015, 0.019, 0.197, 0.002, 0.253, paper)
    a.rod([-0.076, 0.025, -0.058], [-0.054, 0.025, 0.129], 0.009, '#e1aa3b')
  }
}
function forumStage(f, w, d, H) {
  // Two open risers continue round the short ends of the platform.
  const stage = f.at(w * 0.5 - 0.131, 0, -half)
  const length = 8.14
  deck(stage.at(0, 1.61), length + 0.644, 3.22, 0.156, 'oak #866145', 'metal #968573')
  const top = deck(stage.at(0, 1.45, 0, 0.156), length, 2.9, 0.156, 'oak #b38860', 'metal #ac9470')
  for (let i = 0; i < 4; i++) banquetSeat(top.at(-0.37 + i * 0.957, -0.014))
  const q = top.at(-length * 0.303, 0.498)
  q.box(0, 0.042, 0, 0.767, 0.084, 0.597, 'oak #805834')
  q.box(0, 0.568, 0, 0.654, 1.039, 0.455, 'oak #966237')
  q.box(0, 0.584, 0.228, 0.545, 0.875, 0.021, 'oak #b97f4b')
  q.box(0, 1.119, 0, 0.778, 0.084, 0.605, oak, 0, -0.156)
  q.box(0, 1.161, 0, 0.682, 0.019, 0.526, '#282c2d', 0, -0.156)
  q.rod([0.275, 1.192, 0.215], [0.275, 1.444, 0.144], 0.017, ink)
  q.rod([0.275, 1.444, 0.144], [0.165, 1.475, -0.089], 0.015, ink)
  q.rod([0.165, 1.475, -0.089], [0.134, 1.479, -0.162], 0.042, ink)
  q.block(0, 0, 0.779, 0.598, 1.49)
  for (const s of [-1, 1]) {
    // Both projections fit between the pair of gallery doors.
    projection(stage.at(s * 3.049, 0, 0, H * 0.576), 4.513)
    planter(stage.at(s * (length * 0.5 + 1.332), 1.245), 1.61, 35 + s)
  }
}
function wallPanels(f, w, d, H) {
  const north = f.room.id === 'oaklawn-plaza'
  const wall = f.at(w * 0.5 - 0.13, (north ? -1 : 1) * (d * 0.5 - 1.208), -half)
  for (let i = 0; i < 5; i++) {
    const a = mounted(wall.at((north ? 1 : -1) * i * 0.902, 0), 0.0065)
    a.box(0, H * 0.46, 0.027, 0.794, H * 0.596, 0.067, 'fabric #b5ab9d')
    a.block(0, 0.034, 0.794, 0.069, H * 0.755, 0, H * 0.16)
  }
}
export function oaklawn(f, w, d, H) {
  forumCeiling(f, w, d, H)
  const center = f.room.id === 'oaklawn'
  if (center) forumStage(f, w, d, H)
  else if (f.room.id === 'oaklawn-music') {
    musicEnd(f, w, d, H)
    if (f.model.setup === 'ensemble')
      return windRehearsal(f, { deck, tallSeat, stand, rehearsalChair, percussion, bassDrum })
  } else wallPanels(f, w, d, H)
  if (f.room.id === 'oaklawn-plaza') {
    scienceFair(f, w)
    return
  }
  const random = seed(f.room.id)
  // Leave the corners of each operable partition clear and keep
  // through aisles on both sides of the banquet seating.
  const cols = center ? [-6.164, -2.062, 2.04] : [-5.743, -1.711, 2.321, 6.353]
  const rows = center ? [-3.811, 0, 3.811] : [-2.186, 2.067]
  for (const [i, x] of cols.entries()) {
    for (const [j, z] of rows.entries())
      eventTable(f.at(x, z, 0.19 + random() * 0.34), random, i * rows.length + j)
  }
  if (center) f.target(-4.187, d / 2 - 1.115, Math.PI - 0.827, 0.046)
  else f.target(-3.618, d / 2 - 1.425, Math.PI - 0.513, 0.078)
}

function standPage(g, w, h) {
  g.fillStyle = '#fffffc'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#646569'
  g.textAlign = 'center'
  g.font = '500 ' + Math.round(h * 0.037) + 'px Georgia'
  g.fillText('Ensemble', w * 0.5, h * 0.092)
  g.fillStyle = '#b4b7b8'
  // Blank manuscript paper. The two leaves on each rack share the print.
  for (let j = 0; j < 9; j++)
    for (let i = 0; i < 5; i++) g.fillRect(w * 0.066, h * (0.16 + j * 0.088 + i * 0.009), w * 0.87, 0.82)
}
export function stand(f, h, open, pitch = -0.336) {
  const folder = open === 'folder'
  const width = folder ? 0.602 : 0.515
  const chassis = 'metal #57585b'
  f.cyl(0, h * 0.504, 0, 0.021, h * 0.952, 'metal #757475')
  f.cyl(0, 0.312, 0, 0.032, 0.484, '#303035')
  f.cyl(0, 0.561, 0, 0.049, 0.024, ink)
  f.cyl(0, 0.074, 0, 0.074, 0.062, chassis)
  for (let i = 0; i < 3; i++) {
    const a = f.at(0, 0, (2 * Math.PI * i) / 3)
    a.beam([0, 0.078, 0], [0, 0.026, 0.225], 0.041, chassis, 0.026)
    a.box(0, 0.015, 0.223, 0.043, 0.028, 0.049, 'rubber #292a2e')
  }
  f.cylinder(0, h - 0.016, 0, 0.046, 0.094, 0.046, chassis, 0, 0, half)
  f.box(0, h + 0.013, 0.018, 0.052, 0.093, 0.034, chassis, 0, pitch)
  f.soft(0, h + 0.081, 0.025, width, 0.333, 0.012, '#29292d', 0, pitch)
  // Transform in the plane of the tray so the ledge, folded lip and
  // printed pages remain on their own side at every tilt.
  const c = Math.cos(pitch),
    s = Math.sin(pitch)
  const at = (y, z) => [h + 0.081 + y * c - z * s, 0.025 + y * s + z * c]
  f.box(0, ...at(-0.159, 0.033), width, 0.012, 0.077, 'metal #3f3f46', 0, pitch)
  f.box(0, ...at(0.122, -0.011), 0.494, 0.017, 0.013, '#34343a', 0, pitch)
  if (folder) {
    // Dark rehearsal binder with a sleeve on the left and empty ruled
    // staves on the right. Both leaves rest on the tilted tray.
    for (const s of [-1, 1]) f.box(0.144 * s, ...at(0.002, 0.012), 0.285, 0.309, 0.012, '#32383d', 0, pitch)
    f.box(0, ...at(0.002, 0.021), 0.018, 0.306, 0.015, ink, 0, pitch)
    f.box(-0.145, ...at(0.042, 0.021), 0.224, 0.164, 0.004, paper, 0, pitch)
    f.panel(-0.145, ...at(0.043, 0.024), 0.218, 0.162, 'morris-slip', standPage, 0, pitch)
    f.box(-0.145, ...at(-0.071, 0.025), 0.279, 0.149, 0.006, '#394340', 0, pitch)
    for (const i of [0, 1, 2])
      f.box(-0.213, ...at(-0.105 + 0.009 * i, 0.029), 0.062 - 0.012 * i, 0.004, 0.0015, '#d3bd7e', 0, pitch)
    for (const [w, v] of [
      [0.245, 0.024],
      [0.231, 0.032],
    ])
      f.box(0.144, ...at(-0.004, v), w, 0.292, 0.007, '#ebebde', 0, pitch)
    f.panel(0.144, ...at(-0.005, 0.037), 0.222, 0.283, 'morris-leaf', standPage, 0, pitch)
  } else if (open)
    for (const i of [-1, 1]) {
      f.box(0.109 * i, ...at(-0.002, 0.011), 0.216, 0.291, 0.007, '#eeeee8', 0, pitch)
      f.panel(0.109 * i, ...at(-0.002, 0.016), 0.215, 0.29, 'morris-fold', standPage, 0, pitch)
    }
  f.block(0, 0.034, width - 0.002, 0.349, h + 0.247)
  f.shade(0, 0, 0.353, 0.335, 0.21)
}

// The wind ensemble photo shows a moulded shell with a handhold,
// chrome runners and a gap just above the seat.
export function rehearsalChair(f) {
  const shell = f.room.id === 'strings' ? '#818692' : f.room.id === 'oaklawn-music' ? '#777679' : '#55565a',
    frame = 'metal #b3b4b3'
  f.seat(0.465, 'dark')
  f.soft(0, 0.444, 0, 0.448, 0.041, 0.427, shell, 0, -0.043)
  f.soft(0, 0.678, -0.224, 0.433, 0.243, 0.034, shell, 0, -0.174)
  f.soft(0, 0.859, -0.256, 0.449, 0.046, 0.034, shell, 0, -0.174)
  for (const s of [-1, 1]) {
    f.box(s * 0.147, 0.816, -0.249, 0.15, 0.046, 0.032, shell, 0, -0.174)
    f.soft(s * 0.204, 0.712, -0.204, 0.045, 0.313, 0.066, shell, -s * 0.217, -0.177)
    const low = [s * 0.237, 0.023, -0.257],
      front = [s * 0.237, 0.023, 0.214]
    f.rod(low, front, 0.018, frame)
    f.rod(low, [s * 0.214, 0.439, -0.172], 0.019, frame)
    f.rod(front, [s * 0.214, 0.429, 0.16], 0.019, frame)
    f.rod([s * 0.212, 0.413, 0.167], [s * 0.211, 0.426, -0.199], 0.019, frame)
    f.rod([s * 0.213, 0.419, -0.188], [s * 0.194, 0.694, -0.246], 0.021, frame)
    for (const v of [-0.216, 0.188]) f.box(s * 0.237, 0.015, v, 0.029, 0.027, 0.046, ink)
  }
  f.block(0, -0.024, 0.481, 0.473, 0.883)
  f.shade(0, -0.013, 0.493, 0.472, 0.26)
}
export function uprightPiano(q, piano = 'metal #2b2928') {
  q.box(0, 0.622, -0.132, 1.495, 1.198, 0.323, piano)
  q.box(0, 1.249, -0.119, 1.526, 0.059, 0.376, '#1f2020')
  q.box(0, 0.692, 0.131, 1.471, 0.099, 0.339, piano)
  q.box(0, 0.882, 0.053, 1.391, 0.18, 0.037, '#15171b', 0, -0.237)
  q.box(0, 0.8, 0.095, 1.209, 0.03, 0.043, 'oak #51412d')
  q.box(0, 1.131, 0.032, 0.173, 0.036, 0.008, 'metal #dec586')
  q.box(0, 0.088, 0.014, 1.462, 0.079, 0.138, piano)
  for (const i of [-1, 1]) {
    q.box(0.704 * i, 0.36, 0.244, 0.084, 0.642, 0.103, piano)
    q.box(0.7 * i, 0.719, 0.153, 0.086, 0.172, 0.33, piano)
    q.box(0.693 * i, 0.08, 0.131, 0.134, 0.1, 0.409, piano)
    q.cyl(0.7 * i, 0.035, 0.22, 0.063, 0.064, 'metal #a6925c')
  }
  for (const i of [-1, 0, 1])
    q.box(i * 0.081, 0.075, 0.148, 0.042, 0.021, 0.136, 'metal #d6a85a', 0, -0.064)
  const step = 1.258 / 52
  for (let i = 0; i < 52; i++) {
    const x = (i - 25.5) * step
    q.box(x, 0.755, 0.192, step - 0.0015, 0.031, 0.206, '#f2f0e3')
    if (![1, 4].includes(i % 7) && i < 51) q.box(x + step / 2, 0.784, 0.154, 0.014, 0.035, 0.122, ink)
  }
  q.block(0, 0, 1.508, 0.642, 1.287)
  q.soft(0.093, 0.486, 0.732, 0.792, 0.073, 0.376, 'leather #363636')
  for (const s of [-1, 1])
    for (const k of [-1, 1]) {
      q.box(0.093 + s * 0.337, 0.227, 0.732 + 0.132 * k, 0.048, 0.455, 0.047, ink)
    }
  q.block(0.093, 0.732, 0.799, 0.383, 0.525)
}
function strings(q, scale) {
  // Turned waist, arched top and an ebony fingerboard. Profiles are
  // mirrored about the bridge so mixed-size instruments share a pattern.
  const heights = [
    [0, 0.04],
    [0.014, 0.132],
    [0.038, 0.166],
    [0.103, 0.202],
    [0.17, 0.209],
    [0.224, 0.191],
    [0.265, 0.159],
    [0.278, 0.166],
    [0.289, 0.124],
    [0.345, 0.103],
    [0.383, 0.124],
    [0.406, 0.147],
    [0.431, 0.14],
    [0.495, 0.172],
    [0.551, 0.166],
    [0.599, 0.141],
    [0.639, 0.088],
    [0.651, 0.048],
    [0.68, 0.036],
  ]
  const y = 0.162,
    t = 0.062 * scale
  const shell = heights
    .map(([h, x]) => [x, h])
    .concat(
      heights
        .slice()
        .reverse()
        .map(([h, x]) => [-x, h]),
    )
  const outline = (i, d) => [shell[i][0] * scale, shell[i][1] * scale + y, d * t]
  for (const k of [-1, 1])
    q.poly(
      shell.map((_, i) => outline(i, k)),
      'oak #b05c25',
    )
  for (let i = 0; i < shell.length; i++) {
    const j = (i + 1) % shell.length
    q.poly([outline(i, -1), outline(i, 1), outline(j, 1), outline(j, -1)], 'oak #854022')
    q.beam(outline(i, 1), outline(j, 1), 0.006, '#502b24')
  }
  q.cyl(0, 0.083, 0, 0.013, 0.165, steel)
  const wood = 'oak #62311f'
  q.box(0, y + 0.833 * scale, -0.002, 0.061 * scale, 0.404 * scale, 0.044 * scale, wood)
  q.box(
    0,
    y + 0.712 * scale,
    0.043 * scale,
    0.069 * scale,
    0.555 * scale,
    0.024 * scale,
    '#252127',
    0,
    -0.098,
  )
  q.box(
    0,
    y + 0.15 * scale,
    0.082 * scale,
    0.065 * scale,
    0.242 * scale,
    0.021 * scale,
    '#282329',
    0,
    0.124,
  )
  q.box(0, y + 0.316 * scale, 0.088 * scale, 0.105 * scale, 0.022, 0.069 * scale, maple)
  q.cylinder(0, y + 1.082 * scale, 0.002, 0.098 * scale, 0.072 * scale, 0.08 * scale, wood, 0, 0, half)
  for (let i = 0; i < 4; i++) {
    const s = i % 2 === 0 ? -1 : 1
    const x = (i - 1.5) * 0.012 * scale
    q.rod([x, y + 0.245 * scale, 0.099 * scale], [x, y + 0.323 * scale, 0.123 * scale], 0.0017, steel)
    q.rod(
      [x, y + 0.313 * scale, 0.123 * scale],
      [x * 0.66, y + 0.941 * scale, 0.039 * scale],
      0.0017,
      steel,
    )
    const h = y + (0.925 + i * 0.033) * scale
    q.rod([0, h, 0], [s * 0.064 * scale, h, 0], 0.009, ink)
    q.ball(s * 0.068 * scale, h, 0, 0.031, 0.025, 0.014, ink)
  }
  for (const s of [-1, 1]) {
    const x = s * 0.081 * scale
    q.rod([x - 0.014 * s, y + 0.241 * scale, t], [x + 0.012 * s, y + 0.375 * scale, t], 0.008, ink)
    q.box(s * 0.155, 0.039, 0, 0.021, 0.074, 0.382, ink)
    q.rod([s * 0.155, 0.046, -0.166], [0, 0.647 * scale, -0.12], 0.025, ink)
    q.rod([s * 0.155, 0.075, 0.064], [s * 0.155, 0.278, 0.114 * scale], 0.022, ink)
  }
  q.block(0, 0, 0.43 * scale, 0.42, y + 1.117 * scale)
}
function tallSeat(f) {
  f.cyl(0, 0.665, 0, 0.419, 0.064, 'leather #393738')
  f.cyl(0, 0.697, 0, 0.354, 0.018, maple)
  const metal = 'metal #98948c'
  for (let i = 0; i < 4; i++) {
    const leg = f.at(0, 0, i * half + 0.785)
    leg.rod([0, 0.031, 0.212], [0, 0.652, 0.142], 0.025, metal)
    leg.cyl(0, 0.019, 0.212, 0.032, 0.038, ink)
  }
  for (let j = 0; j < 16; j++) {
    const q = f.at(0, 0, (j * Math.PI) / 8)
    q.box(0, 0.246, 0.185, 0.076, 0.017, 0.017, metal)
  }
  f.block(0, 0, 0.422, 0.422, 0.71)
}

function percussion(g, chimes) {
  const h = chimes ? 1.843 : 1.612
  const w = chimes ? 1.018 : 1.084
  const brass = 'metal #cca257'
  const frame = 'metal #363635'
  for (const s of [-1, 1]) {
    const x = s * w * 0.5
    g.box(x, h * 0.5 + 0.038, 0, 0.037, h - 0.043, 0.042, frame)
    g.box(x, 0.086, 0, 0.058, 0.051, 0.584, frame)
    for (const k of [-1, 1]) g.cylinder(x, 0.048, k * 0.244, 0.088, 0.046, 0.088, ink, 0, 0, half)
  }
  g.rod([-w * 0.5, h, 0], [w * 0.5, h, 0], 0.041, steel)
  g.rod([-w * 0.5, 0.237, 0], [w * 0.5, 0.237, 0], 0.029, frame)
  if (chimes) {
    for (let i = 0; i < 18; i++) {
      const q = g.at((i - 8.5) * 0.053, i % 2 ? 0.046 : -0.047)
      const len = 1.418 - 0.019 * i
      q.rod([0, h, i % 2 ? -0.046 : 0.047], [0, h - 0.068, 0], 0.008, ink)
      q.cyl(0, h - 0.054 - len / 2, 0, 0.043, len, brass)
      q.cyl(0, h - 0.063, 0, 0.046, 0.041, 'metal #a78853')
    }
    g.box(0, 0.573, 0.086, 1.039, 0.076, 0.037, 'oak #855733')
    g.rod([0.399, 0.062, 0.159], [0.486, 0.58, 0.041], 0.022, steel)
    g.box(0.398, 0.061, 0.106, 0.057, 0.027, 0.26, frame)
  } else {
    for (const s of [-1, 1]) g.rod([s * 0.285, h, 0], [s * 0.197, 1.312, 0], 0.009, ink)
    g.cylinder(0, 0.928, 0, 0.932, 0.069, 0.932, 'metal #453c33', 0, half)
    for (let i = 0; i < 8; i++) {
      g.cylinder(
        0,
        0.928,
        0.037 + 0.004 * i,
        0.863 - i * 0.072,
        0.008,
        0.863 - i * 0.072,
        i % 2 ? 'metal #b08445' : 'metal #a57e47',
        0,
        half,
      )
    }
    g.ball(0, 0.928, 0.077, 0.265, 0.265, 0.11, brass)
    g.rod([0.537, 0.954, 0.046], [0.366, 1.25, 0.111], 0.019, maple)
    g.ball(0.361, 1.253, 0.109, 0.11, 0.11, 0.115, 'fabric #e9e2d4')
  }
  g.block(0, 0, w + 0.051, 0.592, h + 0.019)
}
// The upright bass drum near the slots is visible over the back row
// in both the ensemble and rehearsal photos. Leave clearance for the
// rolling cradle between the end chairs and the rest of the percussion.
function bassDrum(f) {
  const height = 0.986,
    rim = 'metal #d2d1c8',
    black = '#252624'
  f.cylinder(0, height, 0, 0.917, 0.463, 0.917, 'oak #ad7a44', 0, half)
  for (const s of [-1, 1]) {
    f.cylinder(0, height, s * 0.242, 0.949, 0.048, 0.949, black, 0, half)
    f.cylinder(0, height, s * 0.266, 0.897, 0.012, 0.897, '#eee4d1', 0, half)
    const leg = f.at(0.523 * s, 0)
    leg.box(0, 0.086, 0, 0.064, 0.044, 0.674, ink)
    leg.rod([0, 0.091, 0], [0, height, 0], 0.042, steel)
    leg.rod([0, 0.087, 0.249], [0, 0.465, 0], 0.021, steel)
    leg.rod([0, height, 0], [-0.093 * s, height, 0], 0.051, black)
    for (const j of [-1, 1]) leg.cylinder(0, 0.044, j * 0.275, 0.084, 0.039, 0.084, ink, 0, 0, half)
  }
  f.rod([-0.536, 0.224, 0], [0.536, 0.224, 0], 0.034, steel)
  for (let i = 0; i < 12; i++) {
    const x = 0.467 * Math.sin((i * Math.PI) / 6),
      y = height + 0.467 * Math.cos((i * Math.PI) / 6)
    f.rod([x, y, -0.266], [x, y, 0.266], 0.013, rim)
    for (const s of [-1, 1]) f.box(x, y, 0.219 * s, 0.034, 0.034, 0.076, rim)
  }
  f.rod([0.467, height, 0.213], [0.477, 1.048, 0.315], 0.026, rim)
  f.rod([0.477, 1.048, 0.315], [0.214, 1.272, 0.372], 0.019, maple)
  f.ball(0.205, 1.277, 0.373, 0.096, 0.094, 0.091, 'fabric #f3e9d5')
  f.shade(0, 0, 1.088, 0.714, 0.28)
  f.block(0, 0, 1.118, 0.695, 1.474)
}

export function music(f, w, d, H) {
  // Approximate one rehearsal setup. The dais is angled off the
  // curved return and the conductor's desk stands on the floor.
  const tx = -1.796,
    tz = 1.596
  const base = f.at(tx, tz, -0.548)
  const platform = deck(base, 1.156, 1.051, 0.159, 'carpet #9a3837', '#692627')
  base.block(0, 0, 1.156, 1.051, 0.159)
  tallSeat(platform.at(-0.032, 0.246, 0.294))
  platform.box(0.017, 0.012, 0.223, 0.213, 0.021, 0.305, '#dcd7cf', -0.19)
  const bin = f.at(-3.016, 1.127, 0.136)
  bin.soft(0, 0.211, 0, 0.335, 0.421, 0.339, '#454649')
  bin.soft(0, 0.412, 0, 0.366, 0.079, 0.366, '#202124')
  bin.soft(0, 0.45, 0, 0.312, 0.013, 0.312, '#101114')
  for (let j = 0; j < 12; j++) {
    const s = bin.at(0, 0, (j * Math.PI) / 6)
    s.ball(0, 0.441, 0.163, 0.113, 0.044 + 0.011 * Math.cos(j * 19), 0.052, 'metal #37383b')
  }
  bin.block(0, 0, 0.389, 0.389, 0.479)
  bin.shade(0, 0, 0.391, 0.391, 0.48)
  stand(base.at(0.012, -0.783), 0.991, true, -0.947)
  // Two sections around a crossing aisle. Radius and directions are
  // relative to the conductor, so the stands face their own players.
  const random = seed(147)
  const arcs = [
    [2.4, [-0.54, -0.239, 0.058, 0.355, 1.141, 1.453, 1.774, 2.087]],
    [3.67, [-0.557, -0.351, -0.144, 0.064, 0.271, 0.47, 1.026, 1.229, 1.445, 1.654, 1.864, 2.069]],
    [4.746, [-0.375, -0.201, -0.035, 0.133, 0.301, 0.474, 0.943, 1.12, 1.301, 1.48, 1.661, 1.846]],
    [5.835, [0.448, 0.93, 1.11, 1.288, 1.459, 1.632, 1.804]],
  ]
  for (const [i, [r, directions]] of arcs.entries()) {
    for (const [j, angle] of directions.entries()) {
      const seat = f.at(tx, tz, -angle).at(0, -r)
      rehearsalChair(seat.at(0, 0, (random() - 0.5) * 0.091))
      stand(
        seat.at((random() - 0.5) * 0.047, 0.491, Math.PI + (random() - 0.5) * 0.121),
        0.79 + random() * 0.154,
        (i + j) % 4 !== 2,
        -0.28 - random() * 0.285,
      )
    }
  }
  bassDrum(f.at(4.322, -1.809, -1.245))
  uprightPiano(f.at(0.082, -d * 0.5 + 0.503, -0.022), 'metal #353333')
  percussion(f.at(1.636, -d * 0.5 + 0.489, -0.066), false)
  percussion(f.at(-1.561, -d * 0.5 + 0.497, 0.074), true)
  for (const i of [0, 1, 2])
    strings(
      f.at(-w * 0.5 + 0.641 + i * 0.737, -d * 0.5 + 0.438, 0.132 - i * 0.045),
      i === 0 ? 1.58 : i === 1 ? 1.188 : 1,
    )
  // The podium backs onto the curved lobby return. Keep the fabric
  // absorbers opposite the vertical windows, clear of both entries.
  const panel = f.at(-w * 0.5 + 0.153, 0, half)
  for (const z of [-0.861, 0.391, 1.643, 2.895]) {
    panel.box(z, 2.18, -0.063, 0.842, 1.317, 0.051, '#6a635b')
    panel.box(z, 2.18, 0, 0.987, 1.415, 0.083, 'fabric #c9c4bb')
    panel.block(z, 0.007, 0.987, 0.095, 2.899, 0, 1.473)
  }
  // Three recessed troffers along the window wall. The diffusers
  // occupy the next ceiling module. Omit the pair over the lobby.
  for (const x of [-2.891, 0.157, 3.205])
    for (const z of [-3.294, -0.246, 2.802]) {
      if (x < -2 && z > 2) continue
      f.box(x, H - 0.009, z, 0.617, 0.019, 1.227, 'metal #c7c8cb')
      f.box(x, H - 0.019, z, 0.574, 0.012, 1.187, 'glow #f8fbff')
      for (const s of [-1, 1]) f.box(x - 0.113 * s, H - 0.026, z, 0.011, 0.004, 1.163, 'glow #ebf0f6')
      f.light(x, H - 0.081, z, 3.891, 1.34, '#fffaf2')
      const vent = f.at(x + 0.6096, z + 0.3048)
      vent.box(0, H - 0.009, 0, 0.598, 0.019, 0.598, 'metal #909294')
      for (let k = 0; k < 4; k++) {
        const width = 0.511 - 0.103 * k
        vent.box(0, H - 0.019 - 0.017 * k, 0, width, 0.018, width, '#dcdedd')
        vent.box(
          0,
          H - 0.026 - 0.017 * k,
          0,
          width - 0.058,
          0.016,
          width - 0.058,
          k === 3 ? '#b5b7b7' : '#848582',
        )
      }
    }
  f.target(-4.383, -0.541, half - 0.085, 0.127)
}
