import { half } from './model.js'
import { returnStair } from './stairs.js'
import {
  lineLight,
  chair,
  table,
  sofa,
  book,
  print,
  planter,
  cup,
  screen,
  cabinet,
  steel,
  ink,
  maple,
  paper,
} from './furniture.js'

const walnut = 'oak #864c2d'
const trim = 'metal #585b5d'
function sideTable(q) {
  // The end tables are open through the middle with a lower shelf.
  for (const s of [-1, 1]) {
    q.box(0, 0.266, s * 0.419, 0.747, 0.383, 0.044, walnut)
    for (const i of [-1, 1]) q.cyl(i * 0.314, 0.049, s * 0.387, 0.028, 0.098, steel)
    q.box(0, 0.269 + s * 0.19, 0, 0.753, 0.034, 0.884, walnut)
  }
  q.block(0, 0, 0.751, 0.884, 0.48)
}
export function endLounge(f, w, d, H) {
  // The public lounge photograph looks out toward the lawn between
  // the two wings. The lounge at the opposite end is reflected.
  const s = f.room.id.startsWith('n') ? -1 : 1
  const end = f.at(s * (w / 2 - 0.143), 0, -s * half)
  end.box(0, H / 2, 0, d - 0.146, H, 0.097, 'plaster #3e4446')
  end.box(0, 0.068, 0.057, d - 0.139, 0.136, 0.019, trim)
  const closet = end.at(-s * (d / 2 - 0.733), 0.057)
  closet.box(0, 1.078, 0, 0.999, 2.156, 0.071, trim)
  closet.box(0, 1.062, 0.038, 0.914, 2.104, 0.034, 'oak #ac7849')
  closet.cylinder(0.362 * s, 1.058, 0.067, 0.061, 0.034, 0.061, steel, 0, half)
  closet.box(0.317 * s, 1.058, 0.102, 0.138, 0.024, 0.024, steel)
  const tv = end.at(-0.491 * s, 0.127, 0, 1.477)
  tv.box(0, 0, -0.059, 0.526, 0.32, 0.079, ink)
  screen(tv, 0.924, 'Dolphin Bay', false)
  tv.box(0, -0.334, -0.028, 0.67, 0.046, 0.093, ink)
  const shelf = end.at(-0.491 * s, 0.383)
  cabinet(shelf, 2.117, 0.534, 0.591, walnut)
  shelf.box(0, 0.592, 0, 2.185, 0.048, 0.637, walnut)
  shelf.box(-0.24, 0.668, 0, 0.467, 0.082, 0.29, ink)
  shelf.box(-0.24, 0.704, 0, 0.474, 0.025, 0.297, trim)
  shelf.box(-0.051, 0.674, 0.147, 0.036, 0.014, 0.007, 'glow #edbd84')
  for (const i of [0, 1, 2, 3])
    book(shelf.at(0.556, 0.018, 0.031 * i, 0.616 + i * 0.035), 0.187, i % 2 ? '#503635' : '#735442', 0.034)
  const outer = f.at(-s * (w / 2 - 1.241), -d / 2 + 0.333)
  outer.box(0, H / 2, 0, 0.631, H, 0.451, 'brick #c7a168')
  outer.box(0, 0.063, 0, 0.641, 0.126, 0.459, trim)
  outer.block(0, 0, 0.634, 0.453, H)
  const cloth = 'lozenge #847f59'
  const club = f.at(0.29 * s, -0.568, s * half)
  sofa(club, 1.979, cloth)
  for (const k of [-1, 1]) {
    const q = club.at(k * 1.39, 0)
    sideTable(q)
    sofa(q.at(0, 0.876, -k * half), 0.732, cloth)
  }
  const group = f.at(-s * (w / 2 - 0.956), -0.116, s * half)
  table(group, 1.836, 0.793, 0.743, paper)
  for (const k of [-1, 1]) {
    chair(group.at(k * 1.168, 0.063, -k * half + 0.039), '#59707c')
    chair(group.at(0.11 * k, k > 0 ? 0.699 : -0.565, k > 0 ? Math.PI - 0.075 : 0.031), '#5e6871')
  }
  book(group.at(0.227, 0.039, 0.061, 0.747))
  cup(group.at(-0.516, -0.062, 0, 0.746), '#29486e')
  // Recessed runs of three spotlights in the lowered ceiling.
  const y = H - 0.184
  for (let j = -1; j <= 1; j++) {
    const z = j * 1.682 - 0.243
    f.box(s * 0.215, y + 0.091, z, 3.928, 0.179, 1.43, 'plaster #d8c19b')
    f.box(s * 0.215, y + 0.046, z + 0.839, 3.928, 0.061, 0.244, trim)
    for (const x of [-1.308, 0, 1.308]) {
      const u = x + s * 0.215
      f.cyl(u, y + 0.01, z + 0.839, 0.138, 0.042, steel)
      f.cyl(u, y - 0.012, z + 0.839, 0.098, 0.012, 'glow #ffeac3')
      f.light(u, y - 0.055, z + 0.839, 2.521, 0.911)
    }
  }
  f.target(-0.236 * s, d / 2 - 0.522, Math.PI + 0.096 * s, 0.139)
}
export function towerBay(f, w, d, H) {
  const study = f.room.id.endsWith('alcove')
  const high = f.model.floor.label === '2'
  if (study) {
    const q = f.at(0.317, 0.995, -half)
    table(q, 1.357, 0.487, 0.757, maple)
    chair(q.at(0.167, 0.509, Math.PI - 0.037), '#2c4d5f')
    book(q.at(-0.341, 0.032, 0.059, 0.759), 0.209)
    f.target(-0.128, -0.983, 0.749, 0.176)
  } else {
    for (const k of [-1, 1]) {
      const u = f.at(w / 2 - 0.101, k * (d * 0.25 + (high ? 0.38 : -0.44)), -half)
      u.box(0, high ? 1.533 : 2.533, 0, 0.849, 0.049, 0.086, trim)
    }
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
  const cap = south.at(0.962, 0.04)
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
