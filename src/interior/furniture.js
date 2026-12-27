import { half, sequence, seed } from './model.js'

export const steel = 'metal #b3b6b4',
  ink = '#23262a',
  oak = 'oak #b78151',
  maple = 'oak #d7b281',
  paper = '#edece2',
  chalk = '#f0f0e9'
export const teal = '#268096',
  navy = '#233c56',
  moss = '#8a9966',
  clay = '#a35d45',
  graphite = '#464c4e'
export const chairs = [teal, navy, moss, '#526364', '#799da5', '#464d52']

export function planter(f, h = 1.24, variation = 8) {
  const r = Math.min(0.265, h * 0.21),
    y = h * 0.37,
    random = seed(variation)
  f.cyl(0, y * 0.51, 0, 2 * r * 0.88, y * 0.94, 'stone #c8c2af')
  f.cyl(0, y * 0.933, 0, 2 * r, y * 0.124, 'stone #ded7c2')
  f.cyl(0, y * 0.981, 0, 2 * r * 0.85, 0.026, '#342d25')
  f.cyl(0, 0.033, 0, 2 * r * 0.71, 0.066, '#615546')
  for (let i = 0; i < 17; i++) {
    const a = random() * Math.PI * 2,
      x = f.at(0, 0, a)
    const high = y + h * (0.27 + random() * 0.34),
      depth = h * (0.07 + random() * 0.23)
    const color = ['#405f39', '#6c864f', '#415738', '#76874d', '#527242'][i % 5]
    x.rod([0, y * 0.74, 0], [0, high, depth], h * 0.0075, '#455933')
    x.ball(
      0,
      high,
      depth,
      h * (0.054 + 0.046 * random()),
      h * 0.28,
      h * 0.014,
      color,
      0,
      0.62 + random() * 0.96,
      0.22 * random(),
    )
  }
  if (f.y < 0.15) f.block(0, 0, r * 1.87, r * 1.87, y)
  f.shade(0, 0, r * 1.65, r * 1.65, 0.56)
}
export function book(f, w = 0.18, color = '#345877', h = 0.029, d = 0.255) {
  f.box(0, h / 2, 0, w, h, d, '#e9e1c5')
  f.box(-w * 0.5, h / 2, 0, 0.008, h + 0.004, d + 0.006, color)
  for (const y of [0, h]) f.box(0, y, 0, w + 0.007, 0.0038, d + 0.006, color)
  f.box(-w * 0.23, h + 0.003, 0, w * 0.047, 0.003, d * 0.91, '#e0c18e')
  f.box(0, h + 0.003, d * -0.24, w * 0.49, 0.004, 0.015, paper)
}
export function cup(f, color = '#e0ddd0') {
  f.cyl(0, 0.066, 0, 0.085, 0.132, color)
  f.cyl(0, 0.133, 0, 0.088, 0.009, paper)
  f.cyl(0, 0.138, 0, 0.071, 0.005, '#5d412e')
  for (const y of [0.041, 0.104]) f.rod([0.036, y, 0], [0.072, y, 0], 0.011, color)
  f.cyl(0.072, 0.073, 0, 0.011, 0.069, color)
}
export function table(f, w = 1.6, d = 0.79, h = 0.749, color = 'oak #d7c6aa', round = false, solid = true) {
  if (round) {
    f.cyl(0, h - 0.034, 0, w, 0.044, '#716d61', d)
    f.cyl(0, h - 0.016, 0, w + 0.004, 0.031, color, d + 0.004)
  } else {
    f.box(0, h - 0.032, 0, w, 0.047, d, '#686465')
    f.box(0, h - 0.015, 0, w + 0.003, 0.03, d + 0.003, color)
    f.box(0, h - 0.086, 0, w * 0.91, 0.074, d * 0.79, 'metal #8c8b84')
  }
  if (round || w < 0.72) {
    f.cyl(0, (h - 0.05) / 2, 0, 0.085, h - 0.05, steel)
    f.cyl(0, 0.035, 0, Math.min(0.62, w * 0.69), 0.043, 'metal #767c7c')
    f.cyl(0, 0.067, 0, 0.158, 0.045, steel)
  } else
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        const at = f.at(x * (w / 2 - 0.078), z * (d / 2 - 0.078))
        at.cyl(0, h / 2, 0, 0.043, h - 0.052, steel)
        at.cyl(0, 0.022, 0, 0.05, 0.044, ink)
        at.shade(0, 0, 0.045, 0.045, 0.69)
      }
  if (solid) f.block(0, 0, w, d, h)
}
export function chair(f, color = teal, style = 'chair', solid = true) {
  const desk = style === 'office',
    tall = style === 'stool',
    padded = desk || style === 'soft'
  const h = tall ? 0.641 : 0.448,
    b = h + 0.053
  f.seat(h + (padded ? 0.043 : 0.0225), style)
  if (desk) {
    f.cyl(0, 0.218, 0, 0.081, 0.358, ink)
    f.cyl(0, 0.273, 0, 0.058, 0.232, steel)
    for (let i = 0; i < 5; i++) {
      const leg = f.at(0, 0, i * 2.513274)
      leg.beam([0, 0.123, 0], [0, 0.069, 0.29], 0.039, ink, 0.048)
      leg.ball(0, 0.047, 0.296, 0.061, 0.079, 0.077, ink)
    }
  } else {
    for (const s of [-1, 1])
      for (const j of [-1, 1]) {
        const x = s * 0.234,
          z = j * 0.226
        f.rod([x, 0.029, z], [s * 0.181, h - 0.036, j * 0.156], 0.023, style === 'dark' ? ink : steel)
        f.cyl(x, 0.017, z, 0.032, 0.033, ink)
      }
    if (tall) f.rod([-0.219, 0.224, 0.195], [0.219, 0.224, 0.195], 0.026, steel)
  }
  const cloth = padded ? 'fabric ' + color : color
  f.soft(0, h, 0, 0.46, padded ? 0.086 : 0.045, 0.438, cloth, 0, -0.031)
  if (!tall) {
    for (const i of [-1, 1]) {
      f.rod([i * 0.185, h - 0.045, -0.104], [i * 0.192, b + 0.31, -0.246], 0.026, desk ? ink : steel)
      if (desk) {
        f.box(0.241 * i, b + 0.091, -0.038, 0.029, 0.239, 0.039, ink)
        f.soft(0.241 * i, b + 0.208, -0.048, 0.071, 0.044, 0.284, ink)
      }
    }
    f.soft(
      0,
      b + (desk ? 0.231 : 0.194),
      -0.22,
      0.467,
      desk ? 0.5 : 0.342,
      padded ? 0.071 : 0.047,
      cloth,
      0,
      -0.146,
    )
    if (!padded)
      for (let i = -3; i <= 3; i++)
        f.box(0.048 * i, b + 0.129, -0.24, 0.014, 0.079, 0.006, '#303b3d', 0, -0.146)
  }
  if (solid) f.block(0, -0.015, desk ? 0.535 : 0.461, 0.454, tall ? h + 0.04 : desk ? 1 : 0.883)
}
export function sofa(f, w = 1.94, color = 'fabric #2f4055') {
  const n = Math.max(1, Math.round(w / 0.75))
  const d = 0.862
  for (const i of [-1, 1])
    for (const j of [-1, 1]) f.cyl(i * (w / 2 - 0.091), 0.071, j * 0.32, 0.05, 0.142, steel)
  f.soft(0, 0.24, 0, w, 0.257, d, color)
  f.soft(0, 0.57, -0.31, w - 0.03, 0.569, 0.254, color, 0, -0.084)
  for (const i of [-1, 1]) f.soft(i * (w / 2 - 0.093), 0.463, 0.017, 0.195, 0.47, 0.806, color)
  const step = (w - 0.374) / n
  for (let k = 0; k < n; k++) {
    const x = step * (k - (n - 1) / 2)
    f.soft(x, 0.403, 0.11, step - 0.012, 0.164, 0.651, color, 0, -0.029)
    f.soft(x, 0.683, -0.214, step - 0.009, 0.44, 0.183, color, 0, -0.094)
  }
  f.block(0, 0, w, d, 0.932)
  f.shade(0, 0, w - 0.07, d - 0.18, 0.53)
}
function display(g, w, h, name) {
  const bg = g.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#0f283c')
  bg.addColorStop(1, '#30717e')
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  for (let j = 0; j < 3; j++) {
    g.beginPath()
    g.moveTo(0, h)
    for (let i = 0; i <= 48; i++) {
      const x = i / 48
      g.lineTo(
        x * w,
        h *
          (0.64 +
            0.111 * j +
            0.045 * Math.sin(x * 11 + j * 2) +
            0.056 * Math.sin(x * 7.7 + j) +
            0.018 * Math.cos(x * 62)),
      )
    }
    g.lineTo(w, h)
    g.closePath()
    g.fillStyle = ['#518c8f', '#326877', '#1a4454'][j]
    g.fill()
  }
  g.fillStyle = '#f4cc72'
  g.beginPath()
  g.arc(w * 0.839, h * 0.248, h * 0.098, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = 'white'
  g.textAlign = 'left'
  g.font = '600 ' + Math.round(h * 0.123) + 'px Arial'
  g.fillText(name, w * 0.076, h * 0.359, w * 0.62)
  g.font = '500 ' + Math.round(h * 0.052) + 'px Arial'
  g.fillText('HOT SPRINGS    /    ARKANSAS', w * 0.079, h * 0.469, w * 0.62)
}
export function screen(f, w = 1.54, name = 'ASMSA', on = true) {
  const h = w * 0.5625
  f.box(0, 0, 0, w + 0.04, h + 0.04, 0.063, ink)
  f.box(0, 0, 0.032, w, h, 0.005, '#171c24')
  f.box(w * 0.455, -h * 0.5 - 0.009, 0.033, 0.018, 0.005, 0.004, 'glow #95bdea')
  if (on) {
    const illustration = typeof name === 'object' ? name : null
    f.panel(
      0,
      0,
      0.036,
      w - 0.02,
      h - 0.02,
      illustration?.key ?? 'display-' + name,
      illustration?.paint ?? ((g, w, h) => display(g, w, h, name)),
      0,
      0,
      true,
    )
  }
}
export function computer(f, design = 'ASMSA', on = false) {
  f.soft(0, 0.016, 0, 0.28, 0.027, 0.169, 'metal #494e52')
  f.box(0, 0.178, -0.035, 0.045, 0.343, 0.042, '#30343b')
  screen(f.at(0, 0.012, 0, 0.318), 0.507, design, on)
  f.box(-0.022, 0.015, 0.279, 0.388, 0.03, 0.143, '#34363c')
  for (let i = 0; i < 5; i++) f.box(-0.024, 0.032, 0.23 + i * 0.024, 0.361, 0.006, 0.019, '#4c5056')
  f.ball(0.233, 0.028, 0.291, 0.072, 0.051, 0.118, '#2a2d2e')
  f.rod([0, 0.02, 0.169], [0, 0.019, 0.027], 0.006, ink)
}
// The two sinks share a tap. Recess both bowls through the counter
// so the drain and the steel reveal stay visible from the work aisle.
export function doubleSink(q, w, depth) {
  const span = 0.892,
    quartz = 'stone #e6e2d8',
    brushed = 'brushed #a9a9a7',
    stainless = 'brushed #bec1c0'
  for (const s of [-1, 1]) {
    q.box((s * (w + span)) / 4, 0.88, 0, (w - span) / 2, 0.059, depth, quartz)
    const strip = (depth - 0.448) / 2
    q.box(0, 0.88, s * (0.224 + strip / 2), span, 0.059, strip, quartz)
    q.box(0, 0.843, s * 0.219, span, 0.142, 0.014, stainless)
    q.box(s * 0.44, 0.843, 0, 0.015, 0.142, 0.438, stainless)
    q.box(s * 0.217, 0.776, 0, 0.43, 0.017, 0.435, 'metal #777979')
    q.cyl(s * 0.216, 0.786, 0.042, 0.081, 0.008, ink)
    q.cyl(s * 0.216, 0.791, 0.042, 0.064, 0.006, brushed)
  }
  q.box(0, 0.842, 0, 0.032, 0.114, 0.444, steel)
  q.cyl(0, 1.006, 0.291, 0.036, 0.199, steel)
  let p = [0, 1.105, 0.291]
  for (let i = 1; i <= 8; i++) {
    const a = (i * Math.PI) / 8,
      n = [0, 1.105 + 0.118 * Math.sin(a), 0.173 + 0.118 * Math.cos(a)]
    q.rod(p, n, 0.032, steel)
    p = n
  }
  q.cyl(0, 1.063, 0.055, 0.039, 0.084, brushed)
  q.cyl(0.042, 0.926, 0.29, 0.034, 0.043, steel)
  q.rod([0.042, 0.926, 0.29], [0.113, 1.024, 0.291], 0.017, steel)
}
export function cabinet(f, w = 1.8, d = 0.54, h = 0.91, color = maple, solid = true) {
  const n = Math.max(1, Math.round(w / 0.49)),
    width = w / n
  f.box(0, 0.067, 0, w - 0.064, 0.128, d - 0.089, '#383533')
  f.box(0, (h + 0.04) * 0.5, 0, w - 0.012, h - 0.15, d - 0.022, '#6e604d')
  for (let i = 0; i < n; i++) {
    const x = width * (i - (n - 1) * 0.5)
    f.box(x, (h + 0.052) / 2, d / 2, width - 0.009, h - 0.163, 0.03, color)
    const a = x + (i % 2 ? -1 : 1) * (width * 0.5 - 0.049)
    f.rod([a, h - 0.312, d / 2 + 0.044], [a, h - 0.157, d / 2 + 0.044], 0.017, 'metal #4e5053')
    for (const y of [h - 0.305, h - 0.166]) f.rod([a, y, d / 2 + 0.046], [a, y, d / 2], 0.013, ink)
  }
  f.box(0, h - 0.029, 0, w + 0.028, 0.055, d + 0.061, 'stone #c0c2bd')
  if (solid) f.block(0, 0.01, w, d + 0.05, h)
}
export function stacks(f, width = 2.5, h = 1.38, rows = 4, double = false, n = Math.ceil(width / 0.996)) {
  const depth = double ? 0.59 : 0.31
  f.box(0, h / 2, 0, width, h, 0.036, '#51483d')
  for (let i = 0; i <= n; i++)
    f.box(width * (i / n - 0.5), h / 2, 0, 0.035, h, depth, i === 0 || i === n ? oak : paper)
  f.box(0, h, 0, width + 0.101, 0.044, depth + 0.026, oak)
  for (let j = 0; j <= rows; j++) {
    const y = 0.083 + ((h - 0.123) * j) / rows
    f.box(0, y, 0, width, 0.025, depth, paper)
  }
  for (const s of double ? [-1, 1] : [1]) {
    const g = f.at(0, s * (depth * 0.5 - 0.033), s < 0 ? Math.PI : 0)
    const pitch = (h - 0.123) / rows
    for (let j = 0; j < rows; j++) {
      g.box(0, 0.083 + (j + 0.5) * pitch, 0, width - 0.045, pitch, 0.022, 'books #eae8de')
    }
    for (let col = 0; col < n; col++) {
      const rnd = seed([col, width, depth, h, s, f.x, f.z])
      for (let j = 0; j < rows; j++) {
        const x = width * ((col + 0.15 + rnd() * 0.66) / n - 0.5)
        const ht = (h - 0.123) / rows
        const b = g.at(x, 0.027, 0, 0.09 + (j + 0.5) * ht)
        b.box(
          0,
          0,
          0,
          0.069,
          0.874 * ht,
          0.094,
          [clay, ink, navy, teal, '#ddd4b2'][Math.floor(rnd() * 5)],
          0,
          0,
          0.065,
        )
        b.box(0, -ht * 0.213, 0.049, 0.055, 0.038, 0.005, paper)
      }
    }
  }
  f.block(0, 0, width + 0.04, depth, h)
}
export function print(f, w = 1.24, h = 0.85, k = 1) {
  f.box(0, 0, 0, w + 0.047, h + 0.045, 0.041, ink)
  f.box(0, 0, 0.023, w, h, 0.007, paper)
  f.panel(0, 0, 0.028, w * 0.91, h * 0.88, 'print' + k, (g, W, H) => {
    const r = seed(k),
      palette = [
        [navy, '#a2c9c9', '#d99c42', '#f5e3c1', clay],
        ['#93a69d', '#314644', '#ede0bb', '#c2d5d5', '#b36f57'],
        ['#8c3929', '#e9ab49', '#ecce8a', '#334a5b', '#b9986a'],
      ][k % 3]
    g.fillStyle = palette[1]
    g.fillRect(0, 0, W, H)
    g.fillStyle = palette[2]
    g.beginPath()
    g.arc((0.21 + r() * 0.54) * W, 0.31 * H, 0.145 * H, 0, Math.PI * 2)
    g.fill()
    for (let j = 0; j < 5; j++) {
      g.beginPath()
      g.moveTo(0, H)
      for (let t = 0; t < 24; t++)
        g.lineTo((W * t) / 23, H * (0.43 + 0.127 * Math.sin(t * 0.27 + k + j) + r() * 0.062 + j * 0.078))
      g.lineTo(W, H)
      g.closePath()
      g.fillStyle = palette[(j + 3) % 5]
      g.fill()
    }
  })
}
export function plantPair(f, w, h = 1.51) {
  for (const s of [-1, 1]) planter(f.at(s * (w / 2 - 0.57), 0), h, s + 3)
}
export function pendants(f, h, cutoff, span, n) {
  // From the library, the smaller gaps between the concentric
  // reflectors carry most of the visible light. Taper both ends.
  const rings = [
    [0.188, 0.255, -0.817, 0.138],
    [0.254, 0.193, -0.717, 0.137],
    [0.294, 0.124, -0.847, 0.126],
    [0.314, 0.052, -0.789, 0.122],
    [0.318, -0.024, -0.857, 0.122],
    [0.303, -0.097, 0.831, 0.121],
    [0.274, -0.17, 0.984, 0.124],
    [0.218, -0.236, 1.089, 0.122],
  ]
  sequence(-span / 2, span / 2, n, (x) => {
    const g = f.at(x, 0)
    const height = typeof h === 'function' ? h(x) : h
    const metal = 'metal #a69a77'
    g.cyl(0, height - 0.034, 0, 0.127, 0.068, metal)
    g.rod([0, height - 0.041, 0], [0, cutoff + 0.015, 0], 0.0062, graphite)
    for (const angle of [-0.17, 1.924, 4.018]) {
      const q = g.at(0, 0, angle)
      q.rod([0, height - 0.024, 0.046], [0, cutoff + 0.213, 0.158], 0.0027, metal)
    }
    g.cyl(0, cutoff + 0.263, 0, 0.148, 0.068, metal)
    g.ball(0, cutoff, 0, 0.397, 0.478, 0.397, 'glow #fff3bf')
    g.cyl(0, cutoff - 0.201, 0, 0.238, 0.035, 'glow #fff7cd')
    for (const [t, [z, y, tilt, len]] of rings.entries()) {
      const width = z * 0.525 + 0.012
      for (let j = 0; j < 10; j++) {
        const a = g.at(0, 0, Math.PI * 0.2 * (j + 0.5 * (t % 2)) + 0.083)
        a.reflector(
          0,
          cutoff + y,
          z,
          width,
          len,
          0.036,
          ['metal #d4c9a8', 'metal #ccbfa6', 'metal #c5b995'][(t + j) % 3],
          0,
          tilt,
        )
        // The underside of each leaf catches the warm lamp even
        // at an angle where the bulb itself is completely hidden.
        a.reflector(
          0,
          cutoff + y + 0.003 * Math.sin(tilt),
          z - 0.0034 * Math.cos(tilt),
          width * 0.965,
          len * 0.995,
          0.036,
          t > 1 && t < 6 ? 'glow #ffe8ae' : 'glow #e0c895',
          0,
          tilt,
        )
      }
    }
    g.light(0, cutoff - 0.2, 0, 3.94, 1.21)
  })
}
export function lineLight(f, w, H, drop = 0.225) {
  const y = H - drop
  for (const s of [-1, 1]) f.cyl(s * w * 0.41, H - drop / 2, 0, 0.008, drop, ink)
  f.box(0, y, 0, w, 0.112, 0.095, 'metal #747779')
  f.box(0, y - 0.061, 0, w - 0.063, 0.031, 0.086, 'glow #fff9e9')
  f.light(0, y - 0.18, 0, w * 0.52 + 1.09, 0.92)
}
export function ring(f, d, H, drop) {
  const y = H - drop
  const xyz = (i, h) => [Math.cos((i * Math.PI) / 18) * d * 0.5, h, Math.sin((i * Math.PI) / 18) * d * 0.5]
  for (let i = 0; i < 36; i++) {
    f.beam(xyz(i, y), xyz(i + 1, y), 0.078, 'metal #484846')
    f.beam(xyz(i, y - 0.043), xyz(i + 1, y - 0.043), 0.069, 'glow #fffadf')
    if (i % 12 === 0) f.rod(xyz(i, y), xyz(i, H), 0.013, steel)
  }
  f.light(0, y - 0.29, 0, d + 1.33, 1.2)
}
export function elevator(f, number, caption = 'Floors') {
  f.box(0, 1.37, 0, 2.34, 2.74, 0.264, 'stone #969793')
  f.box(0, 1.132, 0.151, 1.62, 2.264, 0.088, '#222629')
  for (const s of [-1, 1]) {
    f.box(s * 0.365, 1.104, 0.185, 0.721, 2.197, 0.048, 'metal #afb0aa')
    f.box(s * 0.757, 1.147, 0.21, 0.068, 2.294, 0.08, 'metal #757e7d')
    f.box(s * 0.705, 1.123, 0.21, 0.019, 2.204, 0.021, 'metal #c7cbc4')
  }
  f.box(0, 2.277, 0.214, 1.581, 0.081, 0.063, 'metal #72797c')
  f.box(0, 0.013, 0.22, 1.67, 0.026, 0.23, steel)
  f.box(0.963, 1.143, 0.146, 0.135, 0.416, 0.036, 'metal #3e4246')
  for (const y of [1.078, 1.19]) f.cylinder(0.963, y, 0.174, 0.057, 0.033, 0.057, 'glow #ffe8ab', 0, half)
  f.box(0, 2.52, 0.153, 0.866, 0.247, 0.045, ink)
  f.label(0, 2.52, 0.177, 0.799, 0.225, '↕  ' + number + '   ' + caption, null, '#ffe5a0', 0, true)
  f.block(0, 0.069, 2.34, 0.35, 2.74)
  f.action(0, 0.9, 'floors', 'Change floor')
}

// Provide an independent teaching wall in the classrooms with long
// ribbon windows. Leave glazing visible above and either side of it.
export function boardStand(f, w) {
  const h = 2.436
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.127)
    f.box(x, h / 2, 0.069, 0.07, h, 0.08, 'metal #686c6c')
    f.box(x, 0.024, 0.062, 0.162, 0.048, 0.295, 'metal #747878')
  }
  f.box(0, (h + 0.632) / 2, 0.123, w, h - 0.632, 0.072, 'fabric #55626a')
  f.box(0, h, 0.121, w + 0.03, 0.029, 0.087, 'metal #767e81')
  f.block(0, 0.122, w, 0.092, h, 0, 0.61, 'rail')
  return f.at(0, 0.204)
}
