import { mounted } from './mounts.js'
import { codingExercise } from './cic-coursework.js'
import { studio, photoStore } from './cic-studio.js'
import { half, sequence, seed } from './model.js'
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
import { rack, carton, tub } from './workshop-fixtures.js'

const trim = 'metal #515552'
const surface = 'stone #d4d1c4'
const walnut = 'oak #886245'
const glow = 'glow #fff3d6'

// The small galleries and workrooms use the same bench, chair and cabinet
// heights as the teaching rooms. No identifying office or student labels.
function lounge(f, w, d) {
  const wall = f.at(0, d / 2 - 0.153, Math.PI)
  canvasStudy(wall.at(0, 0, 0, 1.677), 1.512, 1, true)
  const q = f.at(w / 2 - 0.632, -0.736, -half)
  sofa(q, 2.006, 'fabric #716954')
  table(q.at(0.556, 1.083), 0.661, 0.661, 0.414, maple, true)
  book(q.at(0.589, 1.103, 0, 0.419), 0.191, navy)
  planter(f.at(0.278, -1.649), 1.395)
  f.target(-1.016, -0.612, 1.067, 0.202)
}
function compact(f, w, d) {
  const art = f.room.id === 'team'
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
  } else if (f.room.id === 'computing-workroom') {
    for (const s of [-1, 1])
      computer(a.at(s * 0.432, -0.116, -s * 0.138, 0.753), codingExercise(5 + s), s > 0)
    pinboard(f.at(w / 2 - 0.137, -0.848, -half), 1.714, true)
    chair(f.at(0.501, -0.655, Math.PI - 0.123), '#526170', 'office')
    cabinet(f.at(w / 2 - 0.378, 0.921, -half), 1.212, 0.455, 0.85, walnut)
    planter(f.at(w / 2 - 0.381, 1.14, 0, 0.857), 0.704)
  } else {
    computer(a.at(-0.157, -0.124, 0.013, 0.751), 'ASMSA', true)
    const rack = f.at(w / 2 - 0.367, 0.245, -half)
    stacks(rack, 1.94, 1.59, 4)
    for (let i = 0; i < 3; i++)
      book(rack.at(-0.457, 0, 0.097 * i, 1.59 + 0.039 * i), 0.201, i % 2 ? navy : teal, 0.038)
    planter(rack.at(0.523, -0.032, 0, 1.596), 0.567)
    canvasStudy(f.at(-w / 2 + 0.168, -0.715, half, 1.667), 1.469, 4, true)
    for (let i = 0; i < 4; i++)
      book(a.at(-0.858, -0.087, -0.157 * i, 0.75 + 0.034 * i), 0.225, i % 2 ? navy : paper, 0.033)
  }
  notes(a.at(f.room.id === 'computing-workroom' ? -0.928 : 0.489, 0.143, -0.085, 0.752))
  pencils(a.at(width / 2 - 0.152, -0.177, 0, 0.752))
  chair(
    a.at(f.room.id === 'computing-workroom' ? -0.516 : -0.08, 0.639, Math.PI + 0.091),
    '#445057',
    'office',
  )
  if (w > 3.5 && d > 3.7 && f.room.id !== 'computing-workroom') {
    cabinet(f.at(-w / 2 + 0.374, 0.602, half), 1.543, 0.49, 0.82, walnut)
    planter(f.at(-w / 2 + 0.371, 0.966, 0, 0.824), 0.622)
    chair(f.at(w / 2 - 0.582, 0.682, -1.727), navy, 'soft')
  }
  f.target(
    f.room.id === 'faculty' ? -0.68 : 0.093,
    d / 2 - 0.596,
    Math.PI - (f.room.id === 'faculty' ? 0.433 : 0),
    0.224,
  )
}
function print(f, w, d) {
  const a = f.at(0, -d / 2 + 0.461)
  cabinet(a, w - 0.254, 0.64, 0.748, 'oak #b8946d')
  const copier = a.at(0.323, -0.021, 0, 0.749)
  copier.soft(0, 0.231, 0, 0.592, 0.462, 0.523, '#d5d6d0')
  copier.soft(0, 0.393, 0, 0.605, 0.148, 0.541, '#3a4241')
  copier.box(0, 0.498, 0, 0.572, 0.068, 0.466, '#ccd1ce')
  copier.box(0, 0.212, 0.252, 0.45, 0.075, 0.063, ink)
  copier.box(0, 0.178, 0.344, 0.348, 0.017, 0.185, '#616360')
  copier.box(-0.016, 0.193, 0.327, 0.202, 0.011, 0.143, paper)
  copier.box(-0.076, 0.409, 0.275, 0.194, 0.09, 0.029, 'glow #69989c')
  for (const x of [-0.494, -0.149]) {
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
  a = mounted(a, 0.3415)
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
  for (const s of [-1, 1]) a.box(s * 0.313, 0.669, 0.444, 0.036, 0.035, 0.049, trim)
  a.box(0, 0.669, 0.463, 0.736, 0.035, 0.042, trim)
  a.block(0, 0.048, 0.939, 0.858, 1.911)
}
function breakRoom(f, w, d) {
  kitchenette(f.at(0.361, -d / 2 + 0.473), 3.755)
  fridge(f.at(-w / 2 + 0.549, -0.644, half))
  f.target(w / 2 - 0.607, 0.164, -1.838, 0.273)
}
function catering(f, w, d, H) {
  // Service counter along the music-gallery wall. The two doors into
  // the narrow return by the elevator need a clear approach.
  const back = f.at(0, d / 2 - 0.494, Math.PI)
  kitchenette(back.at(-0.538, 0), 3.579)
  fridge(back.at(1.788, 0.11))
  const side = f.at(w / 2 - 0.484, 0.161, -half)
  cabinet(side, 3.096, 0.709, 0.893, 'metal #949b9c')
  for (let i = 0; i < 5; i++) {
    const q = side.at((i - 2) * 0.604, 0, 0, 0.896)
    for (let j = 0; j < 3; j++) {
      q.cyl(0, 0.013 + j * 0.027, 0, 0.351, 0.026, paper)
      q.cyl(0, 0.028 + j * 0.027, 0, 0.317, 0.007, '#c0c1b7')
    }
  }
  const island = f.at(-0.573, 0.744)
  cabinet(island, 1.674, 0.803, 0.926, 'metal #909691')
  island.box(0, 0.935, 0, 1.77, 0.058, 0.894, steel)
  for (const s of [-1, 1]) {
    const q = island.at(s * 0.41, -0.067)
    q.box(0, 1.052, 0, 0.641, 0.176, 0.404, trim)
    q.soft(0, 1.155, 0, 0.716, 0.04, 0.425, steel)
    q.box(0, 1.187, 0, 0.117, 0.047, 0.031, ink)
    for (const a of [-1, 1]) q.rod([a * 0.32, 1.081, -0.093], [a * 0.373, 1.081, 0.087], 0.024, steel)
  }
  lineLight(island, 1.824, H, 0.396)
  f.target(0.766, -1.969, -0.306, 0.199)
}

function wash(f, w) {
  const s = f.room.id.endsWith('1') ? 1 : -1
  const vanity = mounted(f.at(s * (w / 2 - 0.452), -0.608, -s * half), 0.346)
  for (const x of [-1.51, -0.518, 0.518, 1.51]) vanity.box(x, 0.685, -0.021, 0.039, 0.286, 0.654, steel)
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
    a.box(0, 2.221, -0.281, 0.835, 0.046, 0.134, steel)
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
    a.box(0, 0.557, 0.007, 0.379, 0.541, 0.118, paper)
    a.box(0, 0.612, 0.131, 0.453, 0.737, 0.208, paper)
    a.ball(0, 0.328, 0.498, 0.432, 0.337, 0.578, paper)
    a.cyl(0, 0.45, 0.509, 0.436, 0.047, paper, 0.58)
    a.cyl(0, 0.481, 0.51, 0.334, 0.024, '#b2bcba', 0.417)
    if (i === 2) a.block(0, 0.414, 0.497, 0.82, 0.981)
    // Open end bay and two cubicles with the same recessed toe space.
    if (i < 2) {
      a.box(0, 1.069, 1.612, width - 0.059, 1.767, 0.042, 'metal #adb1ad')
      a.box(width / 2 - 0.12, 1.114, 1.65, 0.07, 0.105, 0.045, steel)
      // A closed stall is a single solid. This also prevents a
      // walk target landing in the gap behind its immovable door.
      a.block(0, 0.819, width - 0.04, 1.638, 1.963)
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
      k.box(x, 1.846, -0.269, 0.524, 1.378, 0.124, 'fabric #b7ad94')
    }
  } else {
    stacks(f.at(0.022, -d / 2 + 0.39), w - 0.306, 1.904, 5)
    cabinet(f.at(-w / 2 + 0.366, 0.337, half), 1.374, 0.461, 0.834, walnut)
    for (let i = 0; i < 4; i++) {
      book(f.at(-w / 2 + 0.366, 0.138, 0.074 * i, 0.837 + i * 0.03), 0.244, i % 2 ? paper : navy)
    }
  }
  f.target(
    f.room.id === 'practice' ? -0.388 : -0.048,
    d / 2 - (f.room.id === 'practice' ? 0.161 : 0.424),
    Math.PI - 0.097,
    0.421,
  )
}
function cases(f, w, d) {
  const long = f.room.id === 'music-store'
  const q = f.at(0, -d / 2 + 0.443)
  const finish = 'metal #272a2f'
  for (let i = 0; i < 4; i++) {
    const shelf = q.at(0, 0, 0, 0.112 + 0.421 * i)
    shelf.box(0, 0, 0, w - 0.272, 0.038, 0.619, walnut)
    const c = shelf.at(0.022, -0.058 + 0.024 * i, 0.032 * i, 0.026)
    c.soft(0, 0.127, 0, 0.731, 0.253, 0.379, finish)
    c.box(0, 0.161, 0, 0.738, 0.022, 0.384, steel)
    for (const s of [-1, 1]) {
      c.box(s * 0.242, 0.158, 0.198, 0.061, 0.078, 0.018, steel)
      c.rod([s * 0.09, 0.144, 0.194], [s * 0.09, 0.144, 0.233], 0.019, ink)
    }
    c.rod([-0.092, 0.144, 0.233], [0.092, 0.144, 0.233], 0.029, ink)
  }
  for (const s of [-1, 1]) q.box(s * (w / 2 - 0.141), 0.759, 0, 0.032, 1.518, 0.602, steel)
  q.block(0, 0, w - 0.257, 0.629, 1.799)
  if (long) {
    const rail = mounted(f.at(w / 2 - 0.12, 0.203, -half), 0.0265)
    rail.box(0, 1.714, 0, 4.43, 0.121, 0.053, oak)
    for (let i = -3; i <= 3; i++) {
      const t = rail.at(i * 0.641, 0)
      t.rod([0, 1.714, 0], [0, 1.719, 0.115], 0.025, steel)
      if (i === 1 || i === -3) continue
      for (const s of [-1, 1]) t.rod([s * 0.123, 1.586, 0.085], [0, 1.762, 0.086], 0.014, ink)
      t.soft(0, 1.002, 0.089, 0.454, 1.192, 0.096, i % 2 ? navy : '#36393d')
      t.box(0, 1.016, 0.146, 0.011, 1.129, 0.015, steel)
      t.box(-0.122, 1.371, 0.145, 0.146, 0.065, 0.018, paper)
    }
    rail.block(0, 0.057, 4.453, 0.182, 1.797, 0, 0.364)
  }
  f.target(
    long ? -0.157 : 0,
    d / 2 - (long ? 1.364 : 0.27),
    Math.PI - (long ? 0.122 : 0.035),
    long ? 0.122 : 0.382,
  )
}
function equipment(f, w, d) {
  const north = f.room.id === 'equipment-north'
  for (const [i, z] of [-1.099, 0.079, 1.256].entries()) {
    const q = f.at(-w / 2 + 0.727, z, half)
    if (north && i < 2) {
      for (let j = 0; j < i + 1; j++) {
        const cart = q.at(0, 0, 0, j * 0.7045)
        cart.box(0, 0.369, 0, 1.025, 0.662, 0.701, '#33343a')
        for (const s of [-1, 1]) {
          for (const end of [-1, 1]) cart.cyl(s * 0.419, 0.012, end * 0.288, 0.058, 0.026, ink)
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
    const dolly = f.at(north ? -0.371 : 0.011, s * (d / 2 - 0.848), s < 0 ? 0 : Math.PI)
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
  for (const x of [-0.68, 0.68]) a.box(x, 0.008, 0, 0.064, 0.019, 0.284, walnut)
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
function exhibition(f, w, d) {
  // A single lit display case is recessed beside the project gallery.
  const bay = f.at(0, -d / 2 + 0.127)
  bay.box(0, 1.41, 0, 2.394, 2.82, 0.058, walnut)
  for (const s of [-1, 1]) bay.box(s * 1.187, 1.407, 0.386, 0.071, 2.812, 0.768, oak)
  bay.box(0, 2.786, 0.386, 2.358, 0.086, 0.768, walnut)
  bay.box(0, 2.731, 0.625, 2.215, 0.027, 0.058, glow)
  bay.light(0, 2.663, 0.59, 2.379, 0.639)
  bay.box(0, 1.714, 0.078, 2.305, 1.974, 0.078, 'fabric #e2dac7')
  cabinet(bay.at(0, 0.398), 2.291, 0.746, 0.847, walnut, false)
  bay.block(0, 0.387, 2.458, 0.727, 0.846)
  bridge(bay.at(0, 0.471, 0, 0.847))
  bay.box(0, 1.957, 0.14, 0.342, 0.279, 0.059, steel)
  graphicsDisplay(bay.at(0, 0.182, 0, 1.957), 1.728, 0)
  bay.box(0, 0.702, 0.796, 0.644, 0.099, 0.022, navy)
  bay.label(0, 0.703, 0.81, 0.581, 0.085, 'Structures', null, paper)
  f.target(-0.482, d / 2 - 0.255, Math.PI - 0.49, 0.276)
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
  cases,
  equipment,
  gallery,
  exhibit: exhibition,
  studio,
  photoStore,
  stock,
  itStore,
  workroom,
  closet,
  recess,
  team,
}
export function cicRoom(f, w, d, H) {
  const use = f.room.cicUse
  if (!use) return false
  details[use](f, w, d, H)
  return true
}

function gallery(f, w, d, H) {
  const n = 6
  for (let i = 0; i < n; i++) lineLight(f.at(((i - 2.5) * w) / n, 0.051), w / n - 0.287, H, 0.233)
  for (const s of [-1, 1]) {
    f.box(0, 0.002, s * (d / 2 - 0.251), w, 0.004, 0.071, 'stone #887969')
    f.box(0, 0.003, s * (d / 2 - 0.336), w, 0.004, 0.018, oak)
  }
  const wall = f.at(-1.387, d / 2 - 0.155, Math.PI)
  for (let k = -2; k <= 2; k++) {
    const face = wall.at(k * 1.492, 0.005, 0, 1.639)
    if (k % 2) graphicsDisplay(face, 1.321, k + 3)
    else canvasStudy(face, 1.076, k + 2, true)
  }
  f.target(-w / 2 + 0.821, 0.193, half + 0.055, 0.183)
}

function recess(f, w, d, H) {
  f.cyl(0, H - 0.027, 0, 0.224, 0.054, trim)
  f.cyl(0, H - 0.052, 0, 0.195, 0.012, glow)
  f.light(0, H - 0.111, 0, 2.433, 0.819)
  f.target(0, 0, 0.208, 0.141)
}

function stock(f, w, d) {
  const rng = seed(f.room.id)
  let face = f.at(0, -d / 2 + 0.391)
  if (f.room.id === 'cic-service') {
    face = mounted(face, 0.157, 0.18)
    for (const s of [-1, 1]) {
      const q = face.at(s * 0.547, 0)
      q.box(0, 1.082, 0, 0.982, 1.793, 0.281, trim)
      q.box(0, 1.086, 0.144, 0.927, 1.732, 0.044, 'metal #a2a39b')
      q.block(0, 0, 0.984, 0.319, 1.986)
      for (let i = 0; i < 11; i++) q.box(0, 0.397 + i * 0.027, 0.171, 0.698, 0.015, 0.023, steel)
      q.box(0.382, 1.129, 0.19, 0.033, 0.151, 0.062, ink)
    }
    face.box(0, 2.277, 0, w - 0.327, 0.252, 0.314, steel)
    for (let i = 0; i < 7; i++) face.cyl((i - 3) * 0.263, 2.064, 0, 0.041, 0.204, steel)
  } else if (f.room.id === 'prototype') {
    cabinet(face, w - 0.351, 0.507, 0.878, maple)
    bridge(face.at(0.338, 0, 0, 0.879))
    for (let i = 0; i < 3; i++) {
      const m = face.at(-1.067 + i * 0.267, 0.014, 0.127 * i, 0.881)
      m.cyl(0, 0.108, 0, 0.16, 0.216, ['#7c9884', '#bc7840', '#668595'][i])
      m.cylinder(0, 0.252, 0, 0.092, 0.083, 0.172, '#d3c4ad')
    }
    pinboard(face.at(0, -0.228), 1.816, true)
  } else {
    const paperStore = f.room.id === 'cic-supplies'
    for (let i = 0; i < 4; i++) {
      const q = face.at(0, 0, 0, 0.14 + i * 0.503)
      q.box(0, 0, 0, w - 0.364, 0.041, 0.489, i % 2 ? maple : oak)
      for (let j = -1; j <= 1; j++) {
        const p = q.at(j * 0.818, 0, rng() * 0.116 - 0.058, 0.026)
        if (paperStore || rng() > 0.46) carton(p, 0.662, 0.412, 0.216 + rng() * 0.161, j + i + 1)
        else tub(p, 0.688, 0.38, 0.321, rng() > 0.5 ? navy : teal)
      }
    }
    for (const s of [-1, 1]) face.box(s * (w / 2 - 0.168), 0.898, 0, 0.051, 1.782, 0.494, steel)
    face.block(0, 0, w - 0.302, 0.494, 1.794)
  }
  const clear = f.room.id === 'cic-service' || f.room.id === 'prototype'
  f.target(
    f.room.id === 'prototype' ? 0.13 : -0.106,
    d / 2 - 0.16,
    f.room.id === 'cic-service' ? 2.69 : 2.54,
    clear ? 0.311 : 0.36,
  )
}
function workroom(f, w, d) {
  const wall = f.at(0, -d / 2 + 0.53)
  cabinet(wall, w - 0.817, 0.711, 0.886, maple)
  const paperPile = wall.at(-1.861, 0, 0, 0.891)
  for (let i = 0; i < 3; i++)
    book(paperPile.at(0, 0, 0.031 * i, i * 0.042), 0.262, i % 2 ? paper : teal, 0.041)
  const files = mounted(wall.at(0.116, -0.218, 0, 1.788), 0.1355)
  files.box(0, 0, 0, w - 0.815, 0.877, 0.271, walnut)
  sequence(-2.153, 2.153, 8, (x, i) => {
    files.box(x, 0, 0.15, 0.607, 0.849, 0.063, maple)
    files.box(x + (i % 2 ? -0.233 : 0.233), -0.293, 0.191, 0.027, 0.16, 0.034, steel)
  })
  for (let i = 0; i < 3; i++)
    tub(wall.at(-0.706 + 0.668 * i, 0, 0, 0.888), 0.548, 0.427, 0.291, i % 2 ? navy : teal)
  // Open paper sorter in the back of the workroom.
  const unit = f.at(w / 2 - 0.615, d / 2 - 0.568, Math.PI)
  unit.box(0, 0.63, 0, 0.915, 1.261, 0.713, trim)
  unit.box(0, 1.258, 0, 0.938, 0.096, 0.711, paper)
  for (let i = 0; i < 5; i++) {
    unit.box(0, 0.19 + i * 0.181, 0.337, 0.876, 0.159, 0.08, steel)
    unit.box(0, 0.19 + i * 0.181, 0.385, 0.336, 0.047, 0.045, trim)
  }
  unit.soft(0.127, 1.374, -0.132, 0.73, 0.206, 0.416, '#dadbd5')
  unit.block(0, 0, 0.931, 0.731, 1.46)
  f.target(-2.09, d / 2 - 0.497, 2.029, 0.238)
}
function itStore(f, w, d) {
  rack(f.at(w / 2 - 0.529, 0.006, -half), 2.418, 0.747, 'bins')
  for (const s of [-1, 1]) {
    const q = f.at(-w / 2 + 0.542, -d / 2 + 0.478, 0)
    carton(q.at(0, 0, 0.068 * s, s < 0 ? 0 : 0.477), 0.621, 0.592, 0.468, s + 1)
  }
  f.target(-0.312, 1.218, 2.754, 0.245)
}
function closet(f, w, d) {
  const q = f.at(0, d / 2 - 0.569, Math.PI)
  for (const x of [-0.369, 0.369])
    for (const z of [-0.29, 0.29]) q.box(x, 0.897, z, 0.032, 1.794, 0.032, steel)
  for (let i = 0; i < 4; i++) {
    q.box(0, 0.362 + i * 0.463, 0, 0.772, 0.038, 0.618, maple)
    carton(q.at(0, 0, 0, 0.386 + i * 0.463), 0.556, 0.461, 0.296, i)
  }
  q.block(0, 0, 0.777, 0.616, 2.09)
  f.target(0, -0.849, 0, 0.113)
}
