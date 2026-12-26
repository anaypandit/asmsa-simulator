import * as T from 'three'
import { random, clamp } from './campus.js'
import { paint } from './art.js'

// Seamless cloud field built once, then sampled on a moving sky dome.
export function clouds() {
  const rnd = random(1996)
  const tex = paint(512, 512, (g, w) => {
    const img = g.createImageData(w, w)
    const field = new Float32Array(w * w)
    for (let n = 4; n <= 128; n *= 2) {
      const noise = Float32Array.from({ length: n * n }, () => rnd() - 0.5)
      const sample = (x, y) => noise[(x % n) + (y % n) * n]
      for (let j = 0; j < w; j++)
        for (let i = 0; i < w; i++) {
          let X = (i * n) / w,
            Y = (j * n) / w,
            x = X | 0,
            y = Y | 0,
            a = X - x,
            b = Y - y
          a = a * a * (3 - 2 * a)
          b = b * b * (3 - 2 * b)
          field[i + j * w] +=
            Math.pow(4 / n, 0.88) *
            ((1 - b) * ((1 - a) * sample(x, y) + a * sample(x + 1, y)) +
              b * ((1 - a) * sample(x, y + 1) + a * sample(x + 1, y + 1)))
        }
    }
    for (let i = 0; i < field.length; i++) {
      const v = clamp(128 + 220 * field[i], 0, 255)
      img.data.set([v, v, v, 255], 4 * i)
    }
    g.putImageData(img, 0, 0)
  })
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.colorSpace = T.NoColorSpace
  return tex
}

export { meadow } from './verge.js'
