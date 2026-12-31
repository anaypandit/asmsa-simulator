import { Color, Vector3 } from 'three'
import { limbPainter } from './broadleaf.js'
import { meshData, wood } from './court-trees.js'
import { inflate } from './elevation.js'
import { left, top, columns, rows, step, lowCover } from './brush-data.js'
import { sidewalkOffset, bankZ, pineRow } from './pine-street.js'
import { surface, random, blocked, TAU } from './campus.js'
import { blur, circle } from './paint.js'
import { sprigFinish } from './lawn-sprigs.js'
import { brambleFinish, bankSeason, caneBundle } from './bramble.js'
import { woodedBank, bankMat } from './wooded-bank.js'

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
// Cache the marks once in site coordinates. The ground window moves
// every few metres and otherwise repaints thousands of overlapping
// gradients and bits of litter, even when most of the bank is hidden.
let floorSheet
export function forestFloor(g) {
  if (!floorSheet) {
    floorSheet = document.createElement('canvas')
    floorSheet.width = 1080
    floorSheet.height = 840
    const brush = floorSheet.getContext('2d')
    brush.setTransform(10, 0, 0, 10, 660, -240)
    paintFloor(brush)
  }
  g.drawImage(floorSheet, -66, 24, 108, 84)
}
function paintFloor(g) {
  for (const { x, z, width } of bankMat()) {
    blur(g, x, z, width + 1.65, '#34291de8')
  }
  for (const { x, z, r } of bankCover()) {
    blur(g, x, z, r + 2.85, '#674938de')
  }
  // Dapple the two cuts with fine ochre leaf litter below the canopy.
  const rng = random(73155)
  // Leaf litter and patches of exposed earth at the base of the cut.
  for (let i = 0; i < 150; i++) {
    const x = -53 + i * 0.604
    const z = bankZ(x) + 3.74 + rng() * 0.619
    blur(g, x, z, 3.06, i % 3 ? '#976e4ae3' : '#806449ca')
  }
  for (let i = 1; i < pineRow.length; i++) {
    const [a, b] = pineRow[i - 1],
      [c, d] = pineRow[i]
    for (let j = 0; j < Math.ceil(c - a); j++) {
      const t = j / (c - a)
      const x = a + t * (c - a),
        z = b + t * (d - b) - 1.358
      blur(g, x, z, 4.936, '#72553561')
      const fleck = random(55912 + 59 * j + 287 * i)
      for (let k = 0; k < 93; k++) {
        const u = x + fleck(),
          v = z + 1.044 - 4.851 * fleck()
        const r = 0.029 + 0.177 * fleck() ** 2
        g.fillStyle = k % 3 ? '#b07846a8' : '#3c311de3'
        g.beginPath()
        g.ellipse(u, v, r, r * 0.54, fleck() * TAU, 0, TAU)
        g.fill()
      }
    }
  }
  // Weathering, fragments of bark and exposed roots follow the grade.
  for (let i = -53; i < 37; i++) {
    const scatter = random(59347 + 261 * i)
    for (let k = 0; k < 18; k++) {
      let x = i + scatter(),
        z = bankZ(x) + 2.432 + 1.493 * scatter()
      const dx = (scatter() - 0.5) * 0.264
      g.lineWidth = 0.011 + 0.026 * scatter()
      g.strokeStyle = k % 2 ? '#3423188e' : '#ab8f74a1'
      g.beginPath()
      g.moveTo(x, z)
      for (let j = 0; j < 8; j++) {
        x += dx + (scatter() - 0.5) * 0.195
        z -= 0.041 + 0.147 * scatter()
        if (z < bankZ(x) + 1.89) break
        g.lineTo(x, z)
      }
      g.stroke()
      for (let j = 0; j < 7; j++) {
        const u = x + (scatter() - 0.5) * 0.419,
          v = Math.max(bankZ(u) + 1.87, z + (scatter() - 0.15) * 0.581)
        const length = 0.018 + scatter() ** 2 * 0.075
        g.beginPath()
        g.ellipse(u, v, length, length * 0.436, (scatter() - 0.391) * 2.01, 0, TAU)
        g.fillStyle = j % 2 ? '#c88951bd' : '#39271baa'
        g.fill()
      }
    }
  }
  for (let j = 0; j < 4928; j++) {
    const x = rng() * 94 - 54
    const z = bankZ(x) + 1.809 + rng() ** 1.86 * 3.316
    const r = 0.011 + 0.033 * rng()
    circle(g, x, z, r, j % 3 ? '#624b2b6c' : '#937f5466')
  }
}

// Thin exposed roots follow the measured grade rather than hanging
// from the edge. Vary their length with the local rise, tapering and
// sinking each end into the soil before it approaches the sidewalk.
function cutRoots(low) {
  const geo = meshData()
  const rng = random(9148)
  const color = ['#ad8d60', '#866348', '#735638', '#8c7658'].map((c) => new Color(c))
  const stems = low ? 74 : 104
  function point(x, d, t) {
    const z = bankZ(x) + d
    const sink = 0.068 * Math.min(1, Math.max(0, (1.184 - sidewalkOffset(x, z)) / 0.17))
    return new Vector3(x, surface(x, z) + t - sink, z)
  }
  for (let i = 0; i < stems; i++) {
    let x = -51 + (86 * (i + rng())) / stems
    const h = 3.383 + 0.602 * rng()
    if (point(x, h, 0).y - point(x, 2.164, 0).y < 0.472) continue
    const bark = color[Math.floor(color.length * rng())]
    const width = 0.016 + 0.038 * rng() ** 2
    const r = [],
      p = []
    const bend = 0.167 * (rng() - 0.5)
    const end = 2.156 + 0.743 * rng()
    for (let j = 0; j <= 8; j++) {
      const t = j / 8
      x += bend + 0.149 * (rng() - 0.5) + 0.057 * Math.sin(0.79 * j + 2.4 * i)
      const lift = !j || j === 8 ? -0.091 : 0.007 + 0.025 * rng()
      p.push(point(x, h + (end - h) * t, lift))
      r.push(width * (1.068 - 0.899 * t))
    }
    wood(geo, p, r, 3, 8, bark, i)
    for (let k = 0; k < (low ? 1 : 2); k++) {
      const start = p[2 + 2 * k + (i % 2)]
      const d = start.z - bankZ(start.x)
      const dx = ((i + k) % 2 ? 1 : -1) * (0.105 + 0.285 * rng())
      const middle = point(start.x + dx * 0.411, d - 0.106, 0.032)
      const tip = point(start.x + dx, Math.max(2.166, d - 0.277), -0.062)
      wood(geo, [start, middle, tip], [width * 0.591, width * 0.371, 0.003], 3, 2, bark, i)
    }
  }
  return geo.finish()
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

// Reserve the open parts of the upper lot, including places under
// overhanging branches. A rooted vine can use only the steep bank.
function stemRadius(x, z, r) {
  for (let d = 0.1; d <= r + 0.1; d += 0.1) {
    const n = Math.ceil((TAU * d) / 0.15)
    for (let j = 0; j < n; j++) {
      const a = (j * TAU) / n
      if (!blocked(x + d * Math.cos(a), z + d * Math.sin(a), 0.19)) return Math.max(0, d - 0.211)
    }
  }
  return r
}
function parkingStrip(art, leaf, low, poles, timber, vines) {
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
    const r = stemRadius(x, z, 2.18) / 1.38
    if (r > 0.652) {
      const h = y - base
      const a = x * 12.64 + z
      const n = Math.ceil(h / (r * 1.831))
      for (let j = 0; j < n; j++) {
        const w = r * (1 - (0.253 * j) / n)
        art.shape(
          'bankVines',
          x,
          base + (h * (j + 0.316)) / n,
          z,
          w,
          (h * 0.641) / n,
          w * 0.946,
          j ? '#687437' : '#4f5e29',
          a + j * 2.36,
          vines,
        )
      }
      // Drape the low foliage onto the graded ground around its stem.
      for (let j = 0; j < 5; j++) {
        const t = a + j * 2.398
        const u = x + 0.548 * r * Math.cos(t),
          v = z + 0.548 * r * Math.sin(t)
        const lift = 0.337 + 0.118 * Math.sin(t)
        art.shape(
          'bankVines',
          u,
          surface(u, v) + lift * 0.368,
          v,
          r * 0.532,
          lift,
          r * 0.472,
          '#45532a',
          t,
          vines,
        )
      }
    }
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
    art.shape('bankTips', x, y, z, width * 0.691, height, width * 0.668, '#718b4b', a, leaf)
    const crown = Math.min(width * 0.827, height * 2.382)
    art.shape('bankVines', x, y, z, crown, height * 0.926, crown, stem ? '#7b8f42' : '#94a352', a, vines)
    if (height > 0.427)
      art.shape(
        'vineEnds',
        x,
        y - 0.76 * height,
        z,
        width * 0.994,
        height * 1.705,
        width * 0.916,
        '#9c9c4a',
        a + 0.886,
        vines,
      )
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
        i ? '#77894a' : '#92a14e',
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

// Share the sprig and spray atlases. Only the cutout leaves on this
// bank receive the seasonal tint without the nighttime lamp pass.
function bankFinish(original) {
  const material = original.clone()
  material.onBeforeCompile = original.onBeforeCompile
  material.userData.openCrown = false
  return bankSeason(material)
}

export function hillsideBrush(art, outer, low, poles, timber, bankSupports) {
  const leaf = bankFinish(sprigFinish(art, low))
  const material = bankFinish(outer)
  const vines = brambleFinish(art, low)
  const rng = random(94248)
  let exposure = 1
  const color = (a) => new Color(a[Math.floor(rng() * a.length)]).multiplyScalar(exposure)
  const shade = ['#3a512e', '#495733', '#4d5731', '#494d32']
  const upper = ['#6c8140', '#657944', '#738047', '#798845', '#4c643a', '#6c8047']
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
    const gap = sidewalkOffset(x, z)
    // The lower cover is cool and dark at the top of the bank, where
    // the canopy closes over it. The cut edge catches more sky.
    const shelter = Math.max(0, Math.min(1, (gap - 23) / 11)) * Math.max(0, Math.min(1, (4.8 - h) / 1.64))
    exposure = strip ? 1 : (gap < 9.6 ? 1.397 : 1.041) - 0.604 * shelter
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
    const near = strip || gap < 8.43
    const lean = strip ? 0 : Math.max(0, 1.02 + 1.32 * r - gap)
    const span = r - lean / 2.64
    const bank = z + lean * 0.534
    if (!strip) {
      const reach = Math.min(1.157 * span, Math.max(0, (sidewalkOffset(x, bank) - 1.018) / 1.41))
      if (reach > 0.05) {
        const n = h > 3.08 ? 2 : 1
        for (let j = 0; j < n; j++) {
          const foot = base + (h * (0.425 + 0.926 * j)) / n
          shape(
            'bankVines',
            x,
            foot,
            bank,
            reach,
            (h * 0.637) / n,
            reach * 0.974,
            color(j === n - 1 ? upper : shade),
            a + j * 1.379,
            vines,
          )
        }
      }
    }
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
      else if (!low || !i)
        shape('bankVines', u, y, v, w * 1.07, len * 0.668, w * 0.966, color(upper), t, vines, 0.14, 0.2)
    }
  }
  woodedBank(art, vines, leaf, bankSupports)
  parkingStrip(art, leaf, low, poles, timber, vines)
  // Hairlike dry strands, root suckers and pockets of pale winter
  // bramble. Above ankle height stay clear of the walking shoulder.
  const edge = random(5489)
  const canes = ['#866f41', '#7b7b42', '#675b42', '#576237', '#756137']
  art.register('canes', caneBundle(low))
  art.register('cutRoots', cutRoots(low))
  shape('cutRoots', 0, 0, 0, 1, 1, 1, '#fff', 0, timber)
  const n = low ? 483 : 734
  for (let j = 0; j < n; j++) {
    const x = -52 + ((j + edge()) * 88) / n
    const small = j % 3 === 0
    const z = bankZ(x) + (small ? 2.939 + edge() * 0.497 : 3.064 + 1.281 * edge())
    const gap = sidewalkOffset(x, z)
    const h = small ? 0.134 + edge() * 0.294 : 0.324 + edge() * 1.42
    const r = Math.min(small ? h * 1.217 : 0.3 + h * 0.618, (gap - 1.021) * 0.953)
    const y = surface(x, z) - h * 0.143
    const shade = canes[Math.floor(edge() * canes.length)]
    shape('vineEnds', x, y, z, r, h, r * 0.762, shade, edge() * TAU, vines)
    if (small) {
      if (j % 2 === 0)
        shape('bankVines', x, y + h * 0.32, z, r * 0.677, h * 0.572, r * 0.62, shade, x * 0.731, vines)
    } else if (j % 2 === 0) {
      shape('vineEnds', x, y + h * 0.771, z, r, h * 0.81, r * 0.77, shade, edge() * TAU, vines, Math.PI)
    }
    if (!small && j % 4 === 1) {
      const width = Math.min(gap - 1.019, 1.041)
      shape('canes', x, y, z, width, 0.759 + edge() * 1.171, width * 0.841, '#fbeee3', edge() * TAU, timber)
    }
  }
  art.flush()
}
