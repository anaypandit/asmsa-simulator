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
