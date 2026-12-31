import { half, seed, sequence } from './model.js'
import { steel, paper, ink, oak, table, stacks, book, chair, screen, computer } from './furniture.js'
import { worktop } from './admin-meetings.js'
import { cabinet, print } from './furniture.js'
import { carton, rack } from './workshop-fixtures.js'
import { issues } from './printed-media.js'
import { displayCopy, readingStack } from './library-display.js'
import { mediaShelves } from './library-media.js'

// The ASMSA Library album shows the service counter from both sides.
// Approximate its angled returns, two work heights and book cart. The
// three window bays and the corridor are fixed by the floor model.
const laminate = 'stone #d6d0c4'
const shell = 'metal #626561'
// Offset both faces of each rail along the bisectors of the two
// bends. Every layer shares vertices at the miters, including the lip.
function counterRail(f, y0, y1, halfDepth, material) {
  const s = Math.tan(Math.atan2(0.456, 0.513) * 0.5)
  const profile = (r) => [
    [-1.632 - r, -0.666],
    [-1.632 - r, -0.08 + (r * (1 - s)) / (1 + s)],
    [-1.119 - s * r, 0.376 + r],
    [1.119 + s * r, 0.376 + r],
    [1.632 + r, -0.08 + (r * (1 - s)) / (1 + s)],
    [1.632 + r, -0.666],
  ]
  const path = [...profile(halfDepth), ...profile(-halfDepth).reverse()]
  const rim = (y) => path.map(([x, z]) => [x, y, z])
  const upper = rim(y1),
    lower = rim(y0)
  f.poly(upper, material)
  for (let i = 0; i < path.length; i++) {
    const j = (i + 1) % path.length
    f.poly([lower[i], lower[j], upper[j], upper[i]], material)
  }
  f.poly(lower.reverse(), material)
}
function desk(f) {
  counterRail(f, 0.002, 0.11, 0.043, ink)
  counterRail(f, 0.11, 0.773, 0.064, 'oak #9d623d')
  counterRail(f, 0.773, 1.005, 0.067, shell)
  counterRail(f, 1.005, 1.017, 0.148, '#76553e')
  counterRail(f, 1.017, 1.057, 0.163, laminate)
  const work = [
    [-1.589, -0.64],
    [-1.589, -0.101],
    [-1.098, 0.34],
    [1.098, 0.34],
    [1.589, -0.101],
    [1.589, -0.64],
    [1.095, -0.64],
    [1.095, -0.352],
    [-1.095, -0.352],
    [-1.095, -0.64],
  ]
  const top = work.map(([x, z]) => [x, 0.76, z]),
    bottom = work.map(([x, z]) => [x, 0.714, z])
  f.poly(top, laminate)
  for (let i = 0; i < work.length; i++) {
    const j = (i + 1) % work.length
    f.poly([bottom[i], bottom[j], top[j], top[i]], laminate)
  }
  f.poly(bottom.reverse(), laminate)
  f.block(0, 0.063, 2.23, 0.907, 1.056)
  for (const s of [-1, 1]) {
    f.box(s * 1.345, 0.357, -0.374, 0.401, 0.714, 0.497, 'oak #9b633f')
    f.box(s * 1.137, 0.563, 0.431, 0.034, 0.918, 0.053, ink, s * 0.365)
    f.block(s * 1.416, -0.24, 0.602, 0.989, 1.057)
  }
  const sign = f.at(0.53, 0.448, 0, 0.888)
  sign.box(0, 0, 0, 0.336, 0.192, 0.009, '#90bbd3')
  sign.label(0, 0, 0.006, 0.316, 0.141, 'Book returns', null, '#162b3b')
  f.box(0.521, 0.677, 0.067 + 0.376, 0.387, 0.077, 0.014, '#2a241e')
  f.box(0.521, 0.634, 0.456, 0.392, 0.015, 0.039, steel)
  computer(f.at(0.217, 0.124, Math.PI, 0.763), 'Library', true)
  chair(f.at(0.227, -0.787, 0.041), '#4c5153', 'office')
  // Scanner and paper feed on the low, staff-side counter.
  const a = f.at(-0.672, -0.055, Math.PI, 0.761)
  a.soft(0, 0.057, 0, 0.474, 0.114, 0.313, '#414447')
  a.soft(0, 0.127, 0, 0.478, 0.049, 0.314, '#cdcfc9')
  a.box(0, 0.101, 0.164, 0.319, 0.047, 0.088, ink)
  a.box(0, 0.154, -0.016, 0.221, 0.01, 0.257, paper)
  book(f.at(-0.779, 0.368, 0.057, 1.058), 0.186, '#815935')
  displayCopy(f.at(0.847, 0.419, 0.087, 1.057), 3)
  f.label(-0.397, 1.154, 0.413, 0.353, 0.219, 'Library news', '#89b4ce', '#183143')
  f.box(-0.397, 1.165, 0.398, 0.357, 0.22, 0.023, steel)
  f.box(-0.397, 1.064, 0.389, 0.366, 0.014, 0.121, steel)
  pothos(f.at(-1.184, 0.314, -0.214, 1.063))
}

// Thin vines drape over the counter edge. The large leaves vary in hue
// and orientation without adding per-frame animation to the library.
function pothos(f) {
  f.cyl(0, 0.083, 0, 0.18, 0.166, '#793e2b')
  f.cyl(0, 0.15, 0, 0.202, 0.039, '#955739')
  f.cyl(0, 0.17, 0, 0.167, 0.011, '#332d21')
  const rnd = seed('ivy')
  for (let i = 0; i < 9; i++) {
    const vine = f.at(0, 0, i < 3 ? -0.235 - i * 0.39 : i * 1.047)
    let from = [0, 0.164, 0]
    for (let n = 0; n < (i < 3 ? 8 - i : 2); n++) {
      const h = n < 2 ? 0.212 + rnd() * 0.093 : 0.447 - n * 0.144
      const z = 0.091 + Math.min(n, 2) * 0.098
      const x = (rnd() - 0.5) * 0.081
      const to = [x, h, z]
      vine.rod(from, to, 0.005, '#537331')
      vine.ball(
        x,
        h,
        z,
        0.082,
        0.137,
        0.009,
        ['#477334', '#77962e', '#54843e'][n % 3],
        rnd() - 0.5,
        n < 2 ? 1.1 : -0.524,
        rnd() - 0.5,
      )
      from = to
    }
  }
}

function bookCart(f) {
  const paint = 'metal #ceccb4'
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      const x = s * 0.401,
        z = k * 0.175
      f.cylinder(x, 0.048, z, 0.099, 0.034, 0.099, ink, 0, half)
      f.box(x, 0.105, z, 0.046, 0.078, 0.042, shell)
    }
    f.box(s * 0.443, 0.612, 0, 0.029, 0.977, 0.444, paint)
    f.rod([s * 0.443, 1.164, -0.205], [s * 0.443, 1.164, 0.205], 0.023, paint)
    for (const k of [-1, 1]) f.cyl(s * 0.443, 1.123, k * 0.205, 0.024, 0.097, paint)
  }
  const rnd = seed('returns')
  for (let i = 0; i < 3; i++) {
    const h = 0.147 + i * 0.349
    f.box(0, h, 0, 0.868, 0.036, 0.431, paint)
    f.box(0, h + 0.092, -0.208, 0.867, 0.185, 0.019, paint)
    const count = 7 + i * 5
    for (let j = 0; j < count; j++) {
      const x = j * 0.044 - 0.39,
        y = 0.181 + 0.091 * rnd()
      f.box(
        x,
        h + 0.019 + y * 0.5,
        0.002,
        0.036,
        y,
        0.197,
        ['#953932', '#d9c589', '#456663', '#303c51', '#d5d6dc'][(j + i) % 5],
      )
      f.box(x, h + 0.081, 0.103, 0.034, 0.03, 0.006, paper)
    }
  }
  f.shade(0, 0, 0.892, 0.467, 0.53)
  f.block(0, 0, 0.931, 0.474, 1.179)
}

// Five sloped rows with a narrow metal lip in front of each issue.
function periodicals(f, w) {
  const n = Math.round(w / 0.264),
    tilt = -0.294
  f.box(0, 0.958, -0.092, w, 1.917, 0.048, '#9a9a92')
  for (const s of [-1, 1]) f.box((s * w) / 2, 0.957, 0, 0.048, 1.913, 0.337, oak)
  for (let k = 0; k < 5; k++) {
    const y = 0.134 + k * 0.351
    f.box(0, y + 0.165, 0, w, 0.327, 0.018, paper, 0, tilt)
    f.box(0, y, 0.095, w, 0.023, 0.149, paper)
    f.box(0, y + 0.028, 0.163, w, 0.061, 0.016, paper)
    sequence(-w / 2 + 0.166, w / 2 - 0.166, n, (x, i) => {
      const h = 0.297 - (i % 3) * 0.012
      f.box(x, y + h / 2 + 0.018, 0.028 + (i % 3) * 0.0034, 0.213, h, 0.016, '#dedccf', 0, tilt)
    })
    f.panel(
      0,
      y + 0.171,
      0.041,
      w,
      0.297,
      'magazine row ' + k,
      (g, W, H) => issues(g, W, H, k, n, seed('issues-' + k)),
      0,
      tilt,
    )
  }
  f.box(0, 1.926, 0, w + 0.076, 0.055, 0.353, oak)
  f.block(0, 0, w + 0.055, 0.343, 1.952)
}

function doorLettering(g, W, H) {
  g.font = '400 ' + Math.round(H * 0.191) + 'px Arial, sans-serif'
  g.fillStyle = '#1f292c'
  g.textBaseline = 'middle'
  for (const [i, line] of ['B. ALAN SUGG', 'LIBRARY', 'RESEARCH', 'CENTER'].entries())
    g.fillText(line, 0, H * (0.127 + 0.247 * i), W)
}
export function referenceDesk(f, w, d) {
  const edge = d * 0.5
  f.panel(w / 2 + 0.008, 1.556, edge - 2.447, 1.062, 0.743, 'sugg lettering', doorLettering, half)
  desk(f.at(-0.921, edge - 3.028, half))
  bookCart(f.at(0.079, edge - 5.128, half - 0.196))
  periodicals(f.at(w * 0.5 - 0.296, -1.906, -half), 3.298)
  readingStack(f.at(-0.593, -2.167), 1, -1, 2.513)
  stacks(f.at(-1.306, -edge + 0.319), 2.89, 2.173, 6)
  stacks(f.at(-w / 2 + 0.316, -2.256, half), 2.24, 2.173, 6)
  f.target(2.061, edge - 1.158, -2.194, 0.303)
}

function desktop(g, on) {
  const alloy = 'metal #cbcdcc'
  g.box(0, 0.011, 0, 0.213, 0.022, 0.17, alloy)
  g.box(0, 0.123, -0.024, 0.123, 0.219, 0.026, alloy, 0, -0.123)
  g.soft(0, 0.326, 0, 0.536, 0.369, 0.044, alloy)
  screen(g.at(0, 0.013, 0, 0.348), 0.524, 'Library', on)
  g.box(0, 0.0095, 0.246, 0.342, 0.019, 0.123, paper)
  for (let k = 0; k < 4; k++) g.box(0, 0.0205, 0.207 + k * 0.024, 0.329, 0.005, 0.018, '#c5c6c2')
  g.ball(0.217, 0.0205, 0.258, 0.058, 0.041, 0.108, '#e5e5df')
}
export function studyArea(f, w, d) {
  // Standing at the back and looking towards the reference desk,
  // the computers are to the right of the aisle. The side seats face
  // the ends of the tables. Keep a clear path to the back door.
  const edge = d / 2
  for (let j = 0; j < 2; j++) {
    const row = f.at(-0.008, edge - 1.598 - j * 3.074)
    table(row, 2.375, 1.274, 0.749, 'oak #dcb17b')
    for (const s of [-1, 1])
      for (const k of [-1, 1]) {
        const p = row.at(k * 0.578, 0.171 * s, s > 0 ? 0 : Math.PI)
        desktop(p.at(0, 0, 0, 0.749), s === k)
        chair(p.at(0, 0.738, Math.PI + 0.043 * s * k), '#404b54', 'office')
      }
    chair(row.at(1.445, 0, -half + 0.012), '#507181')
  }
  const group = f.at(1.076, -edge + 1.607)
  table(group, 1.548, 0.867, 0.748, '#dad7cc')
  for (const i of [-1, 1])
    for (const s of [-1, 1]) {
      chair(
        group.at(i * 0.39, 0.687 * s, s > 0 ? Math.PI : 0),
        i === s ? '#94a635' : '#56718b',
        i > 0 ? 'office' : 'chair',
      )
    }
  book(group.at(0.241, -0.026, -0.315, 0.75), 0.228, ink)
  const round = f.at(-1.078, -edge + 1.785)
  table(round, 1.034, 1.034, 0.748, '#dbdad0', true)
  for (const s of [-1, 1])
    chair(round.at(0, 0.755 * s, s > 0 ? Math.PI : 0), s > 0 ? '#89a236' : '#515154', 'office')
  book(round.at(-0.12, 0.068, 0.086, 0.75), 0.212, '#856246')
  mediaShelves(f.at(0.677, -edge + 0.313))
  stacks(f.at(w * 0.5 - 0.296, -edge + 1.782, -half), 2.267, 2.154, 6)
  f.target(2.168, edge - 0.808, -Math.PI + 0.488, 0.227)
}

// The room uses behind the end doors and the contents here are estimates.
export function libraryOffice(f, w, d) {
  worktop(f.at(0.414, -d / 2 + 0.548), true)
  stacks(f.at(-1.651, -d / 2 + 0.327), 2.084, 2.086, 6)
  print(f.at(0.247, -d / 2 + 0.092, 0, 1.794), 1.062, 0.681, 1)
  cabinet(f.at(-1.641, d / 2 - 0.401, Math.PI), 2.29, 0.562, 0.873, oak)
  book(f.at(-1.81, d / 2 - 0.4, 0.06, 0.874), 0.23, ink)
  book(f.at(-1.86, d / 2 - 0.44, -0.036, 0.906), 0.191, '#a77947')
  bookCart(f.at(w / 2 - 0.42, -0.774, -half))
  f.target(w / 2 - 1.214, d / 2 - 0.482, -1.99, 0.228)
}
export function libraryStorage(f, w, d) {
  const x = w / 2,
    z = d / 2
  rack(f.at(-x + 1.117, -z + 0.529), 1.897, 0.723, 'boxes')
  stacks(f.at(0.968, -z + 0.303), 3.594, 2.138, 6)
  stacks(f.at(x - 0.303, 0.296, -half), 1.955, 2.138, 6)
  const top = f.at(0.651, z - 0.556, Math.PI)
  table(top, 2.734, 0.862, 0.803, oak)
  for (const [i, y] of [0.804, 0.835, 0.866].entries())
    book(top.at(0.219 + i * 0.021, 0.014, 0.254 - i * 0.09, y), 0.235, ['#354753', '#b26c37', '#855232'][i])
  carton(top.at(-0.523, 0, -0.015, 0.805), 0.481, 0.388, 0.295)
  bookCart(f.at(-2.475, -0.033, half))
  f.target(-x + 1.037, z - 0.796, 2.049, 0.206)
}
