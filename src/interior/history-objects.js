import { half, sequence } from './model.js'
import { paper, steel, ink, book } from './furniture.js'
import { sides, oakTrim, walnut, brass, bronze, lamp, sage, looseBooks, plaque } from './history-details.js'

export function catalogue(f) {
  const casework = 'oak #a4764c'
  for (const s of sides)
    for (const t of sides) f.box(s * 1.062, 0.147, t * 0.304, 0.078, 0.294, 0.081, walnut)
  f.box(0, 0.752, 0, 2.266, 1.019, 0.726, walnut)
  f.box(0, 0.25, 0, 2.314, 0.079, 0.844, oakTrim)
  f.box(0, 1.273, 0, 2.328, 0.069, 0.806, casework)
  f.box(0, 1.314, 0, 2.374, 0.023, 0.833, walnut)
  for (const s of sides) {
    const g = f.at(1.094 * s, 0)
    g.box(0, 0.735, 0.374, 0.057, 1.008, 0.046, casework)
    g.box(0.047 * s, 0.76, 0, 0.019, 0.864, 0.588, oakTrim)
  }
  sequence(-0.902, 0.902, 7, (x, i) => {
    for (let j = 0; j < 6; j++) {
      const g = f.at(x, 0.367, 0, 0.38 + j * 0.151)
      g.box(0, 0, 0, 0.294, 0.141, 0.035, (i + j) % 3 === 0 ? oakTrim : casework)
      g.box(0, 0.017, 0.024, 0.171, 0.074, 0.016, brass)
      g.box(0, 0.018, 0.034, 0.157, 0.052, 0.006, paper)
      g.box(0, 0.021, 0.038, 0.095, 0.006, 0.002, bronze)
      g.box(0, -0.034, 0.041, 0.119, 0.021, 0.044, brass)
    }
  })
  f.block(0, 0, 2.369, 0.846, 1.332)
  f.shade(0, 0, 2.258, 0.768, 0.501)
  lamp(f.at(-0.839, -0.121, 0, 1.326))
  looseBooks(f.at(0.897, 0.127, -0.126, 1.326), 2)
  plaque(f.at(0, 0.037, 0, 1.431), 0.904, 'Card catalog', 0.182)
  f.box(0, 1.342, 0.021, 0.972, 0.036, 0.122, bronze)
}

function trolley(f, w, d, h, finish) {
  for (const s of sides)
    for (const t of sides) {
      const g = f.at(s * (w / 2 - 0.023), t * (d / 2 - 0.023))
      g.cylinder(0, 0.077, 0, 0.146, 0.064, 0.146, ink, half, half)
      g.cylinder(0, 0.077, 0, 0.071, 0.077, 0.071, steel, half, half)
      g.cyl(0, (h + 0.06) / 2, 0, 0.029, h - 0.053, finish)
    }
  f.box(0, 0.209, 0, w, 0.052, d, finish)
  for (const s of sides) {
    f.rod([-w * 0.5, h, s * d * 0.5], [w * 0.5, h, s * d * 0.5], 0.04, finish)
    f.rod([w * 0.5 * s, h, -d * 0.5], [w * 0.5 * s, h, d * 0.5], 0.04, finish)
  }
  f.block(0, 0, w + 0.032, d + 0.034, h + 0.038)
  f.shade(0, 0, w, d, 0.29)
}
export function parcelCart(f) {
  trolley(f, 1.336, 0.721, 1.034, steel)
  for (const s of sides) {
    const x = 0.585
    const g = f.at(0, s * 0.358, s < 0 ? Math.PI : 0)
    g.box(0, 0.721, -0.024, 1.185, 0.592, 0.029, 'fabric #687b69')
    g.box(0, 0.503, -0.006, 1.188, 0.054, 0.025, 'fabric #b4aa87')
    for (const t of sides) g.rod([-t * x, 0.221, 0.018], [t * x, 0.965, 0.018], 0.029, steel)
    g.box(x + 0.02, 0.722, -0.356, 0.026, 0.594, 0.671, 'fabric #778571')
  }
  for (const [x, z, h, w, d] of [
    [-0.367, 0.043, 0.541, 0.394, 0.521],
    [0.081, -0.188, 0.677, 0.432, 0.266],
    [0.411, 0.116, 0.652, 0.297, 0.269],
  ]) {
    const g = f.at(x, z, x * 0.174, 0.485)
    g.box(0, h / 2, 0, w, h, d, '#ad8860')
    g.box(0, h - 0.043, 0, w + 0.009, 0.092, d + 0.009, '#bea178')
    g.box(0, h + 0.006, 0, 0.036, 0.008, d + 0.011, '#e4c183')
    g.box(0.051, h + 0.009, 0.061, 0.121, 0.004, 0.072, paper)
  }
}
export function linenCart(f) {
  trolley(f, 1.163, 0.678, 0.955, 'metal #8d9990')
  for (const y of [0.516, 0.893]) {
    f.box(0, y, 0, 1.12, 0.028, 0.611, 'metal #d7d2bc')
    for (const s of sides) f.box(0, y + 0.048, s * 0.297, 1.113, 0.092, 0.02, steel)
  }
  for (const s of sides)
    for (const y of [0.236, 0.533]) {
      for (let j = 0; j < 3; j++)
        f.soft(
          s * 0.264,
          y + j * 0.077 + 0.036,
          0,
          0.483,
          0.076,
          0.511,
          'fabric ' + (s < 0 ? '#b5bfae' : '#dddbca'),
        )
    }
  f.cyl(0.294, 0.917, 0.043, 0.198, 0.023, steel)
  f.cyl(0.294, 1.067, 0.043, 0.189, 0.281, paper)
  f.cyl(0.294, 1.211, 0.043, 0.202, 0.028, steel)
  book(f.at(-0.243, 0.045, 0.076, 0.909), 0.273, sage, 0.034, 0.364)
}

export function camera(f) {
  for (let i = 0; i < 3; i++) {
    const t = f.at(0, 0, (i * 2 * Math.PI) / 3)
    t.rod([0, 0.023, 0.476], [0, 0.961, 0.125], 0.036, ink)
    t.rod([0, 0.386, 0.341], [0, 1.128, 0.059], 0.058, steel)
    t.rod([0, 0.373, 0.346], [0, 0.313, 0], 0.021, 'metal #716c5c')
    t.cyl(0, 0.016, 0.474, 0.059, 0.03, ink)
  }
  f.cyl(0, 0.719, 0, 0.032, 0.832, steel)
  f.cyl(0, 1.144, 0, 0.156, 0.093, ink)
  f.box(0, 1.253, 0, 0.336, 0.149, 0.139, ink)
  for (const h of [1.196, 1.326]) f.box(0, h, 0, 0.338, 0.027, 0.141, steel)
  f.box(0, 1.356, -0.014, 0.123, 0.057, 0.124, ink)
  for (const s of sides) f.cyl(0.12 * s, 1.35, 0, 0.074, 0.036, steel)
  f.cylinder(0, 1.265, 0.126, 0.156, 0.123, 0.156, '#393c39', 0, half)
  for (const z of [0.076, 0.125, 0.17]) f.cylinder(0, 1.265, z, 0.158, 0.011, 0.158, ink, 0, half)
  f.cylinder(0, 1.265, 0.195, 0.113, 0.016, 0.113, '#273e4b', 0, half)
  f.cylinder(0, 1.265, 0.203, 0.093, 0.011, 0.093, ink, 0, half)
  f.block(0, 0, 0.773, 0.819, 1.382)
}

export function rolledMats(f) {
  trolley(f, 3.116, 0.94, 0.994, bronze)
  for (const s of sides)
    for (let j = 0; j < 3; j++) {
      const g = f.at(0, s * 0.197, half, 0.407 + 0.386 * j)
      g.cylinder(0, 0, 0, 0.379, 2.939, 0.379, 'fabric ' + (j % 2 ? '#4a6771' : '#775743'), 0, half)
      for (const t of sides) {
        g.cylinder(0, 0, t * 0.771, 0.395, 0.058, 0.395, 'fabric #c0af83', 0, half)
        for (let k = 0; k < 3; k++) {
          const r = 0.295 - k * 0.084
          g.cylinder(0, 0, t * (1.473 + k * 0.006), r, 0.01, r, k === 1 ? '#817664' : '#4a4d49', 0, half)
        }
      }
    }
}
export function weights(f) {
  for (const s of sides) {
    const g = f.at(s * 1.293, 0)
    g.box(0, 0.484, 0, 0.076, 0.948, 0.068, steel)
    g.box(0, 0.048, 0, 0.132, 0.078, 0.654, ink)
  }
  for (const h of [0.37, 0.778]) {
    for (const s of sides) f.box(s * 1.293, h, 0, 0.059, 0.051, 0.296, steel)
    for (const s of sides) f.box(0, h, s * 0.113, 2.71, 0.047, 0.062, steel)
    sequence(-1.078, 1.078, 8, (x, i) => {
      const size = (h > 0.5 ? 0.172 : 0.224) + 0.018 * Math.floor(i / 2)
      const k = f.at(x, 0, 0, h + 0.024 + size * 0.5)
      k.rod([0, 0, -0.204], [0, 0, 0.204], 0.031, steel)
      for (const s of sides) {
        k.cylinder(0, 0, s * 0.151, size, 0.103, size, 'rubber #42433e', 0, half)
        k.cylinder(0, 0, s * 0.207, size * 0.721, 0.018, size * 0.721, '#292e2f', 0, half)
        k.cylinder(0, 0, s * 0.219, 0.042, 0.012, 0.042, steel, 0, half)
      }
    })
  }
  f.block(0, 0, 2.723, 0.655, 1.029)
  f.shade(0, 0, 2.653, 0.463, 0.437)
}
export function paddedBench(f) {
  for (const x of [-0.528, 0.661]) {
    f.box(x, 0.055, 0, 0.093, 0.096, 0.723, ink)
    f.box(x, 0.224, 0, 0.075, 0.342, 0.077, steel)
  }
  f.box(0, 0.375, 0, 1.462, 0.064, 0.104, steel)
  f.soft(0.521, 0.459, 0, 0.491, 0.117, 0.389, 'fabric #554b49')
  f.soft(-0.287, 0.551, 0, 1.084, 0.119, 0.412, 'fabric #554b49', 0, 0, -0.165)
  f.block(0, 0, 1.656, 0.724, 0.697)
  f.shade(0, 0, 1.435, 0.501, 0.414)
}
