import { frame, range, span } from './construction.js'
import { volume } from './layout.js'

// Buildings near the walk limit. Roof extents come from the 2025 returns.
// These are simple exterior silhouettes and window patterns, with no interiors.
const church = { x: 170, z: 42, a: 0.1165 }
const block = { x: 184, z: -28, a: 0.338 }
const hall = { x: 178, z: -76, a: 0.12 }
const upper = { x: -133, z: 19, a: 0.043 }
const outbuildings = { x: -133, z: -61, a: 0.01 }
const westShed = { x: -96, z: -78, a: -0.128 }
const house = { x: -63, z: 73, a: 0 }
const units = [
  [church, -9.52, 8.73, -27.12, -6.01, 201.63, '#b6a991'],
  [church, -9.72, 11.2, -6.58, 22.64, 201.16, '#b5a892'],
  [church, -9.6, 11.17, 22.63, 33.6, 197.62, '#b5a892'],
  [block, -10.71, 12.36, -16.32, 17.46, 202.39, '#9d6853'],
  [hall, -9.82, 6.82, -7.94, 20.89, 199.14, '#c9b492'],
  [hall, -10.35, 2.41, -19.96, -7.62, 197.74, '#c4b397'],
  [hall, 2.41, 13.07, -20.54, -5.83, 200.72, '#bca085'],
  [upper, -30.5, 0.18, -2.68, 8.2, 222.95, '#c4b9a4'],
  [upper, 1.45, 29.26, -3.07, 7.8, 222.62, '#bdb4a6'],
  [outbuildings, -14.64, 13.06, -17.7, 17.23, 214.25, '#b1a796'],
  [outbuildings, -49.24, -14.61, 7.28, 17.29, 213.75, '#b0a597'],
  [westShed, -3.612, 4.351, -7.59, 11.16, 203.66, '#966c52'],
  [westShed, 4.353, 9.28, 1.701, 5.718, 203.014, '#886146'],
  [house, -8.04, 8.21, -6.66, 6.85, 211.84, '#bb8965'],
]
export const contextFootprints = units.map(([a, u, v, w, z, t]) =>
  volume(a, 'context', u, v, w, z, t - 6, t),
)

// Aerial views can also pass above the taller church gables and towers.
export const contextRoofs = [
  ...contextFootprints,
  volume(house, 'context', -8.13, 8.34, -6.68, 6.85, 211.78, 213.85),
  volume(hall, 'context', -9.94, 6.89, -8.08, 20.92, 199.08, 204.19),
  volume(hall, 'context', -12.14, -5.87, 15.71, 21.86, 191.15, 210.03),
  volume(church, 'context', -9.58, 8.76, -24.88, -5.96, 201.59, 206.72),
  volume(church, 'context', -9.78, -4.52, -27.71, -22.45, 201.63, 211.84),
  volume(church, 'context', 2.055, 7.365, -27.845, -22.535, 201.63, 203.09),
]

export function neighbors(art) {
  const { masonry, flush } = art
  const trim = '#dfd1b8',
    roof = '#747673',
    stone = '#b7ad99',
    metal = '#4c5e5e',
    dark = '#343436'
  for (const [axis, a, b, c, d, h, color] of units) {
    if (axis === westShed) continue
    const { box, grade } = frame(art, axis)
    const base = Math.min(grade(a, c), grade(a, d), grade(b, c), grade(b, d)) - 1.4
    box(a, b, c, d, base, h - 0.21, color, masonry)
    const col = axis === upper || axis === outbuildings ? '#d0d2d0' : roof
    box(a - 0.09, b + 0.09, c - 0.09, d + 0.09, h - 0.23, h, col)
    box(a - 0.15, b + 0.15, c - 0.16, d + 0.16, h - 0.31, h - 0.16, trim)
  }
  cedarShed(art)
  const arch = (section, side, k, t, w, y0, height, shade = '#485a64') => {
    const face = section.wall(side, k)
    const r = w / 2,
      y1 = y0 + height - r
    const points = [
      [...face.uv(t + r, 0.04), y0],
      [...face.uv(t - r, 0.04), y0],
    ]
    for (let i = 0; i <= 16; i++) {
      const a = (i * Math.PI) / 16
      const p = [...face.uv(t - r * Math.cos(a), 0.04), y1 + r * Math.sin(a)]
      if (i) section.bar(points.at(-1), p, 0.18, trim)
      points.push(p)
    }
    section.face(points, shade)
    for (const s of [-1, 1]) face.panel(t + s * r, 0.19, y0, y1, 0.134, trim)
    face.panel(t, w + 0.36, y0 - 0.11, y0 + 0.13, 0.23, trim)
    face.panel(t, w, y1 - 0.052, y1 + 0.05, 0.134, dark)
    for (let i = -2; i <= 2; i++) {
      const u = i * r * 0.35
      face.panel(t + u, 0.077, y0, y1 + Math.sqrt(r * r - u * u), 0.096, metal)
    }
  }
  function gable(f, x1, x2, z1, z2, eaves, peak, color, clad, alongX) {
    const p = (u, v, h) => (alongX ? [u, v, h] : [v, u, h])
    const mid = (z1 + z2) / 2
    for (const x of [x1, x2]) {
      f.face([p(x, z1, eaves - 0.31), p(x, z2, eaves - 0.31), p(x, mid, peak)], clad, masonry)
      for (const z of [z1, z2]) f.bar(p(x, z, eaves), p(x, mid, peak), 0.21, trim)
    }
    for (const s of [-1, 1]) {
      const z = (s < 0 ? z1 : z2) + s * 0.15
      f.face([p(x1, z, eaves - 0.07), p(x2, z, eaves - 0.07), p(x2, mid, peak), p(x1, mid, peak)], color)
    }
    f.bar(p(x1, mid, peak), p(x2, mid, peak), 0.123, color)
  }
  // First Presbyterian. The National Register inventory describes a
  // limestone cross gable, round openings and two unequal castellated towers.
  const c = frame(art, church)
  gable(c, -9.58, 8.76, -24.88, -5.96, 201.53, 206.72, '#696964', stone, true)
  gable(c, -27.15, -18.39, -4.87, 2.91, 201.59, 204.51, '#656967', stone, false)
  for (const [u, z, w, h] of [
    [-7.15, -25.08, 5.26, 211.84],
    [4.71, -25.19, 5.31, 203.09],
  ]) {
    const r = w * 0.5,
      l = u - r,
      b = u + r,
      a = z - r,
      d = z + r
    c.box(l, b, a, d, 191.3, h - 0.56, stone, masonry)
    c.box(l - 0.11, b + 0.11, a - 0.11, d + 0.11, h - 1.09, h - 0.89, trim)
    for (const k of [-1, 1]) {
      const x = u + k * r,
        v = z + k * r
      for (const s of [-1, 1]) {
        const t = z + s * (r - 0.41)
        c.part(x, t, (h + 191.34) / 2 - 0.91, 0.61, 0.56, h - 193.16, '#b1a18d', masonry)
        c.part(x, t, h - 1.79, 0.72, 0.61, 0.17, trim)
      }
      range(l, b, 4, (q) => c.part(q, v, h - 0.34, 0.71, 0.3, 0.68, stone))
      range(a, d, 4, (q) => c.part(x, q, h - 0.34, 0.3, 0.71, 0.68, stone))
    }
    const top = h > 210 ? 209.69 : 201.62
    for (const k of [-1, 1]) {
      const F = c.wall(k === 1 ? 'x+' : 'x-', u + k * r)
      for (const t of [z - 0.77, z + 0.77]) {
        arch(c, k === 1 ? 'x+' : 'x-', u + k * r, t, 0.96, top - 3.57, 3.57, '#383b3d')
        for (let j = 1; j <= 10; j++)
          F.panel(t, 0.86, top - 3.49 + j * 0.231, top - 3.43 + j * 0.231, 0.13, '#525251')
      }
    }
    arch(c, 'z-', a, u, 2.16, 193.4, 5.14)
    if (h > 210) arch(c, 'z-', a, u, 2.21, 205.52, 4.3)
  }
  for (const [side, k] of [
    ['x-', -9.52],
    ['x+', 8.73],
  ]) {
    arch(c, side, k, -15.09, 5.98, 195.63, 7.97, '#425063')
    for (const dir of [-1, 1]) {
      arch(c, side, k, -15.09 + dir * 4.78, 1.46, 195.63, 4.71)
      const f = c.wall(side, k)
      f.panel(-15.09 + dir * 3.78, 0.7, 191.34, 202.18, 0.44, stone, masonry)
      f.panel(-15.09 + dir * 3.78, 0.83, 202.16, 202.27, 0.56, trim)
      f.panel(-15.09 + dir * 1.26, 0.096, 195.63, 202.4, 0.11, '#8f7b5d')
    }
  }
  arch(c, 'z-', -27.12, -0.93, 3.39, 195.12, 6.87)
  c.wall('z-', -27.12).door(-0.93, 2.16, 192.74, 2.83, 0.18, '#5c4236')
  c.box(-3.07, 1.22, -28.46, -27.12, 190.99, 192.72, trim)
  for (let j = 0; j < 7; j++) {
    const t = -30.72 + j * 0.325
    c.box(-3.07, 1.22, t, t + 0.326, 191.12, 191.76 + 0.137 * j, trim)
    for (const x of [-2.91, 1.06]) {
      c.box(x - 0.16, x + 0.16, t, t + 0.33, 191.04, 192.03 + j * 0.138, stone, masonry)
    }
  }
  c.box(-3.14, 1.29, -33, -30.72, 191.36, 191.63, '#cdbfab')
  for (const [side, k] of [
    ['x-', -9.72],
    ['x+', 11.2],
  ]) {
    const f = c.wall(side, k)
    range(-5.77, 22.52, 8, (t) => {
      for (let j = 0; j < 2; j++)
        f.pane(t, 2.53, 193.88 + j * 3.64, 196.16 + j * 3.64, {
          columns: 3,
          tint: '#51554d',
          trim: '#d3cdc2',
          frame: 0.052,
        })
    })
    f.panel(8.01, 28, 196.34, 196.47, 0.21, trim)
  }
  const row = frame(art, block)
  for (const [side, k, n, a, b] of [
    ['x-', -10.71, 9, -15.8, 17.29],
    ['z+', 17.46, 6, -9.94, 11.84],
    ['z-', -16.32, 6, -9.94, 11.84],
  ]) {
    const wall = row.wall(side, k)
    const mid = (a + b) * 0.5
    range(a, b, n, (t) => {
      wall.pane(t, 2.61, 192.89, 195.86, { columns: 2, trim: metal, tint: '#31584e' })
      wall.pane(t, 1.85, 197.44, 200.47, { columns: 2, trim: metal, tint: '#3d5050' })
      wall.panel(t, 2.29, 200.5, 200.79, 0.25, trim)
    })
    wall.panel(mid, b - a + 0.81, 196.05, 196.91, 0.31, '#567369')
    wall.panel(mid, b - a + 0.81, 201.7, 202.31, 0.4, '#46655c')
    span(a, b, n, (t) => wall.panel(t, 0.27, 191.8, 201.84, 0.16, '#9b624a', masonry))
  }
  const h = frame(art, hall)
  gable(h, -8.08, 20.92, -9.94, 6.89, 199.1, 204.19, '#84a898', '#c2b19a', false)
  h.box(-11.95, -6.06, 15.86, 21.7, 190.26, 207.32, '#b5aa91', masonry)
  h.box(-12.14, -5.87, 15.71, 21.86, 207.32, 207.66, trim)
  h.part(-8.96, 18.8, 208.78, 7.42, 7.45, 2.5, '#82a894', art.simple, 0, 'cone')
  arch(h, 'x-', -11.95, 18.78, 2.81, 201.61, 4.69)
  range(-7.04, 15.07, 6, (t) => arch(h, 'x-', -9.82, t, 1.56, 193.4, 4.88))
  for (const [start, end] of [
    [-30.5, 0.18],
    [1.45, 29.26],
  ]) {
    const f = frame(art, upper)
    const wall = f.wall('z-', start < 0 ? -2.68 : -3.07)
    range(start, end, 5, (t) => {
      wall.panel(t, 4.97, 217.3, 221.52, 0.061, '#909493')
      for (let j = 0; j < 8; j++)
        wall.panel(t, 4.97, 217.58 + j * 0.47, 217.65 + j * 0.47, 0.082, '#abb0ae')
    })
  }
  const f = frame(art, house)
  gable(f, -8.13, 8.34, -6.68, 6.85, 211.79, 213.85, '#9c6147', '#a88060', true)
  range(-7.97, 7.97, 4, (t) => f.wall('z-', -6.66).pane(t, 1.19, 208.28, 210.34, { trim }))
  flush()
}

// Cedar Street. The western shed has a nearly flat roof over a stepped
// concrete plinth. Siding, window frames and colors are visual estimates.
function cedarShed(art) {
  const { box, part, wall } = frame(art, westShed)
  const trim = '#625e55',
    siding = '#514e44'
  box(-3.612, 4.355, -7.59, 11.16, 198.46, 200.682, '#908674')
  box(-3.61, 4.354, -7.59, 11.16, 200.668, 203.523, siding)
  box(-3.839, 4.611, -7.746, 11.38, 203.513, 203.663, '#58564c')
  box(-3.701, 4.436, -7.671, 11.23, 203.416, 203.543, '#403f3d')
  box(4.353, 9.28, 1.701, 5.718, 199.483, 202.931, '#8e8e84')
  box(4.209, 9.427, 1.58, 5.85, 202.84, 203.021, '#644f41')
  box(5.515, 6.671, 1.614, 1.686, 200.13, 202.427, '#c0b8a7')
  const front = wall('x+', 4.354),
    end = wall('z-', -7.59)
  span(-7.523, 1.56, 27, (t) => {
    if (Math.abs(t + 5.884) < 0.937 || Math.abs(t + 3.382) < 1.121 || Math.abs(t - 0.312) < 0.575) return
    front.panel(t, 0.041, 200.669, 203.386, 0.06, trim)
  })
  front.pane(-5.991, 1.747, 201.542, 202.834, {
    columns: 2,
    tint: '#2d3636',
    trim: '#96968b',
    offset: 0.084,
  })
  for (const v of [-3.866, -2.845, 0.362]) front.panel(v, 0.977, 200.669, 202.917, 0.049, '#bbb197')
  for (const t of [-2.101, 1.859])
    end.pane(t, 1.923, 201.51, 202.826, { columns: 2, tint: '#3d4642', trim: '#989b97' })
  for (const t of [-0.297, -2.972]) end.panel(t, 0.567, 201.887, 202.373, 0.354, '#999385')
  box(4.342, 5.806, -4.648, -2.164, 199.578, 200.673, '#918774')
  box(4.342, 5.635, -0.318, 1.593, 199.664, 200.673, '#968978')
  for (let j = 0; j < 3; j++)
    part(5.704 + j * 0.296, 0.702, 200.17 - j * 0.072, 0.314, 1.308, 0.608 - j * 0.183, '#968979')
}
