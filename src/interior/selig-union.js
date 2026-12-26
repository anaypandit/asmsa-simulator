import { half, sequence, seed } from './model.js'
import { playArea, hockey, foosball } from './game-tables.js'
import { steel, ink, paper, navy, table, sofa, book, cup } from './furniture.js'

const dotted = 'fabric #32465a',
  blue = 'fabric #374c70'
const lightSteel = 'metal #b4b2af',
  pipe = 'metal #969594'

// Exposed joists, conduit, insulated pipes, and low pendant lights
// distinguish the lower level from the upper terrazzo corridors.
function ceiling(f, w, d, H) {
  const rows = Math.ceil(w / 3.538)
  for (let k = 0; k < rows; k++) {
    const grille = f.at(w * ((k + 0.5) / rows - 0.5), -d / 2 + 0.128)
    grille.box(0, H - 0.54, 0, 0.715, 0.222, 0.042, lightSteel)
    for (let j = 0; j < 6; j++) grille.box(0, H - 0.605 + 0.026 * j, 0.028, 0.649, 0.013, 0.009, '#5b5754')
  }
  for (let i = 0; i < rows; i++) {
    const x = w * ((i + 0.5) / rows - 0.5)
    const g = f.at(x, 0)
    g.box(0, H - 0.104, 0, 0.122, 0.203, d, '#5e5b5b')
    g.box(0, H - 0.206, 0, 0.232, 0.036, d, '#757474')
    g.rod([0.267, H - 0.328, -d / 2], [0.267, H - 0.328, d / 2], 0.094, 'metal #d2d0ca')
    for (let k = 0; k < 3; k++) {
      const xx = k * 0.052 - 0.343
      g.rod([xx, H - 0.141, -d / 2], [xx, H - 0.141, d / 2], 0.034, steel)
    }
  }
  for (const [z, diam] of [
    [-0.363, 0.211],
    [-0.245, 0.052],
    [-0.207, 0.062],
    [0.073, 0.072],
    [0.184, 0.041],
    [0.418, 0.171],
  ]) {
    const g = f.at(0, z * d),
      y = H - 0.178
    g.rod([-w / 2, y, 0], [w / 2, y, 0], diam, diam > 0.15 ? lightSteel : pipe)
    sequence(-w / 2 + 0.348, w / 2 - 0.218, rows * 2, (x) => {
      g.rod([x, y, 0], [x + 0.057, y, 0], diam + 0.026, pipe)
      g.cyl(x, y + 0.105, 0, 0.021, 0.179, '#545454')
    })
  }
  const cols = Math.max(1, Math.round(d / 1.872))
  const across = f.room.id === 'union'
  for (let i = 0; i < rows; i++) {
    const x = w * ((i + 0.5) / rows - 0.5)
    for (let j = 0; j < cols; j++) {
      const g = f.at(x, d * ((j + 0.5) / cols - 0.5), across ? half : 0)
      const length = across ? d / cols - 0.23 : w / rows - 0.43
      for (const s of [-1, 1]) g.cyl(s * length * 0.429, H - 0.223, 0, 0.011, 0.446, '#59575b')
      g.box(0, H - 0.442, 0, length, 0.114, 0.149, 'metal #bfbdb8')
      g.box(0, H - 0.506, 0, length - 0.038, 0.021, 0.142, 'glow #fffdf7')
      g.light(0, H - 0.563, 0, across ? 2.722 : 1.994, across ? 1.226 : 0.644, '#f4f7ff')
    }
  }
}
function post(g, H) {
  g.box(0, H * 0.5, 0, 0.439, H, 0.429, 'plaster #e0dedb')
  g.box(0, 0.055, 0, 0.478, 0.109, 0.466, '#847f77')
  g.box(0, H - 0.182, 0, 0.556, 0.347, 0.508, 'plaster #d1cfcd')
  g.shade(0, 0, 0.569, 0.574, 0.622)
  g.block(0, 0, 0.463, 0.45, H)
}

// Original static illustrations replace both television programs and
// the temporary posters in the reference photograph.
function nightSky(g, W, H, poster) {
  const r = seed('selig-sky-' + poster)
  const sky = g.createLinearGradient(W * 0.1, H * 0.1, W, H)
  sky.addColorStop(0, '#0a204e')
  sky.addColorStop(0.4, '#423c98')
  sky.addColorStop(0.73, '#1b72a2')
  sky.addColorStop(1, '#199e98')
  g.fillStyle = sky
  g.fillRect(0, 0, W, H)
  for (let i = 0; i < 171; i++) {
    g.fillStyle = 'rgba(221,249,248,' + (0.26 + 0.74 * r()) + ')'
    g.fillRect(r() * W, r() * H, 1 + r() * 1.3, 1 + r() * 1.3)
  }
  g.save()
  g.translate(W * 0.448, H * 0.421)
  g.rotate(-0.41)
  const radius = Math.min(H, W) * 0.268
  const planet = g.createLinearGradient(0, -radius, 0, radius)
  planet.addColorStop(0, '#fff8a8')
  planet.addColorStop(0.517, '#f48b59')
  planet.addColorStop(1, '#ad588c')
  g.fillStyle = planet
  g.beginPath()
  g.arc(0, 0, radius, 0, Math.PI * 2)
  g.fill()
  g.lineWidth = radius * 0.087
  g.strokeStyle = '#f4dba0'
  g.beginPath()
  g.ellipse(0, 0, radius * 1.82, radius * 0.367, 0, -0.992, 4.144)
  g.stroke()
  g.restore()
  for (let k = 0; k < 3; k++) {
    g.beginPath()
    g.moveTo(0, H)
    for (let i = 0; i < 18; i++) g.lineTo((W * i) / 17, H * (0.566 + 0.119 * k + 0.194 * r()))
    g.lineTo(W, H)
    g.fillStyle = ['#4d6e9a', '#203364', '#151738'][k]
    g.fill()
  }
  if (poster) return
  for (let i = 0; i < 5; i++) {
    const x = W * (0.593 + 0.073 * i),
      y = H * (0.284 + 0.227 * r())
    g.fillStyle = i === 2 ? '#fed06f' : '#6deacf'
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + W * 0.038, y + H * 0.027)
    g.lineTo(x, y + H * 0.059)
    g.closePath()
    g.fill()
  }
  for (let i = 0; i < 12; i++) {
    g.fillStyle = i < 8 ? '#72dcec' : '#4e6179'
    g.fillRect(W * (0.053 + 0.029 * i), H * 0.087, W * 0.024, H * 0.024)
  }
  g.fillStyle = '#adcac8'
  g.fillRect(W * 0.794, H * 0.896, W * 0.16, H * 0.023)
  g.fillRect(W * 0.694, H * 0.947, W * 0.26, H * 0.008)
}
function reef(g, W, H) {
  const sea = g.createLinearGradient(0, 0, 0, H)
  sea.addColorStop(0, '#b2e6e3')
  sea.addColorStop(1, '#168699')
  g.fillStyle = sea
  g.fillRect(0, 0, W, H)
  const rnd = seed('selig-tank')
  for (let i = 0; i < 14; i++) {
    g.strokeStyle = '#e5fbf8b8'
    g.lineWidth = 2
    g.beginPath()
    g.arc(W * rnd(), H * rnd(), H * rnd() * 0.079, 0, Math.PI * 2)
    g.stroke()
  }
  for (let i = 0; i < 31; i++) {
    const x = W * rnd()
    g.lineWidth = (0.006 + 0.022 * rnd()) * W
    g.strokeStyle = ['#31766d', '#554275', '#ffa67a'][i % 3]
    g.beginPath()
    g.moveTo(x, H)
    g.quadraticCurveTo(x - W * 0.078, H * 0.813, x + W * 0.029, H * (0.664 + 0.24 * rnd()))
    g.stroke()
  }
  for (let i = 0; i < 4; i++) {
    const x = W * [0.341, 0.759, 0.651, 0.179][i],
      y = H * [0.526, 0.394, 0.598, 0.277][i]
    const r = H * [0.158, 0.114, 0.065, 0.059][i]
    g.save()
    g.translate(x, y)
    if (i === 1 || i === 2) g.scale(-1, 1)
    g.fillStyle = i % 2 ? '#f17251' : '#f4ba41'
    g.beginPath()
    g.moveTo(-r, 0)
    g.lineTo(-1.926 * r, -r)
    g.lineTo(-1.926 * r, r)
    g.fill()
    g.beginPath()
    g.ellipse(0, 0, r * 1.39, r, 0, 0, Math.PI * 2)
    g.fill()
    for (const [k, c] of [
      [0.389, '#fff6ea'],
      [0.206, '#123b4e'],
    ]) {
      g.beginPath()
      g.arc(r * 0.743, -r * 0.192, r * k, 0, Math.PI * 2)
      g.fillStyle = c
      g.fill()
    }
    g.restore()
  }
}
function television(f, w, sky) {
  const h = (w * 9) / 16
  f.box(0, 1.528, 0, w + 0.054, h + 0.055, 0.067, '#16171d')
  f.panel(
    0,
    1.528,
    0.037,
    w,
    h,
    sky ? 'selig-orbit' : 'selig-reef',
    sky ? (g, W, H) => nightSky(g, W, H, false) : reef,
    0,
    0,
    true,
  )
  const cable = [
    [-0.516, 1.239, -0.018],
    [-0.548, 0.918, -0.019],
    [-0.459, 0.668, -0.024],
    [-0.463, 0.528, -0.012],
    [-0.376, 0.328, -0.022],
  ]
  for (let i = 1; i < cable.length; i++) f.rod(cable[i - 1], cable[i], 0.009, ink)
  f.box(-0.376, 0.327, -0.047, 0.098, 0.157, 0.025, paper)
  f.box(-0.376, 0.327, -0.028, 0.042, 0.044, 0.039, ink)
}
function poster(g, i) {
  const w = i === 2 ? 0.618 : 0.408
  g.panel(0, 1.575, 0, w, w * 1.477, 'selig-poster-' + i, (c, W, H) => {
    if (i === 0) {
      nightSky(c, W, H, true)
      return
    }
    const base = i === 1 ? '#342442' : '#155b68'
    c.fillStyle = i === 1 ? '#f4864c' : '#f3e3ac'
    c.fillRect(0, 0, W, H)
    c.translate(W / 2, H / 2)
    for (let j = 0; j < 16; j++) {
      c.rotate(Math.PI / 8)
      c.fillStyle = j % 2 === 0 ? base : '#d38b4a'
      c.beginPath()
      c.moveTo(0, -H * 0.36)
      c.lineTo(W * 0.164, -H * 0.063)
      c.lineTo(0, H * 0.13)
      c.closePath()
      c.fill()
    }
    c.fillStyle = base
    c.beginPath()
    c.arc(0, 0, W * 0.284, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#eee7c5'
    c.beginPath()
    c.arc(0, 0, W * 0.133, 0, Math.PI * 2)
    c.fill()
  })
}
function coffeeTable(f) {
  table(f, 1.036, 0.521, 0.433, 'oak #997863', true)
  book(f.at(0.128, 0.018, 0.185, 0.437), 0.189, navy)
  cup(f.at(-0.263, 0.019, -0.104, 0.437), paper)
}
function pad(f) {
  f.soft(0, 0.021, 0, 0.154, 0.036, 0.086, ink)
  for (const x of [-0.053, 0.053]) {
    f.soft(x, 0.016, 0.026, 0.046, 0.039, 0.088, ink, -x * 3.1)
    f.cyl(x, 0.041, 0, 0.022, 0.013, '#74777c')
  }
}
function rings(g, W, H) {
  const rand = seed('union-rings')
  for (let j = 0; j <= H / 6; j++) {
    for (let i = 0; i <= W / 6; i++) {
      g.strokeStyle = ['#819652', '#738c86', '#487184', '#405881'][Math.floor(4 * rand())]
      g.beginPath()
      g.arc(i * 6 + rand() * 3, j * 6 + rand() * 3, 1.19 + rand() * 1.894, 0, 2 * Math.PI)
      g.lineWidth = 0.92
      g.stroke()
    }
  }
}
// In the two facing clusters the loose armchairs have a narrower,
// higher back than the matching patterned sofas.
function armchair(q, w) {
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) q.cyl(s * (w * 0.5 - 0.091), 0.055, t * 0.328, 0.064, 0.111, ink)
    const x = s * (w * 0.5 - 0.076)
    q.soft(x, 0.372, 0, 0.152, 0.566, 0.821, dotted)
    q.panel(x, 0.656, 0, 0.132, 0.744, 'selig-chair-edge', rings, 0, -half)
    q.panel(x, 0.372, -0.413, 0.132, 0.502, 'selig-chair-post', rings, Math.PI)
    q.panel(x, 0.372, 0.413, 0.132, 0.502, 'selig-chair-post', rings)
    q.panel(s * (w * 0.5 + 0.002), 0.372, 0, 0.754, 0.498, 'selig-chair-side', rings, s * half)
  }
  q.soft(0, 0.21, 0, w - 0.112, 0.225, 0.819, dotted)
  q.soft(0, 0.391, 0.088, w - 0.287, 0.163, 0.664, dotted, 0, -0.037)
  q.soft(0, 0.484, -0.334, w - 0.293, 0.747, 0.195, dotted, 0, -0.056)
  q.panel(0, 0.484, -0.435, w - 0.322, 0.687, 'selig-chair-back', rings, Math.PI, 0.056)
  q.panel(0, 0.662, -0.223, w - 0.335, 0.335, 'selig-chair-pad', rings, 0, -0.056)
  q.panel(0, 0.474, 0.087, w - 0.344, 0.588, 'selig-chair-bottom', rings, 0, -half - 0.037)
  q.block(0, 0, w, 0.879, 0.858)
  q.shade(0, 0, w - 0.028, 0.818, 0.698)
  q.at(0, 0.082).seat(0.476, 'sofa')
}
function patternedSeat(q, width) {
  const n = Math.round(width / 0.75)
  if (n === 1) return armchair(q, width)
  sofa(q, width, dotted)
  const step = (width - 0.374) / n
  for (let i = 0; i < n; i++) {
    const x = step * (i - (n - 1) / 2)
    q.at(x, 0.092).seat(0.489, 'sofa')
    q.panel(x, 0.686, -0.119, step - 0.071, 0.374, 'selig-cushion', rings, 0, -0.094)
    q.panel(x, 0.488, 0.117, step - 0.063, 0.582, 'selig-seat', rings, 0, -half - 0.029)
  }
  for (const s of [-1, 1]) {
    const x = s * (width / 2 - 0.093)
    q.panel(x, 0.47, 0.424, 0.154, 0.395, 'selig-arm-front', rings)
    q.panel(x, 0.704, 0.018, 0.156, 0.716, 'selig-arm-top', rings, 0, -half)
    q.panel(s * (width / 2 + 0.009), 0.457, 0.017, 0.732, 0.391, 'selig-arm-side', rings, s * half)
  }
  q.panel(0, 0.572, -0.442, width - 0.108, 0.469, 'selig-back-' + n, rings, Math.PI, 0.084)
}
export function union(f, w, d, H) {
  ceiling(f, w, d, H)
  for (const x of [-5.773, -0.698, 3.413]) for (const z of [-1.295, 1.174]) post(f.at(x, z), H)
  const front = f.at(-1.589, d / 2 - 0.17, Math.PI)
  television(front, 1.739, true)
  // The shallow pier between the screens carries the skirting around it.
  const pier = f.at(0.771, d / 2 - 0.162)
  pier.box(0, H / 2, 0, 0.412, H, 0.174, 'plaster #e0dedb')
  pier.box(0, 0.058, 0, 0.427, 0.116, 0.211, '#847f77')
  pier.block(0, 0, 0.427, 0.211, H, 0, 0, 'wall')
  poster(front.at(-1.453, -0.046), 0)
  poster(front.at(1.546, -0.046), 1)
  const end = f.at(w / 2 - 0.169, 2.887, -half)
  television(end, 2.049, false)
  poster(end.at(-1.489, -0.041), 1)
  poster(end.at(1.512, -0.041), 2)
  poster(f.at(2.447, d / 2 - 0.118, Math.PI), 2)
  poster(f.at(4.961, d / 2 - 0.118, Math.PI), 0)
  for (const z of [2.474, 3.571]) {
    const q = f.at(-3.245, z, half)
    patternedSeat(q, 0.973)
  }
  patternedSeat(f.at(-2.15, 1.323), 1.991)
  const couch = f.at(-0.662, 2.816, -half)
  sofa(couch, 2.068, blue)
  couch.soft(0, 0.754, -0.193, 1.713, 0.389, 0.209, blue, 0, -0.092)
  pad(f.at(-0.916, 2.661, 1.096, 0.487))
  book(f.at(-0.822, 3.425, -0.182, 0.489), 0.171, '#c39865')
  sofa(f.at(1.538, 2.701, half), 2.166, blue)
  for (const x of [3.187, 4.34]) armchair(f.at(x, 4.286, Math.PI), 1.042)
  patternedSeat(f.at(4.573, 1.419), 1.189)
  coffeeTable(f.at(3.22, 2.824, half))
  // Keep a continuous central aisle between the games and east stair.
  playArea(f)
  f.target(-5.884, 2.674, half - 0.012, 0.188)
}
export function games(f, w, d, H) {
  ceiling(f, w, d, H)
  foosball(f.at(1.16, -0.176))
  hockey(f.at(-1.226, -0.163))
  printPanel(f.at(-w * 0.5 + 0.124, -0.015, half))
  f.target(-1.927, 1.379, half + 0.325, 0.383)
}
function printPanel(q) {
  for (const i of [-1, 0, 1]) poster(q.at(i * 0.673, 0), i + 1)
}
