import { cedarSite, whittingtonSite } from './district-sites.js'
import { whittington } from './district-whittington.js'
import { outlines } from './skyline-data.js'
import { houseMesh, trim, batten, seam, block, sash, entry, overhead } from './district-house-mesh.js'

// The Cedar scan joins the main house and lower garage into one mask.
// Fit the ridge, dormer, porch and garage separately in the measured
// roof frame. Offsets of openings, posts and finish details are visual
// estimates from the public street, not measured interior dimensions.
const chalk = '#e0ded5',
  white = '#f3efe2',
  cedar = '#976c4a',
  slate = '#4a4d51',
  lead = '#393f45',
  stone = '#847f75'
function cedarHouse({ cast, box, post, panel, wall, roof, fascia }) {
  const ridge = 3.65
  cast(-5.13, 5.62, -4.66, 4.42)
  cast(-4.85, 1.25, -9.28, -4.65)
  cast(10.26, 18.16, -5.48, 2.91)
  box(-5.13, 5.62, -4.66, 4.42, -7.61, -0.34, '#cccac0', batten)
  box(-4.85, 1.25, -9.28, -4.65, -6.65, -0.35, chalk, batten)
  roof(
    [
      [-5.1, -9.53, -0.29],
      [1.46, -9.53, -0.29],
      [1.46, -4.8, 0.49],
      [-5.1, -4.8, 0.49],
    ],
    slate,
  )
  for (const sign of [-1, 1]) {
    const a = sign > 0 ? 5.62 : -5.13
    wall([a, 4.42 * sign], [a, 0], -0.34, -0.34, chalk, batten, ridge)
    wall([a, 0], [a, -4.42 * sign], -0.34, ridge, chalk, batten, -0.34)
    // Return the steep eaves just to the sides of the dormer.
    // Extending the lower plane across its face bisects the glazing.
    const l = sign > 0 ? -4.61 : -4.96,
      r = sign > 0 ? 4.68 : 5.62
    const h = sign > 0 ? 0.77 : 0.699,
      rise = 1.934
    const z = sign * 4.58,
      edge = sign * (sign > 0 ? 5 : 5.371),
      fold = sign * 1.93
    roof(
      [
        [-5.56, 0, ridge],
        [6.06, 0, ridge],
        [6.06, fold, rise],
        [-5.56, fold, rise],
      ],
      slate,
    )
    for (const [p, q] of [
      [-5.56, l],
      [r, 6.06],
    ]) {
      const end = 4.91 * sign
      roof(
        [
          [p, fold, rise],
          [q, fold, rise],
          [q, end, -0.71],
          [p, end, -0.71],
        ],
        slate,
      )
      wall([sign > 0 ? p : q, end], [sign > 0 ? q : p, end], -0.89, -0.71, white)
    }
    box(l, r, Math.min(z, fold), Math.max(z, fold), -1.34, h, chalk, batten)
    const p = sign > 0 ? l : r,
      q = sign > 0 ? r : l
    wall([p, fold], [p, z], h, rise, chalk, batten, h + 0.14)
    wall([q, z], [q, fold], h, h + 0.14, chalk, batten, rise)
    wall([p, z], [q, z], h, h + 0.14, chalk, batten)
    roof(
      [
        [l - 0.16, fold, rise],
        [r + 0.16, fold, rise],
        [r + 0.16, edge, h],
        [l - 0.16, edge, h],
      ],
      slate,
    )
    wall([p - 0.16 * sign, edge], [q + 0.16 * sign, edge], h - 0.19, h, white)
  }
  for (const x of [-3.28, -1.08, 1.12, 3.32]) {
    panel(x, 4.58, 0, 1, 0.943, -1.18, 0.36, white, sash)
    post(x, 4.65, 1.024, 0.148, -1.223, -1.147, white, trim, true)
  }
  // Two distinct heights behind the chimney. A small lateral gable
  // with a 0.43 pitch, and a lower plane dropping toward the garage.
  const metal = '#333737'
  box(5.44, 7.876, -2.104, 1.098, -6.93, -5.89, stone, block)
  box(5.44, 7.876, -2.104, 1.098, -5.89, -2.551, chalk, batten)
  box(5.39, 7.923, -2.193, 1.164, -2.551, -2.419, metal, trim, true)
  for (const x of [6.745, 7.403]) panel(x, 1.098, 0, 1, 0.651, -5.268, -4.216, white)
  for (const [edge, h] of [
    [-2.293, 0.026],
    [1.427, 0.011],
  ]) {
    roof(
      [
        [5.5, edge, h],
        [8.209, edge, h],
        [8.209, -0.463, 0.835],
        [5.5, -0.463, 0.835],
      ],
      slate,
    )
    const p = edge > 0 ? edge : -0.463,
      q = edge > 0 ? -0.463 : edge
    wall([7.884, p], [7.884, q], -0.079, edge > 0 ? h : 0.835, metal, trim, edge > 0 ? 0.835 : h)
    const z = edge > 0 ? 1.115 : -2.144
    post(7.829, z, 0.115, 0.107, -2.424, 0.032, metal)
    box(5.5, 7.905, z - 0.047, z + 0.047, -0.108, 0.092, metal)
    box(5.5, 7.862, z - 0.042, z + 0.042, -1.452, -1.395, metal)
    for (let j = 0; j < 12; j++) {
      const x = 5.724 + 0.175 * j,
        d = edge > 0 ? 0.017 : -0.017
      wall([x - d, z], [x + d, z], -2.425, -1.437, metal)
    }
  }
  box(7.793, 7.863, -2.128, 1.119, -1.452, -1.395, metal)
  for (let i = 0; i < 17; i++) {
    const z = -1.94 + 0.181 * i
    wall([7.829, z + 0.017], [7.829, z - 0.017], -2.43, -1.437, metal)
  }
  roof(
    [
      [5.59, -5.051, -2.702],
      [9.689, -5.051, -3.806],
      [9.689, -0.11, -3.806],
      [5.59, -0.11, -2.702],
    ],
    lead,
    seam,
  )
  fascia([5.59, -0.11, -2.702], [9.689, -0.11, -3.806], 0.173, lead)
  for (const z of [-4.84, -0.34]) post(9.489, z, 0.155, 0.155, -6.945, -3.751, cedar)
  box(5.37, 6.43, 1.64, 2.56, -6.93, 3.17, stone, block)
  box(5.29, 6.51, 1.57, 2.64, 3.17, 3.31, '#9e9787', trim, true)
  for (const x of [-4.93, 5.44]) post(x, 4.437, 0.16, 0.124, -5.87, -0.34, white)
  // The low shed roof has a very different laser response from the
  // shingles. Its front drip spans almost the full width of the porch.
  cast(-5.06, 5.57, 4.42, 7.06)
  box(-5.06, 5.57, 4.39, 7.06, -7.45, -5.78, '#978e7d', block, true)
  for (let i = 1; i <= 6; i++)
    box(
      -0.73,
      1.37,
      7.02 + (i - 1) * 0.234,
      7.061 + i * 0.234,
      -7.14,
      -5.78 - i * 0.149,
      '#aba295',
      trim,
      true,
    )
  const shed = [
    [-5.28, 4.28, -2.05],
    [5.77, 4.28, -2.05],
    [5.77, 7.56, -3.01],
    [-5.28, 7.56, -3.01],
  ]
  roof(shed, lead, seam)
  roof(
    shed.map(([x, z, h]) => [x, z, h - 0.124]),
    '#76624a',
    trim,
    true,
  )
  fascia(shed[3], shed[2], 0.2, lead)
  fascia(shed[0], shed[3], 0.2, lead)
  fascia(shed[2], shed[1], 0.2, lead)
  box(-5.03, 5.54, 6.73, 6.98, -3.23, -2.925, cedar)
  for (const x of [-4.9, -1.54, 2.06, 5.4]) {
    post(x, 6.84, 0.183, 0.19, -5.78, -3.14, cedar)
    post(x, 6.84, 0.237, 0.24, -5.78, -5.65, stone)
  }
  for (const x of [-3.97, -2.95, 3.47, 4.49]) {
    panel(x, 4.42, 0, 1, 0.98, -5.27, -3.28, '#d4d1c5')
    post(x, 4.49, 1.02, 0.143, -5.317, -5.248, '#cecabb', trim, true)
  }
  panel(0.27, 4.42, 0, 1, 1.17, -5.78, -3.41, '#895538', entry)
  post(0.658, 4.507, 0.09, 0.105, -5, -4.9, '#766446', trim, true)
  // Lower east garage, with a change of slope on the east return.
  box(10.26, 18.16, -5.48, 2.91, -7.56, -3.8, chalk, batten)
  const gable = [
    [9.93, -3.66],
    [13.19, -2.33],
    [15.54, -3.1],
    [18.49, -3.81],
  ]
  for (let i = 1; i < gable.length; i++) {
    const [a, h] = gable[i - 1],
      [b, k] = gable[i]
    roof(
      [
        [a, -5.95, h],
        [b, -5.95, k],
        [b, 3.32, k],
        [a, 3.32, h],
      ],
      slate,
    )
    wall([a, 2.91], [b, 2.91], -3.81, h, chalk, batten, k)
    wall([b, -5.48], [a, -5.48], -3.81, k, chalk, batten, h)
  }
  panel(13.17, 2.91, 0, 1, 5.07, -6.92, -4.27, white, overhead)
  box(10.59, 15.76, 2.91, 3.02, -4.32, -4.205, white, trim, true)
  for (const u of [10.58, 15.76]) post(u, 2.937, 0.156, 0.14, -6.96, -4.246, white)
  panel(16.98, 2.91, 0, 1, 1.029, -6.37, -4.42, white)
  post(16.98, 2.97, 1.078, 0.137, -6.415, -6.351, white, trim, true)
  box(11.68, 14.91, -10.09, -5.48, -6.91, -1.04, '#9d9b8d')
  roof(
    [
      [11.47, -10.27, -0.82],
      [15.11, -10.27, -1.05],
      [15.11, -5.79, -1.05],
      [11.47, -5.79, -0.82],
    ],
    slate,
  )
}

export const localHouse = (group) => group === outlines[73] || group === outlines[89]
export function house(group, point, shade) {
  if (group === outlines[89]) whittington(houseMesh(whittingtonSite, point, shade))
  else cedarHouse(houseMesh(cedarSite, point, shade))
}
