import { half, seed } from './model.js'
import { ink } from './furniture.js'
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

// An open textbook with a loose, curled leaf and a paper bookmark.
// Draw columns of type as groups of ink strokes without transcribing text.
function chapter(g, w, h) {
  const random = seed('single-room textbook')
  g.scale(w, h)
  g.fillStyle = '#f6f4ec'
  g.fillRect(0, 0, 1, 1)
  g.fillStyle = '#8a8780'
  for (let i = 0; i < 42; i++) {
    let x = 0.118
    if (i % 9 === 0) x += 0.06
    const end = i % 9 === 8 ? 0.691 : 0.892
    while (x < end - 0.1) {
      const len = Math.min(end - x, 0.056 + 0.142 * random())
      g.fillRect(x, 0.117 + i * 0.0183, len, 0.006)
      x += len + 0.024
    }
  }
  g.fillRect(0.119, 0.071, 0.436, 0.012)
  g.fillRect(0.471, 0.93, 0.063, 0.008)
}
export function textbook(f) {
  f.box(0, 0, 0, 0.357, 0.009, 0.249, '#75909a')
  for (const s of [-1, 1]) {
    f.box(0.086 * s, 0.012, 0, 0.165, 0.021, 0.242, '#efece1')
    f.panel(0.086 * s, 0.023, 0, 0.165, 0.241, 'selig-book', chapter, 0, -half)
  }
  f.panel(-0.001, 0.024, 0, 0.17, 0.241, 'selig-book-leaf', chapter, 0, -half, false, 'leaf')
  f.box(0.095, 0.024, 0.061, 0.105, 0.002, 0.137, '#f2e3b4', -0.161)
  for (let i = 0; i < 4; i++)
    f.box(0.094 - i * 0.003, 0.0255, 0.036 + 0.012 * i, 0.069, 0.001, 0.003, '#95918a', -0.161)
}

function satchel(f) {
  const red = 'fabric #892428'
  f.soft(0, 0.167, 0, 0.252, 0.31, 0.109, red, 0, 0.123)
  f.soft(0, 0.244, 0.051, 0.251, 0.157, 0.02, 'fabric #9d2e2d', 0, 0.123)
  f.box(0, 0.189, 0.057, 0.023, 0.029, 0.011, 'metal #927144', 0, 0.123)
  for (const s of [-1, 1]) f.rod([s * 0.119, 0.289, 0.016], [0.17, 0.707, 0.011], 0.011, '#482b25')
  f.soft(0.161, 0.717, 0.038, 0.038, 0.052, 0.012, '#381f1c')
  f.block(0, 0, 0.244, 0.126, 0.315)
  f.shade(0, 0, 0.287, 0.14, 0.58)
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
  basket(f.at(-0.458, -1.561, -0.045))
  satchel(f.at(-0.364, -0.733, -0.076))
  // Low flip-flops on the carpet, clear of the landing by the door.
  for (const s of [-1, 1]) {
    const shoe = f.at(0.185 + s * 0.071, -0.523 + s * 0.013, 0.04 + 0.041 * s)
    shoe.ball(0, 0.029, 0, 0.12, 0.018, 0.264, 'fabric #b590b4')
    shoe.ball(0, 0.033, 0, 0.102, 0.018, 0.247, 'fabric #e7c7db')
    for (const i of [-1, 1]) {
      shoe.rod([i * 0.043, 0.035, 0.022], [i * 0.036, 0.058, -0.05], 0.012, '#c395b5')
      shoe.rod([i * 0.036, 0.058, -0.05], [0, 0.058, -0.087], 0.012, '#c395b5')
    }
    shoe.cyl(0, 0.049, -0.087, 0.009, 0.019, '#a17592')
    shoe.shade(0, 0, 0.129, 0.285, 0.54)
  }
  const pad = f.at(1.318, 0.626, -half)
  pad.soft(0, 0.013, 0, 0.799, 0.021, 0.622, 'fabric #eeeae5')
}
