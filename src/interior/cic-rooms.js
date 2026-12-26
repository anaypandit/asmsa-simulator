import { studio } from './cic-studio.js'
import { half } from './model.js'
import {
  book,
  cabinet,
  chair,
  computer,
  cup,
  ink,
  lineLight,
  maple,
  navy,
  oak,
  paper,
  planter,
  sofa,
  stacks,
  steel,
  table,
  teal,
} from './furniture.js'
import { circulation } from './cic-circulation.js'
import { labs } from './cic-labs.js'
import { notes, pencils, pinboard, sink } from './teach-details.js'
import { canvasStudy, graphicsDisplay } from './teach-gallery.js'
import { dspace } from './teach-fabrication.js'

const trim = 'metal #515552'
const surface = 'stone #d4d1c4'
const walnut = 'oak #886245'
const glow = 'glow #fff3d6'

// The small galleries and workrooms use the same bench, chair and cabinet
// heights as the teaching rooms. No identifying office or student labels.
function lounge(f, w, d) {
  const wall = f.at(0, -d / 2 + 0.153)
  canvasStudy(wall.at(0, 0, 0, 1.677), 1.512, 1, true)
  sofa(wall.at(0.018, 0.516), 2.037, 'fabric #506263')
  const q = f.at(w / 2 - 0.545, 0.757, -half)
  sofa(q, 2.242, 'fabric #716954')
  table(q.at(-0.294, 1.126), 0.852, 0.852, 0.414, maple, true)
  book(q.at(-0.239, 1.113, 0.164, 0.419), 0.216, navy)
  planter(f.at(0.918, -1.15), 1.776)
  f.target(-0.837, 2.331, Math.PI - 0.314, 0.189)
}
function compact(f, w, d) {
  const art = f.room.id === 'prototype'
  const a = f.at(0, -d / 2 + 0.566)
  const width = Math.min(w - 0.451, 2.446)
  table(a, width, 0.755, 0.748, maple)
  if (art) {
    pinboard(a.at(0, -0.435), 2.085, true)
    for (let i = 0; i < 3; i++) {
      const m = a.at(-0.613 + i * 0.271, -0.052, 0.231 * i, 0.748)
      m.cyl(0, 0.108, 0, 0.172, 0.216, ['#7c9884', '#bc7840', '#668595'][i])
      m.cylinder(0, 0.252, 0, 0.092, 0.083, 0.172, '#d3c4ad')
    }
  } else {
    computer(a.at(-0.121, -0.124, 0.013, 0.751), 'Studio', true)
  }
  notes(a.at(0.489, 0.143, -0.085, 0.752))
  pencils(a.at(width / 2 - 0.152, -0.177, 0, 0.752))
  chair(a.at(-0.08, 0.639, Math.PI + 0.091), '#445057', 'office')
  if (w > 3.5) {
    cabinet(f.at(-w / 2 + 0.374, 0.602, half), 1.543, 0.49, 0.82, walnut)
    planter(f.at(-w / 2 + 0.371, 0.966, 0, 0.824), 0.622)
    chair(f.at(w / 2 - 0.582, 0.682, -1.727), navy, 'soft')
  }
  f.target(0.093, d / 2 - 0.596, Math.PI, 0.224)
}
function print(f, w, d) {
  const a = f.at(0, -d / 2 + 0.461)
  cabinet(a, w - 0.254, 0.64, 0.748, 'oak #b8946d')
  const copier = a.at(0.435, -0.021, 0, 0.749)
  copier.soft(0, 0.231, 0, 0.592, 0.462, 0.523, '#d5d6d0')
  copier.soft(0, 0.393, 0, 0.605, 0.148, 0.541, '#3a4241')
  copier.box(0, 0.498, 0, 0.572, 0.068, 0.466, '#ccd1ce')
  copier.box(0, 0.212, 0.252, 0.45, 0.075, 0.063, ink)
  copier.box(0, 0.178, 0.344, 0.348, 0.017, 0.185, '#616360')
  copier.box(-0.016, 0.193, 0.327, 0.202, 0.011, 0.143, paper)
  copier.box(-0.076, 0.409, 0.275, 0.194, 0.09, 0.029, 'glow #69989c')
  for (const x of [-0.745, -0.362]) {
    for (let i = 0; i < 3; i++) {
      a.box(x, 0.785 + i * 0.071, -0.063, 0.302, 0.062, 0.238, i % 2 ? '#c6caac' : paper)
    }
  }
  f.target(-0.306, d / 2 - 0.243, Math.PI - 0.088, 0.537)
}
function kitchenette(a, w) {
  cabinet(a, w, 0.699, 0.907, 'oak #b5936d')
  a.box(0, 0.912, 0, w + 0.048, 0.036, 0.714, surface)
  a.box(0, 1.029, -0.328, w + 0.048, 0.214, 0.048, surface)
  sink(a.at(-w * 0.255, -0.02, 0, 0.935))
  const b = a.at(w * 0.259, -0.046, 0, 0.932)
  b.soft(0, 0.173, 0, 0.586, 0.346, 0.457, steel)
  b.box(-0.051, 0.17, 0.239, 0.434, 0.309, 0.021, ink)
  b.box(-0.072, 0.175, 0.252, 0.319, 0.227, 0.009, '#394141')
  b.box(0.237, 0.271, 0.234, 0.081, 0.036, 0.012, 'glow #95bc96')
  b.box(0.139, 0.185, 0.272, 0.024, 0.178, 0.029, steel)
  for (let i = 0; i < 4; i++) {
    b.box(0.227, 0.224 - 0.045 * i, 0.236, 0.064, 0.016, 0.015, ink)
  }
  cup(a.at(0.094, -0.091, 0, 0.932), teal)
  cup(a.at(-0.048, 0.096, 0, 0.932), '#9f7552')
  a.box(0, 2.046, -0.182, w, 0.608, 0.319, walnut)
  const n = Math.ceil(w / 0.491)
  for (let i = 0; i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5)
    a.box(x, 2.046, -0.008, w / n - 0.009, 0.597, 0.044, 'oak #c2a179')
    a.box(x + 0.124, 1.899, 0.036, 0.015, 0.121, 0.027, trim)
  }
  a.box(0, 1.735, -0.027, w - 0.101, 0.019, 0.041, glow)
  a.light(0, 1.685, 0.059, 1.638, 0.449)
}
function fridge(a) {
  a.soft(0, 0.954, 0, 0.936, 1.906, 0.759, trim)
  a.soft(0, 0.409, 0.393, 0.914, 0.734, 0.076, steel)
  for (const s of [-1, 1]) {
    a.soft(s * 0.231, 1.346, 0.394, 0.454, 1.092, 0.076, steel)
    a.box(s * 0.069, 1.247, 0.463, 0.041, 0.678, 0.05, trim)
  }
  a.box(0, 0.669, 0.463, 0.736, 0.035, 0.042, trim)
  a.block(0, 0.048, 0.939, 0.858, 1.911)
}
function breakRoom(f, w, d) {
  kitchenette(f.at(-0.209, -d / 2 + 0.473), 3.755)
  fridge(f.at(-w / 2 + 0.528, 0.416, half))
  f.target(w / 2 - 0.607, 0.164, -1.838, 0.273)
}
function catering(f, w, d, H) {
  kitchenette(f.at(0.14, -d / 2 + 0.472), 3.435)
  fridge(f.at(-w / 2 + 0.651, -d / 2 + 0.542))
  const back = f.at(0, d / 2 - 0.482, Math.PI)
  cabinet(back, 5.031, 0.716, 0.903, '#909691')
  for (let i = 0; i < 5; i++) {
    const q = back.at((i - 2) * 0.914, 0, 0, 0.912)
    for (let j = 0; j < 3; j++) {
      q.cyl(0, 0.013 + j * 0.027, 0, 0.351, 0.026, paper)
      q.cyl(0, 0.028 + j * 0.027, 0, 0.317, 0.007, '#c0c1b7')
    }
  }
  const island = f.at(-0.131, 0.173)
  cabinet(island, 2.643, 0.824, 0.926, 'metal #909691')
  island.box(0, 0.935, 0, 2.778, 0.058, 0.894, steel)
  for (const s of [-1, 1]) {
    const q = island.at(s * 0.739, -0.067)
    q.box(0, 1.052, 0, 0.641, 0.176, 0.404, trim)
    q.soft(0, 1.155, 0, 0.716, 0.04, 0.425, steel)
    q.box(0, 1.187, 0, 0.117, 0.047, 0.031, ink)
  }
  lineLight(island, 2.657, H, 0.396)
  f.target(-2.021, 1.349, 2.352, 0.209)
}

function wash(f, w) {
  const s = f.room.id.endsWith('1') ? 1 : -1
  const vanity = f.at(s * (w / 2 - 0.452), -0.608, -s * half)
  vanity.box(0, 0.847, 0, 3.282, 0.069, 0.664, surface)
  vanity.box(0, 0.687, 0.269, 3.221, 0.287, 0.069, walnut)
  vanity.block(0, 0, 3.292, 0.672, 0.884)
  vanity.mirror(0, 1.61, -0.247, 3.008, 1.072, 3, 0.166)
  for (const x of [-1.058, 0, 1.058]) {
    const a = vanity.at(x, 0)
    a.cyl(0, 0.885, 0, 0.529, 0.035, paper, 0.402)
    a.cyl(0, 0.909, 0, 0.428, 0.024, '#a7acad', 0.314)
    a.cyl(0, 0.925, -0.055, 0.041, 0.008, trim)
    a.rod([0, 0.875, -0.24], [0, 1.052, -0.24], 0.036, steel)
    a.rod([0, 1.052, -0.24], [0, 1.052, -0.106], 0.035, steel)
    a.box(0, 1.611, -0.311, 0.941, 1.116, 0.07, steel)
    a.box(0, 1.61, -0.267, 0.892, 1.072, 0.029, '#a4b5b7')
    a.box(0, 2.221, -0.172, 0.912, 0.056, 0.169, glow)
  }
  const wall = f.at(-s * (w / 2 - 0.119), -0.469, s * half)
  const gray = 'metal #91968e'
  const bays = [-2.178, -1.013, 0.147, 2.178]
  for (const x of bays) {
    wall.box(x, 1.077, 0.81, 0.036, 1.784, 1.614, gray)
    wall.box(x, 0.147, 1.516, 0.049, 0.294, 0.057, steel)
    wall.block(x, 0.809, 0.041, 1.622, 1.979)
  }
  for (let i = 0; i < 3; i++) {
    const width = bays[i + 1] - bays[i]
    const a = wall.at((bays[i] + bays[i + 1]) / 2, 0)
    a.box(0, 0.612, 0.131, 0.453, 0.737, 0.208, paper)
    a.ball(0, 0.328, 0.498, 0.432, 0.337, 0.578, paper)
    a.cyl(0, 0.45, 0.509, 0.436, 0.047, paper, 0.58)
    a.cyl(0, 0.481, 0.51, 0.334, 0.024, '#b2bcba', 0.417)
    a.block(0, 0.414, 0.497, 0.82, 0.981)
    // Open end bay and two cubicles with the same recessed toe space.
    if (i < 2) {
      a.box(0, 1.069, 1.612, width - 0.059, 1.767, 0.042, 'metal #adb1ad')
      a.box(width / 2 - 0.12, 1.114, 1.65, 0.07, 0.105, 0.045, steel)
      a.block(0, 1.613, width - 0.033, 0.052, 1.963)
    }
  }
  wall.box(0, 1.989, 1.613, 4.389, 0.057, 0.073, steel)
  f.target(s * 0.498, 2.105, Math.PI - 0.032 * s, 0.231)
}
function practice(f, w, d) {
  if (f.room.id === 'practice') {
    const k = f.at(-0.218, -d / 2 + 0.402)
    k.box(0, 0.708, 0, 1.389, 0.103, 0.408, ink)
    for (let i = 0; i < 52; i++) {
      const x = (i - 25.5) * 0.023
      k.box(x, 0.759, 0.106, 0.021, 0.023, 0.191, paper)
      if (![1, 4].includes(i % 7) && i < 51) k.box(x + 0.012, 0.786, 0.063, 0.013, 0.028, 0.108, ink)
    }
    for (const s of [-1, 1]) {
      k.beam([0.42 * s, 0.031, 0], [-0.412 * s, 0.708, 0], 0.034, trim)
      k.box(0.42 * s, 0.029, 0, 0.051, 0.056, 0.503, trim)
    }
    k.block(0, 0, 1.405, 0.511, 0.817)
    chair(k.at(-0.021, 0.637, Math.PI), '#484944', 'dark')
    for (const x of [-0.692, -0.079, 0.534]) {
      k.box(x, 1.846, -0.261, 0.524, 1.378, 0.108, 'fabric #b7ad94')
    }
  } else {
    stacks(f.at(0.022, -d / 2 + 0.39), w - 0.306, 1.904, 5)
    cabinet(f.at(w / 2 - 0.393, 0.338, -half), 1.381, 0.511, 0.834, walnut)
    for (let i = 0; i < 4; i++) {
      book(f.at(w / 2 - 0.391, 0.138, 0.074 * i, 0.837 + i * 0.03), 0.244, i % 2 ? paper : navy)
    }
  }
  f.target(-0.048, d / 2 - 0.424, Math.PI, 0.421)
}
function equipment(f, w, d) {
  const north = f.room.id === 'equipment-north'
  for (const [i, z] of [-1.099, 0.079, 1.256].entries()) {
    const q = f.at(-w / 2 + 0.727, z, half)
    if (north && i < 2) {
      for (let j = 0; j < i + 1; j++) {
        const cart = q.at(0, 0, 0, j * 0.722)
        cart.box(0, 0.369, 0, 1.025, 0.662, 0.701, '#33343a')
        for (const s of [-1, 1]) {
          cart.box(s * 0.49, 0.371, 0, 0.033, 0.658, 0.717, steel)
          cart.box(0, 0.361 + s * 0.324, 0, 1.017, 0.037, 0.714, steel)
          cart.box(s * 0.226, 0.361, 0.367, 0.14, 0.079, 0.033, steel)
        }
      }
      q.block(0, 0, 1.035, 0.732, (i + 1) * 0.722)
    } else {
      for (let j = 0; j < 5; j++) {
        chair(q.at(0, 0.029 * j, 0, j * 0.093), '#736f69', 'dark', false)
      }
      q.block(0, 0.055, 0.535, 0.598, 1.263)
    }
  }
  for (const s of [-1, 1]) {
    const dolly = f.at(0.011, s * (d / 2 - 0.848), s < 0 ? 0 : Math.PI)
    dolly.box(0, 0.162, 0, 1.815, 0.078, 0.743, trim)
    for (const x of [-0.783, 0.783]) {
      dolly.box(x, 0.061, 0, 0.091, 0.123, 0.694, ink)
      dolly.box(x, 0.883, -0.341, 0.042, 1.526, 0.037, trim)
    }
    for (let i = 0; i < 4; i++) {
      dolly.cylinder(0, 1.019, -0.182 + i * 0.081, 1.638, 0.064, 1.638, i % 2 ? maple : oak, 0, half)
    }
    dolly.block(0, 0, 1.817, 0.744, 1.853)
  }
  f.target(w / 2 - 0.577, 1.616, -2.512, 0.219)
}

// Original student-project examples for the display cases. These are
// illustrative exhibits rather than replicas of a particular class show.
function bridge(a) {
  for (const v of [-0.118, 0.118]) {
    for (let i = 0; i < 10; i++) {
      const x = i * 0.144 - 0.72
      const point = (u, j) => [u, 0.027 + (j % 2) * 0.288, v]
      a.beam(point(x, i), point(x + 0.144, i + 1), 0.011, oak)
    }
    a.box(0, 0.027, v, 1.471, 0.021, 0.014, walnut)
    a.box(0, 0.318, v, 1.182, 0.018, 0.014, walnut)
  }
  for (let i = 0; i < 19; i++) a.box((i - 9) * 0.079, 0.021, 0, 0.074, 0.011, 0.312, maple)
  for (let i = 0; i < 5; i++) a.box((i - 2) * 0.288, 0.318, 0, 0.014, 0.019, 0.25, oak)
}
function exhibition(f, w, d, H) {
  const samples = ['#516e73', '#a4aa75', '#cc975b', '#9e6a4c', '#845f59']
  const loc = [-6.23, -3.497, -0.77, 4.758, 8.165]
  const wall = f.at(0, -d / 2 + 0.132)
  for (const [i, x] of loc.entries()) {
    const bay = wall.at(x - f.x, 0)
    // Backs and reveals define the bays on the workshop side of the loop.
    bay.box(0, 1.41, 0, 2.394, 2.82, 0.058, walnut)
    for (const s of [-1, 1]) bay.box(s * 1.187, 1.407, 0.386, 0.071, 2.812, 0.768, oak)
    bay.box(0, 2.786, 0.386, 2.358, 0.086, 0.768, walnut)
    bay.box(0, 2.731, 0.625, 2.215, 0.027, 0.058, glow)
    bay.light(0, 2.663, 0.59, 2.379, 0.639)
    bay.box(0, 1.714, 0.078, 2.305, 1.974, 0.078, 'fabric #e2dac7')
    cabinet(bay.at(0, 0.398), 2.291, 0.746, 0.847, i % 2 ? maple : walnut, false)
    bay.block(0, 0.393, 2.458, 0.768, 0.846)
    const top = bay.at(0, 0.471, 0, 0.867)
    if (i === 1 || i === 4) {
      canvasStudy(bay.at(0, 0.223, 0, 1.931), 1.435, i === 1 ? 2 : 1, true)
      for (let j = 0; j < 7; j++) {
        const q = top.at((j - 3) * 0.213, 0, 0.056 * j)
        for (let k = 0; k < 4; k++) {
          q.box(0, 0.038 + k * 0.064, 0, 0.171, 0.063, 0.171, samples[(i + j + k) % 5], k * 0.127)
        }
      }
    } else if (i === 2) {
      pinboard(bay.at(0, 0.193), 1.949, true)
      for (let j = 0; j < 5; j++) {
        const col = samples[j],
          off = Math.sin(j) * 0.059
        top.cyl((j - 2) * 0.361, 0.134 + off, 0, 0.19, 0.267 + off * 2, col)
        top.cylinder((j - 2) * 0.361, 0.332 + 2 * off, 0, 0.094, 0.132, 0.191, col)
      }
    } else {
      bridge(top)
      graphicsDisplay(bay.at(0, 0.182, 0, 1.957), 1.728, i)
    }
    bay.box(0, 0.702, 0.796, 0.644, 0.099, 0.022, navy)
    bay.label(
      0,
      0.703,
      0.81,
      0.581,
      0.085,
      ['Structures', 'Color studies', 'Product design', 'Prototypes', 'Composition'][i],
      null,
      paper,
    )
  }
  for (let i = 0; i < 6; i++) lineLight(f.at((i - 2.5) * 2.899, 0.614), 2.693, H, 0.261)
  f.target(-w / 2 + 0.715, 1.112, half + 0.322, 0.147)
}
function team(f, w, d) {
  const wall = f.at(0, -d / 2 + 0.174)
  if (f.room.id === 'ideas') {
    pinboard(wall, 2.472, true)
    const a = f.at(-0.142, -0.202)
    table(a, 1.128, 1.128, 0.751, maple, true)
    for (const s of [-1, 1]) chair(a.at(0.813 * s, 0, -s * half), s < 0 ? teal : navy, 'soft')
    notes(a.at(0.041, -0.134, 0.153, 0.753))
    pencils(a.at(-0.174, 0.18, 0, 0.753))
  } else if (f.room.id === 'modeling') {
    const desk = wall.at(0, 0.442)
    table(desk, w - 0.639, 0.785, 0.742, maple)
    bridge(desk.at(0.253, 0.006, 0.089, 0.743))
    chair(desk.at(-0.351, 0.674, Math.PI - 0.165), '#424c4d', 'stool')
    pencils(desk.at(-0.972, -0.014, 0, 0.744))
    graphicsDisplay(wall.at(0, 0, 0, 1.843), 1.726, 4)
  } else {
    const a = wall.at(0, 0.251)
    cabinet(a, w - 0.456, 0.604, 0.832, walnut)
    for (let j = 0; j < 3; j++) {
      a.box(0, 1.149 + 0.42 * j, -0.123, w - 0.466, 0.041, 0.405, maple)
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 0.477
        a.box(
          x,
          1.303 + 0.42 * j,
          -0.092,
          0.429,
          0.269,
          0.319,
          ['#c39b6d', '#939486', '#6a7d7c'][(i + j) % 3],
        )
        a.box(x, 1.321 + 0.42 * j, 0.073, 0.104, 0.031, 0.019, steel)
      }
    }
    planter(f.at(w / 2 - 0.57, 0.714), 1.451)
  }
  f.target(-0.069, d / 2 - 0.476, Math.PI - 0.046, 0.287)
}
const details = {
  ...circulation,
  ...labs,
  lounge,
  compact,
  print,
  break: breakRoom,
  wash,
  catering,
  practice,
  equipment,
  gallery: exhibition,
  studio,
  team,
  design: dspace,
}
export function cicRoom(f, w, d, H) {
  const use = f.room.cicUse
  if (!use) return false
  details[use](f, w, d, H)
  return true
}
