import * as T from 'three'
import {
  PI,
  TAU,
  random,
  trees,
  benches,
  ground,
  buildings,
  world,
  inside,
  roads,
  lots,
  cars,
  lamps,
  props,
  plazaSteps,
} from './campus.js'
import { paint, circle, stroke } from './art.js'

export function garden(art) {
  const { shape, leaves, light, flush, sign } = art,
    r = random(821)
  const pick = (arr) => arr[Math.floor(r() * arr.length)]
  const wood = '#654937',
    metal = '#273d49'
  const palettes = [
    ['#265541', '#46824c', '#79a742'],
    ['#2f6744', '#60983e', '#a2be49'],
    ['#366448', '#658d42', '#91a849'],
    ['#446542', '#829b37', '#b5bf46'],
    ['#974422', '#e0782e', '#ffb645'],
    ['#75342c', '#bd4d2f', '#f47b39'],
  ]
  function tree(x, z, h, detail = true, base = ground(x, z)) {
    const colors = palettes[Math.floor(r() * (detail ? 4.8 : 4.25))]
    const width = h * (0.58 + r() * 0.35)
    shape('cyl', x, base + h * 0.32, z, h * 0.061, h * 0.68, h * 0.061, wood)
    if (detail) {
      shape('cone', x, base + h * 0.18, z, h * 0.12, h * 0.4, h * 0.12, wood)
      for (let j = 0; j < 4; j++) {
        const a = j * 2.4
        shape(
          'cyl',
          x + Math.cos(a) * h * 0.09,
          base + h * (0.42 + 0.048 * j),
          z - Math.sin(a) * h * 0.09,
          h * 0.033,
          h * 0.32,
          h * 0.033,
          wood,
          a,
          undefined,
          0,
          -0.78,
        )
      }
    }
    shape('ball', x, base + h * 0.75, z, width, h * 0.64, width, colors[0], r() * TAU, leaves)
    for (let j = 0; j < (detail ? 19 : 4); j++) {
      const a = j * 2.4,
        t = r(),
        scale = (0.34 + r() * 0.33) * width
      const radius = (0.25 + r() * 0.14) * width * (1 - 0.6 * t * t)
      shape(
        detail ? 'ball' : 'bud',
        x + Math.cos(a) * radius,
        base + h * (0.58 + t * 0.45),
        z + Math.sin(a) * radius,
        scale,
        h * (0.29 + r() * 0.17),
        scale,
        colors[t > 0.66 ? 2 : t > 0.15 ? 1 : 0],
        a,
        leaves,
        r(),
        r(),
      )
    }
  }
  for (const t of trees) tree(...t)
  flush()
  for (let n = 0; n < 580; n++) {
    const a = r() * TAU,
      rad = 1 + r() * 0.49
    let x = Math.sin(a) * rad * 202,
      z = Math.cos(a) * rad * 161
    if (Math.abs(z) < 20 || Math.abs(x - 142 - z * 0.14) < 14 || (x > 155 && z > 24 && z < 105)) continue
    tree(x, z, 8 + r() * 13, false)
  }
  for (let j = 0; j < 250; j++) {
    const x = -121 + r() * 218,
      z = 66 + r() * 56
    if (x < 47 || (x > 86 && z > 118)) tree(x, z, 6 + r() * 12, false)
  }
  // Terrain beyond the walkable streets is a wooded backdrop.
  for (let j = 0; j < 150; j++) {
    const x = -90 + r() * 222,
      z = -110 - r() * 52
    tree(x, z, 8 + r() * 14, false)
  }
  // The site continues across Whittington. Only background massing is shown.
  for (const [x, z, w, d, h] of [
    [174, 57, 17, 57, 8],
    [178, 94, 20, 16, 11],
    [165, -1, 24, 14, 6],
  ]) {
    shape('box', x, -16 + h / 2, z, w, h, d, '#bda58d', 0.13, art.masonry)
    shape('box', x, -16 + h, z, w + 1, 0.51, d + 1, '#747e80', 0.13)
    for (let k = 0; k < d - 3; k += 3.2) {
      const [X, Z] = world({ x, z, a: 0.13 }, -w / 2 - 0.12, k - d / 2 + 1.9)
      shape('box', X, -16 + h * 0.59, Z, 0.16, h * 0.41, 1.9, '#67838f', 0.13, art.glass)
    }
  }
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 38; j++) {
      const a = (j * TAU) / 38 + i * 0.03,
        d = 307 + i * 32 + r() * 30
      const x = Math.cos(a) * d,
        z = Math.sin(a) * d,
        h = 18 + Math.cos(3 * a) * 11 + r() * 28 + 17 * i
      shape('ball', x, -16, z, 143, h * 2, 143, ['#427555', '#3d7166', '#38647b'][i], a, leaves)
      for (let n = 0; n < 24; n++) {
        const xx = x + r() * 70 - 35,
          zz = z + r() * 70 - 35
        shape('cone', xx, h - 18 - r() * 9, zz, 12, 19, 12, '#386451', a, leaves)
      }
    }
  }
  flush()
  function bush(x, z, h, flowers = false) {
    const y = ground(x, z)
    shape(
      'ball',
      x,
      y + h * 0.36,
      z,
      h * 1.34,
      h,
      h * 1.25,
      pick(['#3d713f', '#578533', '#436d37', '#7c9b3a']),
      r() * PI,
      leaves,
    )
    if (flowers) {
      const color = pick(['#fff5d6', '#ffaf35', '#e8544d', '#ffdb60'])
      for (let j = 0; j < 7; j++)
        shape(
          'bud',
          x + r() * h - h * 0.5,
          y + h * (0.7 + 0.25 * r()),
          z + r() * h - h * 0.5,
          0.165,
          0.18,
          0.18,
          color,
          0,
          leaves,
        )
    }
  }
  for (const b of buildings) {
    if (['link', 'tower', 'wing', 'lounge'].includes(b.kind)) continue
    for (let s of [-1, 1]) {
      for (let j = -b.w / 2 + 0.6; j < b.w / 2; j += 0.85) {
        if (Math.abs(j) < 3.5) continue
        const [x, z] = world(b, j, s * (b.d / 2 + 0.68))
        bush(x, z, r() * 0.66 + 0.62)
      }
    }
  }
  for (const s of [-1, 1]) {
    for (let j = 7; j < 27; j += 0.65) {
      bush(-5.1, s * j, 0.88 + r() * 0.41)
      bush(-4.4, s * j, 0.44 + r() * 0.28, true)
    }
    for (let j = 0; j < 17; j++) {
      const a = 0.33 + j * 0.025
      bush(30.7 * Math.cos(a), 30.7 * s * Math.sin(a), 0.55 + r() * 0.37, j % 2 === 0)
    }
  }
  for (const [x, z, h] of trees.slice(4, 22)) {
    for (let j = 0; j < 17; j++) {
      const a = j * 2.4,
        radius = 0.56 + r() * 0.62
      bush(x + Math.sin(a) * radius, z + Math.cos(a) * radius, 0.25 + r() * 0.42, true)
    }
  }
  for (const step of plazaSteps) {
    shape('box', step.x, step.y - 0.215, step.z, step.w, 0.43, step.d, '#e0ccb2')
    shape('box', step.x + 0.44, step.y - 0.044, step.z, 0.08, 0.085, step.d, '#eee1cb')
  }
  for (const s of [-1, 1]) {
    for (const step of plazaSteps) {
      for (let j = 0; j < 2; j++) bush(step.x + j * 0.45, step.z + s * 3.62, 0.63 + r() * 0.22, j === 1)
    }
  }
  for (const { x, z, h } of props.slice(3)) {
    shape('cone', x, ground(x, z) + 1.6, z, 1.64, h + 0.55, 1.64, '#2c6543', 0, leaves)
    shape('cone', x, ground(x, z) + 2.48, z, 1.26, h, 1.26, '#488250', 0, leaves)
  }
  for (const [x, z, a] of benches) {
    const y = ground(x, z)
    function plank(u, v, d, w, h, l, col) {
      const [X, Z] = world({ x, z, a }, u, d)
      shape('box', X, y + v, Z, w, h, l, col, a)
    }
    for (let i = 0; i < 4; i++) plank(0, 0.52, -0.24 + 0.155 * i, 2.15, 0.085, 0.13, '#b87640')
    for (let i = 0; i < 3; i++) plank(0, 0.68 + i * 0.144, 0.26, 2.15, 0.112, 0.08, '#bd7740')
    for (let s of [-1, 1]) {
      plank(s * 0.84, 0.48, 0.26, 0.08, 1.12, 0.08, metal)
      plank(s * 0.84, 0.18, -0.23, 0.08, 0.56, 0.08, metal)
      plank(s * 0.84, 0.45, 0, 0.1, 0.11, 0.61, metal)
      plank(s * 0.96, 0.72, 0, 0.072, 0.063, 0.61, metal)
    }
  }
  flush()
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
  const glow = new T.MeshBasicMaterial({
    map: paint(128, 128, (g) => {
      const fill = g.createRadialGradient(64, 64, 0, 64, 64, 64)
      fill.addColorStop(0, '#ffedaaed')
      fill.addColorStop(0.4, '#ffb84575')
      fill.addColorStop(1, '#fba32700')
      g.fillStyle = fill
      g.fillRect(0, 0, 128, 128)
    }),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  for (const [x, z, a, s] of lamps) {
    const y = ground(x, z)
    shape('cyl', x, y + 2.14, z, 0.106, 4.32, 0.106, metal)
    shape('cyl', x, y + 0.37, z, 0.23, 0.76, 0.23, metal)
    shape('cyl', x, y + 4.26, z, 0.43, 0.6, 0.43, '#fffad6', 0, light)
    shape('cyl', x, y + 3.97, z, 0.55, 0.13, 0.55, metal)
    shape('cone', x, y + 4.67, z, 0.77, 0.31, 0.77, metal)
    shape('ball', x, y + 4.86, z, 0.127, 0.17, 0.127, metal)
    shape('plane', x, y + 0.045, z, 8, 8, 1, 'white', 0, glow, -PI / 2)
    if (s) {
      const X = x - s * Math.cos(a) * 0.58,
        Z = z + s * Math.sin(a) * 0.58
      shape('box', X, y + 3.68, Z, 1.3, 0.058, 0.065, metal, a)
      shape('plane', X, y + 2.56, Z, 0.86, 1.88, 1, 'white', a, flag)
    }
  }
  // Approximate inscription on the CIC's street-facing stone wall.
  const base = ground(141.6, 68)
  shape('box', 141.6, base + 0.95, 68, 7, 2.05, 0.86, '#dcc29b', -1.44, art.masonry)
  const monument = new T.MeshLambertMaterial({
    map: paint(1536, 416, (g, w, h) => {
      g.fillStyle = '#e7d2ae'
      g.fillRect(0, 0, w, h)
      g.strokeStyle = '#b7a282'
      g.lineWidth = 1.7
      for (let i = 0; i < 9; i++) {
        g.strokeRect(-1, 52 * i, w + 2, 52)
        for (let u = 0; u < 10; u++) g.strokeRect(u * 214 - (i % 2) * 101, i * 52, 214, 52)
      }
      g.fillStyle = '#344958'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = '600 119px sans-serif'
      g.fillText('ARKANSAS SCHOOL', w / 2, 160, w * 0.93)
      g.font = '600 61px sans-serif'
      g.fillText('FOR MATHEMATICS, SCIENCES, AND THE ARTS', w / 2, 264, w * 0.93)
    }),
  })
  shape('plane', 142.05, base + 0.95, 68, 6.85, 1.93, 1, 'white', 1.7, monument)
  for (let i = -2; i <= 2; i++) {
    const z = 68 + i * 1.3,
      x = 142.26 + i * 0.169
    shape('box', x, base + 0.08, z, 0.21, 0.24, 0.24, metal, 1.7)
    shape('plane', x, base + 0.21, z, 0.14, 0.11, 1, '#ffecc0', 1.7, light, -PI / 2)
  }
  for (const { x: X, z: Z, a, y } of cars) {
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const [u, v] = world({ x: X, z: Z, a }, s * 0.9, t * 1.35)
        shape('cyl', u, y + 0.27, v, 0.63, 0.26, 0.63, '#282a31', a, undefined, 0, PI / 2)
      }
    shape('box', X, y + 0.63, Z, 2, 0.87, 4.3, pick(['#bb5841', '#e6e5d8', '#436579', '#344657']), a)
    shape('box', X, y + 1.24, Z, 1.75, 0.65, 2.35, '#324452', a)
    shape('box', X, y + 1.59, Z, 1.82, 0.09, 2.44, '#bec4c3', a)
  }
  flush()
  return glow
}
