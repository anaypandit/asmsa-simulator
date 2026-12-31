// Shelving and a rolling stand in ASMSA's 2023 residence tour.
// The shelf contents and proportions are illustrations. No names,
// personal items, documents, or identifying marks are transcribed.
import { book, ink, paper } from './furniture.js'
import { half } from './model.js'
const steel = 'brushed #9c9b99'
const coated = 'metal #4e5359'
const pale = 'metal #cec8bc'
const pi = Math.PI

function seam(f, plane, r) {
  let prev
  for (let i = 0; i <= 18; i++) {
    const a = (i * pi) / 9,
      x = r * Math.cos(a),
      y = r * Math.sin(a)
    const p = plane === 0 ? [x, 0, y] : plane === 1 ? [0, x, y] : [x, y, 0]
    if (prev) f.rod(prev, p, 0.006, '#502f25')
    prev = p
  }
}

function equipment(g) {
  // Assorted balls are corralled between the uprights and a low
  // wire lip. The muted stitching is visible from inside the office.
  const q = g.at(0.158, 0.052, 0.41, 1.286)
  q.ball(0, 0, 0, 0.233, 0.233, 0.233, 'leather #b66a37')
  for (let i = 0; i < 3; i++) seam(q, i, 0.115)
  const balls = [
    [-0.148, 1.279, 0.048, 0.218, '#925760'],
    [0.018, 1.279, -0.113, 0.214, '#414157'],
    [0.133, 1.464, -0.047, 0.173, '#486390'],
    [-0.092, 1.463, -0.046, 0.175, '#c2758d'],
    [-0.012, 1.418, 0.117, 0.153, '#ac745c'],
  ]
  for (const [x, y, z, d, c] of balls) g.ball(x, y, z, d, d, d, 'leather ' + c)
  for (const s of [-1, 1]) {
    g.rod([-0.286, 1.29, s * 0.211], [0.287, 1.29, s * 0.211], 0.012, coated)
    for (let j = -1; j <= 1; j++)
      g.rod([0.166 * j, 1.168, s * 0.211], [0.166 * j, 1.292, s * 0.211], 0.008, steel)
  }
}

function games(g) {
  const colors = ['#925251', '#447178', '#d5bb82', '#6a7a98', '#d3c46f', '#9f5868', '#437481', '#bfa471']
  for (let row = 0; row < 4; row++) {
    let y = 0.139 + 0.339 * row
    for (let i = 0; i < 4; i++) {
      const k = (row * 3 + i) % 8
      const h = i === 1 ? 0.054 : 0.068
      const w = 0.356 + 0.022 * (k % 5)
      const q = g.at(0.037 * Math.cos(k), 0.017 * Math.sin(k), 0.076 * Math.sin(k * 3), y)
      q.box(0, h * 0.49, 0, w - 0.007, h - 0.001, 0.252, '#d2cdbd')
      q.box(0, h * 0.637, 0, w, h * 0.734, 0.26, colors[k])
      q.box(-w * 0.239, h * 0.661, 0.131, w * 0.286, 0.024, 0.003, paper)
      q.box(w * 0.34, h * 0.61, 0.131, 0.046, 0.037, 0.004, colors[(k + 2) % 8])
      q.box(-0.018, h * 0.541, -0.131, w * 0.442, 0.018, 0.003, paper)
      y += h
    }
  }
}

function returns(g) {
  const blue = '#405e6a'
  g.box(0, 0.011, 0, 0.509, 0.022, 0.356, blue)
  for (const s of [-1, 1]) {
    g.box(0.245 * s, 0.069, 0, 0.018, 0.124, 0.357, blue)
    g.box(0, 0.065, 0.171 * s, 0.491, 0.114, 0.017, blue)
    g.label(0, 0.068, 0.183 * s, 0.34, 0.062, 'LOST & FOUND', paper, '#324154', s < 0 ? pi : 0)
  }
  // A rolled knit scarf and a reusable flask are example objects.
  for (let i = 0; i < 3; i++) {
    const q = g.at(-0.078, 0.007, 0.087 * i, 0.053 + 0.059 * i)
    q.soft(0, 0, 0, 0.278, 0.065, 0.231, 'fabric #9f6956')
    for (const s of [-1, 1]) q.soft(s * 0.083, 0.003, 0, 0.016, 0.064, 0.234, 'fabric #e3c999')
  }
  for (let i = 0; i < 13; i++)
    g.rod([-0.183 + 0.017 * i, 0.165, 0.092], [-0.192 + 0.017 * i, 0.115, 0.146], 0.006, 'fabric #955646')
  const q = g.at(0.154, -0.011, 0, 0.023)
  q.cyl(0, 0.112, 0, 0.094, 0.224, 'metal #617878')
  q.cyl(0, 0.227, 0, 0.087, 0.019, steel)
  q.cyl(0, 0.248, 0, 0.077, 0.026, ink)
  q.rod([-0.019, 0.256, 0], [-0.019, 0.307, 0], 0.011, ink)
  q.rod([-0.019, 0.307, 0], [0.023, 0.297, 0], 0.012, ink)
  q.rod([0.023, 0.297, 0], [0.023, 0.256, 0], 0.011, ink)
}

export function borrowedItems(g) {
  // g faces the glass. Shelves open to both sides.
  for (const s of [-1, 1]) {
    for (const x of [-0.64, 0, 0.64]) {
      g.box(x, 0.849, s * 0.206, 0.024, 1.664, 0.025, steel)
      g.cyl(x, 0.035, s * 0.206, 0.052, 0.065, ink)
    }
  }
  for (let i = 0; i < 4; i++) {
    const y = 0.121 + 0.339 * i
    g.box(0, y, 0, 1.305, 0.034, 0.441, pale)
    for (const s of [-1, 1]) g.box(0, y - 0.024, 0.21 * s, 1.302, 0.013, 0.02, steel)
  }
  for (const i of [0, 1]) g.box(0.32, 1.477 + 0.209 * i, 0, 0.638, 0.028, 0.441, pale)
  for (let i = 0; i < 2; i++) {
    const q = g.at(-0.312, 0.006, 0, 0.138 + 0.339 * i)
    q.soft(0, 0.124, 0, 0.537, 0.246, 0.372, i ? '#ad8c84' : '#d0cbba')
    q.soft(0, 0.242, 0, 0.554, 0.026, 0.398, i ? '#895a5a' : '#e1ddca')
    for (const s of [-1, 1]) q.box(0, 0.168, 0.188 * s, 0.137, 0.026, 0.009, '#5d544d')
  }
  equipment(g.at(-0.313, 0))
  returns(g.at(-0.317, 0, 0, 0.816))
  games(g.at(0.316, 0))
  g.shade(0, 0, 1.354, 0.468, 0.408)
  g.block(0, 0, 1.316, 0.446, 1.705)
  g.light(0, 2.147, 0.113, 2.89, 2.089, '#fffcf1')
}

export function paperCart(g) {
  // The tour shows a pale box with a small slot over two stacks of
  // cartons. The stand sits against the short end of the counter.
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const q = g.at(0.337 * i, 0.151 * j, 0.094 * i * j)
      q.cylinder(0, 0.047, 0, 0.087, 0.036, 0.087, ink, 0, half)
      q.box(0, 0.111, 0, 0.022, 0.103, 0.029, steel)
      q.box(0, 0.393, 0, 0.039, 0.555, 0.038, coated)
    }
  g.box(0, 0.121, 0, 0.723, 0.035, 0.338, coated)
  g.box(0, 0.681, 0, 0.764, 0.048, 0.39, 'oak #c3b9a7')
  g.box(0, 0.648, 0, 0.737, 0.031, 0.351, ink)
  for (const i of [-1, 1]) {
    for (let j = 0; j < 2; j++) {
      const q = g.at(0.158 * i, 0.008 * j - 0.006, i * 0.028 * (j + 1), 0.139 + 0.231 * j)
      q.box(0, 0.113, 0, 0.297, 0.225, 0.282, '#c0b8ab')
      q.box(0, 0.207, 0, 0.303, 0.047, 0.292, paper)
      q.box(0, 0.153, 0.142, 0.108, 0.028, 0.006, ink)
      q.box(-0.014, 0.074, 0.142, 0.196, 0.048, 0.006, paper)
      q.box(-0.027, 0.073, 0.146, 0.141, 0.011, 0.002, '#838378')
      q.box(0.149 * i, 0.073, 0, 0.004, 0.086, 0.218, '#dddace')
    }
  }
  const q = g.at(0.041, -0.037, -0.026, 0.706)
  q.soft(0, 0.127, 0, 0.463, 0.252, 0.287, '#d6d2c8')
  q.soft(0, 0.259, 0, 0.475, 0.037, 0.3, paper)
  q.box(0, 0.28, 0, 0.223, 0.006, 0.028, ink)
  q.box(-0.077, 0.129, 0.145, 0.222, 0.109, 0.003, paper)
  q.box(-0.095, 0.151, 0.149, 0.118, 0.014, 0.004, coated)
  q.box(0.139, 0.214, 0.143, 0.037, 0.019, 0.009, steel)
  book(g.at(-0.214, 0.141, 0.027, 0.706), 0.217, '#817565', 0.012, 0.064)
  g.block(0, 0, 0.765, 0.39, 0.711)
  g.block(0.041, -0.037, 0.476, 0.311, 0.991, 0, 0.707)
  g.shade(0, 0, 0.796, 0.439, 0.49)
}

export function hallBench(g) {
  for (const x of [-0.441, 0.441]) {
    for (const s of [-1, 1]) {
      const q = g.at(x + 0.013 * s, 0)
      q.beam([0, 0.021, s * 0.237], [0, 0.331, -s * 0.187], 0.03, steel, 0.032)
      q.box(0, 0.015, s * 0.237, 0.053, 0.024, 0.046, coated)
    }
    g.box(x, 0.307, 0, 0.08, 0.038, 0.369, ink)
  }
  g.rod([-0.481, 0.194, 0], [0.481, 0.194, 0], 0.039, steel)
  const fabric = 'fabric #65656a'
  g.soft(0, 0.302, 0, 1.159, 0.155, 0.419, fabric)
  g.soft(0, 0.407, 0, 1.196, 0.148, 0.46, fabric)
  for (const s of [-1, 1]) g.rod([-0.548, 0.4, 0.23 * s], [0.548, 0.4, 0.23 * s], 0.005, 'fabric #858386')
  g.block(0, 0, 1.196, 0.502, 0.486)
  g.shade(0, 0, 1.193, 0.492, 0.413)
}
