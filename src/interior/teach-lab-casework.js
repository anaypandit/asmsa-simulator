import { contains, half, seed, sequence } from './model.js'
import { chalk, graphite, ink, paper, steel } from './furniture.js'

// The school photos show inset glass, near-black hardware and a thin,
// smooth black edge. Sizes are estimates from door pairs and ceiling bays.
const maple = 'oak #db9950',
  edge = 'oak #ae6b33',
  inside = 'oak #8f5933',
  glass = 'glass #d7ecea'

function pull(f, vertical) {
  const x = vertical ? 0 : 0.067,
    y = vertical ? 0.067 : 0
  f.box(0, 0, 0.028, 0.011 + 2 * x, 0.011 + 2 * y, 0.012, ink)
  for (const s of [-1, 1]) f.box(x * s, y * s, 0.014, 0.012, 0.012, 0.028, ink)
}

// A worktop is centered on its footprint. The wall units have doors
// under a row of drawers. The lab benches have finished backs and ends.
export function bench(f, w, d, h, island = false, returns = []) {
  const slab = f.room.kind === 'chemistry' ? 'resin #333336' : 'resin #2d2927'
  const n = Math.max(2, Math.round((w - 0.082) / 1.26) * 2),
    step = (w - 0.082) / n
  f.box(0, 0.053, 0, w - 0.102, 0.106, d - 0.141, '#645b4c')
  f.box(0, h * 0.5 + 0.022, 0, w - 0.061, h - 0.134, d - 0.116, inside)
  f.box(0, h - 0.019, 0, w, 0.038, d, slab)
  for (const s of [-1, 1]) f.box(s * (w / 2 - 0.029), h / 2 + 0.028, 0, 0.023, h - 0.136, d - 0.058, maple)
  if (!island) f.box(0, h + 0.052, 0.022 - d / 2, w, 0.107, 0.044, slab)
  for (const side of island ? [-1, 1] : [1]) {
    const front = f.at(0, side * (d * 0.5 - 0.037), side > 0 ? 0 : Math.PI)
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * step
      // A peninsula ends against the wall run. A plain oak panel
      // closes the bay where a drawer could not slide out.
      const blocked = returns.some(([a, b]) => x > a && x < b)
      const door = front.at(x, 0)
      if (blocked || (island && i === 0)) {
        door.box(0, h / 2 + 0.029, 0, step - 0.006, h - 0.139, 0.029, maple)
        if (!blocked)
          for (const s of [-1, 1])
            door.box(s * (step / 2 - 0.043), h - 0.077, 0.016, 0.014, 0.012, 0.004, graphite)
        continue
      }
      door.box(0, h - 0.161, 0, step - 0.007, 0.229, 0.029, maple)
      pull(door.at(0, 0.015, 0, h - 0.161), false)
      door.box(0, h / 2 - 0.091, 0, step - 0.007, h - 0.38, 0.029, maple)
      pull(door.at((i % 2 ? -1 : 1) * (step * 0.5 - 0.061), 0.015, 0, h - 0.409), true)
      if (i % 2) door.box(0.037, h - 0.07, 0.017, 0.045, 0.017, 0.004, paper)
    }
  }
  f.block(0, 0, w, d, h)
  return f.at(0, 0, 0, h)
}

export function stool(f) {
  f.seat(0.664, 'stool')
  f.cyl(0, 0.632, 0, 0.379, 0.043, steel)
  f.cyl(0, 0.655, 0, 0.349, 0.018, 'oak #e1b267')
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      f.rod([s * 0.164, 0.026, t * 0.164], [s * 0.108, 0.613, t * 0.108], 0.025, steel)
      f.box(s * 0.164, 0.014, t * 0.164, 0.028, 0.028, 0.028, ink)
    }
    f.beam([-0.147, 0.219, s * 0.146], [0.147, 0.219, s * 0.146], 0.017, steel)
    f.beam([s * 0.146, 0.219, -0.147], [s * 0.146, 0.219, 0.147], 0.018, steel)
  }
  f.block(0, 0, 0.365, 0.365, 0.664)
}

export function caseBottle(f, height, color, lid = ink) {
  const w = height * 0.479
  f.cyl(0, height * 0.424, 0, w, height * 0.848, color)
  f.cyl(0, height * 0.916, 0, w * 0.742, height * 0.168, lid)
  f.box(0, height * 0.41, w * 0.482, w * 0.622, height * 0.362, w * 0.058, '#e6e3d2')
}

function stored(f, w, rnd, chemistry, row) {
  const colors = [
    chalk,
    '#9f733f',
    '#dae3d3',
    '#88a4a1',
    '#8c4a32',
    '#baa586',
    '#d6cab2',
    '#36526a',
    '#b94133',
    '#548485',
    '#edcf72',
    '#459092',
  ]
  const pick = () => colors[Math.floor(rnd() * colors.length)]
  for (const side of [-1, 1]) {
    const bay = f.at((side * w) / 4, -0.191)
    const style = rnd()
    if (style < (chemistry ? 0.423 : 0.249)) {
      // Shallow nests of dishes or packaging, set on the shelf.
      const n = 1 + Math.floor(rnd() * 3)
      const h = 0.048 + 0.109 / n
      const width = w * (0.263 + rnd() * 0.104)
      for (let i = 0; i < n; i++) {
        const a = bay.at(rnd() * 0.038, rnd() * 0.022, rnd() * 0.192 - 0.096, i * h)
        a.box(0, h * 0.5, 0, width, h - 0.007, 0.214, chemistry ? chalk : pick())
        a.box(0, h - 0.008, 0, width + 0.006, 0.015, 0.22, chemistry ? paper : '#c9bea1')
      }
    } else {
      const count = Math.max(2, Math.round(w * (chemistry ? 3.32 : 3.86)))
      sequence(-w * 0.152, w * 0.152, count, (x, i) => {
        if (i && rnd() < (chemistry ? 0.167 : 0.035)) return
        const at = bay.at(x, rnd() * 0.085 - 0.033)
        const h = Math.min(w * 0.21, (chemistry ? 0.089 : 0.115) + rnd() * 0.137)
        if (chemistry && row > 0 && style > 0.534) {
          at.cyl(0, h / 2, 0, 0.081, h, glass)
          at.cyl(0, h, 0, 0.086, 0.006, 'metal #b2bfc0')
        } else if (row < 2 && style > 0.608) caseBottle(at, h, pick(), rnd() < 0.5 ? chalk : '#af5033')
        else {
          at.box(0, h / 2, 0, w * (chemistry ? 0.092 : 0.071), h, 0.183, pick())
          at.box(
            0.003,
            h * 0.432,
            0.092,
            w * (chemistry ? 0.071 : 0.049),
            0.031,
            0.003,
            rnd() < 0.21 ? '#e7b63a' : paper,
          )
        }
      })
    }
  }
}

// The frame is at the cupboard face. Use six open levels in the tall
// bay at the end of the lab, three behind the wall-hung door pairs.
export function casework(f, w, h, open = false) {
  const chemistry = f.room.kind === 'chemistry',
    depth = chemistry ? 0.434 : 0.391,
    n = open ? 6 : 3,
    gap = (h - 0.044) / n,
    rnd = seed(f.x + 3 * f.z)
  f.box(0, h / 2, 0.009 - depth, w, h, 0.018, inside)
  if (!open) f.box(0, h * 0.69, -depth - 0.014, w - 0.08, h * 0.42, 0.04, inside)
  for (let i = 0; i <= n; i++) {
    const y = 0.022 + gap * i,
      outer = !i || i === n
    f.box(0, y, -depth / 2, w, outer ? 0.044 : 0.022, depth, outer ? edge : maple)
    if (open || i === n) continue
    stored(f.at(0, 0, 0, y + (outer ? 0.022 : 0.011)), w, rnd, chemistry, i)
  }
  for (const s of [-1, 1]) {
    f.box(s * (w / 2 - 0.013), h / 2, -depth / 2, 0.027, h, depth, maple)
    if (open) continue
    const leaf = f.at(s * (w * 0.25 - 0.002), 0.019)
    const width = w / 2 - 0.009,
      rail = Math.min(0.104, width * 0.193)
    leaf.box(0, h / 2, -0.004, width - 0.078, h - 0.115, 0.008, glass)
    for (const j of [-1, 1]) {
      leaf.box(0, h / 2 + j * (h / 2 - 0.022 - rail / 2), 0, width, rail, 0.036, maple)
      leaf.box((j * (width - rail)) / 2, h / 2, 0, rail, h - 2 * rail - 0.043, 0.036, maple)
      leaf.box(s * (width / 2 - 0.008), h * (0.5 + j * 0.318), 0.023, 0.019, 0.095, 0.016, ink)
    }
    pull(f.at(0.051 * s, 0.037, 0, h * 0.325), true)
    if (!chemistry) leaf.box(0, 0.06, 0.021, 0.052, 0.016, 0.005, paper)
  }
  f.block(0, 0.027 - depth / 2, w, depth + 0.054, h)
  return gap
}

// Olive squares in alternating rows are about one foot across when
// back-projected to the floor in the microbiology photo. Center these
// on the vinyl composition tile repeat, half a ceiling module wide.
export function labTiles(q) {
  const cell = 2.438 / 8
  const { x0, x1, z0, z1, points } = q.room
  for (let i = Math.ceil(x0 / cell); i < x1 / cell; i++)
    for (let j = Math.ceil(z0 / cell); j < z1 / cell; j++) {
      if (i % 2 || (i + j + 1) % 4) continue
      const x = (i + 0.5) * cell,
        z = (j + 0.5) * cell
      if (![-0.21, 0.21].every((u) => [-0.21, 0.21].every((v) => contains(points, x + u, z + v)))) continue
      const r = cell / 2 - 0.002
      q.poly(
        [
          [x - r, 0.002, z - r],
          [x - r, 0.002, z + r],
          [x + r, 0.002, z + r],
          [x + r, 0.002, z - r],
        ],
        'vct #82815d',
      )
    }
}

// The two visible rows of 2 by 4 ft lights run toward the teaching
// wall. Continue the modular grid down the unseen ends. Test the whole
// frame before populating the short returns of either L-shaped floor.
export function labCeiling(q, H, life) {
  const cell = 2.438 / 4,
    rows = life ? [-25, -21, -17, -13, -9, -5] : [5, 9, 13, 17, 21, 25],
    cols = life ? [-9.5, -6.5, -2.5, 0.5] : [0.5, 4.5, 8.5, 11.5]
  for (const [i, row] of rows.entries()) {
    for (const col of cols) {
      const x = row * cell,
        z = col * cell
      if ([-0.74, 0.74].some((u) => [-0.42, 0.42].some((v) => !contains(q.room.points, x + u, z + v))))
        continue
      q.box(x, H - 0.012, z, 1.218, 0.022, 0.609, 'metal #c5c2b8')
      q.box(x, H - 0.024, z, 1.179, 0.009, 0.577, 'glow #fffced')
      q.light(x, H - 0.071, z, 2.735, life ? 0.909 : 1.047, life ? '#ffe6c1' : '#fff2dc', i === 1)
    }
    if (life && i === 0) {
      // Two darker square panels occupy the bays between the
      // fixtures in the biology view, without another light source.
      for (const [u, v] of [
        [-22.5, -6.5],
        [-24.5, -7.5],
      ]) {
        q.box(u * cell, H - 0.015, v * cell, 0.598, 0.025, 0.598, '#a6a395')
        for (let j = -4; j <= 4; j++)
          q.box(u * cell + j * 0.057, H - 0.029, v * cell, 0.03, 0.005, 0.509, '#868476')
      }
      continue
    }
    if (i % 2) continue
    const z = (life ? -7.5 : 2) * cell,
      x = (row + 0.5) * cell
    if (!contains(q.room.points, x, z)) continue
    const grille = q.at(x, z, half, H)
    grille.box(0, -0.012, 0, 0.608, 0.024, 0.608, '#a5a298')
    for (let j = 0; j < 5; j++) {
      const w = 0.492 - j * 0.078
      grille.box(0, -0.022 - j * 0.005, 0, w, 0.008, w, j % 2 ? '#969487' : '#c9c6ba')
    }
  }
}
