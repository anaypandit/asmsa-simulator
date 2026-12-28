import { half, sequence, frame } from './model.js'
import { linenCart } from './history-objects.js'
import { paper, steel, chair, table, cabinet, lineLight, book, planter } from './furniture.js'
import {
  sides,
  oakTrim,
  sage,
  bench,
  print,
  plaque,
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

// Representative grounds equipment in the room marked on the garage
// plan. No contemporary inventory or manufacturer is implied.
function mowerRoom(f, w, d) {
  const a = w / 2,
    b = d / 2
  cabinet(f.at(0, -b + 0.411), w - 0.619, 0.608, 0.931, 'metal #7c8d87')
  for (const s of sides) {
    const p = f.at(s * 1.317, -b + 0.385, 0, 0.924)
    p.box(0, 0.159, 0, 0.645, 0.307, 0.346, 'metal #7d493c')
    p.box(0, 0.32, 0, 0.67, 0.064, 0.384, 'metal #8a4a3a')
    p.rod([-0.114, 0.407, 0], [0.114, 0.407, 0], 0.041, tire)
    for (const k of sides) p.box(k * 0.136, 0.376, 0, 0.047, 0.076, 0.034, steel)
  }
  for (const s of sides) {
    const g = f.at(s * 1.269, -0.101, 0.24 * s)
    const color = s < 0 ? 'metal #884336' : 'metal #486d59'
    g.cyl(0, 0.163, -0.219, 0.689, 0.146, color)
    g.soft(0, 0.28, -0.248, 0.449, 0.149, 0.403, tire)
    g.cyl(0, 0.39, -0.247, 0.346, 0.103, tire)
    g.cyl(0, 0.449, -0.247, 0.271, 0.023, steel)
    for (const i of sides) {
      g.rod([0.223 * i, 0.172, -0.071], [0.283 * i, 1.032, 0.792], 0.032, steel)
      for (const z of [-0.477, 0.058]) {
        const r = z < 0 ? 0.101 : 0.147
        g.cylinder(0.304 * i, r, z, 2 * r, 0.073, 2 * r, tire, half, half)
        g.cylinder(0.344 * i, r, z, 1.22 * r, 0.026, 1.22 * r, hub, half, half)
      }
    }
    g.rod([-0.285, 1.032, 0.792], [0.285, 1.032, 0.792], 0.047, tire)
    g.soft(0, 0.28, 0.24, 0.413, 0.319, 0.56, 'fabric #434840')
    g.block(0, 0.109, 0.718, 1.402, 1.066)
    g.shade(0, -0.079, 0.739, 0.946)
  }
  for (let i = 0; i < 5; i++) {
    const z = 0.69 - 0.354 * i
    f.rod([a - 0.216, 0.043, z], [a - 0.139, 1.679, z], 0.039, oakTrim)
    f.box(a - 0.223, 0.106, z, 0.071, 0.16, 0.313, '#82755a')
  }
  f.target(0.129, b - 0.644, Math.PI + 0.12, 0.367)
}

function garage(f, w, d, H) {
  const a = w / 2,
    b = d / 2
  const concrete = 'stone #aaa795',
    edge = '#e0c373'
  const lane = (z) => [z < -0.251 ? -7.485 : -a, z < -7.441 ? 6.885 : z > 6.929 && z < 12.79 ? 6.445 : a]
  // Long rows of square piers and exposed concrete downstands.
  sequence(-10.951, 11.317, 4, (z) => {
    const [lo, hi] = lane(z)
    f.box((lo + hi) / 2, H - 0.143, z, hi - lo - 0.178, 0.284, 0.366, concrete)
    for (const x of [-5.693, 0.367, 5.887]) {
      const g = f.at(x, z)
      g.box(0, H * 0.5, 0, 0.497, H, 0.493, concrete)
      g.box(0, 0.375, 0, 0.521, 0.734, 0.524, edge)
      g.box(0, 0.113, 0, 0.532, 0.191, 0.537, '#525657')
      g.box(0, H - 0.371, 0, 0.944, 0.229, 0.832, concrete)
      g.block(0, 0, 0.533, 0.537, H)
      g.shade(0, 0, 0.636, 0.632, 0.521)
    }
  })
  for (const x of [-5.693, 0.367, 5.887]) f.box(x, H - 0.083, 0, 0.327, 0.161, d - 0.167, concrete)
  for (const z of [-13.263, -7.092, 0.172, 7.244, 13.457]) {
    const [lo, hi] = lane(z)
    for (const x of [-9.409, -2.717, 4.668, 10.121])
      if (x > lo + 1.113 && x < hi - 1.113) lineLight(f.at(x, z), 2.014, H, 0.182)
  }
  for (const s of sides)
    for (let i = 0; i < 7; i++) {
      const z = s * (1.053 + i * 2.204)
      const [lo, hi] = lane(z)
      f.box((lo + hi) / 2, 0.002, z, hi - lo - 0.219, 0.003, 0.013, '#827e74')
    }
  const stalls = [
    [3.567, -4.891, 'metal #b6ae96', -0.089, -0.014],
    [-9.413, 2.345, 'metal #46606c', 0.095, 0.019],
    [4.527, 0.159],
    [-9.413, 7.648],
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
  const counter = f.at(-0.892, 1.213)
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
      f.cylinder(x, 0.0715, z, 0.143, 0.056, 0.143, tire, half, half)
      f.cylinder(x, 0.0715, z, 0.076, 0.061, 0.076, steel, half, half)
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
// The side bays are only about three metres deep in the old
// diagram. Keep the cross-passage to the tower clear at their end.
function patient(f, w, d, H) {
  const a = w / 2,
    b = d / 2
  if (d < 3.6) {
    const at = f.at(-a + 1.896, 0.007, half)
    hospitalBed(at, '#8ba6a7')
    lamp(at.at(-0.829, -0.631, 0, 0.77), paper)
    cabinet(at.at(-0.829, -0.631), 0.518, 0.464, 0.769, '#849687')
    const g = f.at(a - 2.756, -b + 0.517)
    bench(g, 1.4, 'fabric #80785e')
    print(g.at(0, -0.393, 0, 1.604), 1.298, 0.93, 2)
    f.target(a - 0.794, 0.513, -half - 0.138, 0.226)
    return
  }
  if (w < 5.04) {
    hospitalBed(f.at(-a + 1.197, -b + 1.27), '#8babb2')
    const side = f.at(-a + 0.453, -b + 0.512)
    cabinet(side, 0.434, 0.634, 0.802, '#799387')
    lamp(side.at(0, 0.04, 0, 0.803), paper)
    bench(f.at(a - 0.602, -b + 1.62, -half), 1.853, 'fabric #7a6854')
    print(f.at(a - 0.133, -b + 1.62, -half, 1.579), 1.446, 0.967, 1)
    f.target(0.091, b - 0.661, Math.PI + 0.265, 0.242)
    return
  }
  const near = -b + (w >= 7.6 ? 1.593 : 1.684)
  if (w >= 7.6) {
    for (const s of sides) bay(f.at(s * (a - 2.357), near), H, s > 0 ? 1 : 0)
  } else {
    bay(f.at(-a + 2.011, near), H, 1)
    const g = f.at(a - 0.647, near, -half)
    bench(g, 1.751, 'fabric #6c8880')
    print(g.at(0, -0.511, 0, 1.524), 1.39, 0.891, 1)
  }
  if (d > 6.2) {
    const wall = f.at(-a + 0.448, b - 1.574, half)
    cabinet(wall, 2.146, 0.598, 0.876, '#829086')
    looseBooks(wall.at(0.411, 0, 0, 0.877), 2)
    lamp(wall.at(-0.66, 0.031, 0, 0.878), paper)
    if (w > 5.4) linenCart(f.at(a - 0.833, b - 1.582, 0.089))
  }
  f.target(0.023, Math.min(b - 0.632, f.room.points.length > 4 ? 0.502 : 2.741), Math.PI + 0.173, 0.255)
}
function nursingGallery(f) {
  const g = f.at(0, 0, -half)
  const desk = g.at(0, 0, Math.PI)
  cabinet(desk, 4.034, 0.827, 1.064, '#69877e')
  for (const s of sides) {
    chair(desk.at(s * 0.891, -0.954, 0.041 * s), '#6a766d', 'office')
    book(desk.at(0.822 * s, -0.057, 0.077 * s, 1.064), 0.216, paper)
    lamp(desk.at(1.531 * s, 0.022, 0, 1.065), sage)
  }
  linenCart(g.at(-3.144, -0.243, -half + 0.11))
  f.target(-0.226, 7.519, Math.PI - 0.153, 0.126)
}

export function cedarDetail(f, w, d, H) {
  switch (f.room.kind.slice(5)) {
    case 'station':
      nursingGallery(f)
      break
    case 'patient':
      patient(f, w, d, H)
      break
    case 'mower':
      mowerRoom(f, w, d)
      break
    case 'garage':
      garage(f, w, d, H)
      break
    case 'reception':
      reception(f, w, d, H)
      break
    default:
      return false
  }
  return true
}
