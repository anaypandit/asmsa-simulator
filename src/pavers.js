import * as T from 'three'
import { random } from './campus.js'
import { paint } from './paint.js'

// Rectangular, warm gray pavers inside the limestone ring in the school's
// upper-lawn photographs. Individual sizes, joint positions and colors
// are illustrative. Project onto x/z so the fan triangles share a pattern.
export function landingStone() {
  const rnd = random(891)
  const palette = [
    '#a59e94',
    '#b7ad9f',
    '#b8ab99',
    '#b5ab9d',
    '#a6a19a',
    '#bba987',
    '#bdb5aa',
    '#ada697',
    '#a69c8f',
    '#b8a68f',
    '#a59888',
    '#b6aea7',
  ]
  const tile = paint(768, 768, (g, w) => {
    g.fillStyle = '#837b6e'
    g.fillRect(0, 0, w, w)
    for (let i = 0; i < 16; i++) {
      const offset = Math.floor(rnd() * 8) * 8
      for (let j = 0; j < 32; ) {
        const cells = Math.min(32 - j, 2 + Math.floor(rnd() * 3))
        const color = palette[Math.floor(rnd() * palette.length)]
        for (const wrap of [0, -w]) {
          const x = j * 24 + offset + wrap,
            y = i * 48
          g.fillStyle = color
          g.fillRect(x + 0.65, y + 0.66, cells * 24 - 1.35, 46.74)
          g.fillStyle = '#fff8dd3c'
          g.fillRect(x + 1.1, y + 0.6, cells * 24 - 2.2, 1.15)
          g.fillRect(x + 0.5, y + 2, 1, 45)
        }
        j += cells
      }
    }
    const pixels = g.getImageData(0, 0, w, w)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const grit = (rnd() + rnd() - 1) * 19
      for (let k = 0; k < 3; k++) pixels.data[i + k] += grit
    }
    g.putImageData(pixels, 0, 0)
  })
  tile.wrapT = tile.wrapS = T.RepeatWrapping
  const stone = new T.MeshLambertMaterial({ map: tile })
  stone.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <uv_vertex>',
      `
      #include <uv_vertex>
      vMapUv = position.zx / 4.8768;`,
    )
  }
  return stone
}
