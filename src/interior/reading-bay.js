import { studentLevels } from '../wing-bays.js'
import { sequence } from './model.js'

// The glazed bay looks onto the café. Hursley's reverse photograph
// shows eight lights, two shorter divisions at each end, a deep sill
// and a run of separate tapered plates below it. Dimensions are fitted
// to the photograph in the common floor frame.
const span = 8.748
const extension = 0.467
// The low part of the dining roof reaches its flat section near x=-26.20.
// Align the face of the glazed bay with this change in slope. Its depth
// inside the roof is an estimate from both directions of photography.
export const libraryOverhang = 2.048
const silver = 'metal #bdbcb3'
const steel = 'metal #818384'
const web = 'metal #656970'
const edge = 'metal #4b4d50'
const head = 'plaster #e8e0c9'
export const diningSoffit = 2.437

function glazing(frame, width, bottom, top) {
  const f = frame.at(0, 0, Math.PI)
  const h = top - bottom,
    y = (top + bottom) / 2
  const back = -0.107,
    depth = extension - back,
    center = (extension + back) / 2
  // Side returns and cap actually meet the wall, including the
  // interior shelf visible from a seat at the reading desk.
  f.box(0, y, extension, width, h, 0.015, 'glass #89a6a0 bay')
  f.box(0, y, extension - 0.081, width, h, 0.014, 'glass #677e77')
  f.box(0, bottom - 0.033, center, width + 0.253, 0.068, depth + 0.181, silver)
  f.box(0, bottom - 0.072, center, width + 0.115, 0.047, depth + 0.063, steel)
  f.box(0, bottom + 0.006, center - 0.015, width + 0.027, 0.023, depth + 0.027, '#dfd9c8')
  f.box(0, top + 0.126, center, width + 0.197, 0.276, depth + 0.1, head)
  f.box(0, top + 0.017, extension + 0.041, width + 0.158, 0.036, 0.029, silver)
  for (const s of [-1, 1]) {
    f.box(s * (width / 2 + 0.036), y, center, 0.093, h, depth + 0.029, head)
    f.box(s * (width / 2 + 0.046), y, extension + 0.031, 0.041, h, 0.022, silver)
    f.box(s * (width / 2 + 0.041), y, back, 0.048, h, 0.035, silver)
    // Narrow transparent end fins project beyond the satin mullions.
    f.box(s * (width / 2 + 0.107), y, extension + 0.143, 0.018, h, 0.408, 'glass #b5cfce')
    f.box(s * (width / 2 + 0.107), y, extension + 0.346, 0.014, h, 0.016, edge)
    for (const yy of [top - 0.021, bottom + 0.024])
      f.box(s * (width / 2 + 0.107), yy, extension + 0.143, 0.026, 0.026, 0.422, edge)
  }
  for (const yy of [bottom + 0.025, top - 0.021]) f.box(0, yy, extension, width, 0.042, 0.115, steel)
  for (const u of [-1, -0.8, -0.599, -0.324, -0.043, 0.235, 0.509, 0.755, 1]) {
    const x = (u * (width - 0.058)) / 2
    f.box(x, y, extension - 0.038, 0.068, h, 0.129, steel)
    f.box(x, y, extension + 0.022, 0.079, h, 0.015, 'metal #434441')
    f.box(x, y, extension + 0.031, 0.041, h, 0.03, silver)
    f.box(x, y, extension - 0.111, 0.042, h, 0.02, silver)
  }
}
export const readingWindow = (e, start, end) =>
  e.dz < -0.99
    ? [
        {
          mid: (end - start) / 2,
          width: span,
          base: 0.087,
          head: 2.546,
          interior: true,
          install: glazing,
        },
      ]
    : false

// Short glazed returns close the pockets between the jambs and round
// posts. Their transoms meet the top lights on the long dining walls.
function endLite(f, s, h) {
  const q = f.at(s * 5.265, 0.479, (-s * Math.PI) / 2)
  const trim = 'metal #797c77'
  const pane = (y, H) => q.box(0, y, 0, 0.741, H, 0.014, 'glass #9aafad')
  pane(1.119, 2.053)
  pane((h + 2.174) / 2, h - 2.181)
  for (const y of [0.066, 2.164, h - 0.032]) {
    q.box(0, y, 0, 0.813, 0.065, 0.072, trim)
    q.box(0, y - 0.019, 0.033, 0.812, 0.015, 0.014, silver)
  }
  q.box(0, 0.022, 0, 0.807, 0.043, 0.075, edge)
  for (const x of [-0.363, 0.363]) {
    q.box(x, h / 2, 0, 0.061, h, 0.081, edge)
    q.box(x, h / 2, 0.039, 0.044, h, 0.024, silver)
  }
  q.block(0, 0, 0.803, 0.081, h, 0, 0, 'wall')
  // Wrap the exposed edge of the plaster return, leaving the full
  // clear width of the opening between the two jambs.
  f.box(s * 4.938, h / 2, 0, 0.012, h, 0.176, trim)
  for (const side of [-1, 1]) {
    f.box(s * 4.981, h / 2, side * 0.086, 0.076, h, 0.015, silver)
    f.box(s * 5.122, 0.077, side * 0.084, 0.355, 0.154, 0.014, trim)
  }
}

export function diningBeam(f) {
  // The beam continues past the ends of the bay to the perimeter
  // columns. The soft plaster below it is lower than the main lobby.
  f.box(0, 3.614, 0.153, 11.12, 0.546, 0.055, steel)
  for (const y of [3.336, 3.886]) f.box(0, y, 0.116, 11.177, 0.047, 0.236, web)
  const slab = studentLevels[2] - studentLevels[1]
  f.box(0, (3.88 + slab) / 2, 0.251, span + 0.08, slab - 3.88, 0.584, edge)
  f.box(0, slab - 0.005, 0.337, span + 0.106, 0.042, 0.533, silver)
  for (const side of [-1, 1]) {
    const end = span / 2 + 0.04
    f.box((side * (5.56 + end)) / 2, (3.88 + slab) / 2, 0, 5.56 - end, slab - 3.88, 0.237, head)
  }
  const bottom = diningSoffit
  // The return over the passage continues past the transfer beam.
  const front = 0.153
  const reach = 1.338 + libraryOverhang + front
  const center = front - reach / 2
  const casing = (x, w, near, far) => {
    const at = (near + far) / 2
    f.box(x, (3.31 + bottom) / 2, at, w, 3.31 - bottom, far - near, head)
    f.box(x, bottom + 0.002, at, w, 0.009, far - near - 0.037, 'plaster #d2d0bd')
  }
  // Notch the finish at each side of the 9.885 m opening.
  const jamb = 9.885 / 2
  casing(0, 2 * jamb, front - reach, front)
  for (const s of [-1, 1]) {
    const x = (s * (5.32 + jamb)) / 2
    casing(x, 5.32 - jamb, 0.072 - libraryOverhang, front)
    casing(x, 5.32 - jamb, front - reach, -0.072 - libraryOverhang)
  }
  f.box(0, 3.318, center, 10.666, 0.028, reach + 0.024, silver)
  f.block(0, center, 10.64, reach, 3.332, 0, bottom, 'soffit')
  for (const at of [-0.771, -2.861])
    for (const x of [-4.231, -2.12, 0, 2.12, 4.231]) {
      f.cyl(x, bottom - 0.001, at, 0.157, 0.018, silver)
      f.cyl(x, bottom - 0.009, at, 0.119, 0.014, 'glow #fff7de')
      f.light(x, bottom - 0.051, at, 1.949, 0.462)
    }
  for (const s of [-1, 1]) {
    endLite(f.at(0, -libraryOverhang), s, bottom)
    // Short steel returns tie the beam to the round end columns.
    const q = f.at(s * 5.272, 0)
    q.box(0, 3.614, 0.516, 0.093, 0.51, 0.714, web)
    for (const y of [3.336, 3.886]) q.box(0, y, 0.543, 0.208, 0.047, 0.719, edge)
    q.box(-s * 0.067, 3.614, 0.876, 0.135, 0.501, 0.049, web)
    for (let i = 0; i < 5; i++) {
      const y = 3.424 + 0.097 * i
      q.cylinder(-s * 0.067, y, 0.909, 0.041, 0.031, 0.041, silver, 0, Math.PI / 2)
      q.cylinder(-s * 0.067, y, 0.925, 0.024, 0.025, 0.024, edge, 0, Math.PI / 2)
    }
  }
  // Each fin has two faces as well as a top and a tapered lower edge.
  sequence(-4.112, 4.112, 15, (x) => {
    const a = x - 0.017,
      b = x + 0.017
    const plate = (t) => [
      [t, 3.882, 0.172],
      [t, 3.882, 0.548],
      [t, 3.82, 0.548],
      [t, 3.432, 0.21],
      [t, 3.432, 0.172],
    ]
    const left = plate(a),
      right = plate(b)
    f.poly(left, web)
    f.poly([...right].reverse(), web)
    for (let i = 1; i <= 3; i++) f.poly([left[i], right[i], right[i + 1], left[i + 1]], edge)
    f.box(x, 3.842, 0.378, 0.095, 0.035, 0.424, edge)
  })
}
