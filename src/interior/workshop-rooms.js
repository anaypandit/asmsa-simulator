import { half, sequence, seed } from './model.js'
import {
  paper,
  ink,
  steel,
  oak,
  maple,
  navy,
  screen,
  table,
  cabinet,
  print,
  book,
  chair,
  planter,
  computer,
  cup,
  lineLight,
} from './furniture.js'
import { rack, carton, tub, smallHouse, turnedBowl } from './workshop-fixtures.js'

const sides = [-1, 1]
const warm = 'oak #bc8b5f'
const alloy = 'metal #888f8d'
const milk = '#e8e6dd'
const floorLamp = 'glow #fff3d3'
function taskLamp(f) {
  f.cyl(0, 0.012, 0, 0.166, 0.022, alloy)
  f.rod([0, 0.016, 0], [0, 0.397, 0], 0.017, ink)
  f.rod([0, 0.393, 0], [0.161, 0.533, 0], 0.019, alloy)
  f.cyl(0.161, 0.483, 0, 0.151, 0.118, '#34505d')
  f.cyl(0.161, 0.426, 0, 0.143, 0.018, floorLamp)
  f.light(0.161, 0.425, 0, 0.68, 0.217)
}
function board(f, w = 1.245, h = 0.866) {
  const rnd = seed('planning')
  f.box(0, 0, 0, w + 0.043, h + 0.047, 0.036, steel)
  f.box(0, 0, 0.022, w, h, 0.017, 'fabric #b5936e')
  const n = Math.floor(w / 0.279)
  sequence(-w * 0.5 + 0.177, w * 0.5 - 0.177, n, (x, i) => {
    const y = (rnd() - 0.5) * h * 0.32
    const color = [paper, '#d7dbc1', '#f3e4bd', '#dce4e5'][i % 4]
    const p = f.at(x, 0.035, 0, y)
    p.box(0, 0, 0.002, 0.209, 0.304, 0.009, color, 0, 0, (rnd() - 0.5) * 0.137)
    p.box(-0.017, 0.081, 0.009, 0.119, 0.026, 0.003, '#73a0a4')
    for (let j = 0; j < 7; j++)
      p.box(0, 0.03 - j * 0.018, 0.01, 0.166 * rnd() + 0.024, 0.004, 0.003, '#64716b')
    p.ball(0, 0.128, 0.018, 0.017, 0.017, 0.022, '#7a3631')
  })
}
function supplies(f) {
  f.cyl(0, 0.054, 0, 0.088, 0.093, '#566c75')
  f.cyl(0, 0.101, 0, 0.079, 0.005, '#283338')
  for (let t = 0; t < 6; t++) {
    const k = f.at(0, 0, t * 1.047)
    k.rod([0, 0.077, 0.015], [0, 0.16 + t * 0.007, 0.047], 0.009, t % 2 ? '#d39a41' : '#253c51')
  }
}
function office(f, w, d) {
  const a = w / 2,
    b = d / 2
  const main = f.room.id === 'planning',
    shared = f.room.id === 'desk'
  const c = main ? '#785e4e' : shared ? '#596970' : '#436164'
  const desk = (g, i) => {
    table(g, 1.645, 0.736, 0.761, main ? warm : maple)
    const top = g.at(0, 0, 0, 0.764)
    chair(g.at(-0.037, 0.743, Math.PI + 0.079 * i), c, 'office')
    computer(top.at(-0.069, -0.217, 0.046), 'ASMSA', true)
    cup(top.at(0.451, 0.184))
    supplies(top.at(0.542, -0.193))
    book(top.at(-0.569, 0.11, 0.14), 0.206, navy, 0.034, 0.267)
    taskLamp(top.at(-0.676, -0.17))
  }
  if (shared) {
    for (const t of sides) desk(f.at(0.227, t * (b - 0.677), t > 0 ? Math.PI : 0), t)
    board(f.at(a - 0.159, 0, -half, 1.497), 1.51, 0.78)
    f.target(-0.975, -0.032, 0.918, 0.259)
    return
  }
  desk(f.at(-a + 0.67, -0.017, half), main ? 1 : -1)
  const back = f.at(main ? 0.492 : 0.774, b - 0.468, Math.PI)
  cabinet(back, main ? 1.897 : 1.455, 0.474, 1.005, '#827e71')
  tub(back.at(0.413, 0, 0.062, 1.038), 0.437, 0.316, 0.218, '#4e7378')
  book(back.at(-0.542, 0.02, -0.042, 1.035), 0.225, navy)
  board(f.at(0.485, b - 0.141, Math.PI, 1.738), 1.583, 0.697)
  if (main) {
    planter(f.at(a - 0.515, -b + 0.506), 1.122)
    chair(f.at(0.418, -0.72, -0.991), '#826d5e', 'soft')
  } else {
    cabinet(f.at(0.645, -b + 0.463), 1.248, 0.475, 0.803, warm)
    print(f.at(0.394, -b + 0.151, 0, 1.575), 1.056, 0.779, 1)
    planter(f.at(a - 0.379, b - 0.483), 1.021, 13)
  }
  print(f.at(-a + 0.146, 0.145, half, 1.779), 0.859, 0.656, main ? 0 : 2)
  f.target(a - (main ? 0.496 : 0.607), main ? b - 0.917 : -0.217, -half + (main ? -0.309 : 0.124), 0.231)
}
function meeting(f, w, d) {
  const g = f.at(0.223, 0)
  table(g, 0.8, 1.724, 0.755, 'oak #bd9566')
  for (const k of sides)
    for (const j of sides)
      chair(g.at(k * 0.711, j * 0.486, -k * half), k === 1 ? '#455a68' : '#697575', 'soft')
  for (const j of sides)
    book(g.at(j * 0.139, j * 0.458, -j * 0.219, 0.758), 0.217, j === 1 ? '#725b49' : navy)
  cup(g.at(0.206, -0.722, 0, 0.758))
  screen(f.at(0, d / 2 - 0.174, Math.PI, 1.503), 1.428, 'ASMSA')
  board(f.at(w / 2 - 0.138, 0.161, -half, 1.553))
  planter(f.at(w / 2 - 0.393, d / 2 - 0.39), 1.068, 17)
  f.target(-0.464, -d / 2 + 0.55, 0.232, 0.354)
}
function basin(f) {
  f.soft(0, 0.021, 0, 0.571, 0.062, 0.398, steel)
  f.soft(0, 0.049, 0, 0.504, 0.021, 0.342, '#707a7d')
  f.soft(0, 0.056, 0, 0.416, 0.011, 0.255, '#9fa6a3')
  f.cyl(0, 0.062, 0, 0.068, 0.01, '#4a514e')
  f.cyl(0.006, 0.154, -0.223, 0.039, 0.287, steel)
  f.rod([0.006, 0.286, -0.222], [0.006, 0.286, -0.034], 0.038, steel)
  f.cyl(0.006, 0.268, -0.034, 0.04, 0.061, steel)
  for (const k of sides) f.cyl(0.094 * k, 0.041, -0.224, 0.056, 0.063, steel)
}
function drinkStation(f) {
  // A small stainless unit reflects the appliance noted in Addendum 6.
  f.soft(0, 0.521, 0, 0.648, 0.99, 0.64, 'metal #858989')
  f.box(0, 0.658, 0.321, 0.629, 0.339, 0.023, ink)
  f.box(0, 0.702, 0.344, 0.542, 0.16, 0.02, '#435260')
  f.box(0, 0.423, 0.328, 0.629, 0.063, 0.066, darkGray)
  f.box(0, 0.176, 0.329, 0.596, 0.254, 0.029, alloy)
  for (let i = 0; i < 7; i++) f.box(0, 0.101 + i * 0.027, 0.348, 0.537, 0.012, 0.006, '#3f4342')
  f.block(0, 0, 0.648, 0.708, 1.016)
}
const darkGray = '#39434b'
function kitchen(f, w, d) {
  const a = w / 2,
    b = d / 2
  const g = f.at(0.452, b - 0.536, Math.PI)
  cabinet(g, 2.968, 0.668, 0.923, warm)
  basin(g.at(0.631, 0, 0, 0.935))
  const top = g.at(-0.734, 0, 0, 0.939)
  top.soft(0, 0.179, 0, 0.598, 0.358, 0.401, 'metal #979d9f')
  top.box(-0.042, 0.184, 0.2, 0.466, 0.294, 0.025, '#262f31')
  top.box(0.227, 0.221, 0.211, 0.066, 0.091, 0.014, '#324341')
  for (let i = 0; i < 4; i++) top.box(0.228, 0.154 - i * 0.024, 0.218, 0.067, 0.012, 0.006, steel)
  for (let j = 0; j < 3; j++)
    cup(g.at(-0.266 + 0.164 * j, 0.11, 0, 0.932), [paper, '#647d70', '#967055'][j])
  for (const j of [-1, 0, 1]) {
    const upper = g.at(j * 0.937, -0.291, 0, 1.978)
    upper.box(0, 0, 0, 0.933, 0.68, 0.294, '#6e5038')
    for (const k of sides) {
      upper.box(k * 0.233, 0, 0.154, 0.458, 0.676, 0.047, 'oak #c79970')
      upper.box(0.041 * k, -0.164, 0.19, 0.015, 0.132, 0.028, alloy)
    }
    upper.box(0, -0.349, 0.049, 0.842, 0.021, 0.063, floorLamp)
    upper.light(0, -0.451, 0.087, 0.759, 0.373)
  }
  const cold = f.at(-1.612, b - 0.551, Math.PI)
  cold.soft(0, 0.895, 0, 0.862, 1.74, 0.746, 'metal #aeb2af')
  for (const h of [0.337, 1.232]) cold.box(0, h, 0.39, 0.837, h < 0.4 ? 0.548 : 1.208, 0.061, '#bdbfbd')
  for (const k of sides) cold.box(k * 0.043, 1.133, 0.456, 0.029, 0.663, 0.047, alloy)
  cold.block(0, 0.034, 0.859, 0.804, 1.821)
  drinkStation(f.at(a - 0.528, b - 1.402, -half))
  const lunch = f.at(-0.268, -0.107)
  table(lunch, 1.144, 1.144, 0.753, maple, true)
  for (const a of [-half, -0.076, half + 0.482]) {
    const p = lunch.at(0, 0, a)
    chair(p.at(0, a > half ? 1.007 : 0.857, Math.PI), '#51696a')
  }
  cup(lunch.at(0.177, 0.131, 0, 0.755))
  book(lunch.at(-0.233, -0.097, -0.296, 0.755), 0.221, '#9c7658')
  board(f.at(0.447, -b + 0.131, 0, 1.544), 1.765, 0.848)
  print(f.at(-a + 0.141, 0.057, half, 1.679), 0.881, 1.032, 1)
  print(f.at(a - 0.141, -0.485, -half, 1.569), 1.032, 0.709, 5)
  f.target(-1.331, -b + 0.475, 0.571, 0.18)
}
function shortRoom(f, w, d, coats) {
  const a = w / 2,
    b = d / 2
  if (coats) {
    const g = f.at(0, b - 0.377, Math.PI)
    for (let i = -1; i < 2; i++) {
      const p = g.at(i * 0.678, 0)
      p.box(0, 0.265, 0, 0.652, 0.379, 0.378, warm)
      p.box(0, 0.456, 0, 0.66, 0.071, 0.456, maple)
      p.box(0, 1.801, -0.025, 0.659, 0.411, 0.389, 'oak #9f7f5b')
      for (const t of sides) p.box(0.304 * t, 1.043, -0.021, 0.052, 1.956, 0.431, warm)
      p.box(0, 1.035, -0.232, 0.642, 1.936, 0.028, 'oak #925e42')
      p.rod([0, 1.499, -0.227], [0, 1.464, -0.049], 0.017, steel)
      if (i !== 0) {
        const m = 'denim ' + (i < 0 ? '#866449' : '#314a5b')
        p.rod([0, 1.473, -0.042], [-0.111, 1.286, -0.037], 0.013, m)
        p.rod([0, 1.473, -0.042], [0.111, 1.286, -0.037], 0.013, m)
        p.soft(0, 1.137, -0.034, 0.231, 0.351, 0.023, m)
        p.soft(0, 0.864, -0.027, 0.431, 0.411, 0.034, m)
        p.box(0, 0.888, -0.007, 0.318, 0.172, 0.014, 'fabric #896f58')
        for (const s of sides) p.rod([0.092 * s, 1.043, -0.03], [0.202 * s, 0.936, -0.03], 0.026, m)
      }
    }
    g.block(0, 0, 2.011, 0.489, 2.041)
    print(f.at(a - 0.14, -0.162, -half, 1.436), 0.642, 0.742, 2)
  } else {
    const sink = f.at(-0.506, -b + 0.435)
    sink.box(0, 0.743, 0, 0.664, 0.152, 0.548, milk)
    basin(sink.at(0, 0, 0, 0.811))
    sink.box(0, 1.467, -0.296, 0.734, 0.914, 0.044, alloy)
    sink.box(0, 1.467, -0.27, 0.685, 0.861, 0.027, '#a4b4b6')
    sink.block(0, 0, 0.673, 0.55, 0.883)
    sink.cyl(0, 0.516, -0.066, 0.052, 0.341, alloy)
    sink.rod([0, 0.379, -0.066], [0, 0.379, -0.392], 0.047, alloy)
    const bowl = f.at(a - 0.498, 0.233, -half)
    bowl.soft(0, 0.527, -0.213, 0.414, 0.614, 0.241, milk)
    bowl.soft(0, 0.84, -0.216, 0.429, 0.043, 0.266, paper)
    bowl.box(0.131, 0.739, -0.085, 0.111, 0.021, 0.037, steel)
    bowl.ball(0, 0.257, 0.128, 0.415, 0.408, 0.553, milk)
    bowl.cyl(0, 0.412, 0.161, 0.409, 0.062, paper, 0.481)
    bowl.cyl(0, 0.447, 0.161, 0.298, 0.009, '#d1d7d7', 0.361)
    bowl.block(0, 0.068, 0.469, 0.739, 0.889)
    f.rod([a - 0.27, 0.864, b - 0.167], [a - 1.302, 0.864, b - 0.167], 0.031, steel)
    for (const t of [0.27, 1.302]) f.rod([a - t, 0.864, b - 0.167], [a - t, 0.864, b - 0.094], 0.032, steel)
    f.box(0.423, 1.171, -b + 0.183, 0.223, 0.24, 0.112, paper)
  }
  f.target(
    -a + (coats ? 0.413 : 0.269),
    coats ? -0.441 : -0.224,
    half - (coats ? 0.517 : 0.159),
    coats ? 0.325 : 0.405,
  )
}
function storage(f, w, d) {
  const a = w / 2,
    b = d / 2
  lineLight(f, Math.min(1.317, w * 0.697), 2.883, 0.194)
  f.box(0, 2.922, 0, w, 0.077, d, 'tile #edeae2')
  if (f.room.id === 'stock') {
    for (const s of sides)
      rack(f.at(0, s * (b - 0.521), s > 0 ? Math.PI : 0), 1.064, 0.651, s > 0 ? 'towels' : 'bins')
    f.target(-0.041, -0.643, 0.048, 0.196)
  } else {
    const g = f.at(-a + 0.537, 0, half)
    if (f.room.id === 'materials') {
      rack(g.at(0.109, 0), d - 0.535, 0.664, 'timber')
      carton(f.at(0.237, -b + 0.426), 0.591, 0.419, 0.337, 2)
      f.block(0.237, -b + 0.426, 0.596, 0.427, 0.337)
    } else {
      cabinet(g, d - 0.539, 0.489, 0.816, 'oak #af815a')
      for (let i = 0; i < 3; i++) {
        const h = 0.841 + i * 0.529
        g.box(0, h - 0.016, 0, d - 0.544, 0.048, 0.492, warm)
        for (const s of sides) {
          const item = g.at(s * 0.392, 0, 0.174 * s * (i - 1), h + 0.012)
          if (i === 1 || (s < 0 && i === 2)) turnedBowl(item, s > 0 ? 0.382 : 0.294)
          else smallHouse(item, i === 0 ? 0.265 : 0.313, i === 0 ? oak : maple)
          if (i === 0) g.box(s * 0.721, 1.617, -0.227, 0.058, 1.597, 0.113, warm)
        }
      }
    }
    const materials = f.room.id === 'materials'
    f.target(
      a - (materials ? 0.473 : 0.465),
      materials ? 0.324 : -0.166,
      -half + (materials ? -0.185 : 0.038),
      0.297,
    )
  }
}
function hallway(f, w, d, H, side) {
  if (side) {
    lineLight(f, 1.979, H, 0.137)
    for (const s of sides) print(f.at(0.904 * s, -d * 0.5 + 0.118, 0, 1.534), 1.091, 0.804, s === 1 ? 2 : 1)
    f.target(w / 2 - 0.471, 0.005, -half, 0.089)
  } else {
    sequence(-4.551, 4.551, 4, (z) => lineLight(f.at(0, z, half), 1.324, H, 0.146))
    print(f.at(0, d * 0.5 - 0.136, Math.PI, 1.565), 0.881, 1.092)
    const wall = f.at(-w / 2 + 0.135, 3.71, half, 1.592)
    board(wall, 1.379, 0.768)
    f.target(0.026, -d * 0.5 + 1.005, 0, 0.11)
  }
}
export function staffRoom(f, w, d, H) {
  switch (f.room.kind) {
    case 'ws-shelf':
      storage(f, w, d)
      break
    case 'ws-office':
      office(f, w, d)
      break
    case 'ws-meeting':
      meeting(f, w, d)
      break
    case 'ws-break':
      kitchen(f, w, d)
      break
    case 'ws-wash':
      shortRoom(f, w, d, false)
      break
    case 'ws-coats':
      shortRoom(f, w, d, true)
      break
    case 'ws-hall':
    case 'ws-passage':
      hallway(f, w, d, H, f.room.kind === 'ws-passage')
      break
    default:
      return false
  }
  return true
}
