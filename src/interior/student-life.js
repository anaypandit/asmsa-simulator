// First-floor public rooms. Room names follow published programs.
// The counters, office partitions, seating and point-of-arrival views
// tell the story of each space without names, records or real signage.
import { borrowedItems } from './office-shelves.js'
import { reception, mailTray } from './residential-life.js'
import { half } from './model.js'
import {
  book,
  cabinet,
  chair,
  cup,
  ink,
  maple,
  navy,
  paper,
  planter,
  print,
  screen,
  sofa,
  stacks,
  steel,
  table,
} from './furniture.js'
import { sink } from './teach-details.js'
import { brochures } from './admin-fixtures.js'
import { worktop } from './admin-meetings.js'
import { mailboxes } from './residence-tower.js'
import { rack, tub } from './workshop-fixtures.js'
import { toilet, vanitySink } from './bath-fixtures.js'
import { towels } from './student-laundry.js'
const oak = 'oak #ad784e',
  jade = 'fabric #526b66',
  charcoal = 'metal #575f62'
const tile = 'stone #ded5c4'
const pi = Math.PI

function stripBoard(g, w = 1.867) {
  g.box(0, 0, 0, w, 0.961, 0.045, 'oak #754c35')
  g.box(0, 0, 0.023, w - 0.063, 0.887, 0.009, 'fabric #405f65')
  g.box(0, 0, -0.031, w - 0.083, 0.777, 0.075, ink)
  const count = Math.max(3, Math.round(w / 0.388))
  for (let i = 0; i < count; i++) {
    const tone = [paper, '#eace93', '#aac6be', '#ece0b6'][i % 4]
    const q = g.at(w * ((i + 0.5) / count - 0.5), 0.03, 0.0, 0.032 * (1 - (i % 3)))
    q.box(0, 0, 0, 0.305, 0.404, 0.006, tone, 0, 0, i * 0.019 - 0.056)
    q.box(0, 0.11, 0.006, 0.21, 0.044, 0.005, navy)
    for (let j = 0; j < 4; j++)
      q.box(-0.015, 0.048 - j * 0.047, 0.005, 0.212 - 0.017 * j, 0.011, 0.005, ink)
    q.ball(0, 0.173, 0.009, 0.021, 0.021, 0.023, '#a8544a')
  }
}
function supply(f, w, d) {
  rack(f.at(-w * 0.5 + 0.494, 0, half), d - 0.393, 0.689, 'boxes')
  rack(f.at(w * 0.5 - 0.489, 0, -half), d - 0.544, 0.646, 'bins', false)
  f.target(0.123, d / 2 - 0.45, pi - 0.215, 0.239)
}
function wash(f, w, d) {
  const x = w / 2,
    z = d / 2
  // The first bay has a low window right behind the standard
  // fixture position. Use the solid return for its mirror instead.
  vanitySink(f.room.windows ? f.at(-x + 0.391, -z + 1.047, half) : f.at(-x + 0.591, -z + 0.391))
  toilet(f.at(x - 0.652, -z + 0.444))
  const rail = f.at(x - 0.177, -z + 0.691, -half)
  rail.rod([-0.461, 0.846, 0], [0.437, 0.846, 0], 0.032, steel)
  for (const i of [-1, 1]) rail.rod([i * 0.402, 0.846, 0.0], [i * 0.402, 0.846, -0.104], 0.027, steel)
  const q = f.at(-x + 0.146, z - 0.932, half)
  q.soft(0, 1.286, 0, 0.326, 0.39, 0.147, paper)
  q.box(0, 1.177, 0.067, 0.223, 0.04, 0.034, ink)
  q.box(-0.013, 1.086, 0.092, 0.113, 0.171, 0.009, '#dad9cd', 0, 0.036)
  f.target(-0.103, z - 0.464, pi - 0.24, 0.346)
}
function cold(f, w, d, H) {
  rack(f.at(-w / 2 + 0.499, 0, half), d - 0.453, 0.722, 'bins', false)
  rack(f.at(w / 2 - 0.499, 0, -half), d - 0.453, 0.722, 'bins', false)
  const q = f.at(0, -d / 2 + 0.308)
  q.box(0, H - 0.358, -0.142, 1.29, 0.375, 0.213, charcoal)
  q.box(0, H - 0.358, 0, 1.389, 0.445, 0.385, tile)
  for (const side of [-1, 1]) {
    const c = q.at(side * 0.336, 0.198)
    c.cylinder(0, H - 0.346, 0, 0.367, 0.048, 0.367, charcoal, 0, half)
    for (let j = 0; j < 5; j++)
      c.cylinder(
        0,
        H - 0.346,
        0.026,
        0.335 - 0.06 * j,
        0.013,
        0.335 - 0.06 * j,
        j % 2 ? charcoal : steel,
        0,
        half,
      )
    for (let j = -2; j <= 2; j++) c.box(0, H - 0.346 + 0.054 * j, 0.039, 0.231, 0.01, 0.012, charcoal)
  }
  f.target(-0.199, d / 2 - 0.547, pi - 0.372, 0.122)
}
function kitchenHall(f, w, d) {
  stripBoard(f.at(-w / 2 + 0.111, -0.16, half, 1.594), 1.698)
  f.target(-w / 2 + 1.082, d / 2 - 0.525, half + 0.355, 0.098)
}
function smallOffice(f, w, d) {
  worktop(f.at(0.306, -d / 2 + 0.502), true)
  stripBoard(f.at(0.181, -d / 2 + 0.108, 0, 1.706))
  stacks(f.at(w / 2 - 0.304, 0.235, -half), 1.429, 1.45, 4)
  f.target(-0.617, d / 2 - 0.48, pi - 0.457, 0.207)
}
function office(f, w, d) {
  const x = w / 2,
    z = d / 2
  f.box(0, 3.284, 0, w - 0.123, 0.765, d - 0.128, 'plaster #edebe2')
  f.block(0, 0, w - 0.123, d - 0.128, 3.676, 0, 2.9, 'soffit')
  for (const u of [-1.169, 0.983])
    for (const v of [-1.356, 0.961]) {
      f.box(u, 2.895, v, 1.231, 0.042, 0.616, 'brushed #b5b4ae')
      f.box(u, 2.871, v, 1.177, 0.014, 0.569, 'glow #fffefa')
      f.light(u, 2.801, v, 3.411, 1.273, '#fffcf4')
    }
  worktop(f.at(0.326, -0.564, pi), true)
  mailTray(f.at(-x + 0.554, -0.576, pi))
  f.light(-x + 0.843, 1.923, -1.163, 1.844, 1.515, '#ffe0a7', true)
  borrowedItems(f.at(x - 0.889, -z + 0.391, pi))
  // A warm panel and a light notice are visible through the glass.
  // The view does not resolve whether this is a cabinet or a door.
  const notice = f.at(0.405, z - 0.107, pi)
  notice.box(0, 1.165, 0, 1.292, 2.196, 0.074, 'oak #be894d')
  notice.box(0, 1.158, 0.04, 1.214, 2.14, 0.014, 'oak #cb9253')
  notice.box(0.088, 1.591, 0.051, 0.51, 0.769, 0.009, paper)
  notice.box(0.091, 1.776, 0.058, 0.38, 0.141, 0.002, '#b4c8cf')
  for (let k = 0; k < 6; k++) {
    const len = [0.22, 0.251, 0.309, 0.198, 0.321, 0.146][k]
    notice.box(-0.082 + len / 2, 1.598 - 0.034 * k, 0.056, len, 0.006, 0.002, '#77786d')
  }
  notice.box(0.075, 2.006, 0.059, 0.184, 0.039, 0.016, steel)
  notice.box(-0.452, 0.946, 0.067, 0.058, 0.112, 0.044, steel)
  notice.rod([-0.469, 0.951, 0.103], [-0.312, 0.951, 0.103], 0.023, steel)
  notice.box(-0.448, 0.954, 0.085, 0.032, 0.035, 0.041, steel)
  notice.block(0, 0, 1.299, 0.137, 2.27)
  f.light(0.342, 2.456, z - 0.937, 3.748, 1.6, '#fffdfa')
  stripBoard(f.at(-1.382, z - 0.138, pi, 1.781), 1.216)
  // Move the plant back from the glazed office wall. The tour
  // shows open shelving in the foreground.
  planter(f.at(-x + 0.843, z - 0.423), 1.215, 2)
  f.light(0.181, 2.546, -1.56, 4.263, 2.641, '#fffefa')
  for (const i of [-1, 1]) chair(f.at(i * 0.523 + 0.398, 0.361, pi + 0.112 * i), '#4d5b5a')
  stacks(f.at(-x + 0.297, 0.91, half), 2.335, 1.708, 4)
  planter(f.at(x - 0.53, z - 0.588), 1.406, 3)
  f.target(-x + 1.323, z - 0.542, pi - 0.355, 0.219)
}
function waiting(f, w, d) {
  const x = w / 2,
    z = d / 2
  const couch = f.at(-0.212, z - 0.599, pi)
  sofa(couch, 2.38, jade)
  print(couch.at(0, -0.507, 0, 1.666), 1.513, 0.846, 1)
  const q = f.at(0.507, -z + 0.495)
  cabinet(q, 2.736, 0.702, 0.914, oak)
  stripBoard(q.at(0.064, -0.371, 0, 1.792))
  brochures(q.at(-0.743, 0.074, 0, 0.912))
  for (let i = 0; i < 3; i++) book(q.at(0.21, 0.07, 0.117 * i, 0.917 + i * 0.039), 0.224, '#547a87', 0.038)
  const end = f.at(-x + 0.632, z - 0.628)
  table(end, 0.55, 0.55, 0.531, maple, true)
  book(end.at(0.027, 0.062, 0.245, 0.535), 0.227, navy)
  planter(f.at(-x + 0.619, -z + 0.642), 1.343)
  f.target(-x + 0.487, -0.028, half - 0.268, 0.127)
}
function nurse(f, w, d, H) {
  const x = w / 2,
    z = d / 2
  const cot = f.at(x - 1.481, z - 0.796, pi)
  for (let i of [-1, 1])
    for (let j of [-1, 1]) cot.box(i * 0.873, 0.248, j * 0.301, 0.086, 0.486, 0.091, steel)
  cot.box(0, 0.416, 0, 1.898, 0.363, 0.721, 'oak #b18867')
  for (const i of [-1, 1]) {
    cot.box(i * 0.459, 0.428, 0.366, 0.896, 0.288, 0.041, tile)
    cot.box(i * 0.459, 0.517, 0.398, 0.143, 0.024, 0.019, steel)
  }
  cot.soft(0, 0.656, 0, 2.016, 0.168, 0.824, 'fabric #65888b')
  cot.soft(-0.721, 0.778, 0.004, 0.46, 0.138, 0.637, 'fabric #eae9de', 0, 0, 0.096)
  cot.soft(0.21, 0.747, 0, 0.947, 0.023, 0.646, 'fabric #e6e7db')
  cot.block(0, 0, 2.015, 0.839, 0.836)
  // A folded curtain on a suspended track and a wall light.
  const rail = cot.at(0.046, 0.883)
  rail.rod([-1.28, H - 0.272, 0], [1.313, H - 0.272, 0], 0.039, steel)
  for (const i of [-1, 0, 1]) rail.rod([i * 1.209, H - 0.272, 0], [i * 1.209, H, 0], 0.021, steel)
  for (let j = 0; j < 10; j++) {
    const u = -1.149 + j * 0.056
    rail.rod([u, H - 0.28, 0], [u, H - 0.459, 0], 0.009, steel)
    rail.soft(u, (H - 0.183) / 2, j % 2 ? 0.014 : -0.014, 0.069, H - 1.182, 0.158, 'fabric #e1dcc9')
    rail.box(u, H - 0.574, 0, 0.072, 0.305, 0.028, 'mesh #bdbbae')
  }
  rail.block(-0.899, 0, 0.606, 0.171, H - 0.263, 0, 0.321)
  const q = cot.at(0, -0.682)
  q.box(0, 1.906, 0, 1.307, 0.145, 0.122, steel)
  q.box(0, 1.869, 0.049, 1.246, 0.069, 0.083, 'glow #fffaed')
  q.light(0, 1.696, 0.37, 1.986, 0.487)
  const station = f.at(x - 1.845, -z - 0.867)
  cabinet(station, 3.11, 0.763, 0.903, paper)
  sink(station.at(0.358, 0.056, 0, 0.903))
  towels(station.at(-0.763, 0.051, 0.122, 0.906), 3)
  for (let i = 0; i < 3; i++) {
    const c = station.at(-0.677 + i * 0.583, -0.288)
    c.box(0, 1.974, 0, 0.578, 0.827, 0.277, tile)
    c.box(0, 1.974, 0.139, 0.563, 0.813, 0.033, paper)
    c.box(0.196, 1.678, 0.173, 0.076, 0.027, 0.042, steel)
  }
  worktop(f.at(-x + 1.208, -z + 0.552))
  // Allow a full turn past the open door. The corner of the sink
  // cabinet used to leave a gap a fraction narrower than the player.
  const cabinetSide = f.at(-x + 1.768, z - 0.434, pi)
  cabinet(cabinetSide, 1.923, 0.572, 0.928, paper)
  tub(cabinetSide.at(0.291, 0.042, 0, 0.927), 0.332, 0.319, 0.215)
  stripBoard(cabinetSide.at(0, -0.322, 0, 1.708))
  f.target(-x + 0.702, -0.042, half - 0.103, 0.134)
}

function post(f, w, d) {
  const x = w / 2,
    z = d / 2
  const row = f.at(0.201, -z + 0.36)
  row.box(0, 1.236, -0.234, 5.636, 1.854, 0.123, charcoal)
  mailboxes(row)
  row.box(0, 2.431, -0.219, 2.742, 0.393, 0.146, oak)
  row.label(0, 2.429, -0.144, 2.356, 0.293, 'Student mail', null, navy, 0, true)
  row.box(0, 2.178, 0.042, 5.822, 0.063, 0.469, 'oak #895e3b')
  row.box(0, 2.14, 0.193, 5.532, 0.014, 0.049, 'glow #fff9da')
  for (const s of [-1, 1]) {
    row.light(1.394 * s, 2.117, 0.46, 2.153, 0.409)
    row.box(2.869 * s, 1.235, 0.04, 0.085, 1.878, 0.469, oak)
  }
  const wall = f.at(-0.943, z - 0.474, pi)
  cabinet(wall, 2.848, 0.665, 0.918, oak)
  stripBoard(wall.at(0.05, -0.344, 0, 1.717), 2.437)
  brochures(wall.at(0.636, 0.05, 0, 0.917))
  book(wall.at(-0.513, 0.072, 0.096, 0.922), 0.216, navy)
  // A generic cash machine. The handbook confirms an ATM in this
  // building but does not specify its location.
  const atm = f.at(x - 0.634, -0.94, -half)
  atm.box(0, 0.859, 0, 0.78, 1.718, 0.851, charcoal)
  atm.box(0, 1.249, 0.422, 0.708, 0.818, 0.044, steel)
  atm.box(0, 1.325, 0.449, 0.467, 0.307, 0.034, ink)
  atm.box(0, 1.329, 0.468, 0.412, 0.274, 0.012, navy)
  atm.label(0, 1.353, 0.475, 0.22, 0.085, 'ATM', null, paper)
  atm.box(0, 0.907, 0.506, 0.646, 0.058, 0.221, charcoal)
  atm.box(0, 0.707, 0.432, 0.421, 0.073, 0.056, ink)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++)
      atm.box((i - 1) * 0.05, 0.942, 0.476 + j * 0.037, 0.039, 0.014, 0.027, steel)
  atm.block(0, 0.068, 0.787, 1.02, 1.733)
  f.target(-x + 0.566, 0.547, half + 0.512, 0.091)
}
function lounge(f, w, d, H) {
  const x = w / 2,
    z = d / 2
  const wall = f.at(0, -z + 0.191)
  wall.box(0, H * 0.5, 0, w - 0.189, H - 0.03, 0.149, 'plaster #506266')
  wall.box(0, 1.584, 0.106, 1.027, 0.692, 0.128, ink)
  screen(wall.at(0, 0.179, 0, 1.584), 2.311, 'ASMSA', false)
  cabinet(wall.at(0, 0.476), 2.868, 0.616, 0.574, oak)
  wall.box(0, 0.622, 0.537, 0.566, 0.104, 0.322, ink)
  wall.box(0, 0.651, 0.699, 0.419, 0.011, 0.012, steel)
  for (const s of [-1, 1]) planter(wall.at(s * (x - 0.663), 0.521), 1.354, s + 5)
  const seat = f.at(0.32, -z + 3.513, pi)
  sofa(seat, 2.487, 'dots #416266')
  table(seat.at(0.031, 1.126), 1.516, 0.658, 0.449, oak)
  book(seat.at(0.367, 1.139, 0.044, 0.452), 0.211, navy)
  const t = f.at(0.064, 2.379)
  table(t, 3.418, 1.069, 0.751, paper)
  for (const s of [-1, 1])
    for (const v of [-1.216, -0.407, 0.407, 1.216])
      chair(t.at(v, s * 0.832, s > 0 ? pi : 0), v * s > 0 ? '#436076' : '#51675f')
  for (const s of [-1, 1]) {
    book(t.at(-s * 1.212, 0.043, 0.2 * s, 0.755), 0.248, s > 0 ? navy : '#a67e49')
    cup(t.at(s * 0.533, -0.099, 0, 0.754), '#af8662')
  }
  stripBoard(f.at(-x + 0.115, 1.836, half, 1.647), 1.706)
  stacks(f.at(0, z - 0.321, pi), w - 0.612, 1.524, 4)
  print(f.at(0, z - 0.114, pi, 2.101), 1.491, 0.778, 4)
  f.target(-x + 0.521, 0.021, half + 0.836, 0.19)
}
function club(f, w, d) {
  const x = w / 2,
    z = d / 2
  const top = f.at(0.094, -0.211)
  table(top, 2.807, 1.179, 0.747, maple)
  for (const s of [-1, 1])
    for (const i of [-1, 0, 1])
      chair(top.at(i * 0.842, s * 0.884, s > 0 ? pi : 0), i * s > 0 ? '#596e75' : '#94774f')
  const chess = top.at(-0.584, 0.03, 0.057, 0.748)
  chess.box(0, 0.015, 0, 0.641, 0.031, 0.641, oak)
  for (let i = -3.5; i < 4; i++)
    for (let j = -3.5; j < 4; j++) {
      const square = chess.at(i * 0.073, j * 0.073)
      square.box(0, 0.032, 0, 0.073, 0.006, 0.073, (i + j) % 2 ? '#b5916c' : '#ecdec3')
      if (Math.abs(j) < 2.5) continue
      const color = j > 0 ? '#e6d6b2' : '#4b3222'
      const h = Math.abs(j) < 3 ? 0.06 : 0.075 + 0.006 * (3.5 - Math.abs(i))
      square.cyl(0, 0.044, 0, 0.049, 0.019, color)
      square.cyl(0, 0.052 + h * 0.245, 0, 0.026, h * 0.61, color)
      square.ball(0, 0.035 + h, 0, 0.037, 0.042, 0.037, color)
    }
  cup(top.at(0.996, -0.132, 0, 0.749), '#765f44')
  book(top.at(0.594, 0.23, 0.382, 0.748), 0.251, navy)
  stacks(f.at(0.172, z - 0.295, pi), 3.95, 1.371, 4)
  stripBoard(f.at(0.173, z - 0.111, pi, 2.031), 2.277)
  planter(f.at(-x + 0.6, z - 0.652), 1.683)
  const q = f.at(0.977, -z + 0.103)
  q.box(0, 1.53, 0, 2.516, 1.223, 0.071, steel)
  q.box(0, 1.538, 0.035, 2.424, 1.118, 0.014, 'glaze #e3e5e3')
  q.box(0, 0.943, 0.111, 2.406, 0.037, 0.163, 'metal #8f9597')
  for (const i of [-1, 0, 1]) q.box(i * 0.17, 0.982, 0.111, 0.144, 0.035, 0.024, i ? navy : '#7c3d37')
  print(f.at(-x + 0.091, -0.647, half, 1.626), 1.201, 0.883, 5)
  f.target(-x + 0.672, -z + 0.686, 0.684, 0.245)
}
export const lifeFixtures = {
  supply,
  wash,
  cold,
  kitchenHall,
  smallOffice,
  reception,
  office,
  waiting,
  nurse,
  post,
  lounge,
  club,
}
