import { academicAxis, bridge, supports } from './layout.js'
import {
  entryTreads,
  stairRails,
  stairLimits,
  entryFloor,
  entryBase,
  stairX,
  entryStart,
  entryEnd,
  hillRail,
  entryEdge,
} from './pine-entry.js'
import { datum } from './elevation.js'
import { frame, span } from './construction.js'

export function connector(art, stone) {
  const { box, part, wall, face, bar } = frame(art, academicAxis)
  const { masonry, simple, darkGlass, leaves } = art
  const tan = '#d4bb93',
    trim = '#3b3942',
    concrete = '#c9c3b5',
    steel = '#373736'
  const floor = entryFloor + datum,
    low = entryBase + datum
  for (const b of supports) {
    art.shape('box', b.x, b.y + b.h / 2 - 0.226, b.z, b.w, b.h + 0.452, b.d, tan, b.a, masonry)
    if (b.kind === 'pier')
      art.shape('box', b.x, b.y + b.h + 0.025, b.z, b.w + 0.104, 0.095, b.d + 0.118, '#ada592', b.a)
  }

  // Returns on the bridge side form three horizontal bands at about
  // 199.3, 201.1 and 202.7 m. Glazing is inset from the roof coping.
  const base = bridge.y + datum
  box(-3.864, -0.683, -33.13, -7.164, base, base + 0.214, '#e2e0d7')
  box(-3.672, -0.868, -33.111, -7.133, base + 0.179, 204.284, '#20202b')
  for (const x of [-3.11, -2.272, -1.434])
    box(x - 0.012, x + 0.012, -33.073, -7.199, base - 0.008, base + 0.015, '#97968e')
  for (const [dir, x] of [
    ['x-', -3.665],
    ['x+', -0.887],
  ]) {
    const side = wall(dir, x)
    const bands = [base + 0.207, 201.133, 202.738, 204.277]
    for (let i = 0; i < 3; i++) {
      const start = bands[i],
        end = bands[i + 1]
      side.panel(-20.148, 25.94, start, end, 0.094, i === 1 ? '#40425c' : '#272337', darkGlass)
      side.panel(-20.148, 25.94, start - 0.028, start + 0.028, 0.13, trim)
    }
    side.panel(-20.148, 25.94, 204.16, 204.281, 0.204, '#7a7972')
    for (const [a, b, n] of [
      [-33.073, -31.89, 1],
      [-30.459, -16.06, 11],
      [-14.87, -7.217, 6],
    ])
      span(a, b, n, (t) => side.panel(t, 0.047, base + 0.207, 204.179, 0.121, trim))
  }
  // Small closed landing at the former hospital end. A low rail crosses
  // it above the brickwork. There is no passage into either building.
  box(-4.021, -0.515, -33.176, -30.559, 193.821, 196.353, '#b59e7d', masonry)
  box(-4.124, -0.44, -33.186, -30.489, 196.327, 196.441, concrete)
  const old = wall('z+', -32.898)
  old.panel(stairX, 1.572, 196.389, 198.991, 0.177, '#c6b89c')
  old.panel(stairX, 1.311, 196.416, 198.852, 0.198, '#554e45')
  old.panel(stairX, 1.109, 196.448, 198.73, 0.222, '#403f40')
  old.panel(stairX, 0.827, 197.804, 198.615, 0.248, '#383840', darkGlass)
  for (const y of [196.55, 197.403]) bar([-3.602, -30.615, y], [-0.971, -30.615, y], 0.048, steel)
  span(-3.57, -1.008, 17, (u) => bar([u, -30.617, 196.455], [u, -30.617, 197.402], 0.024, steel))

  // The downhill entrance is reached either from the sidewalk or up
  // the short flight. Square treads meet a single level landing.
  for (const [start, end, y] of entryTreads) {
    box(...stairLimits, start, end, y + datum - 0.398, y + datum, concrete)
    box(...stairLimits, start - 0.016, start + 0.022, y + datum - 0.051, y + datum - 0.002, '#a69e92')
  }
  for (const u of stairRails) {
    const a = entryStart - 0.225,
      b = entryEnd + 0.406
    const p = [u, a, low + 0.903],
      q = [u, entryStart, low + 0.903],
      r = [u, entryEnd, floor + 0.886],
      s = [u, b, floor + 0.886]
    for (const [l, h] of [
      [p, q],
      [q, r],
      [r, s],
      [p, [u, a, low - 0.19]],
      [s, [u, b, floor - 0.06]],
    ])
      bar(l, h, 0.048, steel, 'cyl')
    bar([u, entryStart + 0.069, low], [u, entryStart + 0.069, low + 0.935], 0.047, steel, 'cyl')
  }
  for (const v of [-12.502, -10.025, -8.109])
    box(...stairLimits, v - 0.009, v + 0.009, floor - 0.04, floor + 0.002, '#938f85')

  const door = wall('z-', -7.25)
  door.panel(stairX, 3.304, floor - 0.091, 199.27, 0.256, '#665948')
  door.pane(stairX, 3.144, floor, 199.215, {
    columns: 4,
    rails: [197.793],
    tint: '#2b3332',
    trim: '#766f66',
    offset: 0.266,
    sill: false,
  })
  door.door(stairX, 1.934, floor, 2.346, 0.359, '#6d6861')
  door.panel(stairX, 3.438, 199.069, 199.332, 0.553, tan, masonry)
  // Keep all lights on the public side of the soffit generic.
  for (const v of [-13.568, -9.062]) {
    part(stairX, v, base - 0.043, 0.226, 0.924, 0.094, '#8b8477')
    part(stairX, v, base - 0.095, 0.18, 0.845, 0.027, '#fff1c6', art.light)
  }
  // Short metal rail along the curved return from the uphill walk.
  for (let j = 0; j < hillRail.length; j++) {
    const [u, v, h] = hillRail[j]
    bar([u, v, h - 0.23], [u, v, h + 0.986], 0.049, steel, 'cyl')
    if (j === 0) continue
    const [a, b, level] = hillRail[j - 1]
    for (const d of [0.534, 0.981]) bar([a, b, level + d], [u, v, h + d], 0.044, steel, 'cyl')
  }
  // Low warm stone edge, partly buried at the lawn.
  for (let i = 1; i < entryEdge.length; i++) {
    const [x, z, y] = entryEdge[i - 1],
      [u, v, h] = entryEdge[i]
    for (const d of [-0.14, 0.14])
      face(
        [
          [x, z + d, y],
          [u, v + d, h],
          [u, v + d, 193.69],
          [x, z + d, 193.69],
        ],
        '#b29881',
        stone,
      )
    face(
      [
        [x, z - 0.14, y],
        [u, v - 0.14, h],
        [u, v + 0.14, h],
        [x, z + 0.14, y],
      ],
      '#bfae93',
    )
    bar([x, z, y - 0.036], [u, v, h - 0.036], 0.12, '#d0bb9b')
  }
  // Close the short return where the cap meets the turf.
  for (const [x, z, y] of [entryEdge[0], entryEdge.at(-1)])
    face(
      [
        [x, z - 0.14, y],
        [x, z + 0.14, y],
        [x, z + 0.14, 193.69],
        [x, z - 0.14, 193.69],
      ],
      '#b29881',
      stone,
    )
  // Exposed aggregate table beside the landing. The area and overall
  // size are indicative, since furniture and planting can move.
  part(-5.686, -10.445, 195.836, 0.509, 0.548, 0.805, '#ac9e87', simple, 0, 'cyl')
  part(-5.686, -10.445, 196.236, 1.37, 0.81, 0.123, '#ccbca7')
  for (const s of [-1, 1]) {
    const v = -10.444 + s * 0.736
    part(-5.686, v, 195.895, 1.677, 0.342, 0.102, '#bcae98')
    for (const u of [-6.262, -5.106]) part(u, v, 195.605, 0.176, 0.249, 0.521, '#ad9d89')
  }
  for (const [u, v, y, w, d, h] of [
    [-10.621, -11.063, 196.284, 2.164, 1.681, 1.972],
    [-16.632, -8.086, 195.872, 1.888, 1.024, 1.133],
    [3.225, -14.727, 195.692, 1.175, 1.358, 0.93],
  ]) {
    part(u, v, y, w, d, h, '#52723b', leaves, 0.35, 'crown')
    part(
      u + w * 0.25,
      v - d * 0.24,
      y - 0.18,
      w * 0.68,
      d * 0.662,
      h * 0.84,
      '#688049',
      leaves,
      0.18,
      'ball',
    )
  }
  span(5.354, 21.383, 13, (u, j) => {
    const q = Math.cos(u * 11.3)
    part(
      u,
      -13.61 + q * 0.159,
      195.926,
      1.926,
      1.84,
      1.43 + 0.23 * q,
      j % 3 ? '#435e35' : '#3b542f',
      leaves,
      q,
      'crown',
    )
  })
}
