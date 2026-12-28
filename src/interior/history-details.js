import { mounted } from './mounts.js'
import { half, seed, sequence, frame } from './model.js'
import { ink, paper, book } from './furniture.js'

export const brass = 'metal #b99963',
  bronze = 'metal #76604c',
  walnut = 'oak #855b3b',
  oakTrim = 'oak #986c47'
export const sage = '#47756c',
  burgundy = '#854744',
  marine = '#344e5b'
export const plaster = 'plaster #ecdfc8',
  stone = 'stone #d8caac'
export const sides = [-1, 1]
export const glaze = 'glass #bed0c1'
export const faded = ['#586d68', '#77614c', '#913f32', '#496070', '#8c834d']

export function plaque(f, w, text, h = 0.207, backing = 'wall') {
  if (backing === 'wall') f = mounted(f, 0.0155, 0.395)
  f.box(0, 0, 0, w + 0.021, h + 0.023, 0.031, brass)
  f.box(0, 0, 0.018, w, h, 0.012, '#2b4646')
  f.label(0, 0, 0.026, w - 0.044, h - 0.019, text, null, '#ffefd1')
}
export function pendant(f, H, diam = 0.592, drop = 0.376) {
  const y = H - drop
  f.cyl(0, H - 0.021, 0, 0.194, 0.043, bronze)
  f.cyl(0, H - drop / 2, 0, 0.027, drop, brass)
  f.cyl(0, y + 0.094, 0, diam * 0.51, 0.067, brass)
  f.cyl(0, y + 0.062, 0, diam, 0.042, bronze)
  f.cyl(0, y - 0.014, 0, diam * 0.959, 0.142, 'glow #fff2ce')
  f.cyl(0, y - 0.085, 0, diam * 0.939, 0.018, brass)
  f.ball(0, y - 0.083, 0, diam * 0.834, 0.106, diam * 0.834, 'glow #fff9e4')
  f.ball(0, y - 0.14, 0, 0.055, 0.046, 0.055, brass)
  f.light(0, y - 0.16, 0, 2.834, 1)
}
function behindGlass(f, w, h) {
  const s = Math.sin(f.a),
    c = Math.cos(f.a)
  return f.model.windows.some((p) => {
    if (p.room !== f.room.id || p.base > f.y + h / 2 || p.head < f.y - h / 2) return false
    const x = p.x - f.x,
      z = p.z - f.z
    return Math.abs(x * s + z * c) < 0.35 && Math.abs(x * c - z * s) < (w + p.w) / 2 + 0.092
  })
}
export function clock(f, d = 0.545, face = null) {
  f = mounted(f, 0.031, 0.25)
  if (behindGlass(f, d, d)) return
  f.cylinder(0, 0, 0, d, 0.062, d, bronze, 0, half)
  f.cylinder(0, 0, 0.034, d * 0.928, 0.018, d * 0.928, paper, 0, half)
  const scale = d * 0.837
  f.panel(
    0,
    0,
    0.047,
    scale,
    scale,
    face?.key || 'hall-clock',
    face?.paint ||
      ((g, w, h) => {
        g.translate(w * 0.5, h * 0.5)
        g.scale(w / 100, h / 100)
        g.fillStyle = '#433c30'
        for (let i = 0; i < 60; i++) {
          g.rotate(Math.PI / 30)
          if (i % 5 === 0) g.fillRect(-1.3, -49, 2.6, 7.5)
          else g.fillRect(-0.45, -49, 0.9, 3.5)
        }
        g.rotate(-0.94)
        g.fillRect(-1.5, -26, 3, 29)
        g.rotate(1.97)
        g.fillRect(-1.05, -37, 2.1, 42)
        g.rotate(0.65)
        g.fillStyle = '#af6548'
        g.fillRect(-0.61, -39, 1.22, 51)
      }),
  )
  f.cylinder(0, 0, 0.049, d * 0.069, 0.012, d * 0.069, brass, 0, half)
}

// A small, original print of the central frontage or the hills above
// Whittington. These are decorations, not borrowed historical photographs.
export function print(f, w = 1.268, h = 0.833, k = 0) {
  f = mounted(f, 0.02, 0.235)
  if (behindGlass(f, w, h)) return
  f.box(0, 0, 0, w, h, 0.04, walnut)
  f.box(0, 0, 0.022, w - 0.061, h - 0.061, 0.013, '#efe6d2')
  f.panel(0, 0, 0.032, w * 0.844, h * 0.789, 'former-study-' + k, (g, W, H) => {
    const rnd = seed(k)
    g.scale(W / 300, H / 180)
    const palettes = [
      ['#d8c2a1', '#685646', '#8d8065', '#9d7756', '#816756'],
      ['#e2d7b6', '#33414a', '#54756a', '#779488', '#375854'],
      ['#d4c2a3', '#773f2e', '#944f31', '#bc7843', '#724335'],
    ]
    const u = palettes[k % 3]
    g.fillStyle = u[0]
    g.fillRect(0, 0, 300, 180)
    g.fillStyle = k % 3 ? '#c98445' : '#e6dabe'
    g.beginPath()
    g.arc(213, 39, 21, 0, Math.PI * 2)
    g.fill()
    for (let j = 0; j < 4; j++) {
      g.fillStyle = u[4 - j]
      g.beginPath()
      g.moveTo(0, 180)
      for (let i = 0; i < 51; i++)
        g.lineTo(i * 6, 54 + 30 * j + 11 * Math.sin(i * 0.31 + k + j) + rnd() * 7)
      g.lineTo(300, 180)
      g.fill()
    }
    if (k % 3) return
    const box = (color, x, y, w, h) => {
      g.fillStyle = color
      g.fillRect(x, y, w, h)
    }
    box('#674f3e', 18, 66, 265, 79)
    for (let i = 0; i < 17; i++) {
      const x = 22 + 15.1 * i,
        top = 66 - (i === 7 || i === 9 ? 24 : i === 8 ? 14 : i === 2 || i === 14 ? 6 : 0)
      box('#d7bd94', x, top, 13, 142 - top)
      box('#ecdabb', x, top, 13, 3)
      for (let j = 0; j < 7; j++) box('#675340', x + 3, 71 + j * 10, 7, 6)
    }
    box('#b49870', 116, 121, 68, 12)
    for (let i = 0; i < 3; i++) box('#e2cda9', 113 - 6 * i, 143 + 5 * i, 74 + 12 * i, 3)
    for (const side of sides) {
      for (let j = 0; j < 10; j++) box('#5e5741', 150 + (84 + 4 * j) * side, 144 - rnd() * 17, 6, 17)
    }
  })
}

// Draw painted dado and wood handrails in the uninterrupted wall spans.
// This also keeps the trim out of doorways between adjacent corridors.
export function dado(f, color = sage) {
  const { room, model } = f
  for (const edge of model.floor.parts) {
    if (edge.room !== room && edge.other !== room) continue
    const reverse = edge.other === room,
      depth = edge.other ? 0.074 : 0.105
    const at = frame(model, edge.x, edge.z, edge.a, 0, room)
    let left = 0
    for (const door of [...edge.doors, { t: edge.len, w: 0 }]) {
      const right = door.t - 0.5 * door.w - (door.w ? 0.084 : 0)
      const len = right - left - 0.004
      if (len > 0.27) {
        const g = at.at((left + right) * 0.5, reverse ? -depth : depth, reverse ? Math.PI : 0)
        if (room.building === 'cedar') {
          g.box(0, 0.724, 0.006, len, 1.29, 0.014, 'tile #d3d4c8')
          g.box(0, 1.385, 0.02, len, 0.062, 0.036, '#53746c')
          g.box(0, 1.416, 0.022, len, 0.012, 0.03, '#8a9486')
        } else g.box(0, 0.494, 0.005, len, 0.794, 0.011, color)
        g.box(0, 0.137, 0.014, len, 0.123, 0.033, walnut)
        g.box(0, 0.927, 0.016, len, 0.078, 0.051, oakTrim)
        g.box(0, 0.879, 0.021, len, 0.014, 0.024, brass)
        g.box(0, 0.953, 0.034, len, 0.026, 0.036, walnut)
      }
      left = door.t + door.w * 0.5 + 0.084
    }
  }
}

export function trimFloor(f, w, d, c = '#625544') {
  for (const t of sides)
    for (const delta of [0, 0.104]) {
      const inset = 0.166 + delta,
        b = delta ? 0.021 : 0.063
      f.box(t * (w * 0.5 - inset), 0.002, 0, b, 0.003, d - inset * 2, c)
      f.box(0, 0.002, t * (d * 0.5 - inset), w - inset * 2 + b, 0.003, b, c)
    }
}
export function bench(f, w = 1.681, color = 'fabric #6f5545') {
  for (const s of sides) {
    const x = s * (w / 2 - 0.094)
    for (const t of sides) f.box(x, 0.241, t * 0.192, 0.062, 0.465, 0.056, walnut)
    f.box(x, 0.415, 0.013, 0.052, 0.417, 0.44, walnut)
    f.box(x, 0.636, 0.031, 0.091, 0.059, 0.546, oakTrim)
    f.box(x, 0.671, -0.21, 0.069, 0.453, 0.071, walnut)
  }
  f.box(0, 0.375, 0, w - 0.126, 0.104, 0.404, walnut)
  f.soft(0, 0.458, 0.043, w - 0.222, 0.115, 0.457, color)
  f.soft(0, 0.687, -0.17, w - 0.211, 0.334, 0.083, color, 0, -0.136)
  f.box(0, 0.884, -0.202, w - 0.073, 0.075, 0.078, oakTrim)
  f.block(0, 0.012, w, 0.552, 0.925)
  f.shade(0, 0, w, 0.487, 0.463)
}
export function radiator(f, w) {
  const brass = 'metal #b5ae95'
  f.box(0, 0.421, 0, w, 0.491, 0.118, brass)
  sequence(-w * 0.5, w * 0.5, Math.ceil(w / 0.075), (x) =>
    f.box(x, 0.421, 0.023, 0.034, 0.523, 0.143, '#ccc1aa'),
  )
  for (const s of sides) f.box(w * 0.39 * s, 0.162, 0, 0.113, 0.314, 0.123, bronze)
  f.box(0, 0.704, 0.032, w + 0.065, 0.039, 0.222, brass)
  f.block(0, 0.025, w + 0.054, 0.205, 0.728)
}
export function lamp(f, c = sage) {
  f.cyl(0, 0.014, 0, 0.191, 0.027, bronze)
  f.cyl(0, 0.032, 0, 0.132, 0.022, brass)
  f.cyl(0, 0.202, 0, 0.019, 0.336, brass)
  f.rod([0, 0.363, 0], [0, 0.427, 0.093], 0.019, brass)
  f.cyl(0, 0.417, 0.093, 0.205, 0.091, c)
  f.cyl(0, 0.371, 0.093, 0.181, 0.009, 'glow #ffe7ac')
  f.light(0, 0.35, 0.093, 0.588, 0.28)
}
export function looseBooks(f, j = 0) {
  for (let i = 0; i < 3; i++)
    book(f.at(0, 0, 0.133 * i, i * 0.032), 0.186, faded[(j + i) % 5], 0.032, 0.241)
}

export function oldScreen(f, lit = false) {
  const shell = '#d6c9ae',
    key = '#978f7c'
  f.box(0, 0.065, -0.123, 0.482, 0.128, 0.421, shell)
  f.box(0.073, 0.083, 0.091, 0.236, 0.019, 0.015, ink)
  f.box(-0.167, 0.083, 0.095, 0.031, 0.023, 0.012, key)
  f.cyl(0, 0.159, -0.087, 0.263, 0.061, key)
  f.soft(0, 0.346, -0.141, 0.383, 0.294, 0.392, '#b6a991')
  f.soft(0, 0.357, 0.022, 0.431, 0.371, 0.164, shell)
  f.soft(0, 0.371, 0.105, 0.368, 0.277, 0.033, '#726f61')
  f.soft(0, 0.372, 0.121, 0.33, 0.243, 0.019, lit ? 'glow #263e45' : '#293539')
  if (lit) {
    for (let i = 0; i < 5; i++)
      f.box(-0.067, 0.451 - i * 0.018, 0.132, i % 2 ? 0.137 : 0.101, 0.003, 0.002, 'glow #aec7ae')
    f.box(-0.124, 0.353, 0.132, 0.011, 0.007, 0.002, 'glow #c8d7a4')
  }
  f.box(0.147, 0.206, 0.106, 0.021, 0.013, 0.008, lit ? 'glow #80b978' : key)
  f.box(0.003, 0.0215, 0.272, 0.433, 0.034, 0.144, '#c2b697', 0, 0.075)
  for (let j = 0; j < 5; j++)
    f.box(-0.013, 0.053 - j * 0.0021, 0.225 + j * 0.024, 0.372, 0.01, 0.017, shell)
  f.ball(0.296, 0.023, 0.267, 0.067, 0.047, 0.108, shell)
  f.rod([0.296, 0.018, 0.219], [0.282, 0.008, -0.109], 0.005, ink)
}
