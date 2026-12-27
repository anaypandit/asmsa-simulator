import { seligAxis } from './layout.js'
import { facets } from './roofs.js'
import { coordinates } from './standing-seam.js'

// Keep the shadow offset above the folded flashings on all four hips.
function topFace(F, points, color) {
  const [a, b, c] = points
  const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1])
  F.face(up > 0 ? points : points.reverse(), color)
}

// A short, open tube with a flared boot. Only the visible faces are
// needed. Share their batch with the other sheet metal on the roof.
function stack(F, u, v, h) {
  const ring = (radius, y) =>
    Array.from({ length: 8 }, (_, i) => {
      const angle = (i * Math.PI) / 4
      return [u + radius * Math.cos(angle), v + radius * Math.sin(angle), h + y]
    })
  const join = (a, b, color) => {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length
      F.face([a[i], b[i], b[j], a[j]], color)
    }
  }
  const neck = ring(0.054, 0.109)
  const lip = ring(0.054, 0.513)
  const bore = ring(0.039, 0.513)
  join(ring(0.142, -0.073), neck, '#aaa395')
  join(neck, lip, '#e4e6e4')
  join(lip, bore, '#cfcec3')
  topFace(F, bore, '#4b4840')
}

// Relative to each surveyed eave, t follows the edge and d runs up
// the roof in plan. A hip has a single ridge endpoint. Both caps and
// vent flashings share the measured slope, including the two end hips.
function slope(F, panel) {
  const { points, cross } = coordinates(panel, 1)
  const [a, b, r, l = r] = points
  const outer = a[1 - cross]
  const sign = Math.sign(outer - r[1 - cross])
  const run = Math.abs(outer - r[1 - cross])
  const pitch = (r[2] - a[2]) / run
  const point = (t, d, h = a[2] + d * pitch) => {
    const q = outer - sign * d
    return cross ? [q, t, h] : [t, q, h]
  }
  const on = (t, d, lift) => point(t, d, a[2] + d * pitch + lift)
  const width = 0.198
  const edge = (d, lift, size, color) => F.bar(on(a[cross], d, lift), on(b[cross], d, lift), size, color)
  edge(0.01, -0.142, 0.137, '#624b3c')
  edge(-0.046, -0.056, 0.054, '#896f58')
  edge(0.11, -0.224, 0.054, '#56483d')
  for (const [corner, ridge, side] of [
    [a, l, 1],
    [b, r, -1],
  ]) {
    const q = corner[cross],
      p = ridge[cross]
    topFace(
      F,
      [
        on(q, 0, 0.077),
        on(p, run, 0.077),
        cross ? on(p, run - width, 0.046) : on(p + side * width, run, 0.046),
        on(q + side * width, 0, 0.046),
      ],
      '#897e6a',
    )
  }
  if (!cross)
    topFace(
      F,
      [
        on(l[0], run, 0.078),
        on(r[0], run, 0.078),
        on(r[0] + 0.159, run - 0.167, 0.045),
        on(l[0] - 0.159, run - 0.167, 0.045),
      ],
      '#8a816e',
    )

  // Four clusters rise above the metal. The March 2025 returns put
  // their crests near 217.7 m. The triangular louvers and short valleys
  // are also visible in the ASMSA panorama and the city's July aerial.
  function dormer(t, front) {
    const peak = 217.745
    const half = 1.057
    const sill = a[2] + front * pitch + 0.051
    const valley = (peak - a[2]) / pitch
    const p = (x, y, d = front) => point(t + x, d, y)
    const top = peak - 0.061
    const w = half - 0.1
    const frontFace = (points, color) => F.face(cross && sign > 0 ? points.reverse() : points, color)
    frontFace([p(-w, sill), p(w, sill), p(0, top)], '#272425')
    frontFace([p(-w, sill - 0.068), p(w, sill - 0.068), p(w, sill), p(-w, sill)], '#5b5144')
    F.bar(p(-w, sill), p(w, sill), 0.058, '#736350')
    for (let i = 1; i <= 5; i++) {
      const y = sill + ((top - sill) * i) / 6
      const x = (w * (top - y)) / (top - sill)
      topFace(
        F,
        [p(-x, y), p(x, y), p(x + 0.043, y - 0.03, front - 0.048), p(-x - 0.043, y - 0.03, front - 0.048)],
        '#514c44',
      )
    }
    const apex = p(0, peak, front - 0.103)
    const saddle = p(0, peak, valley)
    for (const side of [-1, 1]) {
      const corner = p(half * side, sill, front - 0.103)
      topFace(F, [corner, apex, saddle], '#756c5b')
      F.face([corner, p(w * side, sill), p(0, top), apex], '#55493a')
      F.bar(apex, corner, 0.058, '#897c65')
      F.bar(corner, saddle, 0.043, '#625442')
      F.bar(p(w * side, sill), p(0, top), 0.065, '#4a4036')
    }
    F.bar(apex, saddle, 0.053, '#8a7963')
  }
  if (cross) dormer(sign < 0 ? 0.043 : 0.098, 1.771)
  else if (sign > 0) {
    dormer(-6.146, 1.739)
    dormer(6.436, 1.739)
  }
  if (cross) return

  // Small pale stacks are easiest to count in the aerial, while
  // the view over Pine Street gives a sense of their projection.
  const stacks =
    sign > 0
      ? [
          [-13.05, 2.9],
          [-5.18, 4.37],
          [0.91, 3.56],
          [3.54, 4.79],
          [4.81, 3.64],
          [10.63, 2.81],
        ]
      : [
          [-13.05, -2.77],
          [-5.18, -2.77],
          [5.26, -2.77],
          [13.33, -2.77],
        ]
  for (const [u, v] of stacks) stack(F, u, v, a[2] + Math.abs(v - outer) * pitch)
}

function headhouse({ box, bar, face, wall }, { masonry }, buff) {
  box(-2.48, 0.59, -1.27, 5.006, 215.88, 219.91, buff, masonry)
  const front = wall('z+', 5.006)
  front.panel(-0.944, 1.497, 217.486, 219.062, 0.043, '#c1af96')
  front.panel(-0.944, 1.286, 217.606, 218.948, 0.063, '#302c29')
  for (let i = 0; i < 12; i++) {
    const y = 217.649 + i * 0.11
    front.panel(-0.944, 1.215, y, y + 0.044, 0.102, '#524a40')
  }
  front.panel(-0.944, 1.47, 217.5, 217.607, 0.164, '#b5a992')
  front.panel(-0.944, 3.114, 219.483, 219.691, 0.43, '#735d4b')
  front.panel(-0.944, 3.19, 219.66, 219.778, 0.45, '#94806a')
  front.panel(-2.251, 0.103, 216.135, 219.535, 0.121, '#654e40')
  bar([-2.251, 5.07, 219.355], [-2.251, 5.35, 219.566], 0.109, '#705848')
  for (const u of [-2.38, 0.49]) box(u - 0.119, u + 0.119, -1.359, 5.431, 219.933, 220.138, '#d8c8a8')
  for (const v of [-1.24, 5.306]) box(-2.261, 0.371, v - 0.117, v + 0.117, 219.942, 220.134, '#cfc0a3')

  // The larger housing has a curved profile. The two distinct groups
  // of high returns reach roughly 221.0 and 220.6 m. Shape, material
  // and the details of their curbs are visual approximations.
  box(-1.591, -0.361, 0.721, 1.449, 219.953, 220.573, '#cfccc1')
  box(-1.626, -0.328, 0.687, 1.484, 220.565, 220.618, '#ece8d8')
  box(-1.445, -0.487, 1.446, 1.476, 220.057, 220.518, '#484649')
  box(-1.439, -0.48, 0.688, 0.722, 220.047, 220.514, '#787873')
  for (let i = 0; i < 5; i++) {
    const h = 220.089 + i * 0.085
    box(-1.438, -0.481, 0.678, 1.486, h, h + 0.022, '#a39f93')
  }
  box(-1.706, -0.293, 2.311, 3.927, 219.953, 220.139, '#79766b')
  box(-1.592, -0.396, 2.413, 3.815, 220.121, 220.385, '#778683')
  const arc = (x, i) => {
    const t = (Math.PI * i) / 8
    return [x, 3.114 + 0.735 * Math.cos(t), 220.364 + 0.656 * Math.sin(t)]
  }
  for (let i = 0; i < 8; i++) {
    const a = -1.638,
      b = -0.35
    face([arc(a, i), arc(b, i), arc(b, i + 1), arc(a, i + 1)], '#809894')
    face([[a, 3.114, 220.365], arc(a, i), arc(a, i + 1)], '#7d908c')
    face([[b, 3.114, 220.365], arc(b, i + 1), arc(b, i)], '#7d908c')
    bar(arc(-0.95, i), arc(-0.95, i + 1), 0.027, '#536b6b')
  }
}

export function seligRoof(F, art, buff) {
  for (const panel of facets) if (panel.axis === seligAxis && panel.finish === 'seligSteel') slope(F, panel)
  headhouse(F, art, buff)
  // Low central fold on the small roof over the Cedar stair. Returns
  // along the spine reach 217.2–217.3 m NAVD88.
  F.face(
    [
      [-0.576, -5.916, 217.145],
      [0, -5.916, 217.255],
      [0.576, -5.916, 217.145],
    ],
    '#a49f92',
  )
  for (const s of [-1, 1])
    topFace(
      F,
      [
        [0, -5.916, 217.255],
        [s * 0.576, -5.916, 217.151],
        [s * 0.576, -3.543, 217.151],
        [0, -3.182, 217.255],
      ],
      '#bcb9ac',
    )
}
