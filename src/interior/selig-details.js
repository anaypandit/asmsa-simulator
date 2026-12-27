import { half, seed } from './model.js'
import { ink, paper } from './furniture.js'
import { cotton } from './suite-prints.js'

// Anonymous, interchangeable props. The prints are original illustrations.
export function postcard(g, w, h) {
  const random = seed('paint')
  g.scale(w, h)
  g.translate(0.5, 0.5)
  g.rotate(0.152)
  g.fillStyle = '#f3eada'
  g.fillRect(-0.401, -0.457, 0.802, 0.914)
  for (let k = 0; k < 10; k++) {
    g.fillStyle = [
      '#6385b5',
      '#7692cc',
      '#9abbdd',
      '#aecceb',
      '#fde8e2',
      '#ec9fb0',
      '#f4bad4',
      '#f9d7da',
      '#6a8ec2',
      '#8eb2da',
    ][k]
    g.beginPath()
    for (let j = 0; j <= 41; j++) {
      const x = (j / 41 - 0.5) * 0.786
      g.lineTo(
        x,
        Math.max(
          -0.431,
          -0.72 + k * 0.098 - 0.954 * x + 0.086 * Math.sin(6 * x + k * 0.28) - 0.018 * random(),
        ),
      )
    }
    g.lineTo(0.393, 0.432)
    g.lineTo(-0.393, 0.432)
    g.fill()
  }
}

export function shirt(g, w, h) {
  cotton(g, w, h, '#484a63')
  g.scale(w, h)
  g.translate(0.51, 0.614)
  for (let i = 0; i < 11; i++) {
    g.fillStyle = i % 3 ? '#6d90a6' : '#8dabbc'
    g.fillRect(-0.263, -0.142 + 0.022 * i, 0.524, 0.011)
  }
  g.rotate(0.189)
  for (const [x, y, r, tone] of [
    [0, 0, 0.195, '#242534'],
    [0, 0, 0.171, '#d5d1b9'],
    [0, 0, 0.155, '#365068'],
    [-0.092, -0.066, 0.037, '#bc683e'],
  ]) {
    g.fillStyle = tone
    g.beginPath()
    g.ellipse(x, y, r, 0.73 * r, 0, 0, 2 * Math.PI)
    g.fill()
  }
  for (const s of [-1, 1]) {
    g.beginPath()
    g.moveTo(-0.134, 0.042)
    g.lineTo(0.025 * s, -0.067)
    g.lineTo(0.095 * s, 0.051)
    g.closePath()
    g.fillStyle = s > 0 ? '#f2d0af' : '#cf9e75'
    g.fill()
  }
}

export function cap(f) {
  f.pillow(0, 0.051, 0, 0.243, 0.149, 0.234, 'fabric #f8f4ec')
  f.cyl(0, 0.021, 0, 0.232, 0.044, 'fabric #ece9df', 0.225)
  f.ball(0, 0.118, 0, 0.017, 0.012, 0.017, paper)
  f.ball(0, 0.013, 0.131, 0.238, 0.019, 0.148, 'fabric #ede9e1', 0.011, 0.027)
  for (const s of [-1, 1]) {
    f.ball(s * 0.053, 0.075, 0.08, 0.012, 0.012, 0.012, 'fabric #afa99f')
    f.rod([s * 0.073, 0.023, 0.088], [s * 0.046, 0.098, 0.058], 0.002, '#dad7d1')
  }
}

function basket(f) {
  const straw = 'oak #85664b'
  f.cyl(0, 0.026, 0, 0.323, 0.04, ink)
  for (let i = 0; i < 18; i++) {
    const a = (Math.PI * i) / 9,
      s = Math.sin(a),
      c = Math.cos(a)
    f.rod([0.15 * s, 0.01, 0.15 * c], [0.199 * s, 0.381, 0.199 * c], 0.013, straw)
  }
  for (let i = 0; i < 16; i++) {
    const d = 0.32 + 0.0059 * i
    f.cyl(0, 0.026 + i * 0.023, 0, d, 0.016, i % 3 ? straw : 'oak #ae9272')
  }
  f.pillow(0, 0.335, 0.027, 0.334, 0.213, 0.364, 'fabric #878b8c')
  f.pillow(0.03, 0.403, 0.123, 0.296, 0.229, 0.267, 'fabric #283447', -0.095, 0.309)
  f.pillow(0.022, 0.316, 0.207, 0.183, 0.314, 0.076, 'fabric #273247', 0.124, 0.226)
  f.shade(0, 0.031, 0.463, 0.458, 0.688)
  f.block(0, 0.013, 0.419, 0.42, 0.47)
}

export function effects(f) {
  basket(f.at(-0.936, -1.244, 0.133))
  // Low flip-flops on the carpet, clear of the landing by the door.
  for (const s of [-1, 1]) {
    const shoe = f.at(-0.073 + s * 0.076, -0.317 + s * 0.016, 0.072 * s)
    shoe.ball(0, 0.029, 0, 0.124, 0.018, 0.278, 'fabric #b590b4')
    shoe.ball(0, 0.033, 0, 0.102, 0.018, 0.259, 'fabric #e7c7db')
    for (const i of [-1, 1]) {
      shoe.rod([i * 0.043, 0.035, 0.022], [i * 0.036, 0.058, -0.05], 0.012, '#c395b5')
      shoe.rod([i * 0.036, 0.058, -0.05], [0, 0.058, -0.087], 0.012, '#c395b5')
    }
    shoe.cyl(0, 0.049, -0.087, 0.009, 0.019, '#a17592')
    shoe.shade(0, 0, 0.129, 0.285, 0.54)
  }
  const pad = f.at(1.225, 0.826, -half)
  pad.soft(0, 0.013, 0, 0.799, 0.021, 0.622, 'fabric #eeeae5')
  const wire = f.at(-0.879, -1.781)
  wire.rod([-0.966, 0.317, 0], [0.382, 0.317, 0], 0.013, '#a09d96')
  wire.box(0.283, 0.303, 0, 0.086, 0.148, 0.024, '#e5e0dc')
}
