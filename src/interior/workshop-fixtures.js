import { half, sequence, seed } from './model.js'
import { maple, oak, ink, paper, steel, navy } from './furniture.js'

const sides = [-1, 1]
const dark = 'metal #414b52',
  beam = 'metal #667887',
  bolt = 'metal #99a2a4'
const wood = ['oak #c89d68', 'oak #d2b182', 'oak #97704e', 'oak #b5885d', 'oak #e0c7a3']
const tones = ['#c1a074', '#b09066', '#c5a684', '#c7ac80', '#a8825f']

export function carton(f, w = 0.53, d = 0.41, h = 0.36, i = 0) {
  f.box(0, h * 0.5, 0, w, h, d, tones[i % tones.length])
  f.box(0, h + 0.001, 0, w * 0.996, 0.004, 0.035, '#d8bd92')
  for (const s of sides) {
    f.box(s * w * 0.5, h * 0.875, 0, 0.003, h * 0.25, 0.035, '#d8bd92')
    f.box(0, h * 0.937, s * d * 0.5, w * 0.994, 0.012, 0.004, '#927456')
    f.box(-w * 0.2, h * 0.557, s * (d * 0.5 + 0.003), w * 0.285, h * 0.308, 0.003, paper)
    for (let j = 0; j < 3; j++)
      f.box(
        -w * 0.213,
        h * (0.612 - 0.063 * j),
        s * (d * 0.5 + 0.005),
        w * (j === 0 ? 0.188 : 0.216),
        0.006,
        0.002,
        ink,
      )
    f.soft(w * 0.224, h * 0.658, s * (d * 0.5 + 0.001), w * 0.176, h * 0.071, 0.003, '#644d35')
  }
}
export function tub(f, w = 0.54, d = 0.422, h = 0.354, c = '#3a606b') {
  f.soft(0, h * 0.46, 0, w - 0.035, h * 0.92, d - 0.029, c)
  for (const s of sides) {
    f.box(0, h * 0.855, s * (d / 2 - 0.01), w - 0.016, 0.032, 0.023, '#718186')
    f.box(0, h * 0.708, s * (d / 2 - 0.011), w * 0.37, 0.052, 0.029, ink)
    f.box(0, h * 0.461, s * (d / 2 - 0.01), w * 0.239, 0.062, 0.013, '#d9d5c6')
  }
  f.soft(0, h - 0.029, 0, w, 0.057, d, '#617077')
  for (let i = -2; i < 3; i++) f.box(i * w * 0.166, h, 0, 0.015, 0.005, d * 0.79, beam)
}
export function potStack(f, w = 0.33, n = 4, c = '#b66948') {
  f.cyl(0, w * 0.33, 0, w * 0.759, w * 0.667, c)
  for (let i = 0; i < n; i++) {
    const h = w * (0.51 + 0.229 * i)
    f.cyl(0, h, 0, w * 0.891, w * 0.244, c)
    f.cyl(0, h + 0.129 * w, 0, w, w * 0.079, c)
    if (i === n - 1) {
      f.cyl(0, h + 0.17 * w, 0, w * 0.821, 0.009, '#794632')
      f.cyl(0, h + 0.183 * w, 0, w * 0.68, 0.005, '#5d3629')
    }
  }
}
function shelfLoad(f, w, d, type, rnd, row) {
  const n = Math.max(1, Math.floor(w / 0.463))
  const span = w / n
  if (type === 'timber') {
    const count = 3 + Math.floor(rnd() * 3)
    for (let j = 0; j < count; j++) {
      const y = 0.033 + j * 0.067
      for (const s of sides)
        f.box(
          (rnd() - 0.5) * 0.117,
          y,
          s * 0.144,
          w - 0.024 - rnd() * 0.225,
          0.061,
          0.254,
          wood[(row + j) % 5],
          (rnd() - 0.5) * 0.027,
        )
    }
    if (row < 2) for (const s of sides) f.box(w * 0.358 * s, count * 0.067, 0.002, 0.048, 0.008, 0.543, ink)
    return
  }
  sequence(-w / 2 + span / 2, w / 2 - span / 2, n, (x, k) => {
    const j = k + row
    if ((row > 1 && rnd() < 0.143) || (row === 1 && k > 0 && rnd() < 0.061)) return
    const g = f.at(x, (rnd() - 0.5) * 0.047, (rnd() - 0.5) * 0.075)
    const h = 0.226 + rnd() * 0.126
    if (type === 'pottery' && j % 4 !== 0)
      potStack(g, 0.299 + 0.043 * rnd(), 2 + (j % 3), j % 3 === 0 ? '#6c7166' : '#b46f52')
    else if (type === 'towels') {
      for (let i = 0; i < 3 + (k % 2); i++)
        g.soft(
          (rnd() - 0.5) * 0.031,
          0.05 + 0.096 * i,
          0,
          span * 0.939,
          0.096,
          d - 0.074,
          'fabric ' + ['#ebe3c2', '#aabbb6', '#a3a6aa', '#8b9293'][row % 4],
          (rnd() - 0.5) * 0.048,
        )
    } else if (type === 'boxes' || j % 3 === 0) carton(g, span - 0.052, d - 0.084, h, j)
    else tub(g, span - 0.048, d - 0.087, h, j % 2 ? '#355766' : '#717d7f')
  })
}
export function rack(f, w = 2.2, d = 0.747, type = 'bins', tall = true) {
  const n = tall ? 4 : 3,
    h = 0.53 * n + 0.117
  const rnd = seed([f.x, f.z, type])
  for (const s of sides) {
    const x = s * (w / 2 - 0.035)
    for (const t of sides) {
      const z = t * (d / 2 - 0.031)
      f.box(x, h / 2, z, 0.058, h, 0.058, beam)
      f.box(x, 0.049, z, 0.095, 0.097, 0.092, dark)
      f.shade(x, z, 0.097, 0.088, 0.48)
    }
    f.beam([x, 0.16, -d * 0.439], [x, h * 0.5, d * 0.44], 0.027, bolt, 0.032)
    f.beam([x, h * 0.5, d * 0.44], [x, h - 0.082, -d * 0.439], 0.027, bolt, 0.032)
  }
  for (let j = 0; j <= n; j++) {
    const y = 0.131 + j * 0.522
    f.box(0, y, 0, w - 0.024, 0.044, d - 0.054, 'oak #b6a27d')
    for (const t of sides)
      f.box(0, y - 0.012, t * (d / 2 - 0.019), w, 0.074, 0.036, type === 'timber' ? '#995634' : '#7d8c90')
    if (j < n) shelfLoad(f.at(0, 0, 0, y + 0.022), w - 0.134, d - 0.073, type, rnd, j)
  }
  f.block(0, 0, w, d, h)
  f.shade(0, 0, w - 0.145, d - 0.112, 0.43)
}
export function trolley(f, packed = false, c = beam) {
  const w = 1.069,
    d = 0.603
  for (const i of sides)
    for (const j of sides) {
      const x = 0.431 * i,
        z = 0.223 * j
      f.cylinder(x, 0.063, z, 0.123, 0.04, 0.123, 'rubber #313536', 0, half)
      f.cylinder(x, 0.063, z, 0.066, 0.05, 0.066, bolt, 0, half)
      f.box(x, 0.118, z, 0.039, 0.073, 0.029, dark)
      f.shade(x, z, 0.14, 0.066, 0.47)
    }
  for (const h of [0.177, 0.765]) {
    f.box(0, h, 0, w, 0.039, d, c)
    f.box(0, h + 0.02, 0, 1.04, 0.011, 0.572, 'rubber #54575c')
    for (const s of sides) f.box(0, h + 0.039, d * 0.48 * s, w, 0.079, 0.027, c)
  }
  for (const i of sides) {
    const x = i * 0.506,
      y = i === 1 ? 0.916 : 0.817
    for (const s of sides) f.cyl(x, (y + 0.16) * 0.5, s * 0.267, 0.029, y - 0.16, c)
    f.rod([x, y, -0.28], [x, y, 0.28], 0.032, c)
  }
  if (packed) {
    carton(f.at(-0.22, 0.025, 0.08, 0.79), 0.413, 0.348, 0.325, 2)
    tub(f.at(0.221, -0.025, 0, 0.79), 0.411, 0.451, 0.218)
    carton(f.at(0.168, 0.019, -0.082, 0.202), 0.53, 0.341, 0.296)
  }
  f.block(0, 0, w, d, packed ? 1.109 : 0.939)
}
export function easel(f, m = maple) {
  for (const s of sides) {
    const x = s * 0.48
    f.beam([x, 0.0114, -0.295], [x, 0.764, -0.061], 0.072, m, 0.076)
    f.beam([x, 0.0114, 0.295], [x, 0.764, 0.061], 0.072, m, 0.076)
    f.box(x, 0.43, 0, 0.079, 0.069, 0.338, m)
    f.shade(x, 0, 0.082, 0.496, 0.44)
  }
  f.box(0, 0.793, 0, 1.414, 0.092, 0.104, m)
  f.box(0, 0.424, 0, 0.938, 0.084, 0.082, oak)
  f.block(0, 0, 1.42, 0.56, 0.834)
}
export function workTable(f, w = 2.32, d = 1.093) {
  for (const s of sides) {
    const x = (w / 2 - 0.188) * s
    for (const j of sides) {
      const z = (d / 2 - 0.106) * j
      f.box(x, 0.409, z, 0.099, 0.793, 0.109, oak)
      f.box(x, 0.033, z, 0.102, 0.061, 0.112, dark)
      f.shade(x, z, 0.11, 0.122, 0.56)
      for (const h of [0.205, 0.704]) f.cylinder(x, h, z + 0.059 * j, 0.028, 0.013, 0.028, steel, 0, half)
    }
    f.box(x, 0.198, 0, 0.093, 0.111, d - 0.177, 'oak #a47e51')
    f.box(0, 0.71, (d * 0.5 - 0.126) * s, w - 0.23, 0.118, 0.05, 'oak #af8051')
  }
  f.box(0, 0.163, 0, w - 0.36, 0.079, d - 0.241, oak)
  f.box(0, 0.226, 0, w - 0.372, 0.049, d - 0.235, 'oak #cba776')
  f.box(0, 0.802, 0, w, 0.094, d, 'oak #b9874e')
  for (let k = 0; k < 8; k++)
    f.box(
      0,
      0.85,
      ((k + 0.5) / 8 - 0.5) * d,
      w - 0.014,
      0.011,
      d / 8 - 0.002,
      ['oak #d6b186', 'oak #c99c6c', 'oak #dab17d'][k % 3],
    )
  f.block(0, 0, w, d, 0.865)
  f.shade(0, 0, w - 0.23, d - 0.191, 0.375)
}
export function smallHouse(f, width = 0.373, c = maple) {
  const w = width,
    h = w * 0.759
  f.box(0, h * 0.5, 0, w, h, w * 0.829, c)
  f.box(0, 0.014, 0, w * 1.152, 0.026, w * 0.968, oak)
  f.cylinder(0, h * 0.62, w * 0.419, w * 0.23, 0.013, w * 0.23, '#322b24', 0, half)
  f.rod([0, h * 0.354, w * 0.37], [0, h * 0.354, w * 0.642], w * 0.051, oak)
  for (const s of sides) {
    const z = s * 0.413 * w
    f.poly(
      [
        [-w / 2, h, z],
        [0, h + w * 0.423, z],
        [w / 2, h, z],
      ],
      c,
    )
    f.box(s * w * 0.28, h + 0.191 * w, 0, w * 0.763, w * 0.093, w * 1.08, 'oak #865630', 0, 0, -s * 0.699)
  }
}
export function samples(f, w, caption = 'Wood samples') {
  const board = '#343f43'
  f.box(0, 0, 0, w, 1.038, 0.053, board)
  f.label(0, 0.356, 0.031, w * 0.83, 0.195, caption, null, paper)
  sequence(-w * 0.382, w * 0.382, 5, (x, i) => {
    f.box(x, -0.061, 0.058, w * 0.157, 0.417, 0.047, wood[i])
    f.label(
      x,
      -0.365,
      0.035,
      w * 0.164,
      0.102,
      ['Ash', 'Maple', 'Walnut', 'Oak', 'Pine'][i],
      null,
      '#f1ebdd',
    )
  })
}
export function benchSeat(f) {
  for (const s of sides) {
    const x = 0.665 * s
    f.box(x, 0.246, 0, 0.07, 0.435, 0.366, dark)
    f.box(x, 0.035, 0, 0.128, 0.07, 0.566, dark)
    f.box(x, 0.598, -0.248, 0.069, 0.587, 0.054, dark, 0, -0.14)
    f.shade(x, 0, 0.138, 0.59, 0.554)
  }
  for (let i = -2; i <= 2; i++) f.box(0, 0.459, i * 0.089, 1.78, 0.043, 0.082, oak)
  for (let i = 0; i < 3; i++)
    f.box(0, 0.614 + i * 0.101, -0.265 - i * 0.012, 1.78, 0.097, 0.042, maple, 0, -0.119)
  f.block(0, 0, 1.798, 0.619, 0.887)
}
export function chairStack(f, n = 5, c = navy) {
  for (let i = 0; i < n; i++) {
    const y = 0.437 + i * 0.103,
      z = i * 0.058
    for (const s of sides) {
      if (!i) for (const t of sides) f.cyl(s * 0.219, 0.019, t > 0.1 ? 0.211 : -0.186, 0.03, 0.041, dark)
      f.rod([s * 0.219, y - 0.406, z - 0.186], [s * 0.198, y + 0.309, z - 0.252], 0.023, steel)
      f.rod([s * 0.218, y - 0.408, z + 0.211], [s * 0.211, y - 0.025, z + 0.113], 0.024, steel)
      f.rod([s * 0.205, y - 0.018, z - 0.221], [s * 0.204, y - 0.019, z + 0.144], 0.03, dark)
    }
    f.soft(0, y, z, 0.462, 0.062, 0.423, 'fabric ' + c)
    f.soft(0, y + 0.243, z - 0.211, 0.433, 0.253, 0.052, 'fabric ' + c, 0, -0.129)
  }
  f.block(0, 0.105, 0.493, 0.779, 0.685 + n * 0.105)
  f.shade(0, 0.073, 0.498, 0.49, 0.471)
}

// An open, turned bowl with a narrow contrasting band. Both sides of
// the curved lip are visible when the camera is over a workbench.
export function turnedBowl(f, w) {
  const r = w * 0.5
  const profile = [
    [0.36, 0.036],
    [0.49, 0.096],
    [0.722, 0.27],
    [0.901, 0.55],
    [0.972, 0.741],
    [1, 0.836],
    [0.911, 0.851],
    [0.827, 0.599],
    [0.66, 0.344],
    [0.384, 0.174],
  ]
  const ring = (i, [radius, h]) => [
    Math.sin((i * Math.PI) / 12) * r * radius,
    h * r,
    Math.cos((i * Math.PI) / 12) * r * radius,
  ]
  for (let j = 1; j < profile.length; j++) {
    const a = profile[j - 1],
      b = profile[j]
    const wood = j === 4 ? 'oak #724227' : j === 6 ? maple : 'oak #bf8a50'
    for (let i = 0; i < 24; i++) f.poly([ring(i, a), ring(i + 1, a), ring(i + 1, b), ring(i, b)], wood)
  }
  f.cyl(0, r * 0.024, 0, w * 0.36, r * 0.048, oak)
  f.cyl(0, r * 0.117, 0, w * 0.384, r * 0.117, 'oak #af7c48')
}

export function modelBridge(f) {
  const walnut = 'oak #926337'
  const bend = (t) => 0.05 + 0.218 * (1 - t * t)
  sequence(-1, 1, 17, (t, i) => {
    const x = 0.697 * t,
      h = bend(t)
    f.box(x, h, 0, 0.085, 0.033, 0.355, i % 2 ? maple : oak, 0, 0, -0.51 * t)
    for (const s of sides) {
      const z = 0.164 * s
      if (i % 2 === 0) f.box(x, h + 0.048, z, 0.023, 0.195, 0.021, walnut)
      if (!i) continue
      for (const y of [-0.036, 0.137])
        f.beam([x - 0.087, bend(t - 0.125) + y, z], [x, h + y, z], 0.022, walnut)
    }
  })
  for (const s of sides) f.box(0.66 * s, 0.023, 0, 0.139, 0.044, 0.374, walnut)
}
