import { half } from './model.js'
import { ink, steel } from './furniture.js'

// July 10, 2025, Addendum 6, §114500 page 2. The equipment list
// specifies rooms and nominal products, not locations within a room.
// Manufacturer overall dimensions in inches, including projections.
// Use the 25 cu ft WRS315SNHM as a proxy for the ambiguous WRS3155NHM.
const inch = 0.0254
function envelope(width, height, depth) {
  return { w: width * inch, h: height * inch, d: depth * inch }
}
const equipment = {
  range: envelope(30, 47.25, 27.875),
  oven: envelope(21.75, 12.875, 17.75),
  refrigerator: envelope(35.875, 69.625, 33.625),
  bin: envelope(30, 50, 34),
}
const chrome = 'metal #a3a6a7'
const brushed = 'metal #b9b9b8'
const edge = 'metal #636768'
const dark = '#242529'
const sides = [-1, 1]

export function electricRange(f, ceiling) {
  const { w, h, d } = equipment.range
  const back = -d / 2,
    front = d / 2
  f.box(0, 0.468, -0.033, w - 0.007, 0.842, d - 0.081, edge)
  f.box(0, 0.09, front - 0.07, w - 0.012, 0.169, 0.035, brushed)
  f.box(0, 0.51, front - 0.075, w - 0.01, 0.641, 0.064, chrome)
  f.box(0, 0.461, front - 0.044, w - 0.061, 0.479, 0.012, dark)
  f.soft(0, 0.468, front - 0.037, w - 0.186, 0.297, 0.013, 'metal #3d3a38')
  for (const x of [-0.299, 0.299]) f.rod([x, 0.766, front - 0.065], [x, 0.766, front - 0.017], 0.037, edge)
  f.rod([-0.341, 0.766, front - 0.017], [0.341, 0.766, front - 0.017], 0.034, steel)
  f.box(0, 0.878, back + 0.325, w, 0.038, 0.65, chrome)
  f.box(0, 0.904, back + 0.325, w - 0.024, 0.014, 0.63, dark)
  // Four surface elements with a smaller ring inside the right front.
  for (const side of sides)
    for (const row of sides) {
      const x = side * 0.194,
        z = 0.013 + row * 0.139,
        diameter = (row === 1 ? 9 : 6) * inch
      f.cyl(x, 0.912, z, diameter, 0.003, 'metal #848180')
      f.cyl(x, 0.914, z, diameter - 0.007, 0.003, 'metal #343335')
      if (side === 1 && row === 1) {
        f.cyl(x, 0.916, z, 6 * inch, 0.002, edge)
        f.cyl(x, 0.918, z, 6 * inch - 0.007, 0.002, 'metal #343335')
      }
    }
  f.soft(0, (h + 0.886) / 2, back + 0.052, w - 0.007, h - 0.886, 0.104, brushed)
  f.box(0, 1.064, back + 0.104, 0.256, 0.159, 0.018, ink)
  f.label(0, 1.089, back + 0.117, 0.092, 0.041, '12:00', null, '#b2dfcd', 0, true)
  for (const x of [-0.305, -0.187, 0.187, 0.305]) {
    f.cylinder(x, 1.066, back + 0.122, 0.083, 0.039, 0.083, edge, 0, half)
    f.cylinder(x, 1.066, back + 0.145, 0.068, 0.021, 0.068, chrome, 0, half)
    f.box(x, 1.066, back + 0.161, 0.017, 0.059, 0.018, dark)
  }
  f.block(0, 0, w, d, h)
  // Estimated vent hood and task lighting.
  f.box(0, 1.746, back + 0.251, 0.804, 0.132, 0.504, brushed)
  f.box(0, 1.673, back + 0.215, 0.677, 0.016, 0.296, 'mesh #727579')
  f.box(0, 1.663, back + 0.422, 0.475, 0.016, 0.057, 'glow #fff9da')
  f.box(0, (1.803 + ceiling) / 2, back + 0.171, 0.392, ceiling - 1.803, 0.315, chrome)
  f.light(0, 1.65, back + 0.425, 1.1, 0.514, '#fff3dc', true)
}

export function refrigerator(f) {
  const { w, h, d } = equipment.refrigerator
  const front = d / 2
  f.box(0, 0.015, -0.071, w - 0.069, 0.03, d - 0.207, dark)
  f.box(0, h / 2, -0.069, w - 0.013, h - 0.048, d - 0.138, edge)
  f.box(0, 0.055, front - 0.132, w - 0.025, 0.087, 0.031, dark)
  for (let i = 0; i < 4; i++) f.box(0, 0.027 + i * 0.016, front - 0.114, w - 0.067, 0.006, 0.009, chrome)
  const seam = -0.075
  for (const s of sides) {
    const x = seam / 2 + (s * w) / 4
    f.soft(x, h / 2 + 0.036, front - 0.094, w / 2 - s * seam - 0.007, h - 0.104, 0.086, brushed)
    f.box(x, h - 0.013, front - 0.091, 0.078, 0.026, 0.065, chrome)
    const u = seam + s * 0.041
    for (const y of [0.529, 1.41]) f.rod([u, y, front - 0.072], [u, y, front - 0.017], 0.029, edge)
    f.cyl(u, 0.97, front - 0.017, 0.034, 0.955, chrome)
  }
  f.block(0, 0, w, d, h)
}

export function countertopOven(f) {
  const { w, h, d } = equipment.oven
  const front = d / 2
  f.soft(0, h / 2, -0.018, w, h, d - 0.036, edge)
  f.box(0, h / 2, front - 0.021, w - 0.008, h - 0.019, 0.03, brushed)
  f.box(-0.045, h / 2, front - 0.005, w - 0.123, h - 0.072, 0.008, dark)
  f.box(-0.044, h / 2, front - 0.002, w - 0.188, h - 0.122, 0.006, 'mesh #3f4243')
  f.box(0.218, h / 2 + 0.02, 0.222, 0.082, 0.21, 0.007, ink)
  f.box(0.218, 0.244, 0.226, 0.063, 0.026, 0.003, '#395853')
  for (let i = 0; i < 4; i++)
    for (let j = -1; j <= 1; j++)
      f.box(0.218 + j * 0.022, 0.11 + i * 0.027, 0.226, 0.016, 0.011, 0.002, chrome)
  f.box(0.218, 0.048, 0.224, 0.074, 0.026, 0.006, steel)
}

// D570 storage bin with a sloping, lift-up lid and open space under
// the insulated tub. The bid does not specify a separate ice maker.
export function iceBin(f) {
  const { w, h, d } = equipment.bin
  const front = d / 2,
    back = -front
  for (const s of sides)
    for (const t of sides) {
      f.cyl(0.297 * s, 0.085, 0.344 * t, 0.054, 0.161, chrome)
      f.cyl(0.297 * s, 0.014, 0.344 * t, 0.065, 0.027, dark)
    }
  f.soft(0, 0.498, 0, w, 0.69, d, brushed)
  f.box(0, 0.177, 0, w - 0.008, 0.047, d - 0.01, edge)
  f.box(0, 1.026, back + 0.239, w, 0.472, 0.478, chrome)
  const lo = [0, 0.817, front - 0.021],
    hi = [0, h - 0.032, back + 0.493]
  const lid = 'metal #44484a'
  for (const s of sides) {
    const x = s * (w / 2 - 0.023)
    const face = [
      [x, 0.8, front - 0.013],
      [x, h - 0.041, back + 0.461],
      [x, 0.8, back + 0.395],
    ]
    f.poly(s > 0 ? face : face.reverse(), chrome)
    f.beam([x, ...lo.slice(1)], [x, ...hi.slice(1)], 0.038, lid)
  }
  f.beam(lo, hi, w - 0.068, lid, 0.043)
  f.box(0, h - 0.024, back + 0.254, w, 0.048, 0.508, dark)
  f.box(0, 0.846, front - 0.026, 0.342, 0.057, 0.053, dark)
  f.box(0, 0.837, front - 0.009, 0.286, 0.029, 0.024, chrome)
  f.block(0, 0, w, d, h)
}
