import { mounted } from './mounts.js'
import { half, sequence, seed } from './model.js'
import { playArea, hockey, foosball } from './game-tables.js'
import { steel, ink, paper, navy, table, book, cup } from './furniture.js'

const dotted = 'dots #354951',
  blue = 'fabric #344561'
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
  for (let i = 0; i < rows; i++) {
    const x = w * ((i + 0.5) / rows - 0.5)
    for (let j = 0; j < cols; j++) {
      const g = f.at(x, d * ((j + 0.5) / cols - 0.5), 0)
      const length = w / rows - 0.43
      for (const s of [-1, 1]) g.cyl(s * length * 0.429, H - 0.223, 0, 0.011, 0.446, '#59575b')
      g.box(0, H - 0.442, 0, length, 0.114, 0.149, 'metal #bfbdb8')
      g.box(0, H - 0.506, 0, length - 0.038, 0.021, 0.142, 'glow #fffdf7')
      g.light(0, H - 0.563, 0, 1.994, 0.644, '#eff4ff')
    }
  }
}
// Long light boxes are suspended in pairs above the sofas. Their ends
// and the viewing angle come from the school photo. The quiet side of
// the room continues the grid at the same spacing.
function strip(q, length, y, H, power) {
  const white = 'metal #d2d0ce'
  q.box(0, y + 0.059, 0, length, 0.107, 0.174, white)
  q.box(0, y + 0.009, 0, length - 0.022, 0.021, 0.168, 'glow #fffaff')
  for (const s of [-1, 1]) {
    const u = s * (length / 2 - 0.097)
    q.cyl(u, (y + 0.117 + H) / 2, 0, 0.009, H - y - 0.114, 'metal #626262')
    q.cyl(u, y + 0.118, 0, 0.023, 0.025, pipe)
    q.box(s * (length / 2 + 0.003), y + 0.059, 0, 0.008, 0.106, 0.173, lightSteel)
  }
  q.light(0, y - 0.041, 0, 2.834, power, '#f4f4ff')
  q.block(0, 0, length, 0.174, H, 0, y, 'soffit')
}
function unionCeiling(q, H) {
  const white = 'metal #e6e3dd'
  const seam = 'metal #9b9da2'
  const blue = 'metal #565484'
  const east = q.room.x1 - 0.074,
    west = q.room.x0
  for (const x of [2.078, 5.221, 9.581, 12.967]) {
    q.box(x, H - 0.074, 0, 0.111, 0.144, 9.644, 'metal #969593')
    q.box(x, H - 0.151, 0, 0.231, 0.022, 9.644, 'metal #bebeba')
    // Conduit follows one edge of each joist.
    for (const off of [0.159, 0.207, 0.261]) {
      q.rod([x + off, H - 0.056, -4.79], [x + off, H - 0.056, 4.891], 0.031, lightSteel)
    }
    const grille = q.at(x, -4.778)
    grille.box(0, H - 0.41, 0, 0.74, 0.217, 0.04, lightSteel)
    for (let k = -3; k <= 3; k++) grille.box(0, H - 0.41 + 0.025 * k, 0.027, 0.678, 0.014, 0.011, '#6b6865')
  }
  for (const z of [1.305, -1.034]) {
    q.box((west + east) / 2, H - 0.081, z, east - west, 0.161, 0.242, 'plaster #c0bdb8')
    q.box((west + east) / 2, H - 0.138, z, east - west, 0.045, 0.293, 'plaster #d1d0cb')
  }
  // Foil-wrapped runs under the beams. Break up their reflections at
  // the sleeve joints, leaving space for the pendant wires in between.
  for (const [z, diam] of [
    [-3.71, 0.174],
    [-2.519, 0.059],
    [-2.408, 0.055],
    [0.105, 0.083],
    [0.823, 0.141],
    [3.413, 0.166],
  ]) {
    const y = 2.552 - diam / 2
    const wrap = diam > 0.13
    q.rod([west, y, z], [east, y, z], diam, wrap ? 'metal #c6c5cb' : pipe)
    sequence(west + 0.211, east - 0.234, wrap ? 26 : 10, (x, i) => {
      const mount = i % 4 === 1
      q.rod(
        [x, y, z],
        [x + (mount ? 0.035 : 0.011), y, z],
        diam + (mount ? 0.017 : 0.005),
        mount ? seam : 'metal #dbdade',
      )
      if (mount) q.cyl(x + 0.014, (y + H) / 2, z, 0.014, H - y, 'metal #686869')
    })
  }
  // The small white branches turn down into the cross pipe over the
  // central seating group. Use rounded elbows at each change in direction.
  const connection = (x, y, z, d) => {
    q.ball(x, y, z, d, d, d, white)
    for (const s of [-1, 1]) q.rod([x, y, z + s * 0.058], [x, y, z + s * 0.072], d + 0.007, blue)
  }
  const y = 2.339
  for (const x of [7.94, 11.097]) {
    q.rod([x, y, -0.621], [x, y, 4.906], 0.065, white)
    for (const z of [0.336, 1.902, 2.764, 3.998, 4.612]) {
      q.rod([x, y, z], [x, y, z + 0.041], 0.098, lightSteel)
      q.cyl(x, (y + H) / 2, z + 0.021, 0.016, H - y, pipe)
      q.rod([x, y, z - 0.019], [x, y, z - 0.01], 0.081, blue)
    }
    q.rod([x, y, 4.792], [x, y, 4.924], 0.136, white)
  }
  for (const z of [2.294, 4.373]) {
    q.rod([7.315, y, z], [7.94, y, z], 0.074, white)
    q.rod([7.315, y, z], [7.315, H, z], 0.076, white)
    q.ball(7.315, y, z, 0.08, 0.08, 0.08, white)
    connection(7.94, y, z, 0.082)
  }
  for (const s of [-1, 1]) {
    const p = q.at(9.106, 0.641 + s * 0.119)
    p.rod([west - 9.106, 2.405, 0], [east - 9.106, 2.405, 0], 0.043, pipe)
    p.cyl(0, 2.351, 0, 0.055, 0.102, steel)
    p.box(0, 2.261, 0, 0.066, 0.104, 0.012, '#e4a436')
  }
  for (const [i, x] of [3.895, 6.953, 9.913, 12.906].entries()) {
    for (const [j, z] of [-3.886, -2.328, -0.717, 0.698, 2.284, 3.867].entries()) {
      const arm = j > 3
      const length = arm ? 1.433 : 1.234
      // The nearer strip at the wall is staggered forward in the view.
      const offset = j === 5 && i === 1 ? -0.596 : i === 3 && j < 4 ? 0.465 : 0
      strip(q.at(x + offset, z, half), length, arm ? 2.256 : 2.29, H, arm ? 1.56 : 1.055)
    }
  }
}
function post(g, H, conduit) {
  g.box(0, H * 0.5, 0, 0.333, H, 0.353, 'plaster #e0dedb')
  g.box(0, 0.055, 0, 0.348, 0.109, 0.366, '#847f77')
  g.box(0, H - 0.182, 0, 0.378, 0.294, 0.396, 'plaster #d1cfcd')
  g.shade(0, 0, 0.398, 0.428, 0.61)
  g.block(0, 0, 0.348, 0.366, H)
  if (conduit) {
    const face = g.at(0, 0.188)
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
  const sea = g.createRadialGradient(0.558 * W, 0.44 * H, 0, 0.572 * W, 0.404 * H, 0.559 * W)
  sea.addColorStop(0, '#fff5cc')
  sea.addColorStop(0.267, '#fed7c7')
  sea.addColorStop(0.618, '#df7687')
  sea.addColorStop(1, '#30103d')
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
    g.strokeStyle = ['#311242', '#674987', '#936eb3'][i % 3]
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
    g.fillStyle = i % 2 ? '#7adad6' : '#52abc9'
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
function television(f, width, y, depth, sky) {
  // The screen is slightly forward of its wall plate. Pitch both bezel
  // and display together so the glass stays inside the edge from the side.
  const a = 0.042
  const w = width - 0.033,
    h = (w * 9) / 16
  const z = -depth
  f.box(0, y, z + 0.018, 0.482, 0.273, 0.034, 'metal #5a5b5e')
  f.box(0, y, (z - 0.054) / 2, 0.313, 0.178, depth - 0.049, 'metal #242327')
  f.box(0, y, 0, width, h + 0.039, 0.056, 'metal #141519', 0, a)
  f.panel(
    0,
    y - 0.0014,
    0.0296,
    w,
    h,
    sky ? 'selig-orbit' : 'selig-reef',
    sky ? (g, W, H) => nightSky(g, W, H, false) : reef,
    0,
    a,
    true,
  )
  f.box(0.027, y - h / 2 - 0.021, 0.007, 0.058, 0.009, 0.01, '#252428')
  f.box(0.035, y - h / 2 - 0.023, 0.014, 0.009, 0.004, 0.002, 'glow #759aac')
  f.light(0, y, 0.241, 1.619, 0.364, sky ? '#90b8ff' : '#fed0bd')
  const cable = (x, y, z, dx, dy, dz, l, r) => {
    let p = [x, y, z]
    for (let j = 1; j <= 16; j++) {
      const t = j / 16,
        s = Math.sin(Math.PI * t)
      const q = [
        x + t * (dx - x) + s * (l * Math.sin(2 * Math.PI * t) + r),
        y + t * (dy - y),
        z + t * (dz - z) + 0.012 * s,
      ]
      f.rod(p, q, 0.0085, ink)
      p = q
    }
  }
  const u = sky ? 0.099 : 0.086,
    outlet = sky ? 0.467 : 0.341
  const wall = z + 0.009
  f.box(u, outlet, wall, 0.083, 0.129, 0.017, paper)
  f.box(u, outlet, wall + 0.012, 0.041, 0.044, 0.026, ink)
  if (!sky) {
    cable(-0.577, 1.163, -0.078, -0.489, 0.661, wall, 0.019, 0.018)
    cable(-0.489, 0.661, wall, u, 0.341, wall + 0.018, 0.028, -0.166)
  } else {
    cable(-0.713, 1.177, -0.071, -0.633, 0.149, wall + 0.026, 0.048, 0.046)
    cable(-0.633, 0.149, wall + 0.026, -0.192, 0.153, wall + 0.029, 0.018, 0)
    cable(-0.192, 0.153, wall + 0.029, -0.19, 0.421, wall + 0.027, -0.018, 0.036)
    cable(-0.19, 0.421, wall + 0.027, u, outlet, wall + 0.018, 0.011, 0.016)
  }
}
function poster(g, i) {
  const w = i === 2 ? 0.61 : 0.326
  g.panel(0, 1.513, 0, w, w * 1.477, 'selig-poster-' + i, (c, W, H) => {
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
    const step = (W / w) * 0.029
    const yarn = ['#8c983d', '#637270', '#385b7b', '#3f4b7c']
    for (let j = 0; j * step < H; j++)
      for (let i = 0; i * step < W; i++) {
        const u = step * (i + (j % 2) * 0.5 + random() * 0.18)
        const v = step * (j + random() * 0.21)
        g.strokeStyle = yarn[Math.floor(random() * yarn.length)]
        g.lineWidth = step * (0.06 + random() * 0.082)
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
function couch(q, width, seats, fabric = blue, watch) {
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
    q.at(x, 0.092).seat(0.489, 'sofa', watch)
    if (fabric === dotted) {
      loops(q, x, 0.485, 0.112, step - 0.071, 0.541, 'sofa-seat', 0, -half - 0.021)
    }
  }
  if (fabric === dotted) loops(q, 0, 0.705, -0.094, width - 0.513, 0.391, 'sofa-back-' + seats, 0, -0.107)
  q.block(0, 0, width, 0.862, 0.935)
  q.shade(0, 0, width - 0.047, 0.806, 0.62)
}
// Coordinates are shared with the Selig floor plan. Register the columns
// against the two faces of the open room on the 2024 lower-level sheet.
export function union(f, w, d, H) {
  const q = f.at(-f.room.x, -f.room.z)
  unionCeiling(q, H)
  for (const [x, z] of [
    [5.221, 1.291],
    [9.581, 1.318],
    [13.881, 1.296],
    [5.221, -1.043],
    [8.765, -1.043],
    [12.967, -1.043],
  ])
    post(q.at(x, z), H, x < 6 && z > 0)
  const front = q.at(7.049, 4.764, Math.PI)
  television(front, 1.861, 1.512, 0.143, true)
  // Skirting steps out below the two side posters, then returns to the wall.
  const pier = q.at(8.952, 4.819)
  pier.box(0, H / 2, 0, 1.287, H, 0.19, 'plaster #e5e2df')
  pier.box(0, 0.048, 0, 1.298, 0.096, 0.211, '#746e69')
  pier.block(0, 0, 1.298, 0.211, H, 0, 0, 'wall')
  const end = q.at(13.93, 3.121, -half)
  television(end, 1.669, 1.496, 0.122, false)
  poster(q.at(14.042, 1.858, -half), 1)
  poster(q.at(14.042, 4.337, -half), 0)
  poster(q.at(10.632, 4.903, Math.PI, 0.051), 2)
  poster(q.at(8.764, 4.718, Math.PI, 0.039), 0)
  const plate = q.at(8.953, 4.719, Math.PI)
  plate.cylinder(0, 0.933, 0, 0.141, 0.017, 0.141, 'metal #a3a3a2', 0, half)
  for (const s of [-1, 1]) plate.cylinder(0, 0.933 + s * 0.043, 0.011, 0.008, 0.007, 0.008, steel, 0, half)
  for (const z of [2.582, 3.651]) armchair(q.at(5.284, z, half), 0.916)
  const watch = { x: 7.049, z: 4.736 }
  couch(q.at(6.947, 1.296), 1.945, 3, dotted, watch)
  couch(q.at(8.876, 2.972, -half), 2.083, 3, blue, watch)
  pad(q.at(8.618, 2.844, 0.04, 0.488))
  book(q.at(8.745, 2.996, 0.025, 0.489), 0.245, '#e2c68f')
  couch(q.at(9.764, 2.972, half), 2.083, 3, blue, { x: 13.911, z: 3.121 })
  for (const x of [11.376, 12.503]) armchair(q.at(x, 4.424, Math.PI), 0.985)
  couch(q.at(12.004, 1.407), 1.943, 3, dotted)
  coffeeTable(q.at(11.818, 2.941, half))
  // Keep a continuous central aisle between the games and east stair.
  playArea(f)
  q.target(2.188, 2.775, half - 0.011, 0.184)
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
  q = mounted(q, 0.003)
  for (const i of [-1, 0, 1]) poster(q.at(i * 0.673, 0), i + 1)
}
