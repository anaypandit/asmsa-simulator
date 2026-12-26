import { half, seed } from './model.js'
import { table, chair, sofa, book, cup, print, ink, steel, maple, paper, navy } from './furniture.js'

// These are anonymous examples of rooms, with no correspondence to an
// occupant. All measurements below are model dimensions in metres.
const tones = ['#526e70', '#394e68', '#b4a284', '#71816c', '#718f9c', '#705c59']
function bed(f, wood, side, color, tall) {
  for (const j of [-1, 1]) {
    for (const i of [-1, 1])
      f.box(j * 0.485, (tall + 0.318) / 2, i * 1.034, 0.066, tall + 0.318, 0.077, wood)
    f.box(j * 0.477, tall - 0.057, 0, 0.092, 0.211, 2.081, wood)
    for (const h of [tall - 0.025, tall + 0.19]) f.box(0, h, j * 1.034, 0.98, 0.116, 0.05, wood)
  }
  f.soft(0, tall + 0.095, 0, 0.934, 0.222, 2.028, 'fabric #e0dccf')
  f.soft(0, tall + 0.198, 0.189, 0.964, 0.124, 1.566, 'fabric ' + color)
  f.soft(0, tall + 0.246, -0.435, 0.977, 0.093, 0.31, 'fabric #efebdb', 0, 0.058)
  f.soft(0, tall + 0.259, -0.782, 0.726, 0.187, 0.395, 'fabric #f1efe3', 0, 0.119)
  const hem = f.at(0, 0.646, 0, 0.264 + tall)
  hem.soft(0, 0, 0, 0.994, 0.053, 0.46, 'fabric #ccc4b3')
  for (const v of [-0.161, -0.115, 0.115, 0.161])
    hem.box(0, 0.027, v, 0.988, 0.003, 0.019, 'fabric ' + color)
  const drawers = f.at(0, 0.315, -side * half)
  drawers.box(0, 0.298, 0, 1.124, 0.58, 0.784, wood)
  for (let k = 0; k < 3; k++) {
    drawers.box(0, 0.146 + k * 0.173, 0.406, 1.073, 0.16, 0.041, wood)
    drawers.box(0, 0.154 + k * 0.173, 0.438, 0.185, 0.029, 0.032, steel)
  }
  f.box(0, 0.211, -0.613, 0.788, 0.421, 0.617, 'fabric #686a65')
  f.box(0, 0.444, -0.613, 0.81, 0.046, 0.636, '#b9b8b2')
  f.box(-side * 0.391, 0.31, -0.613, 0.034, 0.071, 0.197, '#333739')
  f.block(0, 0, 1.035, 2.146, tall + 0.346)
}
function notes(f, w, k) {
  f.box(0, 0, 0, w, 0.68, 0.043, 'oak #ad804b')
  f.box(0, 0, 0.023, w - 0.042, 0.638, 0.012, 'oak #bc966b')
  f.panel(0, 0, 0.031, w - 0.05, 0.61, 'paper-notes' + k, (g, W, H) => {
    const rand = seed(k + 117)
    for (let i = 0; i < 9; i++) {
      const x = W * (0.145 + 0.17 * (i % 5)),
        y = H * ((i < 5 ? 0.28 : 0.705) + (rand() - 0.5) * 0.14)
      g.save()
      g.translate(x, y)
      g.rotate((rand() - 0.5) * 0.41)
      const w = W * (0.117 + 0.049 * rand()),
        h = H * (0.251 + 0.133 * rand())
      g.fillStyle = '#45331f65'
      g.fillRect(-0.47 * w, -0.45 * h, w, h)
      g.fillStyle = ['#f9f6ee', '#b8d4c4', '#e8ba95', '#ebe3bb', '#c7d3e4'][(i + k) % 5]
      g.fillRect(-0.5 * w, -0.5 * h, w, h)
      if (i % 3) {
        g.fillStyle = '#746b5c'
        for (let j = 0; j < 4; j++)
          g.fillRect(-0.38 * w, (j - 2) * h * 0.139, w * (0.473 + rand() * 0.279), h * 0.022)
      } else {
        g.fillStyle = '#45656c'
        g.fillRect(-0.413 * w, -0.423 * h, w * 0.826, h * 0.6)
        g.fillStyle = '#e3bd88'
        g.beginPath()
        g.arc(0.094 * w, -0.198 * h, h * 0.135, 0, Math.PI * 2)
        g.fill()
      }
      g.fillStyle = i % 2 ? '#a53b2a' : '#2d4a72'
      g.beginPath()
      g.arc(0, -h * 0.394, 0.018 * H, 0, Math.PI * 2)
      g.fill()
      g.restore()
    }
  })
}
function desk(a, wood, k, window = false) {
  table(a, 1.338, 0.694, 0.75, wood)
  const left = a.at(-0.435, -0.014, 0.071, 0.752)
  book(left, 0.211, navy, 0.05)
  book(left.at(0.035, 0.01, -0.185, 0.051), 0.183, '#e7c172', 0.032)
  if (k % 3 !== 2) {
    a.box(0.096, 0.775, -0.066, 0.417, 0.032, 0.276, 'metal #848789')
    a.box(0.096, 0.792, -0.102, 0.367, 0.005, 0.151, '#353735')
    a.box(0.096, 0.911, -0.227, 0.412, 0.278, 0.017, '#292d32', 0, -0.181)
    a.box(0.096, 0.911, -0.217, 0.394, 0.254, 0.005, '#3a525c', 0, -0.181)
  } else {
    a.box(0.073, 0.758, 0.023, 0.373, 0.014, 0.265, paper, -0.161)
    a.box(0.128, 0.769, 0.013, 0.015, 0.009, 0.178, '#383736', 0.537)
  }
  a.cyl(-0.497, 0.771, -0.209, 0.132, 0.038, ink)
  a.rod([-0.497, 0.782, -0.209], [-0.539, 1.109, -0.206], 0.017, ink)
  a.rod([-0.539, 1.109, -0.206], [-0.347, 1.197, -0.095], 0.017, ink)
  a.cylinder(-0.326, 1.162, -0.076, 0.129, 0.142, 0.129, 'metal #4b605f', 0, -0.189, 0.438)
  a.cyl(-0.307, 1.103, -0.069, 0.093, 0.02, 'glow #ffc35c')
  cup(a.at(0.52, 0, 0, 0.753), k % 2 ? '#b37c61' : paper)
  if (!window) notes(a.at(0, -0.38, 0, 1.567), 1.276, k % 4)
  chair(a.at(0.031, 0.604, Math.PI + 0.09), ink, 'dark')
}
function cooler(f, wood) {
  f.box(0, 0.019, 0, 0.552, 0.038, 0.558, ink)
  f.soft(0, 0.412, 0, 0.527, 0.781, 0.515, '#282b2d')
  f.soft(0, 0.421, 0.231, 0.526, 0.748, 0.083, 'metal #bbbdb9')
  f.box(0, 0.771, 0.273, 0.447, 0.038, 0.023, ink)
  f.box(-0.087, 0.521, 0.281, 0.184, 0.123, 0.006, '#c6cfba', 0, 0, 0.159)
  f.box(-0.112, 0.572, 0.291, 0.029, 0.027, 0.016, navy)
  f.box(0, 0.809, 0, 0.532, 0.029, 0.533, wood)
  f.cyl(-0.064, 0.85, -0.027, 0.239, 0.041, ink)
  f.soft(-0.063, 1.012, -0.083, 0.221, 0.344, 0.135, ink)
  f.soft(-0.063, 1.144, 0.033, 0.22, 0.109, 0.224, 'metal #686d6c')
  cup(f.at(-0.054, 0.064, 0, 0.871), '#d7b582')
  f.block(0, 0, 0.56, 0.559, 1.204)
}
// Keep the clear area of each closet in the same walkable space as
// the bedroom. The recesses follow the handed pairs on the wing plans.
function wardrobe(f, hw, hd, side, k) {
  const { recess, closetDepth, height } = f.room
  const a = f.at(-side * (hw - 0.086), -hd + closetDepth / 2, side * half)
  const w = closetDepth - 0.201
  const H = 2.133
  const z = recess - 0.087
  const opening = Math.min(1.143, w - 0.243)
  const mid = -side * Math.min(0.19, (w - opening) * 0.31)
  const top = a.at(mid, z)
  top.box(0, (height + H) * 0.5, 0, opening, height - H, 0.083, 'plaster #e0d9ca')
  top.box(0, H, 0.012, opening + 0.068, 0.067, 0.139, 'oak #ae8860')
  for (const j of [-1, 1]) {
    const width = (w - opening) * 0.5 - mid * j
    const offset = j * (w - width) * 0.5
    a.box(offset, height * 0.5, z, width, height, 0.085, 'plaster #e0d9ca')
    top.box(j * opening * 0.5, H * 0.5, 0.008, 0.075, H, 0.124, 'oak #b79771')
    a.block(offset, z, width, 0.089, height)
  }
  a.box(0, 1.938, 0.259, w - 0.032, 0.045, 0.484, maple)
  a.rod([-w / 2, 1.791, 0.231], [w / 2, 1.791, 0.231], 0.026, steel)
  for (const j of [-1, 1]) {
    const end = a.at(j * (w / 2 - 0.063), 0.242)
    end.box(0, 1.799, 0, 0.058, 0.268, 0.389, maple)
    const tote = a.at(j * w * 0.207, 0.213)
    tote.soft(0, 2.116, 0, 0.493, 0.316, 0.369, 'fabric ' + (j < 0 ? '#8c978e' : '#b2a38e'))
    tote.box(0, 2.165, 0.188, 0.136, 0.042, 0.012, ink)
  }
  const n = 5 + (k % 4)
  for (let i = 0; i < n; i++) {
    const q = a.at(side * (w * 0.318 - 0.103 * i), 0.246, -side * 0.048 * i)
    const c = 'fabric ' + tones[(i + k) % tones.length]
    q.rod([0, 1.818, -0.018], [0, 1.677, -0.018], 0.009, steel)
    q.soft(0, 1.389, 0, 0.077, 0.614, 0.337, c)
    for (const j of [-1, 1]) q.soft(0, 1.519, j * 0.176, 0.084, 0.248, 0.099, c, 0, -j * 0.24)
  }
  a.block(0, 0.238, w, 0.458, 1.954)
  const bag = a.at(side * w * 0.191, 0.217)
  bag.soft(0, 0.226, 0, 0.428, 0.443, 0.352, 'fabric #343f42')
  bag.soft(0, 0.197, 0.169, 0.339, 0.244, 0.061, 'fabric #5e747c')
  for (const j of [-1, 1]) bag.rod([j * 0.065, 0.519, 0], [j * 0.065, 0.403, 0], 0.025, ink)
  bag.rod([-0.074, 0.52, 0], [0.074, 0.52, 0], 0.024, ink)
  if (recess > 1.8) {
    const back = a.at(-side * (w / 2 - 0.226), recess * 0.475, side * half)
    shelf(back, maple)
  }
}
function shelf(f, wood) {
  for (const i of [-1, 1]) f.box(i * 0.314, 0.914, 0.034, 0.035, 1.828, 0.326, wood)
  const shades = ['#c1a16c', ink, '#55655b', paper, navy, '#994439']
  for (let i = 0; i < 5; i++) {
    const y = i * 0.426 + 0.087
    f.box(0, y, 0.027, 0.612, 0.036, 0.34, wood)
    if (i % 2) {
      for (let j = 0; j < 7; j++) {
        const h = 0.212 + ((i * 4 + j) % 4) * 0.025
        f.box(
          -0.261 + j * 0.058,
          y + h / 2 + 0.018,
          0.063,
          0.055,
          h,
          0.214,
          shades[(j + i) % shades.length],
        )
      }
    } else if (i !== 4) {
      f.box(0, y + 0.163, 0.033, 0.509, 0.283, 0.284, 'fabric #8e8677')
      f.box(0, y + 0.212, 0.188, 0.117, 0.033, 0.018, ink)
    } else {
      book(f.at(-0.172, 0.055, 0.042, y + 0.02), 0.2, '#757d69', 0.034)
      f.cyl(0.147, y + 0.095, 0.021, 0.149, 0.157, paper)
      for (let j = -2; j <= 2; j++)
        f.ball(0.148 + j * 0.04, y + 0.194, 0.024, 0.056, 0.167, 0.049, '#556e46', 0, 0.22, -j * 0.38)
    }
  }
  f.block(0, 0.029, 0.649, 0.342, 1.99)
}
function rug(f, w, d, k) {
  const color = k % 2 ? '#58606a' : '#656760'
  f.box(0, 0.006, 0, w, 0.012, d, 'carpet ' + color)
  for (const i of [-1, 1]) {
    for (const t of [0.067, 0.101])
      f.box(0, 0.013, i * (d / 2 - t), w - 0.094, 0.003, 0.014, 'fabric #bfb7a7')
    f.box(i * (w / 2 - 0.068), 0.013, 0, 0.012, 0.003, d - 0.118, 'fabric #bfb7a7')
  }
}
export function sleeping(f, w, d) {
  const rng = seed(f.room.id)
  const k = Math.floor(rng() * 8)
  const tint = (i) => tones[(i + k) % tones.length]
  const side = f.room.mirror || 1,
    hw = w * 0.5,
    hd = d * 0.5
  const { recess, staff } = f.room
  const inner = -side * (hw - recess)
  const outer = side * (hw - 0.714)
  const centre = side * recess * 0.5
  wardrobe(f, hw, hd, side, k)
  bed(f.at(outer, -hd + 1.287), maple, side, tint(1), 0.755)
  print(f.at(side * (hw - 0.126), -hd + 1.294, -side * half, 1.695), 1.154, 0.775, k + 2)
  if (staff) {
    // Storage toward the hall and a single desk at the window.
    desk(f.at(centre, hd - 0.528, Math.PI), maple, k + 1, true)
    cooler(f.at(side * (hw - 0.474), hd - 0.541, Math.PI), maple)
    shelf(f.at(side * (hw - 0.295), -hd + 2.895, -side * half), maple)
    const seat = f.at(inner + side * 0.696, hd - 2.577, side * half + 0.079)
    sofa(seat, 0.836, 'fabric #637065')
    rug(f.at(centre, -0.023), 1.761, 1.405, k)
    f.target(inner + side * 1.104, -hd + 0.498, 0.252 * side, 0.194)
    return
  }
  // Two high Twin XL beds run along the long wall. Their perpendicular
  // desks leave an aisle from the entry to the window and the closet.
  bed(f.at(outer, hd - 1.283, Math.PI), maple, -side, tint(3), 0.794)
  print(f.at(side * (hw - 0.126), hd - 1.358, -side * half, 1.717), 1.123, 0.801, k + 5)
  const underWindow = inner + side * 1.209
  desk(f.at(underWindow, -hd + 0.515), maple, k + 3, true)
  const station = -hd + f.room.closetDepth + 0.828
  desk(f.at(inner + side * 0.494, station, side * half), maple, k)
  const gap = d - 4.73
  if (gap > 0.749) shelf(f.at(side * (hw - 0.298), 0.013, -side * half), maple)
  rug(f.at(centre + side * 0.085, -0.026), 1.209, 1.773, k)
  f.target(inner + side * 1.321, hd - 0.589, Math.PI - 0.133 * side, 0.174)
}
