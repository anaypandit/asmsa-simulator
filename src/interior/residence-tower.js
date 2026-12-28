import { half } from './model.js'
import { returnStair } from './stairs.js'
import { lineLight, chair, table, book, print, planter, steel, ink, maple, paper } from './furniture.js'

const walnut = 'oak #743923'
const trim = 'metal #585b5d'
const cloth = 'lozenge #8a8151'

// The modular seating has exposed legs and square, armless ends.
// Keep the back above the seat so a person can sit at either end.
function moduleSeat(q, w, count, screen) {
  const step = w / count
  for (let i = 0; i < count; i++) {
    const seat = q.at((i - (count - 1) / 2) * step, 0)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const x = a * (step / 2 - 0.071),
          z = b * 0.312
        seat.cyl(x, 0.071, z, 0.031, 0.14, steel)
        seat.cyl(x, 0.012, z, 0.061, 0.021, steel)
      }
    seat.soft(0, 0.258, 0, step - 0.005, 0.284, 0.733, cloth)
    seat.soft(0, 0.395, 0.091, step - 0.007, 0.133, 0.566, cloth, 0, -0.031)
    seat.soft(0, 0.512, -0.284, step - 0.004, 0.64, 0.178, cloth, 0, -0.051)
    seat.soft(0, 0.815, -0.303, step - 0.009, 0.058, 0.167, cloth, 0, -0.05)
    seat.at(0, 0.073).seat(0.46, 'sofa', screen)
  }
  q.block(0, 0, w, 0.755, 0.843)
  q.shade(0, 0, w - 0.043, 0.694, 0.59)
}

function sideTable(q) {
  // The open shelf is visible between the two thin end panels.
  for (const s of [-1, 1]) {
    q.box(0, 0.261, s * 0.354, 0.823, 0.366, 0.026, walnut)
    for (const i of [-1, 1]) q.cyl(i * 0.352, 0.046, s * 0.306, 0.028, 0.092, steel)
    q.box(0, 0.27 + s * 0.188, 0, 0.832, 0.027, 0.736, walnut)
  }
  q.shade(0, 0, 0.83, 0.71, 0.576)
  q.block(0, 0, 0.832, 0.736, 0.474)
}

// An original sunset over ridges, dim enough to see the glazing on the
// black border. The TV is on in the dusk view from the court.
const landscape = {
  key: 'lounge-sunset',
  paint(g, w, h) {
    const sky = g.createLinearGradient(0, 0, 0, h)
    for (const [t, c] of [
      [0, '#101726'],
      [0.33, '#394250'],
      [0.5, '#946149'],
      [0.58, '#d7824a'],
      [1, '#211f1d'],
    ])
      sky.addColorStop(t, c)
    g.fillStyle = sky
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#ffdf9f'
    g.beginPath()
    g.arc(0.614 * w, 0.521 * h, 0.066 * h, 0, Math.PI * 2)
    g.fill()
    for (let j = 0; j < 4; j++) {
      g.beginPath()
      g.moveTo(0, h)
      for (let k = 0; k <= 192; k++) {
        const t = k / 192
        g.lineTo(
          t * w,
          h *
            (0.521 +
              j * 0.088 +
              0.079 * Math.sin(6 * t - 1.99 * j - 2.17) +
              0.035 * Math.cos(21 * t + 3 * j) +
              0.009 * Math.sin(73 * t + j) +
              0.004 * Math.cos(213 * t)),
        )
      }
      g.lineTo(w, h)
      g.fillStyle = ['#584542', '#323137', '#192329', '#101a1e'][j]
      g.fill()
    }
  },
}
function mediaWall(end, s) {
  const tv = end.at(-0.446 * s, 0.129, 0, 1.432)
  tv.box(0, 0, -0.054, 0.526, 0.32, 0.079, ink)
  tv.box(0, 0, -0.004, 0.986, 0.578, 0.063, 'glaze #17191b')
  // Coarse luminous bands behind the painted panel keep a distant
  // version of the same landscape visible through the exterior glass.
  tv.box(0, 0, 0.031, 0.92, 0.516, 0.009, '#171c24')
  tv.box(0, 0.069, 0.035, 0.903, 0.148, 0.0015, 'glow #514656')
  tv.box(0, -0.017, 0.035, 0.903, 0.058, 0.0015, 'glow #ae563c')
  tv.box(0.104, 0.003, 0.036, 0.081, 0.062, 0.001, 'glow #ffd38e')
  tv.panel(0, 0, 0.037, 0.911, 0.506, landscape.key, landscape.paint, 0, 0, true)
  tv.box(0, -0.318, -0.022, 0.71, 0.057, 0.086, ink)
  tv.box(0.306, -0.312, 0.022, 0.029, 0.006, 0.004, 'glow #b9d9fc')
  const shelf = end.at(-0.651 * s, 0.377)
  const w = 1.949
  const h = 0.592
  shelf.box(0, h - 0.018, 0, w, 0.036, 0.631, walnut)
  shelf.box(0, 0.322, 0, w - 0.041, 0.451, 0.557, 'oak #4c3526')
  for (const i of [-1, 1]) {
    shelf.box((i * (w - 0.033)) / 2, h * 0.52, 0, 0.033, h * 0.929, 0.628, walnut)
    for (const j of [-1, 1]) shelf.cyl(i * 0.928, 0.025, j * 0.26, 0.03, 0.048, steel)
  }
  for (const i of [-1, 0, 1]) {
    const q = shelf.at(i * 0.635, 0.293)
    q.box(0, 0.329, 0, 0.628, 0.456, 0.038, walnut)
    q.box(0, 0.441, 0.021, 0.627, 0.009, 0.003, '#392318')
    for (const y of [0.395, 0.496]) {
      q.box(0, y, 0.044, 0.163, 0.012, 0.014, trim)
      for (const x of [-0.061, 0.061]) q.box(x, y, 0.033, 0.013, 0.013, 0.024, trim)
    }
  }
  shelf.block(0, 0, w, 0.637, h)
  shelf.shade(0, 0, w - 0.055, 0.546, 0.64)
  // The small upright unit, low device and loose leads are suggestive.
  const unit = shelf.at(s * 0.146, 0.045, -0.095 * s, h)
  unit.soft(0, 0.016, 0, 0.086, 0.032, 0.206, trim)
  unit.box(0, 0.107, 0, 0.052, 0.188, 0.176, '#d2d0c5')
  unit.box(0, 0.117, 0.089, 0.009, 0.124, 0.004, '#42494a')
  unit.box(0.019, 0.046, 0.09, 0.006, 0.009, 0.004, 'glow #b6e7f6')
  const pad = shelf.at(-s * 0.341, 0.134, s * 0.068, h)
  pad.soft(0, 0.022, 0, 0.319, 0.044, 0.169, '#226284')
  pad.box(0, 0.046, 0, 0.206, 0.006, 0.126, 'glaze #202e36')
  for (const i of [-1, 1]) {
    pad.cyl(i * 0.131, 0.05, 0, 0.038, 0.017, ink)
    pad.cyl(i * 0.121, 0.057, 0.041 * i, 0.012, 0.01, paper)
  }
  const points = [
    [0.05, 0.607, -0.033],
    [0.165, 0.596, -0.114],
    [0.342, 0.601, -0.193],
    [0.475, 0.611, -0.132],
    [0.644, 0.6, -0.027],
    [0.941, 0.599, -0.133],
  ]
  for (let i = 1; i < points.length; i++) shelf.rod(points[i - 1], points[i], 0.008, ink)
  tv.light(0, 0.003, 0.191, 1.492, 0.376, '#ffb77b')
  return { x: tv.x, z: tv.z }
}
export function endLounge(f, w, d, H) {
  // The public lounge photograph looks out toward the lawn between
  // the two wings. The lounge at the opposite end is reflected.
  const s = f.room.id.startsWith('n') ? -1 : 1
  const end = f.at(s * (w / 2 - 0.143), 0, -s * half)
  end.box(0, H / 2, 0, d - 0.146, H, 0.097, 'plaster #4b4e51')
  end.box(0, 0.068, 0.057, d - 0.139, 0.136, 0.019, trim)
  const closet = end.at(-s * (d / 2 - 0.733), 0.057)
  closet.box(0, 1.078, 0, 0.999, 2.156, 0.071, trim)
  closet.box(0, 1.062, 0.038, 0.914, 2.104, 0.034, 'oak #ac7849')
  closet.cylinder(0.362 * s, 1.058, 0.067, 0.061, 0.034, 0.061, steel, 0, half)
  closet.box(0.317 * s, 1.058, 0.102, 0.138, 0.024, 0.024, steel)
  const screen = mediaWall(end, s)
  const outer = f.at(-s * (w / 2 - 1.2785), -d / 2 + 0.776)
  outer.box(0, H / 2, 0, 0.556, H, 1.544, 'brick #c7a168')
  outer.box(0, 0.063, 0, 0.563, 0.126, 1.552, trim)
  outer.block(0, 0, 0.557, 1.545, H)
  // A wide seam at the first upright masks part of the left light.
  const panel = f.at(s * (w / 2 - 1.566), -d / 2 + 0.14)
  panel.box(0, H / 2, 0, 0.237, H, 0.172, 'metal #b6b1a2')
  for (const t of [1.19, 2.838]) if (t < H) panel.box(0, t, 0.087, 0.237, 0.008, 0.003, trim)
  // A pale return and two grilles are visible from the court.
  const vent = end.at(s * (d / 2 - 0.451), 0.048)
  vent.box(0, H / 2, 0.067, 0.849, H, 0.182, 'plaster #ddd9c9')
  for (const [h, height] of [
    [0.369, 0.427],
    [1.845, 0.315],
  ]) {
    vent.box(0, h, 0.168, 0.671, height, 0.026, 'metal #aba99e')
    for (let y = h - height / 2 + 0.023; y < h + height / 2; y += 0.035)
      vent.box(0, y, 0.187, 0.629, 0.013, 0.029, 'metal #736f63', 0, 0.19)
  }
  vent.box(0, 0.071, 0.17, 0.852, 0.144, 0.026, trim)
  vent.block(0, 0.069, 0.849, 0.175, H)
  const club = f.at(-s * 0.109, -0.188, s * half)
  moduleSeat(club, 1.984, 3, screen)
  for (const k of [-1, 1]) {
    const at = club.at(k * 1.425, 0)
    sideTable(at)
    moduleSeat(at.at(0, 0.743, -k * half), 0.724, 1, screen)
  }
  const group = f.at(-s * (w / 2 - 1.006), 0.262, s * half)
  table(group, 1.586, 0.757, 0.743, paper)
  for (const k of [-1, 1]) {
    chair(group.at(k * 1.068, 0.023, -k * half + 0.019), '#476476')
    chair(group.at(0.14 * k, k > 0 ? 0.655 : -0.617, k > 0 ? Math.PI - 0.087 : 0.031), '#566b7b')
  }
  book(group.at(-0.061, 0.139, 0.061, 0.743), 0.148, '#704436', 0.016, 0.202)
  const phone = group.at(0.37, -0.187, 0.162, 0.744)
  phone.soft(0, 0.006, 0, 0.083, 0.012, 0.163, trim)
  phone.box(0, 0.013, 0, 0.073, 0.002, 0.151, 'glaze #192127')
  // Three short recessed tracks in the suspended ceiling raft.
  // Leave a clear strip above the windows and beside the screen.
  const y = Math.min(3.17, H - 0.103)
  const length = 1.532
  const x0 = -s * 0.123
  for (let j = 0; j < 3; j++) {
    const z = -d / 2 - 0.064 + length * (j + 0.5)
    f.box(x0, y + 0.042, z, 3.479, 0.084, length - 0.217, 'plaster #c4ad89')
    f.box(x0, y + 0.069, z + length * 0.5, 3.479, 0.04, 0.216, '#393633')
    for (const x of [-1.18, 0, 1.18]) {
      const u = x0 + x,
        v = z + length * 0.5
      f.cyl(u, y + 0.026, v, 0.181, 0.05, 'metal #746446')
      f.cyl(u, y + 0.002, v, 0.132, 0.008, '#604631')
      f.cyl(u, y - 0.004, v, 0.102, 0.007, 'glow #fff1ce')
      f.light(u, y - 0.047, v, 2.436, 0.823, '#ffedc3', true)
    }
    for (const x of [-0.588, 0.588]) f.box(x0 + x, y - 0.001, z, 0.005, 0.003, length - 0.219, '#af9e85')
  }
  const near = d / 2 - 0.661
  f.box(x0, y + 0.042, near, 3.479, 0.084, 1.174, 'plaster #c4ad89')
  // The suspended ends are hung below the ceiling on the first floor.
  if (H - y > 0.129)
    for (const k of [-1, 1])
      for (const i of [-1, 1]) {
        f.cyl(x0 + 1.454 * k, (H + y + 0.084) / 2, 1.865 * i, 0.015, H - y - 0.084, trim)
      }
  f.target(-0.236 * s, d / 2 - 0.522, Math.PI + 0.096 * s, 0.139)
}
export function towerBay(f, w, d, H) {
  const study = f.room.id.endsWith('alcove')
  if (study) {
    const q = f.at(0.317, 0.995, -half)
    table(q, 1.357, 0.487, 0.757, maple)
    chair(q.at(0.167, 0.509, Math.PI - 0.037), '#2c4d5f')
    book(q.at(-0.341, 0.032, 0.059, 0.759), 0.209)
    f.target(-0.128, -0.983, 0.749, 0.176)
  } else {
    f.target(-0.276, 1.303, Math.PI - 0.354, 0.138)
  }
  lineLight(f.at(0, 0, half), 1.626, H, 0.103)
}
export function mailboxes(q) {
  // Anonymous mail slots with no names or room numbers.
  q.box(0, 1.155, 0, 5.656, 1.782, 0.387, '#67665e')
  const step = 0.276
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 8; j++) {
      const x = (i - 9.5) * step,
        y = 0.444 + j * 0.2
      q.box(x, y, 0.207, 0.267, 0.189, 0.042, 'metal #b5aa96')
      q.box(x - 0.029, y + 0.022, 0.232, 0.133, 0.014, 0.011, ink)
      q.cylinder(x + 0.079, y - 0.023, 0.23, 0.038, 0.025, 0.038, trim, 0, half)
    }
  q.box(0, 0.335, 0.261, 5.767, 0.052, 0.255, 'metal #a5a197')
  q.block(0, 0.069, 5.672, 0.514, 2.051)
}
export function towerStair(f, w, d, H) {
  // Keep both lanes within the north enclosure on all five levels.
  // Dimensions of the concrete treads and rails are estimates.
  returnStair(f.at(-1.172, 0, -half), {
    w: 3.102,
    travel: 2.908,
    land: 1.374,
    steps: 11,
    metal: 'metal #4d5253',
    panel: 'mesh #66696b',
    tread: 'stone #aba396',
    closed: true,
    wallRail: 0.086,
    enclosed: true,
  })
  const x = -w / 2 + 1.133
  const id = f.model.floor.label
  lineLight(f.at(x - 0.209, 0, half), 2.261, H, 0.188)
  if (!f.room.up) lineLight(f.at(2.271, 0, half), 2.193, H, 0.91)
  const sign = f.at(x, -d / 2 + 0.129, 0, 1.582)
  sign.box(0, 0, 0, 0.758, 0.749, 0.047, 'metal #40535a')
  sign.label(0, 0.061, 0.026, 0.66, 0.437, id, null, '#f8f7ea', 0, true)
  sign.label(0, -0.239, 0.026, 0.602, 0.098, 'Student Center', null, '#ead7b0')
  for (const s of [-1, 1]) {
    const a = f.at(1.96, s * (d / 2 - 0.11), s < 0 ? 0 : Math.PI)
    // Bracketed landing lights above the half-turn on each floor.
    if (!f.room.up) continue
    const y = f.room.up.rise * 0.5 + 1.741
    a.box(0, y, 0, 1.196, 0.219, 0.083, 'metal #565954')
    a.box(0, y, 0.044, 1.137, 0.143, 0.034, 'glow #fff8e5')
    a.light(0, y, 0.135, 2.049, 0.462)
  }
  f.target(-w / 2 + 0.499, 0.703, half + 0.258, 0.064)
}

function elevatorWall(f, w, d, H) {
  const south = f.at(0, d / 2 - 0.115, Math.PI)
  const level = f.model.floor.label
  // Leave the one off-centre door clear. Narrow vertical oak joints
  // follow the wall past the door and pick up above the transom.
  const center = -1.636
  for (const [x0, x1, base] of [
    [-w / 2 + 0.074, center - 0.604, 0],
    [center - 0.604, center + 0.604, 2.218],
    [center + 0.604, w / 2 - 0.074, 0],
  ]) {
    const n = Math.max(1, Math.round((x1 - x0) / 0.704))
    const width = (x1 - x0) / n
    for (let j = 0; j < n; j++) {
      const at = x0 + width * (j + 0.5)
      south.box(at, (H + base) / 2, 0, width - 0.006, H - base - 0.012, 0.058, 'oak #be926a')
      if (!base) south.box(at, 0.077, 0.032, width, 0.154, 0.021, trim)
    }
  }
  const cap = south.at(0.962, 0.032)
  cap.label(0, 1.775, 0, 1.04, 0.661, level, null, '#42392b', 0, true)
  cap.label(0, 1.314, 0, 1.87, 0.173, f.model.floor.name, null, '#42392b')
  const hood = south.at(center, 0.134)
  hood.box(0, 2.786, 0, 2.463, 0.102, 0.318, 'metal #a7a59d')
  hood.box(0, 2.732, 0.13, 2.271, 0.018, 0.042, 'glow #fff5d8')
  hood.light(0, 2.666, 0.311, 1.964, 0.303)
}

export function tower(f, w, d, H) {
  const level = f.model.floor.label
  const low = level === 'B2',
    high = level === '3',
    west = -w / 2
  elevatorWall(f, w, d, H)
  // Match the stone threshold and keep a narrow border on either side.
  const floor = 'stone #766e60'
  for (const s of [-1, 1]) {
    f.box(0, 0.003, s * 0.932, w - 0.179, 0.006, 0.041, floor)
    lineLight(f.at(-0.128, s * 0.899), w - 1.139, H, high ? 0.938 : 0.179)
  }
  const wall = f.at(1.07, -d / 2 + 0.097)
  wall.box(0, H / 2, 0, 3.534, H, 0.047, 'plaster #dad5c5')
  wall.box(0, 0.072, 0.033, 3.534, 0.144, 0.026, trim)
  for (let i = -1; i <= 1; i++) {
    const row = low ? 1 : level === 'B1' ? 2 : 2 + Number(level)
    const art = wall.at(i * 1.146, 0.025, 0, 1.608)
    print(art, 0.874, 1.143, 2 * row + i)
    const caption = art.at(0.261, 0.001, 0, -0.688)
    caption.box(0, 0, 0, 0.286, 0.089, 0.008, paper)
    for (let j = 0; j < 3; j++)
      caption.box(-0.039 + j * 0.015, 0.018 - j * 0.014, 0.006, 0.143 + j * 0.03, 0.005, 0.003, '#8c8a80')
  }
  if (low) {
    const back = f.at(west + 0.136, 0, half)
    for (let i = -2; i <= 2; i++) back.box(i * 0.639, H / 2, 0, 0.633, H, 0.058, 'oak #be926a')
    back.label(0, 1.802, 0.031, 2.83, 0.368, 'STUDENT CENTER', null, '#282f32', 0, true)
    back.label(
      0,
      1.429,
      0.031,
      2.786,
      0.176,
      '01    Dining      /      02    Sugg Library',
      null,
      '#303538',
    )
    f.target(0.467, -0.568, 0.46, 0.053)
    return
  }
  const center = west - 1.226
  if (level === 'B1') {
    lineLight(f.at(center, 0), 1.537, H, 0.156)
  } else {
    lineLight(f.at(center, 0, half), 5.73, H, high ? 0.94 : 0.187)
    for (const s of [-1, 1]) {
      const end = f.at(center, 3.483 * s, s < 0 ? 0 : Math.PI)
      print(end.at(-0.177, 0.005, 0, 1.704), 1.254, 0.878, Number(level) + Number(s > 0) + 1)
      planter(end.at(0.595, 0.552), 1.388, Number(level) + s)
    }
  }
  f.target(west - 0.916, -0.131, half - 0.211, 0.033)
}
