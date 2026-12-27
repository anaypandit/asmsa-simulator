import { seed } from './model.js'
import { ink, paper, table } from './furniture.js'
import { notes } from './teach-details.js'

// Original sample exhibits, based on the format of ASMSA's public
// viewing photographs. All short labels and charts are illustrative.
const subjects = [
  ['Paper gliders', 'Lift and drag', '#27556d', '#d9e7ed'],
  ['Cross bracing', 'Rigidity of a truss', '#893e33', '#ecd6bf'],
  ['Light and shade', 'Solar angles', '#3a705f', '#d5e6d1'],
  ['Wave motion', 'Interference', '#37538a', '#d6dced'],
  ['Rainfall', 'Surface runoff', '#13757b', '#c1e3dc'],
  ['Rotations', 'Shapes in the plane', '#804567', '#f1dce6'],
]
function sheet(g, w, h, k, side) {
  const [title, sub, color, bg] = subjects[k]
  const wide = side === 0,
    size = wide ? 480 : 240
  g.scale(w / size, h / 704)
  const rand = seed(title + side)
  const rect = (x, y, a, b, c) => {
    g.fillStyle = c
    g.fillRect(x, y, a, b)
  }
  const text = (s, x, y, sz, c) => {
    g.fillStyle = c
    g.font = '600 ' + sz + 'px Arial, sans-serif'
    g.fillText(s, x, y, size - 52)
  }
  rect(0, 0, size, 704, bg)
  rect(0, 0, size, 6, color)
  if (wide) {
    rect(0, 24, size, 98, color)
    text(title, 24, 78, 42, '#fff')
    text(sub, 27, 106, 20, bg)
  }
  const labels = wide
    ? ['Observations', 'Results']
    : side < 0
      ? ['Question', 'Design', 'Method']
      : ['Patterns', 'Discussion', 'Next steps']
  for (const [i, label] of labels.entries()) {
    const y = wide ? 146 + i * 265 : 34 + i * 217
    rect(17, y, size - 34, wide ? 247 : 197, '#fffefa')
    text(label, 30, y + 31, 20, color)
    const plot = wide || i === 1
    let yy = y + 47
    if (plot) {
      const height = wide ? 110 : 68,
        width = size - 70
      rect(34, yy, width, height, '#e9ede9')
      for (let a = 1; a < 6; a++) rect(35, yy + (height * a) / 6, width - 2, 1, '#c7d1d0')
      if ((k + i) % 2) {
        for (let j = 0; j < 9; j++) {
          const v = height * (0.25 + 0.65 * rand())
          rect(
            43 + (j * (width - 12)) / 9,
            yy + height - v,
            (width - 12) / 12,
            v,
            j % 2 ? color : '#be8250',
          )
        }
      } else {
        g.strokeStyle = color
        g.lineWidth = 4
        g.beginPath()
        for (let j = 0; j < 200; j++) {
          const t = j / 199
          const v =
            k === 3
              ? 0.5 + 0.24 * Math.sin(t * 14) + 0.21 * Math.cos(t * 24)
              : 0.93 - 0.69 * Math.sin(t * 2.42) - 0.076 * Math.cos(t * (k + 2))
          g.lineTo(36 + t * (width - 4), yy + height * v)
        }
        g.stroke()
      }
      yy += height + 14
    }
    for (let j = 0; j < (wide ? 6 : plot ? 5 : 12); j++)
      rect(34, yy + 11 * j, (size - 70) * (0.76 + 0.24 * rand()), 3.4, '#809095')
  }
}
function exhibit(f, k) {
  table(f, 2.066, 0.856, 0.76, k % 2 ? 'oak #b99370' : 'oak #bb9566')
  const top = f.at(0, -0.243, 0, 0.762)
  const height = 1.072
  for (const side of [-1, 0, 1]) {
    const w = side ? 0.359 : 0.718
    const leaf = top.at(0.359 * side, 0, -0.649 * side).at((w * side) / 2, 0)
    leaf.box(0, height / 2, 0, w, height, 0.012, paper)
    leaf.panel(0, height / 2, 0.007, w, height, 'poster-' + k + '-' + side, (g, W, H) =>
      sheet(g, W, H, k, side),
    )
  }
  notes(top.at(0.13, 0.446, 0.108))
  const ticket = top.at(-0.839, 0.448, 0, 0.072)
  ticket.box(0, 0, 0, 0.196, 0.146, 0.014, ink, 0, -0.203)
  ticket.label(0, 0, 0.025, 0.157, 0.102, String(k + 1).padStart(2, '0'), null, paper)
}
export function scienceFair(f, w) {
  for (let i = 0; i < 3; i++) {
    const x = 4.36 * (i - 1)
    for (const s of [-1, 1]) {
      const k = 2 * i + (s > 0 ? 1 : 0)
      exhibit(f.at(x, s * 2.112, s > 0 ? Math.PI : 0), k)
    }
  }
  f.target(w / 2 - 2.154, 0.246, -1.74, 0.121)
}
