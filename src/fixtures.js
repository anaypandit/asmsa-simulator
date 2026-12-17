import * as T from 'three'
import { PI, random, tables, bins, surface as ground, world, cars, lamps } from './campus.js'
import { paint, circle, stroke } from './art.js'

export function fixtures(art) {
  const { shape, beam, light, flush } = art,
    r = random(821)
  const pick = (arr) => arr[Math.floor(r() * arr.length)]
  const metal = '#273d49'
  const flag = new T.MeshBasicMaterial({
    map: paint(256, 560, (g, w, h) => {
      g.fillStyle = '#103858'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#ecaa34'
      g.fillRect(0, h - 23, w, 23)
      circle(g, 128, 111, 45, '#ffbc44')
      g.fillStyle = '#143859'
      g.beginPath()
      g.moveTo(0, 158)
      g.lineTo(89, 93)
      g.lineTo(155, 155)
      g.lineTo(194, 128)
      g.lineTo(256, 155)
      g.lineTo(256, 212)
      g.lineTo(0, 212)
      g.fill()
      stroke(
        g,
        [
          [0, 158],
          [89, 93],
          [155, 155],
          [194, 128],
          [256, 155],
        ],
        'white',
        11,
      )
      g.translate(128, 354)
      g.rotate(-PI / 2)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = 'white'
      g.font = 'bold 82px Georgia'
      g.fillText('ASMSA', 0, 0)
    }),
    side: T.DoubleSide,
  })
  for (const [x, z, a, s, kind] of lamps) {
    const y = ground(x, z)
    if (kind === 'disk') {
      shape('cyl', x, y + 1.61, z, 0.083, 3.37, 0.083, '#394240')
      shape('cyl', x, y + 0.071, z, 0.153, 0.205, 0.153, metal)
      shape('cyl', x, y + 3.16, z, 0.183, 0.192, 0.183, '#fff3d3', 0, light)
      shape('cyl', x, y + 3.29, z, 0.442, 0.097, 0.442, '#353331')
      shape('cone', x, y + 3.356, z, 0.404, 0.062, 0.404, '#3c403e')
      continue
    }
    if (kind === 'lot') {
      shape('cyl', x, y + 3.076, z, 0.124, 6.267, 0.124, '#4e4c47')
      shape('cyl', x, y + 0.248, z, 0.461, 0.631, 0.461, '#9e9687')
      for (const [u, dy, w, h, c, mat] of [
        [0.295, 6.15, 0.731, 0.095, '#4e5456'],
        [0.836, 6.208, 0.572, 0.158, '#505152'],
        [0.835, 6.112, 0.438, 0.054, '#ffe6bb', light],
      ]) {
        shape(
          'box',
          x + Math.cos(a) * u,
          y + dy,
          z - Math.sin(a) * u,
          w,
          h,
          u > 0.4 ? 0.33 : 0.105,
          c,
          a,
          mat,
        )
      }
      continue
    }
    if (kind === 'tube') {
      shape('cyl', x, y + 1.28, z, 0.095, 2.75, 0.095, '#a7afb1')
      shape('cyl', x, y + 0.065, z, 0.185, 0.19, 0.185, '#758084')
      shape('cyl', x, y + 2.91, z, 0.181, 0.605, 0.181, '#fff5d2', 0, light)
      for (const k of [2.604, 3.22]) shape('cyl', x, y + k, z, 0.193, 0.047, 0.193, '#b8bfc2')
      continue
    }
    shape('cyl', x, y + 2.14, z, 0.106, 4.32, 0.106, metal)
    shape('cyl', x, y + 0.37, z, 0.23, 0.76, 0.23, metal)
    shape('cyl', x, y + 4.26, z, 0.43, 0.6, 0.43, '#fff0c3', 0, light)
    shape('cyl', x, y + 3.97, z, 0.55, 0.13, 0.55, metal)
    shape('cone', x, y + 4.67, z, 0.77, 0.31, 0.77, metal)
    shape('ball', x, y + 4.86, z, 0.127, 0.17, 0.127, metal)
    if (s) {
      const X = x - s * Math.cos(a) * 0.58,
        Z = z + s * Math.sin(a) * 0.58
      shape('box', X, y + 3.68, Z, 1.3, 0.058, 0.065, metal, a)
      shape('plane', X, y + 2.56, Z, 0.86, 1.88, 1, 'white', a, flag)
    }
  }

  // Square metal tables in the two residential courtyards.
  for (const [x, z, a] of tables) {
    const y = ground(x, z)
    shape('box', x, y + 0.758, z, 1.07, 0.079, 1.07, '#797b77', a)
    shape('cyl', x, y + 0.34, z, 0.12, 0.79, 0.12, '#485453')
    for (let j = 0; j < 4; j++) {
      const angle = a + (PI / 2) * j
      const X = x + 0.848 * Math.sin(angle),
        Z = z + 0.848 * Math.cos(angle)
      shape('box', X, y + 0.455, Z, 0.95, 0.069, 0.31, '#737c7a', angle)
      for (const s of [-1, 1]) {
        const f = { x, z, a: angle }
        function P(u, v, h) {
          const [dx, dz] = world(f, u, v)
          return [dx, y + h, dz]
        }
        beam(P(0.31 * s, 0.85, 0.451), P(0.31 * s, 0.74, 0.09), 0.053, metal, 'cyl')
        beam(P(0.31 * s, 0.74, 0.09), P(0.31 * s, 0.26, 0.09), 0.061, metal, 'cyl')
        beam(P(0.31 * s, 0.26, 0.09), P(0.31 * s, 0.41, 0.735), 0.058, metal, 'cyl')
      }
    }
  }
  for (const [x, z] of bins) {
    const y = ground(x, z)
    shape('cyl', x, y + 0.48, z, 0.574, 0.94, 0.574, '#525a55')
    shape('cyl', x, y + 0.982, z, 0.607, 0.113, 0.607, '#636665')
    shape('cyl', x, y + 1.04, z, 0.39, 0.023, 0.39, '#282a26')
  }
  flush()
  const paintwork = [
    '#c45d4c',
    '#e0e1df',
    '#43667b',
    '#42484b',
    '#ededdf',
    '#869ca0',
    '#465a74',
    '#eae6df',
    '#344657',
    '#939491',
  ]
  for (const { x, z, a, y } of cars) {
    const shade = pick(paintwork)
    const roof = r() > 0.57 ? 1.58 : 1.39
    const h = (u, v) => ground(...world({ x, z, a }, u, v))
    const slope = (h(0, 1.4) - h(0, -1.4)) / 2.8
    const bank = (h(0.83, 0) - h(-0.83, 0)) / 1.66
    function car(u, v, level, w, d, size, color, type = 'box', turn = 0, mat, tilt = 0) {
      const [X, Z] = world({ x, z, a }, u - bank * level, v - slope * level)
      shape(
        type,
        X,
        y + level + bank * u + slope * v,
        Z,
        w,
        size,
        d,
        color,
        a + turn,
        mat,
        -slope + tilt,
        bank,
      )
    }
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) {
        const [X, Z] = world({ x, z, a }, s * 0.844, t * 1.363)
        const level = ground(X, Z)
        shape('cyl', X, level + 0.314, Z, 0.659, 0.24, 0.659, '#282b2c', a, undefined, 0, PI / 2)
        const [U, V] = world({ x, z, a }, s * 0.973, t * 1.362)
        shape('cyl', U, level + 0.314, V, 0.406, 0.029, 0.406, '#a7aaa6', a, undefined, 0, PI / 2)
      }
      car(s * 0.63, -2.177, 0.73, 0.42, 0.062, 0.152, '#b83423')
      car(s * 0.64, 2.177, 0.7, 0.43, 0.063, 0.161, '#dce9ea')
      car(s * 0.843, -0.09, 1.1, 0.077, 0.18, 0.68, shade)
      car(s * 0.984, 0.91, 1.08, 0.24, 0.199, 0.127, shade)
    }
    car(0, 0, 0.699, 1.843, 4.334, 0.564, shade)
    car(0, 0, 0.424, 1.847, 4.391, 0.157, '#43484a')
    car(0, -0.155, (roof + 0.93) * 0.5, 1.686, 2.157, roof - 0.926, '#354654')
    car(0, -0.155, roof + 0.014, 1.744, 2.205, 0.112, shade)
    for (const t of [-1, 1]) {
      const length = Math.hypot(0.42, roof - 0.915)
      car(
        0,
        -0.155 + t * 1.283,
        (roof + 0.915) * 0.5,
        1.7,
        length,
        0.074,
        '#43565e',
        'box',
        0,
        undefined,
        t * Math.atan2(roof - 0.915, 0.42),
      )
      car(0, t * 2.188, 0.621, 0.43, 0.021, 0.161, '#c4c7be')
    }
  }
  flush()
}
