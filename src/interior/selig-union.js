import { half, sequence, seed } from './model.js'
import { playArea, hockey, foosball } from './game-tables.js'
import { steel, ink, paper, navy, table, book, cup } from './furniture.js'

const dotted = 'dots #384f60',
  blue = 'fabric #394e71'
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
      g.light(0, H - 0.563, 0, across ? 2.722 : 1.994, across ? 1.475 : 0.644, '#eff4ff')
    }
  }
}
function post(g, H, conduit) {
  g.box(0, H * 0.5, 0, 0.439, H, 0.429, 'plaster #e0dedb')
  g.box(0, 0.055, 0, 0.478, 0.109, 0.466, '#847f77')
  g.box(0, H - 0.182, 0, 0.556, 0.347, 0.508, 'plaster #d1cfcd')
  g.shade(0, 0, 0.569, 0.574, 0.622)
  g.block(0, 0, 0.463, 0.45, H)
  if (conduit) {
    const face = g.at(0, 0.234)
    for (const x of [0.046, 0.089]) {
      face.rod([x, 0.591, 0], [x, H - 0.194, 0], 0.023, steel)
      for (const y of [0.689, 1.294, 1.904]) face.box(x, y, 0.012, 0.033, 0.019, 0.022, lightSteel)
    }
    face.box(0.067, 0.52, 0, 0.128, 0.153, 0.051, steel)
    face.box(0.067, 0.52, 0.029, 0.104, 0.125, 0.017, lightSteel)
  }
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
// Low dark feet and a continuous padded back distinguish these couches
// from the high, loose armchairs. The woven ring pattern wraps onto the
// curved arms, seat fronts and backs, including the parts seen up close.
function feet(q, w) {
  for (const s of [-1, 1])
    for (const t of [-1, 1]) q.box(s * (w / 2 - 0.103), 0.053, t * 0.319, 0.069, 0.105, 0.067, ink)
}
// Gold and blue yarn form smaller offset loops over the dark upholstery.
// Maintain their physical scale across the differently sized cushions.
function loops(q, x, y, z, w, h, key, angle = 0, pitch = 0) {
  const art = (g, W, H) => {
    const random = seed('selig-weave-' + key)
    const step = (W / w) * 0.034
    const yarn = ['#879749', '#839891', '#4a7284', '#395579']
    for (let j = 0; j * step < H; j++)
      for (let i = 0; i * step < W; i++) {
        const u = step * (i + (j % 2) * 0.5 + random() * 0.18)
        const v = step * (j + random() * 0.21)
        g.strokeStyle = yarn[Math.floor(random() * yarn.length)]
        g.lineWidth = step * (0.06 + random() * 0.059)
        g.beginPath()
        g.arc(u, v, step * (0.17 + random() * 0.202), 0, 2 * Math.PI)
        g.stroke()
      }
  }
  q.panel(x, y, z, w, h, 'selig-weave-' + key, art, angle, pitch)
}
function armchair(q, w) {
  feet(q, w)
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.081)
    q.soft(x, 0.365, 0, 0.163, 0.547, 0.827, dotted)
    loops(q, x, 0.641, 0, 0.139, 0.703, 'arm-top', 0, -half)
    loops(q, x, 0.365, -0.416, 0.139, 0.479, 'arm-end', Math.PI)
    loops(q, s * (w / 2 + 0.002), 0.365, 0, 0.718, 0.455, 'arm-side', s * half)
  }
  q.soft(0, 0.21, 0, w - 0.112, 0.225, 0.819, dotted)
  q.soft(0, 0.391, 0.088, w - 0.287, 0.163, 0.664, dotted, 0, -0.037)
  q.soft(0, 0.484, -0.323, w - 0.287, 0.769, 0.203, dotted, 0, -0.056)
  loops(q, 0, 0.484, -0.428, w - 0.356, 0.675, 'chair-back', Math.PI, 0.056)
  loops(q, 0, 0.871, -0.343, w - 0.378, 0.17, 'chair-top', 0, -half - 0.056)
  loops(q, 0, 0.657, -0.21, w - 0.359, 0.293, 'chair-front', 0, -0.056)
  loops(q, 0, 0.475, 0.083, w - 0.367, 0.56, 'chair-seat', 0, -half - 0.037)
  q.block(0, 0, w, 0.879, 0.871)
  q.shade(0, 0, w - 0.028, 0.818, 0.698)
  q.at(0, 0.082).seat(0.476, 'sofa')
}
function couch(q, width, seats, fabric = blue) {
  feet(q, width)
  q.soft(0, 0.228, 0, width, 0.263, 0.846, fabric)
  q.soft(0, 0.512, -0.307, width - 0.032, 0.556, 0.217, fabric, 0, -0.064)
  q.soft(0, 0.694, -0.238, width - 0.298, 0.483, 0.284, fabric, 0, -0.107)
  for (const s of [-1, 1]) {
    const x = s * (width / 2 - 0.085)
    q.soft(x, 0.47, 0.014, 0.171, 0.444, 0.819, fabric)
    if (fabric === dotted) {
      loops(q, x, 0.695, 0.014, 0.141, 0.688, 'arm-top', 0, -half)
      loops(q, x, 0.47, 0.427, 0.14, 0.378, 'sofa-end')
      loops(q, s * (width / 2 + 0.003), 0.47, 0.014, 0.714, 0.38, 'sofa-side', s * half)
    }
  }
  const step = (width - 0.342) / seats
  for (let i = 0; i < seats; i++) {
    const x = step * (i - (seats - 1) / 2)
    q.soft(x, 0.406, 0.111, step - 0.007, 0.155, 0.648, fabric, 0, -0.021)
    if (fabric === dotted) {
      loops(q, x, 0.485, 0.112, step - 0.071, 0.541, 'sofa-seat', 0, -half - 0.021)
      q.at(x, 0.092).seat(0.489, 'sofa')
    }
  }
  if (fabric === dotted) loops(q, 0, 0.705, -0.094, width - 0.513, 0.391, 'sofa-back-' + seats, 0, -0.107)
  q.block(0, 0, width, 0.862, 0.935)
  q.shade(0, 0, width - 0.047, 0.806, 0.62)
}
export function union(f, w, d, H) {
  ceiling(f, w, d, H)
  for (const x of [-3.498, -0.698, 2.09])
    for (const z of [-1.295, 1.174]) post(f.at(x, z), H, x < -3 && z > 0)
  const front = f.at(-1.49, d / 2 - 0.17, Math.PI)
  television(front, 1.716, true)
  // The shallow pier between the screens carries the skirting around it.
  const pier = f.at(0.411, d / 2 - 0.256)
  pier.box(0, H / 2, 0, 0.636, H, 0.321, 'plaster #e0dedb')
  pier.box(0, 0.058, 0, 0.665, 0.116, 0.356, '#847f77')
  pier.block(0, 0, 0.665, 0.356, H, 0, 0, 'wall')
  poster(front.at(-1.258, -0.046), 0)
  poster(front.at(1.546, -0.046), 1)
  const end = f.at(w / 2 - 0.169, 2.887, -half)
  television(end, 2.049, false)
  poster(end.at(-1.433, -0.068), 1)
  poster(end.at(1.512, -0.041), 2)
  poster(f.at(2.447, d / 2 - 0.118, Math.PI), 2)
  poster(f.at(4.961, d / 2 - 0.118, Math.PI), 0)
  for (const z of [2.474, 3.571]) {
    const q = f.at(-3.245, z, half)
    armchair(q, 0.973)
  }
  couch(f.at(-2.15, 1.403), 1.991, 3, dotted)
  couch(f.at(-0.662, 2.816, -half), 2.068, 3)
  pad(f.at(-0.916, 2.661, 1.096, 0.487))
  book(f.at(-0.822, 3.425, -0.182, 0.489), 0.171, '#c39865')
  couch(f.at(1.538, 2.701, half), 2.166, 3)
  for (const x of [3.187, 4.34]) armchair(f.at(x, 4.286, Math.PI), 1.042)
  couch(f.at(4.573, 1.419), 1.189, 2, dotted)
  coffeeTable(f.at(3.22, 2.885, half))
  // Keep a continuous central aisle between the games and east stair.
  playArea(f)
  f.target(-5.884, 2.674, half - 0.012, 0.188)
}
export function games(f, w, d, H) {
  ceiling(f, w, d, H)
  // Players stand on opposite sides of the rods and at the two ends
  // of the air hockey table. Keep a walkable margin at both ends.
  foosball(f.at(-0.113, 0.577))
  hockey(f.at(0, -1.469))
  printPanel(f.at(-w * 0.5 + 0.124, -0.015, half))
  f.target(1.319, d / 2 - 0.426, Math.PI + 0.568, 0.339)
}
function printPanel(q) {
  for (const i of [-1, 0, 1]) poster(q.at(i * 0.673, 0), i + 1)
}
