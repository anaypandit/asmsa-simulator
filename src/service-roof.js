import * as T from 'three'
import { random } from './campus.js'
import { coolingBays } from './roofs.js'
import { span } from './construction.js'

// The 2024 photograph looking past the clock shows two pale housings.
// Scan slices separate their tops and the line of railing about a metre
// above them. The profile of the louvres and the braces are estimates.
export function legacyPlant(art, old) {
  const { box, part, bar } = old
  const steel = '#ced3c9',
    joint = '#757772',
    frame = '#d9d9c7',
    shadow = '#3c3533'
  for (const [a, b] of coolingBays) {
    const v = (a + b) / 2
    // Open support frame and tray above the lower roof.
    for (const u of [-34.99, -32.64, -30.26]) {
      box(u - 0.078, u + 0.078, a + 0.14, b - 0.14, 214.787, 215.106, shadow)
      for (const z of [a + 0.31, b - 0.31]) part(u, z, 214.296, 0.158, 0.162, 1.158, shadow)
    }
    box(-35.241, -29.918, a, b, 215.036, 215.553, steel)
    box(-35.268, -29.906, a - 0.035, b + 0.035, 215.514, 215.57, joint)
    box(-34.925, -30.291, a + 0.065, b - 0.062, 215.547, 217.446, shadow)
    box(-35.225, -29.929, a, b, 217.186, 217.83, steel)
    box(-35.293, -29.887, a - 0.042, b + 0.039, 217.156, 217.246, joint)
    box(-35.272, -29.896, a - 0.038, b + 0.026, 217.896, 217.975, frame)
    for (const [sign, end] of [
      [1, b],
      [-1, a],
    ]) {
      const finish = old.wall(sign > 0 ? 'z+' : 'z-', end)
      finish.panel(-32.587, 5.262, 215.065, 217.239, 0.037, frame)
      for (const k of [-34.997, -32.627, -30.211]) finish.panel(k, 0.041, 215.055, 217.846, 0.062, joint)
      finish.panel(-32.587, 5.403, 215.555, 215.61, 0.068, joint)
      finish.panel(-34.066, 0.781, 217.319, 217.709, 0.045, '#919994')
      finish.panel(-34.066, 0.682, 217.371, 217.657, 0.057, '#c6cbbf')
    }
    for (const [s, u] of [
      [-1, -35.241],
      [1, -29.919],
    ]) {
      for (let k = 0; k < 7; k++) {
        const y = 215.618 + k * 0.217
        const dx = (y - 215.518) * 0.126
        part(
          u - s * 0.242 + s * dx,
          v,
          y,
          0.168,
          b - a - 0.061,
          0.123,
          k % 2 ? '#786855' : '#645b4e',
          art.simple,
          0,
          'box',
          0,
          -s * 0.422,
        )
      }
      for (const z of [a + 0.047, v, b - 0.047])
        bar([u - s * 0.247, z, 215.51], [u, z, 217.216], 0.069, joint)
    }
    const y = 218.902
    for (const z of [a + 0.077, b - 0.077]) {
      span(-35.152, -29.964, 4, (x) => part(x, z, 218.418, 0.064, 0.061, 0.987, frame))
      for (const h of [218.284, y]) part(-32.557, z, h, 5.244, 0.058, 0.059, frame)
    }
    for (const u of [-35.152, -29.964]) {
      part(u, v, 218.418, 0.062, 0.062, 0.987, frame)
      for (const h of [218.284, y]) part(u, v, h, 0.056, b - a - 0.119, 0.057, frame)
    }
  }
  box(-36.925, -35.104, 6.119, 7.289, 216.041, 216.203, '#854e37')
  box(-36.863, -35.182, 6.179, 7.224, 210.088, 216.047, '#bdab8a', art.masonry)
  // Three short projections at the high roofline.
  for (const [u, v] of [
    [-4.347, -39.191],
    [3.024, -40.345],
    [3.39, -41.151],
  ]) {
    part(u, v, 220.426, 0.524, 0.555, 1.068, '#979f9a')
    part(u, v, 220.947, 0.668, 0.672, 0.116, '#d9dcd3')
  }
  box(-1.364, 1.378, -43.089, -35.107, 220.783, 222.292, '#969a94')
  box(-1.387, 1.398, -43.118, -35.081, 222.29, 222.382, '#5e615d')
  for (const z of [-42.457, -41.029, -39.598, -38.153, -36.721]) {
    part(-1.376, z, 221.928, 0.087, 1.361, 0.665, '#6b706f')
    part(-1.404, z, 221.943, 0.097, 1.209, 0.485, '#797f81')
  }
}

// Patchy runoff below the copings is most visible on the two north
// returns. The grain and individual marks are generated, not a copy
// of the reference photograph. The texture fades toward the bottom.
export function washMap() {
  const w = 512,
    h = 128,
    pixels = new Uint8ClampedArray(w * h * 4),
    rnd = random(9342)
  const field = (nx, ny) => {
    const n = nx + 1
    const r = Float32Array.from({ length: n * (ny + 1) }, () => rnd() - 0.5)
    return (x, y) => {
      const u = (x * nx) / w,
        v = (y * ny) / h
      const i = Math.floor(u),
        j = Math.floor(v)
      const a = u - i,
        b = v - j,
        c = i + j * n
      return ((1 - a) * r[c] + a * r[c + 1]) * (1 - b) + ((1 - a) * r[c + n] + a * r[c + n + 1]) * b
    }
  }
  const streak = field(58, 2),
    run = field(127, 9),
    patch = field(29, 14),
    speck = field(213, 84)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const j = (h - 1 - y) * w + x
      const t = y / h
      const edge = Math.exp(-t * 3.71)
      const trace = 0.43 * streak(x, y) + 0.32 * run(x, y) + 0.29 * patch(x, y) + 0.259 * speck(x, y)
      const dark = Math.min(
        0.786,
        Math.max(0, edge * 0.473 + 0.21 * Math.exp(-((t - 0.139) ** 2) * 391) + trace - 0.031),
      )
      const joint = y % 3 === 0 || (x + 4 * (Math.floor(y / 3) % 2)) % 8 === 0 ? 4 : 0
      const light = 238 + 15 * rnd() - joint - 195 * dark * (1 - t ** 2)
      pixels[4 * j] = light
      pixels[4 * j + 1] = light + 2.5 * dark
      pixels[4 * j + 2] = light + 12 * dark
      pixels[4 * j + 3] = 255
    }
  const tex = new T.DataTexture(new Uint8Array(pixels.buffer), w, h)
  tex.colorSpace = T.SRGBColorSpace
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipmapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}
export function agedRear(art, old) {
  const wash = new T.MeshLambertMaterial({ map: washMap() })
  // Height, setback and plan extents follow the stepped rims in roofs.js.
  for (const [u, a, b, r, h, openings] of [
    [
      -7.18,
      -46.75,
      -34.39,
      -7.3,
      221.54,
      [
        [-45.1, 1.88],
        [-41.25, 2.09],
        [-39.062, 0.666],
        [-37.949, 0.641],
        [-36.427, 1.079],
      ],
    ],
    [
      -6.49,
      -34.39,
      -23.86,
      -6.64,
      221.51,
      [
        [-31.467, 2.032],
        [-29.347, 0.691],
        [-28.101, 0.62],
        [-25.945, 1.867],
      ],
    ],
  ]) {
    const top = old.wall('x-', r)
    top.panel((a + b) / 2, b - a, 218.356, h - 0.097, 0.019, '#b8aa90', wash, 0.02, 'plane')
    top.panel((a + b) / 2, b - a + 0.043, h - 0.103, h + 0.016, 0.082, '#bfc0bc')
    const back = old.wall('x-', u)
    for (const [v, w] of openings)
      back.pane(v, w, 216.956, 218.638, {
        columns: w > 1.4 ? 2 : 1,
        tint: '#292623',
        trim: '#5b5547',
        frame: 0.045,
        rails: [217.662],
        sill: false,
        offset: u - r + 0.025,
      })
    for (const k of [-3.561, -8.44]) top.panel(b + k, 0.201, 219.828, 219.991, 0.053, '#524940')
  }
  const service = old.wall('x-', -36.955)
  service.panel(-0.877, 13.923, 211.438, 214.586, 0.015, '#b8a48a', wash, 0.024, 'plane')
  service.panel(-0.861, 14.037, 214.569, 214.674, 0.064, '#655951')
  service.panel(2.772, 0.288, 212.692, 212.814, 0.087, '#443e37')
}
