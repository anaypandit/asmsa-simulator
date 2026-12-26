import { boardStand } from './furniture.js'
import { half, seed, sequence } from './model.js'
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

function projection(f, H) {
  const w = 2.09,
    h = 1.176,
    stats = f.room.name === 'Statistics'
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

function laptop(f, active) {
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
  const near = side ? 1.213 : Math.min(2.748, d * 0.5 - 2.047)
  const far = side ? -1.464 : -d * 0.5 + 2.347
  sequence(far, near, n, (z, i) => {
    for (const s of [-1, 1]) row(f.at(s * gap, z), deskW, subject, rnd, i === 0)
  })
  if (!digital) instructor(f.at(-w * 0.5 + 0.913, -d * 0.5 + (side ? 1.367 : 1.228)))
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

export function classroom(f, w, d, H) {
  const { name, kind, id } = f.room
  const rnd = seed(id)
  const digital = kind === 'digital',
    math = kind === 'math' || name.includes('Mathematics')
  // Face a solid side wall in the rooms with continuous ribbon windows.
  const side = math || name === 'World history' || name === 'Environmental science'
  const sign = id.endsWith('-0') || name === 'World history' || (math && id.endsWith('-7')) ? -1 : 1
  const q = side ? f.at(0, 0, sign * half) : f
  const width = side ? d : w,
    depth = side ? w : d
  let wall = q.at(0, -depth * 0.5 + 0.142)
  if (id === 'bay') wall = boardStand(wall, 4.263)
  if (math) mathWall(wall, width, H)
  else if (digital) graphicsDisplay(wall.at(0, 0, 0, 1.562), 3.113, 2)
  else if (side) {
    board(wall.at(-0.997, 0), 3.771)
    pinboard(wall.at(Math.min(width / 2 - 1.328, 2.432), 0), Math.min(2.177, width * 0.245))
  } else board(wall.at(-sign * 0.035, 0), 3.614)
  if (digital) digitalGallery(q, width, depth)
  else {
    if (side && !math) {
      for (const x of [-1, 1])
        canvasStudy(f.at(x * 0.868, -d * 0.5 + 0.153, 0, 1.565), 1.312, x < 0 ? 3 : 0, true)
    }
    if (!side && id !== 'bay') {
      pinboard(q.at(-sign * (width * 0.5 - 0.136), -0.077, sign * half))
      const gallery = q.at(sign * (width * 0.5 - 0.136), 0, -sign * half)
      for (const s of [-1, 1])
        canvasStudy(
          gallery.at(s * 0.823, 0, 0, 1.638),
          1.223,
          s < 0 ? 2 : kind === 'language' ? 3 : 0,
          true,
        )
    }
    const sideEntry = !side && (id.endsWith('-0') || id.endsWith('-5') || id.endsWith('-2'))
    const library = q.at(
      sideEntry ? (id.endsWith('-2') ? 1.494 : -0.449) : width * 0.5 - 1.492,
      depth * 0.5 - 0.312,
      Math.PI,
    )
    stacks(library, 2.087, math ? 0.933 : 1.16, math ? 2 : 3)
    if (!math) canvasStudy(library.at(0, -0.137, 0, 1.903), 1.412, kind === 'language' ? 1 : 3, true)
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
