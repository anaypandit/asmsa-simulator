// A100 shows two nested circular arcs swept back toward the elevator
// bank. This piece only belongs to the earlier photo arrangement.
import { seed } from './model.js'
import { book, screen } from './furniture.js'

const walnut = 'walnut #70452f',
  edge = 'walnut #472d20',
  maple = 'oak #b48760'
const arc = 1.44
const point = (angle, r, y) => [Math.sin(angle) * r, y, Math.cos(angle) * r]
function segment(f, inside, outside, lower, upper, mat) {
  // Fit the contact surfaces to the arc instead of a rectangular
  // desk extending across one of the walking aisles.
  const stations = 40
  let last
  for (let i = 0; i <= stations; i++) {
    const angle = arc * ((2 * i) / stations - 1)
    const p = [
      point(angle, outside, upper),
      point(angle, inside, upper),
      point(angle, inside, lower),
      point(angle, outside, lower),
    ]
    if (last)
      for (let j = 0; j < 4; j++) {
        const k = (j + 1) % 4
        f.poly([last[j], p[j], p[k], last[k]], mat)
      }
    if (i === 0) f.poly(p.slice().reverse(), mat)
    if (i === stations) f.poly(p, mat)
    last = p
  }
}
function papers(q, rnd, n) {
  for (let i = 0; i < n; i++) {
    const v = rnd()
    q.box(
      (v - 0.5) * 0.011,
      0.003 + 0.006 * i,
      0,
      0.221,
      0.006,
      0.291,
      i % 5 ? '#e6e1da' : '#c6b7aa',
      v * 0.12,
    )
  }
  for (let i = 0; i < 12; i++)
    q.box(
      -0.01,
      0.006 * n + 0.0006,
      -0.081 + i * 0.012,
      i === 0 ? 0.081 : i % 4 ? 0.152 : 0.091,
      0.001,
      0.003,
      '#746d68',
    )
}

function stems(q, rnd) {
  q.cyl(0, 0.102, 0, 0.124, 0.202, 'glass #798a70')
  q.cyl(0, 0.056, 0, 0.111, 0.105, 'glass #476a55')
  q.cyl(0, 0.211, 0, 0.129, 0.019, 'glaze #6f8a67')
  for (let i = 0; i < 21; i++) {
    const a = i * 2.4,
      r = 0.056 + rnd() * 0.103,
      h = 0.215 + rnd() * 0.165
    const t = q.at(0, 0, a)
    t.rod([0, 0.08, 0], [0, h, r], 0.007, '#42562f')
    t.ball(0, h * 0.7, r * 0.86, 0.038, 0.152, 0.012, i % 2 ? '#366040' : '#516628', 0, 0.786)
    if (i % 3 === 0)
      for (let j = 0; j < 5; j++)
        t.at(0, r, (2 * Math.PI * j) / 5, h).ball(
          0,
          0.016,
          0.014,
          0.033,
          0.077,
          0.021,
          i === 0 ? '#ded8b1' : j % 2 ? '#812028' : '#612029',
          0,
          0.29,
        )
  }
}
function display(g, w, h) {
  const color = g.createLinearGradient(0, 0, 0, h)
  color.addColorStop(0, '#829d9c')
  color.addColorStop(1, '#adc6ca')
  g.fillStyle = color
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#44605e'
  g.fillRect(0, 0, w, h * 0.11)
  g.fillStyle = '#597173'
  g.fillRect(0, 0, w * 0.09, h)
  g.fillStyle = '#c5d5cb'
  g.font = '600 ' + h * 0.047 + 'px sans-serif'
  g.fillText('Academic calendar', w * 0.158, h * 0.079)
  for (let j = 0; j < 7; j++) {
    for (let i = 0; i < 6; i++) {
      g.fillStyle = (i + 2 * j) % 7 ? '#c8d6cc' : '#9ba898'
      g.fillRect(w * (0.115 + j * 0.122), h * (0.157 + i * 0.136), w * 0.114, h * 0.128)
      g.fillStyle = '#7a938d'
      g.fillRect(w * (0.129 + j * 0.122), h * (0.176 + i * 0.136), w * 0.048, h * 0.012)
    }
  }
}
function files(q, rnd) {
  const ink = 'metal #3a3832'
  for (const x of [-0.119, 0.119]) {
    q.box(x, 0.127, 0, 0.009, 0.255, 0.322, ink)
    q.box(x * 0.97, 0.126, 0.052, 0.013, 0.016, 0.188, '#bfb7a3')
  }
  for (let j = 0; j < 3; j++) {
    const t = q.at(0, 0.016 * j, 0, j * 0.095)
    t.box(0, 0.009, 0, 0.237, 0.018, 0.35, ink)
    papers(t.at(0, 0, 0, 0.018), rnd, 5 + j * 2)
  }
}

function monitor(q, on) {
  const ink = '#202127'
  q.soft(0, 0.014, -0.004, 0.234, 0.027, 0.189, ink)
  q.box(0, 0.148, -0.061, 0.061, 0.27, 0.044, ink)
  screen(q.at(0, 0, 0, 0.27), 0.444, { key: 'reception-calendar', paint: display }, on)
  q.box(0, 0.269, -0.036, 0.341, 0.19, 0.037, ink)
  for (let i = -8; i <= 8; i++) q.box(i * 0.018, 0.336, -0.056, 0.011, 0.024, 0.004, '#101013')
  if (!on) return
  const keys = q.at(-0.031, 0.247, 0.087)
  keys.soft(0, 0.014, 0, 0.394, 0.028, 0.133, '#28262a')
  for (let i = 0; i < 5; i++) keys.box(0, 0.029, 0.021 * (i - 2), 0.37, 0.003, 0.016, '#454548')
  q.ball(-0.315, 0.022, 0.199, 0.065, 0.045, 0.118, ink, -0.182)
  q.rod([-0.315, 0.025, 0.15], [-0.221, 0.015, -0.079], 0.008, ink)
  q.rod([-0.221, 0.015, -0.079], [0, 0.015, -0.06], 0.008, ink)
}
function workstation(rnd, item) {
  monitor(item(-0.178, 1.668, 0.775, 2.856), true)
  monitor(item(0.15, 1.689, 0.775, 3.389), false)
  const box = item(1.158, 2.047, 1.085)
  box.box(0, 0.041, 0, 0.315, 0.082, 0.224, '#875f40')
  box.box(0, 0.083, 0, 0.325, 0.013, 0.231, '#a5805e')
  box.box(0, 0.091, 0, 0.296, 0.004, 0.053, '#b5a288')
  box.box(0, 0.045, -0.114, 0.164, 0.058, 0.005, '#ded8ce')
  papers(box.at(-0.024, 0.005, 0.041, 0.093), rnd, 4)
  files(item(-0.891, 1.656, 0.774), rnd)
  const phone = item(-0.557, 1.677, 0.774, Math.PI - 0.42)
  phone.soft(0, 0.027, 0, 0.239, 0.049, 0.207, '#2d2c2a')
  phone.soft(-0.077, 0.067, 0, 0.062, 0.048, 0.213, '#232222')
  for (const s of [-1, 1]) phone.soft(-0.077, 0.072, s * 0.085, 0.067, 0.056, 0.063, '#232222')
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++)
      phone.soft(0.007 + i * 0.033, 0.056, 0.006 + j * 0.019, 0.028, 0.012, 0.013, '#575350')
}

export function desk(g) {
  const f = g.at(-2.902, 2.019)
  segment(f, 2.016, 2.092, 0.008, 1.036, walnut)
  segment(f, 2.082, 2.114, 0.01, 0.122, edge)
  segment(f, 2.083, 2.115, 0.919, 0.954, edge)
  segment(f, 1.872, 2.216, 1.036, 1.085, maple)
  segment(f, 2.215, 2.225, 1.046, 1.076, edge)
  segment(f, 1.23, 2.02, 0.734, 0.774, 'wood #76513e')
  for (let i = 0; i < 20; i++) {
    const a = arc * ((2 * (i + 0.5)) / 20 - 1)
    const q = f.at(0, 0, a)
    q.block(0, 1.723, 0.308, 0.994, 1.085)
    q.shade(0, 2.053, 0.309, 0.123, 0.57)
  }
  for (const a of [-arc, -0.693, 0, 0.693, arc]) {
    const q = f.at(0, 0, a)
    q.box(0, 0.37, 1.642, 0.04, 0.73, 0.793, walnut)
    q.box(0, 0.905, 1.964, 0.047, 0.274, 0.152, walnut)
  }
  // Furnish the counter with anonymous sheets, two displays and flowers.
  const rnd = seed('reception-counter')
  const item = (a, r, y, turn = 0) => f.at(0, 0, a).at(0, r, turn, y)
  workstation(rnd, item)
  stems(item(0.608, 2.04, 1.086), rnd)
  papers(item(0.773, 2.041, 1.086, -0.053), rnd, 5)
  papers(item(-0.419, 2.039, 1.086, 0.053), rnd, 21)
  papers(item(-1.086, 1.659, 0.775, 0.087), rnd, 14)
  const books = item(-0.823, 2.041, 1.086)
  for (let i = 0; i < 6; i++)
    book(
      books.at(0, 0, 0.021 * i, 0.029 * i),
      0.233,
      ['#143648', '#6c2e30', '#d8d6c9', '#394642', '#935b41', '#2a3a53'][i],
    )
  for (const a of [1.058, -1.32]) {
    const at = item(a, 1.693, 0.775)
    at.cyl(0, 0.052, 0, 0.1, 0.104, 'metal #534c46')
    for (let i = 0; i < 8; i++) {
      const q = at.at(0, 0, 2.4 * i)
      q.rod([0, 0.017, 0.014], [0, 0.171 + 0.035 * rnd(), 0.056], 0.009, i % 2 ? '#263350' : '#633332')
    }
  }
}
