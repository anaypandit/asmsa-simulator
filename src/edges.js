import { yellowRuns } from './cic-curb.js'
import { driveLip, driveWalk } from './residence-court.js'
import { treadFinish } from './pavement-finish.js'
import { pineEdges } from './pine-stone.js'
import { pineLip } from './pine-entry.js'
import { pineLine } from './pine-street.js'
import { cedarParking } from './cedar-edges.js'
import { pineTerrace } from './cut-faces.js'
import { upperCurbs, studentCurbs } from './parking.js'
import { upperFixtures } from './upper-lot.js'
import { connector } from './connector.js'
import { wallFaces } from './pine-walls.js'
import { roughStone, pineMasonry } from './stone.js'
import { ground, roads, surface, widths } from './campus.js'
import { rampRail } from './ramp-rail.js'
import { stations, slab, coping } from './plaza-walk.js'
import { wallsByStreet, terraceCurb, warningPads, lotBoundary, medianIslands } from './grounds.js'

export function streetEdges(art) {
  const { beam, poly, masonry } = art
  const stone = roughStone(),
    pineFacing = pineMasonry()
  connector(art, stone)
  pineEdges(art)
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
    }
  }
  // The distinct cuts visible from Pine Street. Both surfaces, their
  // collision boxes and the painted verge use the same surveyed breaks.
  for (const [k, line] of wallFaces.entries()) {
    const mat = k === 1 ? pineFacing : k ? stone : (treadFinish ?? art.simple)
    const color = k === 1 ? '#907e69' : k ? '#c8b59e' : '#867b68'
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
    if (i === 1) rampRail(art)
    else retaining(line, i === 2 ? '#c4a981' : '#b89572', '#decfb9', i === 2 ? 'step' : '')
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
  // The red curb turns toward the yellow warning slab in ASMSA's
  // photograph. It drops to grade on the parking side of this slab.
  const lip = (x, z) => [x, surface(x, z) + 0.026, z]
  for (let i = 1; i < driveLip.length; i++) {
    const [x, z] = driveLip[i - 1],
      [a, b] = driveLip[i]
    const at = (t) => lip(x + (a - x) * t, z + (b - z) * t)
    const yaw = Math.atan2(z - b, a - x)
    const run = Math.hypot(x - a, z - b) / 5
    for (let j = 0; j < 5; j++) {
      const [x0, y0, z0] = at(j / 5),
        [x1, y1, z1] = at((j + 1) / 5)
      const u = (x0 + x1) / 2,
        v = (z0 + z1) / 2,
        h = (y0 + y1) / 2
      const roll = Math.atan2(y1 - y0, run)
      art.shape(
        'box',
        u,
        h,
        v,
        Math.hypot(run, y1 - y0) + 0.004,
        0.16,
        0.158,
        i === driveLip.length - 1 ? '#c4baaa' : '#a6493d',
        yaw,
        art.simple,
        0,
        roll,
      )
      if (i === 4 && j === 1) {
        art.shape(
          'plane',
          u + 0.081 * Math.sin(yaw),
          h + 0.023,
          v + 0.081 * Math.cos(yaw),
          0.635,
          0.114,
          1,
          'white',
          yaw,
          art.sign('NO PARKING', null, '#fff7ee', 5.58),
          0,
          roll,
        )
      }
    }
  }
  for (let i = 1; i < 6; i++) {
    const [x, z] = driveWalk[i - 1],
      [a, b] = driveWalk[i]
    const at = (t) => lip(x + (a - x) * t, z + (b - z) * t)
    for (let j = 0; j < 4; j++) beam(at(j / 4), at((j + 1) / 4), 0.137, '#bcb4a6')
  }
  const pad = (u, z, h = 0.023) => {
    const x = -91.212 + u - 0.068 * (z + 11)
    return [x, surface(x, z) + h, z]
  }
  for (let j = 0; j < 12; j++) {
    const a = -12.216 + 0.211 * j,
      b = a + 0.211
    poly([pad(-0.295, a), pad(-0.295, b), pad(0.295, b), pad(0.295, a)], j < 2 ? '#33373b' : '#e8ac3d')
  }
  for (let i = 0; i < 8; i++) {
    const x = -0.245 + i * 0.07
    for (let k = 0; k < 30; k++) {
      const z = -11.748 + k * 0.0695
      art.shape('cyl', ...pad(x, z, 0.027), 0.032, 0.013, 0.032, '#bd7925')
    }
  }
  // The two runs of painted curb drop to the paved cut at the yellow pad.
  for (const run of yellowRuns) {
    let previous = null
    for (let i = 1; i < run.length; i++) {
      const [x, z] = run[i - 1],
        [X, Z] = run[i]
      const n = Math.ceil(Math.hypot(X - x, Z - z) / 0.22)
      for (let j = i === 1 ? 0 : 1; j <= n; j++) {
        const a = x + ((X - x) * j) / n,
          b = z + ((Z - z) * j) / n
        const height = surface(a, b) + 0.015
        const half = 0.076
        const left = [a - half, height, b + 0.009],
          right = [a + half, height, b - 0.009]
        const beneath = (p) => [p[0], p[1] - 0.265, p[2]]
        if (previous) {
          const [l, r] = previous
          poly([l, left, right, r], '#e7a333')
          poly([r, right, beneath(right), beneath(r)], '#d48e24')
          poly([left, l, beneath(l), beneath(left)], '#c2842e')
        }
        if (!previous || (i === run.length - 1 && j === n))
          poly([left, right, beneath(right), beneath(left)], '#d48e24')
        previous = [left, right]
      }
    }
  }
  for (const [x, z, a, w, d] of warningPads) {
    const c = Math.cos(a),
      s = Math.sin(a)
    const thickness = 0.009
    const p = (u, v, drop = thickness) => {
      const X = x + u * c + v * s,
        Z = z - u * s + v * c
      return [X, surface(X, Z) + drop, Z]
    }
    const n = 6
    for (let j = 0; j < n; j++) {
      const u = (j / n - 0.5) * w,
        b = u + w / n
      const corners = [p(u, -d / 2), p(b, -d / 2), p(b, d / 2), p(u, d / 2)]
      poly(corners, '#eabc56')
      for (let k = 0; k < 4; k++) {
        if ((k === 1 && j < n - 1) || (k === 3 && j > 0)) continue
        const A = corners[k],
          B = corners[(k + 1) % 4],
          base = ([x, y, z]) => [x, y - 0.032, z]
        poly([A, B, base(B), base(A)], '#b77521')
      }
    }
    // Estimated truncated domes. Fit whole rows to each plate.
    const across = Math.round(w / 0.061),
      down = Math.round(d / 0.061)
    for (let j = 0; j < across; j++)
      for (let k = 0; k < down; k++) {
        const [X, Y, Z] = p(
          w * ((j + 0.5) / across - 0.5),
          d * ((k + 0.5) / down - 0.5),
          thickness + 0.0015,
        )
        art.shape('tactile', X, Y, Z, 0.026, 0.008, 0.026, '#cf9333', a)
      }
  }
  // Raised curb faces are small enough to step over. Leave gaps at the
  // actual crossings and driveway entries.
  // One unbroken edge past the academic entrance, including under
  // the bridge. There is no driveway on this side of Pine Street.
  const lipPoint = (x) => {
    const [, z] = pineLip(x)
    return [x, surface(x, z) - 0.062, z]
  }
  const finish = 131.79,
    begin = 57.4,
    nLip = Math.ceil((finish - begin) / 0.54)
  let last = lipPoint(begin)
  for (let j = 1; j <= nLip; j++) {
    const next = lipPoint(begin + ((finish - begin) * j) / nLip)
    beam(last, next, 0.14, '#bcb5a9')
    last = next
  }
  const startBay = yellowRuns[0][0],
    endBay = yellowRuns[1].at(-1)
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
      if (i === 0 && road[j][0] > pineLine[0][0] && road[j][0] <= pineLine.at(-1)[0]) continue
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
          if (i === 0 && sign === 1 && Math.abs(x - finish) < 0.79) return lipPoint(finish)
          if (i === 2 && sign === 1) {
            for (const [X, Z] of [startBay, endBay])
              if (Math.abs(Z - z) < 0.27) return [X, surface(X, Z) - 0.046, Z]
          }
          return [x, ground(x, z) + 0.013, z]
        }
        for (let k = 0; k < n; k++) {
          const a = point(k / n),
            b = point((k + 1) / n)
          const t = i === 2 ? a[2] : a[0]
          if (
            (i === 0 && sign === 1 && t < finish && t > 54) ||
            (i === 2 && sign === 1 && t >= startBay[1] && t < endBay[1]) ||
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
