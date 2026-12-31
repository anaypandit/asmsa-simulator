import { Color, Vector3 } from 'three'
import { limbPainter } from './broadleaf.js'
import { meshData } from './court-trees.js'
import { inflate } from './elevation.js'
import { left, top, columns, rows, step, lowCover } from './brush-data.js'
import { sidewalkOffset, bankZ, pineRow } from './pine-street.js'
import { surface, random, blocked, TAU } from './campus.js'
import { blur, circle } from './paint.js'
import { sprigFinish } from './lawn-sprigs.js'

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

// March returns above the upper parking slope can be overhead branches.
// Only obstructed cells support ground stems. Taper returns over open
// ground and account for the higher side of each sloping footprint.
export function stripBoughs() {
  const growth = []
  for (const { x, z, r, h, strip, clear } of bankCover()) {
    if (!strip || !clear || h < 2.52) continue
    const base = surface(x, z),
      top = base + h
    let width = r,
      rise
    for (let attempt = 0; attempt < 4; attempt++) {
      rise = 0
      for (let j = 0; j < 12; j++) {
        const t = (TAU * j) / 12
        rise = Math.max(
          rise,
          surface(x + Math.cos(t) * width * 1.21, z + Math.sin(t) * width * 1.21) - base,
        )
      }
      if (h - rise > 2.59) break
      width *= 0.71
    }
    const height = Math.min(0.976, Math.max(0.102, 0.5 * (h - rise - 2.225)))
    const center = [x, top - height, z]
    // A blocked centre can fall right on the edge of a terrain cell.
    // Only use a ground support when its whole foot is off the walk.
    let stem = blocked(x, z, 0.24)
    for (let j = 0; stem && j < 8; j++) {
      const a = (TAU * j) / 8
      stem = blocked(x + 0.077 * Math.cos(a), z + 0.077 * Math.sin(a), 0.24)
    }
    growth.push({ center, base, width, height, stem })
  }
  return growth
}

function parkingStrip(art, leaf, low, poles, timber) {
  const rng = random(4623)
  const growth = stripBoughs()
  const supports = poles.slice()
  const geo = meshData(),
    bark = new Color('#6e5744')
  for (const {
    center: [x, y, z],
    base,
    stem,
  } of growth) {
    if (!stem) continue
    art.beam([x, base - 0.161, z], [x, y, z], 0.107, '#6e543e', 'trunk')
    supports.push({ x, z, base, at: (t) => [x, Math.min(y, Math.max(base + 2.19, t)), z] })
  }
  const arms = new Map()
  for (const { center, width, height, stem } of growth) {
    const [x, y, z] = center
    if (!stem) {
      let closest = Infinity,
        root
      for (const pole of supports) {
        const d = Math.hypot(x - pole.x, z - pole.z)
        const p = pole.at(Math.max(pole.base + 2.293, y - 0.31 * d))
        const distance = d + Math.abs(p[1] - y) * 0.36
        if (distance < closest) {
          closest = distance
          root = pole
        }
      }
      if (!arms.has(root)) arms.set(root, [])
      arms.get(root).push({ p: new Vector3(...center) })
    }
    const a = rng() * TAU
    art.shape('bankTips', x, y, z, width * 0.691, height, width * 0.668, '#577532', a, leaf)
    for (let i = 0; i < (low ? 1 : 2); i++) {
      const angle = a + 3.451 * i
      const at = [
        x + Math.cos(angle) * width * 0.537,
        y + height * (rng() - 0.5) * 0.563,
        z + Math.sin(angle) * width * 0.564,
      ]
      art.beam(center, at, 0.026, '#625141', 'trunk')
      art.shape(
        'bankTips',
        ...at,
        width * 0.496,
        height * 0.724,
        width * 0.45,
        i ? '#607c39' : '#748d42',
        angle,
        leaf,
      )
    }
  }
  const limit = (p) => surface(p.x, p.z) + 2.31
  const limb = limbPainter(geo, bark, rng, low, limit)
  for (const [pole, tips] of arms) {
    const y = Math.min(...tips.map((t) => t.p.y))
    const p = pole.at(Math.max(y - 0.872, pole.base + 2.36))
    limb(new Vector3(...p), new Vector3(0, 1, 0), tips, Math.min(0.047, 0.021 * Math.sqrt(tips.length)))
  }
  art.register('bankWood', geo.finish())
  art.shape('bankWood', 0, 0, 0, 1, 1, 1, '#fff', 0, timber)
}

// The dense bank reuses the tree atlases with the previous low-cost
// lighting for ground cover. Keep the original tree materials intact.
function bankFinish(original) {
  const material = original.clone()
  material.onBeforeCompile = original.onBeforeCompile
  material.userData.openCrown = false
  return material
}

export function hillsideBrush(art, outer, low, poles, timber) {
  const leaf = bankFinish(sprigFinish(art, low))
  const material = bankFinish(outer)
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
    if (strip && (h > 2.52 || !blocked(x, z, 0.25))) {
      // March records the low branches of the trees over the passable
      // incline. Leave headroom under these overhanging branches.
      art.shape('bankTips', x, base + 0.217, z, 0.56 * r, 0.316, 0.542 * r, color(shade), a, leaf)
      continue
    }
    // Keep each root in its cell and lean the low branches away from the
    // Pine Street sidewalk and its 0.975 m walkable shoulder. The outside
    // spray can reach 1.32 radii including the length of its supporting arm.
    const gap = sidewalkOffset(x, z)
    const near = strip || gap < 8.43
    const lean = strip ? 0 : Math.max(0, 1.02 + 1.32 * r - gap)
    const span = r - lean / 2.64
    const bank = z + lean * 0.534
    const fork = [x + Math.cos(a) * span * 0.12, base + h * 0.419, bank + Math.sin(a) * span * 0.116]
    if (near && h > 1.03) beam([x, base - 0.135, z], fork, 0.074, '#514536', 'trunk')
    if (near)
      art.shape(
        'bankTips',
        x,
        base + h * 0.414,
        bank,
        span * 0.726,
        h * 0.492,
        span * 0.731,
        color(shade),
        a,
        leaf,
      )
    else spray(x, z, base + h * 0.386, r, h * 0.933, color(shade), a, low ? 2 : 3)
    const n = near && !low ? 4 : 2
    for (let i = 0; i < n; i++) {
      const t = a + 2.398 * i
      const k = i / (n - 1)
      const u = x + Math.cos(t) * span * (0.217 + 0.445 * k)
      const v = bank + Math.sin(t) * span * (0.237 + 0.327 * k)
      const y = Math.max(surface(u, v) - 0.131, base + h * (0.786 - 0.384 * k))
      const w = span * (0.772 - 0.257 * k)
      const len = Math.min(h * 0.524, w * 2.31)
      if (near && !low && h > 1.13) beam(fork, [u, y, v], 0.037, '#5d5038', 'trunk')
      if (near) art.shape('bankTips', u, y, v, w * 0.911, len * 0.633, w * 0.912, color(upper), t, leaf)
      else spray(u, v, y, w, len, color(upper), t, low ? 1 : 2)
      if (i === 0 && !low && !near)
        shape('plane', u, y + 0.09, v, w * 2.42, w * 2.303, 1, color(upper), a, material, 1.284, 0.31)
    }
  }
  parkingStrip(art, leaf, low, poles, timber)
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
