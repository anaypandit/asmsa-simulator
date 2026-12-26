import { robotics, partsBoard } from './robotics.js'
import { half, sequence, seed } from './model.js'
import {
  book,
  cabinet,
  chair,
  graphite,
  ink,
  maple,
  navy,
  oak,
  paper,
  planter,
  sofa,
  steel,
  table,
  teal,
} from './furniture.js'
import { rack, tub, workTable } from './workshop-fixtures.js'
import { canvasStudy } from './teach-gallery.js'
import { board, notes, pencils, pinboard } from './teach-details.js'

const rail = 'metal #3d4347',
  blue = '#225bb1',
  green = '#a8ca67',
  mint = '#91c296'
const spools = [mint, green, blue, '#e9e8d7', '#df7e3a']

function spool(f, tint) {
  f.cylinder(0, 0, 0, 0.183, 0.091, 0.183, tint, 0, 0, half)
  for (const s of [-1, 1]) f.cylinder(s * 0.049, 0, 0, 0.202, 0.009, 0.202, graphite, 0, 0, half)
  f.rod([-0.063, 0, 0], [0.063, 0, 0], 0.039, steel)
}

function printer(f, size, k) {
  const x = size * 0.5,
    h = size * 0.995,
    col = spools[k]
  f.box(0, 0.061, 0, size, 0.122, size * 0.895, rail)
  f.box(0, 0.127, 0, size * 0.96, 0.017, size * 0.774, '#777a7c')
  f.box(0, 0.17, 0, size * 0.773, 0.041, size * 0.68, steel)
  f.box(0, 0.193, 0, size * 0.746, 0.01, size * 0.66, '#38383b')
  for (const sign of [-1, 1]) {
    const side = sign * (x - 0.025)
    f.box(side, h * 0.5 + 0.06, -0.056, 0.041, h, 0.056, ink)
    f.cyl(side, h * 0.5 + 0.04, -0.012, 0.014, h, steel)
    f.box(side, h * 0.627, 0, 0.069, 0.083, 0.114, rail)
    f.box(side, 0.022, 0, 0.039, 0.043, size * 0.931, ink)
  }
  f.box(0, h + 0.051, -0.056, size, 0.047, 0.063, rail)
  f.box(0, h * 0.627, 0.031, size, 0.04, 0.03, graphite)
  f.box(-0.035, h * 0.623, 0.069, 0.088, 0.089, 0.074, ink)
  f.cylinder(-0.035, h * 0.623, 0.112, 0.063, 0.023, 0.063, rail, 0, half)
  f.cyl(-0.035, h * 0.623 - 0.055, 0.074, 0.028, 0.043, 'metal #c2a061')
  f.box(x * 0.44, 0.093, size * 0.493, size * 0.452, 0.086, 0.063, rail, 0, -0.237)
  f.box(x * 0.366, 0.103, size * 0.552, size * 0.254, 0.052, 0.008, 'glow #5191af', 0, -0.237)
  f.cylinder(x * 0.781, 0.091, size * 0.55, 0.034, 0.031, 0.034, ink, 0, half)
  f.box(0.09, h + 0.155, -0.056, 0.019, 0.239, 0.04, ink)
  spool(f.at(0.021, -0.056, 0, h + 0.247), col)
  f.rod([0, h + 0.17, -0.003], [-0.035, h * 0.672, 0.068], 0.004, col)
  if (k % 2 === 0)
    for (let j = 0; j < 5; j++)
      f.box(-0.036, 0.206 + j * 0.016, 0.061, 0.096 - j * 0.009, 0.016, 0.105 - j * 0.009, col, j * 0.229)
  f.block(0, 0.029, size, size, h + 0.35)
}

// Closed, glazed case with a slatted bed. The public sources identify
// the machine type but don't establish an exact manufacturer or model.
function cutter(f) {
  f.box(0, 0.114, 0, 1.564, 0.228, 0.852, rail)
  f.box(0, 0.557, 0, 1.606, 0.816, 0.878, '#c9cbc4')
  f.box(0, 0.973, 0, 1.624, 0.068, 0.891, ink)
  f.box(0, 1.011, 0, 1.522, 0.02, 0.804, '#4c5050')
  sequence(-0.648, 0.648, 21, (x) => f.box(x, 1.051, 0, 0.012, 0.084, 0.742, steel))
  for (const s of [-1, 1]) {
    f.box(0.748 * s, 1.129, 0, 0.144, 0.313, 0.897, '#2f7179')
    f.box(0, 1.13, 0.394 * s, 1.456, 0.296, 0.104, '#506c73')
    f.box(0.416 * s, 0.537, 0.445, 0.786, 0.678, 0.019, '#ecebe4')
    f.box(0.096 * s, 0.572, 0.468, 0.019, 0.232, 0.039, rail)
  }
  f.box(-0.026, 1.194, 0.148, 1.327, 0.03, 0.083, graphite)
  f.box(-0.23, 1.163, 0.146, 0.081, 0.119, 0.094, navy)
  f.box(0, 1.266, 0, 1.383, 0.024, 0.716, 'glass #8fb8b4')
  f.box(0, 1.246, 0.451, 0.51, 0.04, 0.056, steel)
  f.box(0.703, 1.227, 0.458, 0.167, 0.109, 0.021, ink)
  f.box(0.703, 1.227, 0.472, 0.121, 0.071, 0.008, 'glow #558999')
  f.block(0, 0.019, 1.648, 0.939, 1.287)
  f.shade(0, 0, 1.534, 0.814, 0.67)
}

function dividedCounter(f, length) {
  f.box(0, 0.532, 0, length, 1.064, 0.132, 'plaster #e6e0d4')
  f.box(0, 0.055, 0, length, 0.11, 0.148, graphite)
  const n = Math.round(length / 1.245)
  for (let i = 0; i < n; i++)
    f.box(((i + 0.5) / n - 0.5) * length, 1.766, 0, length / n - 0.051, 1.434, 0.016, 'glass #b9d0cc')
  for (const y of [1.068, 2.453]) f.box(0, y, 0, length + 0.069, 0.077, 0.176, paper)
  sequence(-length / 2, length / 2, n + 1, (x) => f.box(x, 1.763, 0, 0.073, 1.391, 0.153, paper))
  for (const s of [-1, 1]) f.box((s * length) / 2, 0.535, 0, 0.071, 1.07, 0.156, paper)
  f.block(0, 0, length + 0.061, 0.164, 2.491)
}

function sampleBands(f, rnd) {
  for (let i = 0; i < 4; i++) {
    const q = f.at((i - 1.5) * 0.201, rnd() * 0.054, rnd() * 0.272)
    const col = spools[i]
    for (let j = 0; j < 8; j++) {
      const a = (j - 3.5) * 0.342
      q.box(0.086 * Math.sin(a), 0.022, -0.086 * Math.cos(a), 0.031, 0.044, 0.009, col, -a)
    }
    q.box(0, 0.026, 0.029, 0.108, 0.051, 0.068, col)
  }
}

function printerWall(f, length) {
  cabinet(f, length, 0.849, 0.806, 'oak #be975f', false)
  f.box(0, 0.815, 0, length + 0.034, 0.042, 0.925, '#e4e1d7')
  const count = Math.min(5, Math.floor(length / 0.961))
  sequence(-length * 0.5 + 0.613, length * 0.5 - 0.613, count, (x, k) => {
    printer(f.at(x, 0.015, 0, 0.837), k === 0 ? 0.773 : 0.569, k)
  })
  f.block(0, 0, length + 0.025, 0.915, 0.839)
}

export function maker(f, w, d) {
  const rnd = seed(f.room.id),
    roomy = w >= 9.61,
    length = d - 3.153
  const line = w * 0.5 - 2.631
  printerWall(f.at(-w * 0.5 + 0.605, 0, half), length + 0.156)
  if (roomy) dividedCounter(f.at(-line, 0, half), length + 0.318)
  const work = f.at(roomy ? -line + 0.498 : -1.478, 0, half)
  const n = Math.max(2, Math.round(length / 1.738))
  const step = length / n
  for (let j = 0; j < n; j++) {
    const t = work.at((j - (n - 1) * 0.5) * step, 0)
    table(t, step - 0.037, 0.732, 0.738, 'oak #e3bb80')
    for (const s of [-1, 1]) chair(t.at(step * 0.234 * s, 0.622, Math.PI + rnd() * 0.118), navy, 'chair')
    const top = t.at(0, 0, 0, 0.739)
    if (j === 0 && step > 1.4) {
      robotics(top)
      continue
    }
    if (j === 1) sampleBands(top.at(-0.144, -0.122), rnd)
    else if (j === 0) pencils(top.at(0.352, -0.147), blue)
    else book(top.at(-0.183, -0.141, 0.133))
    notes(top.at(0.237, 0.139, rnd() * 0.243))
  }
  const stations = f.at(w * 0.5 - 0.787, 0, -half)
  cutter(stations.at(-d * 0.278, 0))
  rack(stations.at(d * 0.247, -0.224), 1.833, 0.726, 'tools', true)
  const boardPos = f.at(w * 0.5 - 0.155, 0, -half)
  partsBoard(boardPos, Math.min(1.784, d * 0.213))
  if (roomy) {
    for (const s of [-1, 1]) {
      const p = f.at(1.962, s * length * 0.284, -half)
      const l = length * 0.414
      workTable(p, l, 0.952)
      const top = p.at(0, 0, 0, 0.859)
      if (s === 1) {
        robotics(top.at(0, 0.063))
        pencils(top.at(-0.68, -0.217), graphite)
        notes(top.at(0.715, 0.164, -0.136))
      } else {
        truss(top.at(0.015, 0.018), l * 0.733)
      }
      for (const j of [-1, 1]) chair(p.at(l * 0.224 * j, -0.712, 0.094), ink, 'stool')
    }
  }
  f.target(-0.04, d * 0.5 - 0.773, Math.PI + 0.398, 0.217)
}

function truss(f, w) {
  const h = 0.273
  f.box(0, 0.024, 0, w, 0.032, 0.333, oak)
  for (const side of [-1, 1]) {
    const z = side * 0.157
    f.box(0, 0.066, z, w, 0.058, 0.035, maple)
    f.box(0, h, z, w * 0.751, 0.027, 0.038, maple)
    for (let j = 0; j < 8; j++) {
      const x = w * (j / 8 - 0.5),
        y = j % 2 ? h : 0.063
      f.beam([x, y, z], [x + w / 8, j % 2 ? 0.063 : h, z], 0.023, oak)
      if (side === 1) f.box(x, y, 0, 0.027, 0.028, 0.322, maple)
    }
  }
  f.block(0, 0, w, 0.356, h + 0.022)
}

function robot(f) {
  f.box(0, 0.199, 0, 0.473, 0.159, 0.423, steel)
  f.box(0, 0.287, 0, 0.484, 0.029, 0.437, maple)
  f.box(0, 0.26, 0.209, 0.456, 0.123, 0.052, 'metal #505d65')
  for (const s of [-1, 1]) {
    f.cylinder(s * 0.264, 0.137, -0.061, 0.274, 0.055, 0.274, 'rubber #202022', 0, 0, half)
    f.cylinder(s * 0.292, 0.137, -0.061, 0.086, 0.018, 0.086, steel, 0, 0, half)
    f.ball(s * 0.147, 0.067, 0.166, 0.124, 0.134, 0.124, ink)
  }
  for (let i = -1; i <= 1; i++) {
    f.box(0.164 * i, 0.31, 0.159, 0.121, 0.033, 0.512, graphite)
    f.box(0.164 * i, 0.327, 0.31, 0.071, 0.012, 0.163, '#298cb0')
  }
  f.cyl(0, 0.508, -0.155, 0.036, 0.448, paper)
  f.rod([-0.122, 0.729, -0.155], [0.122, 0.729, -0.155], 0.036, paper)
  for (const s of [-1, 1]) {
    f.cyl(s * 0.112, 0.769, -0.155, 0.032, 0.101, paper)
    f.box(s * 0.112, 0.847, -0.155, 0.052, 0.112, 0.046, rail)
    f.box(s * 0.082, 0.902, -0.155, 0.091, 0.024, 0.048, graphite)
  }
  f.block(0, 0.131, 0.612, 0.722, 0.924)
}

function vise(f) {
  f.cyl(0, 0.025, 0, 0.239, 0.05, '#255274')
  f.box(0, 0.086, 0.052, 0.169, 0.091, 0.264, '#366083')
  for (const z of [-0.038, 0.176]) {
    f.box(0, 0.142, z, 0.192, 0.157, 0.052, '#2f6289')
    f.box(0, 0.216, z, 0.209, 0.035, 0.053, steel)
  }
  f.rod([0, 0.12, -0.091], [0, 0.12, 0.266], 0.031, steel)
  f.rod([-0.115, 0.08, 0.246], [0.112, 0.166, 0.246], 0.017, steel)
  f.block(0, 0.047, 0.257, 0.385, 0.228)
}

function pegboard(f, w) {
  f.box(0, 1.663, 0, w + 0.078, 1.251, 0.074, graphite)
  f.panel(0, 1.663, 0.038, w, 1.19, 'lab-pegboard', (g, W, H) => {
    g.fillStyle = '#af9873'
    g.fillRect(0, 0, W, H)
    g.fillStyle = '#524837'
    for (let i = 1; i < 67; i++)
      for (let j = 1; j < 21; j++) {
        g.beginPath()
        g.arc((i * W) / 67, (j * H) / 21, H * 0.008, 0, Math.PI * 2)
        g.fill()
      }
  })
  const rnd = seed(f.room.id)
  sequence(-w * 0.426, w * 0.426, 15, (x, i) => {
    const q = f.at(x, 0.064, 0, 1.918)
    q.box(0, 0.058, 0.004, 0.021, 0.142, 0.03, steel)
    if (i % 3 === 0) {
      q.box(0, -0.11, 0.022, 0.036, 0.378, 0.041, oak)
      q.box(0.012, 0.103, 0.019, 0.19, 0.059, 0.054, steel)
    } else if (i % 3 === 1) {
      q.box(0, -0.116, 0.03, 0.046, 0.339, 0.027, steel)
      for (const y of [0.045, -0.285]) q.cylinder(0, y, 0.031, 0.099, 0.031, 0.101, steel, 0, half)
    } else {
      q.cyl(0, 0.061, 0.026, 0.059, 0.156, rnd() < 0.5 ? '#ab4c36' : navy)
      q.cyl(0, -0.147, 0.026, 0.012, 0.293, steel)
    }
  })
  f.block(0, 0.042, w, 0.143, 2.291, 0, 1.013)
}

export function engineering(f, w, d) {
  const rnd = seed(f.room.id),
    swap = f.room.name === 'Design lab' ? -1 : 1
  const spacing = 1.153 + (w - 7.1) * 0.27
  const length = d - 3.725
  for (const s of [-1, 1]) {
    const q = f.at(s * spacing, -0.128, s * half)
    workTable(q, length, 0.955)
    const top = q.at(0, 0, 0, 0.86)
    if (s === swap) robot(top.at(length * 0.18, -0.033, 0.325))
    else truss(top.at(length * -0.184, -0.031), length * 0.482)
    notes(top.at(s === swap ? -length * 0.177 : length * 0.174, 0.032, 0.131))
    vise(top.at(s === swap ? -length * 0.389 : length * 0.397, 0.312))
    tub(q.at(-length * 0.233, 0.017, 0.028, 0.251), 0.542, 0.455, 0.268)
    for (const x of [-0.264, 0.017, 0.304])
      chair(q.at(length * x, 0.664, Math.PI + rnd() * 0.137), graphite, 'stool')
  }
  const side = f.at(w * 0.5 - 0.48, 0.236, -half)
  cabinet(side, d * 0.642, 0.581, 0.901)
  pegboard(side.at(0, -0.326), 3.692)
  const top = side.at(0, 0, 0, 0.903)
  sequence(-d * 0.226, d * 0.226, 5, (x, i) => {
    top.box(x, 0.111, -0.022, 0.371, 0.222, 0.243, i % 2 ? navy : '#7d4635')
    top.box(x, 0.139, 0.104, 0.161, 0.059, 0.013, paper)
    top.block(x, -0.011, 0.371, 0.267, 0.224)
  })
  board(f.at(0.089, -d * 0.5 + 0.211), 3.867)
  pinboard(f.at(-w * 0.5 + 0.15, 0.303, half), 3.168)
  f.target(0.054, d * 0.5 - 0.838, Math.PI - 0.195, 0.246)
}

function wheels(f) {
  for (const s of [-1, 1]) {
    const x = s * 0.734
    f.box(x, 0.098, 0, 0.038, 0.04, 0.57, steel)
    for (const j of [-1, 1]) {
      f.cylinder(x, 0.041, j * 0.23, 0.082, 0.041, 0.082, ink, 0, 0, half)
      f.box(x, 0.072, j * 0.23, 0.044, 0.052, 0.034, graphite)
    }
    f.box(x, 0.894, 0, 0.04, 1.597, 0.046, steel)
    f.box(x, 0.689, 0, 0.208, 0.075, 0.053, steel)
  }
  pinboard(f, 1.795, true)
  f.block(0, 0, 1.82, 0.561, 2.218)
}

export function dspace(f, w, d) {
  const axis = w * 0.265
  // One pin-up sits between the doors of two smaller workrooms.
  board(f.at(-1.97, -d * 0.5 + 0.143), 1.927)
  if (w >= 8.7) {
    const far = f.at(-w * 0.5 + 0.397, 0.037, half)
    cabinet(far, d * 0.672, 0.479, 0.825, maple)
    const wall = far.at(0, -0.245)
    pinboard(wall, d * 0.61, true)
    for (const [i, c] of [navy, '#458366', teal].entries()) {
      const x = (i - 1) * 0.72
      tub(far.at(x, 0.034, 0.016, 0.827), 0.566, 0.397, 0.234, c)
    }
    canvasStudy(f.at(w * 0.5 - 0.163, -0.154, -half, 1.7), 1.801, 2, true)
  }
  const group = f.at(-axis + 0.308, 0.036, half)
  table(group, 2.322, 0.957, 0.757, '#dbd7c9')
  for (const s of [-1, 1])
    for (const x of [-0.61, 0.61])
      chair(group.at(x, s * 0.733, s > 0 ? Math.PI : 0.058), s > 0 ? teal : navy, 'chair')
  const top = group.at(0, 0, 0, 0.757)
  notes(top.at(0.626, 0.194, 0.015))
  notes(top.at(-0.594, -0.176, Math.PI - 0.117))
  pencils(top.at(0, 0.066))
  for (const [j, c] of ['#eace73', '#e68753', '#9dc6c1'].entries())
    top.box(j * 0.101 - 0.173, 0.011, -0.231, 0.071, 0.022, 0.071, c, j * 0.17)
  if (w >= 8.7) wheels(f.at(-axis, d * 0.5 - 0.604, Math.PI - 0.121))
  const pit = f.at(axis, 0.083, -half)
  pit.cyl(0, 0.006, 0, 2.969, 0.012, 'carpet #405d64', 3.124)
  sofa(pit.at(0.049, -0.985), 2.1, 'fabric #34546a')
  table(pit.at(0, 0.084), 0.94, 0.94, 0.412, maple, true)
  book(pit.at(0.128, 0.066, -0.198, 0.413), 0.207, navy)
  book(pit.at(0.125, 0.066, -0.229, 0.447), 0.19, teal)
  for (const s of [-1, 1]) {
    const x = s * 0.883,
      z = 0.811
    pit.cyl(x, 0.186, z, 0.625, 0.363, s > 0 ? 'fabric #b7894e' : 'fabric #62908b')
    pit.cyl(x, 0.37, z, 0.617, 0.073, s > 0 ? 'fabric #c09660' : 'fabric #7fa29f')
    pit.block(x, z, 0.602, 0.602, 0.408)
  }
  planter(f.at(1.596, -d * 0.5 + 0.709), 1.435)
  f.target(-4.341, d * 0.5 - 1.393, 1.959, 0.189)
}
