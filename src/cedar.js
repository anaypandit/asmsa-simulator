import * as T from 'three'
import { frame, span, range } from './construction.js'
import { cedarAxis } from './layout.js'
import { cedarFront, cedarFlanks } from './roofs.js'
import { paint } from './paint.js'

// Alternating shaped openings on the street screens. An original tile
// approximates the bond in ASMSA's 2015 Cedar Street elevation photograph.
function screenBlocks() {
  const texture = paint(256, 256, (g) => {
    g.fillStyle = '#635443'
    g.fillRect(0, 0, 256, 256)
    for (let row = 0; row < 4; row++) {
      for (let col = -1; col < 3; col++) {
        const x = col * 128 + (row % 2) * 64,
          y = row * 64
        g.fillStyle = '#dfc69e'
        g.fillRect(x + 1, y + 1, 126, 62)
        g.fillStyle = '#b49a77'
        g.fillRect(x + 2, y + 4, 124, 58)
        g.fillStyle = '#6a5948'
        g.fillRect(x + 18, y + 14, 92, 32)
        g.fillRect(x + 48, y + 31, 32, 31)
        g.fillStyle = '#292624'
        g.fillRect(x + 20, y + 16, 86, 24)
        g.fillRect(x + 54, y + 29, 20, 28)
      }
    }
  })
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.repeat.set(3, 3.75)
  return new T.MeshLambertMaterial({ map: texture })
}

// A different profile from the old hospital's ribbon windows. The laser
// returns step back above 214.3 m. Projecting brickwork below that line is
// interrupted by white vertical members and a pair of corner recesses.
export function cedarExterior(art) {
  const { masonry, simple, darkGlass: glass } = art
  const cedar = frame(art, cedarAxis)
  const { box, part, wall, bar } = cedar
  const trim = '#ded9ce',
    buff = '#c4af85',
    concrete = '#aea58e',
    dark = '#252936'
  const screen = screenBlocks()
  // Recessed base along Cedar Street. The bay is closed scenery. The
  // street-grade soffit is about 198.2 m where the facade crosses it.
  box(-11.47, 12.96, -18.12, 1.18, 192.99, 214.104, buff, masonry)
  box(-11.47, -5.855, -19.727, -18.09, 192.99, 198.371, trim)
  box(0.421, 12.96, -19.727, -18.09, 192.99, 198.371, trim)
  box(-11.47, 12.96, -19.728, -18.09, 198.209, 206.37, trim)
  box(-6.039, 7.532, -19.728, -18.09, 206.369, 209.754, trim)
  box(-11.47, 12.96, -19.727, -18.09, 209.568, 214.12, buff, masonry)
  box(-5.9, 0.467, -18.173, -18.111, 193.26, 198.184, '#625e59', masonry)
  // The side returns and shadowed back panel are an approximation of the
  // closed background in the 2015 photo. The opening is exterior scenery.
  const recess = wall('z-', -18.173)
  recess.panel(-1.055, 2.194, 194.912, 197.82, 0.042, '#383534')
  recess.panel(-1.055, 2.049, 194.932, 197.765, 0.074, '#343438', glass)
  recess.panel(-1.055, 0.076, 194.928, 197.765, 0.107, dark)
  for (const u of [-5.612, -2.394, 0.168]) {
    box(u - 0.094, u + 0.094, -18.457, -18.114, 194.815, 198.219, '#7d766b')
  }
  for (const u of [-4.323, -1.132]) box(u - 0.158, u + 0.158, -19.22, -18.937, 198.143, 198.196, '#847b6e')

  box(-5.95, 0.439, -19.882, -18.14, 194.342, 194.922, '#aba494')
  box(-5.916, 0.447, -19.913, -18.108, 198.178, 198.277, '#b4ab9c')
  // The high rear section covers part of the roof. Wall finishes away
  // from the photographed elevation are intentionally restrained.
  box(-11.47, 12.96, 1.15, 17.35, 192.996, 217.561, buff, masonry)
  box(-14.38, -11.45, -12.14, -4.19, 192.999, 217.014, '#c5b18c', masonry)
  box(-11.312, 12.72, -19.63, -19.32, 214.057, 217.351, buff, masonry)
  for (const u of [-11.243, 12.699])
    box(u - 0.175, u + 0.175, -19.68, 1.451, 214.07, 217.322, buff, masonry)
  box(-6.2, 7.92, 1.06, 9.41, 217.4, 218.38, '#b7aa96')
  box(7.11, 12.592, -4.263, 1.217, 213.93, 218.331, '#beae96')
  box(7.941, 12.592, -6.226, -4.263, 213.93, 218.389, '#beae96')
  box(10.399, 12.592, -6.226, 1.217, 218.16, 218.484, '#beae96')
  for (const t of [3.005, 6.975]) {
    part(t, -7.966, 215.921, 3.28, 3.912, 3.708, '#988c7b')
    for (const y of [214.83, 215.23, 215.63, 216.03, 216.43, 216.83, 217.23])
      part(t, -7.966, y, 3.375, 3.982, 0.093, '#635d56')
  }

  function projecting(side, a, b, depth) {
    const t = (a + b) * 0.5,
      w = b - a
    side.panel(t, w - 0.084, 210.021, 214.079, depth, buff, masonry)
    side.panel(t, w + 0.122, 209.787, 210.076, depth + 0.193, concrete)
    side.panel(t, w + 0.1, 209.69, 209.817, depth + 0.196, '#dcd4c4')
    // Corbels below each stepped lintel.
    span(a + 0.24, b - 0.24, Math.round(w / 1.59), (q) => {
      bar([...side.uv(q, 0.084), 209.372], [...side.uv(q, depth + 0.11), 209.789], 0.198, '#d4cbbc')
    })
  }
  const street = wall('z-', -19.728)
  for (const u of [-11.259, -6.119, 0.729, 7.572, 12.728]) {
    street.panel(u, 0.496, 193.35, 217.299, 0.224, trim)
    street.panel(u, 0.491, 209.518, 210.066, 0.487, '#cec7b6')
  }
  for (const [i, [a, b]] of cedarFront.entries()) {
    projecting(street, a, b, 0.979)
    const outer = i === 0 || i === 3
    const mid = (a + b) / 2
    const width = b - a
    const m = width / 2 - 0.211
    const glassAt = outer ? [mid - m, mid + m] : [mid - m, mid, mid + m]
    const panels = outer ? [mid] : [mid - m * 0.5, mid + m * 0.5]
    const panelWidth = outer ? 2 * m - 0.752 : m - 0.754
    for (const t of panels) {
      street.panel(t, panelWidth, 199.088, outer ? 206.472 : 209.738, 0.176, buff, masonry)
      if (i !== 1) {
        street.panel(t, panelWidth, 195.078, 198.277, 0.063, dark)
        street.panel(t, panelWidth, 195.078, 198.277, 0.131, 'white', screen, 0.04)
      }
    }
    for (const t of glassAt) {
      if (i !== 1) street.panel(t, 0.719, 195.26, 198.139, 0.061, '#333539', glass)
      for (const [lo, hi] of [
        [199.329, 200.927],
        [202.157, 205.431],
        [206.27, 209.42],
      ]) {
        if (outer && lo > 206) continue
        street.panel(t, 0.733, lo, hi, 0.048, dark)
        street.panel(t, 0.674, lo + 0.055, hi - 0.057, 0.055, '#27313d', glass)
        street.panel(t, 0.712, hi - 0.648, hi - 0.607, 0.067, dark)
      }
    }
    if (outer) {
      box(a - 0.116, b + 0.116, -19.908, -18.123, 205.97, 206.324, trim)
      box(a - 0.08, b + 0.08, -18.142, -18.088, 206.32, 209.64, '#696557')
      street.panel(mid, 2.084, 206.097, 207.423, 0.176, buff, masonry)
      for (const y of [206.564, 206.869, 207.207])
        street.panel(mid, width + 0.293, y, y + 0.047, 0.063, '#343737', simple, 0.061)
      for (const u of [a - 0.135, b + 0.135])
        box(u - 0.078, u + 0.078, -19.925, -18.01, 206.23, 209.709, trim)
    }
  }
  for (const [dir, k] of [
    ['x-', -11.47],
    ['x+', 12.96],
  ]) {
    const side = wall(dir, k)
    for (const t of [-19.534, -11.948, -3.917, 1.383, 9.345, 16.992])
      side.panel(t, 0.463, 193.73, 217.308, 0.116, trim)
    for (const [i, [a, b]] of cedarFlanks.entries()) {
      if (dir === 'x-' && i === 1) continue
      projecting(side, a, b, dir === 'x-' ? 0.82 : 0.893)
      const t = (a + b) * 0.5
      for (const y of [198.54, 202.61, 206.524])
        side.panel(t, b - a + 0.235, y - 0.411, y + 0.254, 0.091, trim)
      for (const x of [a + 0.247, t, b - 0.247]) {
        for (let j = 0; j < 4; j++) {
          const y = 195.238 + j * 3.812
          side.panel(x, 0.732, y, y + 2.605, 0.076, dark)
          side.panel(x, 0.679, y + 0.071, y + 2.53, 0.09, '#343844', glass)
          side.panel(x, 0.699, y + 1.808, y + 1.854, 0.098, dark)
        }
      }
    }
  }
  const rear = wall('z+', 17.35)
  range(-11.21, 12.69, 4, (t) => {
    for (let j = 0; j < 5; j++) {
      const y = 196.81 + j * 3.49
      rear.pane(t, 4.29, y, y + 1.91, { columns: 4, trim: dark, tint: '#42454a', sill: false })
      rear.panel(t, 4.73, y + 1.95, y + 2.28, 0.224, concrete, masonry)
    }
  })
}
