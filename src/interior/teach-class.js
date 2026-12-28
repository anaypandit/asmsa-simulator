import { mounted } from './mounts.js'
import { boardStand } from './furniture.js'
import { frame, half, seed, sequence } from './model.js'
import {
  book,
  cabinet,
  chair,
  clay,
  cup,
  graphite,
  ink,
  navy,
  paper,
  planter,
  stacks,
  steel,
  table,
  teal,
} from './furniture.js'
import { board, notes, pencils, pinboard } from './teach-details.js'
import { canvasStudy, graphicsDisplay } from './teach-gallery.js'

const deskTop = '#ddd8c9',
  aluminum = 'metal #999d9b'

// Short-throw projector and pair of wall speakers in the classroom
// reference. The bracket attaches above the board, not to the glazing.
function projector(f, H) {
  const h = Math.min(H - 0.422, 2.832)
  f.box(0, h, -0.081, 0.246, 0.288, 0.065, steel)
  f.box(0, h + 0.049, 0.284, 0.076, 0.071, 0.763, 'metal #cdc9b9')
  f.box(0, h - 0.036, 0.611, 0.095, 0.172, 0.097, steel)
  f.soft(0, h - 0.174, 0.543, 0.462, 0.129, 0.302, '#ddd9cc')
  f.box(0.044, h - 0.202, 0.435, 0.256, 0.088, 0.117, ink)
  f.box(0.052, h - 0.208, 0.367, 0.199, 0.062, 0.017, 'glow #fff7d4', 0, 0.338)
  for (let i = 0; i < 9; i++) f.box(0.232, h - 0.171, 0.453 + i * 0.022, 0.004, 0.076, 0.011, '#747570')
  for (const s of [-1, 1]) {
    const q = mounted(f.at(s * 2.194, 0.012), 0.0835)
    q.soft(0, 1.862, 0, 0.185, 0.384, 0.167, '#e4e0d5')
    q.box(0, 1.862, 0.086, 0.161, 0.349, 0.019, 'fabric #acaea9')
    q.cyl(0, 1.137, -0.034, 0.016, 1.186, steel)
    q.box(0, 0.546, -0.059, 0.067, 0.085, 0.055, steel)
  }
}

function projection(f, H) {
  f = mounted(f, 0.092)
  const w = 2.09,
    h = 1.176,
    stats = f.room.name.startsWith('Statistics')
  f.box(0, 1.574, -0.056, w - 0.126, h - 0.137, 0.072, ink)
  f.box(0, 1.574, 0, w + 0.056, h + 0.06, 0.042, steel)
  f.panel(
    0,
    1.574,
    0.023,
    w,
    h,
    stats ? 'histogram-lesson' : 'circle-lesson',
    (g, W, H) => {
      g.scale(W / 640, H / 360)
      const segment = (c, ...pts) => {
        g.beginPath()
        for (const [x, y] of pts) g.lineTo(x, y)
        g.lineWidth = 3.6
        g.strokeStyle = c
        g.stroke()
      }
      g.fillStyle = '#e8ebdd'
      g.fillRect(0, 0, 640, 360)
      g.fillStyle = '#24465b'
      g.font = '600 27px sans-serif'
      if (stats) {
        g.fillText('Histogram', 52, 128)
        g.font = 'italic 22px serif'
        g.fillText('Frequency', 53, 167)
        segment('#375366', [236, 61], [236, 284], [595, 284])
        for (const [i, n] of [1, 3, 6, 8, 13, 16, 14, 10, 5, 3, 1].entries()) {
          g.fillStyle = i === 5 ? '#a5553e' : '#34776f'
          g.fillRect(253 + i * 30, 281 - n * 13, 28, n * 13)
        }
        return
      }
      g.fillText('Unit circle', 51, 103)
      g.font = 'italic 23px serif'
      g.fillText('(x, y) = (cos θ, sin θ)', 52, 163)
      g.fillText('x² + y² = 1', 52, 212)
      const x = 454,
        y = 182,
        r = 123,
        a = 0.785
      segment('#8a9da0', [x - 157, y], [x + 153, y])
      segment('#8a9da0', [x, y - 158], [x, y + 155])
      g.beginPath()
      g.arc(x, y, r, 0, Math.PI * 2)
      g.strokeStyle = '#315569'
      g.stroke()
      const b = x + r * Math.cos(a),
        t = y - r * Math.sin(a)
      segment('#21826f', [x, y], [b, y], [b, t])
      segment('#b8593c', [x, y], [b, t])
      g.beginPath()
      g.arc(x, y, 31, -a, 0)
      g.stroke()
      g.fillText('θ', x + 38, y - 7)
    },
    0,
    0,
    true,
  )
  f.block(0, 0, w, 0.045, 2.191, 0, 0.935)
  const y = Math.min(2.537, H - 0.236)
  f.box(0, y, -0.032, 0.288, 0.253, 0.133, paper)
  f.box(0, y, 0.33, 0.091, 0.074, 0.649, aluminum)
  f.soft(0, y - 0.033, 0.682, 0.367, 0.147, 0.264, '#e4e2da')
  f.cylinder(0, y - 0.065, 0.548, 0.095, 0.025, 0.095, graphite, 0, half)
  f.block(0, 0.347, 0.372, 0.874, y + 0.135, 0, y - 0.115)
}

export function laptop(f, active) {
  const metal = 'metal #878c8d'
  f.box(0, 0.012, 0, 0.345, 0.024, 0.242, metal)
  f.box(0, 0.025, -0.033, 0.322, 0.007, 0.139, ink)
  for (let i = 0; i < 5; i++) f.box(0, 0.03, -0.089 + i * 0.026, 0.317, 0.003, 0.02, '#495057')
  f.box(0, 0.025, 0.085, 0.109, 0.002, 0.062, '#64686a')
  f.box(0, 0.118, -0.13, 0.349, 0.209, 0.014, metal, 0, -0.164)
  f.box(0, 0.119, -0.122, 0.333, 0.19, 0.006, '#19212a', 0, -0.164)
  if (active)
    f.panel(
      0,
      0.12,
      -0.116,
      0.325,
      0.181,
      'notebook-screen',
      (g, w, h) => {
        g.scale(w / 320, h / 180)
        const rect = (x, y, W, H, c) => {
          g.fillStyle = c
          g.fillRect(x, y, W, H)
        }
        rect(0, 0, 320, 180, '#d6dce0')
        rect(0, 0, 320, 16, '#466f90')
        rect(0, 17, 40, 163, '#b5bdc0')
        rect(97, 28, 151, 153, '#f0f3ef')
        rect(111, 47, 63, 5, '#3d5c70')
        for (let i = 0; i < 9; i++) rect(111, 64 + 9 * i, 116 - (i % 4) * 7, 2, '#7e8789')
      },
      0,
      -0.164,
      true,
    )
  f.block(0, 0, 0.355, 0.293, 0.229)
}

function headphones(f) {
  const p = [
    [-0.089, 0.012, 0],
    [-0.09, 0.063, -0.085],
    [-0.062, 0.079, -0.145],
    [0, 0.085, -0.166],
    [0.062, 0.079, -0.145],
    [0.09, 0.063, -0.085],
    [0.089, 0.012, 0],
  ]
  for (let i = 1; i < p.length; i++) f.beam(p[i - 1], p[i], 0.023, ink, 0.014)
  for (const s of [-1, 1]) {
    f.cylinder(s * 0.086, 0.044, 0, 0.079, 0.037, 0.087, graphite, 0, 0, half)
    f.cylinder(s * 0.058, 0.044, 0, 0.081, 0.027, 0.088, 'leather #29292c', 0, 0, half)
  }
}

function drawingStation(f, k) {
  f.box(0, 0.013, -0.178, 0.285, 0.026, 0.145, aluminum)
  f.box(0, 0.163, -0.202, 0.078, 0.313, 0.029, aluminum)
  graphicsDisplay(f.at(0, -0.157, 0, 0.346), 0.651, k)
  f.box(0, 0.041, 0.113, 0.449, 0.045, 0.261, ink, 0, 0.117)
  f.box(0, 0.065, 0.109, 0.388, 0.009, 0.219, graphite, 0, 0.117)
  f.box(0.268, 0.012, 0.141, 0.012, 0.012, 0.183, ink, 0.13)
  f.box(-0.334, 0.021, 0.099, 0.123, 0.042, 0.131, '#323536')
  f.cyl(-0.334, 0.053, 0.104, 0.057, 0.039, steel)
  f.block(0, -0.122, 0.694, 0.223, 0.557)
}

function instructor(f) {
  table(f, 1.43, 0.717, 0.754, deskTop)
  f.box(0, 0.47, 0.309, 1.305, 0.384, 0.038, '#c4c2b9')
  chair(f.at(-0.139, -0.588, 0.024), navy, 'office')
  laptop(f.at(0.197, 0.055, Math.PI, 0.754), true)
  book(f.at(-0.255, 0.065, 0.069, 0.754), 0.222, '#346e8a')
  book(f.at(-0.263, 0.065, 0.229, 0.79), 0.197, '#b14e36')
  cup(f.at(-0.55, -0.226, 0, 0.754))
  pencils(f.at(0.545, 0.184, 0, 0.754), graphite)
}

function mathWall(f, span, H) {
  const width = Math.min(3.662, span - 3.31)
  board(f.at(1.109, 0), width, 1.201)
  projection(f.at(-width * 0.5 - 0.073, 0), H)
}

function row(f, w, subject, rnd, first) {
  const digital = subject === 'digital',
    lang = subject === 'language',
    math = subject === 'math'
  const h = 0.747,
    deep = digital ? 0.821 : 0.693
  const seats = w >= 2.453 && !digital ? 3 : 2
  table(f, w, deep, h, deskTop)
  sequence(-(w / 2) * (1 - 1 / seats), (w / 2) * (1 - 1 / seats), seats, (x, i) => {
    const front = f.at(x, 0, rnd() * 0.081 - 0.04, h)
    const seat = f.at(
      x + 0.027 * rnd(),
      deep * 0.5 + 0.195 + 0.069 * rnd(),
      Math.PI + rnd() * 0.159 - 0.078,
    )
    chair(seat, digital ? '#425054' : first ? navy : '#273b59', digital ? 'office' : 'dark')
    if (digital) drawingStation(front, Math.floor(rnd() * 4))
    else if (lang) {
      laptop(front.at(-0.081, 0.043), i === 0 || first)
      headphones(front.at(0.222, 0.129, -0.264))
    } else if ((math && rnd() > 0.284) || rnd() < 0.22) {
      laptop(front.at(0.035, 0.094), rnd() > 0.24)
      if (rnd() > 0.48) notes(front.at(-0.229, 0.077, -0.042))
    } else if (rnd() < 0.82) {
      notes(front.at(-0.083, 0.036, rnd() * 0.29 - 0.146))
      if (rnd() > 0.416) book(front.at(0.184, -0.051, 0.064), 0.182, [navy, teal, clay][i])
    }
  })
}

function lectureDesks(f, w, d, subject, rnd, side) {
  const digital = subject === 'digital'
  const deskW = w * 0.5 - 1.566
  const gap = w * 0.5 - 0.875 - deskW * 0.5
  const n = side || d < 7.938 ? 2 : 3
  // Keep the middle clear across the entire room. With side glazing on
  // the fifth level the main approach is between the two desk banks.
  const near = side ? 1.213 : Math.min(2.748, d * 0.5 - (f.room.id === 'a2-class' ? 2.418 : 2.047))
  const far = side ? -1.464 : -d * 0.5 + 2.347
  sequence(far, near, n, (z, i) => {
    for (const s of [-1, 1]) row(f.at(s * gap, z), deskW, subject, rnd, i === 0)
  })
  if (!digital)
    instructor(
      f.at(-w * 0.5 + 0.913, -d * 0.5 + (side ? 1.367 : f.room.id === 'a4-classroom-9' ? 1.351 : 1.228)),
    )
}

function seminar(f, w, d) {
  for (const sign of [-1, 1]) {
    const t = f.at(sign * w * 0.173, -0.239, sign * half)
    const l = d - 3.854
    table(t, l, 0.803, 0.749, deskTop)
    sequence(-l * 0.5 + 0.55, l * 0.5 - 0.55, 4, (x, i) => {
      chair(t.at(x, 0.626, Math.PI + 0.057 * i), navy, 'dark')
      notes(t.at(x, 0.105, 0.024 * i, 0.749))
      if (i % 2 === 1) book(t.at(x + 0.264, 0.031, 0.081, 0.749), 0.209, i === 3 ? clay : teal)
    })
  }
  instructor(f.at(-0.312, -d * 0.5 + 1.118))
}

// Grouped desks leave a continuous cross-aisle for seminars and projects.
function clusters(f, w, d, rnd) {
  const colors = [navy, teal, clay, '#637442']
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const t = f.at(i * w * 0.226, j * d * 0.18)
      table(t, 1.729, 1.038, 0.749, deskTop)
      for (const a of [-1, 1])
        for (const b of [-1, 1]) {
          const place = t.at(0.439 * a, b * 0.753, b > 0 ? Math.PI : 0)
          chair(place.at(0, 0, rnd() * 0.124 - 0.062), navy, 'dark')
          const q = place.at(0, 0.383, 0, 0.749)
          if (rnd() > 0.521) book(q.at(0.105, 0.034, 0.126), 0.193, colors[Math.floor(rnd() * 4)])
          else notes(q.at(-0.072, 0.029, 0.079))
        }
      pencils(t.at(0, 0.011, 0, 0.749), i === j ? teal : navy)
    }
}

function digitalGallery(f, w, d) {
  const sample = f.at(-w * 0.5 + 0.133, -0.165, half)
  for (let k = 0; k < 4; k++) canvasStudy(sample.at((k - 1.5) * 1.61, 0, 0, 1.688), 1.29, k, true)
  const rear = f.at(w * 0.5 - 0.388, 0.041, -half)
  cabinet(rear, 4.827, 0.451, 0.862)
  // Printed hue and value swatches opposite the drawing stations.
  const tones = ['#843c44', '#a75b39', '#bf9341', '#8c9a5a', '#4c8b76', '#42868c', '#365480', '#483960']
  const swatches = rear.at(0, -0.223, 0, 1.712)
  swatches.box(0, 0, 0, 2.932, 1.081, 0.045, paper)
  for (const [i, c] of tones.entries()) {
    const x = (i - 3.5) * 0.34
    swatches.box(x, 0.082, 0.024, 0.304, 0.617, 0.008, c)
    swatches.box(
      x,
      -0.309,
      0.024,
      0.304,
      0.133,
      0.008,
      ['#d3909b', '#da9a7d', '#e5cc8d', '#bec790', '#87b2a5', '#98c4c9', '#88a0c8', '#9587ab'][i],
    )
  }
  swatches.block(0, 0, 2.932, 0.058, 0.548, 0, -0.548)
  for (let k = -2; k <= 2; k++) {
    const t = rear.at(k * 0.884, 0, 0, 0.862)
    t.box(0, 0.026, 0, 0.506, 0.052, 0.329, k % 2 ? navy : graphite)
    t.box(0, 0.054, 0, 0.417, 0.008, 0.3, k % 2 ? paper : deskTop)
  }
  planter(f.at(-w * 0.5 + 0.635, d * 0.5 - 0.656), 1.271)
}

// The western pair shares a folding wall. The pocket, ceiling rail
// and a short folded stack leave a generous break between classes.
function partition(f, d, H) {
  f.box(0, H - 0.067, 0, 0.179, 0.134, d - 0.088, 'metal #a59f97')
  f.box(0, H - 0.137, 0, 0.054, 0.018, d - 0.09, ink)
  const h = H - 0.205
  for (const [back, end] of [
    [-d / 2 + 0.148, -1.289],
    [2.13, d / 2 - 0.134],
  ]) {
    const n = Math.max(1, Math.round((end - back) / 0.127)),
      pitch = (end - back) / n
    for (let i = 0; i < n; i++) {
      const z = back + pitch * (i + 0.5),
        a = (i % 2 ? 1 : -1) * Math.acos(pitch / 0.33)
      f.cyl(0, H - 0.156, z, 0.022, 0.038, steel)
      f.box(0, h / 2 + 0.037, z, 0.041, h, 0.328, i % 2 ? 'fabric #bbb7ab' : 'fabric #dad4c7', a)
      f.cyl(i % 2 ? 0.148 : -0.148, h / 2 + 0.036, z + pitch * 0.47, 0.033, h, steel)
    }
    f.block(0, (back + end) / 2, 0.352, end - back, h)
  }
}

function pairedClasses(f, w, d, H, rnd) {
  const english = f.room.id === 'a3-classroom-3'
  board(f.at(english ? 0.081 : 0.216, -d / 2 + 0.202), 4.674)
  if (english) {
    clusters(f, w, d, rnd)
    stacks(f.at(-1.385, d / 2 - 0.319, Math.PI), 3.244, 1.071, 3)
    pinboard(f.at(w / 2 - 0.187, -0.115, -half), 2.782)
    f.target(2.856, 2.478, -2.585, 0.259)
  } else {
    partition(f.at(w / 2, 0), d, H)
    for (const col of [-1, 1]) {
      for (const z of [-0.756, 1.106]) row(f.at(col * 1.875 - 0.184, z), 2.341, 'classroom', rnd, z < 0)
    }
    instructor(f.at(-w / 2 + 1.047, -d / 2 + 1.287))
    stacks(f.at(-1.188, d / 2 - 0.318, Math.PI), 2.971, 1.253, 3)
    pinboard(f.at(-w / 2 + 0.19, 0.524, half), 2.288)
    f.target(2.969, 2.199, -2.496, 0.224)
  }
}

function languages(f, w, d, rnd) {
  const japanese = f.room.id === 'a3-japanese'
  if (japanese) {
    // A long classroom between two banks of windows. Front desks for
    // instruction, with a round-table conversation area at the opposite end.
    const study = f.at(3.817, 0)
    board(study.at(-0.121, -d / 2 + 0.217), 4.542)
    instructor(study.at(-2.794, -d / 2 + 1.516))
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++)
        row(study.at(s * 1.956, -1.789 + k * 1.915), 2.518, 'language', rnd, k === 0)
    for (const z of [-1.626, 1.626]) {
      const t = f.at(-3.859, z)
      table(t, 1.66, 1.66, 0.745, deskTop, true)
      for (let i = 0; i < 4; i++) {
        const q = t.at(0, 0, i * half + 0.529)
        chair(q.at(0, 1.069, Math.PI + 0.003 * i), i % 2 ? '#415968' : '#475451', 'dark')
        if (i === 1) book(q.at(0, 0.566, 0.106, 0.746), 0.192, navy)
        else notes(q.at(-0.071, 0.512, -0.067 * i, 0.746))
      }
      canvasStudy(f.at(-w / 2 + 0.176, z, half, 1.646), 1.37, z > 0 ? 1 : 2, true)
    }
    stacks(f.at(-w / 2 + 0.338, -0.426, half), 3.624, 1.168, 3)
    pinboard(f.at(2.148, d / 2 - 0.189, Math.PI), 1.795)
    f.target(-0.946, d / 2 - 0.692, 2.716, 0.202)
    return
  }
  const spanish = f.room.id === 'a3-language-0'
  board(f.at(spanish ? 0.011 : -0.228, -d / 2 + 0.205), 4.284)
  const side = spanish ? 1 : -1
  pinboard(f.at(side * (w / 2 - 0.191), -0.126, -side * half), 2.777)
  if (spanish) seminar(f, w, d)
  else lectureDesks(f, w, d, 'language', rnd, false)
  const shelves = f.at(side * 1.327, d / 2 - 0.326, Math.PI)
  stacks(shelves, 2.479, 1.219, 3)
  canvasStudy(shelves.at(0, -0.136, 0, 1.867), 1.347, spanish ? 2 : 3, true)
  if (spanish) planter(f.at(side * (w / 2 - 0.649), d / 2 - 0.628), 1.238)
  f.target(-side * (w / 2 - (spanish ? 2.101 : 1.151)), d / 2 - 0.902, Math.PI - side * 0.523, 0.221)
}

// AB 2105A. Retain the long acoustical enclosure of the former board
// room, with movable paired desks for the classes listed here in 2026.
function writing(f, w, d, H, rnd) {
  board(f.at(0, -d / 2 + 0.202), 4.63)
  instructor(f.at(-2.876, -d / 2 + 1.238))
  for (const s of [-1, 1]) {
    for (const z of [-1.734, 0.219, 2.147]) row(f.at(s * 1.725, z), 1.998, 'classroom', rnd, z < 0)
    const g = f.at(s * (w / 2 - 0.206), -2.94, -s * half)
    g.box(0, H - 0.534, 0.188, 0.301, 0.584, 0.295, ink, 0, 0.284)
    g.box(0, H - 0.581, 0.337, 0.244, 0.517, 0.033, 'fabric #373e40', 0, 0.284)
    g.beam([0, H - 0.312, -0.14], [0, H - 0.312, 0.176], 0.063, steel)
  }
  stacks(f.at(-1.928, d / 2 - 0.327, Math.PI), 2.697, 1.183, 3)
  pinboard(f.at(w / 2 - 0.19, -0.487, -half), 2.615)
  canvasStudy(f.at(0.993, d / 2 - 0.193, Math.PI, 1.729), 1.628, 1, true)
  f.target(0.014, d / 2 - 0.892, 3.015, 0.191)
}

// The five teaching rooms have different door positions and glazing.
// Build banks of desks from the usable sides of their central aisles.
function upperMath(f, w, d, H, rnd) {
  const id = f.room.id
  if (id === 'a5-stats') {
    // The narrow multipurpose classroom has windows at both ends.
    // Use the long solid partition for the interactive display.
    const wall = f.at(-w / 2 + 0.187, -2.099, half)
    projection(wall, H)
    board(wall.at(-2.964, 0), 3.164, 1.202)
    for (const z of [-3.961, -1.616, 0.729, 3.074]) {
      const q = f.at(0.593, z, half)
      row(q, 2.036, 'math', rnd, z < 0)
    }
    stacks(f.at(0.323, d / 2 - 0.316, Math.PI), 2.136, 0.905, 2)
    f.target(0.172, 4.386, 3.368, 0.226)
    return
  }
  const hilbert = id === 'a5-math-1',
    germain = id === 'a5-math-7',
    fisher = id === 'a5-math-9'
  const q = f.at(0, 0, fisher || germain ? -half : half)
  const entrance = fisher ? -4.479 : germain ? -1.13 : hilbert ? 4.19 : -3.23
  const width = d,
    depth = w
  const wall = q.at(id === 'a5-math-5' ? 1.186 : -0.066, -depth / 2 + 0.208)
  mathWall(wall, Math.min(6.964, width), H)
  const narrow = width < 7.2
  const rows = fisher || germain ? 4 : 3
  const spacing = narrow ? 1.446 : 1.971
  const deskWidth = narrow ? 1.772 : 2.539
  sequence(-depth / 2 + 2.654, depth / 2 - 1.998, rows, (z, i) => {
    for (const side of [-1, 1]) row(q.at(spacing * side, z), deskWidth, 'math', rnd, i === 0)
  })
  instructor(q.at(narrow ? -2.283 : 2.772, -depth / 2 + (narrow ? 1.168 : 1.563)))
  if (hilbert) {
    // Return behind the stair, leading to the wider window end.
    const g = f.at(2.021, d / 2 + 2.139, Math.PI)
    stacks(g, 3.738, 1.368, 4)
    canvasStudy(g.at(0.469, -0.147, 0, 1.966), 1.191, 2, true)
    pinboard(f.at(w / 2 - 0.181, 1.205, -half), 2.119)
    f.target(entrance, -1.292, -1.312, 0.208)
  } else if (germain) {
    stacks(q.at(-1.662, depth / 2 - 0.315, Math.PI), 3.628, 0.954, 2)
    pinboard(q.at(1.472, depth / 2 - 0.197, Math.PI), 2.611)
    planter(q.at(-3.77, depth / 2 - 0.584), 1.144)
    q.target(3.699, entrance, -2.403, 0.225)
  } else if (fisher) {
    stacks(q.at(width / 2 - 0.316, 0.993, -half), 3.865, 1.106, 3)
    pinboard(q.at(width / 2 - 0.188, 0.953, -half), 2.557)
    q.target(2.363, entrance, -0.646, 0.225)
  } else {
    const screen = f.at(w / 2, -1.236)
    partition(screen, 6.488, H)
    stacks(q.at(-3.188, depth / 2 - 0.319, Math.PI), 1.877, 1.049, 3)
    q.target(-3.701, entrance, 0.617, 0.209)
  }
}

export function classroom(f, w, d, H) {
  const { name, kind, id } = f.room
  const rnd = seed(id)
  if (kind === 'math' && id.startsWith('a5-')) return upperMath(f, w, d, H, rnd)
  if (id === 'a3-classroom-1' || id === 'a3-classroom-3') return pairedClasses(f, w, d, H, rnd)
  if (id === 'a1-writing') return writing(f, w, d, H, rnd)
  if (kind === 'language' && id.startsWith('a3-')) return languages(f, w, d, rnd)
  const digital = kind === 'digital',
    math = kind === 'math' || name.includes('Mathematics')
  // Face a solid side wall in the rooms with continuous ribbon windows.
  const side = math || name === 'World history' || name === 'Environmental science'
  const sign = id.endsWith('-0') || name === 'World history' || (math && id.endsWith('-7')) ? -1 : 1
  const q = side ? f.at(0, 0, sign * half) : f
  const width = side ? d : w,
    depth = side ? w : d
  let wall = q.at(id === 'a4-classroom-7' ? 1.78 : 0, -depth * 0.5 + (id.startsWith('a4-') ? 0.208 : 0.142))
  if (id === 'bay') wall = boardStand(wall.at(0, 0.063), 4.263)
  if (id === 'a2-class') wall = q.at(0.202, -depth * 0.5 + 0.215)
  if (['a4-classroom-0', 'a4-classroom-9'].includes(id)) {
    // Board and speakers share the solid pier between the paired
    // windows. The two rooms face in opposite directions.
    wall = wall.at(id === 'a4-classroom-0' ? 0.484 : -0.484, 0)
    projector(wall, H)
  }
  if (math) mathWall(wall, width, H)
  else if (digital) graphicsDisplay(wall.at(0, 0, 0, 1.562), 3.113, 2)
  else if (side) {
    board(wall.at(-0.997, 0), 3.771)
    pinboard(wall.at(Math.min(width / 2 - 1.328, 2.432), 0), Math.min(2.177, width * 0.245))
  } else board(wall.at(-sign * 0.035, 0), id === 'a2-class' ? 3.034 : 3.614)
  if (digital) digitalGallery(q, width, depth)
  else {
    if (side && !math) {
      for (const x of [-1, 1])
        canvasStudy(f.at(x * 0.868, -d * 0.5 + 0.153, 0, 1.565), 1.312, x < 0 ? 3 : 0, true)
    }
    if (!side && id !== 'bay') {
      pinboard(q.at(-sign * (width * 0.5 - 0.179), -0.077, sign * half))
      // The west side of 2402 steps back past the elevator. Register
      // both frames on that stretch, beyond the corner of the core.
      const recess = id === 'a4-classroom-7'
      const gallery = recess
        ? frame(f.model, f.room.x0 + 0.169, 5.6295, half, 0, f.room)
        : q.at(sign * (width * 0.5 - 0.169), 0, -sign * half)
      const offset = id === 'a4-classroom-0' ? -0.272 : id === 'a4-classroom-9' ? 0.224 : 0
      for (const s of [-1, 1])
        canvasStudy(
          gallery.at(s * 0.823 + offset, 0, 0, 1.638),
          1.223,
          s < 0 ? 2 : kind === 'language' ? 3 : 0,
          true,
        )
    }
    const sideEntry = !side && (id.endsWith('-0') || id.endsWith('-5') || id.endsWith('-2'))
    const library = q.at(
      id === 'a2-class' ? -1.822 : sideEntry ? (id.endsWith('-2') ? 1.494 : -0.449) : width * 0.5 - 1.492,
      depth * 0.5 - 0.312,
      Math.PI,
    )
    stacks(library, 2.087, math ? 0.933 : 1.16, math ? 2 : 3)
    if (!math) canvasStudy(library.at(0, -0.137, 0, 1.903), 1.412, kind === 'language' ? 1 : 3, true)
    if (!['a2-class', 'a4-classroom-9', 'a4-classroom-7'].includes(id))
      planter(q.at(-width * 0.5 + 0.624, depth * 0.5 - 0.668), 1.151, id)
  }
  if (name === 'English seminar' || name === 'Languages') seminar(q, width, depth)
  else if (name === 'Humanities' || (name === 'Science classroom' && id.endsWith('-9')))
    clusters(q, width, depth, rnd)
  else lectureDesks(q, width, depth, math ? 'math' : kind, rnd, side)
  if (digital) {
    wall.box(0, 1.562, -0.056, 2.983, 1.568, 0.085, ink)
    wall.block(0, 0, 3.147, 0.057, 2.478, 0, 0.673)
  }
  f.target(
    digital ? -0.236 : 0.027,
    d * 0.5 - 0.796,
    Math.PI + (side ? sign * 0.585 : digital ? -0.208 : 0.123),
    digital ? 0.224 : 0.245,
  )
}
