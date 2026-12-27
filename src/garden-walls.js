import { stairGuards, drawGardenStair } from './garden-stair.js'
import { segmentBox, origin, volume } from './layout.js'
import { ground } from './elevation.js'

// Local heights on the sloping wall immediately behind the spiral bed.
// Upper edges are visible in the lidar. The thickness, hidden backs and
// joints are reconstructed. The adjoining deck is in north-walk.js.
export const retaining = [
  [-8.339, -53.238, 0.037],
  [-8.28, -52.08, 0.98],
  [-7.87, -46.03, 2.48],
  [-7.62, -40.11, 3.88],
  [-7.4, -36.12, 4.69],
  [-7.24, -32.24, 5.46],
  [-7.19, -30.05, 5.98],
  [-9.58, -30.05, 5.98],
]
const upper = [
  [-15.58, -47.64, 8.32],
  [-15.58, -29.81, 8.36],
  [-9.68, -29.81, 8.36],
  [-9.68, -25.4, 8.3],
]
export const gardenBlocks = [
  ...stairGuards,
  ...[retaining, upper].flatMap((line) =>
    line.slice(1).map((p, i) => segmentBox(line[i], p, 0.34, Math.max(p[2], line[i][2]), 0)),
  ),
  volume(origin, 'structure', -13.96, -10.19, -38.84, -31.81, 209.2, 213.33),
]
export function gardenWalls(art) {
  const { poly, shape, beam, simple, masonry } = art
  drawGardenStair(art)
  const block = (x0, x1, z0, z1, y0, y1, color, mat = simple) =>
    shape('box', (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, color, 0, mat)
  const cap = '#d1c5b2'
  function edge(line, brick) {
    const w = brick ? 0.32 : 0.18
    for (let i = 1; i < line.length; i++) {
      const [x, z, y] = line[i - 1],
        [u, v, h] = line[i]
      const len = Math.hypot(u - x, v - z)
      const dx = (-(v - z) * w) / len,
        dz = ((u - x) * w) / len
      const a = [x, y, z],
        b = [u, h, v],
        c = [x + dx, y, z + dz],
        d = [u + dx, h, v + dz]
      const shade = brick ? '#d7af81' : '#e5d8bd'
      const foot = z < -53 ? -1.78 : -0.5
      const side = (p, q) =>
        poly([p, q, [q[0], foot, q[2]], [p[0], foot, p[2]]], shade, brick ? masonry : simple)
      side(a, b)
      side(d, c)
      side(a, c)
      side(b, d)
      poly([a, b, d, c], cap)
      beam(a, b, 0.094, brick ? '#aa8e69' : cap)
      beam(c, d, 0.094, cap)
      // The exposed bank now follows the stair. Keep the backing only
      // for the last two spans behind the raised enclosure.
      if (!brick && i >= line.length - 3 && i < line.length - 1) {
        const back = (s, k) => [s[0] - k, ground(s[0] - k, s[2]) - 0.055, s[2]]
        const reach = 2.72
        const f = back(c, reach),
          g = back(d, reach)
        poly([c, d, g, f], '#8f8e84')
        side(f, g)
        if (i === line.length - 3) side(f, c)
        if (i === line.length - 2) side(d, g)
      }
    }
  }
  edge(retaining, false)
  edge(upper, true)
  // Narrow enclosure beside the brick terrace. Match the measured
  // outline without assigning a use to the flat raised surface.
  block(-13.96, -10.19, -38.84, -31.81, 3.2, 7.31, '#b3ada1')
  block(-14.01, -10.13, -38.88, -31.74, 7.26, 7.34, '#d3c6b2')
  for (const z of [-38.82, -31.82]) block(-14, -10.15, z - 0.06, z + 0.05, 7.32, 7.39, '#a09d92')
  block(-9.74, -9.63, -29.65, -25.46, 7.38, 7.44, '#c89863')
  block(-9.73, -9.59, -29.85, -25.47, 8.26, 8.34, cap)
  for (const [x, z, y] of retaining.slice(1, -1)) {
    beam([x + 0.01, ground(x, z) - 0.69, z], [x + 0.01, y - 0.07, z], 0.022, '#b4a88e')
  }
}
