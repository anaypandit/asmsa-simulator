import * as T from 'three'
import { paint } from './paint.js'
import { random } from './campus.js'

// Original irregular sandstone, laid in staggered courses. The masonry
// shader projects a repeating square 3.2512 m across onto vertical faces.
export function fieldstoneTexture() {
  const rand = random(38471)
  const map = paint(768, 768, (g, w) => {
    g.fillStyle = '#a2998d'
    g.fillRect(0, 0, w, w)
    const cols = 32,
      rows = 18,
      used = new Uint8Array(cols * rows)
    const slot = (x, y) => (x % cols) + y * cols
    g.lineJoin = 'round'
    for (let y = 0; y < rows; y++) {
      const start = Math.floor(rand() * cols)
      for (let j = 0; j < cols; j++) {
        const x = (start + j) % cols
        if (used[slot(x, y)]) continue
        let n = 1,
          m = 1
        const length = 2 + Math.floor(rand() * 4)
        while (n < length && !used[slot(x + n, y)]) n++
        if (y + 1 < rows && n > 1 && rand() < 0.25) {
          m = 2
          for (let i = 0; i < n; i++) if (used[slot(x + i, y + 1)]) m = 1
        }
        for (let a = 0; a < n; a++) for (let b = 0; b < m; b++) used[slot(x + a, y + b)] = 1
        const X = (x * w) / cols,
          Y = (y * w) / rows,
          dx = (n * w) / cols,
          dy = (m * w) / rows
        const tint = 183 + rand() * 71,
          warm = rand() * 26
        const color = 'rgb(' + tint + ',' + (tint - warm * 0.59) + ',' + (tint + 6 - warm) + ')'
        const corners = [
          [4 + rand() * 7, 2],
          [dx * 0.54, 1 + rand() * 3],
          [dx - 6, 2 + rand() * 3],
          [dx - 2, 7 + rand() * 5],
          [dx - 1 - rand() * 4, dy - 6],
          [dx - 8, dy - 3],
          [dx * 0.38, dy - 1 - rand() * 3],
          [4 + rand() * 4, dy - 2],
          [2, dy - 7],
          [2 + rand() * 3, 7],
        ]
        for (const left of x + n > cols ? [X, X - w] : [X]) {
          g.save()
          g.translate(left, Y)
          g.beginPath()
          for (const [a, b] of corners) g.lineTo(a, b)
          g.closePath()
          g.strokeStyle = '#877b6e'
          g.lineWidth = 3
          g.stroke()
          g.fillStyle = color
          g.fill()
          g.clip()
          g.strokeStyle = 'rgba(96,79,66,.46)'
          g.lineWidth = 6
          g.stroke()
          for (let i = 0; i < 32; i++) {
            g.fillStyle = rand() < 0.49 ? 'rgba(64,48,40,.071)' : 'rgba(255,255,255,.127)'
            const a = rand() * dx,
              b = rand() * dy,
              c = rand() * dx * 0.42
            g.beginPath()
            g.moveTo(a - c, b)
            g.lineTo(a + c, b + rand() * 2)
            g.lineTo(a + c * 0.47, b + rand() * dy * 0.31)
            g.fill()
          }
          g.restore()
        }
      }
    }
    const pixels = g.getImageData(0, 0, w, w)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const val = (rand() + rand() - 1) * 32
      for (let j = 0; j < 3; j++) pixels.data[i + j] += val
    }
    g.putImageData(pixels, 0, 0)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}

// Rough split stone on the little Pine Street building. Clip each block
// against the perpendicular bisectors of its neighbours. A wrapped set
// of seeds leaves both edges seamless at the material's 3.25 m period.
export function rubbleTexture() {
  const rng = random(73582)
  const map = paint(512, 512, (g, w) => {
    g.fillStyle = '#b7ab95'
    g.fillRect(0, 0, w, w)
    const tones = [
      '#876a53',
      '#694331',
      '#97523c',
      '#875a4a',
      '#6c5b4e',
      '#52473d',
      '#99775a',
      '#816a55',
      '#744837',
      '#906448',
      '#806453',
    ]
    const seeds = []
    for (let j = 0; j < 10; j++)
      for (let i = 0; i < 8; i++) seeds.push([(i + 0.05 + 0.9 * rng()) / 8, (j + 0.05 + 0.9 * rng()) / 10])
    const tile = []
    for (const [x, z] of seeds)
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++)
          if (x + a > -0.35 && x + a < 1.35 && z + b > -0.35 && z + b < 1.35) tile.push([x + a, z + b])
    g.scale(w, w)
    g.lineJoin = 'round'
    for (const [x, z] of seeds) {
      let shape = [
        [-0.218, -0.218],
        [0.218, -0.218],
        [0.218, 0.218],
        [-0.218, 0.218],
      ]
      for (const [a, b] of tile) {
        const dx = a - x,
          dz = b - z,
          limit = (dx * dx + dz * dz) / 2
        if (limit < 0.0001 || limit > 0.062) continue
        const d = ([u, v]) => u * dx + v * dz - limit
        const clip = []
        for (let j = 0; j < shape.length; j++) {
          const p = shape[j],
            q = shape[(j + 1) % shape.length]
          const t = d(p),
            s = d(q)
          if (t <= 0) clip.push(p)
          if (t * s < 0) clip.push(p.map((r, i) => r + ((q[i] - r) * t) / (t - s)))
        }
        shape = clip
      }
      const tone = tones[Math.floor(tones.length * rng())]
      const path = shape.map(([u, v]) => [u * (0.81 + 0.175 * rng()), v * (0.858 + 0.132 * rng())])
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          if (x + a < -0.23 || x + a > 1.23 || z + b < -0.23 || z + b > 1.23) continue
          g.save()
          g.translate(x + a, z + b)
          g.fillStyle = tone
          g.beginPath()
          for (const [u, v] of path) g.lineTo(u, v)
          g.closePath()
          g.fill()
          g.strokeStyle = '#3c291d9e'
          g.lineWidth = 0.0039
          g.stroke()
          g.clip()
          g.translate(0, 0.0042)
          g.strokeStyle = '#fff1b636'
          g.stroke()
          g.restore()
        }
    }
    const pixels = g.getImageData(0, 0, w, w)
    for (let j = 0; j < pixels.data.length; j += 4) {
      const shift = (rng() + rng() - 1) * 38
      for (let k = 0; k < 3; k++) pixels.data[j + k] += shift
    }
    g.putImageData(pixels, 0, 0)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}
