import { half } from './model.js'
import { ink, paper, steel } from './furniture.js'

// The dining photos show small, square metal napkin dispensers, menu
// inserts and clear tumblers. The cards and food are our own illustrations.
function insert(g, w, h) {
  g.fillStyle = '#ede9db'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#26565b'
  g.fillRect(0, 0, w, h * 0.36)
  g.fillStyle = '#f8efe2'
  g.textAlign = 'center'
  g.font = 'bold ' + Math.floor(0.174 * h) + 'px Arial'
  g.fillText('DOLPHIN BAY', w * 0.5, h * 0.242, 0.91 * w)
  g.fillStyle = '#eeee99'
  g.fillRect(w * 0.122, h * 0.294, w * 0.756, h * 0.016)
  for (const [x, c] of [
    [0.22, '#58784e'],
    [0.499, '#cb724a'],
    [0.78, '#bc943a'],
  ]) {
    g.fillStyle = c
    g.beginPath()
    g.arc(x * w, h * 0.564, 0.105 * w, 0, 2 * Math.PI)
    g.fill()
    g.fillStyle = '#2e4649'
    g.fillRect((x - 0.106) * w, h * 0.749, 0.212 * w, 0.054 * h)
    g.fillRect((x - 0.08) * w, h * 0.849, 0.16 * w, 0.033 * h)
  }
}

export function dispenser(f) {
  f.soft(0, 0.07, 0, 0.184, 0.14, 0.122, 'metal #959a95')
  f.box(0, 0.012, 0, 0.187, 0.018, 0.124, 'metal #616560')
  f.box(0, 0.137, 0, 0.131, 0.012, 0.052, ink)
  for (const s of [-1, 1]) {
    const q = f.at(0, s * 0.061, s === 1 ? 0 : Math.PI)
    q.panel(0, 0.075, 0.001, 0.159, 0.102, 'cafe-insert', insert)
  }
  f.soft(0, 0.148, 0.003, 0.106, 0.032, 0.032, paper, 0.015, 0, 0.103)
  f.soft(0.012, 0.164, 0.011, 0.058, 0.022, 0.018, paper, -0.39, 0, -0.181)
  for (const s of [-1, 1]) {
    const x = s * 0.031
    f.cyl(x, 0.039, 0.112, 0.05, 0.078, 'glass #e8e5da')
    f.cyl(x, 0.083, 0.112, 0.053, 0.019, steel)
    f.cyl(x, 0.034, 0.112, 0.042, 0.065, s === 1 ? ink : paper)
  }
}

export function placeSetting(q, n) {
  const teal = n % 3 === 0
  const tray = teal ? '#447982' : '#7a6354'
  q.soft(0, 0.009, 0, 0.426, 0.018, 0.302, tray)
  for (const s of [-1, 1]) {
    q.soft(0, 0.017, s * 0.147, 0.422, 0.015, 0.009, tray)
    q.soft(s * 0.207, 0.017, 0, 0.01, 0.015, 0.29, tray)
  }
  const plate = q.at(0.023, 0.002, 0, 0.019)
  plate.cyl(0, 0.008, 0, 0.226, 0.015, '#e8e4d7')
  plate.cyl(0, 0.015, 0, 0.255, 0.01, paper)
  plate.cyl(0, 0.021, 0, 0.197, 0.002, '#d9d7cc')
  const roll = plate.at(0.016, 0.026, (n - 0.5) * 0.124)
  roll.soft(0, 0.044, 0, 0.13, 0.043, 0.081, '#bb8042')
  roll.soft(0, 0.067, 0, 0.134, 0.012, 0.085, '#568038', 0.12)
  roll.soft(0, 0.076, 0, 0.124, 0.013, 0.077, '#ce532b')
  roll.soft(0, 0.096, 0, 0.136, 0.037, 0.082, '#e7b16b')
  for (const i of [-1, 0, 1]) roll.soft(i * 0.034, 0.115, 0, 0.006, 0.003, 0.043, '#9d642a', -0.315)
  for (let j = 0; j < 7; j++) {
    const bean = plate.at(0, 0, (j - 3) * 0.302)
    bean.ball(0, 0.038, -0.077, 0.038, 0.025, 0.024, j % 2 === 0 ? '#8fa548' : '#df8a41')
  }
  q.box(0.174, 0.021, 0.007, 0.043, 0.005, 0.184, paper)
  q.rod([0.172, 0.029, -0.074], [0.172, 0.029, 0.054], 0.008, steel)
  for (const i of [-1, 0, 1]) q.box(0.172 + i * 0.006, 0.031, 0.065, 0.003, 0.004, 0.033, steel)
  const tumbler = q.at(-0.156, 0.079)
  tumbler.cyl(0, 0.081, 0, 0.083, 0.124, 'glass #e0f4f0')
  tumbler.cyl(0, 0.033, 0, 0.075, 0.023, '#d4d3ca')
  tumbler.cyl(0, 0.07, 0, 0.071, 0.077, teal ? '#b85350' : '#b9762e')
  tumbler.cylinder(0.01, 0.112, 0, 0.027, 0.018, 0.021, '#ecd6b3', 0, 0.437, half / 4)
}
