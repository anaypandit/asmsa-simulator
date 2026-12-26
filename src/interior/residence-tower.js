import { half } from './model.js'
import { returnStair } from './stairs.js'
import {
  elevator,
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
export function endLounge(f, w, d, H) {
  // The public lounge photograph looks out toward the lawn between
  // the two wings. The lounge at the opposite end is reflected.
  const s = f.room.id.startsWith('n') ? -1 : 1
  const end = f.at(s * (w / 2 - 0.143), 0, -s * half)
  end.box(0, H / 2, 0, d - 0.146, H, 0.097, 'plaster #3e4446')
  const tv = end.at(0.24 * s, 0.127, 0, 1.564)
  tv.box(0, 0, -0.059, 0.526, 0.32, 0.079, ink)
  screen(tv, 1.027, 'Dolphin Bay', false)
  tv.box(0, -0.334, -0.028, 0.67, 0.046, 0.093, ink)
  const shelf = end.at(0.24 * s, 0.419)
  cabinet(shelf, 2.117, 0.567, 0.591, walnut)
  shelf.box(0, 0.592, 0, 2.185, 0.048, 0.637, walnut)
  shelf.box(-0.24, 0.668, 0, 0.467, 0.082, 0.29, ink)
  shelf.box(-0.24, 0.704, 0, 0.474, 0.025, 0.297, trim)
  shelf.box(-0.051, 0.674, 0.147, 0.036, 0.014, 0.007, 'glow #edbd84')
  for (const i of [0, 1, 2, 3])
    book(shelf.at(0.556, 0.018, 0.031 * i, 0.616 + i * 0.035), 0.187, i % 2 ? '#503635' : '#735442', 0.034)
  const outer = f.at(-s * (w / 2 - 0.256), -d / 2 + 0.279)
  outer.box(0, H / 2, 0, 0.463, H, 0.488, 'brick #c7a168')
  outer.box(0, 0.063, 0, 0.498, 0.126, 0.508, trim)
  outer.block(0, 0, 0.47, 0.488, H)
  const club = f.at(-0.423 * s, -0.019, s * half)
  for (const k of [-1, 1]) {
    sofa(club.at(k * 0.516, 0), 0.967, 'dots #83855c')
    const q = club.at(k * 1.314, 0)
    q.box(0, 0.25, 0, 0.527, 0.492, 0.821, walnut)
    q.box(0, 0.512, 0, 0.559, 0.042, 0.858, 'oak #884a33')
    q.block(0, 0, 0.538, 0.859, 0.528)
    if (k === 1) book(q.at(-0.03, 0.122, -0.131, 0.535))
  }
  const group = f.at(-s * (w / 2 - 0.659), 0.073, s * half)
  table(group, 1.734, 0.793, 0.743, paper)
  for (const k of [-1, 1]) chair(group.at(k * 1.023, 0.063, -k * half + 0.039), '#59707c')
  book(group.at(0.227, 0.039, 0.061, 0.747))
  cup(group.at(-0.516, -0.062, 0, 0.746), '#29486e')
  for (const z of [-1.286, 1.156]) {
    f.box(0, H - 0.049, z, w - 0.391, 0.099, 0.244, trim)
    for (const x of [-1.424, 0, 1.424]) {
      f.cyl(x, H - 0.101, z, 0.155, 0.042, steel)
      f.cyl(x, H - 0.128, z, 0.123, 0.017, 'glow #fff0cb')
      f.light(x, H - 0.168, z, 2.772, 0.953)
    }
  }
  f.target(0.246 * s, d / 2 - 0.465, Math.PI - 0.034 * s, 0.143)
}
export function towerBay(f, w, d, H) {
  const study = f.room.id.endsWith('alcove')
  const high = f.model.floor.label === '2'
  if (study) {
    const q = f.at(0.216, 0.522, -half)
    table(q, 1.61, 0.517, 0.757, maple)
    chair(q.at(0.29, 0.435, Math.PI - 0.037), '#2c4d5f')
    book(q.at(-0.341, 0.032, 0.059, 0.759), 0.209)
    f.target(-0.128, -0.983, 0.749, 0.176)
  } else {
    for (const k of [-1, 1]) {
      const u = f.at(w / 2 - 0.101, k * (d * 0.25 + (high ? 0.38 : -0.44)), -half)
      u.box(0, high ? 1.533 : 2.533, 0, 0.849, 0.049, 0.086, trim)
    }
    f.target(-0.202, 0.269, half + 0.059, 0.23)
  }
  lineLight(f.at(0, 0, half), 1.626, H, 0.103)
}
function mailboxes(q) {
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
export function tower(f, w, d, H) {
  const level = f.model.floor.label
  const lower = level === 'B2'
  const upper = level === '3'
  returnStair(f.at(-1.879, -3.331, -half), {
    w: 2.821,
    travel: 3.003,
    land: 1.287,
    steps: 11,
    metal: 'metal #42474b',
    panel: 'mesh #606264',
    tread: 'stone #948f80',
  })
  const lift = f.at(-w / 2 + 0.261, -3.711, half)
  elevator(lift, level)
  // The narrow front lites, switchback and lift keep their position at
  // every stop while the reading bay projects only at levels 1 and 2.
  for (const k of [-1, 1]) {
    const p = f.at(-w / 2 + 0.196, k * 1.998)
    p.box(0, H / 2, 0, 0.274, H, 0.845, 'brick #d5ab72')
    p.block(0, 0, 0.274, 0.845, H)
  }
  const line = d / 2 - 0.217
  const south = f.at(0, line, Math.PI)
  for (let i = 0; i < 6; i++) south.box((i - 2.5) * 1.487, H / 2, 0, 1.481, H, 0.147, 'oak #b47b40')
  const mailbox = level === '1'
  const titleHeight = mailbox ? 2.672 : 2.031
  south.label(0, titleHeight, 0.085, 4.311, 0.515, 'STUDENT CENTER', null, '#fff4e1')
  if (mailbox) mailboxes(south.at(0, 0.323))
  else {
    south.label(
      0,
      1.427,
      0.088,
      3.998,
      0.241,
      lower ? 'DOLPHIN BAY   /   SUGG LIBRARY' : 'NICHOLS HALL   /   FARIS HALL',
      null,
      '#fdf3db',
    )
    for (const k of [-1, 1]) sofa(south.at(1.463 * k, 0.561), 2.238, 'fabric #44585b')
  }
  for (const s of [-1, 1]) planter(south.at(s * 3.689, 0.956), 1.39, s + 11)
  for (const z of [-1.222, 1.239, 3.363]) lineLight(f.at(0, z), 6.91, H, upper ? 0.797 : 0.182)
  for (const x of [-2.967, 3.438]) lineLight(f.at(x, -3.442, half), 2.288, H, upper ? 0.777 : 0.196)
  if (lower) {
    const wall = f.at(-w * 0.5 + 0.147, 0.012, half)
    print(wall.at(-3.044, 0, 0, 1.671), 2.121, 1.348, 5)
    wall.label(0, 1.61, 0.024, 2.98, 0.567, 'Dining & Library   ↗', '#22445a', '#fee6a3')
    f.target(2.964, 0.142, -half - 0.588, 0.031)
  } else {
    if (upper) {
      for (const z of [-4.833, -1.721, 1.717, 4.831]) f.box(0, H - 0.089, z, w, 0.18, 0.133, trim)
    }
    f.target(-3.419, 0.207, half - 0.146, -0.041)
  }
}
