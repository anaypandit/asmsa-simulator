import { sequence } from './model.js'

// The glazed bay looks onto the café. Hursley's reverse photograph
// shows eight lights, two shorter divisions at each end, a deep sill
// and a run of separate tapered plates below it. Dimensions are fitted
// to the photograph in the common floor frame.
const span = 8.748
const extension = 0.467
const silver = 'metal #bdbcb3'
const steel = 'metal #818384'
const web = 'metal #656970'
const edge = 'metal #4b4d50'
const head = 'plaster #e8e0c9'
export const diningSoffit = 2.355

function glazing(frame, width, bottom, top) {
  const f = frame.at(0, 0, Math.PI)
  const h = top - bottom,
    y = (top + bottom) / 2
  const back = -0.107,
    depth = extension - back,
    center = (extension + back) / 2
  // Side returns and cap actually meet the wall, including the
  // interior shelf visible from a seat at the reading desk.
  f.box(0, y, extension, width, h, 0.015, 'glass #aac4c4')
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
  }
  for (const yy of [bottom + 0.025, top - 0.021]) f.box(0, yy, extension, width, 0.042, 0.115, steel)
  for (const u of [-1, -0.8, -0.599, -0.324, -0.043, 0.235, 0.509, 0.755, 1]) {
    const x = (u * (width - 0.058)) / 2
    f.box(x, y, extension - 0.038, 0.068, h, 0.129, steel)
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

export function diningBeam(f) {
  // The beam continues past the ends of the bay to the perimeter
  // columns. The soft plaster below it is lower than the main lobby.
  f.box(0, 3.384, 0.153, 11.12, 0.546, 0.055, steel)
  for (const y of [3.106, 3.656]) f.box(0, y, 0.116, 11.177, 0.047, 0.236, web)
  f.box(0, 3.717, 0.251, span + 0.08, 0.134, 0.584, edge)
  f.box(0, 3.745, 0.337, span + 0.106, 0.042, 0.533, silver)
  const bottom = diningSoffit
  const reach = 1.494
  f.box(0, (3.163 + bottom) / 2, 0.156 - reach / 2, 11.086, 3.163 - bottom, reach, head)
  f.block(0, 0.156 - reach / 2, 11.086, reach, 3.163, 0, bottom, 'soffit')
  for (const x of [-4.231, -2.12, 0, 2.12, 4.231]) {
    f.cyl(x, bottom - 0.001, -0.928, 0.157, 0.018, silver)
    f.cyl(x, bottom - 0.009, -0.928, 0.119, 0.014, 'glow #fff7de')
    f.light(x, bottom - 0.051, -0.928, 1.949, 0.462)
  }
  for (const s of [-1, 1]) {
    const q = f.at(s * 5.393, 0)
    q.box(0, 3.384, 0.194, 0.139, 0.501, 0.051, web)
    for (let i = 0; i < 5; i++) {
      const y = 3.194 + 0.097 * i
      q.cylinder(0, y, 0.223, 0.041, 0.031, 0.041, silver, 0, Math.PI / 2)
      q.cylinder(0, y, 0.239, 0.024, 0.025, 0.024, edge, 0, Math.PI / 2)
    }
  }
  // Each fin has two faces as well as a top and a tapered lower edge.
  sequence(-4.112, 4.112, 15, (x) => {
    const a = x - 0.017,
      b = x + 0.017
    const plate = (t) => [
      [t, 3.652, 0.172],
      [t, 3.652, 0.548],
      [t, 3.59, 0.548],
      [t, 3.202, 0.21],
      [t, 3.202, 0.172],
    ]
    const left = plate(a),
      right = plate(b)
    f.poly(left, web)
    f.poly([...right].reverse(), web)
    for (let i = 1; i <= 3; i++) f.poly([left[i], right[i], right[i + 1], left[i + 1]], edge)
    f.box(x, 3.612, 0.378, 0.095, 0.035, 0.424, edge)
  })
}
