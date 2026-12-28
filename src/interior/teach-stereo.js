import { half } from './model.js'
import { graphite, ink, paper, steel } from './furniture.js'

const body = '#ece2bf',
  metal = 'brushed #ccc7b8',
  rubber = '#25232a'
const join = (f, points, d, col) => {
  for (let j = 1; j < points.length; j++) f.rod(points[j - 1], points[j], d, col)
}

// The April 2024 side view shows the cable wound around the stand,
// a small angled lamp, the spring clips and two knurled focus controls.
// The loose loop runs to the upright outlet behind the calculator.
function cable(f) {
  f.rod([0, 0.031, -0.116], [0, 0.031, -0.135], 0.015, graphite)
  const pts = [
    [0, 0.031, -0.131],
    [-0.023, 0.046, -0.145],
    [-0.037, 0.083, -0.134],
  ]
  for (let j = 0; j <= 54; j++) {
    const turn = Math.PI * (1.25 + j / 8)
    pts.push([0.046 * Math.cos(turn), 0.087 + j * 0.000417, -0.092 + 0.045 * Math.sin(turn)])
  }
  pts.push(
    [0.065, 0.117, -0.068],
    [0.117, 0.122, -0.057],
    [0.202, 0.099, -0.037],
    [0.304, 0.098, 0.012],
    [0.345, 0.106, 0.034],
    [0.37, 0.121, 0.058],
    [0.39, 0.135, 0.077],
    [0.401, 0.152, 0.094],
    [0.402, 0.171, 0.108],
    [0.393, 0.186, 0.119],
    [0.382, 0.2, 0.124],
    [0.365, 0.208, 0.127],
    [0.349, 0.207, 0.13],
    [0.332, 0.2, 0.132],
    [0.317, 0.188, 0.136],
    [0.309, 0.171, 0.14],
    [0.307, 0.151, 0.144],
    [0.311, 0.127, 0.148],
    [0.321, 0.105, 0.151],
    [0.338, 0.09, 0.153],
    [0.382, 0.077, 0.152],
    [0.432, 0.074, 0.145],
    [0.484, 0.08, 0.144],
    [0.511, 0.081, 0.128],
    [0.532, 0.081, 0.116],
    [0.552, 0.081, 0.09],
  )
  join(f, pts, 0.0058, rubber)
  f.cyl(0, 0.033, -0.127, 0.009, 0.011, ink)
  f.soft(0.552, 0.081, 0.053, 0.039, 0.037, 0.044, ink)
  f.rod([0.552, 0.081, 0.073], [0.552, 0.081, 0.105], 0.015, graphite)
}

// A low stereo microscope, a different instrument from the taller
// binocular microscopes used for the biology stations.
export function binocular(f) {
  f.soft(0, 0.037, 0, 0.217, 0.061, 0.263, body)
  f.box(0, 0.006, 0, 0.202, 0.012, 0.241, graphite)
  f.cyl(0, 0.068, 0.046, 0.13, 0.003, steel)
  f.cyl(0, 0.07, 0.046, 0.126, 0.003, '#ffedb5')
  f.cyl(0, 0.0715, 0.046, 0.102, 0.001, 'glow #fff7d8')
  f.cyl(0, 0.178, -0.092, 0.022, 0.236, metal)
  f.cyl(0, 0.299, -0.092, 0.027, 0.006, steel)
  f.cyl(0, 0.073, -0.092, 0.058, 0.026, ink)
  f.soft(0, 0.169, -0.085, 0.094, 0.08, 0.071, body)
  f.box(0, 0.199, -0.028, 0.073, 0.019, 0.143, body)
  f.cyl(0, 0.199, 0.045, 0.119, 0.02, body)
  f.cyl(0, 0.184, 0.045, 0.114, 0.012, graphite)
  f.cyl(0, 0.153, 0.045, 0.084, 0.054, rubber)
  f.cyl(0, 0.123, 0.045, 0.073, 0.009, ink)
  f.cyl(0, 0.118, 0.045, 0.061, 0.003, '#343434')
  f.scopeHead(0, 0.232, 0.037, 0.104, 0.051, 0.109, body, Math.PI)
  // An inclined lamphouse with a warm circular lens.
  f.rod([0, 0.178, -0.051], [0, 0.148, -0.028], 0.04, metal)
  f.rod([0, 0.148, -0.028], [0, 0.137, -0.019], 0.033, 'glow #ffdfa1')
  for (const side of [-1, 1]) {
    const x = 0.032 * side
    const axis = (t) => [x, 0.242 + 0.134 * t, 0.031 - 0.112 * t]
    for (const [lo, hi, d, col] of [
      [0, 0.398, 0.067, body],
      [0.386, 0.43, 0.062, metal],
      [0.419, 0.926, 0.043, rubber],
      [0.591, 0.685, 0.047, graphite],
      [0.67, 0.69, 0.047, ink],
      [0.844, 0.979, 0.046, ink],
      [0.965, 1, 0.044, graphite],
      [1, 1.014, 0.032, '#162027'],
    ])
      f.rod(axis(lo), axis(hi), d, col)
    const point = (d) => [d * side, 0.16, -0.08]
    f.rod(point(0.034), point(0.062), 0.017, steel)
    f.rod(point(0.05), point(0.074), 0.046, ink)
    f.rod(point(0.072), point(0.077), 0.027, metal)
    f.rod(point(0.075), point(0.08), 0.008, graphite)
    f.cyl(x * 2, 0.072, -0.004, 0.014, 0.011, metal)
    f.cyl(x * 2, 0.08, -0.004, 0.008, 0.006, graphite)
    f.beam([x * 2, 0.076, -0.004], [x * 1.22, 0.073, 0.064], 0.005, metal, 0.0016)
  }
  // A generic inventory sticker. No school serial numbers.
  f.box(0, 0.042, 0.132, 0.067, 0.029, 0.002, paper)
  for (let i = 0; i < 3; i++)
    f.box(0, 0.034 + i * 0.006, 0.133, 0.038 - i * 0.006, 0.003, 0.001, i === 2 ? graphite : '#b3b1ad')
  cable(f)
  f.block(0, 0, 0.225, 0.266, 0.408)
}

function face(g, w, h) {
  g.fillStyle = '#33363b'
  g.fillRect(0, 0, w, h)
  g.scale(w / 350, h / 658)
  g.fillStyle = '#99a599'
  g.fillRect(23, 19, 304, 145)
  g.textAlign = 'right'
  g.fillStyle = '#333b37'
  g.font = '40px monospace'
  g.fillText('0.', 305, 144)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const keys = [
    ['2nd', 'mode', 'del', '▲', 'ins'],
    ['α', 'stat', '◀', '▼', '▶'],
    ['log', 'sin', 'cos', 'tan', '^'],
    ['ln', '7', '8', '9', '÷'],
    ['x²', '4', '5', '6', '×'],
    ['(', '1', '2', '3', '−'],
    [')', '0', '.', '±', '+'],
    ['on', 'ans', 'exp', 'clr', '='],
  ]
  keys.forEach((row, j) =>
    row.forEach((key, i) => {
      const x = 45 + i * 65,
        y = 204 + j * 59
      let pale = j >= 3 && j <= 6 && i > 0 && i < 4
      g.fillStyle = pale
        ? '#f3ecdd'
        : j === 0 && i === 0
          ? '#6292ba'
          : j === 1 && i === 0
            ? '#568575'
            : '#555b60'
      g.fillRect(x - 28, y - 21, 56, 42)
      g.fillStyle = pale ? '#282b29' : 'white'
      g.font = 'bold 23px Arial'
      g.fillText(key, x, y, 52)
    }),
  )
}
face.pixels = 658

export function keypad(f) {
  f.soft(0, 0.005, 0, 0.127, 0.01, 0.243, 'metal #c6c7bf')
  f.soft(0, 0.013, 0, 0.128, 0.009, 0.243, graphite)
  f.panel(0, 0.018, 0, 0.124, 0.236, 'calculator', face, 0, -half)
}

// The stacked containers and a paper label sit beside the tower in
// the side view. The label text and loose papers here are illustrative.
export function samples(f) {
  const amber = 'glass #d5ba89'
  for (const side of [-1, 1]) {
    const at = f.at(0.048 * side, 0)
    at.cyl(0, 0.032, 0, 0.066, 0.063, amber)
    at.cyl(0, 0.066, 0, 0.066, 0.011, ink)
    at.cyl(0, 0.078, 0, 0.061, 0.018, amber)
    at.cyl(0, 0.11, 0, 0.068, 0.05, paper)
    at.cyl(0, 0.139, 0, 0.071, 0.011, ink)
    for (let j = 0; j < 2; j++) at.box(0, 0.107 + 0.009 * j, 0.033, 0.031, 0.003, 0.004, '#68675a')
  }
  const note = f.at(0.161, 0.069, 0.086)
  note.box(0, 0.002, 0, 0.207, 0.004, 0.114, '#fbf2de')
  for (let j = 0; j < 7; j++)
    note.box(
      -0.029,
      0.0045,
      0.01 * j - 0.04,
      j === 0 ? 0.067 : 0.124,
      0.0006,
      j === 0 ? 0.005 : 0.002,
      j === 0 ? '#285483' : '#a1a39a',
    )
  for (let k = 0; k < 2; k++) note.box(0.067, 0.006, -0.032 + k * 0.057, 0.025, 0.007, 0.036, ink)
}
