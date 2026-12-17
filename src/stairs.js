import { steps, entranceV, halfFlight } from './frontage.js'
import { legacyAxis } from './layout.js'
import { frame } from './construction.js'
import { random, PI } from './campus.js'
import {
  courtRadii,
  courtHeights,
  plazaSteps,
  plazaPoint,
  beds,
  plazaRails,
  plazaSeat,
  plazaStairs,
} from './landings.js'

export function stairways(art) {
  const { poly, beam } = art
  const rnd = random(206)
  const stone = '#ded2bd',
    edge = '#a3927f',
    nosing = '#e7dcc7'
  const round = (r, a) => [r * Math.cos(a), r * Math.sin(a)]
  function point(sample, r, a, y) {
    const [x, z] = sample(r, a)
    return [x, y, z]
  }
  function tread(sample, inner, outer, start, end, y, shade = stone) {
    const n = Math.max(8, Math.ceil((end - start) * outer * 3.4))
    const p = (r, theta, top = y) => point(sample, r, theta, top)
    for (let j = 0; j < n; j++) {
      const a = start + ((end - start) * j) / n,
        b = start + ((end - start) * (j + 1)) / n
      const A = p(outer, a),
        B = p(outer, b),
        D = p(inner, a),
        E = p(inner, b)
      poly([A, B, E, D], shade)
      poly([A, B, p(outer, b, y - 0.57), p(outer, a, y - 0.57)], edge)
      poly([D, E, p(inner, b, y - 0.48), p(inner, a, y - 0.48)], edge)
      beam(A, B, 0.031, nosing)
      if (j === 0) poly([A, D, p(inner, a, y - 0.42), p(outer, a, y - 0.42)], edge)
      if (j === n - 1) poly([B, E, p(inner, b, y - 0.42), p(outer, b, y - 0.42)], edge)
    }
  }
  // The Student Center has a shallow semicircular landing, with smaller
  // warm gray pavers on the inside of the three concentric nosings.
  const half = PI / 2
  for (let i = 0; i < 3; i++)
    tread(round, courtRadii[i + 1] ?? 7.84, courtRadii[i], -half, half, courtHeights[i])
  const pavement = ['#b4a697', '#b8ac9d', '#c5b7a2', '#c4b8a6', '#b8a890', '#cabbab', '#af9e8c']
  const y = courtHeights[2]
  for (let i = 0; i < 14; i++) {
    const r = i * 0.56,
      r2 = r + 0.56,
      n = 15 + i * 2
    for (let j = 0; j < n; j++) {
      const a = -half + (PI * j) / n,
        b = a + PI / n
      const pts = [
        point(round, r, a, y),
        point(round, r2, a, y),
        point(round, r2, b, y),
        point(round, r, b, y),
      ]
      poly(pts, pavement[Math.floor(rnd() * pavement.length)])
    }
  }
  // Close the tiny differences in chord length between paver courses.
  const disk = Array.from({ length: 64 }, (_, i) => point(round, 7.87, -half + (PI * i) / 63, y - 0.006))
  poly(disk, '#837667')
  art.shape('box', -0.5, y - 0.11, 0, 1, 0.22, 16.32, '#c0ad95')
  // Low curved seat beside the planting pocket, with the coping
  // just above the observed line of returns at the inside radius.
  const seat = plazaSeat
  const at = (r, a, y) => point(plazaPoint, r, a, y)
  for (let i = 0; i < 33; i++) {
    const angle = (t) => seat.start + ((seat.end - seat.start) * t) / 33
    const a = angle(i),
      b = angle(i + 1)
    const strip = (ri, ro, h, c) => {
      poly([at(ri, a, h), at(ri, b, h), at(ro, b, h), at(ro, a, h)], c)
      for (const r of [ri, ro]) poly([at(r, a, h), at(r, b, h), at(r, b, -12.36), at(r, a, -12.36)], edge)
      if (i % 4 === 0) beam(at(ri, a, h), at(ro, a, h), 0.012, '#8f816d')
      for (const z of i === 0 ? [a] : i === 32 ? [b] : []) {
        poly([at(ri, z, h), at(ro, z, h), at(ro, z, -12.31), at(ri, z, -12.31)], edge)
      }
    }
    strip(seat.inside, seat.back, seat.cap, '#decfb8')
    strip(seat.back, seat.outside, -12.006, '#745038')
    strip(seat.outside - 0.11, seat.outside, -11.938, stone)
    if (i === 0 || i === 32) strip(seat.back, seat.outside - 0.11, -11.931, stone)
    if (i % 4 === 2) {
      const p = at(3.691, a, -11.917)
      art.shape('crown', ...p, 0.527, 0.391, 0.556, i % 3 ? '#4d682a' : '#6b7c32', a, art.leaves)
    }
  }
  for (const s of plazaSteps) tread(plazaPoint, s.inner, s.outer, s.start, s.end, s.y, '#c9bca9')
  for (const [a, b] of beds) {
    const back = 7.31,
      front = 10.02
    const h = (r) => -12.008 - (r - back) * 0.393
    const pt = (r, theta, dy = 0) => point(plazaPoint, r, theta, h(r) + dy)
    for (let i = 0; i < 9; i++) {
      const u = a + ((b - a) * i) / 9,
        v = a + ((b - a) * (i + 1)) / 9
      poly([pt(back, u), pt(back, v), pt(front, v), pt(front, u)], '#544332')
      poly([pt(front, u), pt(front, v), pt(front, v, -0.74), pt(front, u, -0.74)], edge)
      beam(pt(front, u, 0.04), pt(front, v, 0.04), 0.143, stone)
      for (const r of [7.77, 8.58, 9.45]) {
        const [x, z] = plazaPoint(r + (0.5 - rnd()) * 0.17, (u + v) * 0.5)
        const d = 0.29 + 0.28 * rnd()
        art.shape(
          'bud',
          x,
          h(r) + d * 0.21,
          z,
          d,
          0.7 * d,
          d,
          rnd() < 0.5 ? '#47632c' : '#758948',
          rnd() * 3,
          art.leaves,
        )
      }
    }
    for (const t of [a, b]) {
      poly([pt(front, t, 0.14), pt(back, t, 0.14), pt(back, t, -0.7), pt(front, t, -0.7)], edge)
      beam(pt(front, t, 0.13), pt(back, t, 0.13), 0.16, stone)
    }
  }
  for (const [lo, hi] of plazaStairs) {
    for (const angle of [lo + 0.009, hi - 0.009])
      for (let j = 0; j < 4; j++) {
        const r = 7.47 + j * 0.664
        const y = -12.041 - (r - 7.47) * 0.477
        art.shape('cyl', ...point(plazaPoint, r, angle, y - 0.097), 0.133, 0.219, 0.133, edge)
        art.shape(
          'ball',
          ...point(plazaPoint, r, angle, y + 0.024),
          0.122,
          0.101,
          0.122,
          '#ffe3a4',
          0,
          art.light,
        )
      }
  }
  for (const angle of plazaRails) {
    const pos = (r, y) => point(plazaPoint, r, angle, y)
    beam(pos(7.22, -11.24), pos(10.11, -12.57), 0.048, '#424345', 'cyl')
    for (const r of [7.29, 8.68, 10]) {
      const y = -11.24 - (r - 7.22) * 0.46
      beam(pos(r, y - 0.97), pos(r, y), 0.046, '#424345', 'cyl')
    }
  }
  art.flush()
  // The five short flights leading up from Whittington.
  const F = frame(art, legacyAxis)
  for (const { x0, x1, y } of steps) {
    const top = y + 206
    F.box(x0, x1, entranceV - halfFlight, entranceV + halfFlight, top - 0.48, top, '#ccbfaa')
    F.box(
      x1 - 0.045,
      x1 + 0.018,
      entranceV - halfFlight,
      entranceV + halfFlight,
      top - 0.04,
      top + 0.005,
      nosing,
    )
  }
  for (const sign of [-1, 1]) {
    const v = entranceV + (halfFlight + 0.053) * sign
    let last
    for (const u of [39.44, 37.71, 36.55, 34.52, 33.65, 32.26, 31.39, 29.87, 28.38, 26.89, 25.36]) {
      const y = F.grade(u, v)
      F.bar([u, v, y - 0.26], [u, v, y + 0.92], 0.058, '#4a4a47', 'cyl')
      if (last) F.bar(last, [u, v, y + 0.92], 0.065, '#4a4a47', 'cyl')
      last = [u, v, y + 0.92]
    }
    const end = sign === 1 ? 27.86 : -38.66
    const N = Math.ceil(Math.abs(end - v) / 1.87)
    for (let j = 0; j < N; j++) {
      const a = v + ((end - v) * j) / N,
        b = v + ((end - v) * (j + 1)) / N
      const y0 = F.grade(38.14, a) + 0.12,
        y1 = F.grade(38.14, b) + 0.12
      F.face(
        [
          [39.44, a, y0 - 1.68],
          [39.44, b, y1 - 1.68],
          [39.44, b, y1],
          [39.44, a, y0],
        ],
        '#b3a28a',
        art.masonry,
      )
      F.bar([39.36, a, y0], [39.36, b, y1], 0.26, '#bcb6ac')
    }
  }
  art.flush()
}
