import { half } from './model.js'
import { cabinet, ink, navy, paper, steel, table } from './furniture.js'
import { sink } from './teach-details.js'
import { cupboards } from './selig-public.js'

// The plan shows laundry at the west end of the lower storey. Machine
// models, count, staging and shelf contents are illustrative.
function machine(q, dryer) {
  const enamel = 'metal #e5e5e1'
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
function towels(q, count) {
  for (let i = 0; i < count; i++) {
    const color = ['fabric #c3cfc8', 'fabric #6e92a1', 'fabric #e3dcce'][i % 3]
    const fold = q.at(0.024 * Math.sin(i), 0.019 * Math.cos(i), i * 0.043, 0.087 * i)
    fold.soft(0, 0.044, 0, 0.437, 0.091, 0.386, color)
    fold.box(0, 0.042, 0.193, 0.376, 0.005, 0.002, '#828989')
  }
}
function jug(q) {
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
export function laundry(f, w, d) {
  const machines = f.at(-w / 2 + 0.504, -0.056, half)
  for (let i = 0; i < 4; i++) machine(machines.at(0.741 * (i - 1.5), 0), i >= 2)
  machines.box(0, 0.971, 0.039, 3.061, 0.065, 0.907, 'stone #d4cdbf')
  machines.box(0, 1.054, -0.384, 3.053, 0.118, 0.042, 'stone #d4cdbf')
  towels(machines.at(0.367, 0.12, -0.131, 1.006), 3)
  jug(machines.at(-0.608, -0.196, 0.264, 1.005))
  const counter = f.at(0, -d / 2 + 0.432)
  table(counter, w - 0.284, 0.607, 0.919, 'oak #b59672')
  sink(counter.at(-0.092, 0, 0, 0.919))
  counter.cyl(-0.092, 0.638, -0.067, 0.058, 0.41, steel)
  counter.rod([-0.092, 0.436, -0.067], [-0.092, 0.436, -0.327], 0.058, steel)
  towels(counter.at(0.542, 0.043, 0.174, 0.92), 4)
  cupboards(counter.at(0, 0.044), w - 0.394)
  const board = f.at(w / 2 - 0.115, -0.144, -half)
  board.box(0, 1.614, 0, 0.926, 0.587, 0.026, navy)
  board.label(0, 1.694, 0.017, 0.864, 0.164, 'Laundry', null, paper)
  board.label(0, 1.534, 0.017, 0.81, 0.084, 'Wash   ·   Dry   ·   Fold', null, '#d2decd')
  f.target(0.427, d / 2 - 0.492, Math.PI + 0.675, 0.503)
}
export function utility(f, w, d) {
  // Keep this bay generic and non-operational.
  cabinet(f.at(0, -d / 2 + 0.466), w - 0.326, 0.568, 0.896, 'metal #899090')
  const rack = f.at(-w / 2 + 0.362, 0.265, half)
  const level = Number(f.model.floor.label)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) rack.box(s * 0.943, 1.003, t * 0.192, 0.031, 1.965, 0.031, steel)
  for (let j = 0; j < 5; j++) {
    const shelf = rack.at(0, 0, 0, 0.127 + j * 0.451)
    shelf.box(0, 0, 0, 1.922, 0.044, 0.423, 'metal #979a96')
    if (j === 4) continue
    for (const i of [-1, 0, 1]) {
      if (j === 3 && i === 2 - level) continue
      const box = shelf.at(0.593 * i, -0.011, 0.022 * (i - j))
      if (level > 1 && j === 2 && i === 3 - level) {
        towels(box.at(0, 0, 0, 0.023), 3)
        continue
      }
      const body = (i + j + level) % 2 ? '#778586' : '#ac977b'
      box.box(0, 0.161, 0, 0.511, 0.271, 0.342, body)
      box.box(0, 0.317, 0, 0.526, 0.043, 0.355, body)
      box.box(0, 0.173, 0.173, 0.125, 0.047, 0.007, ink)
    }
  }
  rack.block(0, 0, 1.929, 0.435, 2.013)
  f.target(0.411, d / 2 - 0.501, Math.PI + 0.49, 0.193)
}
