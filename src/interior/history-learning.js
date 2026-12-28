import { mounted } from './mounts.js'
import { half, sequence, seed } from './model.js'
import { oak, paper, ink, steel, book, stacks, cabinet, chair, table, planter, sofa } from './furniture.js'
import {
  marine,
  burgundy,
  sage,
  walnut,
  oakTrim,
  bronze,
  brass,
  sides,
  print,
  plaque,
  clock,
  bench,
  lamp,
  looseBooks,
  oldScreen,
  faded,
} from './history-details.js'
import { readingTable } from './history-life.js'
import { catalogue, parcelCart, rolledMats, weights, paddedBench, camera } from './history-objects.js'
import { workTable, turnedBowl, smallHouse, modelBridge } from './workshop-fixtures.js'

function blackboard(f, w, h = 1.295) {
  f = mounted(f, 0.0285)
  f.box(0, 0, 0, w, h, 0.057, walnut)
  f.box(0, 0, 0.033, w - 0.081, h - 0.078, 0.017, '#2e4844')
  f.box(0, -h / 2 + 0.023, 0.086, w + 0.037, 0.037, 0.164, oakTrim)
  for (const s of sides) f.box(s * w * 0.279, -h / 2 + 0.061, 0.113, 0.132, 0.022, 0.021, paper)
  f.panel(0, 0, 0.046, w - 0.141, h - 0.144, 'old-board-' + Math.round(w), (g, W, H) => {
    g.scale(W / 680, H / 180)
    const rnd = seed('chalk')
    g.fillStyle = '#304946'
    g.fillRect(0, 0, 680, 180)
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = rnd() < 0.5 ? '#385551' : '#294243'
      g.fillRect(rnd() * 680, rnd() * 180, rnd() * 3, 0.7)
    }
    g.strokeStyle = '#dae1ce'
    g.lineWidth = 1.8
    g.beginPath()
    g.moveTo(32, 95)
    g.lineTo(292, 95)
    g.moveTo(68, 19)
    g.lineTo(68, 163)
    g.stroke()
    for (const s of sides) {
      g.strokeStyle = s < 0 ? '#e5c77e' : '#dfdfcd'
      g.beginPath()
      for (let u = 0; u < 236; u++)
        g.lineTo(42 + u, 95 + (s < 0 ? 34 : 56) * Math.sin((u - 26) * 0.051 * s))
      g.stroke()
    }
    g.fillStyle = '#ebe6cf'
    g.font = 'italic 24px Georgia'
    g.fillText('y = A sin x', 338, 54)
    g.font = 'italic 18px Georgia'
    g.fillText('sin² x + cos² x = 1', 337, 101)
    g.beginPath()
    g.arc(565, 91, 59, 0, Math.PI * 2)
    g.stroke()
    g.beginPath()
    g.moveTo(488, 91)
    g.lineTo(645, 91)
    g.moveTo(565, 16)
    g.lineTo(565, 169)
    g.moveTo(565, 91)
    g.lineTo(605, 48)
    g.lineTo(605, 91)
    g.stroke()
  })
}
function lectern(f) {
  f.box(0, 0.08, 0, 0.796, 0.156, 0.532, walnut)
  f.box(0, 0.549, 0, 0.653, 0.907, 0.356, oakTrim)
  f.box(0, 0.558, 0.19, 0.584, 0.737, 0.029, walnut)
  for (const s of sides)
    for (let j = 0; j < 3; j++) f.box(s * (0.244 + j * 0.037), 0.547, 0.213, 0.014, 0.844, 0.026, oakTrim)
  f.box(0, 0.975, 0, 0.742, 0.143, 0.409, walnut)
  f.box(0, 1.068, 0, 0.895, 0.063, 0.573, oakTrim, 0, -0.148)
  f.box(0, 1.062, -0.266, 0.838, 0.118, 0.03, walnut)
  f.box(0, 1.113, 0.022, 0.386, 0.017, 0.268, paper, 0, -0.148)
  f.block(0, 0, 0.894, 0.584, 1.173)
  f.shade(0, 0, 0.792, 0.542)
}
function classroom(f, w, d) {
  const a = w / 2,
    b = d / 2
  // The short wall of this illustrative classroom has two tall lights.
  // Centre its writing surface on the solid bay between them.
  const cedar = f.room.id === 'l2-class'
  const board = f.at(-a + 0.127, cedar ? -0.848 : 0, half)
  blackboard(board.at(0, 0, 0, 1.601), cedar ? 2.061 : Math.min(4.231, d - 0.548))
  lectern(f.at(-a + 0.916, d > 6 ? -1.071 : -0.223, half))
  const columns = d > 8 ? 5 : d > 4 ? 2 : 1,
    rows = w > 7.93 ? Math.max(3, Math.floor((w - 2.86) / 2.453)) : 2
  for (let i = 0; i < rows; i++) {
    const x = -a + 2.289 + (i * (w - 4.021)) / (rows - 1)
    sequence(-b + 1.246, b - 1.239, columns, (z, j) => {
      if (Math.abs(x) < 1.14 && z > b - 1.579) return
      const p = f.at(x, z, half)
      table(p, Math.min(1.597, d / columns - 0.771), 0.633, 0.746, oakTrim)
      chair(p.at(0, 0.652, Math.PI + 0.039 * j), faded[(i + j) % 5])
      book(p.at(0.246, 0.063, 0.146 * i, 0.749), 0.24, marine, 0.023, 0.304)
    })
  }
  // Leave the two Court Street classroom entrances clear.
  const clockZ = cedar ? -0.604 : f.room.id.startsWith('l1-cse-') ? 1.364 : 0
  clock(f.at(a - 0.14, clockZ, -half, 1.935), 0.533)
  if (d > 7)
    for (const s of sides) print(f.at(a - 0.145, s * 3.142, -half, 1.641), 1.829, 1.172, s < 0 ? 0 : 2)
  f.target(a - 0.577, b - 0.521, Math.PI + (d > 8 ? 0.686 : 1.372), 0.197)
}

function lab(f, w, d) {
  const a = w / 2,
    b = d / 2
  blackboard(f.at(0, -b + 0.134, 0, 1.649), 5.96)
  clock(f.at(3.872, -b + 0.141, 0, 2.324), 0.504)
  for (const s of sides) {
    const back = f.at(3.151 * s, -b + 0.474)
    cabinet(back, 2.182, 0.59, 1.064, oakTrim)
    stacks(back.at(0, -0.104, 0, 1.0641), 2.099, 0.734, 2)
    for (let j = 0; j < 3; j++) {
      const g = f.at(2.465 * s, 2.726 - j * 2.421)
      table(g, 3.279, 0.891, 0.776, 'oak #c9ad7b')
      g.box(0, 0.489, -0.308, 3.103, 0.472, 0.077, walnut)
      g.box(0, 0.797, -0.391, 3.281, 0.123, 0.037, oakTrim)
      for (const i of sides) {
        const station = g.at(0.798 * i, 0)
        oldScreen(station.at(0, 0.009, 0.021 * i, 0.776), (i + j + s) % 3 === 0)
        chair(station.at(0.066, 0.854, Math.PI - 0.099 * i), s < 0 ? '#526366' : '#784c42')
        if ((i + j) % 2) book(station.at(-0.524, 0.036, -0.061 * i, 0.778), 0.211, marine)
      }
    }
    const wall = f.at(s * (a - 0.15), 0, -s * half)
    for (const k of [-1, 0, 1]) print(wall.at(3.053 * k, 0, 0, 1.788), 1.65, 1.033, k + 1)
  }
  const teaching = f.at(-0.343, -b + 0.918, Math.PI)
  table(teaching, 2.357, 0.756, 0.778, walnut)
  lamp(teaching.at(-0.844, 0.031, 0, 0.781))
  looseBooks(teaching.at(0.673, 0.031, 0, 0.779), 2)
  f.target(-0.497, b - 0.684, Math.PI - 0.141, 0.225)
}

// A reusable high-resolution drawing keeps the small mail slots legible
// without creating hundreds of individual compartments. No names or
// individual mailbox numbers appear in this interpretation.
function mailBank(f, w, variant) {
  const h = 1.609
  f.box(0, 0.012, 0, w + 0.067, 0.024, 0.361, walnut)
  f.box(0, 1.053, 0, w + 0.105, 2.073, 0.394, walnut)
  f.box(0, 1.261, 0.205, w + 0.017, h + 0.072, 0.067, bronze)
  f.panel(0, 1.261, 0.244, w, h, 'historical-mail-' + variant, (g, W, H) => {
    const cols = 12,
      rows = 7,
      rnd = seed('letters-' + variant)
    const u = W / cols,
      v = H / rows
    g.fillStyle = '#504637'
    g.fillRect(0, 0, W, H)
    for (let i = 0; i < cols; i++)
      for (let j = 0; j < rows; j++) {
        const x = i * u,
          y = j * v
        const shade = g.createLinearGradient(x, y, x, y + v)
        shade.addColorStop(0, '#27241f')
        shade.addColorStop(1, '#897660')
        g.fillStyle = shade
        g.fillRect(x + 1, y + 1, u - 2, v - 2)
        const n = rnd() < 0.57 ? 0 : 1 + Math.floor(rnd() * 4)
        for (let k = 0; k < n; k++) {
          g.fillStyle = ['#d7cfbd', '#debb8a', '#f3efdb', '#c2cfc4'][k]
          g.fillRect(x + u * 0.12, y + v * 0.755 - 4 - k * v * 0.104, u * (0.55 + rnd() * 0.279), v * 0.163)
        }
        g.fillStyle = '#b39870'
        g.fillRect(x + 1, y + v * 0.789, u - 2, v * 0.174)
        g.fillStyle = '#795b3e'
        g.fillRect(x + u * 0.247, y + v * 0.833, u * 0.515, v * 0.086)
      }
  })
  for (let i = 0; i <= 4; i++) f.box(w * (i / 4 - 0.5), 1.261, 0.253, 0.021, h + 0.021, 0.037, brass)
  for (let j = 0; j < 8; j++) f.box(0, 1.261 + h * (j / 7 - 0.5), 0.247, w, 0.02, 0.024, oakTrim)
  f.box(0, 0.416, 0.219, w + 0.123, 0.067, 0.276, oakTrim)
  f.block(0, 0.074, w + 0.109, 0.583, 2.092)
}
function mail(f, w, d) {
  const a = w / 2,
    b = d / 2,
    mid = f.at(0, -b + 0.371)
  for (const s of sides) {
    for (let i = 0; i < 2; i++) mailBank(mid.at((1.849 + 3.826 * i) * s, 0), 3.519, i)
    const side = f.at(s * (a - 0.375), 0, -s * half)
    mailBank(side.at(-3.096, 0), 3.413, 1)
    mailBank(side.at(1.103, 0), 3.413, 0)
    bench(side.at(4.092, 0.312), 1.769)
    clock(side.at(4.092, -0.085, 0, 1.877), 0.514)
    for (const z of [-2.293, 2.112]) {
      const g = f.at(s * 3.822, z)
      cabinet(g, 4.33, 0.857, 0.905, oakTrim)
      if (z > 0) lamp(g.at(s * 1.831, 0, 0, 0.907))
      for (let i = 0; i < 4; i++) {
        const p = g.at((i - 1.5) * 0.881, 0.014, 0.027 * i, 0.906)
        p.box(0, 0.023, 0, 0.391, 0.041, 0.29, i % 2 ? paper : '#d1ae7b')
        p.box(0, 0.046, 0, 0.022, 0.009, 0.297, '#9a7545')
        if (i % 2 === 0) p.box(0, 0.029, 0, 0.397, 0.061, 0.023, '#885e39')
      }
    }
  }
  parcelCart(f.at(3.027, 4.222, -0.255))
  parcelCart(f.at(-5.34, 0.097, 0.204))
  plaque(mid.at(0, 0.081, 0, 2.473), 3.01, 'Student mail', 0.385)
  f.target(0.29, b - 0.689, Math.PI - 0.371, 0.209)
}

function library(f, w, d) {
  const a = w / 2,
    b = d / 2
  const back = f.at(0, -b + 0.362)
  for (const i of [-3, -2, -1, 1, 2, 3]) stacks(back.at(3.092 * i, 0), 2.937, 2.023, 6)
  // The full-height opening has no transom to hold a sign.
  const header = back.at(0, -0.011)
  const cap = 2.477,
    H = f.room.height
  plaque(header.at(0, 0, 0, cap), 2.854, 'Library', 0.356)
  for (const s of sides) {
    const x = s * 1.106
    header.cyl(x, (cap + 0.168 + H) / 2, 0, 0.019, H - cap - 0.168, brass)
    header.cyl(x, H - 0.019, 0, 0.081, 0.038, brass)
  }
  header.block(0, 0, 2.875, 0.047, H, 0, cap - 0.19, 'soffit')
  for (const s of sides) {
    for (const x of [3.431, 5.871, 8.311]) {
      const p = f.at(s * x, -2.978, half)
      stacks(p, 3.658, 1.701, 5, true)
      plaque(p.at(-1.818, 0.009, -half, 1.459), 0.496, s > 0 ? 'Arts' : 'Science', 0.131)
    }
    const edge = f.at(s * (a - 0.148), 0.854, -s * half)
    print(edge.at(0, 0, 0, 1.831), 1.604, 1.02, s > 0 ? 2 : 0)
    bench(edge.at(2.393, 0.391), 2.413)
    planter(f.at(s * (a - 0.728), b - 0.646), 1.428)
    readingTable(f.at(s * 3.997, 1.285), 2.87, s > 0 ? 2 : 1)
    readingTable(f.at(s * 3.997, 4.333), 2.87, s > 0 ? 3 : 2)
    readingTable(f.at(s * 7.605, 3.419), 2.611, s > 0 ? 1 : 2)
    stacks(f.at(s * 8.345, b - 0.376, Math.PI), 3.188, 1.46, 4)
    const reading = f.at(s * 8.303, 0.749, Math.PI)
    sofa(reading, 2.479, s > 0 ? 'fabric #705b45' : 'fabric #496455')
  }
  // Broad square columns and a dropped cross-beam break up the
  // reading room, informed by photo 27 in the inspection's photo log.
  for (const s of [-3, -1, 1, 3]) {
    const post = f.at(s * 2.229, -0.79)
    post.box(0, H / 2, 0, 0.549, H, 0.568, 'plaster #e8e2d0')
    post.box(0, 0.074, 0, 0.583, 0.148, 0.604, walnut)
    post.block(0, 0, 0.573, 0.593, H)
    post.shade(0, 0, 0.644, 0.674)
  }
  f.box(0, H - 0.131, -0.79, w - 0.196, 0.261, 0.649, 'plaster #e5ddc7')
  catalogue(f.at(-0.164, -1.037))
  f.target(-0.279, b - 0.58, Math.PI - 0.143, 0.198)
}

function piano(f) {
  f.box(0, 0.618, -0.13, 1.566, 1.214, 0.398, 'oak #473021')
  f.box(0, 1.26, -0.128, 1.638, 0.086, 0.519, walnut)
  f.box(0, 0.927, 0.101, 1.506, 0.379, 0.086, 'oak #523926')
  f.box(0, 0.694, 0.146, 1.587, 0.106, 0.437, 'oak #382819')
  for (const s of sides) {
    f.box(0.736 * s, 0.369, 0.304, 0.062, 0.722, 0.073, walnut)
    f.box(0.713 * s, 0.079, 0.031, 0.122, 0.067, 0.761, walnut)
    f.box(0.761 * s, 0.788, 0.207, 0.061, 0.121, 0.357, walnut)
  }
  for (let i = 0; i < 52; i++) {
    const x = (i - 25.5) * 0.0266
    f.box(x, 0.751, 0.238, 0.025, 0.027, 0.185, paper)
    if (i !== 51 && ![1, 4].includes(i % 7)) f.box(x + 0.013, 0.778, 0.199, 0.016, 0.038, 0.112, ink)
  }
  f.box(0, 0.858, 0.156, 0.694, 0.023, 0.141, walnut)
  f.box(0, 0.969, 0.15, 0.435, 0.232, 0.024, paper, 0, -0.153)
  f.box(0, 0.094, 0.095, 0.264, 0.063, 0.066, walnut)
  for (const t of [-1, 0, 1]) f.box(0.061 * t, 0.09, 0.206, 0.028, 0.026, 0.203, brass)
  f.block(0, 0, 1.637, 0.777, 1.303)
  table(f.at(0, 0.815), 0.746, 0.371, 0.521, 'oak #493120')
}
function music(f, w, d) {
  const a = w / 2,
    b = d / 2,
    large = w > 12
  if (large) {
    const stage = f.at(0, -b + 1.427)
    stage.box(0, 0.069, 0, 11.91, 0.136, 2.567, walnut)
    stage.box(0, 0.138, 0, 11.957, 0.025, 2.582, oakTrim)
    stage.box(0, 0.097, 1.289, 11.93, 0.026, 0.009, brass)
    f.model.rises.push({ x: stage.x, z: stage.z, a: stage.a, w: 11.958, d: 2.58, height: 0.15 })
    const rear = f.at(0, -b + 0.142)
    for (const s of sides) {
      piano(stage.at(s * 3.793, -0.701, 0, 0.151))
      const bank = rear.at(s * 3.942, 0.061)
      bank.box(0, 1.466, 0, 4.889, 2.507, 0.082, 'fabric #537061')
      sequence(-2.396, 2.396, 27, (x) => bank.box(x, 1.473, 0.076, 0.039, 2.489, 0.099, oakTrim))
    }
    lectern(stage.at(0.048, 0.427, 0, 0.151))
    clock(rear.at(0, 0, 0, 2.142), 0.542)
  } else piano(f.at(0, -b + 0.545))
  for (const s of sides) {
    const g = f.at(s * (a - 0.157), 0, -s * half)
    sequence(-b + 1.022, b - 1.022, large ? 9 : 5, (x, i) =>
      mounted(g.at(x, 0.031), 0.0385).box(
        0,
        1.612,
        0,
        0.641,
        1.657,
        0.077,
        'fabric ' + (i % 2 ? '#7a6252' : '#8a8876'),
      ),
    )
    for (let j = 0; j < (large ? 3 : 1); j++) {
      const n = large ? 3 : 2
      for (let k = 0; k < n; k++) {
        const row = f.at(
          s * (1.227 + k * (large ? 1.737 : 1.417)),
          large ? -1.841 + j * 2.614 : 0.426,
          Math.PI + s * (0.184 + 0.041 * k),
        )
        chair(row, '#675448')
        const stand = row.at(-0.156, 0.684, Math.PI)
        stand.cyl(0, 0.013, 0, 0.389, 0.026, ink)
        stand.cyl(0, 0.048, 0, 0.411, 0.047, ink)
        stand.cyl(0, 0.504, 0, 0.032, 0.948, ink)
        stand.box(0, 1.045, 0, 0.564, 0.36, 0.043, ink, 0, -0.333)
        stand.box(0, 0.885, 0.107, 0.582, 0.028, 0.141, ink)
        // Blank pages suggest a rehearsal without copying a score.
        if ((k + j + s) % 3 !== 0) {
          for (const t of sides) stand.box(0.102 * t, 1.053, 0.029, 0.197, 0.31, 0.009, paper, 0, -0.333)
        }
        stand.block(0, 0, 0.552, 0.409, 1.24)
      }
    }
    if (large) bench(g.at(-4.343, 0.426), 2.038)
  }
  f.target(-0.072, b - 0.641, Math.PI + 0.137, 0.205)
}
function activity(f, w, d) {
  const a = w / 2,
    b = d / 2,
    large = w > 12
  const dark = '#3a524f'
  for (const s of sides) {
    const side = f.at(s * (a - 0.187), 0, -s * half)
    sequence(-b + 0.831, b - 0.831, large ? 11 : 5, (x, i) =>
      mounted(side.at(x, 0.061), 0.0665).soft(
        0,
        1.074,
        0,
        0.928,
        1.867,
        0.133,
        'fabric ' + (i % 2 ? dark : '#466760'),
      ),
    )
    if (large) bench(side.at(0, 0.464), 3.535)
  }
  if (large) {
    for (const s of sides) rolledMats(f.at(s * 4.032, -b + 0.941))
    for (let i = -1; i <= 1; i++) {
      const p = f.at(i * 3.294, -0.038)
      for (let k = -2; k <= 2; k++) {
        p.soft(0, 0.034, k * 1.718, 3.27, 0.067, 1.69, 'fabric ' + (i === 0 ? '#5b7782' : '#465f72'))
      }
      for (const s of sides) p.box(s * 1.576, 0.07, 0, 0.052, 0.005, 8.538, '#d8bb79')
      f.model.rises.push({ x: p.x, z: p.z, w: 3.284, d: 8.591, a: p.a, height: 0.067 })
    }
  } else {
    for (const s of sides) {
      const g = f.at(s * 1.732, -b + 0.752)
      if (s < 0) {
        weights(g)
        continue
      }
      g.box(0, 0.245, 0, 2.867, 0.49, 0.598, dark)
      g.box(0, 0.517, 0, 2.91, 0.072, 0.646, oakTrim)
      sequence(-1.113, 1.113, 6, (x, i) => {
        const r = 0.322 + 0.014 * i
        g.ball(x, 0.553 + r / 2, 0, r, r, r, 'fabric ' + (i % 2 ? marine : burgundy))
      })
      g.block(0, 0, 2.92, 0.649, 0.989)
    }
    for (const s of sides) {
      paddedBench(f.at(s * 1.618, 0.669, half + s * 0.252))
      weights(f.at(s * (a - 0.733), 0.063, -s * half))
    }
  }
  clock(f.at(0, -b + 0.14, 0, 2.092), 0.465)
  f.target(-0.17, b - 0.659, Math.PI + 0.148, 0.251)
}

function workshop(f, w, d, art) {
  const a = w / 2,
    b = d / 2,
    n = w > 11 ? 4 : 2
  sequence(-a + 2.128, a - 2.128, n, (x, i) => {
    const g = f.at(x, 0.241)
    workTable(g, 2.14, 0.907)
    const p = g.at(0, 0, 0, 0.856)
    if (art) {
      for (const s of sides) {
        p.cyl(0.668 * s, 0.092, 0, 0.123, 0.181, steel)
        for (let k = 0; k < 6; k++) {
          const arm = p.at(0.668 * s, 0, k * 1.047)
          arm.rod([0, 0.073, 0.014], [0, 0.286 + 0.021 * k, 0.073], 0.012, k % 2 ? sage : oak)
        }
      }
      for (let j = 0; j < 3; j++) p.box(0, 0.014 + 0.021 * j, 0, 0.672, 0.023, 0.409, paper, 0.117 * j)
    } else if (i % 3 === 0) modelBridge(p)
    else if (i % 3 === 1) for (const s of sides) smallHouse(p.at(0.469 * s, 0), 0.484)
    else turnedBowl(p, 0.464)
    chair(g.at(0, 0.811, Math.PI), faded[i % 5], 'stool')
    cabinet(f.at(x, -b + 0.489), 2.397, 0.59, 0.951, oakTrim)
  })
  for (const s of sides) {
    const g = f.at(s * (a - 0.133), 0, -s * half)
    print(g.at(0, 0, 0, 1.803), 1.488, 1.179, s > 0 ? 1 : 0)
    if (art) print(g.at(1.717, 0, 0, 1.803), 1.335, 1.177, s > 0 ? 0 : 2)
  }
  if (art) {
    camera(f.at(-a + 1.762, -1.255, 0.543))
    camera(f.at(a - 1.985, -1.369, -0.611))
  }
  f.target(0.232, b - 0.436, Math.PI + 0.286, 0.252)
}
export function learning(f, w, d) {
  switch (f.room.kind.slice(5)) {
    case 'computer':
      lab(f, w, d)
      break
    case 'classroom':
      classroom(f, w, d)
      break
    case 'mail':
      mail(f, w, d)
      break
    case 'library':
      library(f, w, d)
      break
    case 'music':
      music(f, w, d)
      break
    case 'gym':
      activity(f, w, d)
      break
    case 'art':
    case 'craft':
      workshop(f, w, d, f.room.kind === 'hist-art')
      break
    default:
      return false
  }
  return true
}
