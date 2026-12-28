import { mounted } from './mounts.js'
import { half, sequence } from './model.js'
import {
  chair,
  steel,
  ink,
  computer,
  cabinet,
  cup,
  book,
  print,
  screen,
  planter,
  lineLight,
} from './furniture.js'
import {
  plan,
  bronze,
  black,
  linen,
  pearl,
  led,
  downlight,
  raft,
  battens,
  conferenceTable,
  brochures,
  vista,
} from './admin-fixtures.js'

const pi = Math.PI
// Shared desk. The face of the screen looks in the +Z direction.
export function worktop(f, dark = false) {
  const w = 1.58,
    h = 0.749
  const wood = dark ? 'oak #a87a55' : linen
  f.box(0, h - 0.022, 0, w, 0.044, 0.741, wood)
  f.box(0, h - 0.058, 0, w - 0.036, 0.033, 0.699, steel)
  f.box(0, 0.451, -0.307, w - 0.092, 0.514, 0.054, wood)
  for (const s of [-1, 1]) {
    const g = f.at(s * 0.728, 0)
    g.box(0, 0.358, 0, 0.054, 0.629, 0.458, black)
    g.box(0, 0.035, 0, 0.071, 0.06, 0.679, steel)
  }
  const pedestal = f.at(-0.471, 0.028)
  pedestal.box(0, 0.347, 0, 0.361, 0.69, 0.524, '#444643')
  for (let j = 0; j < 3; j++) {
    const y = 0.146 + j * 0.198
    pedestal.box(0, y, 0.258, 0.356, 0.188, 0.041, 'metal #c1c2ba')
    pedestal.box(0, y + 0.057, 0.29, 0.204, 0.024, 0.021, '#444544')
  }
  f.block(0, 0, w, 0.741, h)
  computer(f.at(0.119, -0.159, -0.069, h), 'ASMSA', dark)
  book(f.at(-0.539, 0.116, 0.116, h), 0.156, '#255568', 0.013, 0.227)
  cup(f.at(0.658, -0.169, 0, h), dark ? '#b77b52' : '#38596a')
  f.shade(0, 0, w - 0.089, 0.631, 0.41)
  chair(f.at(0.148, 0.73, pi - 0.117), '#333c41', 'office')
}

export function board(f, w, d, H) {
  const top = f.at(0, 0, half)
  conferenceTable(top, 4.122, 1.868, 4, false)
  for (const s of [-1, 1])
    for (const x of [-0.456, 0.456]) chair(f.at(x, 2.455 * s, s > 0 ? pi : 0), '#313d43', 'office')
  const rear = f.at(0, -d / 2 + 0.146)
  battens(rear, 5.677, H)
  screen(rear.at(0, 0.123, 0, 1.84), 2.899, 'Board room')
  rear.box(0, 0.916, 0.032, 0.334, 0.046, 0.193, ink)
  rear.box(0, 0.916, 0.129, 0.885, 0.065, 0.076, ink)
  rear.cylinder(0, 0.913, 0.183, 0.049, 0.034, 0.049, '#628490', 0, half)
  cabinet(rear.at(0, 0.354), 3.094, 0.482, 0.642, linen)
  for (const s of [-1, 1]) {
    planter(rear.at(2.438 * s, 0.529), 1.684, 4 + s)
    const at = f.at(s * (w / 2 - 0.132), -0.856, -s * half)
    for (const i of s < 0 ? [0.353, 1.354] : [-1, 0, 1])
      print(at.at(i * 1.469, 0, 0, 1.658), 1.245, 0.928, Math.round(i) + 4 + (s < 0 ? 5 : 0))
    for (const z of [-2.501, 0.028, 2.551]) downlight(f.at(2.955 * s, z), H)
  }
  const bar = f.at(-0.424, d / 2 - 0.441, pi)
  cabinet(bar, 3.641, 0.555, 0.93, linen)
  const set = bar.at(0, 0.008, 0, 0.93)
  for (const s of [-1, 1]) {
    const t = set.at(s * 0.57, -0.061)
    t.cyl(0, 0.164, 0, 0.173, 0.327, steel)
    t.cyl(0, 0.337, 0, 0.151, 0.049, ink)
    t.cyl(0, 0.381, 0, 0.06, 0.049, ink)
    t.box(0.118, 0.207, 0, 0.086, 0.154, 0.071, ink)
  }
  for (let j = 0; j < 3; j++) cup(set.at(-0.171 + 0.184 * j, 0.109))
  planter(set.at(1.442, 0), 0.633)
  brochures(set.at(-1.417, 0))
  vista(bar.at(0, -0.318, 0, 1.921), 2.606, 1.016, true)
  raft(f, 3.651, 5.321, H)
  for (const s of [-1, 1]) lineLight(f.at(s * 0.722, 0, half), 3.682, H, 0.917)
  f.target(w / 2 - 0.956, d / 2 - 0.926, pi + 0.74, 0.209)
}

function corridorLights(f, x1, x2, z, H, n) {
  const length = x2 - x1
  const q = plan(f, (x1 + x2) / 2, z)
  q.box(0, H - 0.028, 0, length, 0.057, 0.317, black)
  const width = Math.min(2.101, length / n - 0.158)
  const extent = (length - width) / 2 - 0.076
  sequence(-extent, extent, n, (x) => {
    q.box(x, H - 0.059, 0, width, 0.022, 0.107, led)
    q.light(x, H - 0.17, 0, 3.329, 0.964)
  })
}

export function gallery(f, H, low) {
  if (low) {
    corridorLights(f, -10.774, 1.286, 0.119, H, 5)
    const feature = plan(f, -5.249, 0.819, pi)
    battens(feature, 4.672, H)
    vista(feature.at(0, 0.098, 0, 1.723), 2.975, 1.112)
    print(plan(f, -1.956, 0.819, pi).at(0, 0, 0, 1.622), 1.22, 0.931, 7)
    plan(f, -10.699, 0.09).target(0, 0, half - 0.052, 0.103)
    return
  }
  const upper = f.model.floor.label === '3'
  // The upper drawing adds a third workstation in the gap between
  // the last two doors. The north half of the gallery stays clear.
  const stations = upper ? [-5.022, -1.151, 1.788] : [-5.022, -1.151]
  for (const x of stations) {
    worktop(plan(f, x, 2.057, pi), x === stations[1])
    const wall = mounted(plan(f, x, 2.476, pi), 0.0235)
    wall.box(0, 1.26, 0, 1.56, 1.582, 0.047, 'fabric #728584')
    wall.box(0, 2.052, 0.026, 1.59, 0.041, 0.065, bronze)
    wall.box(0, 1.268, 0.028, 1.59, 0.033, 0.044, steel)
    wall.box(0, 1.924, 0.042, 1.496, 0.045, 0.074, black)
    wall.box(0, 1.899, 0.043, 1.412, 0.013, 0.053, led)
  }
  if (!upper) {
    const far = plan(f, 5.748, 1.314, -half)
    for (const s of [-1, 1]) chair(far.at(s * 0.389, 0.48, -s * 0.127), '#395461', 'soft')
    print(far.at(0, 0.107, 0, 1.689), 1.224, 0.939, 11)
    const oakWall = plan(f, 1.788, 2.476, pi)
    battens(oakWall, 1.552, H)
    print(oakWall.at(0, 0.071, 0, 1.662), 1.107, 1.206, 6, 'wood')
  } else {
    print(plan(f, 5.636, 0.114, -half).at(0, 0, 0, 1.689), 1.224, 0.939, 11)
  }
  const lowEnd = plan(f, 4.878, 2.476, pi)
  print(lowEnd.at(0, 0, 0, 1.611), 1.179, 0.879, upper ? 4 : 8)
  const turn = plan(f, -8.637, -2.092)
  downlight(turn, H)
  corridorLights(f, -9.142, 5.246, 0.293, H, 5)
  plan(f, -8.497, 0.303).target(0, 0, half - 0.079, 0.119)
}

export function courtGallery(f, H) {
  const g = plan(f, -9.546, -4.091)
  lineLight(g, 2.502, H, 0.234)
  const sign = mounted(plan(f, -10.469, -3.384, pi), 0.021)
  sign.box(0, 1.623, 0, 1.225, 0.371, 0.042, '#20435b')
  sign.label(
    0,
    1.623,
    0.023,
    1.121,
    0.287,
    f.model.floor.label === '3' ? 'Offices    →' : 'Admissions    →',
    null,
  )
  const end = plan(f, -7.741, -4.086, -half)
  print(end.at(0, 0, 0, 1.626), 1.116, 0.831, 6)
  g.target(-1.154, 0.107, half + 0.061, 0.119)
}

export function admissions(f, H) {
  // The large window beside the exterior stair looks across the long
  // meeting table. On the opposite side a desk and a pair of seats face
  // the lower stepped window towards Pine Street.
  const meeting = plan(f, 9.083, -2.785)
  conferenceTable(meeting, 3.304, 1.34, 3)
  raft(meeting, 3.867, 1.959, H)
  lineLight(meeting, 2.649, H, 0.729)
  const wall = plan(f, 5.862, -3.178, half)
  battens(wall, 2.59, H)
  screen(wall.at(0, 0.104, 0, 1.689), 1.837, 'Admissions')
  const counter = plan(f, 10.473, 0.757, half)
  worktop(counter, true)
  for (const s of [-1, 1]) chair(counter.at(s * 0.419, -0.847, 0), '#36576a', 'soft')
  const credenza = plan(f, 12.032, 0.473, -half)
  cabinet(credenza, 2.475, 0.49, 0.885, linen)
  print(credenza.at(0, -0.278, 0, 1.767), 1.4, 0.88, 7)
  planter(credenza.at(-0.823, 0, 0, 0.885), 0.534)
  brochures(credenza.at(0.647, 0, 0, 0.885))
  const g = plan(f, 9.972, 3.48, pi)
  for (const s of [-1, 1]) chair(g.at(s * 0.854, 0, -s * 0.406), '#294459', 'soft')
  g.cyl(0, 0.453, 0.039, 0.716, 0.052, pearl)
  g.cyl(0, 0.225, 0.039, 0.233, 0.431, steel)
  g.cyl(0, 0.046, 0.039, 0.45, 0.062, black)
  g.block(0, 0.039, 0.699, 0.688, 0.48)
  planter(g.at(0, 0.039, 0, 0.479), 0.394)
  planter(plan(f, 6.472, 3.377), 1.728, 3)
  for (const x of [7.235, 10.648]) downlight(plan(f, x, 2.201), H)
  plan(f, 6.626, 1.742).target(0, 0, pi - 0.699, 0.18)
}
