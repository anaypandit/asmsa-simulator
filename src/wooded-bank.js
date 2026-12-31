import { Color, CylinderGeometry } from 'three'
import { inflate, land, valleyX, valleyZ, ground } from './elevation.js'
import { profile, midCover, lowCover, columns, rows, top, left, step } from './brush-data.js'
import { surface, trees, blocked, TAU, random } from './campus.js'
import { sidewalkOffset } from './pine-street.js'

function woodland(x, z) {
  return land[Math.floor(x) + valleyX + (Math.floor(z) + valleyZ) * 2 * valleyX] >= 12
}

// The March flight sees branches through the leaf-off canopy. Associate
// each elevated cluster with a nearby stem or crown, and require the
// July woodland class across the roof and pavement breaks.
let levels
export function bankLayers() {
  if (levels) return levels
  const [x0, z0, y0, pitch, nx, nz, ny] = profile
  const n = nx * nz * ny
  const packed = inflate(midCover)
  if (packed.length !== 2 * n) throw Error('Incomplete Pine Street understory')
  const roots = trees
    .filter(([a, b]) => a > x0 - 12 && a < 52 && b > 22 && b < 149)
    .map((tree) => ({ tree, peak: ground(tree[0], tree[1]) + tree[2] }))
  levels = []
  for (let i = 0; i < n; i++) {
    const a = packed[i],
      b = packed[i + n]
    if (!b) continue
    const count = b >> 4
    const x = x0 + pitch * ((i % nx) + ((a & 15) + 0.5) / 16)
    const z = z0 + pitch * ((Math.floor(i / nx) % nz) + ((a >> 4) + 0.5) / 16)
    const h = y0 + pitch * (Math.floor(i / (nx * nz)) + ((b & 15) + 0.5) / 16)
    const y = ground(x, z) + h
    const strip = z < 50
    // In the narrow strip, dense branch returns can overhang the
    // parking spaces. Retain those only with a live tree and headroom.
    if (!woodland(x, z) && !(strip && count > 7)) continue
    const width = 0.844 + 0.728 * Math.sqrt(count / 15)
    const height = Math.min(0.935, width * 0.71)
    if (h < 5.6) {
      if (strip || !blocked(x, z, 0.19) || sidewalkOffset(x, z) < width * 1.42 + 1.03) continue
      levels.push({ x, y, z, h, width, height, count })
      continue
    }
    let closest = Infinity,
      host
    for (const { tree, peak } of roots) {
      if (y + 0.21 > peak) continue
      const [u, v, , r] = tree
      const d2 = (x - u) ** 2 + (z - v) ** 2
      if (d2 > (1.35 * r) ** 2) continue
      const d = d2 / (1 + r)
      if (d < closest) {
        host = tree
        closest = d
      }
    }
    if (!host) continue
    let room = ground(host[0], host[1]) + host[2] - y
    // Constrain extra sprays to the individually fitted lower whorls too.
    if (host[4] && y >= host[4].low) room = Math.min(room, y - host[4].low)
    const r = Math.min(height, room * 0.917)
    let lean = Math.min(0.41, Math.max(0, (room - 1.083 * r) / (1.49 * width)))
    if (strip) {
      let high = surface(x, z)
      for (let j = 0; j < 12; j++)
        high = Math.max(
          high,
          surface(x + Math.cos((j * TAU) / 12) * width * 1.42, z + Math.sin((j * TAU) / 12) * width * 1.42),
        )
      if (y - r * 1.09 < high + 2.31) continue
      lean = Math.min(lean, (y - high - r * 1.09 - 2.31) / (1.49 * width))
    }
    levels.push({ x, y, z, h, width, height: r, count, host, strip, lean })
  }
  return levels
}

// Summer imagery also records a continuous cover of vines where only
// a few low echoes penetrate the canopy. Keep this estimated layer
// shorter than the adjacent measured shrubs and away from the walk.
let mat
export function bankMat() {
  if (mat) return mat
  const raw = inflate(lowCover)
  const rng = random(581744),
    patches = []
  for (let i = 0; i < columns * rows; i++) {
    if (raw[i]) continue
    const u = i % columns,
      v = Math.floor(i / columns)
    const x = left + (u + 0.23 + 0.54 * rng()) * step
    const z = top + (v + 0.23 + 0.54 * rng()) * step
    if (!woodland(x, z) || sidewalkOffset(x, z) < 2.32 || !blocked(x, z, 0.2)) continue
    let height = 0,
      n = 0
    for (let a = Math.max(0, v - 2); a <= Math.min(rows - 1, v + 2); a++)
      for (let b = Math.max(0, u - 2); b <= Math.min(columns - 1, u + 2); b++) {
        const datum = raw[a * columns + b]
        if (datum) {
          height += datum * 0.1
          n++
        }
      }
    const h = Math.min(1.53, n ? (height * 0.601) / n : 0.764)
    const width = Math.min(1.93, (sidewalkOffset(x, z) - 1.09) / 1.42)
    patches.push({ x, z, h, width })
  }
  return (mat = patches)
}

// Some stems show a continuous vertical trace through the lower grid
// and three successive layers of the branch survey. Infer climbers
// only there. Their drooping form is suggested by the November photo.
export function vineColumns() {
  const roots = new Map()
  const low = inflate(lowCover)
  for (const { host, x, y, z, h, count, strip } of bankLayers()) {
    if (!host || strip || h >= 11.6 || Math.hypot(x - host[0], z - host[1]) > 2.4) continue
    if (!roots.has(host))
      roots.set(
        host,
        Array.from({ length: 3 }, () => [0, 0, 0, 0]),
      )
    const band = roots.get(host)[Math.floor((h - 5.6) / 2)]
    band[0] += x * count
    band[1] += y * count
    band[2] += z * count
    band[3] += count
  }
  const columnsOut = []
  for (const [[x, z], bands] of roots) {
    if (bands.some((b) => b[3] < 8)) continue
    let n = 0
    for (let i = 0; i < columns * rows; i++) {
      if (low[i] < 39) continue
      const u = left + ((i % columns) + 0.5) * step
      const v = top + (Math.floor(i / columns) + 0.5) * step
      if (Math.hypot(x - u, z - v) < 2.4) n++
    }
    if (n < 2) continue
    columnsOut.push([
      [x, ground(x, z) + 3.8, z],
      ...bands.map(([a, b, c, total]) => [a / total, b / total, c / total]),
    ])
  }
  return columnsOut
}

function climbingStems(art, material) {
  const rng = random(32481)
  const green = ['#43551d', '#59612f', '#345020', '#3d6127']
  for (const paths of vineColumns()) {
    for (let i = 1; i < paths.length; i++) {
      const [x, y, z] = paths[i - 1]
      const [u, v, w] = paths[i]
      art.beam(paths[i - 1], paths[i], 0.051, '#574933', 'vineStem')
      const span = Math.max(0.27, Math.abs(v - y) * 0.452)
      art.shape(
        'bankVines',
        (x + u) * 0.5,
        (y + v) * 0.5,
        (z + w) * 0.5,
        1.136,
        span,
        1.039,
        '#558132',
        i * 2.34,
        material,
      )
      for (let j = 1; j <= 6; j++) {
        const t = j / 6
        const a = (6 * i + j) * 2.4
        const d = 0.41 + 0.319 * rng()
        const width = 0.456 + 0.412 * rng()
        const p = x + (u - x) * t + Math.sin(a) * d
        const q = z + (w - z) * t + Math.cos(a) * d
        const tip = y + (v - y) * t
        art.beam([x + (u - x) * t, tip, z + (w - z) * t], [p, tip, q], 0.024, '#5d512c', 'vineStem')
        art.shape(
          'vineEnds',
          p,
          tip,
          q,
          width,
          1.587 + 0.744 * rng(),
          width * 0.894,
          green[Math.floor(4 * rng())],
          a,
          material,
          Math.PI + 0.183 * Math.sin(a),
          0.232 * Math.cos(a),
        )
      }
    }
  }
}

// Join an isolated spray to the same tree as its closest support.
// Concealed ends already overlap the next cluster, so keep the extra
// twigs only between separated samples. Check the intervening grade.
function support(art, bankSupports, host, point, r, strip) {
  let branches = bankSupports.get(host)
  if (!branches && host[4]) {
    branches = host[4].clumps.map((c) => c.slice(0, 3))
    bankSupports.set(host, branches)
  }
  if (!branches?.length) return false
  const [x, y, z] = point
  let root,
    best = Infinity
  for (const start of branches) {
    const d = (start[0] - x) ** 2 + (start[1] - y) ** 2 + (start[2] - z) ** 2
    if (d >= best) continue
    if (strip) {
      let clear = true
      for (let i = 0; i <= 10; i++) {
        const t = i * 0.1
        if (
          start[1] * (1 - t) + y * t <
          surface(start[0] * (1 - t) + x * t, start[2] * (1 - t) + z * t) + 2.32
        ) {
          clear = false
          break
        }
      }
      if (!clear) continue
    }
    root = start
    best = d
  }
  if (!root) return false
  if (best > (r * 0.741 + (root[3] || 0)) ** 2)
    art.beam(root, point, Math.min(0.078, 0.021 + 0.009 * Math.sqrt(best)), '#514834', 'vineStem')
  branches.push([x, y, z, r * 0.713])
  return true
}
export function woodedBank(art, material, leaf, bankSupports) {
  art.register('vineStem', new CylinderGeometry(0.176, 0.5, 1, 3, 1, true))
  climbingStems(art, material)
  const rng = random(732847)
  const greens = ['#77804e', '#688451', '#616e44', '#787d41', '#7e8e48', '#787a45']
  const pick = () => new Color(greens[Math.floor(rng() * greens.length)])
  for (const { x, z, h, width } of bankMat()) {
    const y = surface(x, z) + h * 0.402
    const shelter = Math.min(1, Math.max(0, (sidewalkOffset(x, z) - 22) / 9))
    const tone = pick().multiplyScalar((0.327 + 0.164 * rng()) * (1 - 0.553 * shelter))
    art.shape('bankVines', x, y, z, width, h * 0.79, width * 0.983, tone, rng() * TAU, material)
    art.shape('vineEnds', x, y - h * 0.519, z, width, h * 0.978, width * 0.963, tone, x * 0.849, material)
  }
  for (const { x, y, z, h, width, height, host, strip, count, lean = 0.179 } of bankLayers()) {
    const tone = pick()
    const a = rng() * TAU
    const top = host ? ground(host[0], host[1]) + host[2] : y
    const rank = host ? Math.max(0, 1 - (top - y) / host[2]) : 0
    const fit = host?.[4]
    if (
      fit &&
      (y < fit.low ||
        fit.clumps.some(([u, v, w, r]) => (x - u) ** 2 + (y - v) ** 2 + (z - w) ** 2 < r * r * 0.72))
    )
      continue
    const w = fit ? Math.min(width * 0.847, height * 2.85) : width
    if (host && !support(art, bankSupports, host, [x, y, z], w, strip)) continue
    const pine = fit?.name.startsWith('stand')
    if (pine) tone.set('#788e42')
    tone.multiplyScalar((0.657 + 0.457 * rank + 0.491 * rng()) * (strip ? 1.023 : 1.237))
    const rise = host ? height : h * 0.591
    const center = host ? y : y - 0.384 * h
    art.shape(
      'bankVines',
      x,
      center,
      z,
      w,
      rise,
      w * 0.859,
      tone,
      a,
      material,
      lean * 0.876 * Math.sin(a * 2),
      lean * 0.411 * Math.cos(3.13 * a),
    )
    if (strip && count >= 6 && !fit) {
      art.shape('bankTips', x, y, z, width * 0.981, height, width * 0.966, '#8b9550', a + 1.362, leaf)
    }
  }
}
