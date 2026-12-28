import { shirt, postcard, cap, effects } from './selig-details.js'
import { cotton, stripes } from './suite-prints.js'
import { shower, toilet } from './bath-fixtures.js'
import { frame, half, sequence, seed } from './model.js'
import { book, cup, ink, navy, moss, paper, steel, print, planter } from './furniture.js'

const espresso = 'oak #382f2b',
  dark = 'oak #211e1e',
  edge = 'oak #4a3c34'
const covers = ['#636e64', '#283646', '#51616e', '#7a5649', '#354646', '#4e5667']
const jackets = [navy, moss, '#925340', '#295a65', '#d0a857', '#594d44']
function constellation(g, W, H) {
  const random = seed('constellation')
  for (let i = 0; i < 61; i++) {
    const x = (0.05 + random() * 0.9) * W,
      y = (0.05 + random() * 0.9) * H
    const r = i % 3 ? 1 : 2.2
    g.fillStyle = i % 5 ? '#b5cccb' : '#dcd7a9'
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
    if (i % 3 === 0) {
      g.strokeStyle = '#829d9c'
      g.lineWidth = 0.87
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + W * 0.043, y - H * 0.024)
      g.lineTo(x + W * 0.075, y + H * 0.017)
      g.stroke()
    }
  }
}
function art(g, W, H) {
  const rnd = seed('summit')
  g.fillStyle = '#dbdfda'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#305269'
  g.fillRect(0.041 * W, 0.031 * H, 0.918 * W, 0.828 * H)
  g.save()
  g.translate(0.504 * W, 0.453 * H)
  g.rotate(-0.28)
  for (let i = 0; i < 6; i++) {
    g.beginPath()
    g.ellipse(0, 0, (0.141 + i * 0.043) * W, (0.093 + i * 0.016) * H, i * 0.391, 0, 2 * Math.PI)
    g.strokeStyle = i % 2 ? '#ced8c8' : '#83bfc4'
    g.lineWidth = 2
    g.stroke()
  }
  for (let i = 0; i < 13; i++) {
    const a = rnd() * Math.PI * 2,
      r = W * (0.095 + 0.238 * rnd())
    g.fillStyle = i % 2 ? '#e5d196' : '#78acb4'
    g.beginPath()
    g.arc(Math.cos(a) * r, Math.sin(a) * r, 0.021 * W, 0, Math.PI * 2)
    g.fill()
  }
  g.restore()
  g.fillStyle = '#275064'
  for (let i = 0; i < 3; i++)
    g.fillRect(0.058 * W, (0.889 + i * 0.026) * H, (0.39 + 0.19 * rnd()) * W, 0.011 * H)
}
function drawer(q) {
  q.box(0, 0, 0, 0.758, 0.234, 0.027, espresso)
  // The handhold is a scallop in the top edge of each drawer front.
  const arc = Array.from({ length: 11 }, (_, i) => [
    (i - 5) * 0.029,
    0.116 - 0.032 * Math.sin((i * Math.PI) / 10) ** 2,
    0.016,
  ])
  q.poly(arc, '#131114')
  q.box(0, -0.118, 0.014, 0.744, 0.005, 0.003, edge)
}
function bed(f, variant, corner = false) {
  const cover = corner ? 'fabric #262729' : 'fabric ' + covers[variant],
    accent = corner ? 'fabric #45473b' : 'fabric ' + jackets[(variant + 2) % jackets.length]
  f.box(0, 0.598, 0, 2.061, 0.067, 0.98, dark)
  for (const s of [-1, 1]) {
    const x = s * 1.034
    for (const z of [-0.469, 0.469]) f.box(x, 0.483, z, 0.053, 0.966, 0.055, ink)
    for (const y of [0.185, 0.367, 0.524]) f.box(x, y, 0, 0.042, 0.046, 0.881, dark)
    const q = f.at(-0.192 + s * 0.394, 0.043)
    q.box(0, 0.285, 0, 0.781, 0.527, 0.846, dark)
    for (const h of [0.163, 0.412]) drawer(q.at(0, 0.427, 0, h))
  }
  const c = f.at(0.795, 0.053)
  c.box(0, 0.286, -0.386, 0.37, 0.507, 0.021, dark)
  for (const x of [-0.192, 0.192]) c.box(x, 0.284, 0, 0.021, 0.527, 0.82, dark)
  for (const y of [0.042, 0.284, 0.542]) c.box(0, y, 0, 0.388, 0.028, 0.813, espresso)
  if (variant !== 0) {
    c.soft(0.006, 0.153, 0.197, 0.316, 0.177, 0.398, 'fabric #796d61')
    c.box(0.006, 0.171, 0.396, 0.122, 0.042, 0.011, dark)
    for (let i = 0; i < 3; i++)
      book(
        c.at(i * 0.023 - 0.043, 0.228, -half + 0.081 * i, 0.301 + i * 0.042),
        0.217,
        jackets[(variant + i) % 6],
        0.037,
        0.299,
      )
  }
  const bare = !variant && !corner
  f.block(0, 0, 2.12, 1.01, bare ? 0.822 : 0.896)
  f.shade(0, 0.044, 2.155, 1.033, 0.774)
  f.soft(0, 0.727, 0.003, 2.002, 0.195, 0.961, bare ? 'glaze #b2b8bf' : 'fabric #dad8cb')
  if (bare) {
    // A few unstyled examples show the original bed frame, mattress,
    // paired drawer chests and open end shelving in the contractor view.
    for (const y of [0.658, 0.801])
      for (const s of [-1, 1]) {
        f.rod([-0.93, y, 0.003 + s * 0.48], [0.93, y, 0.003 + s * 0.48], 0.009, '#dadbdc')
        f.rod([s, y, -0.415], [s, y, 0.415], 0.009, '#dadbdc')
      }
    f.box(0.676, 0.723, 0.486, 0.128, 0.079, 0.004, '#ecece8')
    return
  }
  f.soft(0, 0.781, 0.006, 2.008, 0.106, 0.968, cover)
  f.soft(-0.269, 0.817, 0.002, 1.45, 0.09, 0.934, cover)
  const tone = corner ? '#292928' : covers[variant]
  const pattern = corner ? planets : variant === 1 || variant === 4 ? constellation : null
  f.panel(
    -0.25,
    0.878,
    0,
    1.003,
    1.533,
    'selig-bedding-' + tone,
    (g, w, h) => cotton(g, w, h, tone, pattern),
    -half,
    -half,
    false,
    'quilt',
  )
  f.soft(0.401, 0.851, 0, 0.192, 0.093, 0.973, corner ? 'fabric #43413e' : 'fabric #d5d3ca')
  f.pillow(
    0.743,
    0.901,
    -0.017,
    0.465,
    0.186,
    0.727,
    corner ? 'fabric #494739' : 'fabric #dedacf',
    0.027,
    0.009,
    -0.183,
  )
  f.pillow(0.817, 0.994, -0.213, 0.233, 0.352, 0.413, accent, 0.059, -0.065, -0.369)
  if (corner) {
    cap(f.at(-0.638, 0.171, 0.073, 0.887))
    f.pillow(0.672, 0.997, 0.083, 0.332, 0.264, 0.359, 'fabric #d5cfc8', 0.069, -0.117, -0.286)
    f.pillow(0.589, 0.971, 0.227, 0.259, 0.245, 0.265, accent, 0.154, -0.071, -0.128)
  } else if (variant !== 0) {
    // A folded blanket wraps over the exposed edge of the mattress.
    f.soft(-0.719, 0.91, 0.005, 0.43, 0.046, 0.923, accent)
    f.panel(
      -0.719,
      0.949,
      0,
      1.016,
      0.449,
      'selig-foot-' + variant,
      (g, w, h) => cotton(g, w, h, jackets[(variant + 2) % jackets.length], stripes),
      -half,
      -half,
      false,
      'throw',
    )
  }
}
function desk(q, variant, width = 1.259) {
  q.box(0, 0.739, 0, width, 0.057, 0.657, espresso)
  q.box(0, 0.637, -0.302, width, 0.189, 0.048, dark)
  q.box(0, 1.119, -0.316, width, 0.702, 0.032, dark)
  q.box(0, 1.394, -0.153, width, 0.039, 0.341, espresso)
  for (const s of [-1, 1]) {
    const x = s * (width / 2 - 0.0215)
    q.box(x, 1.135, -0.154, 0.033, 0.749, 0.348, espresso)
    q.box(x, 0.646, -0.004, 0.033, 0.163, 0.619, espresso)
    for (const z of [-0.291, 0.291]) q.box(x, 0.293, z, 0.029, 0.577, 0.029, ink)
    q.box(x, 0.046, 0, 0.032, 0.032, 0.613, ink)
  }
  q.box(0, 0.066, -0.27, width, 0.032, 0.035, ink)
  if (variant) q.box(0, 1.368, -0.018, 0.689, 0.012, 0.022, 'glow #ffefc8')
  q.block(0, 0, width, 0.641, 1.494)
  const chair = q.at(0.046, width < 1 ? 0.545 : 0.483, 0.039)
  chair.soft(0, 0.459, 0, 0.463, 0.092, 0.447, 'fabric #7f7d72', 0, -0.041)
  chair.soft(0, 0.785, 0.223, 0.457, 0.384, 0.076, 'fabric #89877c', 0, 0.154)
  for (const x of [-0.193, 0.193]) {
    for (const s of [-1, 1]) chair.rod([x, 0.025, s * 0.238], [x, 0.438, s * 0.17], 0.024, ink)
    chair.rod([x, 0.423, 0.143], [x, 0.854, 0.267], 0.023, ink)
  }
  chair.shade(0, 0, 0.507, 0.512, 0.363)
  chair.block(0, 0, 0.466, 0.409, 0.963)
  if (width < 1) {
    chair.panel(0, 0.697, 0.253, 0.484, 0.652, 'selig-shirt', shirt, 0, 0, false, 'shirt')
    for (const s of [-1, 1]) {
      chair.pillow(0.225 * s, 0.763, 0.253, 0.124, 0.377, 0.196, 'fabric #44455e', 0.025, 0.13, 0.155 * s)
      chair.soft(
        0.24 * s,
        0.543,
        0.244,
        0.101,
        0.332,
        0.113,
        'fabric #3e415d',
        0.105 * s,
        0.042,
        -0.023 * s,
      )
    }
  }
  if (!variant) return
  // A laptop, a short row of books and a pencil pot are invented props.
  q.box(0, 0.787, 0.068, 0.375, 0.019, 0.258, 'metal #aaa9a6')
  q.box(0, 0.799, 0.031, 0.347, 0.005, 0.133, ink)
  q.box(0, 0.799, 0.148, 0.114, 0.004, 0.073, '#888d8e')
  q.soft(0, 0.908, -0.084, 0.369, 0.239, 0.016, ink, 0, -0.21)
  q.box(0, 0.908, -0.072, 0.347, 0.214, 0.006, '#374456', 0, -0.21)
  for (let k = 0; k < 6; k++) {
    const y = 0.956 - 0.018 * k
    q.box(
      -0.071 + (k % 3) * 0.011,
      y,
      -0.065 - (y - 0.908) * 0.214,
      0.099 + 0.022 * (k % 3),
      0.007,
      0.004,
      k % 2 ? '#a8bbc1' : '#d3c48d',
      0,
      -0.21,
    )
  }
  for (let i = 0; i < 6; i++) {
    const h = 0.209 + ((i * 3) % 5) * 0.016
    const x = 0.0735 - width / 2 + 0.039 * i
    q.box(x, 1.416 + h * 0.5, -0.164, 0.036, h, 0.189, jackets[(variant + i) % 6])
    q.box(x, 1.467, -0.068, 0.028, 0.014, 0.006, paper)
  }
  book(q.at(width / 2 - 0.213, 0.087, 0.159, 0.768), 0.229, jackets[variant])
  const pot = q.at(0.175 - width / 2, -0.071, 0, 0.768)
  pot.cyl(0, 0.064, 0, 0.106, 0.128, 'metal #6b7f7b')
  pot.cyl(0, 0.129, 0, 0.094, 0.004, ink)
  for (let i = 0; i < 4; i++)
    pot.rod([0, 0.117, 0], [i * 0.026 - 0.039, 0.2 + (i % 2) * 0.044, 0.013], 0.008, jackets[(i + 2) % 6])
}
function wardrobe(f) {
  f.box(0, 1.008, 0, 0.879, 1.971, 0.495, dark)
  for (const s of [-1, 1]) {
    f.box(s * 0.216, 1.033, 0.251, 0.423, 1.907, 0.039, espresso)
    f.cyl(s * 0.048, 1.029, 0.291, 0.018, 0.198, steel)
  }
  f.block(0, 0, 0.879, 0.539, 1.986)
}
function fridge(q, variant) {
  q.soft(0, 0.448, 0, 0.551, 0.874, 0.535, ink)
  q.box(0, 0.453, 0.251, 0.545, 0.822, 0.051, 'metal #777b7b')
  q.box(0, 0.747, 0.28, 0.546, 0.016, 0.023, ink)
  q.box(0.187, 0.714, 0.282, 0.083, 0.021, 0.008, steel)
  if (q.room.id === 'h2n7') q.panel(-0.127, 0.543, 0.293, 0.206, 0.19, 'selig-mountain', postcard)
  else
    q.panel(-0.101, 0.615, 0.281, 0.183, 0.126, 'selig-fridge-card', (g, W, H) => {
      g.fillStyle = '#e4dfcc'
      g.fillRect(0, 0, W, H)
      for (let k = 0; k < 7; k++) {
        g.fillStyle = k % 2 ? '#9fc0c5' : '#305674'
        g.fillRect(W * 0.103, H * (0.14 + k * 0.105), W * (0.76 - (k % 3) * 0.092), 0.043 * H)
      }
    })
  if (q.room.id !== 'h2n7') q.ball(-0.087, 0.672, 0.287, 0.035, 0.035, 0.017, '#a1503f')
  q.block(0, 0, 0.558, 0.55, 0.872)
  if (variant % 2) cup(q.at(-0.102, 0.106, 0, 0.886), paper)
}
function guitar(f) {
  // Short A-frame support with two padded hooks under the sound box.
  for (const s of [-1, 1]) {
    f.rod([s * 0.101, 0.021, -0.141], [0, 0.479, -0.086], 0.02, ink)
    f.rod([s * 0.128, 0.018, -0.14], [s * 0.128, 0.018, 0.118], 0.019, ink)
    f.rod([s * 0.128, 0.018, 0.094], [s * 0.128, 0.071, 0.094], 0.018, ink)
  }
  f.soundBox(0, 0.286, 0, 0.362, 0.538, 0.112, 'oak #8b4c23')
  f.soundBox(0, 0.286, 0.051, 0.364, 0.539, 0.014, 'oak #efe0be')
  f.soundBox(0, 0.286, 0.059, 0.353, 0.531, 0.012, 'oak #e6ac60')
  f.box(0, 0.654, 0.005, 0.058, 0.507, 0.055, dark, 0, -0.052)
  f.box(0, 0.954, -0.009, 0.076, 0.146, 0.043, espresso)
  for (const s of [-1, 1])
    for (const y of [0.915, 0.958, 0.991]) f.cyl(s * 0.049, y, -0.014, 0.017, 0.026, steel)
  for (const [z, diameter, tone] of [
    [0.065, 0.116, espresso],
    [0.068, 0.111, '#e6ce9d'],
    [0.069, 0.1, '#332722'],
    [0.071, 0.092, '#211a19'],
  ])
    f.cylinder(0, 0.378, z, diameter, 0.005, diameter, tone, 0, half)
  f.box(0, 0.159, 0.079, 0.158, 0.022, 0.013, espresso)
  for (let i = 1; i < 11; i++) {
    const y = 0.851 - 0.389 * (1 - Math.pow(0.891, i))
    f.box(0, y, 0.039 - (y - 0.52) * 0.055, 0.055, 0.004, 0.004, steel)
  }
  for (const i of [-5, -3, -1, 1, 3, 5]) {
    const x = 0.0045 * i
    f.ball(x * 1.37, 0.159, 0.089, 0.008, 0.008, 0.008, paper)
    f.beam([x * 1.37, 0.16, 0.093], [x * 0.811, 0.907, 0.033], 0.0016, 'metal #d6d3c4')
    f.beam(
      [x * 0.811, 0.907, 0.033],
      [Math.sign(i) * 0.043, 0.913 + 0.019 * (5 - Math.abs(i)), 0.014],
      0.0015,
      steel,
    )
  }
  f.block(0, 0, 0.364, 0.274, 1.058)
}
function stringLights(g, length, warm) {
  for (let i = 0; i < 24; i++) {
    const point = (j) => [
      length * (j / 24 - 0.5),
      2.382 - 0.154 * Math.abs(Math.sin((j * Math.PI) / 12)),
      0.025,
    ]
    g.beam(point(i), point(i + 1), 0.007, '#7e7e6b')
    const [x, y, z] = point(i)
    g.ball(x, y - 0.014, z, 0.031, 0.036, 0.028, warm ? 'glow #ffdda1' : 'glow #adfff8')
  }
}

function planets(g, W, H) {
  const rnd = seed('orbit quilt')
  const across = 12,
    rows = Math.ceil((across * H) / W)
  g.strokeStyle = '#b0b3af'
  g.lineWidth = H > W / 2 ? 1.426 : 1.111
  for (let i = 0; i < across * rows; i++) {
    const r = W * (0.012 + 0.014 * rnd())
    g.save()
    g.translate(
      (W * ((i % across) + 0.35 + 0.32 * rnd())) / across,
      (H * (Math.floor(i / across) + 0.37 + 0.29 * rnd())) / rows,
    )
    g.rotate(rnd() * 2.5 - 1.25)
    if (i % 7 === 0) {
      g.fillStyle = '#939d9a'
      g.fillRect(-r, 0, 2 * r, 1)
      g.fillRect(0, -r, 1, 2 * r)
      g.restore()
      continue
    }
    g.beginPath()
    g.arc(0, 0, r, 0, Math.PI * 2)
    g.stroke()
    g.beginPath()
    if (i % 3 === 0) g.ellipse(0, 0, 1.54 * r, 0.366 * r, 0, 0, Math.PI * 2)
    else
      for (const j of [-1, 1]) {
        g.moveTo(-0.879 * r, j * 0.419 * r)
        g.quadraticCurveTo(0, (j * 0.419 + 0.417) * r, 0.879 * r, j * 0.419 * r)
      }
    g.stroke()
    g.restore()
  }
}

// Original landscape studies and astronomy prints, with no resident
// names, photographs or exact personal artwork from the reference.
function collage(g, W, H) {
  const rnd = seed('hill prints')
  g.scale(W, H)
  let index = 0
  for (const [x, y, w, h] of [
    [0.023, 0.05, 0.353, 0.553],
    [0.413, 0.083, 0.165, 0.205],
    [0.634, 0.075, 0.152, 0.212],
    [0.838, 0.072, 0.141, 0.213],
    [0.481, 0.329, 0.418, 0.422],
    [0.058, 0.688, 0.168, 0.264],
    [0.255, 0.687, 0.202, 0.258],
  ]) {
    g.save()
    g.translate(x, y)
    g.scale(w, h)
    g.rotate(rnd() * 0.054 - 0.027)
    g.fillStyle = '#e1ded5'
    g.fillRect(0, 0, 1, 1)
    const gradient = g.createLinearGradient(0, 0, 0.3, 1)
    gradient.addColorStop(0, index % 2 ? '#322a43' : '#142e3d')
    gradient.addColorStop(0.49, index === 4 || index === 2 ? '#d2793d' : index % 2 ? '#52628e' : '#59a8b8')
    gradient.addColorStop(1, '#dfc6a4')
    g.fillStyle = gradient
    g.fillRect(0.023, 0.015, 0.954, 0.932)
    g.fillStyle = '#ffe5af'
    g.beginPath()
    g.ellipse(index % 2 ? 0.307 : 0.639, 0.324, 0.142, (0.142 * w) / h, 0, 0, 2 * Math.PI)
    g.fill()
    for (const [i, ink] of ['#69746c', '#335363', '#132f42'].entries()) {
      g.fillStyle = ink
      g.beginPath()
      g.moveTo(0.023, 0.947)
      for (let j = 0; j <= 24; j++)
        g.lineTo(
          0.023 + (0.954 * j) / 24,
          0.433 + 0.116 * i + 0.098 * Math.sin((0.272 + 0.057 * index) * j + i + index) + rnd() * 0.071,
        )
      g.lineTo(0.977, 0.947)
      g.closePath()
      g.fill()
    }
    g.fillStyle = '#bac7c3'
    g.fillRect(0.116, 0.806, 0.471, 0.019)
    g.fillRect(0.116, 0.854, 0.751, 0.008)
    if (index === 0 || index === 5) {
      g.save()
      g.translate(0.391, 0.405)
      g.scale(0.477 / 128, 0.519 / 160)
      art(g, 128, 160)
      g.restore()
    }
    index++
    g.restore()
    if (w > 0.3)
      for (const s of [0, 1]) {
        g.save()
        g.translate(x + w * s, y)
        g.rotate(s ? 0.567 : -0.567)
        g.fillStyle = '#3d7291'
        g.fillRect(-0.033, -0.011, 0.066, 0.022)
        g.restore()
      }
  }
}

function cornerWindow(f, win) {
  const q = frame(f.model, win.x, win.z, win.a, 0, f.room)
  // A deeper interior ledge leaves a little space for books and planters.
  const h = win.base + 0.019

  q.box(0, h - 0.026, 0.134, win.w + 0.087, 0.052, 0.273, 'stone #baaa8e')
  q.box(0, h + 0.031, 0.046, win.w, 0.062, 0.084, 'metal #393a39')
  q.box(0, win.head + 0.008, 0.131, win.w + 0.066, 0.074, 0.126, 'metal #575149')
  q.box(0, win.head - 0.021, 0.113, win.w - 0.051, 0.055, 0.026, 'fabric #dad8cf')
  q.box(0, win.head - 0.051, 0.119, win.w - 0.042, 0.014, 0.034, steel)
  const row = q.at(-win.w * 0.5 + 0.104, 0.188, 0, h)
  for (let i = 0; i < 4; i++) {
    const y = 0.173 + 0.029 * (i % 3)
    row.box(i * 0.042, y * 0.5, 0, 0.041, y, 0.142, jackets[(i + 1) % jackets.length])
    row.box(i * 0.042, y - 0.036, 0.073, 0.032, 0.008, 0.004, paper)
  }
  const pot = row.at(0.234, 0)
  pot.cyl(0, 0.041, 0, 0.102, 0.082, paper)
  pot.cyl(0, 0.083, 0, 0.097, 0.006, espresso)
  for (const s of [-1, 0, 1]) pot.ball(0.019 * s, 0.102, 0, 0.033, 0.062, 0.037, moss, 0, 0, -s * 0.649)
  const photo = q.at(0.412, 0.162, -0.086, h)
  photo.box(0, 0.069, 0, 0.113, 0.138, 0.031, dark)
  photo.panel(0, 0.071, 0.017, 0.098, 0.127, 'selig-atoms', art)
}

function coffee(q) {
  q.soft(0.072, 0.021, 0, 0.191, 0.042, 0.267, '#dddcd9')
  q.soft(0.072, 0.158, -0.078, 0.164, 0.297, 0.121, '#eeece6')
  q.soft(0.072, 0.267, 0.004, 0.187, 0.119, 0.219, paper)
  q.cyl(0.072, 0.326, 0, 0.154, 0.014, ink)
  q.cyl(0.072, 0.203, 0.076, 0.066, 0.029, ink)
  cup(q.at(0.061, 0.061, 0, 0.042), '#c0cbcb')
  const jar = q.at(-0.139, 0.073)
  jar.cyl(0, 0.064, 0, 0.094, 0.127, '#b2523a')
  for (const i of [-1, 0, 1]) {
    jar.rod([0, 0.098, 0], [i * 0.036, 0.249, 0], 0.009, 'oak #b48757')
    jar.ball(i * 0.036, 0.253, 0, 0.032, 0.056, 0.018, 'oak #c9a578', 0, 0, -i * 0.214)
  }
}

function dayBag(g) {
  const canvas = 'fabric #bd396e'
  for (const x of [-0.123, 0.123]) {
    g.rod([x, 0.027, -0.118], [x, 0.214, -0.158], 0.039, ink)
    g.rod([x, 0.214, -0.158], [x, 0.411, -0.093], 0.038, ink)
  }
  g.pillow(0, 0.235, 0, 0.386, 0.526, 0.261, ink)
  g.pillow(0, 0.234, 0.059, 0.332, 0.458, 0.184, canvas)
  g.pillow(0, 0.162, 0.13, 0.28, 0.278, 0.14, canvas)
  for (const s of [-1, 1]) {
    g.rod([0.135 * s, 0.021, 0.156], [0.125 * s, 0.297, 0.17], 0.023, ink)
    g.rod([0.125 * s, 0.297, 0.17], [0, 0.397, 0.136], 0.017, ink)
    g.pillow(0.171 * s, 0.096, 0.051, 0.091, 0.184, 0.217, ink)
    g.box(0.023 * s, 0.131, 0.199, 0.016, 0.192, 0.015, 'fabric #333035')
  }
  g.box(0, 0.295, 0.168, 0.066, 0.054, 0.009, 'oak #40282d')
  g.box(0, 0.295, 0.174, 0.027, 0.033, 0.006, 'oak #b9955f', 0, 0, 0.79)
  g.rod([-0.056, 0.443, 0], [0, 0.489, 0], 0.023, ink)
  g.rod([0.056, 0.443, 0], [0, 0.489, 0], 0.023, ink)
  g.shade(0, 0.014, 0.404, 0.337, 0.67)
  g.block(0, 0.014, 0.345, 0.307, 0.49)
}

function cornerSingle(f, x, z, windows) {
  // The public room example suggests this corner arrangement. The
  // other layouts group the desk and wardrobe beside the door.
  const v = f.room.variant
  const bedAt = f.at(0.601, -z + 0.819)
  bed(bedAt, v, true)
  wardrobe(f.at(-x + 0.391, 0.55, half))
  desk(f.at(x - 0.469, 1.277, -half), v, 0.997)
  const cold = f.at(x - 0.389, 0.496, -half)
  fridge(cold, v)
  coffee(cold.at(0, 0, 0, 0.889))
  for (const win of windows) cornerWindow(f, win)
  const rear = windows.find((win) => Math.abs(win.z - f.z) > z - 0.08)
  const left = rear.x - f.x + rear.w / 2
  const artCenter = (left + x - 0.105) / 2
  f.panel(
    artCenter,
    1.757,
    -z + 0.119,
    Math.min(1.419, x - left - 0.267),
    1.176,
    'selig-art-study',
    collage,
  )
  const strand = f.at(artCenter, -z + 0.145)
  for (const [g, length, n] of [
    [strand, 1.688, 28],
    [f.at(x - 0.139, -0.815, -half), 1.942, 29],
  ]) {
    g.box(0, 2.57, 0, length, 0.011, 0.012, '#d9e0db')
    sequence(-length / 2, length / 2, n, (t) =>
      g.ball(t, 2.561, 0.004, 0.016, 0.017, 0.016, 'glow #b9fff3'),
    )
    g.light(0, 2.43, 0.178, 2.36, 0.55, '#b9fff3')
  }
  guitar(f.at(x - 0.387, -0.314, -0.612))
  dayBag(f.at(-0.415, -0.231, 0.239))
  effects(f)
  const rug = f.at(0.599, 0.087)
  rug.box(0, 0.009, 0, 1.564, 0.018, 1.072, 'carpet #323433')
  for (const s of [-1, 1]) rug.box(0, 0.018, s * 0.492, 1.549, 0.004, 0.008, '#55554e')
  f.target(0.062, z - 0.469, Math.PI - 0.414, 0.248)
}
// Mirrored pairs beside shared partitions on the upper floors. The
// fixtures in the drawing indicate location, not a particular product.
function wallBasin(q) {
  const chrome = 'metal #bfc3c3'
  q.box(0, 0.884, 0.018, 0.558, 0.15, 0.036, basin)
  q.soft(0, 0.75, 0.216, 0.487, 0.147, 0.397, basin)
  q.soft(0, 0.814, 0.226, 0.553, 0.084, 0.452, basin)
  q.ball(0, 0.852, 0.268, 0.459, 0.027, 0.302, 'glaze #cdd0cb')
  q.cyl(0, 0.868, 0.235, 0.045, 0.007, steel)
  q.cyl(0, 0.928, 0.074, 0.039, 0.152, chrome)
  q.soft(0, 0.985, 0.145, 0.044, 0.031, 0.156, chrome)
  q.cyl(0, 0.968, 0.204, 0.029, 0.026, steel)
  for (const t of [-1, 1]) {
    q.cyl(t * 0.109, 0.876, 0.08, 0.039, 0.057, chrome)
    q.soft(t * 0.133, 0.908, 0.084, 0.087, 0.017, 0.042, steel)
    q.rod([t * 0.1, 0.708, 0.082], [t * 0.1, 0.542, 0.008], 0.016, chrome)
  }
  q.rod([0, 0.713, 0.233], [0, 0.491, 0.233], 0.055, chrome)
  q.rod([0, 0.493, 0.233], [0, 0.493, 0.006], 0.055, chrome)
  q.box(0, 1.536, 0.017, 0.519, 0.81, 0.032, steel)
  q.mirror(0, 1.536, 0.037, 0.495, 0.786)
  q.block(0, 0.228, 0.557, 0.456, 0.862)
  q.shade(0, 0.217, 0.556, 0.429, 0.54)
}

export function single(f, w, d) {
  const v = f.room.variant
  const x = w / 2,
    z = d / 2
  // Fine divider strips in the speckled floor continue under the rugs.
  const joint = 'metal #b1a58f'
  for (const t of [-1.218, 0, 1.218]) {
    f.box(t, 0.001, 0, 0.003, 0.002, d - 0.179, joint)
    f.box(0, 0.001, t, w - 0.164, 0.002, 0.003, joint)
  }
  const side = f.room.basinSide
  wallBasin(f.at(side * (x - 0.113), -0.396, -side * half))
  const windows = f.model.windows.filter((a) => a.room === f.room.id)
  if (f.room.id === 'h2n7') return cornerSingle(f, x, z, windows)
  bed(f.at(x - (w < 3 ? 1.393 : 1.211), -z + 0.697), v)
  // Orient the furniture around the actual doorway. The entrance is
  // staggered from room to room, even across a shared plumbing wall.
  const entry = (f.room.entry - f.x) * Math.cos(f.a)
  const spare = entry < 0 ? 1 : -1
  desk(f.at(spare * (x - 0.774), z - 0.457, Math.PI), v)
  wardrobe(f.at(spare * (x - 0.392), 0.376, -spare * half))
  fridge(f.at(-spare * (x - 0.392), 0.201, spare * half), v)
  for (const win of windows) {
    const dx = (win.x - f.x) * Math.cos(f.a)
    const g = f.at(dx, -z + 0.174)
    if (Math.abs(win.z - f.z) < z - 0.08) continue
    g.box(0, win.head + 0.016, 0, win.w + 0.062, 0.073, 0.103, 'metal #77756e')
    const drop = 0.111 + v * 0.041
    g.box(0, win.head - drop / 2, -0.038, win.w - 0.041, drop, 0.016, 'fabric #e9e6db')
    g.box(0, win.head - drop, -0.034, win.w - 0.046, 0.024, 0.027, steel)
    if (v) {
      const side = dx > 0 ? -1 : 1
      const free = x + Math.abs(dx) - win.w * 0.5
      const at = dx + side * (win.w + free) * 0.5
      if (free > 1.08) {
        f.panel(at, 1.681, -z + 0.113, 0.481, 0.698, 'selig-atoms', art)
        for (const i of [-1, 1])
          f.box(at + i * 0.21, 2.017, -z + 0.114, 0.077, 0.047, 0.007, '#718c99', 0, 0, i * 0.383)
      }
    }
  }
  if (v) {
    const width = Math.min(1.853, w - 1.452)
    const rug = f.at(0.066, 0.106)
    rug.box(0, 0.008, 0, width, 0.016, 1.258, 'carpet #464949')
    for (const s of [-1, 1]) {
      rug.box(s * (width * 0.5 - 0.056), 0.017, 0, 0.012, 0.003, 1.197, '#a69e82')
      rug.box(0, 0.017, s * 0.577, width - 0.067, 0.003, 0.012, '#a69e82')
    }
    if (x > 1.875 && side === 1) {
      const corner = f.at(-x + 0.431, -0.728)
      if (v === 1) guitar(corner.at(0, 0, 0.494))
      else if (v === 4) planter(corner, 0.921, f.room.id)
    }
    const wall = f.at(x - 0.108, -0.551, -half)
    if (f.room.x1 < 16.95 && side === -1) {
      print(wall.at(-0.519, 0, 0, 1.77), 0.612, 0.804, v)
      print(wall.at(0.026, 0, 0, 1.938), 0.324, 0.445, v + 2)
      print(wall.at(0.026, 0, 0, 1.518), 0.324, 0.304, v + 8)
    }
    if (v === 1 || v === 4) {
      stringLights(f.at(0, -z + 0.218), w - 0.399, v === 4)
      stringLights(f.at(x - 0.217, 0, -half), d - 0.407, v === 4)
    }
  }
  f.target(entry, z - 0.733, Math.PI + Math.atan(entry / 1.936), 0.212)
}

const basin = 'glaze #e7e4db'
function vanity(f, side = 1) {
  const chrome = 'metal #c1c3c2'
  f.box(0, 0.427, 0, 1.284, 0.788, 0.484, dark)
  f.box(0, 0.058, 0, 1.253, 0.114, 0.412, '#34302e')
  for (const x of [-0.421, 0, 0.421]) {
    f.box(x, 0.458, 0.244, 0.412, 0.689, 0.029, espresso)
    f.rod([x - 0.069, 0.693, 0.29], [x + 0.069, 0.693, 0.29], 0.015, chrome)
    for (const i of [-1, 1])
      f.rod([x + i * 0.049, 0.693, 0.29], [x + i * 0.049, 0.693, 0.251], 0.012, steel)
  }
  // Offset the basin and mirror slightly towards the WC to leave
  // counter space by the door, as in East Harding's washroom photo.
  const offset = 0.071 * side
  const q = f.at(offset, 0)
  for (const s of [-1, 1]) {
    f.box(s * 0.454 + offset / 2, 0.847, 0, 0.398 - s * offset, 0.055, 0.559, basin)
    q.box(0, 0.847, 0.027 + s * 0.202, 0.51, 0.055, 0.101, basin)
    q.box(s * 0.238, 0.854, 0.027, 0.057, 0.009, 0.295, '#d4d4cd', 0, 0, s * 0.642)
    q.box(0, 0.854, 0.027 + s * 0.133, 0.448, 0.007, 0.054, '#c6c7c1', 0, -s * 0.642)
  }
  q.box(0, 0.847, -0.251, 0.511, 0.055, 0.059, basin)
  f.box(0, 0.921, -0.261, 1.306, 0.112, 0.032, basin)
  q.soft(0, 0.831, 0.024, 0.442, 0.008, 0.231, '#dbdcd3')
  q.cyl(0, 0.838, 0.037, 0.046, 0.005, steel)
  q.cyl(0, 0.935, -0.138, 0.046, 0.121, chrome)
  q.soft(0, 0.978, -0.079, 0.049, 0.022, 0.139, chrome)
  q.cyl(0, 0.962, -0.025, 0.031, 0.023, chrome)
  q.cyl(0, 1.004, -0.138, 0.031, 0.024, steel)
  q.box(0, 1.021, -0.124, 0.038, 0.014, 0.112, chrome)
  q.box(0, 1.598, -0.247, 0.656, 1.057, 0.034, steel)
  q.mirror(0, 1.598, -0.225, 0.625, 1.026)
  const soap = f.at(-side * 0.492, -0.186)
  soap.soft(0, 1.324, 0, 0.143, 0.233, 0.129, '#242328')
  soap.ball(0, 1.38, 0.036, 0.135, 0.154, 0.093, '#242328')
  soap.soft(0, 1.272, 0.067, 0.074, 0.097, 0.038, '#88888b')
  const towels = f.at(side * 0.581, -0.155)
  towels.soft(0, 1.425, 0, 0.263, 0.343, 0.222, ink)
  towels.soft(0, 1.406, 0.104, 0.236, 0.224, 0.049, '#262729')
  towels.ball(0, 1.474, 0.12, 0.114, 0.043, 0.034, '#b8b9b5')
  towels.box(0, 1.224, 0.053, 0.156, 0.137, 0.012, paper, 0, -0.128)
  f.block(0, 0, 1.303, 0.562, 0.882)
}
// The small off-corridor washroom has two bays with a shared basin.
// Show the cubicle doors parked along the dividers so either side
// can be reached from the same washroom destination.
function sharedBasin(f, x, z) {
  const divider = (q, length, leaf = false) => {
    const mat = leaf ? 'metal #a5a8a4' : 'metal #d1d2c9'
    q.box(0, 1.096, 0, length, 1.856, 0.038, mat)
    q.block(0, 0, length, 0.042, 2.032, 0, 0, 'wall')
    if (leaf) {
      q.box(length / 2 - 0.075, 1.003, 0.024, 0.079, 0.074, 0.016, steel)
      q.box(length / 2 - 0.075, 1.003, 0.058, 0.014, 0.063, 0.059, steel)
    } else {
      for (const s of [-1, 1]) q.box(s * (length / 2 - 0.027), 1.055, 0, 0.052, 2.11, 0.063, steel)
      q.box(0, 2.088, 0, length, 0.052, 0.065, steel)
    }
  }
  divider(f.at(0.535, -0.334), 1.882)
  divider(f.at(0.788, 0.726), 1.376)
  divider(f.at(-x + 0.178, -0.887, half), 1.038, true)
  divider(f.at(0.555, 0.658), 0.898, true)
  for (const v of [-0.871, 0.163]) toilet(f.at(x - 0.473, v, -half))
  const q = f.at(x - 0.371, (z + 0.726) / 2, -half)
  q.soft(0, 0.818, 0, 0.736, 0.129, 0.473, basin)
  q.soft(0, 0.884, 0.041, 0.566, 0.009, 0.289, '#c7cac4')
  q.cyl(0, 0.891, 0.022, 0.044, 0.012, steel)
  q.cyl(0, 0.954, -0.148, 0.044, 0.146, steel)
  q.box(0, 1.018, -0.076, 0.054, 0.026, 0.171, steel)
  q.cyl(0, 0.627, -0.076, 0.052, 0.268, steel)
  q.rod([0, 0.499, -0.076], [0, 0.499, -0.252], 0.052, steel)
  q.box(0, 1.626, -0.22, 0.612, 0.997, 0.035, 'metal #94918c')
  q.mirror(0, 1.626, -0.199, 0.578, 0.967)
  q.block(0, 0, 0.736, 0.479, 0.888)
  f.target(-1.026, z - 1.012, 1.94, 0.231)
}
function lowerWash(f) {
  const g = frame(f.model, 0, 0, 0, 0, f.room)
  const H = f.room.height
  const west = g.at(f.room.x0 + 0.11, 4.126, half)
  west.box(0, 0.608, 0, 1.594, 1.216, 0.028, 'plaster #928c85')
  west.box(0, 1.218, 0.013, 1.594, 0.026, 0.019, steel)
  toilet(west.at(-0.313, 0.347))
  wallBasin(west.at(0.454, 0.014))
  const rail = g.at(f.room.x0 + 0.615, 4.878, Math.PI)
  rail.rod([-0.455, 0.868, 0], [0.455, 0.868, 0], 0.035, steel)
  for (const s of [-1, 1]) rail.rod([s * 0.437, 0.868, 0], [s * 0.437, 0.868, -0.066], 0.033, steel)
  for (const [x, z, w] of [
    [0.431, 2.533, 0.574],
    [-0.316, 4.095, 1.372],
  ]) {
    g.box(x, H - 0.016, z, w, 0.042, 0.381, steel)
    g.box(x, H - 0.043, z, w - 0.036, 0.021, 0.345, 'glow #fffafa')
    g.light(x, H - 0.096, z, 2.238, 0.817)
  }
  g.target(0.427, 3.913, -1.505, 0.238)
}
export function wash(f, w, d) {
  if (f.room.publicWash) return lowerWash(f)
  const x = w / 2,
    z = d / 2
  const h = 1.225
  for (const [u, v, a, width] of [
    [0, -z + 0.112, 0, w - 0.199],
    [-x + 0.113, 0, half, d - 0.208],
    [x - 0.113, 0, -half, d - 0.208],
  ]) {
    const g = f.at(u, v, a)
    g.box(0, h * 0.5, 0, width, h, 0.028, 'plaster #928c85')
    const tile = width / Math.round(width / 0.612)
    for (let i = 0; i < 4; i++) {
      g.box(0, ((i + 1) * h) / 4, 0.016, width, 0.004, 0.004, '#c7c5bf')
      for (let t = tile * (i % 2 ? 0.5 : 1); t < width - 0.01; t += tile)
        g.box(t - width / 2, ((i + 0.5) * h) / 4, 0.016, 0.004, h / 4, 0.004, '#c7c5bf')
    }
  }
  if (f.room.sharedBasin) return sharedBasin(f, x, z)
  const back = f.at(0, -z + 0.146)
  const side = f.room.washSide
  if (!side) {
    shower(back.at(x - 0.597, 0.562), 0.918, -1)
    toilet(f.at(x - 0.46, z - 0.521, Math.PI))
    vanity(f.at(-x + 0.406, -0.813, half))
    f.target(-0.197, z - 0.532, Math.PI - 0.053, 0.271)
    return
  }
  // The paired vanities and WCs back onto a shared partition. Park
  // the folded curtain at the rear to keep the short aisle clear.
  const fixtures = f.at(side * (x - 0.406), 0, -side * half)
  vanity(fixtures.at(side * 0.911, 0), -side)
  toilet(fixtures.at(-side * 0.261, 0.072))
  shower(fixtures.at(-side * 1.273, 0.285), 1.102, side)
  const towel = f.at(-side * (x - 0.177), 0, side * half)
  towel.rod([-0.331, 1.19, 0], [0.331, 1.19, 0], 0.024, steel)
  for (const t of [-0.31, 0.31]) towel.rod([t, 1.19, 0], [t, 1.19, -0.075], 0.021, steel)
  towel.soft(0, 0.979, 0.01, 0.456, 0.439, 0.029, 'fabric #e6e4dd')
  towel.box(0, 0.807, 0.027, 0.455, 0.021, 0.009, '#807e79')
  f.target(-side * (x - 0.529), z - 0.516, Math.PI - side * 0.337, 0.282)
}
