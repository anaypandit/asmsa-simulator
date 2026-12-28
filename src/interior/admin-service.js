import { mounted } from './mounts.js'
import { half, seed } from './model.js'
import { steel, ink, navy, cabinet, cup, table, lineLight, print, chair } from './furniture.js'
import { pine, black, linen, led, pearl, downlight, cafe } from './admin-fixtures.js'

const pi = Math.PI
const china = '#f6f5ef',
  enamel = 'metal #d2d0c8'
function basin(f) {
  f = mounted(f, 0.217)
  f.box(0, 0.731, 0.011, 0.597, 0.186, 0.411, china)
  f.soft(0, 0.819, 0.019, 0.644, 0.053, 0.472, china)
  f.soft(0, 0.846, 0.05, 0.443, 0.018, 0.299, '#c8cfcd')
  f.cyl(0, 0.855, 0.022, 0.054, 0.006, steel)
  f.cyl(0.066, 0.932, -0.163, 0.044, 0.166, steel)
  f.rod([0.066, 1.006, -0.163], [0.066, 1.006, -0.009], 0.033, steel)
  f.cyl(0.066, 0.988, -0.009, 0.034, 0.05, steel)
  f.cyl(0, 0.454, 0, 0.076, 0.368, steel)
  f.rod([0, 0.314, 0], [0, 0.314, -0.213], 0.074, steel)
  f.block(0, 0, 0.629, 0.467, 0.848)
}

function toilet(f) {
  f.soft(0, 0.217, 0.006, 0.349, 0.429, 0.474, china)
  f.cyl(0, 0.369, 0.053, 0.408, 0.146, china, 0.568)
  f.cyl(0, 0.449, 0.053, 0.429, 0.045, '#e6e8e2', 0.569)
  f.cyl(0, 0.473, 0.064, 0.293, 0.014, '#a9b7b7', 0.391)
  f.soft(0, 0.678, -0.255, 0.439, 0.492, 0.172, china)
  f.soft(0, 0.93, -0.255, 0.457, 0.042, 0.185, china)
  f.box(-0.148, 0.843, -0.155, 0.064, 0.036, 0.026, steel)
  f.block(0, 0, 0.448, 0.692, 0.964)
}

export function wash(f, w, d, H) {
  const deep = d > 2.2
  const rear = f.at(0, -d / 2 + 0.116)
  rear.box(0, 1.331, 0, w - 0.198, 2.654, 0.024, 'tile #c4ccc9')
  rear.box(0, 2.628, 0.016, w - 0.198, 0.061, 0.018, '#41666d')
  toilet(rear.at(deep ? -0.333 : -0.689, 0.374))
  const side = deep ? f.at(w / 2 - 0.098, -0.028, -half) : rear.at(0.699, 0.023)
  basin(side.at(0, 0.264))
  for (const x of [-0.291, 0.291]) side.box(x, 1.628, -0.017, 0.038, 1.078, 0.073, steel)
  side.box(0, 1.613, 0.04, 0.739, 0.972, 0.067, steel)
  side.box(0, 1.615, 0.077, 0.681, 0.909, 0.021, 'metal #c6d4d5')
  side.mirror(0, 1.615, 0.091, 0.681, 0.909)
  side.box(0, 2.151, 0.054, 0.693, 0.064, 0.086, led)
  const rail = mounted(f.at(-w / 2 + 0.116, -d / 2 + 0.749, half), 0.0115)
  rail.rod([-0.492, 0.799, 0.069], [0.415, 0.799, 0.069], 0.031, steel)
  for (const x of [-0.488, 0.411]) rail.rod([x, 0.799, -0.013], [x, 0.799, 0.071], 0.029, steel)
  rail.box(-0.127, 1.146, 0.029, 0.283, 0.216, 0.081, china)
  rail.cylinder(-0.127, 1.058, 0.082, 0.126, 0.204, 0.126, '#f0eee5', 0, 0, half)
  downlight(f, H)
  f.target(
    deep ? -0.1 : 0.039,
    d / 2 - (deep ? 0.455 : 0.324),
    pi + (deep ? -0.168 : 0.037),
    deep ? 0.324 : 0.573,
  )
}

function envelopes(f, x, z) {
  for (let j = 0; j < 3; j++) {
    const g = f.at(x, z, j * 0.036, j * 0.059)
    g.box(0, 0.026, 0, 0.315, 0.054, 0.228, '#e3e0d4')
    g.box(0, 0.027, 0, 0.063, 0.058, 0.231, j % 2 ? navy : '#518078')
  }
}

export function copy(f, w, d, H) {
  const back = f.at(-0.484, -d / 2 + 0.601)
  back.soft(0, 0.438, 0, 0.891, 0.786, 0.741, '#e5e4df')
  back.box(0, 0.223, -0.005, 0.861, 0.409, 0.683, '#3a4244')
  for (let i = 0; i < 3; i++) {
    const y = 0.178 + i * 0.187
    back.box(0, y, 0.359, 0.802, 0.171, 0.036, enamel)
    back.box(0, y + 0.049, 0.384, 0.314, 0.026, 0.024, ink)
  }
  back.box(0, 0.74, 0.297, 0.773, 0.167, 0.157, ink)
  back.box(0, 0.855, 0, 0.916, 0.069, 0.728, enamel)
  back.soft(0, 0.959, -0.123, 0.78, 0.168, 0.444, enamel)
  back.soft(0, 1.052, -0.143, 0.571, 0.042, 0.357, black)
  back.box(0.234, 0.944, 0.345, 0.31, 0.063, 0.151, ink, 0, 0.351)
  back.box(0.234, 0.977, 0.351, 0.247, 0.012, 0.106, '#436578', 0, 0.351)
  back.box(-0.482, 0.812, -0.01, 0.267, 0.038, 0.396, black, 0, 0, -0.113)
  back.block(0, 0, 0.974, 0.778, 1.119)
  for (const x of [-0.329, 0.329]) for (const z of [-0.231, 0.231]) back.cyl(x, 0.034, z, 0.064, 0.067, ink)
  const paper = f.at(0.574, -d / 2 + 0.423)
  cabinet(paper, 0.929, 0.516, 1.033, linen)
  envelopes(paper.at(0, 0, 0, 1.033), 0.115, 0)
  const side = f.at(w / 2 - 0.349, 0.404, -half)
  cabinet(side, 1.648, 0.397, 0.879, linen)
  envelopes(side.at(0, 0, 0, 0.879), -0.346, 0)
  const upper = mounted(side, 0.227)
  upper.box(0, 1.737, -0.054, 1.662, 0.604, 0.346, linen)
  for (let i = -1; i <= 1; i++) upper.box(i * 0.543, 1.737, 0.132, 0.536, 0.589, 0.041, enamel)
  lineLight(f.at(0, 0, half), 1.967, H, 0.147)
  f.target(-w / 2 + 0.568, 0.757, pi - 0.496, 0.251)
}

function fridge(f) {
  f.soft(0, 1.017, 0, 0.703, 1.969, 0.631, enamel)
  f.box(0, 0.059, 0, 0.628, 0.118, 0.548, black)
  for (const [y, h] of [
    [0.729, 1.346],
    [1.716, 0.578],
  ]) {
    f.soft(0, y, 0.343, 0.694, h, 0.089, 'metal #c2c4bf')
    f.rod([-0.248, y - h * 0.338, 0.428], [-0.248, y + h * 0.338, 0.428], 0.024, black)
    for (const s of [-1, 1])
      f.rod([-0.248, y + s * h * 0.338, 0.369], [-0.248, y + s * h * 0.338, 0.428], 0.021, black)
  }
  f.block(0, 0.03, 0.718, 0.712, 2.008)
}

export function breakRoom(f, w, d, H) {
  const pantry = f.at(-w / 2 + 0.442, -1.436, half)
  cabinet(pantry, 0.697, 0.592, 2.025, linen)
  const side = f.at(-w / 2 + 0.431, -0.143, half)
  cabinet(side, 1.714, 0.586, 0.891, linen)
  const high = mounted(side.at(0, -0.133), 0.1665)
  high.box(0, 1.974, 0, 1.733, 0.718, 0.333, '#6f685a')
  for (const k of [-1, 0, 1]) {
    high.box(k * 0.564, 1.974, 0.177, 0.553, 0.71, 0.043, linen)
    high.box(k * 0.564 + 0.201, 1.811, 0.21, 0.021, 0.176, 0.026, steel)
  }
  high.box(0, 1.598, 0.124, 1.591, 0.033, 0.059, led)
  const top = side.at(0, 0.014, 0, 0.891)
  top.box(-0.412, 0, 0.012, 0.557, 0.022, 0.394, steel)
  top.box(-0.412, 0.016, 0.012, 0.47, 0.013, 0.314, '#7b8382')
  top.rod([-0.412, 0, -0.19], [-0.412, 0.267, -0.19], 0.028, steel)
  top.rod([-0.412, 0.267, -0.19], [-0.412, 0.267, -0.014], 0.026, steel)
  top.cyl(-0.412, 0.229, -0.014, 0.031, 0.082, steel)
  top.box(0.498, 0.157, -0.045, 0.302, 0.306, 0.244, ink)
  top.box(0.498, 0.313, 0.066, 0.298, 0.08, 0.233, black)
  top.box(0.498, 0.021, 0.126, 0.282, 0.038, 0.177, black)
  cup(top.at(0.482, 0.126, 0, 0.042))
  fridge(f.at(-w / 2 + 0.47, 1.245, half))
  cafe(f.at(0.389, -0.948), { chairs: 4, diameter: 0.823, offset: pi / 4, color: '#395361', plant: true })
  print(f.at(w / 2 - 0.115, -0.456, -half, 1.629), 1.108, 0.733, 1)
  lineLight(f.at(0, 0, half), 2.095, H, 0.217)
  f.target(-0.056, d / 2 - 0.582, pi + 0.059, 0.302)
}

// An illustrated archive. The papers and labels are intentionally blank.
function shelf(f, w, rows, mode) {
  const pitch = 0.403,
    depth = 0.492,
    h = rows * pitch + 0.165
  for (const x of [-1, 1])
    for (const z of [-1, 1]) f.box(x * (w / 2 - 0.025), h / 2, z * 0.225, 0.048, h, 0.042, steel)
  f.box(0, h / 2, -0.217, w, h, 0.024, '#999994')
  const rnd = seed([f.x, f.z, f.a])
  for (let i = 0; i <= rows; i++) {
    const y = 0.144 + i * pitch
    f.box(0, y, 0, w, 0.048, depth, enamel)
    if (i === rows) continue
    const n = Math.floor((w - 0.101) / 0.381)
    const unit = (w - 0.111) / n
    for (let j = 0; j < n; j++) {
      if (rnd() < 0.134) continue
      const g = f.at((j - (n - 1) / 2) * unit, 0, 0, y + 0.024)
      if (mode === 'folders' || (mode === 'mixed' && rnd() < 0.304)) {
        const c = ['#57717d', '#456473', '#738276', '#8d644a', '#b18e65'][Math.floor(rnd() * 5)]
        for (let k = 0; k < 5; k++) {
          const a = g.at((k - 2) * 0.069, 0)
          a.box(0, 0.151, 0, 0.066, 0.302, 0.301, c)
          a.box(0, 0.182, 0.152, 0.043, 0.146, 0.007, '#f0edd9')
          a.box(0, 0.053, 0.153, 0.021, 0.017, 0.007, '#242b30')
        }
      } else {
        const c = mode === 'boxes' ? '#c29f71' : rnd() > 0.64 ? '#d4c4a8' : '#ded9ca'
        g.box(0, 0.144, 0, 0.351, 0.288, 0.407, c)
        g.box(0, 0.298, 0, 0.364, 0.039, 0.426, c)
        g.box(0, 0.217, 0.206, 0.096, 0.023, 0.011, '#4c4a42')
        g.box(0, 0.134, 0.206, 0.176, 0.081, 0.012, '#eeeadc')
      }
    }
  }
  f.block(0, 0, w, depth, h)
  f.shade(0, 0, w, depth)
}

export function storage(f, w, d, H, supply) {
  const i = f.room.variation || 0
  const g = supply ? pine(f, 1.791, 32.51) : f
  if (supply) {
    w = 3.902
    d = 5.68
  }
  const wall = g.at(-w / 2 + 0.414, i === 3 ? -0.503 : -0.184, half)
  shelf(wall, supply ? 4.098 : 2.921, 4, supply ? 'boxes' : 'mixed')
  const rear = g.at(i === 3 ? 0 : supply ? 0.111 : 0.281, -d / 2 + 0.444)
  const front = g.at(w / 2 - 0.425, supply || i === 3 ? 0.379 : -0.176, -half)
  if (supply) {
    shelf(rear, 2.789, 4, 'boxes')
    cabinet(g.at(0.091, d / 2 - 0.562, pi), 2.667, 0.607, 0.916, linen)
    envelopes(g.at(0.057, d / 2 - 0.569, 0, 0.916), 0.741, 0)
    for (const z of [0.34, 1.254]) chair(front.at(z, 0), navy, 'soft')
    for (const z of [-1.338, 1.342]) downlight(g.at(0, z), H)
    g.target(w / 2 - 0.551, -0.973, -1.018, 0.26)
  } else {
    if (i >= 2) shelf(front, 1.962, 4, i === 2 ? 'boxes' : 'folders')
    else {
      cabinet(front, 1.862, 0.496, 0.886, i === 1 ? enamel : linen)
      envelopes(front.at(0, 0, 0, 0.886), 0.338, 0)
    }
    if (i % 2) shelf(rear, w - (i === 3 ? 0.47 : 1.679), 4, 'boxes')
    else cabinet(rear, w - 1.634, 0.471, 1.384, enamel)
    lineLight(g.at(0, 0, half), 1.824, H, 0.143)
    if (i === 3) g.target(-w / 2 + 1.727, d / 2 - 0.973, pi - 0.198, 0.204)
    else g.target(w / 2 - 0.872, d / 2 - 0.534, pi + 0.552, 0.216)
  }
}

export function archive(f, w, d, H) {
  const rear = f.at(0, -d / 2 + 0.459)
  for (const s of [-1, 1]) shelf(rear.at(s * 2.052, 0), 3.969, 5, s === 1 ? 'boxes' : 'mixed')
  for (const x of [-3.964, -2.224, -0.515])
    shelf(f.at(x, 0.107, half), 2.811, 5, x < -2.3 ? 'boxes' : 'mixed')
  const side = f.at(3.913, -1.131, -half)
  cabinet(side, 1.469, 0.692, 1.261, enamel)
  const files = f.at(-2.071, d / 2 - 0.438, pi)
  cabinet(files, 3.966, 0.496, 1.41, enamel)
  envelopes(files.at(0, 0, 0, 1.41), 0.713, 0)
  const work = f.at(3.071, d / 2 - 0.551, pi)
  table(work, 1.773, 0.718, 0.806, pearl)
  envelopes(work.at(0, 0, 0, 0.806), 0.395, 0)
  for (const x of [-2.988, 0.292, 3.114]) lineLight(f.at(x, 0, half), 2.882, H, 0.203)
  f.target(1.157, d / 2 - 0.567, pi + 0.613, 0.206)
}
