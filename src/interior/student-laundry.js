import { half } from './model.js'
import { steel, paper, ink, table } from './furniture.js'

// The 2026–27 handbook describes two washers and two dryers per
// residential floor. Appliance style and shelf contents are illustrative.
export function machine(q, dryer) {
  const enamel = 'metal #e5e5e1'
  q.box(0, 0.018, 0, 0.624, 0.036, 0.643, ink)
  q.soft(0, 0.47, 0, 0.705, 0.91, 0.731, enamel)
  q.box(0, 0.466, 0.363, 0.692, 0.886, 0.028, 'metal #efefed')
  q.box(0, 0.833, 0.383, 0.686, 0.131, 0.032, 'metal #6c7276')
  q.box(-0.202, 0.845, 0.405, 0.166, 0.066, 0.014, enamel)
  q.box(-0.202, 0.839, 0.415, 0.127, 0.019, 0.014, steel)
  q.cylinder(-0.014, 0.834, 0.409, 0.079, 0.053, 0.079, steel, 0, half)
  q.box(0.174, 0.833, 0.405, 0.223, 0.092, 0.015, ink)
  q.label(0.174, 0.833, 0.416, 0.206, 0.089, dryer ? 'Dry' : 'Wash', null, '#c2dfde', 0, true)
  q.box(0, 0.052, 0.38, 0.612, 0.022, 0.012, 'metal #bbbbbc')
  for (const [z, diameter, mat] of [
    [0.398, 0.528, 'metal #676d71'],
    [0.431, 0.502, steel],
    [0.452, 0.441, ink],
    [0.462, 0.379, 'metal #415568'],
  ])
    q.cylinder(0, 0.441, z, diameter, 0.042, diameter, mat, 0, half)
  q.cylinder(0, 0.441, 0.491, 0.326, 0.018, 0.326, 'glass #8899a5', 0, half)
  q.soft(0.222, 0.432, 0.471, 0.045, 0.14, 0.031, 'metal #51565b')
  q.block(0, 0.069, 0.715, 0.864, 0.93)
  q.shade(0, 0.021, 0.737, 0.832, 0.52)
}
export function towels(q, count) {
  for (let i = 0; i < count; i++) {
    const color = ['fabric #c3cfc8', 'fabric #6e92a1', 'fabric #e3dcce'][i % 3]
    const fold = q.at(0.024 * Math.sin(i), 0.019 * Math.cos(i), i * 0.043, 0.087 * i)
    fold.soft(0, 0.044, 0, 0.437, 0.091, 0.386, color)
    fold.box(0, 0.042, 0.193, 0.376, 0.005, 0.002, '#828989')
  }
}
export function jug(q) {
  const body = 'glaze #496d87'
  q.soft(0, 0.092, 0, 0.189, 0.184, 0.137, body)
  q.soft(-0.029, 0.214, 0, 0.131, 0.092, 0.136, body)
  q.cyl(-0.042, 0.258, 0, 0.079, 0.051, body)
  q.cyl(-0.042, 0.292, 0, 0.088, 0.047, '#e0d5c3')
  q.rod([0.009, 0.242, 0], [0.101, 0.247, 0], 0.027, body)
  q.rod([0.101, 0.247, 0], [0.081, 0.129, 0], 0.028, body)
  q.soft(0, 0.091, 0.069, 0.14, 0.101, 0.006, paper)
  q.ball(0, 0.095, 0.073, 0.062, 0.061, 0.004, '#74aaa6')
}

export function washDay(f, w, d) {
  const x = w / 2,
    z = d / 2
  const back = f.at(0, -z + 0.513)
  for (let i = 0; i < 4; i++) machine(back.at((i - 1.5) * 0.762, 0), i >= 2)
  back.box(0, 0.963, 0.024, 3.1, 0.079, 0.85, 'stone #d2cbb9')
  back.box(0, 1.064, -0.373, 3.1, 0.141, 0.04, 'stone #d2cbb9')
  jug(back.at(-0.957, -0.14, 0.29, 1.003))
  jug(back.at(-1.205, 0.048, -0.217, 1.003))
  towels(back.at(0.668, 0.07, 0.091, 1.003), 2)
  const long = d > 4
  const side = long ? -1 : Math.cos(f.a) > 0 ? -1 : 1
  const work = f.at(side * (x - 0.534), long ? 0.209 : 0.261, -side * half)
  table(work, long ? 2.089 : 1.233, 0.742, 0.934, paper)
  towels(work.at(-0.217, 0.093, -0.385, 0.937), 4)
  work.rod([-0.534, 0.934, -0.289], [-0.534, 1.779, -0.289], 0.022, steel)
  work.rod([0.534, 0.934, -0.289], [0.534, 1.779, -0.289], 0.022, steel)
  work.rod([-0.534, 1.781, -0.289], [0.534, 1.781, -0.289], 0.024, steel)
  if (long) {
    const board = f.at(x - 0.091, 0.248, -half)
    board.box(0, 1.495, 0, 1.155, 0.694, 0.043, 'oak #725948')
    board.box(0, 1.495, 0.021, 1.109, 0.646, 0.011, '#22444a')
    board.label(0, 1.582, 0.032, 0.731, 0.171, 'Laundry', null, paper)
    board.label(0, 1.381, 0.032, 0.604, 0.103, 'Wash  ·  Dry  ·  Fold', null, '#b9d7c8')
  }
  f.target(long ? 0.366 : -side * 0.862, z - 0.471, Math.PI + (long ? 0.299 : -side * 0.465), 0.34)
}
