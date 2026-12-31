import { half } from './model.js'
import { book, paper } from './furniture.js'
import { proof } from './digital-displays.js'

const graphite = 'resin #373838'
const ivory = 'glaze #faf6ea'
const warm = '#efe9d9'

export function photoSheet(f, id) {
  f.box(0, 0.001, 0, 0.216, 0.002, 0.279, paper)
  f.panel(0, 0.0025, 0, 0.214, 0.277, 'cic-art-proof-' + id, proof(id), 0, -half)
}

// The bright foreground in DSC1-0829 contains three different bottles.
// The outlines are estimates. The labels and print samples are invented.
function atomizer(f) {
  f.bottle(0, 0.092, 0, 0.082, 0.184, 0.082, 'glaze #e4dcbf')
  f.bead(0, 0.005, 0, 0.082, 0.01, 0.082, 'glaze #d7be69')
  f.cyl(0, 0.211, 0, 0.039, 0.063, ivory)
  f.cyl(0, 0.195, 0, 0.049, 0.013, warm)
  f.soft(-0.004, 0.261, 0, 0.056, 0.029, 0.033, ivory, 0, 0, 0.175)
  f.soft(-0.028, 0.258, 0, 0.024, 0.019, 0.025, warm, 0, 0, 0.175)
  f.cylinder(-0.044, 0.255, 0, 0.013, 0.012, 0.013, ivory, 0, 0, half + 0.175)
  f.rod([-0.017, 0.251, 0], [-0.022, 0.234, 0], 0.007, ivory)
  f.rod([-0.022, 0.234, 0], [-0.036, 0.217, 0], 0.007, ivory)
}

function pump(f, wide) {
  const w = wide ? 0.146 : 0.081,
    h = wide ? 0.252 : 0.247
  f.bottle(0, h / 2, 0, w, h, w, wide ? 'glaze #dedfd0' : ivory)
  if (!wide) {
    f.sleeve(0, 0.091, 0, w + 0.001, 0.128, w + 0.001, '#e4ddde')
    // Short unprinted rules follow the front of the wrap.
    for (let i = 0; i < 7; i++) {
      const y = 0.051 + i * 0.014
      f.cyl(0, y, 0, w + 0.002, i === 6 ? 0.011 : 0.002, i === 6 ? '#a6858c' : '#c6b6ba')
    }
  }
  f.cyl(0, h + 0.004, 0, wide ? 0.057 : 0.039, 0.031, warm)
  f.cyl(0, h + 0.037, 0, 0.014, 0.039, ivory)
  f.soft(0.006, h + 0.057, 0, 0.047, 0.015, 0.024, ivory)
  f.rod([0.022, h + 0.058, 0], [0.053, h + 0.054, 0], 0.009, ivory)
  f.rod([0.053, h + 0.054, 0], [0.057, h + 0.049, 0], 0.009, ivory)
}

// Two layers and a soft hem. Shape the corner that drapes just beyond
// the paper stack, keeping the low edge in contact with the book.
function cloth(f, color, w, d, lift, drop = 0) {
  const n = 6
  const point = (i, j) => {
    const u = i / n,
      v = j / n
    const x = (u - 0.5) * w + 0.002 * Math.cos(4 * v + u)
    const z = (v - 0.5) * d + 0.003 * Math.sin(5 * u + 2 * v)
    const y =
      0.022 -
      drop * v +
      0.004 * Math.cos(6.6 * u + 4 * v) +
      0.004 * Math.sin(5 * v - 9 * u) +
      lift * u ** 3 * (1 - v) ** 2 +
      0.008 * Math.sin(Math.PI * u)
    return [x, y, z]
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const a = point(i, j),
        b = point(i, j + 1),
        c = point(i + 1, j + 1),
        e = point(i + 1, j)
      f.poly([a, b, c, e], color)
      function hem(p, q) {
        const foot = ([x, , z]) => [x * 0.958, 0.003 - drop * (z / d + 0.5), z * 0.952]
        f.poly([q, p, foot(p), foot(q)], color)
        f.rod(p, q, 0.005, color)
        if (j === n - 1) f.rod(foot(p), foot(q), 0.006, color)
      }
      if (i === 0) hem(a, b)
      if (i === n - 1) hem(c, e)
      if (j === 0) hem(e, a)
      if (j === n - 1) hem(b, c)
    }
}
function tray(f) {
  f.soft(0, 0.009, 0, 0.226, 0.018, 0.261, '#c4c0ab')
  book(f.at(-0.004, 0, 0.015, 0.022), 0.199, '#528043', 0.024, 0.226)
  f.box(-0.006, 0.053, 0, 0.186, 0.007, 0.212, paper, -0.061)
  cloth(f.at(-0.004, -0.105, -0.11, 0.057), 'fabric #7cab36', 0.179, 0.112, 0.009)
  cloth(f.at(-0.053, -0.027, -0.12, 0.081), 'fabric #efca3a', 0.113, 0.157, 0.029, 0.024)
  // Covered board, page edges and spine of a binder on its side.
  const a = f.at(0.051, 0.039, -0.031)
  a.box(0, 0.113, 0, 0.026, 0.111, 0.192, '#ece0bf')
  for (const side of [-1, 1]) a.box(0.015 * side, 0.113, 0, 0.004, 0.112, 0.197, '#503e35')
  a.box(0, 0.113, -0.096, 0.031, 0.112, 0.003, '#534239')
  f.soft(0.091, 0.074, 0.024, 0.034, 0.034, 0.174, '#c9bfc7')
}
function caseLabel(g, w, h) {
  g.scale(w / 300, h / 183)
  g.fillStyle = '#f7f6f2'
  g.fillRect(0, 0, 300, 183)
  g.fillStyle = '#a44b5e'
  g.fillRect(9, 9, 282, 15)
  g.fillRect(190, 16, 101, 23)
  g.fillStyle = '#574c52'
  g.font = '16px Arial, sans-serif'
  g.fillText('Screen care', 13, 56)
  for (let i = 0; i < 5; i++) g.fillRect(13, 77 + 13 * i, 194 + 24 * Math.sin(i), 2)
  for (let i = 0; i < 11; i++) g.fillRect(239 + 4 * i, 121, 1 + (i % 3), 48)
}
caseLabel.pixels = 248
function supplyBox(f) {
  f.soft(0, 0.045, 0, 0.19, 0.09, 0.17, warm)
  f.soft(0, 0.094, 0, 0.195, 0.019, 0.174, ivory)
  f.soft(0, 0.079, 0.085, 0.057, 0.03, 0.009, warm)
  f.panel(0, 0.104, 0, 0.167, 0.137, 'cic-care-label', caseLabel, -half, -half)
}

function carton(f) {
  const kraft = '#cf8e57'
  f.box(0, 0.029, 0, 0.319, 0.058, 0.198, kraft)
  f.box(0, 0.066, 0, 0.325, 0.021, 0.204, '#c49663')
  f.box(0.143, 0.066, 0.103, 0.029, 0.012, 0.001, paper)
  f.box(0, 0.066, 0.104, 0.069, 0.006, 0.002, '#604735')
  // The tuck flap projects a little past the open end of the box.
  f.box(0.171, 0.061, 0.068, 0.046, 0.002, 0.069, '#d5ad75', 0.251, 0, -0.639)
}

function pad(f) {
  f.soft(0, 0.007, 0, 0.271, 0.014, 0.173, 'resin #222529')
  f.soft(0.008, 0.015, 0, 0.226, 0.003, 0.151, graphite)
  for (let i = -1; i <= 1; i++) f.soft(-0.118, 0.015, 0.026 * i, 0.016, 0.003, 0.021, 'rubber #555659')
  const pen = f.at(0.023, 0.016, 0.321)
  pen.rod([-0.074, 0.022, 0], [0.073, 0.022, 0], 0.011, 'resin #1f2226')
  pen.rod([-0.084, 0.022, 0], [-0.074, 0.022, 0], 0.005, '#86898b')
  pen.soft(-0.026, 0.027, 0, 0.02, 0.003, 0.004, '#757676')
}

function headset(f) {
  const cups = 'leather #242426'
  for (const s of [-1, 1]) {
    f.cylinder(s * 0.092, 0.046, 0, 0.089, 0.029, 0.101, graphite, 0, 0, half)
    f.cylinder(s * 0.065, 0.046, 0, 0.092, 0.027, 0.104, cups, 0, 0, half)
    f.cylinder(s * 0.051, 0.046, 0, 0.059, 0.004, 0.069, 'mesh #3a393a', 0, 0, half)
    f.rod([s * 0.101, 0.046, -0.014], [s * 0.101, 0.044, -0.107], 0.011, graphite)
  }
  let prev
  for (let i = 0; i <= 10; i++) {
    const t = (i * Math.PI) / 10
    const p = [0.101 * Math.cos(t), 0.044 + 0.011 * Math.sin(t), -0.106 - 0.082 * Math.sin(t)]
    if (prev) f.beam(prev, p, 0.021, cups, 0.015, 'soft')
    prev = p
  }
  let last = [0.097, 0.021, 0.033]
  for (let i = 0; i < 19; i++) {
    const a = -0.926 + i * 0.521
    const p = [0.132 + 0.051 * Math.sin(a), 0.003 + 0.001 * 0.4 * i, 0.021 + 0.057 * Math.cos(a)]
    f.rod(last, p, 0.003, graphite)
    last = p
  }
  f.rod(last, [0.124, 0.005, -0.083], 0.006, 'metal #a19b85')
}

function stack(f) {
  for (const [i, c] of ['#40353c', '#676247', '#342439', '#45434d'].entries()) {
    const q = f.at(0.003 * i, -0.003 * i, -half - 0.042 + 0.017 * i, 0.002 + i * 0.021)
    book(q, 0.208, c, 0.017, 0.254)
  }
}

// Local +x points right in the class photograph. The first mint pair
// is the datum for the book pile, cleaning supplies and spare styluses.
export function supplies(f) {
  atomizer(f.at(-0.218, 0.443, 0.281))
  pump(f.at(0.024, 0.175, -0.149), true)
  pump(f.at(0.127, 0.331, -0.578), false)
  tray(f.at(-0.059, 0.493, 0.013))
  supplyBox(f.at(0.278, 0.435, -0.176))
  book(f.at(-0.342, 0.624, -0.034, 0.002), 0.288, '#dc7437', 0.024, 0.112)
  book(f.at(-0.237, 0.647, 0.02, 0.03), 0.115, '#efb637', 0.013, 0.047)
  stack(f.at(0.063, -0.91))
  const papers = f.at(0.475, -0.677, -half - 0.048)
  photoSheet(papers, 0)
  photoSheet(papers.at(0.011, -0.047, 0.21, 0.003), 2)
  papers.box(0.036, 0.007, -0.034, 0.184, 0.002, 0.238, paper, 0.052)
  papers.rod([-0.152, 0.004, -0.101], [-0.149, 0.004, 0.058], 0.007, '#3f8b8c')
  carton(f.at(-0.345, -2.116, -0.032))
  photoSheet(f.at(0.19, -2.216, 0.046), 1)
  photoSheet(f.at(0.214, -2.283, -0.031, 0.003), 2)
  book(f.at(-0.57, -3.074, -1.42, 0.002), 0.196, '#473f49', 0.024, 0.258)
  photoSheet(f.at(-0.572, -3.082, -1.42, 0.028), 0)
  pad(f.at(0.408, -3.221, -half + 0.142))
  pad(f.at(-0.411, -3.386, half - 0.096))
  headset(f.at(-0.478, -4.363, 0.26))
}
