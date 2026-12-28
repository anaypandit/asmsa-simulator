import { mounted } from './mounts.js'
import { half, sequence, seed } from './model.js'
import { ink, paper, steel, stacks, sofa, table, chair, cabinet, book, planter, cup } from './furniture.js'
import {
  brass,
  bronze,
  walnut,
  oakTrim,
  sage,
  burgundy,
  marine,
  clock,
  bench,
  print,
  sides,
  lamp,
  looseBooks,
  oldScreen,
  faded,
  radiator,
} from './history-details.js'

const enamel = 'metal #d1cbb9'
function bed(f, cloth, second) {
  const trim = second ? '#c9b9a1' : '#d0c7ae'
  for (const side of sides) {
    for (const end of sides) f.box(side * 0.421, 0.315, end * 0.927, 0.058, 0.627, 0.066, walnut)
    f.box(side * 0.422, 0.368, 0, 0.063, 0.153, 1.957, oakTrim)
    f.box(side * 0.426, 0.51, 0.203, 0.069, 0.196, 1.591, cloth)
  }
  f.box(0, 0.642, -0.959, 0.913, 0.494, 0.046, walnut)
  f.box(0, 0.89, -0.961, 0.956, 0.062, 0.069, oakTrim)
  f.box(0, 0.428, 0.969, 0.916, 0.257, 0.047, oakTrim)
  for (const u of [-0.354, 0, 0.354]) f.box(u, 0.651, -0.923, 0.044, 0.413, 0.014, oakTrim)
  f.soft(0, 0.466, 0, 0.891, 0.212, 1.907, 'fabric #ead9b5')
  f.soft(0, 0.562, 0.173, 0.934, 0.087, 1.584, cloth)
  f.soft(0, 0.625, -0.742, 0.681, 0.116, 0.368, 'fabric ' + paper)
  f.soft(0, 0.614, -0.497, 0.936, 0.055, 0.233, 'fabric ' + trim)
  for (const z of [0.664, 0.729, 0.838]) f.box(0, 0.609, z, 0.919, 0.009, 0.025, 'fabric ' + trim)
  for (const t of sides) {
    f.box(0.435 * t, 0.61, 0.248, 0.013, 0.007, 1.273, 'fabric ' + trim)
    f.box(0.37 * t, 0.61, 0.248, 0.021, 0.007, 1.273, 'fabric ' + trim)
    f.box(0.358 * t, 0.602, 0.25, 0.005, 0.006, 1.165, 'fabric ' + trim)
  }
  f.block(0, 0, 0.951, 1.996, 0.836)
  f.shade(0, 0, 0.921, 1.956, 0.584)
}
function wardrobe(f, w = 0.94, H = 1.943) {
  f.box(0, 0.092, 0, w - 0.043, 0.164, 0.461, ink)
  f.box(0, H * 0.524, 0, w, H * 0.91, 0.538, walnut)
  f.box(0, H - 0.026, 0, w + 0.047, 0.061, 0.591, oakTrim)
  for (const s of sides) {
    f.box(s * w * 0.243, H * 0.528, 0.273, w * 0.471, H * 0.848, 0.034, oakTrim)
    f.box(s * 0.048, H * 0.507, 0.315, 0.018, 0.179, 0.035, brass)
  }
  f.block(0, 0.024, w + 0.041, 0.603, H)
}
// The paired returns beside the doors are visible on the historical
// diagrams. Fitted storage and writing shelves are an interpretation.
function alcove(f, a, b, side, tone) {
  const height = f.room.height
  const length = Math.min(1.795, b * 2 - 2.559)
  const width = Math.min(1.018, a - 0.76)
  const p = f.at(side * (a - 0.104 - width / 2), b - 0.106 - length / 2)
  const wall = f.room.wall
  const jamb = -side * (width / 2 - 0.05)
  p.box(0, height / 2, -length / 2, width, height, 0.112, wall)
  p.box(jamb, height / 2, 0, 0.101, height, length, wall)
  p.box(0, height - 0.34, 0, width, 0.68, length, wall)
  p.box(jamb - side * 0.05, 0.066, 0, 0.026, 0.13, length, walnut)
  p.box(0, 0.066, -length / 2 - 0.06, width, 0.13, 0.026, walnut)
  p.block(0, 0, width, length + 0.095, height)
  const door = p.at(jamb - side * 0.053, 0, -side * half)
  door.box(0, 1.054, 0.003, 1.193, 2.108, 0.038, oakTrim)
  for (const s of sides) {
    const leaf = door.at(s * 0.273, 0.034)
    leaf.box(0, 1.028, 0, 0.538, 2.05, 0.046, walnut)
    for (const h of [0.445, 1.45]) {
      leaf.box(0, h, 0.023, 0.448, h > 1 ? 1.052 : 0.705, 0.017, oakTrim)
      leaf.box(0, h, 0.033, 0.388, h > 1 ? 0.997 : 0.648, 0.015, walnut)
    }
    leaf.box(-s * 0.193, 0.961, 0.058, 0.027, 0.164, 0.052, brass)
  }
  // Keep the writing surface clear of the offset doorway.
  // In the shallow end bays the desk fits along the window wall.
  const desk = b < 2 ? f.at(0, -b + 0.456) : f.at(-side * (a - 0.418), b - 0.848, side * half)
  table(desk, 1.072, 0.531, 0.749, oakTrim)
  if (b >= 2) {
    // The shelf sits on a desktop hutch with two side cheeks.
    // Keep it attached even where the desk is forward of a window.
    for (const s of sides) {
      desk.box(s * 0.509, 1.046, -0.139, 0.032, 0.602, 0.229, oakTrim)
      desk.box(s * 0.509, 0.766, -0.139, 0.047, 0.035, 0.237, walnut)
    }
    desk.box(0, 1.301, -0.239, 1.019, 0.093, 0.031, walnut)
    desk.box(0, 1.366, -0.139, 1.088, 0.043, 0.24, walnut)
    looseBooks(desk.at(-0.204, -0.124, 0, 1.39), tone)
  }
  book(desk.at(-0.231, 0.057, 0.142, 0.751), 0.187, paper, 0.018, 0.217)
  lamp(desk.at(0.314, -0.07, 0, 0.752), tone % 2 ? sage : marine)
  if (a > 2.36) chair(desk.at(0, 0.55, Math.PI - 0.145), '#805a3e')
}

function suite(f, w, d) {
  const a = w / 2,
    b = d / 2
  const tone = Math.floor(seed([f.room.era, f.room.id])() * 5)
  const wood = 'oak #987249'
  const divider = -Math.min(0.797, a - 3.64)
  const wall = f.at(divider, -b + 1.223)
  wall.box(0, f.room.height / 2, 0, 0.125, f.room.height, 2.23, f.room.wall)
  wall.box(0, 0.07, 0, 0.167, 0.14, 2.238, walnut)
  wall.block(0, 0, 0.135, 2.229, f.room.height)
  bed(f.at(-a + 0.75, -b + 1.379), 'fabric ' + faded[tone], false)
  cabinet(f.at(-a + 1.861, -b + 0.498), 0.839, 0.592, 0.602, wood)
  lamp(f.at(-a + 1.831, -b + 0.489, 0, 0.604), sage)
  print(f.at(divider - 0.078, -b + 1.202, -half, 1.523), 1.42, 0.977, tone % 3)
  wardrobe(f.at(-a + 0.938, b - 0.474, Math.PI), 1.372)
  if (a + divider > 4.31) {
    const desk = f.at(divider - 0.52, -b + 1.36, -half)
    table(desk, 1.39, 0.643, 0.752, wood)
    chair(desk.at(0, 0.676, Math.PI - 0.11), '#80442d')
    looseBooks(desk.at(-0.357, -0.106, 0, 0.754), tone)
  }
  const x = (a + divider) / 2
  f.box(
    x,
    0.008,
    -0.121,
    Math.min(3.28, a - divider - 1.579),
    0.012,
    2.184,
    'fabric ' + faded[(tone + 3) % 5],
  )
  const bench = f.at(a - 0.68, -0.055, -half)
  sofa(bench, 1.979, 'fabric ' + faded[(tone + 1) % 5])
  print(bench.at(0, -0.534, 0, 1.615), 1.523, 0.964, tone % 3)
  const coffee = bench.at(0, 1.298)
  table(coffee, 1.234, 0.563, 0.454, walnut)
  book(coffee.at(0.216, 0.047, 0.216, 0.456), 0.204, marine)
  cup(coffee.at(-0.296, -0.032, 0, 0.458))
  stacks(f.at(divider + 1.224, -b + 0.357), 1.892, 0.912, 2)
  planter(f.at(a - 0.582, -b + 0.478), 1.424)
  clock(f.at(divider + 0.083, -b + 1.234, half, 1.938), 0.446)
  f.target(0.041, b - 0.527, Math.PI - 0.938, 0.223)
}

// Offset Pine room entrances look past the end of a paired core.
// The diagrams give its outline. The millwork is illustrative.
function pairedCore(f, a, b, side, tone) {
  const width = Math.min(2.48, 2 * a - 1.727)
  const h = f.room.height
  const end = b - 1.657
  const center = side * (a - 0.11 - width / 2)
  const face = f.at(center, end, Math.PI)
  const plaster = f.room.wall
  f.box(center, h / 2, b - 0.879, width, h, 1.559, plaster)
  f.block(center, b - 0.879, width, 1.548, h)
  face.box(0, 0.072, 0.013, width, 0.143, 0.035, walnut)
  const leaf = f.at(center - (side * width) / 2, b - 0.865, -side * half)
  leaf.box(0, 1.082, 0.019, 1.075, 2.164, 0.049, oakTrim)
  leaf.box(0, 1.042, 0.052, 0.953, 2.084, 0.031, walnut)
  leaf.box(0.374, 0.978, 0.098, 0.043, 0.196, 0.047, brass)
  // Place a writing surface under a shallow shelf. Narrower rooms
  // retain the same clear passage along the opposite wall.
  const desk = face.at(0, 0.396)
  const w = width - 0.137
  table(desk, w, 0.659, 0.755, oakTrim)
  chair(desk.at(0, 0.612, Math.PI - 0.051), '#735442')
  lamp(desk.at(-w * 0.342, -0.113, 0, 0.758), tone % 2 ? marine : sage)
  book(desk.at(w * 0.233, 0.065, -0.219, 0.756), 0.192, paper, 0.018, 0.228)
  desk.box(0, 1.53, -0.255, w, 0.053, 0.258, walnut)
  for (const s of sides) desk.box(s * (w / 2 - 0.187), 1.427, -0.324, 0.034, 0.207, 0.164, brass)
  looseBooks(desk.at(0.15, -0.232, 0, 1.557), tone)
  f.target(-side * (a - 0.818), b - 0.582, Math.PI - 0.27 * side, 0.243)
}

function twin(f, w, d) {
  if (f.room.suite) return suite(f, w, d)
  const side = f.room.recess ? (f.room.angle < 0 ? 1 : -1) * f.room.recess : 0
  const a = w * 0.5,
    b = d * 0.5
  const rnd = seed([f.room.id, f.room.building])
  const tone = Math.floor(rnd() * faded.length)
  const narrow = w < 4.049
  const runner = Math.min(1.393, w - 2.613)
  f.box(0, 0.005, -0.203, runner, 0.009, d * 0.582, 'fabric ' + faded[(tone + 1) % 5])
  for (const s of sides) {
    f.box(s * (runner / 2 - 0.046), 0.011, -0.203, 0.022, 0.004, d * 0.571, 'fabric #d1bd9c')
    for (let j = 0; j < 4; j++)
      f.box(
        0,
        0.011,
        s * (d * 0.288 - 0.051 - j * 0.038) - 0.203,
        runner - 0.067,
        0.004,
        0.014,
        'fabric #ddc6a2',
      )
    if (!side && !f.room.paired && d > 4.449 && s === (tone % 2 ? 1 : -1)) {
      const c = f.at(s * (a - 0.718), -b + 2.614)
      c.box(0, 0.177, 0, 0.841, 0.349, 0.441, 'oak #875839')
      c.box(0, 0.356, 0, 0.863, 0.068, 0.449, oakTrim)
      for (const k of sides) c.box(0.292 * k, 0.19, 0.222, 0.039, 0.36, 0.017, brass)
      c.box(0, 0.289, 0.236, 0.074, 0.089, 0.019, brass)
      c.block(0, 0, 0.861, 0.458, 0.389)
    }
    const at = f.at(s * (a - 0.718), -b + 1.35)
    bed(at, 'fabric ' + faded[(tone + (s > 0 ? 1 : 0)) % 5], s > 0)
    const g = f.at(s * (a - 0.128), -b + 1.435, -s * half)
    print(g.at(0, 0, 0, 1.533), 0.839, 0.597, (tone + (s === 1 ? 1 : 2)) % 3)
  }
  if (!side || b >= 2) {
    const bedside = f.at(0, -b + 0.488)
    cabinet(bedside, narrow ? 0.531 : 0.691, 0.47, 0.587, oakTrim)
    lamp(bedside.at(-0.074, 0.011, 0, 0.59), tone % 2 ? marine : sage)
    book(bedside.at(0.117, 0.044, 0.089, 0.59), 0.143, faded[(tone + 2) % 5], 0.022, 0.212)
  }
  if (f.room.paired) return pairedCore(f, a, b, f.room.paired, tone)
  if (side) alcove(f, a, b, side, tone)
  else if (d > 4.357) {
    const left = f.at(-a + 0.787, b - 0.475, Math.PI)
    wardrobe(left, Math.min(1.115, a - 0.764))
    const right = f.at(a - 0.548, b - 0.873, -half)
    table(right, 1.237, 0.618, 0.743, oakTrim)
    const high = right.at(0, 0, 0, 0.745)
    looseBooks(high.at(-0.389, -0.067), tone)
    book(high.at(0.099, 0.04, 0.25), 0.188, paper, 0.019, 0.23)
    const seat = right.at(0, 0.542, Math.PI + 0.12)
    chair(seat, '#755847', 'chair', false)
    // The chair is pushed partway under the desk.
    right.block(0, 0.539, 0.488, 0.44, 0.937)
  } else {
    for (const s of sides) wardrobe(f.at(s * (a - 0.822), b - 0.481, Math.PI), 1.052, 1.803)
  }
  if (d > 6.33) {
    const writing = f.at(-a + 0.504, 0.438, half)
    table(writing, 1.358, 0.613, 0.736, oakTrim)
    lamp(writing.at(0.424, -0.052, 0, 0.737), marine)
    book(writing.at(-0.194, 0.073, 0.172, 0.741), 0.207, burgundy)
  }
  f.target(side ? -side * 0.42 : 0.021, b - 0.441, Math.PI - side * 0.18 + 0.013, 0.299)
}

function corkboard(f) {
  f = mounted(f, 0.0245)
  f.box(0, 0, 0, 1.81, 0.982, 0.049, walnut)
  f.box(0, 0, 0.027, 1.757, 0.931, 0.017, '#ac855c')
  const paperTone = ['#d5c9ad', '#e7dcbd', '#9ebab1', '#c3b28c']
  for (let j = 0; j < 4; j++) {
    const g = f.at((j - 1.5) * 0.376, 0.041, 0, j % 2 ? 0.054 : -0.093)
    g.box(0, 0, 0, 0.299, 0.409, 0.008, paperTone[j], 0, 0, j % 2 ? 0.054 : -0.061)
    g.box(-0.037, 0.133, 0.008, 0.153, 0.029, 0.005, j % 2 ? sage : marine)
    for (let i = 0; i < 5; i++)
      g.box(-0.017, 0.054 - i * 0.042, 0.008, 0.184 + (i % 3) * 0.016, 0.009, 0.005, '#98866a')
    g.ball(0, 0.187, 0.014, 0.029, 0.031, 0.018, burgundy)
  }
}
function officeDesk(f, i) {
  table(f, 1.778, 0.806, 0.751, oakTrim)
  const g = f.at(0, 0, 0, 0.752)
  if (i % 3 === 0) oldScreen(g.at(-0.083, -0.039, 0.027), false)
  else {
    f.box(0, 0.755, 0.036, 0.784, 0.009, 0.448, 'leather #72563c')
    book(g.at(-0.17, 0.032, -0.123), 0.229, marine, 0.029, 0.292)
    lamp(g.at(-0.651, -0.122))
  }
  cup(g.at(0.53, 0.144))
  looseBooks(g.at(0.639, -0.151), i)
  chair(f.at(0, 0.803, Math.PI - 0.083), faded[i % 5], 'office')
}
function office(f, w, d) {
  const a = w / 2,
    b = d / 2
  const color = f.room.era % 2 ? walnut : oakTrim
  const n = Math.max(1, Math.floor((w - 0.354) / 3.022))
  const margin = w > 7 ? 1.793 : 1.541
  sequence(-a + margin, a - margin, n, (x, i) => {
    const g = f.at(x, -b + (w < 3.31 ? 0.732 : 0.879))
    officeDesk(g, i)
    if (d > 7.561 && w > 3.64) officeDesk(f.at(x, 0.253), i + 1)
  })
  const sideDoors =
    f.room.kind === 'hist-office' && f.room.id === 'l2-offices' && f.room.building === 'cedar'
  if (w > 4.3) {
    const k = f.at(a - 0.465, b - 0.947, -half)
    if (!sideDoors) stacks(k, 1.32, 1.692, 5)
    if (w > 4.98) {
      const back = f.at(-a + 0.881, b - 0.494, Math.PI)
      cabinet(back, 1.184, 0.562, 0.921, color)
      looseBooks(back.at(0.371, 0, 0, 0.919))
      print(back.at(0, -0.35, 0, 1.676), 1.056, 0.678, 1)
    }
  } else {
    wardrobe(f.at(-a + 0.645, b - 0.521, Math.PI), 0.772, 1.526)
  }
  if (w < 4.25 && d > 4.181 && d < 7) {
    chair(f.at(-a + 0.553, 0.375, half - 0.096), '#776043', 'soft')
  }
  if (!f.model.windows.some((p) => p.room === f.room.id))
    corkboard(f.at(f.room.id === 'l2-front-office' ? -1.903 : 0, -b + 0.133, 0, 1.979))
  if (!sideDoors) {
    print(f.at(-a + 0.132, 0.122, half, 1.667), 1.204, 0.832, 2)
    clock(f.at(a - 0.131, f.room.id === 'l4-front-3' ? 1.85 : 0.125, -half, 1.987), 0.429)
  }
  if (w > 7.1) {
    if (!sideDoors && d > 5.8 && d < 7.5) bench(f.at(a - 0.647, 0.08, -half), 1.417, 'fabric #725748')
    planter(f.at(-a + 0.614, sideDoors ? -0.924 : d > 7.5 ? 1.883 : 0.736), 1.301)
  } else if (n === 1 && w > 3.32) planter(f.at(a - 0.522, -b + 0.57), 1.157, 9)
  f.target(0.082, b - 0.582, Math.PI + 0.125, 0.242)
}

export function readingTable(f, w = 2.269, i = 0) {
  table(f, w, 0.967, 0.761, oakTrim)
  const top = f.at(0, 0, 0, 0.762)
  lamp(top.at(0, -0.033), i % 2 ? sage : marine)
  for (const s of sides) {
    const g = f.at(0, 0, s > 0 ? 0 : Math.PI)
    for (const t of sides)
      chair(g.at(t * w * 0.244, 0.812, Math.PI + 0.076 * t), i % 2 ? '#725844' : '#657262')
    book(g.at(w * 0.253, 0.257, 0.224, 0.764), 0.201, faded[(i + 1) % 5], 0.029, 0.282)
    book(g.at(-w * 0.219, 0.267, -0.192, 0.764), 0.199, faded[(i + 3) % 5], 0.029, 0.293)
  }
}
function study(f, w, d) {
  const a = w * 0.5,
    b = d * 0.5
  if (w < 3.51) {
    const desk = f.at(0, -b + 0.576)
    table(desk, 2.097, 0.802, 0.746, oakTrim)
    lamp(desk.at(-0.758, -0.091, 0, 0.747), marine)
    looseBooks(desk.at(0.702, 0, 0, 0.747), 2)
    chair(desk.at(0, 0.792, Math.PI + 0.124), '#866348', 'soft')
    stacks(f.at(-a + 0.36, 0.843, half), 1.989, 1.631, 4)
    print(f.at(a - 0.151, 0.352, -half, 1.58), 1.294, 0.875, 1)
    f.target(0.472, b - 0.536, Math.PI + 0.355, 0.248)
    return
  }
  if (w < 5.736) {
    readingTable(f.at(-0.279, -0.267), Math.min(1.964, w - 0.816), f.room.era)
    stacks(f.at(-a + 0.844, -b + 0.341), 1.196, 1.623, 4)
    print(f.at(a - 0.151, 0.291, -half, 1.58), 1.294, 0.875, 1)
    f.target(a - 0.775, b - 0.586, Math.PI + 0.584, 0.256)
    return
  }
  const cols = w > 8 ? 2 : 1,
    rows = d > 9 ? 3 : d > 7 ? 2 : 1
  sequence(-a * 0.515, a * 0.515, cols, (x, i) =>
    sequence(-b + 0.98 + 1.72, b - 2.183, rows, (z, j) => readingTable(f.at(x, z), 2.185, i + j)),
  )
  sequence(-a + 1.564, a - 1.564, Math.max(2, Math.floor(w / 2.72)), (x, i) => {
    const h = f.room.windows ? 0.886 : 1.81
    stacks(f.at(x, -b + 0.371), Math.min(2.424, w * 0.426), h, h < 1 ? 2 : 5)
    if (i === 0) looseBooks(f.at(x, -b + 0.311, 0, h + 0.024))
  })
  for (const s of sides) {
    print(f.at(s * (a - 0.131), 0, -s * half, 1.572), 1.424, 0.892, s + 1)
    if (w > 7) planter(f.at(s * (a - 0.573), b - 0.612), 1.338, 11)
  }
  f.target(0.021, b - 0.566, Math.PI - 0.185, 0.247)
}

export function seating(f, tone = 'fabric #795545') {
  for (const s of sides) sofa(f.at(0, s * 1.231, s > 0 ? Math.PI : 0), 2.074, tone)
  table(f, 1.14, 0.672, 0.409, walnut)
  looseBooks(f.at(0.198, -0.066, 0, 0.413))
}
function lounge(f, w, d, red) {
  const a = w * 0.5,
    b = d * 0.5
  const tone = red ? 'fabric #984936' : f.room.era % 2 ? 'fabric #58726c' : 'fabric #745448'
  const wide = w >= 7.4,
    deep = d >= 9.4
  if (wide && d > 5.06) {
    for (const s of sides) {
      const x = s * a * (w < 8 ? 0.478 : 0.521)
      if (deep) for (const k of sides) seating(f.at(x, b * k * 0.445), tone)
      else seating(f.at(x, -0.086), tone)
    }
    radiator(f.at(0, -b + 0.209), Math.min(2.347, w * 0.287))
    for (const s of sides) {
      print(f.at(s * (a - 0.132), 0, -s * half, 1.567), 1.476, 0.968, s > 0 ? 0 : 1)
      planter(f.at(s * (a - 0.573), b - 0.581), 1.34, 11)
      if (deep) {
        const side = f.at(s * (a - 0.415), 0, -s * half)
        stacks(side, 2.361, 1.537, 4)
        for (const k of sides) bench(side.at(k * 3.762, 0.104), 1.948, tone)
      }
    }
    f.target(0.215, b - 0.622, Math.PI - (w > 10 && d < 6 ? 0.755 : 0.26), 0.203)
  } else {
    sofa(f.at(0, -b + 0.714), Math.min(2.15, w - 0.955), tone)
    table(f, 1.028, 0.648, 0.426, walnut)
    looseBooks(f.at(0.148, 0, 0, 0.429))
    for (const s of sides) print(f.at(s * (a - 0.144), 0.027, -s * half, 1.618), 1.087, 0.717, s + 1)
    if (w > 5.4) for (const s of sides) bench(f.at(s * (a - 0.57), 0.137, -s * half), 1.778, tone)
    f.target(-0.361, b - 0.442, Math.PI - 0.142, 0.224)
  }
}
function laundry(f, w, d) {
  const a = w * 0.5,
    b = d * 0.5
  const n = Math.floor((w - 0.886) / 0.857)
  sequence(-0.418 * (n - 1), 0.418 * (n - 1), n, (x, i) => {
    const g = f.at(x, -b + 0.687)
    g.box(0, 0.512, 0, 0.782, 1.02, 0.709, enamel)
    g.box(0, 0.136, 0.353, 0.742, 0.186, 0.027, '#a5a59a')
    g.box(0, 0.962, 0.361, 0.759, 0.109, 0.025, '#76756b')
    for (const k of [-1, 0, 1])
      g.cylinder(k * 0.111 - 0.147, 0.966, 0.381, 0.062, 0.026, 0.062, paper, 0, half)
    g.cylinder(0, 0.564, 0.364, 0.531, 0.044, 0.531, steel, 0, half)
    g.cylinder(0, 0.564, 0.393, 0.427, 0.03, 0.427, i % 2 ? '#414e53' : '#586067', 0, half)
    g.cylinder(0, 0.564, 0.406, 0.348, 0.019, 0.348, 'glass #91afb7', 0, half)
    g.block(0, 0.031, 0.786, 0.824, 1.097)
  })
  const g = f.at(0.097, 0.675)
  table(g, 2.38, 0.859, 0.923, oakTrim)
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 4; i++)
      g.soft(
        0.719 * (k - 1),
        0.961 + i * 0.068,
        0.012,
        0.638,
        0.071,
        0.367,
        'fabric ' + ['#d5c6af', '#779387', '#dcd6c9'][k],
      )
  for (const s of sides) print(f.at(s * (a - 0.129), 0, -s * half, 1.729), 0.976, 0.709, 1)
  f.target(a - 0.978, b - 0.585, Math.PI + 0.634, 0.275)
}
function wash(f, w, d) {
  const a = w * 0.5,
    b = d * 0.5
  const g = f.at(0, -b + 0.52)
  cabinet(g, 5.806, 0.672, 0.85, '#789189')
  g.mirror(0, 1.649, -0.313, 5.201, 0.914, 5, 0.3365)
  sequence(-2.215, 2.215, 5, (x) => {
    const p = g.at(x, 0)
    p.soft(0, 0.871, 0.062, 0.723, 0.06, 0.463, paper)
    p.soft(0, 0.906, 0.062, 0.544, 0.018, 0.307, '#acb5ac')
    p.cyl(0, 0.944, -0.193, 0.037, 0.209, steel)
    p.rod([0, 1.042, -0.191], [0, 1.042, 0.023], 0.028, steel)
    p.box(0, 1.649, -0.406, 0.663, 0.895, 0.071, steel)
    p.box(0, 1.649, -0.366, 0.844, 0.999, 0.05, steel)
    p.box(0, 1.649, -0.331, 0.771, 0.914, 0.028, '#adbbbc')
  })
  for (const s of sides) {
    const row = f.at(s * (a - 0.991), 0.695, -s * half)
    for (const x of [-1.16, 0, 1.16]) {
      const p = row.at(x, 0)
      p.box(0, 1.132, 0.816, 1.124, 1.796, 0.057, '#849891')
      p.box(0.345, 1.096, 0.855, 0.038, 0.204, 0.042, steel)
      for (const k of sides) p.box(0.579 * k, 1.085, 0, 0.034, 1.89, 1.677, '#758d87')
      p.soft(0, 0.186, -0.194, 0.328, 0.372, 0.491, paper)
      p.soft(0, 0.541, -0.464, 0.405, 0.436, 0.171, paper)
      p.cyl(0, 0.354, -0.113, 0.404, 0.103, paper, 0.539)
      p.cyl(0, 0.419, -0.113, 0.412, 0.041, '#dddcd6', 0.543)
      p.cyl(0, 0.441, -0.113, 0.281, 0.009, '#a7aeac', 0.347)
      for (const k of sides) p.box(k * 0.576, 0.092, 0.753, 0.057, 0.184, 0.055, steel)
    }
    row.box(0, 2.031, 0.812, 3.571, 0.066, 0.082, steel)
    row.block(0, 0, 3.512, 1.784, 2.08)
  }
  f.target(0.133, b - 0.578, Math.PI + 0.059, 0.207)
}
function phones(f, w, d) {
  const b = d * 0.5
  for (const x of [-2.25, -0.75, 0.75, 2.25]) {
    const g = f.at(x, -b + 0.272)
    g.box(0, 0.027, 0, 1.433, 0.054, 0.126, walnut)
    g.box(0, 1.141, 0, 1.433, 2.22, 0.118, walnut)
    g.box(0, 1.18, 0.076, 1.217, 1.94, 0.06, 'fabric #557365')
    g.box(0, 0.911, 0.277, 1.437, 0.063, 0.521, oakTrim)
    g.box(0, 1.461, 0.176, 0.382, 0.634, 0.155, ink)
    g.box(0, 1.472, 0.254, 0.313, 0.483, 0.021, steel)
    g.box(0, 1.653, 0.277, 0.209, 0.054, 0.023, '#303641')
    for (const x of [-0.034, 0.034, 0.101])
      for (let j = 0; j < 4; j++) g.box(x, 1.528 - j * 0.057, 0.276, 0.048, 0.044, 0.019, bronze)
    g.rod([-0.139, 1.336, 0.336], [-0.139, 1.624, 0.336], 0.048, ink)
    let prev = [-0.139, 1.336, 0.336]
    for (let i = 1; i < 20; i++) {
      const t = i / 19,
        z = 0.329 - t * 0.071
      const next = [
        -0.139 + 0.174 * t + 0.012 * Math.sin(36 * t),
        1.336 - 0.276 * Math.sin(Math.PI * t) - 0.13 * t,
        z,
      ]
      g.rod(prev, next, 0.012, ink)
      prev = next
    }
    for (const h of [1.354, 1.594]) g.ball(-0.139, h, 0.338, 0.091, 0.093, 0.105, ink)
    for (const s of sides) g.box(0.712 * s, 1.585, 0.254, 0.042, 1.349, 0.567, oakTrim)
    g.block(0, 0.232, 1.454, 0.651, 2.297)
  }
  clock(f.at(0, -b + 0.129, 0, 2.799), 0.526)
  for (const s of sides) print(f.at(s * (w * 0.5 - 0.139), 0, -s * half, 1.647), 1.032, 0.721, s + 1)
  f.target(0.187, b - 0.501, Math.PI + 0.046, 0.167)
}

export function residential(f, w, d) {
  switch (f.room.kind.slice(5)) {
    case 'twin':
      twin(f, w, d)
      break
    case 'office':
      office(f, w, d)
      break
    case 'study':
      study(f, w, d)
      break
    case 'red':
    case 'sitting':
      lounge(f, w, d, f.room.kind === 'hist-red')
      break
    case 'laundry':
      laundry(f, w, d)
      break
    case 'wash':
      wash(f, w, d)
      break
    case 'phones':
      phones(f, w, d)
      break
    default:
      return false
  }
  return true
}
