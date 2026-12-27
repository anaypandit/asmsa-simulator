import { half } from './model.js'
import { paper, steel, cabinet } from './furniture.js'
const basin = 'glaze #e7e4db'

export function shower(f, width, side) {
  f.box(0, 0.029, 0, width, 0.058, 1.094, 'stone #dedbd3')
  f.cyl(0, 0.061, 0, 0.139, 0.009, steel)
  f.box(0, 0.088, 0.514, width, 0.098, 0.074, basin)
  const edge = side * (width * 0.5 - 0.037)
  f.box(edge, 1.085, 0, 0.035, 2.152, 1.09, 'glass #aed0d6')
  for (const z of [-0.516, 0.514]) f.box(edge, 1.081, z, 0.042, 2.163, 0.042, steel)
  for (const h of [0.084, 2.136]) f.box(edge, h, 0, 0.046, 0.036, 1.072, steel)
  f.rod([-0.5 * width, 2.13, 0.508], [width * 0.5, 2.13, 0.508], 0.025, steel)
  for (let i = 0; i < 8; i++) {
    const x = side * (-0.5 * width + 0.078 + i * 0.04)
    f.soft(x, 1.142, 0.51, 0.072, 1.903, 0.081, 'fabric #dddcd7')
    f.rod([x, 2.028, 0.523], [x, 2.143, 0.512], 0.006, steel)
  }
  for (const h of [1.12, 2.083]) f.rod([0, h, -0.49], [0, h, -0.616], 0.063, steel)
  f.cyl(0, 1.652, -0.492, 0.03, 1.048, steel)
  f.rod([0, 2.167, -0.492], [0, 2.048, -0.229], 0.029, steel)
  f.cylinder(0, 2.043, -0.216, 0.13, 0.032, 0.13, steel, 0, -0.592)
  f.cylinder(0, 1.12, -0.474, 0.159, 0.047, 0.159, steel, 0, half)
  f.box(0, 1.134, -0.416, 0.036, 0.098, 0.067, steel)
  f.block(0, 0, width, 1.082, 2.161)
}
export function toilet(f) {
  f.soft(0, 0.61, -0.237, 0.462, 0.384, 0.156, basin)
  f.soft(0, 0.815, -0.237, 0.477, 0.046, 0.169, paper)
  f.cyl(0, 0.184, 0.04, 0.271, 0.366, basin, 0.345)
  f.cyl(0, 0.351, 0.068, 0.387, 0.118, basin, 0.497)
  f.soft(0, 0.356, -0.185, 0.31, 0.181, 0.221, basin)
  f.cyl(0, 0.438, 0.068, 0.398, 0.056, paper, 0.502)
  f.box(0.159, 0.751, -0.142, 0.094, 0.031, 0.037, steel)
  f.block(0, 0, 0.487, 0.648, 0.842)
}

export function vanitySink(sink) {
  const white = '#e8e9e5'
  cabinet(sink, 0.827, 0.44, 0.866, '#ada99f')
  sink.box(0, 0.909, -0.238, 0.845, 0.106, 0.03, 'stone #c0c2bd')
  sink.cyl(0, 0.884, 0.042, 0.444, 0.046, white, 0.298)
  sink.cyl(0, 0.908, 0.042, 0.394, 0.005, '#bebfb8', 0.248)
  sink.cyl(0, 0.912, 0.042, 0.32, 0.004, '#d1d2cc', 0.192)
  sink.cyl(0, 0.915, 0.026, 0.046, 0.006, steel)
  sink.cyl(0, 0.944, -0.149, 0.043, 0.162, steel)
  sink.soft(0, 1.025, -0.079, 0.043, 0.028, 0.189, steel)
  sink.box(0, 1.051, -0.131, 0.031, 0.023, 0.113, steel)
  sink.box(0, 1.571, -0.338, 0.691, 0.851, 0.064, '#8c8d85')
  sink.box(0, 1.571, -0.298, 0.719, 0.895, 0.044, steel)
  sink.mirror(0, 1.571, -0.273, 0.68, 0.861)
  sink.box(0, 2.134, -0.329, 0.689, 0.041, 0.098, steel)
  sink.box(0, 2.134, -0.26, 0.699, 0.046, 0.139, steel)
  sink.box(0, 2.102, -0.242, 0.674, 0.033, 0.113, 'glow #fff9ed')
  sink.cyl(0.312, 0.955, -0.111, 0.079, 0.18, '#668887')
  sink.cyl(0.312, 1.061, -0.111, 0.022, 0.038, steel)
  sink.box(0.289, 1.083, -0.111, 0.076, 0.014, 0.027, white)
}
