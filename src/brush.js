import { inflate } from './elevation.js'
import { left, top, columns, rows, step, lowCover } from './brush-data.js'
import { sidewalkOffset, bankZ, pineRow } from './pine-street.js'
import { surface, random, blocked, TAU } from './campus.js'
import { blur, circle } from './paint.js'

// Keep heights for the upper shrubs separate from the mature crowns.
// Positions within a cell and branch patterns are illustrative. Leave
// sight lines along the sidewalk even where the survey saw overhangs.
let patches
export function bankCover() {
  if (patches) return patches
  const rng = random(80976)
  patches = []
  for (const [i, value] of inflate(lowCover).entries()) {
    if (!value) continue
    const strip = i >= columns * rows
    const cell = strip ? i - columns * rows : i
    const x = (strip ? -59 : left) + ((cell % (strip ? 32 : columns)) + 0.253 + 0.494 * rng()) * step
    const z =
      (strip ? 30 : top) + (Math.floor(cell / (strip ? 32 : columns)) + 0.253 + 0.494 * rng()) * step
    const gap = strip ? 42.09 + Math.max(0, x + 40) * 0.106 - z : sidewalkOffset(x, z)
    if (gap < 0.163) continue
    const clear = gap > 1.123 && (strip ? value > 14 : blocked(x, z, 0.16))
    const h = clear ? value * 0.1 : Math.min(0.51, value * 0.014)
    const r = Math.min(gap * 0.81, clear ? 0.736 + Math.min(0.982, h * 0.26) : 0.483)
    patches.push({ x, z, h, r, clear, strip })
  }
  return patches
}
export function forestFloor(g, near = () => true) {
  for (const { x, z, r } of bankCover()) {
    if (near(x, z, 3.1)) blur(g, x, z, r + 1.41, '#373722cc')
  }
  // Dapple the two cuts with fine ochre leaf litter below the canopy.
  const rng = random(73155)
  for (let i = 1; i < pineRow.length; i++) {
    const [a, b] = pineRow[i - 1],
      [c, d] = pineRow[i]
    for (let j = 0; j < Math.ceil(c - a); j++) {
      const t = j / (c - a)
      const x = a + t * (c - a),
        z = b + t * (d - b) - 1.358
      if (near(x, z, 4.95)) blur(g, x, z, 4.936, '#63432c8f')
    }
  }
  for (let j = 0; j < 4928; j++) {
    const x = rng() * 94 - 54
    const z = bankZ(x) + 1.809 + rng() ** 1.86 * 3.316
    const r = 0.011 + 0.033 * rng()
    if (near(x, z, r)) circle(g, x, z, r, j % 3 ? '#624b2b6c' : '#937f5466')
  }
}

export function hillsideBrush(art, material, low) {
  const rng = random(94248)
  const color = (a) => a[Math.floor(rng() * a.length)]
  const shade = ['#2b4021', '#354724', '#3a4826', '#354623']
  const upper = ['#718c39', '#587438', '#718239', '#789435', '#596d30', '#657e32']
  const { shape, beam } = art
  function spray(x, z, y, r, h, tone, a, n) {
    for (let i = 0; i < n; i++)
      shape(
        'plane',
        x,
        y,
        z,
        r * 2.59,
        h * 1.506,
        1,
        tone,
        a + i * 1.228,
        material,
        (i % 2 ? 0.4 : -0.275) + rng() * 0.15,
        (rng() - 0.5) * 0.51,
      )
  }
  for (const { x, z, h, r, clear, strip } of bankCover()) {
    const base = surface(x, z),
      a = TAU * rng()
    if (!clear) {
      spray(x, z, base + h * 0.377, r, h, color(upper), a, 2)
      continue
    }
    const near = strip || sidewalkOffset(x, z) < 8.43
    const fork = [x + Math.cos(a) * r * 0.12, base + h * 0.419, z + Math.sin(a) * r * 0.116]
    if (near && (!strip || blocked(x, z, 0.25)) && h > 1.03)
      beam([x, base - 0.135, z], fork, 0.074, '#514536', 'trunk')
    if (strip && !blocked(x, z, 0.25)) {
      // March records the low branches of the trees over the passable
      // incline. Leave headroom under these overhanging branches.
      if (h > 2.52) spray(x, z, base + h - 0.431, r, Math.min(h - 2.12, 2.08), color(upper), a, low ? 2 : 3)
      spray(x, z, base + 0.138, r * 0.683, 0.513, color(shade), a, 2)
      continue
    }
    spray(x, z, base + h * 0.386, r, h * 0.933, color(shade), a, low ? 2 : 3)
    const n = near && !low ? 4 : 2
    for (let i = 0; i < n; i++) {
      const t = a + 2.398 * i
      const k = i / (n - 1)
      const u = x + Math.cos(t) * r * (0.217 + 0.445 * k)
      const v = z + Math.sin(t) * r * (0.237 + 0.327 * k)
      const y = Math.max(surface(u, v) - 0.131, base + h * (0.786 - 0.384 * k))
      const w = r * (0.772 - 0.257 * k)
      const len = Math.min(h * 0.524, w * 2.31)
      if (near && !low && h > 1.13) beam(fork, [u, y, v], 0.037, '#5d5038', 'trunk')
      spray(u, v, y, w, len, color(upper), t, low ? 1 : 2)
      if (i === 0 && !low)
        shape('plane', u, y + 0.09, v, w * 2.42, w * 2.303, 1, color(upper), a, material, 1.284, 0.31)
    }
  }
  // A thin fringe of sprouts close to the base of the exposed cut.
  for (let j = 0; j < (low ? 264 : 675); j++) {
    const x = rng() * 87 - 51
    const z = bankZ(x) + 2.143 + rng() ** 1.41 * 1.147
    const h = 0.128 + rng() ** 2 * 0.614
    const r = 0.143 + 0.256 * rng()
    if (sidewalkOffset(x, z) < r * 1.23) continue
    spray(x, z, surface(x, z) + h * 0.362, r, h, color(upper), TAU * rng(), low ? 1 : 2)
  }
  art.flush()
}
