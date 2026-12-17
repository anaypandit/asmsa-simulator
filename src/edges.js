import { ground, random, roads, widths } from './campus.js'
import { plazaPoint } from './landings.js'
import { stations, slab } from './plaza-walk.js'
import { wallsByStreet } from './grounds.js'

export function streetEdges(art) {
  const { beam, poly, masonry } = art
  const rng = random(420)
  function retaining(line, color, cap, style) {
    const v = (x, z, y) => [x, y, z]
    for (let i = 1; i < line.length; i++) {
      const [x, z, a] = line[i - 1],
        [u, w, b] = line[i]
      const h0 = ground(x, z) - 2.5,
        h1 = ground(u, w) - 2.5
      const A = v(x, z, a),
        B = v(u, w, b)
      poly([A, B, v(u, w, h1), v(x, z, h0)], color, masonry)
      beam(A, B, 0.22, cap)
      if (style === 'rail') {
        beam(v(x, z, a + 0.79), v(u, w, b + 0.79), 0.043, '#474640', 'cyl')
        beam(A, v(x, z, a + 0.8), 0.048, '#474640', 'cyl')
        if (i === line.length - 1) beam(B, v(u, w, b + 0.8), 0.048, '#474640', 'cyl')
      }
    }
  }
  // Inclined stone edge on the high side of Pine Street. Follow the
  // variations in both the road surface and the former hospital drive.
  const face = []
  for (let x = 39; x <= 99; x++) {
    const z = 75.98 - 0.482 * x - (x < 53 ? 5.81 + (53 - x) * 0.044 : 5.47)
    const h = Math.max(ground(x, z - 2.04), ground(x, z)) + 0.13
    face.push([x, z, h])
  }
  retaining(face, '#a68d72', '#d5c4a9')
  for (let i = 0; i < face.length - 1; i++) {
    const [x, z, y] = face[i],
      [x2, z2, y2] = face[i + 1]
    for (let j = 1; j < 8; j++) {
      const y0 = y - 0.274 * j
      if (y0 < ground(x, z + 0.9) - 0.4) break
      beam([x, y0, z + 0.012], [x2, y2 - j * 0.274, z2 + 0.012], 0.027, '#836d5b')
      const k = 0.1 + rng() * 0.76
      const pt = [x + k, y0 + (y2 - y) * k, z + (z2 - z) * k + 0.012]
      beam(pt, [pt[0], pt[1] + 0.272, pt[2]], 0.027, '#84715f')
    }
  }
  // CIC planting pockets and the sloping return to the Whittington sidewalk.
  for (const [i, line] of wallsByStreet.entries())
    retaining(line, '#b89572', '#d8c6aa', i === 1 ? 'rail' : '')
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
      [27, 38],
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
