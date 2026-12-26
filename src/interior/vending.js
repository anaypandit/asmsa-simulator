import { steel, ink, teal, paper, navy } from './furniture.js'

// The handbook gives the two floors. The alcoves and individual machines
// here are representative, with clear space in front of each cabinet.
const cans = [navy, teal, '#b54939', '#dce5df', '#e7a540', '#427770']
const dark = 'metal #33393e'
function product(a, i, j, drinks) {
  const c = cans[(i + j * 3 + Number(drinks)) % 6]
  if (drinks) {
    a.cyl(0, 0, 0, 0.093, 0.198, c)
    for (const s of [-1, 1]) a.cyl(0, s * 0.099, 0, 0.087, 0.01, steel)
    a.cyl(0, -0.014, 0, 0.094, 0.045, paper)
    a.cyl(0, 0.053, 0, 0.094, 0.009, paper)
  } else {
    a.soft(0, 0, 0, 0.121, 0.157, 0.071, c, 0, -0.115, 0.035 * (j - 1.5))
    a.box(0, 0.013, 0.033, 0.089, 0.042, 0.014, paper, 0, -0.1, 0.115)
    for (const s of [-1, 1]) a.box(0, s * 0.084, -s * 0.012, 0.119, 0.018, 0.024, c)
    a.box(0, -0.041, 0.042, 0.069, 0.009, 0.011, paper)
  }
}
function machine(f, drinks) {
  f.box(0, 1.019, -0.038, 1.054, 1.936, 0.758, dark)
  f.box(0, 0.077, 0, 0.963, 0.154, 0.714, ink)
  f.box(-0.09, 1.191, 0.348, 0.802, 1.431, 0.036, '#171c21')
  for (const u of [-0.499, 0.318, 0.503]) f.box(u, 1.018, 0.399, 0.057, 1.924, 0.156, dark)
  for (const h of [0.494, 1.883]) f.box(-0.091, h, 0.408, 0.781, 0.052, 0.141, dark)
  f.box(0.41, 1.161, 0.391, 0.143, 1.555, 0.138, 'metal #4c5156')
  f.box(-0.09, 0.267, 0.402, 0.788, 0.378, 0.137, dark)
  f.box(-0.09, 0.269, 0.473, 0.682, 0.203, 0.027, ink)
  f.label(-0.09, 0.271, 0.489, 0.268, 0.073, 'PUSH', null, '#b0b6b4')
  f.box(0.417, 1.525, 0.465, 0.124, 0.077, 0.018, 'glow #90d9d2')
  f.box(0.417, 1.26, 0.471, 0.128, 0.21, 0.064, ink)
  f.box(0.417, 1.297, 0.508, 0.083, 0.071, 0.022, 'glow #6597b4')
  f.box(0.417, 1.187, 0.509, 0.091, 0.008, 0.024, 'glow #61c483')
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++)
      f.box(0.417 + 0.038 * (j - 1), 1.058 - 0.039 * i, 0.47, 0.028, 0.025, 0.027, steel)
  f.box(0.409, 0.758, 0.467, 0.116, 0.041, 0.037, ink)
  const n = drinks ? 6 : 5
  for (let i = 0; i < 5; i++) {
    const y = 0.586 + i * 0.255
    for (let j = 0; j < n; j++)
      product(f.at(-0.09 + 0.72 * ((j + 0.5) / n - 0.5), 0.409, 0, y + 0.128), i, j, drinks)
    f.box(-0.09, y, 0.421, 0.765, 0.026, 0.112, steel)
    f.box(-0.09, y, 0.479, 0.766, 0.021, 0.007, ink)
    for (let j = 0; j < n; j++)
      f.box(-0.09 + 0.72 * ((j + 0.5) / n - 0.5), y, 0.484, 0.057, 0.012, 0.004, paper)
  }
  f.box(-0.09, 1.188, 0.491, 0.759, 1.325, 0.009, 'glass #b8dce8')
  f.box(-0.09, 1.837, 0.478, 0.726, 0.021, 0.016, 'glow #f4fcff')
  f.light(-0.09, 1.676, 0.664, 1.37, 0.273, '#e7faff')
  f.block(0, 0, 1.066, 0.983, 2.004)
  f.shade(0, 0, 1.11, 0.951, 0.74)
}
export function vending(back) {
  machine(back.at(-0.552, 0), false)
  machine(back.at(0.552, 0), true)
}
