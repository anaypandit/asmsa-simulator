import * as T from 'three'
import { random, surface as ground, clamp } from './campus.js'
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

// The painted turf mask keeps grass off roads, buildings and sidewalks.
export function meadow(scene, canvas, low) {
  const g = document.createElement('canvas')
  g.width = 832
  g.height = 576
  const c = g.getContext('2d')
  c.drawImage(canvas, 0, 0, 832, 576)
  const data = c.getImageData(0, 0, 832, 576).data
  const rnd = random(318),
    pos = [],
    values = []
  const green = new T.Color()
  for (let j = 0; j < (low ? 20500 : 55000); j++) {
    const x = rnd() * 157 - 93,
      z = rnd() * 72 - 42
    const i = (Math.floor((x + 208) * 2) + Math.floor((z + 144) * 2) * 832) * 4
    if (
      [i, i - 4, i + 4, i - 3328, i + 3328].some(
        (k) => data[k + 1] < data[k] + 14 || data[k + 1] < data[k + 2] + 30,
      )
    )
      continue
    const base = ground(x, z) - 0.025
    green.setHSL(0.205 + rnd() * 0.035, 0.34 + rnd() * 0.17, 0.36 + rnd() * 0.21, T.SRGBColorSpace)
    const { r, g, b } = green
    for (let k = -1; k <= 1; k++) {
      const offset = k * 0.051,
        len = 0.058 + rnd() * 0.065
      pos.push(
        x + offset - 0.019,
        base,
        z,
        x + offset + 0.019,
        base,
        z + 0.044,
        x + offset * 1.48 + 0.022,
        base + len,
        z + 0.035,
      )
      values.push(r * 0.63, g * 0.68, b * 0.56, r * 0.63, g * 0.68, b * 0.56, r * 1.36, g * 1.32, b * 1.08)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(values, 3))
  geo.computeVertexNormals()
  const grass = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))
  grass.receiveShadow = true
  scene.add(grass)
}
