import { mounted } from './mounts.js'
import { frame, half } from './model.js'
import { machine, towels, jug } from './student-laundry.js'
import { lineLight, cabinet, ink, navy, paper, steel, table } from './furniture.js'
import { sink } from './teach-details.js'
import { cupboards } from './selig-public.js'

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
  counter.cyl(-0.092, 0.598, -0.068, 0.058, 0.327, steel)
  counter.rod([-0.092, 0.436, -0.067], [-0.092, 0.436, -0.327], 0.058, steel)
  towels(counter.at(0.542, 0.043, 0.174, 0.92), 4)
  cupboards(counter.at(0, 0.044), w - 0.394)
  const board = mounted(f.at(w / 2 - 0.115, -0.144, -half), 0.013)
  board.box(0, 1.614, 0, 0.926, 0.587, 0.026, navy)
  board.label(0, 1.694, 0.017, 0.864, 0.164, 'Laundry', null, paper)
  board.label(0, 1.534, 0.017, 0.81, 0.084, 'Wash   ·   Dry   ·   Fold', null, '#d2decd')
  f.target(0.427, d / 2 - 0.492, Math.PI + 0.675, 0.503)
}
export function utility(f, w, d) {
  // Keep this bay generic and non-operational.
  cabinet(f.at(0, -d / 2 + 0.466), w - 0.326, 0.568, 0.896, 'metal #899090')
  // Keep both bends clear, including the shelf ends.
  const rack = f.at(w / 2 - 0.362, -0.087, -half)
  const level = Number(f.model.floor.label)
  if (level > 0) {
    // Leave an open aisle behind the elevator to the storage bay
    // beside the shaft, and keep the full lawn window unobstructed.
    const g = frame(f.model, 0, 0, 0, 0, f.room)
    const H = f.room.height
    lineLight(g.at(-0.971, 4.106), 1.584, H, 0.112)
    lineLight(g.at(0.423, 2.475, half), 0.881, H, 0.112)
    cabinet(g.at(0.421, 1.799), 0.878, 0.495, 1.86, 'metal #9a9b95')
    cabinet(g.at(0.617, 4.445, -half), 0.801, 0.412, 0.906, 'metal #929690')
    towels(g.at(0.608, 4.485, 0, 0.913), 3)
  } else {
    cabinet(f.at(-w / 2 - 0.487, -1.118, half), 1.359, 0.357, 1.692, 'metal #a19f99')
  }
  for (const s of [-1, 1])
    for (const t of [-1, 1]) rack.box(s * 0.943, 0.993, t * 0.192, 0.031, 1.986, 0.031, steel)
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
