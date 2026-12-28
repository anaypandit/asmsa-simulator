import { wallGap } from './mounts.js'
import { lavatory } from './lavatories.js'
import { half } from './model.js'
import { paper, steel, cabinet } from './furniture.js'
const basin = 'glaze #e7e4db'

export function shower(f, width, side) {
  f.box(0, 0.029, 0, width, 0.058, 1.094, 'stone #dedbd3')
  f.cyl(0, 0.061, 0, 0.139, 0.008, 'brushed #adb4b4')
  f.cyl(0, 0.065, 0, 0.118, 0.002, '#595859')
  f.cyl(0, 0.066, 0, 0.112, 0.002, 'brushed #a3a6a6')
  for (let i = -3; i <= 3; i++) {
    const chord = 2 * Math.sqrt(0.049 ** 2 - (i * 0.012) ** 2)
    f.box(i * 0.012, 0.067, 0, 0.005, 0.001, chord, '#353837')
  }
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
  f.cylinder(0, 2.029, -0.207, 0.116, 0.003, 0.116, '#545555', 0, -0.592)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    f.cylinder(
      0.046 * Math.cos(a),
      2.027 + 0.0257 * Math.sin(a),
      -0.206 + 0.0382 * Math.sin(a),
      0.006,
      0.006,
      0.006,
      steel,
      0,
      -0.592,
    )
  }
  f.cylinder(0, 1.12, -0.474, 0.159, 0.047, 0.159, steel, 0, half)
  f.box(0, 1.134, -0.416, 0.036, 0.098, 0.067, steel)
  f.block(0, 0, width, 1.082, 2.161)
}
// Keep the fixture inside the measured or estimated footprint used by
// the room. A lower, narrower casting fits the older compact stalls.
export function sanitary(f, w, d, h) {
  const enamel = 'glaze #edeae3'
  const height = Math.min(0.428, h * 0.482)
  const cold = 'brushed #c9c9c2'
  const z = -0.365 * d,
    face = -0.238 * d
  const b = 0.112 * d
  const cap = Math.min(0.045, 0.048 * h)
  const tank = h - cap - height
  const tankWidth = w - 0.032
  f.pedestal(0, height * 0.5, b, w * 0.802, height, d * 0.768, enamel)
  f.soft(0, height * 0.756, z + 0.06, tankWidth * 0.714, height * 0.486, 0.235, basin)
  // A thin shadow at the seat joint and rubber stops below the lid.
  f.lid(0, height + 0.008, b, w * 0.765, 0.017, d * 0.75, '#999992')
  f.lid(0, height + 0.021, b, w * 0.792, 0.027, d * 0.751, paper)
  f.lid(0, height + 0.035, b, w * 0.763, 0.012, d * 0.728, '#a7a69e')
  f.lid(0, height + 0.047, b, w * 0.799, 0.028, d * 0.753, 'glaze #f1efe9')
  f.cylinder(0, height + 0.027, face + 0.026, 0.027, 0.259, 0.027, cold, 0, 0, half)
  for (const side of [-1, 1]) {
    f.box(0.105 * side, height + 0.026, face + 0.029, 0.017, 0.046, 0.056, cold)
    f.rounded(side * 0.154, 0.043, -d * 0.176, 0.032, 0.025, 0.033, basin)
  }
  f.soft(0, height + tank * 0.5, z, tankWidth, tank + 0.002, d * 0.254, enamel)
  f.soft(0, h - cap - 0.001, z, tankWidth, 0.004, d * 0.254, '#8e8982')
  f.rounded(0, h - cap * 0.5, z, w - 0.012, cap, d * 0.267, enamel)
  const lever = -tankWidth * 0.371
  f.cylinder(lever, h - 0.095, face, 0.034, 0.029, 0.034, cold, 0, half)
  f.soft(lever + 0.026, h - 0.095, face + 0.017, 0.081, 0.019, 0.016, cold, 0, 0, 0.077)
  // Stop valve and feed from the floor to the tank.
  const x = -0.33 * w,
    back = z + 0.014
  f.cyl(x, 0.008, back, 0.068, 0.016, cold)
  f.cyl(x, 0.07, back, 0.016, 0.135, cold)
  f.cyl(x, 0.134, back, 0.031, 0.043, cold)
  f.rod([x, 0.134, back], [x - 0.033, 0.134, back], 0.021, cold)
  f.cylinder(x - 0.035, 0.134, back, 0.043, 0.012, 0.058, cold, 0, 0, half)
  f.cyl(x, (height + 0.14) / 2, back, 0.012, height - 0.131, cold)
  f.cyl(x, height - 0.008, back, 0.026, 0.037, cold)
}
export function toilet(f, w = 0.487, d = 0.648, h = 0.842) {
  sanitary(f, w, d, h)
  f.block(0, 0, w, d, h)
}

export function vanitySink(sink) {
  const white = '#e8e9e5'
  const top = 'quartz #c0c2bd'
  cabinet(sink, 0.827, 0.44, 0.866, '#ada99f', true, top)
  const back = wallGap(sink, 0.411) ?? 0.279
  const ledge = back - 0.2505
  if (ledge > 0.0001) sink.box(0, 0.837, -back + ledge / 2, 0.855, 0.055, ledge, top)
  sink.box(0, 0.909, -back + 0.015, 0.845, 0.106, 0.03, top)
  lavatory(sink.at(0, 0.042, 0, 0.866), 0.475, 0.317, { oval: true, depth: 0.127 })
  sink.box(0, 1.571, -back + 0.032, 0.691, 0.851, 0.064, '#8c8d85')
  sink.box(0, 1.571, -back + 0.072, 0.719, 0.895, 0.044, steel)
  sink.mirror(0, 1.571, -back + 0.097, 0.68, 0.861)
  sink.box(0, 2.134, -back + 0.049, 0.689, 0.041, 0.098, steel)
  sink.box(0, 2.134, -back + 0.118, 0.699, 0.046, 0.139, steel)
  sink.box(0, 2.102, -back + 0.136, 0.674, 0.033, 0.113, 'glow #fff9ed')
  sink.cyl(0.312, 0.955, -0.111, 0.079, 0.18, '#668887')
  sink.cyl(0.312, 1.061, -0.111, 0.022, 0.038, steel)
  sink.box(0.289, 1.083, -0.111, 0.076, 0.014, 0.027, white)
}
