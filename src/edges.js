import { cedarParking } from './cedar-edges.js'
import { pineTerrace } from './cut-faces.js'
import { upperCurbs, studentCurbs } from './parking.js'
import { upperFixtures } from './upper-lot.js'
import { connector } from './connector.js'
import { wallFaces } from './pine-walls.js'
import { roughStone } from './stone.js'
import { ground, roads, surface, widths } from './campus.js'
import { plazaPoint } from './landings.js'
import { stations, slab, coping } from './plaza-walk.js'
import {
  wallsByStreet,
  terraceCurb,
  warningPads,
  apronEdge,
  lotBoundary,
  medianIslands,
} from './grounds.js'

export function streetEdges(art) {
  const { beam, poly, masonry } = art
  const stone = roughStone()
  connector(art, stone)
  upperFixtures(art)
  pineTerrace(art)
  cedarParking(art, stone)
  function retaining(line, color, cap, style) {
    const v = (x, z, y) => [x, y, z]
    for (let i = 1; i < line.length; i++) {
      const [x, z, a] = line[i - 1],
        [u, w, b] = line[i]
      const h0 = ground(x, z) - 2.5,
        h1 = ground(u, w) - 2.5
      const step = style === 'step' && i >= 7 ? coping[i - 7] : null
      const A = v(x, z, step ?? a),
        B = v(u, w, step ?? b)
      // A shallow solid return keeps soil inside the wall at its
      // ends and at the three changes in coping height.
      const radial = 0.092 / Math.hypot(u - x, w - z)
      const offset = ([s, h, t], m) => [s + (z - w) * radial * m, h, t + (u - x) * radial * m]
      const C = v(u, w, h1),
        D = v(x, z, h0)
      for (const side of [1, -1])
        poly(
          [A, B, C, D].map((p) => offset(p, side)),
          color,
          masonry,
        )
      for (const [top, btm] of [
        [A, D],
        [B, C],
      ])
        poly([offset(top, 1), offset(top, -1), offset(btm, -1), offset(btm, 1)], color, masonry)
      beam(A, B, 0.232, cap)
      if (i >= 8 && step !== null) beam(A, v(x, z, coping[i - 8]), 0.158, cap)
      if (style === 'rail') {
        beam(v(x, z, a + 0.79), v(u, w, b + 0.79), 0.043, '#474640', 'cyl')
        beam(A, v(x, z, a + 0.8), 0.048, '#474640', 'cyl')
        if (i === line.length - 1) beam(B, v(u, w, b + 0.8), 0.048, '#474640', 'cyl')
      }
    }
  }
  // The distinct cuts visible from Pine Street. Both surfaces, their
  // collision boxes and the painted verge use the same surveyed breaks.
  for (const [k, line] of wallFaces.entries()) {
    const mat = k ? stone : art.simple
    const color = k ? '#c8b59e' : '#958a74'
    const tex = (p, d = 0, high = 0) => [p[0] + 0.5 * d, p[2] + high, p[1] + 0.8660254 * d]
    const lower = (p, d = 0) => tex(p, d, p[3] - p[2] - 0.36)
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i]
      poly([tex(a), tex(b), lower(b), lower(a)], color, mat)
      poly([lower(a, -0.356), lower(b, -0.356), tex(b, -0.356), tex(a, -0.356)], color, mat)
      poly(
        [tex(a, -0.359, 0.056), tex(b, -0.359, 0.056), tex(b, 0.036, 0.056), tex(a, 0.036, 0.056)],
        '#c9baa3',
      )
      poly(
        [tex(a, 0.036, 0.056), tex(b, 0.036, 0.056), tex(b, 0.036, -0.049), tex(a, 0.036, -0.049)],
        '#b9ae9d',
      )
      poly(
        [tex(a, -0.356, 0.049), tex(b, -0.356, 0.049), tex(b, -1.055, -0.061), tex(a, -1.055, -0.061)],
        k ? '#8b9858' : '#819950',
      )
      if (k === 1 && i >= 16) {
        // The low rail parallels the raised strip beside the hospital.
        const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 1.714)
        for (const height of [0.935, 0.483])
          beam(tex(a, -0.154, height), tex(b, -0.154, height), 0.049, '#343538', 'cyl')
        for (let j = 0; j < n; j++) {
          const p = a.map((v, t) => v + ((b[t] - v) * j) / n)
          beam(tex(p, -0.154, 0.023), tex(p, -0.154, 0.96), 0.044, '#343538', 'cyl')
        }
        if (i === line.length - 1)
          beam(tex(b, -0.154, 0.024), tex(b, -0.154, 0.953), 0.044, '#343538', 'cyl')
      }
      if (k) beam(tex(a, 0.182, a[3] - a[2] + 0.044), tex(b, 0.182, b[3] - b[2] + 0.044), 0.148, '#caac75')
    }
    for (const p of [line[0], line.at(-1)])
      poly([tex(p, 0, 0.054), tex(p, -0.356, 0.054), lower(p, -0.356), lower(p)], '#a49b8c')
  }
  // CIC planting pockets and the sloping return to the Whittington sidewalk.
  for (const [i, line] of wallsByStreet.entries())
    retaining(line, '#b89572', '#d8c6aa', i === 1 ? 'rail' : i === 2 ? 'step' : '')
  for (const { vertices } of slab) poly(vertices, '#d2cbbb')
  const lower = ([x, h, z]) => [x, h - 0.43, z]
  const fascia = (a, b) => poly([a, b, lower(b), lower(a)], '#b8a389')
  for (let i = 0; i < stations.length; i++) {
    const [a, b] = stations[i]
    if (i === 0 || i === stations.length - 1) fascia(a, b)
    if (i > 10) fascia(stations[i - 1][0], a)
    if (i === 6 || i === 8) continue
    beam(a, b, 0.015, '#978e7e')
  }
  // Low curbs follow the grade of the CIC drive and its gravel islands.
  // Break the long runs into short pieces so they hug the actual terrain.
  for (const line of [
    lotBoundary,
    terraceCurb,
    ...upperCurbs,
    ...studentCurbs,
    ...medianIslands.map((p) => [...p, p[0]]),
  ]) {
    const width = line === lotBoundary ? 0.177 : 0.142
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [u, v] = line[i]
      const edge = (t) => {
        const X = x + (u - x) * t,
          Z = z + (v - z) * t
        return [X, surface(X, Z) + 0.026, Z]
      }
      const count = Math.ceil(Math.hypot(u - x, v - z) / 0.754)
      for (let j = 0; j < count; j++) beam(edge(j / count), edge((j + 1) / count), width, '#bcb2a2')
    }
  }
  // Red curb and yellow approach pad in the school's upper court view.
  const lip = (x, z) => [x, surface(x, z) + 0.032, z]
  const red = [
    [-90.852, -24.14],
    [-90.79, -18.06],
    [-91.19, -13.673],
  ]
  for (let i = 1; i < red.length; i++) beam(lip(...red[i - 1]), lip(...red[i]), 0.162, '#ad4e4e')
  const pad = (x, z) => [x, surface(x, z) + 0.034, z]
  for (let j = 0; j < 10; j++) {
    const a = -12.21 + 0.21 * j,
      b = a + 0.211
    poly(
      [pad(-91.721, a), pad(-91.143, a), pad(-91.143, b), pad(-91.721, b)],
      j < 2 ? '#33373b' : '#cf9e30',
    )
  }
  for (let i = 0; i < 3; i++) {
    const x = -91.585 + i * 0.146
    beam(pad(x, -11.746), pad(x, -10.128), 0.027, '#f1c150')
  }
  const curb = []
  for (let i = 0; i < 15; i++) {
    const a = -1.12 + (1.53 * i) / 14
    const [x, z] = plazaPoint(10.1, a)
    if ((a > -0.8 && a < -0.5) || (a > -0.2 && a < 0.11)) curb.push([x, z, -13.052])
    else if (curb.length > 1) {
      retaining(curb, '#a3927f', '#dbc9b4')
      curb.length = 0
    }
  }
  // The two runs of painted curb drop to the paved cut at the yellow pad.
  for (let i = 0; i < apronEdge.length - 1; i++) {
    if (i === 8) continue
    const [ax, az] = apronEdge[i],
      [bx, bz] = apronEdge[i + 1]
    const p = (t) => {
      const x = ax + (bx - ax) * t,
        z = az + (bz - az) * t
      return [x, ground(x, z) + 0.031, z]
    }
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.548)
    for (let j = 0; j < n; j++) beam(p(j / n), p((j + 1) / n), 0.098, '#df9e2b')
  }
  for (const [x, z, a, w, d] of warningPads) {
    const c = Math.cos(a),
      s = Math.sin(a)
    const p = (u, v, drop = 0.024) => {
      const X = x + u * c + v * s,
        Z = z - u * s + v * c
      return [X, ground(X, Z) + drop, Z]
    }
    const n = 6
    for (let j = 0; j < n; j++) {
      const u = (j / n - 0.5) * w,
        b = u + w / n
      poly([p(u, -d / 2), p(b, -d / 2), p(b, d / 2), p(u, d / 2)], '#eabc56')
    }
    for (let j = 0; j < 19; j++)
      for (let k = 0; k < 7; k++) {
        const [X, Y, Z] = p((w * (j - 9)) / 19, (d * (k - 3)) / 7, 0.028)
        art.shape('cyl', X, Y, Z, 0.033, 0.015, 0.033, '#d29731', a)
      }
  }
  // Raised curb faces are small enough to step over. Leave gaps at the
  // actual crossings and driveway entries.
  const gaps = [
    [
      [-95, -75],
      [-9, -2],
      [9, 25],
      [46, 57],
      [92, 123],
      [137, 149],
    ],
    [
      [-204, -190],
      [-62, -54],
      [-16.4, -8.61],
      [19.24, 38],
      [110, 150],
    ],
    [
      [-125, -15],
      [-12, 19],
      [60, 69],
      [102, 113],
    ],
  ]
  for (let i = 0; i < 3; i++) {
    const road = roads[i]
    for (let j = 1; j < road.length; j++) {
      const [ax, az] = road[j - 1],
        [bx, bz] = road[j]
      const d = Math.hypot(bx - ax, bz - az),
        n = Math.ceil(d / 1.7)
      for (const sign of [-1, 1]) {
        const dx = ((az - bz) * sign * widths[i]) / (2 * d),
          dz = ((bx - ax) * sign * widths[i]) / (2 * d)
        const point = (t) => {
          const x = ax + dx + t * (bx - ax),
            z = az + dz + t * (bz - az)
          return [x, ground(x, z) + 0.013, z]
        }
        for (let k = 0; k < n; k++) {
          const a = point(k / n),
            b = point((k + 1) / n)
          const t = i === 2 ? a[2] : a[0]
          if (
            (i === 0 && sign === -1 && t > 28.9 && t < 96.8) ||
            Math.abs(a[0]) > 206 ||
            Math.abs(a[2]) > 142 ||
            gaps[i].some(([low, high]) => t > low && t < high) ||
            Math.abs(a[1] - b[1]) > 0.28
          )
            continue
          beam(a, b, 0.122, '#bdb9ab')
        }
      }
    }
  }
  art.flush()
}
