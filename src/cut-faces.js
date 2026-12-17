import { surface } from './campus.js'
import { terraceWall, academicWell, terracePole, terraceStop } from './pine-terrace.js'
import { frame } from './construction.js'
import { cicAxis } from './layout.js'

// Follow the measured break in grade, including at sharp turns. The
// last strip behind the cap tucks into the regular ground mesh.
export function drawCut(art, cut, options = {}) {
  const { poly, beam } = art
  const { wall = '#c1b49f', cap = '#dad2c2', edge = '#908572', material } = options
  const top = (p, s = 0, d = 0) => [p.x + p.nx * s, p.high + d, p.z + p.nz * s]
  const foot = (p, s = 0) => [p.x + p.nx * s, p.low - 0.37, p.z + p.nz * s]
  const { coping } = cut
  const metal = '#343637'
  for (const [i, { a, b, len }] of cut.spans.entries()) {
    const isRoad = i < (options.roadCount ?? 0)
    const exterior = isRoad ? options.roadColor : wall
    poly([top(a), top(b), foot(b), foot(a)], exterior, isRoad ? options.streetMaterial : material)
    poly([foot(a, 0.316), foot(b, 0.316), top(b, 0.316), top(a, 0.316)], edge)
    poly(
      [top(a, -0.037, coping), top(b, -0.037, coping), top(b, 0.352, coping), top(a, 0.352, coping)],
      isRoad ? '#898071' : cap,
    )
    poly(
      [top(a, -0.037, coping), top(b, -0.037, coping), top(b, -0.037, -0.06), top(a, -0.037, -0.06)],
      exterior,
    )
    poly([top(a, -0.038, -0.058), top(b, -0.038, -0.058), top(b, 0.038, -0.09), top(a, 0.038, -0.09)], edge)
    poly([top(a, 0.351, coping), top(b, 0.351, coping), top(b, 0.351, -0.12), top(a, 0.351, -0.12)], edge)
    if (!material && len > 2.28) {
      // Fine vertical joints in the cast sections.
      beam(foot(a, -0.009), top(a, -0.009, -0.068), 0.016, edge)
    }
    if (i < cut.railStart || i >= cut.railTo) continue
    const count = Math.ceil(len / 2.62)
    for (const h of [0.537, 1.016]) beam(top(a, 0.16, h), top(b, 0.16, h), 0.051, metal, 'cyl')
    const from = top(a, 0.16),
      to = top(b, 0.16)
    for (let j = 0; j < count + (i === cut.railTo - 1 ? 1 : 0); j++) {
      const [x, y, z] = from.map((q, k) => q + ((to[k] - q) * j) / count)
      beam([x, y, z], [x, y + 1.035, z], 0.055, metal, 'cyl')
      beam([x, y + coping - 0.012, z], [x, y + coping + 0.029, z], 0.136, metal, 'cyl')
    }
  }
  for (const p of [cut.line[0], cut.line.at(-1)]) {
    poly([top(p, -0.037, coping), top(p, 0.352, coping), foot(p, 0.352), foot(p, -0.037)], wall, material)
  }
}

export function pineTerrace(art) {
  drawCut(art, terraceWall)
  drawCut(art, academicWell, { wall: '#b29672', material: art.masonry })
  const { part, box } = frame(art, cicAxis)
  // Low three-sided screen and a separate planting pocket. The survey
  // resolves their extents. Slats, color and individual plants are inferred.
  for (const u of [-46.536, -41.972]) {
    box(u - 0.168, u + 0.168, -39.817, -34.132, 196.824, 199.249, '#c5a579', art.masonry)
    box(u - 0.213, u + 0.213, -39.872, -34.09, 199.249, 199.337, '#ddc6a3')
    for (const v of [-39.61, -34.254]) {
      part(u, v, 198.116, 0.534, 0.535, 2.516, '#d0b18a', art.masonry)
      part(u, v, 199.39, 0.61, 0.61, 0.087, '#dcc7a6')
    }
  }
  box(-46.513, -41.868, -34.321, -34.014, 196.779, 199.3, '#c5a579', art.masonry)
  box(-46.724, -41.751, -34.366, -33.96, 199.3, 199.39, '#ddc8a8')
  box(-46.397, -42.127, -39.65, -39.539, 197.196, 199.121, '#3b332a')
  for (let j = 0; j < 15; j++) {
    const y = 197.28 + j * 0.126
    box(-46.427, -42.206, -39.69, -39.639, y, y + 0.101, '#865f45')
  }
  for (const x of [-46.355, -44.264, -42.21]) part(x, -39.731, 198.129, 0.066, 0.059, 2.062, '#594639')
  const { shape } = art
  const [x, z] = terracePole
  const y = surface(x, z)
  shape('trunk', x, y + 5.447, z, 0.323, 11.033, 0.323, '#634d38')
  shape('cyl', x, y + 9.42, z, 0.216, 3.069, 0.216, '#b6b6af')
  for (const r of [7.87, 8.337, 9.715, 10.852]) shape('cyl', x, y + r, z, 0.247, 0.06, 0.247, '#656463')
  const [u, v] = terraceStop
  const Y = surface(u, v) + 2.344
  shape('cyl', u, Y - 1.245, v, 0.072, 2.512, 0.072, '#9d9f96')
  // Face the sloping approach.
  function octagon(radius, offset, color) {
    const outline = []
    for (let j = 0; j < 8; j++) {
      const theta = ((j + 0.5) * Math.PI) / 4
      const a = Math.cos(theta) * radius
      outline.push([
        u + Math.cos(cicAxis.a) * a + Math.sin(cicAxis.a) * offset,
        Y + Math.sin(theta) * radius,
        v - Math.sin(cicAxis.a) * a + Math.cos(cicAxis.a) * offset,
      ])
    }
    art.poly(outline, color)
  }
  octagon(0.432, 0.049, '#a7a79d')
  octagon(0.429, 0.056, '#b32d26')
  octagon(0.415, 0.062, '#fffcf3')
  octagon(0.39, 0.068, '#bf2e2b')
  shape(
    'plane',
    u + 0.078 * Math.sin(cicAxis.a),
    Y,
    v + 0.078 * Math.cos(cicAxis.a),
    0.61,
    0.294,
    1,
    'white',
    cicAxis.a,
    art.sign('STOP', null, '#fffefb', 2.08),
  )
}
