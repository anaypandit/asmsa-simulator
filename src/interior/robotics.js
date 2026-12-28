import { mounted } from './mounts.js'
import { half, seed } from './model.js'
import { ink, paper, steel } from './furniture.js'
import { tub } from './workshop-fixtures.js'

// Freestanding mixed parts and small wheeled classroom projects, loosely
// based on the kits shown by ASMSA. The builds and screens are original.
const cyan = '#297d86',
  amber = '#dba726',
  casework = 'metal #48545b'
function rover(q) {
  const tire = 'rubber #242727'
  q.box(0, 0.038, 0, 0.173, 0.041, 0.174, 'metal #59606a')
  q.box(0, 0.075, 0, 0.132, 0.041, 0.141, paper)
  q.box(0, 0.1, -0.012, 0.065, 0.01, 0.053, cyan)
  for (const side of [-1, 1]) {
    const s = q.at(0.091 * side, 0)
    for (const v of [-0.069, 0.065]) {
      s.cylinder(0, 0.034, v, 0.068, 0.025, 0.068, tire, 0, 0, half)
      s.cylinder(0.013 * side, 0.034, v, 0.042, 0.01, 0.042, steel, 0, 0, half)
      s.cylinder(0.018 * side, 0.034, v, 0.019, 0.009, 0.019, amber, 0, 0, half)
    }
    s.box(-0.019 * side, 0.069, 0.051, 0.014, 0.064, 0.094, cyan)
    s.box(-0.046 * side, 0.141, 0.058, 0.009, 0.121, 0.016, steel, 0, 0.11)
    s.box(-0.066 * side, 0.186, 0.068, 0.026, 0.024, 0.018, casework)
    s.rod([-0.066 * side, 0.186, 0.069], [-0.066 * side, 0.186, 0.084], 0.017, steel)
    s.rod([-0.066 * side, 0.186, 0.084], [-0.066 * side, 0.186, 0.087], 0.011, tire)
    s.rod([-0.043 * side, 0.18, 0.057], [-0.052 * side, 0.181, -0.047], 0.005, side === 1 ? amber : ink)
    s.rod([-0.052 * side, 0.181, -0.047], [-0.054 * side, 0.087, -0.052], 0.005, side === 1 ? amber : ink)
  }
  q.box(0, 0.184, 0.059, 0.101, 0.034, 0.024, paper)
  q.box(0, 0.067, 0.103, 0.074, 0.019, 0.028, '#c24c32')
}
function parts(q) {
  const rand = seed(9)
  q.box(0, 0.009, 0, 0.389, 0.018, 0.266, '#aa3a26')
  for (const s of [-1, 1]) q.box(0, 0.025, 0.132 * s, 0.395, 0.051, 0.009, '#da5236')
  for (let i = 0; i <= 4; i++) q.box(-0.192 + i * 0.096, 0.026, 0, 0.009, 0.05, 0.257, '#ca492f')
  q.box(0, 0.023, 0, 0.39, 0.043, 0.009, '#ce482d')
  for (let j = 0; j < 8; j++) {
    const p = q.at(-0.144 + (j % 4) * 0.096, j < 4 ? -0.065 : 0.065)
    for (let k = 0; k < 4; k++)
      p.box(
        rand() * 0.045 - 0.023,
        0.029 + 0.006 * k,
        rand() * 0.036 - 0.018,
        0.018,
        0.016,
        0.064,
        [amber, paper, steel, cyan, ink][j % 5],
        rand() * 1.16 - 0.58,
      )
  }
}
function blocks(c, W, H) {
  c.fillStyle = '#eff4fc'
  c.fillRect(0, 0, W, H)
  c.fillStyle = '#315c93'
  c.fillRect(0, 0, W, H * 0.126)
  c.fillStyle = '#d7e1f2'
  c.fillRect(0, H * 0.129, W * 0.27, H)
  const tones = ['#d49115', '#435bc2', '#4c70b8', '#269e6b', '#b54ea4']
  for (let i = 0; i < 8; i++) {
    const y = H * (0.18 + i * 0.093)
    c.fillStyle = tones[i % 5]
    c.fillRect(W * 0.036, y, 0.17 * W, 0.069 * H)
    c.fillStyle = tones[Math.floor(i / 2)]
    const x = (0.344 + (i % 3) * 0.071) * W
    c.fillRect(x, y, 0.33 * W, 0.101 * H)
    c.fillStyle = 'white'
    c.fillRect(x + 0.035 * W, y + H * 0.038, 0.11 * W, H * 0.012)
    c.fillRect(x + 0.224 * W, y + H * 0.024, 0.082 * W, H * 0.04)
  }
}
export function laptop(q) {
  q.soft(0, 0.01, 0, 0.351, 0.02, 0.222, casework)
  for (let i = 0; i < 6; i++) q.box(0, 0.021, -0.076 + 0.019 * i, 0.302, 0.003, 0.016, ink)
  q.box(0, 0.021, 0.067, 0.119, 0.002, 0.061, '#727c86')
  q.box(0, 0.123, -0.132, 0.349, 0.216, 0.013, ink, 0, -0.245)
  q.panel(0, 0.124, -0.124, 0.332, 0.196, 'robot-code', blocks, 0, -0.245, true)
}
export function robotics(q) {
  laptop(q.at(-0.408, 0.036, -0.065))
  parts(q.at(0.369, 0.053, -0.117))
  rover(q.at(-0.036, 0.107, 0.492))
  tub(q.at(0.218, -0.173, -0.054), 0.43, 0.228, 0.217, amber)
}
export function partsBoard(f, w) {
  f = mounted(f, 0.0235)
  f.box(0, 1.625, 0, w, 1.207, 0.047, casework)
  f.panel(0, 1.625, 0.026, w - 0.036, 1.159, 'makers-pegboard', (c, W, H) => {
    c.fillStyle = '#b7bcba'
    c.fillRect(0, 0, W, H)
    c.fillStyle = '#50565a'
    for (let y = 0.019; y < 1; y += 0.038)
      for (let x = 0.014; x < 1; x += 0.026) {
        c.beginPath()
        c.arc(W * x, H * y, W * 0.0043, 0, Math.PI * 2)
        c.fill()
      }
  })
  const g = f.at(0, 0.061)
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * w * 0.144
    g.box(x, 1.875, 0, 0.054, 0.058, 0.089, steel)
    if (i < 3) {
      g.box(x, 1.76, 0.046, 0.046, 0.194, 0.054, [cyan, ink, amber][i])
      g.cyl(x, 1.59, 0.046, 0.016, 0.171, steel)
    } else {
      g.box(x, 1.685, 0.037, 0.037, 0.443, 0.037, i === 3 ? amber : steel)
      g.box(x, 1.49, 0.046, 0.094, 0.08, 0.037, i === 3 ? ink : steel)
    }
  }
  g.box(0, 1.161, 0.063, w, 0.049, 0.262, casework)
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * w * 0.181
    const color = [cyan, amber, amber, cyan, cyan][i]
    g.box(x, 1.26, 0.078, w * 0.164, 0.14, 0.212, color)
    g.box(x, 1.333, 0.074, w * 0.14, 0.012, 0.185, '#434c4e')
    g.box(x, 1.263, 0.19, w * 0.08, 0.037, 0.01, paper)
  }
  g.block(0, 0.01, w, 0.258, 2.247, 0, 1.132)
}
