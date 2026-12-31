import { PI } from './campus.js'

// The planter light and the square receptacle appear in two ASMSA
// photographs of the courtyard. Coordinates and heights are estimated.
// The ribbed jacket, curved cover and clips are visual approximations.
// The planter sits higher than the adjoining sloped walk. The
// median of the five nearest returns is 206.46 m NAVD88.
export const lampBase = 0.46,
  lampLens = 2.49,
  binLid = 0.968
export function planterLight({ shape, beam, poly, light, simple }, x, y, z) {
  const steel = '#96958c',
    rim = '#777976',
    dark = '#585b57'
  const ring = (h, w, d, c, mat) => shape('cyl', x, y + h, z, w, d, w, c, 0, mat)
  ring(0.038, 0.192, 0.148, '#777673')
  ring(0.131, 0.157, 0.123, steel)
  ring(1.229, 0.128, 2.229, steel)
  ring(2.285, 0.165, 0.157, dark)
  ring(2.313, 0.198, 0.09, steel)
  const at = (a, r, h) => [x + r * Math.cos(a), y + h, z + r * Math.sin(a)]
  const pairs = [
    [2.341, 0.093],
    [2.403, 0.166],
    [lampLens, 0.197],
    [2.582, 0.224],
    [2.63, 0.199],
    [2.692, 0.134],
    [2.747, 0.064],
    [2.762, 0.011],
  ]
  for (let k = 0; k < 16; k++) {
    const a = (k * PI) / 8,
      b = ((k + 1) * PI) / 8
    for (let i = 1; i < pairs.length; i++) {
      const [h, r] = pairs[i - 1],
        [u, s] = pairs[i]
      const mid = i < 4
      poly(
        [at(a, r, h), at(b, r, h), at(b, s, u), at(a, s, u)],
        mid ? '#acb4b2' : k % 4 === 1 ? '#a9aba8' : '#8d918f',
        mid ? light : simple,
      )
      if (k % 4 === 0 && mid) beam(at(a, r + 0.002, h), at(a, s + 0.006, u), 0.014, dark, 'cyl')
    }
  }
  ring(2.586, 0.469, 0.027, rim)
  ring(2.604, 0.475, 0.019, steel)
  ring(2.761, 0.068, 0.025, rim)
}

export function courtyardBin({ shape, poly }, x, y, z) {
  const body = '#8d939a',
    silver = '#a9adb0',
    seam = '#727980'
  const panel = (u, h, v, w, l, d, c) => shape('box', x + u, y + h, z + v, w, l, d, c)
  panel(0, 0.028, 0, 0.579, 0.083, 0.561, '#4f5251')
  panel(0, 0.392, 0, 0.624, 0.68, 0.62, seam)
  for (const s of [-1, 1]) {
    panel(s * 0.313, 0.391, 0, 0.012, 0.667, 0.588, body)
    panel(0, 0.392, s * 0.314, 0.594, 0.666, 0.012, body)
    for (let j = 1; j < 13; j++) {
      const h = 0.056 + j * 0.052
      panel(s * 0.32, h, 0, 0.008, 0.009, 0.588, seam)
      panel(0, h, s * 0.321, 0.588, 0.009, 0.008, seam)
    }
    for (const t of [-1, 1]) {
      panel(s * 0.302, 0.396, t * 0.303, 0.051, 0.687, 0.047, silver)
      panel(s * 0.247, 0.809, t * 0.258, 0.033, 0.211, 0.032, seam)
    }
  }
  panel(0, 0.725, 0, 0.653, 0.023, 0.651, seam)
  panel(0, 0.739, 0, 0.586, 0.012, 0.586, '#2e3435')
  panel(0, 0.749, 0, 0.454, 0.009, 0.454, '#161b1e')
  // A strip of daylight is visible between the lid and the rim.
  const point = (k, s, drop = 0) => {
    const t = k / 12
    return [x + 0.686 * (t - 0.5), y + binLid - 0.051 * (2 * t - 1) ** 2 - drop, z + s * 0.337]
  }
  for (let k = 0; k < 12; k++) {
    poly([point(k, -1), point(k + 1, -1), point(k + 1, 1), point(k, 1)], silver)
    poly([point(k, -1, 0.028), point(k + 1, -1, 0.028), point(k + 1, 1, 0.028), point(k, 1, 0.028)], seam)
    for (const s of [-1, 1])
      poly([point(k, s), point(k + 1, s), point(k + 1, s, 0.028), point(k, s, 0.028)], body)
  }
  for (const s of [-1, 1]) panel(0.342 * s, 0.899, 0, 0.01, 0.036, 0.675, seam)
}
