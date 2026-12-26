import { shopDesign } from './woodshop.js'
import { local } from './layout.js'
import { vehicles } from './vehicles.js'
import * as T from 'three'
import { PI, tables, bins, surface as ground, world, cars, curbCars, lamps } from './campus.js'
import { paint, circle, stroke } from './art.js'

export function fixtures(art) {
  const { shape, beam, light, flush } = art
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
    if (kind === 'planter') {
      const iron = '#423f37'
      shape('cyl', x, y + 0.224, z, 0.169, 0.573, 0.169, iron)
      shape('cyl', x, y + 1.311, z, 0.094, 1.904, 0.094, iron)
      shape('cyl', x, y + 2.166, z, 0.166, 0.143, 0.166, iron)
      shape('cyl', x, y + 2.261, z, 0.324, 0.121, 0.324, '#fff0c8', 0, light)
      shape('cyl', x, y + 2.34, z, 0.45, 0.088, 0.45, iron)
      shape('cone', x, y + 2.442, z, 0.451, 0.139, 0.451, iron)
      continue
    }
    if (kind === 'flare') {
      const bronze = '#3d3832'
      shape('cyl', x, y + 0.065, z, 0.344, 0.383, 0.344, '#98917c')
      shape('cyl', x, y + 0.285, z, 0.234, 0.121, 0.234, bronze)
      shape('cyl', x, y + 1.612, z, 0.112, 2.696, 0.112, bronze)
      // Revolve the flaring tops in short sections to keep their silhouette.
      const ring = [
        [2.851, 0.056],
        [3.04, 0.082],
        [3.16, 0.129],
        [3.29, 0.218],
        [3.358, 0.293],
      ]
      for (let j = 0; j < 4; j++) {
        const [h, r] = ring[j],
          [ht, rt] = ring[j + 1]
        const point = (i, h, r) => [
          x + r * Math.cos((i * Math.PI) / 7),
          y + h,
          z + r * Math.sin((i * Math.PI) / 7),
        ]
        for (let i = 0; i < 14; i++)
          art.poly(
            [point(i, h, r), point(i, ht, rt), point(i + 1, ht, rt), point(i + 1, h, r)],
            j === 2 ? '#564e43' : bronze,
          )
      }
      shape('cyl', x, y + 3.346, z, 0.628, 0.044, 0.628, '#e7dbbb', 0, light)
      shape('cyl', x, y + 3.385, z, 0.642, 0.043, 0.642, bronze)
      shape('cone', x, y + 3.425, z, 0.632, 0.047, 0.632, bronze)
      continue
    }
    if (kind === 'disk') {
      shape('cyl', x, y + 1.61, z, 0.083, 3.37, 0.083, '#394240')
      shape('cyl', x, y + 0.071, z, 0.153, 0.205, 0.153, metal)
      shape('cyl', x, y + 3.16, z, 0.183, 0.192, 0.183, '#fff3d3', 0, light)
      shape('cyl', x, y + 3.29, z, 0.442, 0.097, 0.442, '#353331')
      shape('cone', x, y + 3.356, z, 0.404, 0.062, 0.404, '#3c403e')
      continue
    }
    if (kind === 'lot') {
      if (s) {
        const X = x + Math.cos(a) * 0.538,
          Z = z - Math.sin(a) * 0.538
        for (const h of [3.018, 4.957]) shape('box', X, y + h, Z, 1.096, 0.039, 0.054, metal, a)
        shape('plane', X, y + 3.988, Z, 0.87, 1.92, 1, 'white', a, flag)
      }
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
      shape('cyl', x, y + 1.16, z, 0.095, 2.536, 0.095, '#a7afb1')
      shape('cyl', x, y + 0.065, z, 0.185, 0.19, 0.185, '#758084')
      shape('cyl', x, y + 2.634, z, 0.184, 0.637, 0.181, '#fff5d2', 0, light)
      for (const k of [2.313, 2.963]) shape('cyl', x, y + k, z, 0.193, 0.047, 0.193, '#b8bfc2')
      continue
    }
    shape('cyl', x, y + 2.14, z, 0.106, 4.32, 0.106, metal)
    shape('cyl', x, y + 0.159, z, 0.23, 1.182, 0.23, metal)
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
  for (const [x, z, kind] of bins) {
    const y = ground(x, z)
    if (kind === 'square') {
      const body = '#616568'
      shape('box', x, y + 0.029, z, 0.61, 0.091, 0.604, '#2b2c2d')
      shape('box', x, y + 0.415, z, 0.66, 0.707, 0.66, body)
      shape('box', x, y + 0.864, z, 0.643, 0.215, 0.526, '#222728')
      for (const side of [-1, 1]) {
        shape('box', x + 0.296 * side, y + 0.866, z, 0.068, 0.227, 0.66, body)
        shape('box', x, y + 0.861, z + 0.291 * side, 0.54, 0.184, 0.067, body)
        shape('box', x + 0.329 * side, y + 0.871, z, 0.009, 0.15, 0.43, '#232727')
      }
      shape('box', x, y + 0.989, z, 0.684, 0.071, 0.684, '#797e7f')
      shape('box', x, y + 1.037, z, 0.585, 0.034, 0.582, '#747879')
      continue
    }
    shape('cyl', x, y + 0.48, z, 0.574, 0.94, 0.574, '#525a55')
    shape('cyl', x, y + 0.982, z, 0.607, 0.113, 0.607, '#636665')
    shape('cyl', x, y + 1.04, z, 0.39, 0.023, 0.39, '#282a26')
  }
  flush()
  // In the design preview, site work replaces three short rows of
  // parking. Preserve their cars and markers in the original survey.
  const existing = [],
    displaced = []
  for (const car of [...cars, ...curbCars]) {
    const [u, v] = local(shopDesign.axis, car.x, car.z)
    const affected = u >= -22.8 && u <= 20.3 && v >= -13.4 && v <= 8.53
    ;(affected ? displaced : existing).push(car)
  }
  vehicles(art, existing)
  vehicles(art, displaced, 'woodshop')
}
