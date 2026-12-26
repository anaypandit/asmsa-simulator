import { frame, range, span } from './construction.js'
import { diningFront as front, diningLights, loungeSides } from './layout.js'
import { loungeHeight } from './roofs.js'

const ink = '#434746',
  zinc = '#a2a59d',
  trim = '#868d88',
  silver = '#c0c4ba'
const { x, width, center, blades, posts, columnX, shadeX } = front
const edge = width / 2
const pitch = width / 12
// An aluminium screen and a grating shade the glass. The grating is
// open to the sky, as seen in Hursley's photograph looking up across
// the patio. The first narrow roof facet gives its outside limits.
function grating(F) {
  const { part, box, bar, face } = F
  const z0 = -8.077,
    z1 = 8.254,
    mid = (z0 + z1) / 2
  range(-42.77, -41.52, 22, (u) => {
    const y = loungeHeight(u)
    part(u, mid, y - 0.027, 0.017, z1 - z0, 0.053, '#99a3a0')
  })
  span(z0, z1, 64, (z) => bar([-42.77, z, 222.002], [-41.518, z, 221.96], 0.013, trim))
  span(z0, z1, 6, (z) => {
    box(-42.79, -41.5, z - 0.045, z + 0.045, 221.902, 221.943, '#686e6b')
    const plate = [
      [-42.776, 221.926],
      [-41.47, 221.888],
      [-41.47, 221.657],
      [-42.435, 221.804],
      [-42.776, 221.852],
    ]
    for (const s of [-1, 1])
      face(
        plate.map(([u, y]) => [u, z + s * 0.016, y]),
        ink,
      )
    bar([-42.762, z, 221.85], [-41.461, z, 221.661], 0.048, ink)
    box(-41.56, x + 0.032, z - 0.061, z + 0.061, 221.561, 221.757, ink)
    box(-41.56, x + 0.032, z - 0.094, z + 0.094, 221.541, 221.573, trim)
  })
  // The soffit continues under the solid part, behind the grate.
  range(-41.52, x, 19, (u, i) =>
    part(
      u,
      mid,
      loungeHeight(u) - 0.278,
      0.134,
      z1 - z0 - 0.217,
      0.049,
      ['#986033', '#a86e3e', '#a96d37', '#a76834'][i % 4],
    ),
  )
  part(-42.769, mid, 222.009, 0.048, z1 - z0, 0.09, silver)
}
function bladesAndSupports(F) {
  const { part, box, bar, face } = F
  // Flattened airfoil sections catch the sky along a narrow leading
  // edge. Give the underside a slightly darker anodized finish.
  const section = [
    [-0.178, 0],
    [-0.155, 0.022],
    [-0.062, 0.035],
    [0.072, 0.027],
    [0.191, 0.006],
    [0.191, -0.006],
    [0.072, -0.025],
    [-0.062, -0.029],
    [-0.155, -0.017],
  ]
  const colors = [
    '#c9d1c6',
    '#b7c3b4',
    '#afbcac',
    '#aeb9ab',
    '#919e91',
    '#909c90',
    '#8f9c8f',
    '#a1ac9f',
    '#acb8a9',
  ]
  const l = center - 7.639,
    r = center + 7.639
  for (const y of blades) {
    const pt = (i, z) => [shadeX + section[i][0], z, y + section[i][1]]
    section.forEach((_, i) => {
      const j = (i + 1) % section.length
      face([pt(i, l), pt(i, r), pt(j, r), pt(j, l)], colors[i])
    })
    for (const z of [l, r])
      face(
        section.map((_, i) => pt(i, z)),
        trim,
      )
  }
  span(l, r, 12, (z, j) => {
    const post = j % 4 === 0
    part(shadeX + 0.221, z, 218.586, 0.093, post ? 0.076 : 0.042, 5.086, post ? ink : trim)
    for (const y of blades) part(shadeX + 0.19, z, y - 0.033, 0.113, 0.083, 0.039, ink)
  })
  for (const z of posts) {
    const low = 213.11
    part(columnX, z, (221.636 + low) / 2, 0.218, 0.218, 221.636 - low, ink, undefined, 0, 'cyl')
    part(columnX, z, 213.165, 0.246, 0.246, 0.091, '#616762', undefined, 0, 'cyl')
    for (const y of [216.163, 218.692, 221.009]) {
      part((shadeX + 0.212 + columnX) / 2, z, y, columnX - shadeX - 0.172, 0.089, 0.108, ink)
      bar([columnX, z, y - 0.273], [shadeX + 0.249, z, y - 0.043], 0.045, ink)
    }
    part((columnX + x) / 2, z, 221.563, x - columnX, 0.114, 0.151, ink)
  }
  box(shadeX + 0.219, x, center - 7.877, center - 7.804, 216.05, 216.154, ink)
  box(shadeX + 0.219, x, center + 7.805, center + 7.877, 216.05, 216.154, ink)
  // The two narrow return screens are open expanded-metal panels.
  for (const s of [-1, 1]) {
    const z = center + s * 8.044
    span(-42.746, -41.466, 21, (u) => part(u, z, 218.979, 0.022, 0.025, 5.899, '#929d9c'))
    span(216.092, 221.929, 62, (y) => part(-42.103, z, y, 1.314, 0.025, 0.016, '#acb6b2'))
    for (const u of [-42.752, -41.466]) part(u, z, 219.037, 0.052, 0.064, 5.924, trim)
    for (const y of [216.077, 218.11, 220.061, 221.987]) {
      part(-42.086, z, y, 1.374, 0.097, 0.083, ink)
      bar([-41.492, z, y], [columnX, center + s * 7.633, y], 0.069, ink)
    }
  }
}
function sideScreen(F, s) {
  // The sides above the low curtain wall are clad, with the tall
  // vertical seams broken by regularly staggered panel joints.
  const { face, bar } = F,
    low = 216.123
  const start = -41.477,
    end = -23.709
  const z = (u) => center + s * (7.909 - (1.992 * (u - start)) / (end - start))
  const pt = (u, y, off = 0) => [u, z(u) + s * off, y]
  const top = (u) => loungeHeight(u) - 0.146
  const n = 39
  for (let j = 0; j < n; j++) {
    const a = start + (j * (end - start)) / n,
      b = start + ((j + 1) * (end - start)) / n
    face(
      [pt(a, low), pt(b, low), pt(b, top(b)), pt(a, top(a))],
      ['#a59e8b', '#b8af9a', '#b4ab97', '#afa791', '#b9b4a0'][j % 5],
    )
    bar(pt(a, low, 0.008), pt(a, top(a), 0.008), 0.043, '#585953')
    bar(pt(a + 0.028, low, 0.012), pt(a + 0.028, top(a), 0.012), 0.015, '#ccc3ac')
    for (let y = low + 0.389 + (j % 3) * 0.643; y < Math.min(top(a), top(b)) - 0.1; y += 2.047)
      bar(pt(a, y, 0.009), pt(b, y, 0.009), 0.022, '#66655b')
    const inner = (u) =>
      u < x ? center + s * 7.523 : s * (5.64 + ((edge + s * center - 5.64) * (-23.65 - u)) / (-23.65 - x))
    face([pt(a, low), pt(b, low), [b, inner(b), low], [a, inner(a), low]], '#716858')
    bar(pt(a, low, 0.014), pt(b, low, 0.014), 0.067, ink)
    bar(pt(a, top(a)), pt(b, top(b)), 0.087, ink)
  }
}
export function diningPavilion(art) {
  const F = frame(art)
  const { wall, box, part, bar } = F
  const lounge = wall('x-', x)
  const top = loungeHeight(x) - 0.192
  lounge.panel(center, width, 212.54, top, 0.022, '#5b6869', art.glass)
  lounge.pane(center, width - 0.064, 213.19, top - 0.08, {
    columns: 12,
    rails: [215.387, 216.051, 216.362],
    tint: '#516e71',
    trim,
    frame: 0.05,
    sill: false,
    offset: 0.028,
  })
  for (const { z, rails } of diningLights)
    for (const rail of rails)
      lounge.panel(z, pitch, 213.199 + rail, 213.241 + rail, 0.064, trim, art.simple, 0.072)
  lounge.panel(center, width, 212.544, 213.19, 0.127, '#b7aea0')
  // A single low push rail crosses each fixed narrow pane. Each
  // double door has a pair of tall pulls flanking the centre jamb.
  for (const z of front.doors) {
    lounge.door(z, front.clear, 213.192, front.doorHead, 0.152, silver)
    lounge.panel(z, front.clear, 213.193, 213.498, 0.044, silver, art.simple, 0.227)
    for (const side of [-1, 1]) {
      const t = z + side * 0.101
      for (const y of [213.58, 215.194]) bar([x - 0.256, t, y], [x - 0.358, t, y], 0.026, trim, 'cyl')
      bar([x - 0.358, t, 213.562], [x - 0.358, t, 215.218], 0.031, silver, 'cyl')
    }
  }
  for (const { z } of diningLights)
    if (!front.doors.some((t) => Math.abs(t - z) < pitch))
      lounge.panel(z, pitch - 0.044, 214.178, 214.237, 0.049, trim, art.simple, 0.087)
  for (const axis of loungeSides) {
    const f = frame(art, axis),
      s = axis.sign,
      side = f.wall(s > 0 ? 'z+' : 'z-', 0)
    side.panel(0, axis.w, 212.3, 213.238, 0.138, '#aaa18e')
    side.pane(0, axis.w, 213.227, 216.144, {
      columns: 12,
      rails: [215.39, 216.011],
      trim: zinc,
      frame: 0.052,
      sill: false,
    })
    for (const t of [-axis.w / 2 + 0.178, -2.118, 2.849, axis.w / 2 - 0.104])
      side.panel(t, 0.127, 213.218, 216.127, 0.159, ink)
  }
  art.flush(null, 'cafe')
  for (const s of [-1, 1]) sideScreen(F, s)
  // Continuous shallow ledge over the doors, with small metal ties.
  box(-39.918, x + 0.022, center - edge - 0.187, center + edge + 0.187, 215.354, 215.39, zinc)
  for (const z of posts) part(-39.51, z, 215.344, 0.817, 0.047, 0.041, trim)
  for (const axis of loungeSides) {
    const f = frame(art, axis),
      s = axis.sign
    f.part(-0.379, s * 0.291, 215.371, axis.w + 0.913, 0.617, 0.038, zinc)
  }
  bladesAndSupports(F)
  grating(F)
}
