import * as T from 'three'
import { shopDesign, shopPalette } from './woodshop.js'
import { world } from './layout.js'
import { surface } from './campus.js'

// A separate design layer on the dated site. Draw the long walls in
// local metres. Match the two sectional bays, three door hoods and the
// office window in the public perspective. Rear grade and trim inferred.
export function woodshopGeometry(level) {
  const { axis, halfWidth: X, halfDepth: Z, eave: H, pitch, window: win } = shopDesign
  const vertices = [],
    colors = [],
    palette = new Map()
  function point([u, v, h], tone, shade = 1) {
    const [x, z] = world(axis, u, v)
    vertices.push(x, level + h, z)
    if (!palette.has(tone)) palette.set(tone, new T.Color(tone))
    const { r, g, b } = palette.get(tone)
    colors.push(r * shade, g * shade, b * shade)
  }
  function quad(a, b, c, d, color, shade = 1, upper = shade) {
    point(a, color, shade)
    point(b, color, shade)
    point(c, color, upper)
    point(c, color, upper)
    point(d, color, upper)
    point(a, color, shade)
  }
  const roof = '#686768',
    iron = shopPalette.trim,
    aluminum = '#b6b7b2',
    siding = shopPalette.siding,
    rib = shopPalette.ribs
  const shade = '#625e54',
    glass = '#2f4955',
    concrete = '#bbb6ad',
    yellow = '#eec33f'
  function box(x, z, w, d, y, h, color) {
    const u = w / 2,
      v = d / 2,
      t = y + h
    const p = [
      [x - u, z - v, y],
      [x - u, z + v, y],
      [x + u, z + v, y],
      [x + u, z - v, y],
    ]
    const q = p.map(([a, b]) => [a, b, t])
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      quad(p[i], p[j], q[j], q[i], color, 0.81, 0.989)
    }
    quad(...q, color)
  }
  const skin = (x, v, w, y, h, color, lo = 0.9, hi = 1) => {
    const a = x - w / 2,
      b = x + w / 2
    quad([a, v, y], [a, v, y + h], [b, v, y + h], [b, v, y], color, lo, hi)
  }
  const grade = (x, z) => surface(...world(axis, x, z)) - level
  const pad = (x, z, y) => [x, z, y ?? grade(x, z)]
  // The paving meets the front threshold without a floating slab on
  // the low side. Approximate the tie-in to the existing lot.
  // Mask the painted bays and parked-car shading visible in the 2025
  // ground texture with a fitted resurfacing layer, limited to this view.
  const dress = (x, z) => pad(x, z, grade(x, z) + 0.011)
  for (let j = 0; j < 16; j++) {
    const z = -13.38 + j * 1.37,
      v = z + 1.37
    for (let i = 0; i < 31; i++) {
      const x = -22.83 + i * 1.39,
        u = x + 1.39
      const tint = ((i * 113 + j * 89) % 17) * 0.001
      quad(dress(x, z), dress(u, z), dress(u, v), dress(x, v), '#565654', 0.994 + tint)
    }
  }
  box(0, 0, 2 * X + 0.082, 2 * Z + 0.076, -0.78, 0.779, concrete)
  for (let i = 0; i < 20; i++) {
    const a = -X + i * 1.524,
      b = a + 1.524,
      k = -Z - 4.16
    const z = -Z - 0.041
    const c = i % 2 ? '#bfbab0' : '#bdb8af'
    quad(pad(a, z, -0.025), pad(b, z, -0.025), dress(b, k), dress(a, k), c, 0.83, 1)
    if (i % 2 === 0)
      quad(pad(a, z, -0.023), pad(a + 0.016, z, -0.023), dress(a + 0.016, k), dress(a, k), shade)
  }
  for (const s of [-1, 1]) {
    const v = s * Z
    skin(0, v, 2 * X, 0, H, siding, 0.85, 1)
    for (let i = 0; i < 100; i++) {
      const u = -X + (i + 0.5) * 0.3048
      const near = v + s * 0.036
      quad([u - 0.023, v, 0], [u, near, 0], [u, near, H], [u - 0.023, v, H], rib, 0.92)
      quad([u, near, 0], [u + 0.023, v, 0], [u + 0.023, v, H], [u, near, H], siding)
    }
    box(0, v + s * 0.032, 2 * X + 0.038, 0.086, 0, 0.08, shade)
    // A low gable along the long axis, with matching ribs and barge caps.
    const z = v + s * 0.096,
      e = H - 0.014,
      t = H + pitch * Z
    const a = -X - 0.048,
      b = X + 0.048
    quad([a, z, e], [b, z, e], [b, 0, t], [a, 0, t], roof)
    box(0, z, 2 * X + 0.13, 0.086, e - 0.217, 0.22, iron)
    for (let i = 0; i <= 50; i++) {
      const u = -X + i * 0.6096
      quad(
        [u - 0.014, z, e + 0.008],
        [u + 0.014, z, e + 0.008],
        [u + 0.014, 0, t + 0.009],
        [u - 0.014, 0, t + 0.009],
        '#84817a',
      )
    }
    const x = s * X
    for (let i = 0; i < 40; i++) {
      const u = -Z + i * 0.3048,
        v = u + 0.3048
      const h = (z) => t - pitch * Math.abs(z)
      quad([x, u, 0], [x, v, 0], [x, v, h(v)], [x, u, h(u)], siding)
      quad(
        [x + s * 0.019, u, 0],
        [x + s * 0.019, u + 0.03, 0],
        [x + s * 0.019, u + 0.03, h(u + 0.03)],
        [x + s * 0.019, u, h(u)],
        rib,
        0.77,
      )
    }
    for (const v of [-Z - 0.097, Z + 0.097]) {
      const row = x + s * 0.057
      quad([row, v, e - 0.222], [row, 0, t - 0.222], [row, 0, t + 0.02], [row, v, e + 0.02], iron)
      box(x, v * 0.983, 0.091, 0.091, 0, H - 0.223, rib)
    }
  }
  box(0, 0, 2 * X + 0.108, 0.199, H + pitch * Z - 0.029, 0.064, '#575655')
  const front = (u, y, w, h, color, offset = 0.09) => skin(u, -Z - offset, w, y, h, color)
  for (const { x, w, h } of shopDesign.bays) {
    front(x, 0.003, w + 0.157, h + 0.153, shade, 0.071)
    for (let i = 0; i < 10; i++) {
      front(x, (i * h) / 10 + 0.016, w, h / 10 - 0.016, '#e3e2df', 0.092)
      front(x, (i * h) / 10 + 0.023, w - 0.044, 0.029, aluminum, 0.097)
    }
    for (const s of [-1, 1]) {
      box(x + s * (w / 2 + 0.041), -Z - 0.081, 0.084, 0.139, 0, h + 0.133, iron)
      const u = x + s * (w / 2 + 0.116)
      box(u, -Z - 0.318, 0.126, 0.126, -0.135, 1.393, yellow)
      box(u, -Z - 0.318, 0.13, 0.13, 1.124, 0.061, '#fff6be')
    }
  }
  for (const { x, w, h } of shopDesign.doors) {
    front(x, 0, w + 0.113, h + 0.08, iron, 0.074)
    front(x, 0.008, w, h - 0.008, '#797777', 0.08)
    box(x - w * 0.382, -Z - 0.128, 0.117, 0.084, 0.998, 0.055, aluminum)
    box(x, -Z - 0.487, w + 0.674, 0.919, h + 0.146, 0.097, iron)
    box(x, -Z - 0.929, w + 0.706, 0.074, h + 0.136, 0.129, aluminum)
    for (const s of [-1, 1]) {
      const a = x + s * (w / 2 + 0.174)
      quad(
        [a, -Z - 0.934, h + 0.202],
        [a, -Z - 0.941, h + 0.235],
        [a, -Z, h + 0.555],
        [a, -Z, h + 0.52],
        iron,
      )
    }
  }
  front(win.x, win.base - 0.036, win.w + 0.086, win.head - win.base + 0.072, iron, 0.064)
  front(win.x, win.base, win.w, win.head - win.base, glass, 0.091)
  box(win.x, -Z - 0.143, win.w + 0.077, 0.13, win.base - 0.03, 0.054, aluminum)
  // Covered gap to the earlier shop indicated on the preliminary plan.
  const east = X + 4.58
  for (const s of [-1, 1]) {
    const v = s * (Z + 0.096)
    quad(
      [X, v, H - 0.048],
      [east, v, H - 0.048],
      [east, 0, H + pitch * Z - 0.034],
      [X, 0, H + pitch * Z - 0.034],
      roof,
      0.91,
    )
    box((east + X) / 2, v, east - X, 0.089, H - 0.224, 0.193, iron)
  }
  quad(
    [X, -Z, -0.027],
    [X, Z, -0.027],
    [east, Z, grade(east, Z)],
    [east, -Z, grade(east, -Z)],
    concrete,
    0.54,
  )
  // Small screened area at the gable shown in the perspective.
  box(-X - 1.775, 3.17, 0.081, 4.96, 0.075, 2.255, siding)
  box(-X - 0.904, 5.612, 1.775, 0.086, 0.075, 2.255, rib)
  box(-X - 0.866, 3.113, 1.84, 5.037, -0.13, 0.249, concrete)
  box(-X - 0.811, 1.926, 1.226, 1.207, 0.116, 2.515, '#6c6d68')
  box(-X - 0.811, 1.926, 1.299, 1.277, 2.573, 0.117, iron)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return g
}
