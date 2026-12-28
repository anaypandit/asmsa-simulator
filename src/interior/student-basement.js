import { mounted } from './mounts.js'
// Generic building-service furnishings for the partial lower level.
// Only the broad footprint and uses come from the diagram. No layouts
// of real equipment or operational systems are inferred here.
import { half, sequence } from './model.js'
import { steel, ink, paper, lineLight, cabinet, book } from './furniture.js'
import { rack, trolley, workTable, carton, tub } from './workshop-fixtures.js'
import { heater, receiver } from './academic-plant.js'
const charcoal = 'metal #454948'
const tin = 'metal #949d9e'
const plaster = 'plaster #e2ded6'

function trunk(f, d, H) {
  const top = H - 0.242
  f.box(0, top, 0, 0.466, 0.336, d - 0.178, tin)
  sequence(-d / 2 + 0.32, d / 2 - 0.32, Math.ceil(d / 1.6), (z, i) => {
    f.box(0, top, z, 0.511, 0.376, 0.046, 'metal #777f7e')
    if (i % 2 === 1) return
    for (const s of [-1, 1]) f.cyl(s * 0.271, H - 0.246, z, 0.013, 0.493, steel)
    f.box(0, top - 0.221, z, 0.607, 0.043, 0.044, steel)
  })
}
function passage(f, w, d, H) {
  const long = d > w
  const q = long ? f : f.at(0, 0, -half)
  const length = long ? d : w
  if (long) trunk(q.at(-0.596, 0), length, H)
  const count = Math.max(1, Math.round(length / 3.24))
  for (let i = 0; i < count; i++)
    lineLight(q.at(0.119, length * ((i + 0.5) / count - 0.5), half), 1.693, H, 0.209)
  if (long) {
    for (const s of [-1, 1]) {
      // The west bumper starts beyond the housekeeping door jamb.
      const q = mounted(f.at(s * (w / 2 - 0.104), s < 0 ? 0.879 : 0.122, -half * s), 0.012)
      q.box(0, 1.04, 0.006, 3.783, 0.155, 0.036, 'metal #686e65')
      for (const x of [-1.868, -0.934, 0, 0.934, 1.868]) q.box(x, 1.039, 0.032, 0.049, 0.167, 0.026, steel)
    }
  }
  f.target(0.064, long ? d / 2 - 1.594 : -0.026, long ? Math.PI - 0.027 : -half, 0.108)
}
function stores(f, w, d, H) {
  const x = w / 2,
    z = d / 2
  const narrow = w < 3
  rack(
    f.at(-x + 0.529, narrow ? -0.296 : 0.04, half),
    Math.min(narrow ? 4.615 : 3.298, d - 1.227),
    0.688,
    'bins',
  )
  if (!narrow) {
    rack(f.at(0, -z + 0.5), w - 0.361, 0.671, 'boxes')
    if (f.room.id === 'housekeeping') {
      rack(f.at(x - 0.536, 0.111, -half), 3.275, 0.659, 'bins', false)
      trolley(f.at(-0.931, 0.023, 0.077), true)
    } else {
      trolley(f.at(-0.804, -0.226, -0.047), true)
      cabinet(f.at(-1.913, z - 0.477, Math.PI), 1.578, 0.638, 0.869, tin)
    }
  }
  lineLight(f.at(0, 0, half), d - 1.983, H, 0.182)
  f.target(narrow ? 0.444 : 0.805, z - 0.824, Math.PI + 0.289, 0.207)
}
function side(f, w, d, H) {
  const x = w / 2,
    z = d / 2
  for (let j = -1; j <= 1; j++) {
    const p = f.at(x - 0.398, j * 1.096 - 0.535, -half)
    p.box(0, 1.111, 0, 1.027, 2.212, 0.546, 'metal #697579')
    p.box(0, 1.124, 0.261, 0.984, 2.116, 0.054, tin)
    p.box(0, 1.638, 0.292, 0.227, 0.116, 0.019, paper)
    p.box(-0.425, 1.153, 0.297, 0.042, 0.179, 0.027, ink)
    for (let t = 0; t < 10; t++) p.box(0, 0.381 + t * 0.028, 0.289, 0.577, 0.014, 0.017, ink)
    p.block(0, 0, 1.026, 0.589, 2.218)
  }
  trunk(f.at(x - 0.46, 0), d, H)
  lineLight(f.at(-0.269, 0, half), d * 0.568, H, 0.27)
  f.target(-0.379, z - 0.569, Math.PI - 0.259, 0.169)
}
function workroom(f, w, d, H) {
  const z = d / 2
  rack(f.at(0, -z + 0.532), w - 0.652, 0.677, 'bins')
  const bench = f.at(0.027, z - 0.859, Math.PI)
  workTable(bench, w - 0.722, 1.219)
  tub(bench.at(0.749, -0.227, 0, 0.855))
  carton(bench.at(-0.492, -0.167, 0.147, 0.854))
  book(bench.at(-0.361, 0.343, -0.204, 0.852), 0.257, '#78593b')
  const q = bench.at(0, -0.636, 0, 1.567)
  q.box(0, 0, -0.062, w - 0.682, 0.847, 0.188, charcoal)
  q.box(0, 0, 0, w - 0.615, 0.913, 0.047, 'oak #715b47')
  q.box(0, 0, 0.023, w - 0.694, 0.841, 0.032, plaster)
  for (let i = 0; i < 4; i++) {
    const page = q.at(i * 0.713 - 1.07, 0.048, 0.011)
    page.box(0, 0.069, 0, 0.435, 0.519, 0.022, paper)
    page.box(0, 0.249, 0.012, 0.327, 0.039, 0.004, '#4a686c')
    for (let j = 0; j < 5; j++) page.box(0, 0.163 - 0.046 * j, 0.012, 0.333, 0.006, 0.004, tin)
  }
  for (const s of [-1, 1]) lineLight(f.at(0, s * 1.902), 2.148, H, 0.201)
  f.target(-0.669, -z + 1.703, 0.093, 0.137)
}
function plant(f, w, d, H) {
  const large = w > 5
  const z = d / 2,
    x = w / 2
  const row = f.at(0, -z + 0.397)
  for (const s of [-1, 1]) {
    const pipe = row.at(0, s * 0.156, 0, 3.024)
    pipe.cylinder(0, 0, 0, 0.127, w - 0.154, 0.127, 'metal #c4c5c0', 0, 0, half)
    for (const t of [-1, 1]) pipe.cylinder(t * (x - 0.52), 0, 0, 0.157, 0.073, 0.157, steel, 0, 0, half)
  }
  heater(f.at(-0.807, -z + 1.262), 1.257, 1.379, 1.46, true, 0.865, H)
  heater(f.at(0.773, -z + 1.079), 1.027, 1.075, 1.364, false, 0.682, H)
  if (large) {
    for (let j = 0; j < 2; j++)
      receiver(
        f.at(x - 0.719, z - 0.741 - j * 1.191, -half),
        2.24 - j * 0.193,
        0.862,
        j ? tin : 'metal #778482',
        H,
      )
    rack(f.at(-0.591, z - 0.547, Math.PI), 2.716, 0.722, 'bins', false)
  }
  lineLight(f.at(-0.167, 0.479), w - 0.99, H, 0.18)
  f.target(
    large ? -x + 0.784 : 0.298,
    z - (large ? 0.678 : 0.473),
    Math.PI + (large ? -0.583 : 0.22),
    0.198,
  )
}
export const lowerFixtures = { passage, side, plant, workroom, stores }
