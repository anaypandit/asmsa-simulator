import { laptop } from './robotics.js'
import { machines, crawler, balloon } from './bench-kits.js'
import { half } from './model.js'
import { table, ink, graphite, steel } from './furniture.js'

const counter = 0.924
const height = 0.751
const seatBlue = '#254878'
const wood = 'oak #ce995d'

function moldedChair(f, rise = 0) {
  const blue = 'glaze #345484'
  const chrome = 'metal #b6b9bf'
  const h = 0.448 + rise * 0.5
  f.seat(h + 0.022, 'chair')
  f.labBack(0, 0.679 + rise, -0.18, 0.44, 0.377, 0.106, blue)
  f.soft(0, h, 0.011, 0.436, 0.043, 0.411, blue)
  f.soft(0, h + 0.014, 0.205, 0.422, 0.032, 0.063, blue, 0, 0.25)
  for (const s of [-1, 1]) {
    const join = [s * 0.173, h - 0.038, -0.149]
    f.rod(join, [s * 0.166, h + 0.102, -0.18], 0.021, chrome)
    f.rod([s * 0.166, h + 0.102, -0.18], [s * 0.15, 0.702 + rise, -0.207], 0.021, chrome)
    f.rod(join, [s * 0.173, h - 0.038, 0.156], 0.023, chrome)
    for (const t of [-1, 1]) {
      const x = s * 0.207,
        z = t * 0.212
      f.rod([x, 0.021, z], [s * 0.173, h - 0.038, t * 0.151], 0.022, chrome)
      f.cyl(x, 0.014, z, 0.032, 0.028, ink)
    }
  }
  f.shade(0, 0, 0.704, 0.66, 0.41)
  f.block(0, -0.012, 0.443, 0.454, 0.867 + rise)
}

function scores(g, w, h) {
  g.scale(w / 900, h / 854)
  g.fillStyle = '#deded4'
  g.fillRect(0, 0, 900, 854)
  g.strokeStyle = '#989892'
  g.lineWidth = 1.2
  for (const x of [161, 278, 416, 532]) {
    g.beginPath()
    g.moveTo(x, 39)
    g.lineTo(x - 6, 352)
    g.stroke()
  }
  g.beginPath()
  g.moveTo(63, 108)
  g.lineTo(645, 105)
  g.stroke()
  g.fillStyle = '#625e5b'
  g.font = 'italic 26px "Segoe Print", cursive'
  for (const [j, row] of [
    ['Robot', 'Time', 'Penalty', 'Total', 'Place'],
    ['A', '2:15', '+5', '2:20', '2'],
    ['B', '2:10', '0', '2:10', '1'],
  ].entries()) {
    row.forEach((word, i) => {
      g.save()
      g.translate([82, 178, 301, 438, 554][i], 89 + j * 52 + (i % 2) * 3)
      g.rotate(-0.047 + 0.016 * j)
      g.fillText(word, 0, 0, 101)
      g.restore()
    })
  }
  g.translate(716, 113)
  g.rotate(-0.393)
  g.fillText('×1', 0, 0)
  g.fillText('×5', -16, 61)
}
scores.pixels = 768

function supplies(t) {
  const clear = 'glass #c8d5e4'
  const orange = 'glaze #cc5321'
  const cream = '#e8e6dc'
  const tub = t.at(-1.316, 0.017)
  for (const y of [0, 0.187]) {
    tub.soft(0, y + 0.091, 0, 0.489, 0.18, 0.386, '#c7c4b5')
    tub.box(0, y + 0.18, 0, 0.516, 0.013, 0.406, cream)
    tub.soft(0, y + 0.085, 0, 0.501, 0.17, 0.406, clear)
    tub.box(0, y + 0.127, 0.206, 0.147, 0.042, 0.004, cream)
    tub.box(0, y + 0.127, 0.21, 0.094, 0.009, 0.003, graphite)
  }
  for (const [x, y, z, d, h] of [
    [-1.222, 0.374, 0.085, 0.191, 0.423],
    [-0.942, 0, -0.023, 0.262, 0.491],
    [-0.672, 0, -0.031, 0.238, 0.462],
  ]) {
    const jar = t.at(x, z, 0, y)
    jar.cyl(0, h * 0.46, 0, d, h * 0.92, clear)
    jar.cyl(0, 0.045, 0, d * 0.932, 0.084, '#673924')
    jar.cyl(0, h * 0.91, 0, d * 1.02, 0.029, clear)
    jar.cyl(0, h * 0.946, 0, d * 0.787, 0.047, clear)
    jar.cyl(0, h - 0.013, 0, d * 0.811, 0.026, orange)
    for (let i = 0; i < 6; i++) {
      const b = jar.at(0, 0, i * 1.048)
      b.soft(
        0,
        0.091 + (i % 3) * 0.026,
        d * 0.301,
        d * 0.212,
        0.065,
        d * 0.24,
        i % 2 ? '#78351e' : '#bf8039',
        i * 0.54,
      )
    }
    if (!y) jar.box(0, h * 0.512, d * 0.478, d * 0.671, 0.175, 0.017, cream)
  }
  const files = t.at(-0.099, 0.003, -0.084)
  files.box(0, 0.044, 0, 0.31, 0.088, 0.259, cream)
  files.cylinder(-0.06, 0.046, 0.132, 0.037, 0.006, 0.037, ink, 0, half)
  for (let j = 0; j < 6; j++) {
    const y = 0.119 + 0.061 * j
    files.box(0, y, 0, 0.299, 0.059, 0.239, '#d0cfc0')
    files.soft(0, y, 0, 0.31, 0.062, 0.26, clear)
    files.box(0, y, 0.136, 0.067, 0.009, 0.012, steel)
  }
  files.box(0, 0.458, 0, 0.312, 0.015, 0.261, '#adbbb2')
  files.box(0.004, 0.006, 0.145, 0.318, 0.012, 0.198, cream, -0.031)
  const screen = t.at(0.316, 0.088, -0.207)
  screen.soft(0, 0.011, 0, 0.31, 0.022, 0.247, ink)
  screen.box(0, 0.126, -0.065, 0.083, 0.225, 0.059, graphite)
  screen.soft(0, 0.291, 0, 0.622, 0.465, 0.059, ink, 0, -0.101)
  screen.box(0, 0.297, 0.03, 0.598, 0.43, 0.008, 'glaze #18202c', 0, -0.101)
  screen.box(0.244, 0.075, 0.054, 0.008, 0.003, 0.003, 'glow #94b4ba')
  const c = t.at(0.91, 0.1, 0.074)
  c.soft(0, 0.055, 0, 0.351, 0.11, 0.225, '#789ec4')
  c.label(0, 0.053, 0.114, 0.218, 0.064, 'Wire', '#7e9fc5', ink)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) c.box(s * 0.144, 0.222, t * 0.09, 0.009, 0.232, 0.009, steel)
  c.box(0, 0.332, 0, 0.329, 0.015, 0.216, cream)
  c.cyl(0, 0.224, 0, 0.148, 0.218, clear)
  c.cyl(0, 0.211, 0, 0.131, 0.183, 'metal #747771')
}

function backWall(f) {
  f.light(3.595, 2.392, 12.146, 4.88, 2.195, '#fff6df')
  f.light(2.581, 2.525, 15.21, 4.08, 1.668, '#fff6e8')
  const t = f.at(4.009, 14.482, -half)
  table(t, 4.325, 0.486, counter, wood)
  const q = f.at(4.278, 12.452, -half)
  q.box(0, 1.503, 0, 1.804, 1.427, 0.029, '#deded4')
  q.panel(0, 1.503, 0.016, 1.798, 1.423, 'maker-score', scores)
  q.box(-1.366, 1.176, -0.015, 0.073, 0.116, 0.017, '#e3e3dc')
  q.box(-1.366, 1.176, 0.001, 0.016, 0.041, 0.024, '#d8d8d4', 0, -0.078)
  q.box(-0.525, 0.784, 0.024, 0.736, 0.037, 0.092, steel)
  supplies(t.at(0, 0, 0, counter))
  for (let i = 0; i < 3; i++) {
    const d = t.at(1.328 * i - 1.385, -0.008)
    d.box(0, 0.431, 0, 0.839, 0.862, 0.407, graphite)
    for (let j = 0; j < 5; j++) {
      const y = 0.223 + 0.135 * j
      d.box(0, y, 0.211, 0.773, 0.125, 0.021, 'metal #4a423c')
      d.box(0.027, y, 0.236, 0.347, 0.025, 0.041, steel)
      d.box(-0.271, y, 0.223, 0.142, 0.055, 0.006, seatBlue)
    }
    d.block(0, 0, 0.839, 0.49, 0.871)
  }
}
// The long tote has a card clip, internal dividers and tall ends.
// The small open-front bin has a lower sill for reaching the parts.
function partsBin(q, open = false) {
  const w = open ? 0.333 : 0.49,
    d = open ? 0.132 : 0.23,
    h = open ? 0.152 : 0.18
  const lip = 'glaze #eeb312',
    plastic = 'glaze #e4a90c'
  q.soft(0, 0.007, 0, w - 0.012, 0.014, d - 0.01, plastic)
  for (const s of [-1, 1]) {
    const z = s * d * 0.5
    const y = h - (s < 0 && !open ? 0.014 : 0)
    q.box(0, y * 0.5, z - s * 0.004, w, y, 0.009, plastic, 0, s * 0.044)
    q.box(0, y - 0.006, z, w + 0.015, 0.028, 0.016, lip)
    q.box(0, y + 0.007, z, w + 0.025, 0.005, 0.03, lip)
    for (const x of [-1, 1])
      for (const t of [-1, 1]) {
        q.box(x * w * 0.19 + t * 0.017, h * 0.48, z + s * 0.001, 0.009, h * 0.946, 0.011, lip, 0, s * 0.042)
      }
    const x = s * w * 0.5,
      end = open && s === 1
    const top = end ? h * 0.58 : h + 0.031
    if (!end) q.box(x - s * 0.005, top * 0.5, 0, 0.011, top, d, lip, 0, 0, -s * 0.057)
    if (!end) q.box(x, top, 0, 0.02, 0.009, d + 0.02, lip)
    if (end) {
      for (const z of [-1, 1]) {
        q.beam([x - 0.009, h, z * d * 0.5], [x + 0.044, top, z * d * 0.5], 0.023, lip, 0.013)
        q.box(x + 0.024, 0.046, z * d * 0.5, 0.059, 0.09, 0.009, plastic)
      }
      q.box(x + 0.042, top, 0, 0.02, 0.009, d + 0.02, lip)
      q.box(x + 0.042, top / 2, 0, 0.01, top, d, lip)
      q.box(x + 0.023, 0.006, 0, 0.048, 0.012, d, plastic)
    } else if (!open) q.box(0.17 * x * 2, h * 0.565, 0, 0.004, h * 1.126, d - 0.008, plastic)
  }
  if (!open) {
    q.soft(0, h + 0.003, d / 2 + 0.015, 0.159, 0.021, 0.011, graphite)
    q.box(0, h + 0.016, d / 2 + 0.017, 0.158, 0.009, 0.012, steel)
    for (const x of [-1, 1]) q.box(x * 0.041, h + 0.001, d / 2 + 0.021, 0.078, 0.017, 0.006, ink)
    q.ball(0.166, 0.149, 0, 0.023, 0.029, 0.041, '#b22828')
    q.rod([0.166, 0.143, 0], [0.16, 0.023, -0.06], 0.008, steel)
    q.rod([-0.073, 0.022, 0.014], [-0.083, 0.219, -0.027], 0.003, '#dcac33')
  } else {
    for (const x of [-0.086, 0.023]) {
      q.rod([x - 0.058, 0.141, -0.064], [x + 0.042, 0.097, 0.064], 0.005, steel)
      q.rod([x - 0.026, 0.128, -0.029], [x + 0.012, 0.111, 0.025], 0.016, 'metal #ececea')
    }
  }
}

function kitBench(f) {
  for (const x of [1.466, 2.229])
    for (const z of [13.111, 15.247]) {
      const t = f.at(x, z, half)
      table(t, 2.133, 0.761, height, wood)
    }
  for (const [x, z, angle, rise] of [
    [2.802, 12.623, 0.09],
    [2.808, 13.246, 0.05],
    [2.734, 13.963, 0.102, 0.003],
    [2.849, 14.709, 0.159, 0.011],
    [2.888, 15.312, -0.112, 0.058],
    [2.814, 15.966, 0.07],
  ])
    moldedChair(f.at(x, z, -half + angle), rise)
  for (const z of [12.607, 13.468]) moldedChair(f.at(0.845, z, half))
  const p = f.at(0, 0, 0, height)
  partsBin(p.at(2.126, 14.403, -0.837))
  partsBin(p.at(1.943, 15.27, -1.184), true)
  machines(p)
}
export function buildLab(f) {
  backWall(f)
  kitBench(f)
}

export function programmingBench(t) {
  laptop(t.at(-0.508, 0.013, 0.104))
  partsBin(t.at(0.437, -0.128, 0.015))
  crawler(t.at(-0.055, 0.153, -0.198))
  crawler(t.at(0.413, 0.176, 0.598))
  balloon(t.at(0.73, -0.117))
  t.soft(-0.165, 0.017, -0.132, 0.119, 0.034, 0.069, graphite)
  t.gear(-0.047, 0.011, -0.15, 0.106, 0.106, 0.022, 'glaze #28564a', 0, half)
  t.channel(0.74, 0.004, 0.154, 0.191, 0.048, 0.003, steel, -0.91, half)
}
