import { studioSlots, studioClerestories } from './cic-glazing.js'
import { cicTerrace } from './cic-terrace.js'
import { rearBay, workshopWindows } from './cic-back.js'
import { diagonalAxis, diagonalSteps } from './cic-diagonal.js'
import { cicDoorLine, highWalk, officeHead, officeLights, officeSill, officeSlots } from './cic-lobby.js'
import { lobbyFace, porch } from './cic-porch.js'
import { treadFinish } from './pavement-finish.js'
import { lowerCic } from './roofs.js'
import { cicSign, signEdge, signStart, signReturn, signRim, signHead } from './landings.js'
import { academicAxis, cicAxis, blocks, local, driveEnclosure } from './layout.js'
import { frame, hydrant, colors as C, range, span } from './construction.js'

export function academic(art) {
  const { wall, box, part } = frame(art, academicAxis)
  const { glass, masonry, flush } = art
  const tan = '#dac099',
    trim = '#51473e',
    dark = '#24212a'
  // The upper wall steps out in two bands. In the plaza photograph, a
  // splayed brick sill leads back to the horizontal window. The narrow
  // lower strips run continuously down the two sides of each panel.
  function bays(direction, at, intervals, east = false) {
    const side = wall(direction, at)
    const underside = 211.612,
      sill = 213.228,
      head = 215.039
    const [first] = intervals[0],
      last = intervals.at(-1)[1]
    const stripWidth = 0.614
    for (let i = 0; i < intervals.length; i++) {
      const [a, b] = intervals[i],
        mid = (a + b) / 2,
        w = b - a
      const below = direction === 'z+' && !east && i === 2 ? 203.75 : 194.963
      side.panel(mid, w, below, underside, 0.053, '#483e31')
      side.panel(mid, w - 2 * stripWidth, below, underside, 0.104, tan, masonry)
      for (const dir of [-1, 1]) {
        const center = mid + (dir * (w - stripWidth)) / 2
        side.panel(center, stripWidth, below, underside, 0.061, dark)
        side.panel(center, stripWidth - 0.048, below + 0.033, underside - 0.023, 0.071, '#1b1825', glass)
        for (let j = 0; j < 8; j++) {
          const y = 196.777 + j * 1.94
          if (y < below) continue
          side.panel(center, stripWidth - 0.003, y, y + (j % 2 ? 0.043 : 0.028), 0.079, trim)
        }
        if (direction === 'x+' && below < 198) {
          // Dark grilles on the short face, visible in the 2020 image.
          side.panel(center, 0.541, 198.24, 199.221, 0.088, '#45443e')
          span(198.26, 199.19, 9, (y) => side.panel(center, 0.525, y, y + 0.034, 0.121, '#8d8274'))
        }
      }
      const edge = i === 0 ? a - 0.28 : 0.5 * (a + intervals[i - 1][1]) + 0.052
      const right = i === intervals.length - 1 ? b + 0.28 : 0.5 * (b + intervals[i + 1][0]) - 0.052
      const upper = (edge + right) / 2,
        width = right - edge
      side.panel(upper, width, underside, 212.862, 0.493, tan, masonry)
      side.panel(upper, width, underside - 0.014, underside + 0.087, 0.551, '#dfc7a4')
      side.panel(upper, width, head, 216.719, 0.481, tan, masonry)
      side.panel(upper, width, head - 0.032, head + 0.081, 0.525, '#beaa8b')
      side.pane(mid, w - 0.151, sill - 0.107, head + 0.024, {
        columns: direction === 'x-' ? 4 : 5,
        tint: '#241f24',
        trim: '#4d453b',
        offset: 0.058,
        frame: 0.042,
        reveal: 0.04,
        sill: false,
      })
      const corner = (t, d, y) => [...side.uv(t, d), y]
      const { face } = frame(art, academicAxis)
      face(
        [
          corner(a, 0.46, 212.838),
          corner(b, 0.46, 212.838),
          corner(b, 0.063, sill),
          corner(a, 0.063, sill),
        ],
        '#c6ad88',
        masonry,
      )
      for (const [j, k] of [
        [edge, a + 0.072],
        [b - 0.072, right],
      ])
        side.panel((j + k) * 0.5, k - j, 212.823, head, 0.464, tan, masonry)
      if (i === 0) continue
      const prev = intervals[i - 1][1]
      const spread = a - prev
      if (spread > 1.79) {
        side.panel((a + prev) * 0.5, spread, 192.8, 216.72, 0.419, tan, masonry)
      } else {
        side.panel((a + prev) * 0.5, spread, 193.51, underside, 0.117, tan, masonry)
        side.panel((a + prev) * 0.5, 0.1, underside, 216.74, 0.337, '#ac9676', masonry)
      }
    }
    for (const [t, d] of [
      [first, -1],
      [last, 1],
    ])
      side.panel(t + d * 0.332, 0.665, 192.7, 216.696, 0.441, tan, masonry)
  }
  // The end-to-end section differs on the short elevations. Their
  // projecting central pier is a little over three metres wide.
  for (const block of [blocks.academicWest, blocks.academicEast]) {
    const [u, v] = local(academicAxis, block.x, block.z)
    const a = u - block.w * 0.5,
      b = u + block.w * 0.5,
      c = v - block.d * 0.5,
      d = v + block.d * 0.5
    box(a, b, c, d, 192.53, 216.66, tan, masonry)
    for (const x of [a, b])
      for (const z of [c, d]) {
        part(x, z, 204.868, 1.161, 1.152, 23.668, tan, masonry)
      }
    const east = block === blocks.academicEast
    const pattern = east
      ? [
          [2.456, 8.429],
          [9.237, 16.365],
          [17.142, 23.523],
        ]
      : [
          [-21.317, -14.711],
          [-14.039, -7.106],
          [-6.332, 0.194],
        ]
    bays('z-', c, pattern, east)
    bays('z+', d, pattern, east)
    if (east) {
      // Light metal letters, just below the lower ventilation grille,
      // on the Whittington side of the southeastern corner.
      const address = wall('x+', b)
      address.letters(3.266, 4.732, 198.126, 0.464, 'ACADEMIC BUILDING', '#806e56', 0.113)
      address.letters(3.291, 4.732, 198.153, 0.464, 'ACADEMIC BUILDING', '#d2cfc7', 0.138)
      bays(
        'x+',
        b,
        [
          [-10.977, -3.934],
          [-0.711, 6.358],
        ],
        true,
      )
    } else
      bays('x-', a, [
        [-5.971, 1.022],
        [4.236, 11.221],
      ])
  }
  // Rooftop plant enclosure and two offsets at the drop-off. The
  // connector and its piers are drawn with the street edges.
  box(-4.38, 1.48, -4.1, 2.03, 216.58, 219.917, '#aa9d8c', masonry)
  box(3.01, 8.98, -4.1, 2.03, 216.58, 220.13, '#a39983', masonry)
  for (const u of [-1.45, 5.99]) {
    const grille = wall('z+', 2.04)
    grille.panel(u, 4.98, 217.42, 219.51, 0.057, '#73746c')
    for (let j = 0; j < 15; j++)
      grille.panel(u, 5.07, 217.45 + j * 0.14, 217.49 + j * 0.14, 0.128, '#a2a29a')
  }
  box(-7.11, 1.59, 12.41, 23.79, 199.03, 203.68, tan, masonry)
  for (const [dir, x] of [
    ['x-', -7.11],
    ['x+', 1.59],
  ]) {
    const upper = wall(dir, x)
    upper.pane(18.27, 8.35, 200.86, 202.93, { columns: 6, trim, tint: '#3c3d3b' })
    upper.panel(18.27, 9, 202.94, 203.31, 0.28, tan, masonry)
  }
  const front = wall('z+', 23.79)
  front.pane(-2.76, 6.84, 200.86, 202.93, { columns: 5, tint: '#2b3639', trim })
  front.panel(-2.71, 8.74, 198.96, 199.36, 0.17, '#b4a693')
  const portico = wall('z+', 12.55)
  portico.pane(-2.78, 7.56, 195.46, 198.94, {
    columns: 6,
    rails: [197.83],
    offset: 0.4,
    trim: '#96887b',
    tint: '#27383d',
  })
  portico.door(-2.76, 2.24, 195.52, 2.91, 0.562, trim)
  for (const z of [14.79, 18.4, 21.95]) part(-2.73, z, 199.018, 1.1, 0.29, 0.036, '#ffebbc', art.light)
  flush(null, 'academic-building')
}

export function creativity(art) {
  const { wall, part, box, shed, grade } = frame(art, cicAxis)
  const { masonry, simple, flush } = art
  const clay = '#b88d71',
    lightClay = '#d3ad86',
    metal = '#70737d',
    slate = '#494950'
  const green = '#63897d',
    greenLight = '#83a596',
    greenDark = '#3f6059'
  const trim = '#acaca1',
    wood = '#7f6750'
  // Warm masonry projects above the Whittington pavement. Set the upper
  // room back from the street but cantilever it above the plaza.
  box(-5.35, 17.17, cicDoorLine, 17.69, 191.25, 198.35, clay, masonry)
  box(-5.438, -5.088, -11.873, cicDoorLine, 194.2, 198.212, clay, masonry)
  const backRoof = (u) => 206.1 + 0.0973 * u
  shed(-15.91, -5.32, cicDoorLine, 17.58, 193.89, backRoof, green, simple)
  shed(-5.35, 17.17, -15.15, 17.92, 198.36, (u) => 207.55 - 0.08431 * u, slate, art.wave)
  box(-5.36, 17.18, -15.16, 17.91, 198.21, 198.4, '#72655a')
  const plaza = wall('z-', -15.15),
    main = wall('z-', cicDoorLine)
  // In the school's avenue view the sill is level, while the head and
  // ribbed green spandrel both fall toward the street, following the roof.
  // The eight panes are separate so the glazing can pick up local light.
  const left = -1.84,
    right = 13.48,
    sill = highWalk
  const head = (t) => 204.87 - 0.051 * t,
    cap = (t) => 206.115 - 0.091 * t
  const { face, bar } = frame(art, cicAxis)
  const strip = (a, b, lo, hi, d, col) => {
    face(
      [
        [a, -15.15 - d, lo(a)],
        [a, -15.15 - d, hi(a)],
        [b, -15.15 - d, hi(b)],
        [b, -15.15 - d, lo(b)],
      ],
      col,
    )
  }
  strip(
    left - 0.126,
    right + 0.126,
    () => sill - 0.102,
    (t) => cap(t) + 0.099,
    0.047,
    '#24292f',
  )
  strip(left, right, head, cap, 0.113, green)
  range(left, right, 34, (t) => plaza.panel(t, 0.031, head(t), cap(t), 0.043, greenDark, simple, 0.113))
  const count = 8,
    pitch = (right - left) / count
  range(left, right, count, (t, i) => {
    const peak = head(t - pitch / 2)
    plaza.panel(t, pitch - 0.035, sill, peak, 0.034, '#507480', art.glass, 0.062)
    const topRail = head(t) - 1.016
    plaza.panel(t, pitch, topRail - 0.031, topRail + 0.031, 0.091, trim, simple, 0.106)
    plaza.panel(t, pitch, 200.84, 200.91, 0.083, trim, simple, 0.106)
    if (i % 3 === 0) plaza.panel(t, pitch, 201.77, 201.845, 0.086, trim, simple, 0.106)
  })
  span(left, right, count, (t, i) => {
    const w = i === 0 || i === count ? 0.099 : 0.149
    plaza.panel(t, w, sill, head(t) + 0.02, 0.267, '#9d9983', simple, 0.105)
    plaza.panel(t, w + 0.033, sill - 0.016, sill + 0.08, 0.295, trim, simple, 0.106)
  })
  for (const level of [() => sill, head]) {
    bar([left, -15.331, level(left)], [right, -15.331, level(right)], 0.091, trim)
  }
  for (const [direction, k] of [
    ['x+', 17.17],
    ['x-', -5.35],
  ]) {
    const elevation = wall(direction, k)
    const top = 207.47 - 0.08431 * k
    span(-15.13, 17.9, 8, (v) => elevation.panel(v, 0.08, 198.4, top, 0.07, '#3d4147'))
  }
  // Narrow vertical light visible beside the rear end of the overhang.
  part(-5.41, -12.08, 201.051, 0.085, 0.046, 5.679, '#ffdf94', art.light)
  // The photograph shows a desk beneath the corner glass, rather
  // than the entrance previously assumed here from the outside grade.
  main.pane(15.172, 3.816, 195.334, 198.196, {
    columns: 3,
    trim,
    rails: [196.088, 197.711],
    tint: '#4c696a',
  })
  main.panel(17.126, 0.129, 195.244, 198.194, 0.149, trim)
  // The concrete landing beside the last stepped bay wraps to the name wall.
  const A = [12.02, signRim(12.02), 193.87],
    Q = [signHead, signRim(signHead), 193.87]
  const B = [signStart, signReturn, 192.571]
  const C0 = [signStart, signEdge(signStart), 193.87],
    D = [17.22, signEdge(17.22), 193.87]
  const E = [17.22, cicDoorLine + 0.01, 193.87],
    F = [12.02, cicDoorLine + 0.01, 193.87]
  face([A, Q, C0, F], '#cec3b3')
  face([Q, B, C0], '#ae9070', masonry)
  face([C0, D, E, F], '#cec3b3')
  face([F, A, [A[0], A[1], 193.54], [F[0], F[1], 193.54]], '#aa9883')
  const down = ([u, v]) => [u, v, 192.16]
  const lift = ([u, v, h]) => [u, v, h + 0.117]
  face([A, Q, down(Q), down(A)], '#8f795f')
  for (const [p, q] of [
    [Q, B],
    [B, C0],
  ]) {
    face([lift(p), lift(q), down(q), down(p)], '#bd9f79', masonry)
    bar(lift(p), lift(q), 0.146, '#e0d0b7')
  }
  // The top of the triangular return behind the name wall is picked up
  // through the opening beside the corner of the gallery.
  face(
    [
      [17.1, -9.66, 195.03],
      [17.1, signEdge(17.1), 195.03],
      [20.39, -9.73, 195.03],
    ],
    '#b39477',
  )
  box(17.08, 17.28, signEdge(17.1), -9.77, 192.16, 195.04, clay, masonry)
  for (const [a, b] of officeLights) {
    main.pane((a + b) / 2, b - a, officeSill, officeHead, { trim: wood, tint: '#364949', sill: false })
    main.panel((a + b) / 2, b - a + 0.116, officeSill - 0.071, officeSill - 0.009, 0.128, '#8f6548')
  }
  for (const [a, b] of officeSlots)
    main.pane((a + b) / 2, b - a, 195.361, officeHead, {
      trim: wood,
      tint: '#677975',
      sill: false,
      frame: 0.036,
      rails: [195.865],
    })
  main.panel(4.051, 18.297, 197.479, 197.784, 0.042, '#9e7557', masonry)
  for (const t of [-4.38, -1.54, 1.32, 4.18, 7.04, 9.9, 12.76, 15.62]) {
    part(t, -11.981, 198.178, 0.047, 6.163, 0.064, '#655b50')
    for (const z of [-14.31, -10.081]) part(t + 0.19, z, 198.186, 0.137, 0.168, 0.038, '#ffe6a7', art.light)
  }
  part(5.98, -15.164, 198.204, 22.44, 0.048, 0.042, '#f0ce92', art.light)
  part(-5.336, -13.606, 198.205, 0.052, 3.147, 0.042, '#f0ce92', art.light)
  const side = wall('x+', 17.17)
  side.pane(-7.658, 2.142, 195.334, 198.196, {
    columns: 2,
    trim,
    tint: '#4f7178',
    rails: [196.088, 197.711],
  })
  // The Whittington side has a recessed upper gallery with an open
  // railing. Returns behind the face at ~199.55 m and the offset green
  // piers agree with the five openings in the overhead photograph.
  box(17.1, 20.47, -6.548, 17.34, 191.32, 198.68, clay, masonry)
  box(17.1, 20.47, -9.79, -6.548, 191.32, 195.252, clay, masonry)
  box(17.1, 20.47, -9.79, -6.548, 198.21, 198.68, clay, masonry)
  // The red hydrant and yellow pad appear in both street and aerial views.
  hydrant(art, frame(art, cicAxis), 23.582, 16.715)
  shed(17.1, 20.47, -9.79, 20.14, 202.14, (u) => 204.85 - 0.0887 * u, green, simple)
  const street = wall('x+', 20.47)
  const opening = [
    [-7.43, -3.64],
    [-1.14, 3.22],
    [3.97, 8.67],
    [10.77, 16.87],
    [17.53, 19.85],
  ]
  street.panel(3.775, 27.13, 192.36, 194.76, 0.034, '#af795c', art.buffBrick)
  street.panel(3.775, 27.13, 198.61, 198.88, 0.07, lightClay, masonry)
  const greenPiers = [
    [-9.79, opening[0][0]],
    ...opening.map(([, b], i) => [b, opening[i + 1]?.[0] ?? 20.14]),
  ]
  for (const [i, [a, b]] of greenPiers.entries()) {
    const bottom =
      i === 0 ? 194.74 : i === greenPiers.length - 1 || i === greenPiers.length - 2 ? 192.42 : 198.74
    box(20.06, 20.56, a - 0.018, b, bottom, 202.63, green)
    if (i === 0 || i === greenPiers.length - 1)
      box(
        17.13,
        20.53,
        i === 0 ? a - 0.027 : b - 0.27,
        i === 0 ? a + 0.27 : b + 0.016,
        198.67,
        202.38,
        green,
      )
    range(a, b, Math.max(1, Math.round((b - a) / 0.4572)), (t) => {
      street.panel(t, 0.042, bottom, 202.54, 0.165, greenDark)
    })
    for (const t of [a, b]) street.panel(t, 0.076, bottom, 202.56, 0.17, greenLight)
  }
  for (let i = 0; i < 66; i++) {
    street.panel(-9.69 + i * 0.4572, 0.036, 202.17, 202.97, 0.11, greenDark)
  }
  const interior = wall('x+', 17.22)
  interior.panel(5.01, 29.5, highWalk, 202.13, 0.035, '#685947')
  box(17.12, 20.449, -9.79, 20.14, 198.632, highWalk, '#856e59', masonry)
  for (const [a, b] of opening) {
    const w = b - a,
      t = (b + a) / 2
    street.panel(t, w, 198.65, 199.47, 0.139, '#986c51', masonry)
    street.panel(t, w + 0.11, 199.47, highWalk, 0.188, '#af8563')
    // Thin dark handrail and individual pickets reveal the depth behind.
    for (const y of [199.647, 200.56]) street.panel(t, w, y, y + 0.052, 0.115, '#555351')
    span(a, b, Math.ceil(w / 1.31), (v) => street.panel(v, 0.055, highWalk, 200.611, 0.135, '#656364'))
    range(a, b, Math.ceil(w / 0.124), (v) => street.panel(v, 0.022, 199.66, 200.56, 0.095, '#494847'))
    box(17.22, 20.33, a, b, 202.1, 202.161, '#776956')
    part(19.27, t, 202.05, 0.06, w * 0.69, 0.046, '#ffda89', art.light)
    for (const v of [a, b]) part(19.07, v, 200.83, 2.24, 0.096, 2.55, '#514b40')
  }
  // Two bands of narrow lights with a projecting metal eyebrow. The
  // outbound strips sit about a metre beyond the face in the point cloud.
  for (const [a, b] of [
    [-6.17, -4.43],
    [-4.12, -2.37],
    [-0.84, 0.97],
    [1.23, 3.03],
    [3.48, 5.26],
    [5.61, 7.34],
    [9.46, 11.23],
    [11.55, 13.27],
    [13.56, 15.26],
  ]) {
    street.shade((a + b) / 2, b - a + 0.096, 198.092, 1.018, '#a9aea4')
    street.pane((a + b) / 2, b - a, 197.04, 197.77, {
      trim: '#927459',
      tint: '#716454',
      sill: false,
      frame: 0.046,
    })
  }
  for (const v of [-2.01, -1.44, 8.13, 8.7]) {
    street.pane(v, 0.32, 194.89, 197.84, { sill: false, trim: wood, tint: '#85918c' })
    street.shade(v, 0.411, 198.092, 0.88, '#a9aea4')
  }
  for (const v of [-2.32, 7.82]) {
    street.panel(v, 0.122, 193.04, 198.46, 0.225, '#514637')
    street.panel(v, 0.265, 198.29, 198.48, 0.318, '#564c3c')
  }
  // Uphill elevation has a long metal screen, window strip and brick infill.
  const uphill = wall('x-', -15.91)
  uphill.panel(4.398, 26.342, 195.18, 203.7, 0.044, lightClay, masonry)
  uphill.panel(-0.98, 2.61, 195.06, 204.41, 0.081, green)
  uphill.pane(-0.98, 1.49, 195.43, 203.27, { columns: 2, rows: 3, offset: 0.1, trim })
  for (const { z, w, sill, head, rail } of studioSlots) {
    uphill.panel(z, 1.283, lowerCic(-15.91, z) - 0.063, 204.41, 0.081, green)
    uphill.pane(z, w, sill, head, { offset: 0.106, trim: C.graphite, rails: [rail], tint: '#405a60' })
  }
  const studio = wall('z+', 17.58)
  for (const { x, w, sill, head } of studioClerestories)
    studio.pane(x, w, sill, head, { offset: 0.063, trim: C.graphite, tint: '#3d555b' })
  uphill.pane(-5.69, 5.69, 200.77, 202.84, { columns: 5, trim: C.graphite, tint: '#405a60' })
  uphill.panel(4.1, 6.98, 196.61, 202.21, 0.16, '#aaa99e')
  range(0.74, 7.47, 16, (v) => uphill.panel(v, 0.046, 196.7, 202.19, 0.225, '#c1c4b9'))
  // The laser records a low continuous plane and only a few traces of
  // the wall below. Use a plain enclosure and leave its function unspecified.
  shed(-19.36, -15.87, 6.83, 17.58, 195.92, (u, v) => lowerCic(u, v) - 0.083, '#b99575', masonry)
  box(-19.391, -19.34, 6.81, 17.6, 196.09, 197.17, '#928676')
  for (let i = 0; i <= 18; i++) {
    const v = 6.855 + i * 0.594
    bar([-19.396, v, 197.166], [-19.396, v, lowerCic(-19.36, v) - 0.139], 0.039, greenDark)
  }
  const rearCover = wall('x-', -19.36)
  for (let i = 0; i < 18; i++) {
    const t = 7.152 + i * 0.594
    rearCover.panel(t, 0.572, 197.145, lowerCic(-19.36, t - 0.286) - 0.141, 0.025, green)
  }
  // An indoor view over the annex still needs its roof and shading.
  flush(null, 'cic')
  for (const { shadeStart: a, shadeEnd: b, shadeHeight: y } of studioClerestories)
    studio.shade((a + b) / 2, b - a, y, 0.902, '#9ea399')
  flush()
  // Free-standing green box on the round gravel island beyond the lot.
  const boxBase = grade(-20.37, 20.943)
  box(-21.31, -19.39, 20.235, 21.73, boxBase - 0.12, boxBase + 0.101, '#b8afa5')
  box(-21.22, -19.49, 20.29, 21.646, boxBase + 0.095, boxBase + 1.721, '#354c48')
  box(-21.27, -19.45, 20.31, 20.938, boxBase + 1.719, boxBase + 2.048, '#394f50')
  box(-21.31, -19.37, 20.223, 20.985, boxBase + 2.042, boxBase + 2.134, '#45605d')
  box(-21.286, -19.447, 20.967, 21.686, boxBase + 1.718, boxBase + 1.817, '#405956')
  for (const edge of driveEnclosure) {
    const section = frame(art, edge)
    const w = edge.w / 2,
      d = edge.d / 2
    if (edge.screen) {
      section.box(-w - 0.025, w + 0.025, -d, d, 194.731, edge.top - 0.07, '#394c4e')
      range(-w, w, 9, (t) => section.part(t, d, 195.8, 0.124, 0.093, 1.456, '#68766f'))
    } else {
      section.box(-w - 0.056, w + 0.055, -d, d, 194.02, edge.top - 0.077, '#b28c71', masonry)
      section.box(-w - 0.118, w + 0.119, -d - 0.042, d + 0.042, edge.top - 0.093, edge.top, '#b9afa3')
    }
  }
  workshopWindows(frame(art, cicAxis))
  lobbyFace(frame(art, cicAxis), trim)
  flush(null, 'cic')
  cicTerrace(frame(art, cicAxis), treadFinish)
  diagonalSteps(frame(art, diagonalAxis), art, treadFinish)
  porch(frame(art, cicAxis), art, backRoof, treadFinish)
  rearBay(frame(art, cicAxis), art)
  flush()
  const rear = wall('z+', 17.92)
  rear.pane(1.5, 10.28, 200.5, 204.6, { columns: 7, rows: 2, offset: 0.08, trim: metal })
  // Freestanding masonry name wall along the lower step garden. This is
  // lettering, not a scan of the school seal.
  const sign = frame(art, cicSign),
    half = cicSign.w / 2
  sign.box(-half, half, -0.257, 0.257, 192.16, 195.23, '#d4b699', art.buffBrick)
  sign.box(-half - 0.035, half + 0.035, -0.291, 0.291, 195.23, 195.32, '#e7d6b8')
  const name = sign.wall('z+', 0.261)
  // Raised metal lettering with a simple geometric initial to the left.
  // The small marks on the plaque cannot be read in the public view.
  name.rod(-3.85, 193.68, -3.422, 194.703, 0.083, 0.061, '#887255')
  name.rod(-3.422, 194.703, -3.017, 193.68, 0.083, 0.061, '#887255')
  name.rod(-3.636, 194.096, -3.206, 194.096, 0.083, 0.047, '#887255')
  name.letters(0.379, 6.31, 194.418, 0.764, 'ARKANSAS SCHOOL', '#826e5a')
  name.letters(0.379, 6.36, 193.938, 0.294, 'FOR MATHEMATICS, SCIENCES, AND THE ARTS', '#7e705f')
  for (const offset of [-3.329, -1.791, -0.335, 0.819]) {
    const floor = sign.grade(offset, 0.63)
    sign.part(offset, 0.63, floor + 0.123, 0.064, 0.064, 0.25, '#33392e')
    sign.part(offset, 0.63, floor + 0.242, 0.184, 0.16, 0.09, '#414536', simple, 0, 'box', 0.37)
    sign.part(offset, 0.61, floor + 0.28, 0.163, 0.083, 0.029, '#ffeaca', art.light)
  }
  flush(null, 'cic')
}
