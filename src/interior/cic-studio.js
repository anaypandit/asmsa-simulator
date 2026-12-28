import { mounted } from './mounts.js'
import { half } from './model.js'
import { chair, ink, paper, maple, steel, book, cabinet, table, navy, teal } from './furniture.js'
import { notes, pencils } from './teach-details.js'
import { graphicsDisplay } from './teach-gallery.js'
import { interiors, views as campus } from '../media.js'

// A temporary project inspired by ASMSA’s digital photography and graphic
// design courses. The campus photographs on the tables and pin-up rail
// are views rendered locally by prepare-views and prepare-interiors.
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
function lamp(q) {
  tripod(q, 1.908, 0.409)
  q.soft(0, 1.91, -0.057, 0.209, 0.169, 0.371, black, 0, 0.336)
  q.rod([0, 1.86, -0.169], [0, 1.868, -0.314], 0.063, ink)
  const p = q.at(0, 0.092, 0, 1.846)
  const edge = (i, r, d) => {
    const x = Math.cos(((i + 0.5) * Math.PI) / 4) * r,
      y = Math.sin(((i + 0.5) * Math.PI) / 4) * r
    return [x, y * 0.939 - d * 0.342, y * 0.342 + d * 0.939]
  }
  for (let i = 0; i < 8; i++) {
    const a = edge(i, 0.457, 0.378),
      b = edge(i + 1, 0.457, 0.378)
    const c = edge(i + 1, 0.129, 0),
      d = edge(i, 0.129, 0)
    p.poly([a, b, c, d], 'fabric #2d3033')
    p.rod(a, d, 0.009, ink)
    p.rod(a, b, 0.014, matte)
  }
  p.poly(
    Array.from({ length: 8 }, (_, i) => edge(i, 0.453, 0.371)),
    'glow #fffdf1',
  )
  p.light(0, -0.183, 0.683, 2.635, 1.671, '#fffbf4')
}
function lens(q, l = 0.109) {
  q.cyl(0, l / 2, 0, 0.081, l, ink)
  for (const t of [0.161, 0.637, 0.933]) q.cyl(0, t * l, 0, 0.09, l * 0.127, matte)
  q.cyl(0, l * 0.824, 0, 0.083, 0.003, '#d8a464')
  q.cyl(0, l, 0, 0.066, 0.006, 'metal #194054')
  q.cyl(0, l + 0.004, 0, 0.054, 0.003, '#19232e')
}
function camera(q) {
  q.soft(0, 0.062, 0, 0.183, 0.121, 0.077, matte)
  q.soft(0.067, 0.068, 0.029, 0.055, 0.124, 0.097, ink)
  q.soft(0.001, 0.119, -0.01, 0.079, 0.071, 0.084, black)
  q.box(0, 0.065, -0.041, 0.123, 0.083, 0.009, black)
  q.box(0, 0.066, -0.048, 0.114, 0.071, 0.005, '#132432')
  q.box(0, 0.132, -0.061, 0.052, 0.026, 0.024, matte)
  for (const s of [-1, 1]) q.cyl(s * 0.065, 0.128, 0.001, 0.032, 0.024, black)
  q.cyl(0.073, 0.119, 0.054, 0.018, 0.034, steel)
  for (const [z, d, w, c] of [
    [0.04, 0.106, 0.016, steel],
    [0.088, 0.095, 0.092, ink],
    [0.072, 0.098, 0.026, matte],
    [0.13, 0.1, 0.018, matte],
    [0.136, 0.104, 0.003, '#c98847'],
    [0.155, 0.108, 0.036, ink],
    [0.172, 0.094, 0.006, '#19425c'],
    [0.175, 0.077, 0.005, '#192435'],
  ]) {
    q.cylinder(0, 0.065, z, d, w, d, c, 0, half)
  }
}
function sweep(f) {
  const warm = 'plaster #e8dfcf',
    width = 2.175
  for (const s of [-1, 1]) {
    const x = s * 1.218
    f.cyl(x, 1.324, 0, 0.047, 2.648, black)
    f.box(x, 0.038, 0.15, 0.132, 0.076, 0.548, ink)
    f.block(x, 0.129, 0.132, 0.568, 2.66)
  }
  f.rod([-1.251, 2.627, 0], [1.251, 2.627, 0], 0.034, steel)
  f.cylinder(0, 2.627, 0, 0.139, width + 0.017, 0.139, warm, 0, 0, half)
  table(f.at(0, 0.74), width, 1.245, 0.846, maple)
  f.box(0, 1.994, 0.056, width, 1.275, 0.012, warm)
  for (let i = 0; i < 12; i++) {
    const theta = (i * Math.PI) / 24
    const a = (t) => [0, 1.358 - 0.505 * Math.sin(t), 0.561 - 0.505 * Math.cos(t)]
    f.beam(a(theta), a(theta + Math.PI / 24), width, warm, 0.011)
  }
  f.box(0, 0.851, 0.956, width, 0.009, 0.801, warm)
  const q = f.at(0, 0.92, 0.159, 0.859)
  q.box(-0.157, 0.087, 0.046, 0.324, 0.174, 0.326, '#b17853')
  q.box(0.113, 0.163, -0.099, 0.251, 0.326, 0.207, '#47776f')
  q.ball(-0.111, 0.298, 0.012, 0.246, 0.246, 0.246, '#ebc574')
  q.cyl(0.178, 0.081, 0.139, 0.172, 0.162, '#ded9bf')
  q.cyl(0.178, 0.164, 0.139, 0.154, 0.009, '#998b75')
  q.cyl(0.178, 0.169, 0.139, 0.119, 0.009, '#483a26')
  for (const s of [-1, 1]) lamp(f.at(0.908 * s, 2.014, -s * 2.253))
  const still = f.at(0, 3.372, Math.PI)
  tripod(still, 1.227, 0.491)
  still.soft(0, 1.23, 0, 0.116, 0.084, 0.107, ink)
  still.rod([0.045, 1.24, 0], [0.165, 1.16, -0.281], 0.021, black)
  still.rod([0.162, 1.16, -0.281], [0.206, 1.129, -0.362], 0.033, matte)
  camera(still.at(0, 0, 0, 1.271))
}
function exhibit(f, id) {
  f.box(0, 0, 0, 1.446, 0.832, 0.039, ink)
  f.box(0, 0, 0.021, 1.396, 0.784, 0.007, paper)
  f.panel(0, 0.017, 0.026, 1.24, 0.62, 'framed-' + id, interiors[id])
}
export function artDesk(f, j) {
  table(f, 2.511, 1.064, 0.769, maple)
  const work = f.at(0, 0, 0, 0.773)
  for (const s of [-1, 1]) chair(f.at(0.72 * s, 0.837, Math.PI + 0.113 * s), s * j > 0 ? teal : '#454c4e')
  const cut = work.at(-0.579, -0.035, 0.058)
  cut.box(0, 0.004, 0, 0.853, 0.612 * 0.01, 0.595, '#356158')
  for (let i = 0; i < 22; i++) cut.box(i * 0.038 - 0.401, 0.008, 0, 0.001, 0.001, 0.573, '#c4ca96')
  for (let i = 0; i < 16; i++) cut.box(0, 0.008, i * 0.037 - 0.278, 0.83, 0.0012, 0.001, '#c4ca96')
  cut.box(-0.161, 0.011, 0.077, 0.035, 0.006, 0.375, steel, 0.123)
  for (let i = 0; i < 3; i++) {
    const q = cut.at(-0.258 + i * 0.226, ((i % 2) - 0.5) * 0.129, i * 0.207 - 0.29, 0.019 + i * 0.004)
    const id = (j > 0 ? ['clock', 'panorama', 'plaza'] : ['courtyard', 'stairs', 'cic'])[i]
    q.box(0, 0.001, 0, 0.228, 0.003, 0.161, paper)
    q.panel(0, 0.003, 0, 0.204, 0.135, 'proof-' + id, 'data:image/webp;base64,' + campus[id], 0, -half)
  }
  notes(work.at(0.29, 0.064, 0.163))
  pencils(work.at(-1.054, -0.323))
  if (j === 1) {
    camera(work.at(0.823, 0.044, -0.732))
    for (let i = 0; i < 3; i++) lens(work.at(0.682 + 0.166 * i, -0.231), 0.09 + 0.027 * i)
  } else {
    book(work.at(0.798, 0.269, 0.143), 0.214, navy, 0.04)
    const monitor = work.at(0.791, -0.269)
    monitor.box(0, 0.016, 0, 0.25, 0.028, 0.173, steel)
    monitor.box(0, 0.134, 0, 0.097, 0.265, 0.056, steel)
    graphicsDisplay(monitor.at(0, 0.043, 0, 0.379), 0.617, 1)
    monitor.soft(0, 0.012, 0.291, 0.413, 0.023, 0.154, ink)
  }
}

export function studio(f, w, d, H) {
  const a = w / 2,
    b = d / 2
  sweep(f.at(0, -b + 0.399))
  for (const s of [-1, 1]) {
    const wall = f.at(s * (a - 0.166), s < 0 ? -1.137 : -0.381, -s * half)
    exhibit(wall.at(0, 0, 0, 1.635), s > 0 ? 'cic' : 'auditorium')
    wall.box(0, H - 0.392, 0.019, 4.335, 0.073, 0.055, black)
    for (const x of [-2.074, 2.074]) wall.cyl(x, H - 0.204, 0.019, 0.022, 0.389, black)
  }
  // The editing tables stand in the main lab. Leave a clear aisle on
  // either side of the tripod in this narrower photographic space.
  const far = f.at(0.051, b - 0.392, Math.PI)
  cabinet(far, 2.385, 0.481, 0.817, 'oak #916a4c')
  const cases = far.at(0, 0, 0, 0.819)
  for (let j = -1; j <= 1; j++) caseBox(cases.at(j * 0.653, 0.019), j)
  f.target(-0.152, b - 1.465, Math.PI - 0.061, 0.19)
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
