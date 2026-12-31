// Two offices share a party wall. The desk returns face the street
// windows and meet a work surface parallel to the shared wall. Placement
// follows the revised upper-floor diagram in the school's 2024 PDF.
import { plan, black, linen, downlight } from './admin-fixtures.js'
import { lineLight, book, chair, cup, screen, table, steel, planter, print } from './furniture.js'
import { chair as taskChair, controls, wire } from './desktop.js'
import { half } from './model.js'

const cloth = 'fabric #536675'
const edge = 'oak #997457'
const top = 0.746
function workstationScreen(f, s) {
  const shell = 'metal #3a4145'
  const rear = '#242b2e'
  const monitor = f.at(0.012 * s, -0.085, 0.061 * s)
  const y = 0.311
  monitor.soft(0, 0.009, 0, 0.253, 0.018, 0.163, shell)
  monitor.soft(0, 0.192, -0.073, 0.057, 0.359, 0.031, 'brushed #858888')
  monitor.box(0, 0.278, -0.045, 0.067, 0.081, 0.046, rear)
  screen(monitor.at(0, 0, 0, y), 0.538, 'ASMSA', true)
  // Narrow vents behind the raised case, hinge and cable loop.
  monitor.soft(0, y, -0.037, 0.243, 0.16, 0.017, shell)
  monitor.cylinder(0, y, -0.066, 0.053, 0.102, 0.053, rear, 0, 0, half)
  for (let i = -8; i <= 8; i++) monitor.box(i * 0.011, y + 0.103, -0.032, 0.004, 0.019, 0.002, '#161a1b')
  monitor.box(-0.177, y - 0.091, -0.032, 0.061, 0.015, 0.003, '#c1c1b8')
  monitor.cyl(0.071, 0.002, -0.186, 0.064, 0.004, black)
  wire(
    monitor,
    [
      [0.077, 0.251, -0.044],
      [0.064, 0.214, -0.061],
      [0.019, 0.15, -0.12],
      [0.044, 0.063, -0.162],
      [0.071, 0.002, -0.186],
    ],
    '#2d3033',
    0.006,
  )
  controls(f.at(-0.012, 0.229, -0.021 * s), steel, [0.238, 0.016, 0.098])
  f.soft(0.219, 0.001, 0.222, 0.213, 0.002, 0.242, 'rubber #566065', 0.024)
  // A few loose notes and a pen on the return.
  const q = f.at(-0.467 * s, -0.002, -0.046 * s)
  for (let i = 0; i < 3; i++)
    q.box(0.014 * i, 0.001 + i * 0.001, -0.006 * i, 0.205, 0.001, 0.256, '#eeeade', i * 0.031)
  q.rod([-0.048, 0.008, -0.057], [0.062, 0.008, 0.016], 0.009, '#334952')
  q.rod([0.062, 0.008, 0.016], [0.074, 0.008, 0.024], 0.006, steel)
}

function workstation(g, s) {
  const maple = 'oak #ceb289'
  function leaf(x, z, w, d) {
    g.box(s * x, top - 0.022, z, w, 0.044, d, maple)
    g.box(s * x, top - 0.049, z, w - 0.012, 0.011, d - 0.012, edge)
    g.block(s * x, z, w, d, top)
    g.shade(s * x, z, w - 0.063, d - 0.075, 0.28)
  }
  // The return ends at the long leaf. No overlapping tops at the bend.
  leaf(1.47, -2.45, 0.842, 1.82)
  leaf(0.588, -3.093, 0.922, 0.534)
  for (const x of [0.189, 1.819])
    for (const z of x < 1 ? [-3.266, -2.932] : [-3.266, -2.744, -1.631]) {
      g.box(s * x, 0.35, z, 0.044, 0.684, 0.046, black)
      g.cyl(s * x, 0.006, z, 0.047, 0.012, steel)
    }
  g.box(s * 1.801, 0.46, -2.45, 0.028, 0.423, 1.737, maple)
  g.box(s * 0.976, 0.46, -3.284, 1.613, 0.423, 0.034, maple)
  const front = g.at(s * 1.469, -2.411, -s * half)
  const cabinet = front.at(s * -0.607, 0.006)
  cabinet.box(0, 0.349, 0, 0.333, 0.676, 0.714, 'metal #535859')
  for (const y of [0.161, 0.437, 0.596]) {
    cabinet.box(0, y, 0.357, 0.33, y < 0.2 ? 0.284 : 0.143, 0.023, 'metal #bbbcb6')
    cabinet.box(0, y + 0.017, 0.375, 0.173, 0.017, 0.023, 'metal #565554')
  }
  front.box(-s * 0.622, 0.696, 0, 0.32, 0.022, 0.592, black)
  workstationScreen(front.at(0, 0, 0, top), s)
  book(front.at(-s * 0.69, 0.222, -0.04 * s, top), 0.218, '#394d50', 0.017, 0.291)
  book(front.at(-s * 0.691, 0.197, 0.027 * s, top + 0.017), 0.174, '#e3e1d7', 0.014, 0.232)
  cup(front.at(s * 0.475, -0.121, 0, top), '#495c6b')
  const side = g.at(s * 0.529, -3.104, 0, top)
  planter(side.at(s * -0.116, -0.026), 0.355, s < 0 ? 6 : 3)
  book(side.at(0.239 * s, 0.074, 0.095 * s), 0.173, '#ac7649', 0.025)
  taskChair(g.at(s * 0.609, -2.404, s * (half + 0.052)), false)
}

// A low upholstered chair turned diagonally into each room. Fat
// cushions stop short of the curtain wall even at their back corners.
function cornerSeat(f) {
  const piping = 'fabric #667987'
  for (const x of [-0.279, 0.279])
    for (const z of [-0.246, 0.246]) {
      f.box(x, 0.107, z, 0.046, 0.197, 0.049, edge)
      f.cyl(x, 0.006, z, 0.052, 0.012, black)
    }
  f.soft(0, 0.239, 0, 0.698, 0.181, 0.683, cloth)
  f.soft(0, 0.374, 0.054, 0.525, 0.133, 0.544, piping, 0, -0.036)
  f.soft(0, 0.62, -0.275, 0.694, 0.658, 0.153, cloth, 0, -0.119)
  f.soft(0, 0.648, -0.166, 0.49, 0.419, 0.103, piping, 0, -0.136)
  for (const x of [-0.299, 0.299]) {
    f.soft(x, 0.478, 0.035, 0.092, 0.321, 0.575, cloth)
    f.soft(x, 0.63, 0.035, 0.097, 0.026, 0.568, piping)
  }
  f.block(0, 0, 0.695, 0.687, 0.935)
  f.shade(0, 0, 0.677, 0.646, 0.49)
  f.seat(0.438, 'soft')
}

function coffee(f, s) {
  table(f, 0.836, 0.836, top, linen, true, false)
  f.block(0, 0, 0.642, 0.642, top)
  book(f.at(0.03, 0.048, 0.069 * s, top), 0.202, '#486562', 0.017, 0.265)
  book(f.at(0.012, 0.052, -0.039 * s, top + 0.017), 0.186, '#e7e6d8', 0.01, 0.25)
  cup(f.at(-0.239 * s, -0.073, 0, top), '#e6e4dc')
  for (let i = 0; i < 4; i++) {
    const q = f.at(0, 0, half * (i + 0.5)).at(0, -0.612)
    chair(q, i % 2 ? '#415669' : '#636d72', 'soft')
  }
}
export function upperOffice(f, H) {
  const right = f.room.id === 'director'
  const s = right ? 1 : -1
  const g = plan(f, right ? f.room.x0 : f.room.x1, 0)
  const w = f.room.x1 - f.room.x0
  // The later photo shows a side chair in front of the return
  // and the swivel chair closer to the exterior glazing on one side.
  const shift = right ? -1.02 : 0.098
  workstation(g.at(0, shift), s)
  if (right) chair(plan(f, 11.303, -2.546, -half - 0.046), '#8b9695', 'soft')
  // Original landscape studies on the two blank interior walls.
  const picture = g.at(0.183 * s, -1.576, s * half, 1.648)
  print(picture, 1.391, 0.911, right ? 8 : 5)
  print(g.at(s * (w - 0.209), -1.373, -s * half, 1.583), 0.794, 0.921, right ? 3 : 9)
  cornerSeat(g.at(s * (w - (right ? 0.848 : 0.695)), -4.223, (-s * half) / 2))
  coffee(g.at(s * (w - 0.985), 0.055), s)
  lineLight(g.at(1.481 * s, -2.414 + shift, half), 1.771, H, 0.173)
  downlight(g.at((w - 0.998) * s, -0.055), H)
  g.target(s * 0.758, 0.323, Math.PI - s * 0.443, 0.211)
}
