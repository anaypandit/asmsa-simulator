import { half, sequence, frame } from './model.js'
import { linenCart } from './history-objects.js'
import { paper, steel, chair, table, cabinet, lineLight, book, planter } from './furniture.js'
import {
  sides,
  oakTrim,
  sage,
  clock,
  bench,
  print,
  plaque,
  radiator,
  lamp,
  looseBooks,
  oldScreen,
} from './history-details.js'

const tire = 'rubber #343533',
  hub = 'metal #c5c3b8',
  enamel = 'metal #c6ccc1'

// An unbranded period sedan for the garage. Each body section carries
// its own setback at the sill, beltline and roof. There are no plates.
function sedan(f, paint) {
  f.soft(0, 0.551, 0, 1.796, 0.501, 4.548, paint)
  f.box(0, 0.341, 0, 1.671, 0.148, 4.119, tire)
  const body = [
    [-2.266, 0.823, 0.864],
    [-1.793, 0.887, 0.898],
    [-1.525, 0.892, 0.899],
    [-0.918, 1.364, 0.724],
    [-0.611, 1.434, 0.724],
    [0.424, 1.416, 0.735],
    [0.641, 1.365, 0.742],
    [1.194, 0.883, 0.892],
    [2.239, 0.802, 0.875],
  ]
  const point = (i, s) => [body[i][2] * s, body[i][1], body[i][0]]
  const wing = (i, s) => [s * 0.897, 0.738, body[i][0]]
  for (let i = 1; i < body.length; i++) {
    const glass = i === 3 || i === 7
    f.poly([point(i - 1, -1), point(i - 1, 1), point(i, 1), point(i, -1)], glass ? '#324649' : paint)
    for (const s of sides) f.poly([wing(i - 1, s), point(i - 1, s), point(i, s), wing(i, s)], paint)
  }
  for (const s of sides) {
    const glass = [
      [s * 0.907, 0.914, -1.427],
      [s * 0.74, 1.324, -0.905],
      [s * 0.755, 1.325, 0.584],
      [s * 0.903, 0.915, 1.113],
    ]
    f.poly(glass, '#2b4044')
    for (let i = 0; i < 4; i++) f.beam(glass[i], glass[(i + 1) % 4], 0.025, hub)
    f.beam([s * 0.907, 0.894, -0.14], [s * 0.739, 1.344, -0.146], 0.076, paint)
    f.box(s * 0.906, 0.667, 0, 0.016, 0.026, 4.358, hub)
    f.box(s * 0.909, 0.871, -0.131, 0.015, 0.029, 2.463, hub)
    f.beam(point(2, s), point(3, s), 0.064, paint)
    f.beam(point(6, s), point(7, s), 0.068, paint)
    f.box(s * 0.889, 0.932, 0.907, 0.217, 0.038, 0.073, paint)
    f.soft(s * 0.999, 0.976, 0.906, 0.174, 0.105, 0.106, paint)
    for (const t of sides) {
      const z = 1.448 * t
      f.box(s * 0.907, 0.791, z * 0.449 - 0.322, 0.018, 0.041, 0.164, hub)
      f.cylinder(s * 0.846, 0.329, z, 0.719, 0.159, 0.719, tire, half, half)
      f.cylinder(s * 0.867, 0.325, z, 0.648, 0.164, 0.648, 'rubber #232523', half, half)
      f.cylinder(s * 0.956, 0.326, z, 0.477, 0.019, 0.477, hub, half, half)
      f.cylinder(s * 0.966, 0.326, z, 0.394, 0.022, 0.394, 'metal #888781', half, half)
      f.cylinder(s * 0.979, 0.326, z, 0.243, 0.019, 0.243, hub, half, half)
      f.shade(s * 0.83, z, 0.301, 0.536, 0.731)
    }
    const end = f.at(0, s * 2.261, s < 0 ? Math.PI : 0)
    end.soft(0, 0.425, 0, 1.867, 0.151, 0.171, hub)
    end.box(0, 0.436, 0.086, 1.778, 0.048, 0.022, tire)
    end.box(0, 0.666, 0.027, 0.841, 0.213, 0.028, tire)
    for (let i = 0; i < 6; i++) end.box(0, 0.571 + i * 0.036, 0.05, 0.819, 0.012, 0.018, hub)
    for (const k of sides) {
      end.box(0.653 * k, 0.667, 0.024, 0.399, 0.213, 0.071, hub)
      end.box(0.652 * k, 0.674, 0.066, 0.349, 0.169, 0.034, s > 0 ? '#e7e2c5' : '#973f34')
      end.box(0.797 * k, 0.555, 0.047, 0.094, 0.041, 0.039, '#c67939')
    }
  }
  f.block(0, 0, 1.983, 4.696, 1.452)
  f.shade(0, 0, 1.928, 4.554, 0.733)
}

function garage(f, w, d, H) {
  const a = w / 2,
    b = d / 2
  const concrete = 'stone #aaa795',
    edge = '#e0c373'
  // Long rows of square piers and exposed concrete downstands.
  sequence(-10.951, 11.317, 4, (z) => {
    const inset = z < -6.148 ? 4.78 : 0
    f.box(inset / 2, H - 0.143, z, w - inset - 0.147, 0.284, 0.366, concrete)
    for (const x of [-6.614, 1.153, 8.176]) {
      const g = f.at(x, z)
      g.box(0, H * 0.5, 0, 0.497, H, 0.493, concrete)
      g.box(0, 0.375, 0, 0.521, 0.734, 0.524, edge)
      g.box(0, 0.113, 0, 0.532, 0.191, 0.537, '#525657')
      g.box(0, H - 0.371, 0, 0.944, 0.229, 0.832, concrete)
      g.block(0, 0, 0.533, 0.537, H)
      g.shade(0, 0, 0.636, 0.632, 0.521)
    }
  })
  for (const x of [-6.614, 1.153, 8.176]) f.box(x, H - 0.083, 0, 0.327, 0.161, d - 0.167, concrete)
  for (const z of [-13.263, -7.092, 0.172, 7.244, 13.457])
    for (const x of [-9.409, -2.717, 4.668, 10.121])
      if (x > -7.435 || z > -6.148) lineLight(f.at(x, z), 2.014, H, 0.182)
  for (const s of sides) {
    const wall = f.at(s * (a - 0.138), 0, -s * half)
    for (const t of sides) {
      const recess = t < 0 && s < 0
      const length = recess ? 5.803 : t < 0 ? 8.41 : 14.45
      const g = wall.at((recess ? -11.982 : t < 0 ? -10.627 : 7.226) * s, recess ? 4.78 : 0)
      g.box(0, 0.356, 0.027, length, 0.677, 0.047, concrete)
      g.box(0, 0.815, 0.018, length, 0.192, 0.033, '#5d7873')
    }
    for (let i = 0; i < 7; i++) {
      const z = s * (1.053 + i * 2.204),
        inset = z < -6.148 ? 4.78 : 0
      f.box(inset / 2, 0.002, z, w - inset - 0.219, 0.003, 0.013, '#827e74')
    }
  }
  const stalls = [
    [4.527, -7.183, 'metal #b6ae96', -0.089, -0.014],
    [-9.413, 0.159, 'metal #46606c', 0.095, 0.019],
    [4.527, 0.159],
    [-9.413, 7.648],
    [4.527, 7.648, 'metal #784344', -0.119, -0.021],
  ]
  for (const [x, z, paint, dx, dz] of stalls) {
    for (const s of sides) f.box(x, 0.004, z + s * 1.559, 5.01, 0.006, 0.058, '#d2c8a7')
    const stop = f.at(x + (x < 0 ? -1.848 : 1.86), z)
    stop.box(0, 0.063, 0, 0.159, 0.129, 1.46, concrete)
    // Occupied bays already include the end stop in the vehicle block.
    if (paint) sedan(f.at(x + dx, z + dz, x < 0 ? half : -half), paint)
    else stop.block(0, 0, 0.168, 1.48, 0.132)
  }
  // The earlier garage opening is a view only.
  const street = f.at(-3.461, -b + 0.117)
  for (const t of sides) street.box(t * 3.007, 1.464, 0, 0.117, 2.946, 0.162, concrete)
  for (const t of [1.063, 1.807, 2.519]) street.box(0, t, 0.042, 5.914, 0.062, 0.103, enamel)
  plaque(street.at(0, 0.069, 0, 2.921), 1.967, 'Cedar Street', 0.163)
  f.target(-2.18, 11.631, Math.PI - 0.768, 0.207)
}

// Cedar office, inspired by the half-height counter, plant, blinds
// and dark wall in photo 2 of the city's assessment.
function reception(f, w, d, H) {
  const a = w * 0.5,
    b = d * 0.5
  const teal = 'plaster #305c53'
  f.box(0, 0.004, -1.525, w - 0.224, 0.008, d - 3.189, 'carpet #b8a28d')
  f.box(0, H / 2, -b + 0.132, w - 0.211, H - 0.031, 0.034, teal)
  f.box(0, 0.093, -b + 0.151, w - 0.211, 0.173, 0.025, '#274d46')
  const counter = f.at(-0.961, 1.213)
  counter.box(0, 0.595, 0, 2.658, 1.183, 0.146, 'plaster #e7dabd')
  counter.box(0, 0.061, 0.011, 2.662, 0.115, 0.161, '#335948')
  counter.box(0, 1.194, 0, 2.717, 0.067, 0.289, oakTrim)
  counter.box(1.306, 0.589, 0.024, 0.061, 1.152, 0.132, '#29493d')
  counter.block(0, 0, 2.665, 0.289, 1.235)
  counter.shade(0, 0, 2.722, 0.186)
  book(counter.at(0.937, 0, -0.133, 1.231), 0.22, '#314f55', 0.018, 0.18)
  counter.cyl(-0.66, 1.351, 0.007, 0.221, 0.247, '#518fab')
  counter.cyl(-0.66, 1.473, 0.007, 0.228, 0.038, '#66a6be')
  counter.cyl(-0.66, 1.493, 0.007, 0.182, 0.008, '#375868')
  const desk = f.at(-0.537, -2.865, Math.PI)
  table(desk, 1.727, 0.795, 0.772, oakTrim)
  chair(desk.at(0, 0.748, Math.PI), '#425855', 'office')
  oldScreen(desk.at(0.251, -0.022, 0.147, 0.772))
  looseBooks(desk.at(-0.543, 0.022, 0, 0.775), 2)
  const cabinetEnd = f.at(1.579, -3.864)
  cabinet(cabinetEnd, 1.108, 0.601, 1.091, oakTrim)
  lamp(cabinetEnd.at(0, 0, 0, 1.091))
  const side = f.at(a - 0.511, -1.574, -half)
  bench(side, 1.757, 'fabric #566b57')
  print(side.at(0, -0.382, 0, 1.775), 1.495, 0.983, 0)
  planter(f.at(-a + 0.543, 1.923), 2.067, 4)
  for (const p of f.model.windows) {
    if (p.room !== f.room.id) continue
    const g = frame(f.model, p.x, p.z, p.a, 0, f.room)
    g.box(0, p.head, 0.156, p.w + 0.092, 0.083, 0.071, paper)
    for (let j = 0; j < 25; j++)
      g.box(0, p.head - 0.077 - j * 0.061, 0.163, p.w - 0.022, 0.021, 0.073, paper, 0, 0.379)
    for (const s of sides) g.cyl(0.309 * p.w * s, p.head - 0.807, 0.165, 0.008, 1.511, '#ede1c8')
  }
  f.target(0.574, b - 0.664, Math.PI + 0.196, 0.224)
}

function hospitalBed(f, tone) {
  for (const s of sides) {
    for (const j of sides) {
      const z = j * 0.984,
        x = s * 0.427
      f.cylinder(x, 0.083, z, 0.143, 0.056, 0.143, tire, half, half)
      f.cylinder(x, 0.083, z, 0.076, 0.061, 0.076, steel, half, half)
      f.box(x, 0.173, z, 0.041, 0.112, 0.038, steel)
      f.cyl(x, j === 1 ? 0.578 : 0.651, z, 0.038, j === 1 ? 0.887 : 1.024, enamel)
    }
    f.box(s * 0.446, 0.497, 0, 0.062, 0.173, 1.995, enamel)
    f.box(s * 0.447, 0.739, 0.075, 0.022, 0.135, 1.512, 'fabric ' + tone)
  }
  for (const s of sides) {
    const g = f.at(0, s * 0.981)
    const h = s === 1 ? 1.017 : 1.157
    g.rod([-0.433, h, 0], [0.433, h, 0], 0.047, enamel)
    g.rod([-0.43, 0.739, 0], [0.43, 0.739, 0], 0.041, enamel)
    for (let j = -3; j <= 3; j++) g.cyl(j * 0.108, (h + 0.722) * 0.5, 0, 0.019, h - 0.722, enamel)
  }
  f.box(0, 0.415, 0, 0.899, 0.094, 1.997, 'metal #8a8981')
  f.soft(0, 0.595, 0, 0.947, 0.224, 1.904, 'fabric #ede5d6')
  f.soft(0, 0.72, 0.177, 0.934, 0.144, 1.467, 'fabric ' + tone)
  f.soft(0, 0.791, -0.734, 0.735, 0.189, 0.404, 'fabric #f5ead7', 0, 0.064)
  f.soft(0, 0.793, -0.415, 0.923, 0.092, 0.239, 'fabric #ded5bd')
  f.soft(0, 0.819, 0.737, 0.958, 0.083, 0.351, 'fabric #b1b6a6')
  f.block(0, 0, 0.977, 2.034, 1.121)
  f.shade(0, 0, 0.99, 1.946, 0.58)
}
function curtain(f, H) {
  const rod = H - 0.196
  f.rod([0, rod, -1.623], [0, rod, 1.631], 0.032, enamel)
  for (const z of [-1.611, 1.618]) f.cyl(0, H - 0.105, z, 0.018, 0.192, steel)
  for (let i = 0; i < 12; i++) {
    const z = -1.523 + i * 0.078
    const span = rod - 0.477 + 0.039 * Math.sin(i * 1.151)
    f.cyl(0, rod - 0.107, z, 0.017, 0.169, steel)
    const g = f.at(0, z, i % 2 ? 0.59 : -0.59)
    g.box(0, rod - 0.149 - span * 0.5, 0, 0.019, span, 0.108, 'fabric ' + (i % 2 ? '#98b6a7' : '#aec3af'))
    g.box(0, rod - 0.298, 0, 0.022, 0.084, 0.108, 'fabric #e3dec5')
  }
  f.block(0, -1.101, 0.118, 0.947, H - 0.163)
}
function bay(f, H, i) {
  hospitalBed(f, i % 2 ? '#91aa98' : '#a2b6bb')
  const q = f.at(-0.967, -0.704)
  cabinet(q, 0.567, 0.532, 0.867, '#849687')
  lamp(q.at(0.038, 0.058, 0, 0.871), paper)
  chair(f.at(0.981, 0.327, -half - 0.144), i % 2 ? '#516662' : '#827262', 'soft')
  curtain(f.at(-1.531, 0.118), H)
}
function ward(f, w, d, H) {
  const a = w * 0.5,
    b = d * 0.5
  if (f.room.kind === 'hist-single') {
    bay(f.at(-a + 1.887, -0.316, half), H, 1)
    print(f.at(a - 0.129, 0, -half, 1.689), 1.38, 0.89, 1)
    bench(f.at(a - 0.543, -0.173, -half), 1.854, 'fabric #7b5b44')
    radiator(f.at(0, -b + 0.241), 2.186)
    f.target(0.182, b - 0.724, Math.PI + 0.258, 0.292)
    return
  }
  for (const s of sides) {
    const g = f.at((a - 0.168) * s, 0, -s * half)
    g.box(0, 0.692, 0, d - 0.571, 1.215, 0.062, '#aac2b7')
    g.box(0, 1.291, 0.049, d - 0.622, 0.092, 0.064, oakTrim)
    const count = f.room.era === 4 ? 3 : 2
    sequence(-3.701, 3.701, count, (u, i) => {
      bay(g.at(u, 1.792), H, i + (s > 0 ? 1 : 0))
      print(g.at(u, 0.019, 0, 1.87), 0.977, 0.741, i)
    })
  }
  const desk = f.at(0, -0.683, Math.PI)
  cabinet(desk, 3.989, 0.726, 1.028, '#6f9189')
  const front = f.at(0, -0.287)
  for (let i = -3; i <= 3; i++) {
    front.box(0.541 * i, 0.542, 0, 0.517, 0.743, 0.047, '#9aaea0')
    front.box(0.541 * i, 0.546, 0.021, 0.466, 0.681, 0.024, '#728d81')
  }
  front.box(0, 0.119, 0.009, 3.995, 0.071, 0.058, oakTrim)
  front.box(0, 0.916, 0.007, 3.995, 0.059, 0.071, oakTrim)
  linenCart(f.at(2.879, 1.229, 0.24))
  if (f.room.era === 5) linenCart(f.at(-4.236, 1.883, -half + 0.199))
  const end = f.at(-0.053, -1.705)
  table(end, 3.859, 0.77, 0.792, oakTrim)
  for (const s of sides) {
    chair(end.at(0.903 * s, -0.753), '#6c847a', 'office')
    book(end.at(1.407 * s, 0, 0.093 * s, 0.796), 0.233, paper, 0.037, 0.348)
    lamp(desk.at(s * 1.514, 0.014, 0, 1.031), sage)
  }
  clock(f.at(0, -b + 0.147, 0, 2.036), 0.545)
  f.target(1.143, b - 0.823, Math.PI + 0.789, 0.228)
}

export function cedarDetail(f, w, d, H) {
  switch (f.room.kind.slice(5)) {
    case 'garage':
      garage(f, w, d, H)
      break
    case 'reception':
      reception(f, w, d, H)
      break
    case 'ward':
    case 'single':
      ward(f, w, d, H)
      break
    default:
      return false
  }
  return true
}
