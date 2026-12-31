import { Color } from 'three'
import { ground } from './elevation.js'
import { footprint } from './district-sites.js'

// All house faces stay in the district's single vertex-colour draw.
// Local points are [along, across, height] in metres. Positive across
// looks towards Cedar. Positive along looks towards Whittington.
export const trim = 8,
  batten = 9,
  lap = 10,
  shingle = 11,
  seam = 12,
  block = 13,
  sash = 14,
  entry = 15,
  overhead = 16,
  boarded = 17,
  historic = 18
export function houseMesh(site, point, shade) {
  const colors = new Map()
  function face(vertices, tint, kind = trim, uv = null) {
    if (!colors.has(tint)) colors.set(tint, new Color(tint))
    const color = colors.get(tint)
    const world = vertices.map((p) => {
      const [x, z] = site(p)
      return [x, p[2], z]
    })
    const phase = Math.abs(Math.sin(world[0][0] * 1.137 + world[0][2] * 3.261))
    const peak = Math.max(...vertices.map((p) => p[2]))
    for (let j = 2; j < vertices.length; j++)
      for (const i of [0, j - 1, j]) {
        const [s, t] = uv ? uv[i] : vertices[i]
        const [x, h, z] = world[i]
        point(world[i], color, s, t, h - ground(x, z), peak - h, phase, kind)
      }
  }
  function roof(poly, tint, kind = shingle, under = false) {
    const [a, b, c] = poly
    const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0
    face(up !== under ? poly : poly.slice().reverse(), tint, kind)
  }
  // A clockwise loop in plan faces out. Sloping top edges are shared
  // verbatim with the roof, including the triangular gable returns.
  function wall(a, b, base, top, tint, kind = trim, end = top) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    const poly = [
      [...a, base],
      [...b, base],
    ]
    const uv = [
      [0, base],
      [len, base],
    ]
    if (end > base) {
      poly.push([...b, end])
      uv.push([len, end])
    }
    if (top > base) {
      poly.push([...a, top])
      uv.push([0, top])
    }
    if (poly.length > 2) face(poly, tint, kind, uv)
  }
  function fascia(a, b, depth, tint) {
    const lower = ([u, v, h]) => [u, v, h - depth]
    face([lower(a), lower(b), b, a], tint)
  }
  function shell(loop, base, top, tint, kind = trim, cap = false) {
    for (let i = 0; i < loop.length; i++) wall(loop[i], loop[(i + 1) % loop.length], base, top, tint, kind)
    if (cap)
      roof(
        loop.map((p) => [...p, top]),
        tint,
        trim,
      )
  }
  const box = (x0, x1, z0, z1, ...args) => shell(footprint(x0, x1, z0, z1), ...args)
  function post(u, v, w, d, ...args) {
    box(u - w / 2, u + w / 2, v - d / 2, v + d / 2, ...args)
  }
  function panel(u, v, nx, nz, w, lo, hi, tint, kind = sash, depth = 0.041) {
    const a = [u + nx * depth - nz * w * 0.5, v + nz * depth + nx * w * 0.5]
    const b = [u + nx * depth + nz * w * 0.5, v + nz * depth - nx * w * 0.5]
    face(
      [
        [...a, lo],
        [...b, lo],
        [...b, hi],
        [...a, hi],
      ],
      tint,
      kind,
      [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
    )
  }
  function slope(lower, upper, base, high, tint, kind = shingle) {
    for (let i = 0; i < lower.length; i++) {
      const next = (i + 1) % lower.length
      const a = [...lower[i], base],
        b = [...lower[next], base]
      if (upper.length === 1) roof([a, b, [...upper[0], high]], tint, kind)
      else roof([a, b, [...upper[next], high], [...upper[i], high]], tint, kind)
    }
  }
  const shadow = (loop) => shade(loop.map(site))
  const cast = (...bounds) => shadow(footprint(...bounds))
  return { cast, shadow, box, post, shell, panel, wall, fascia, roof, slope }
}
