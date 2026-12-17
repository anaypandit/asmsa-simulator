import { cicSign, signEdge, signStart, signReturn, signRim, signHead } from './landings.js'
import { academicAxis, cicAxis, blocks, bridge, supports, local } from './layout.js'
import { frame, colors as C, range, span } from './construction.js'

export function academic(art) {
  const { wall, box, part } = frame(art, academicAxis)
  const { glass, masonry, flush } = art
  const tan = '#d3b88d',
    casing = '#ad9574',
    trim = '#625746',
    dark = '#24242a'
  function bays(direction, at, from, to, count) {
    const elevation = wall(direction, at)
    const width = (to - from) / count
    range(from, to, count, (t) => {
      const w = width - 1.87
      // Full-height dark strips flank the deep masonry panel. The short
      // clerestory across the top is split into rectangular lights.
      elevation.panel(t, w + 0.19, 195.18, 211.55, 0.062, '#453c31')
      elevation.panel(t, w - 1.56, 195.15, 211.26, 0.149, tan, masonry)
      for (const d of [-1, 1]) {
        const a = t + d * (w * 0.5 - 0.36)
        elevation.panel(a, 0.72, 195.24, 211.28, 0.077, dark)
        for (let j = 0; j < 4; j++) {
          const low = 195.48 + 3.94 * j
          elevation.panel(a, 0.63, low, low + 2.43, 0.083, j % 2 ? '#262833' : '#242b30', glass)
          elevation.panel(a, 0.707, low + 2.4, low + 2.47, 0.105, trim)
        }
        elevation.panel(t + d * (w * 0.5 + 0.21), 0.48, 195.19, 211.82, 0.38, tan, masonry)
      }
      elevation.panel(t, w + 0.43, 211.3, 211.58, 0.33, casing, masonry)
      elevation.panel(t, w + 0.32, 212.9, 214.86, 0.16, casing, masonry)
      elevation.pane(t, w, 213, 214.73, {
        columns: 5,
        offset: 0.169,
        trim: '#45413b',
        tint: '#333338',
        frame: 0.062,
      })
      elevation.panel(t, w + 0.25, 214.74, 214.98, 0.39, tan, masonry)
    })
  }
  for (const block of [blocks.academicWest, blocks.academicEast]) {
    const [u, v] = local(academicAxis, block.x, block.z)
    const a = u - block.w * 0.5,
      b = u + block.w * 0.5,
      c = v - block.d * 0.5,
      d = v + block.d * 0.5
    box(a, b, c, d, 192.53, 216.66, tan, masonry)
    // Projecting corner piers.
    for (const x of [a, b])
      for (const z of [c, d]) {
        part(x, z, 205.11, 0.81, 0.81, 23.12, tan, masonry)
      }
    bays('z-', c, a, b, 3)
    bays('z+', d, a, b, 3)
    if (block === blocks.academicWest) {
      bays('x-', a, c, d, 2)
    } else {
      bays('x+', b, c, d, 2)
    }
  }
  // Rooftop plant enclosure, two offsets at the drop-off, and the glass
  // elevated connector. Keep the street and the drive open beneath.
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
  for (const b of supports) {
    const height = b.h
    art.shape('box', b.x, b.y + height / 2 - 0.21, b.z, b.w, height + 0.42, b.d, tan, b.a, masonry)
  }
  art.shape(
    'box',
    bridge.x,
    bridge.y + bridge.h * 0.5 - 0.1,
    bridge.z,
    bridge.w,
    bridge.h - 0.18,
    bridge.d,
    '#3d4548',
    bridge.a,
    glass,
  )
  for (const [dir, x] of [
    ['x-', -3.88],
    ['x+', -0.67],
  ]) {
    const face = wall(dir, x)
    const rail = '#404443'
    for (const [a, b, n] of [
      [-33.17, -31.45, 1],
      [-31.12, -15.67, 12],
      [-15.4, -7.21, 6],
    ]) {
      face.pane((a + b) / 2, b - a, 199.79, 204.23, {
        columns: n,
        rows: 3,
        tint: '#171d27',
        trim: rail,
        frame: 0.046,
        reveal: 0.038,
        sill: false,
      })
    }
    face.panel(-20.19, 26.04, 199.32, 199.79, 0.063, '#b4a78e')
  }
  flush()
}

export function creativity(art) {
  const { wall, part, box, shed } = frame(art, cicAxis)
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
  box(-5.35, 17.17, -10.86, 17.69, 191.25, 198.35, clay, masonry)
  shed(-15.91, -5.32, -11.77, 17.58, 193.89, (u) => 206.1 + 0.0973 * u, green, simple)
  shed(-5.35, 17.17, -15.15, 17.92, 198.36, (u) => 207.55 - 0.08431 * u, slate, simple)
  box(-5.36, 17.18, -15.16, 17.91, 198.21, 198.4, '#72655a')
  const plaza = wall('z-', -15.15),
    main = wall('z-', -10.86)
  // The green band and projecting vertical mullions sit inside a slate reveal.
  plaza.panel(5.99, 16.74, 199.36, 205.38, 0.04, '#292d32')
  plaza.panel(5.99, 16.24, 204.14, 205.14, 0.059, green)
  range(-2.01, 14.01, 45, (t) => plaza.panel(t, 0.025, 204.14, 205.13, 0.099, greenDark))
  plaza.pane(5.99, 16.06, 199.62, 204.13, {
    columns: 13,
    rails: [200.82, 203.45],
    trim,
    tint: '#577681',
    frame: 0.081,
    offset: 0.064,
    sill: false,
  })
  for (let n = 0; n <= 7; n++) {
    const t = -2.03 + n * 2.29
    plaza.panel(t, 0.159, 199.55, 204.36, 0.31, '#9c9988', simple, 0.074)
    plaza.panel(t, 0.17, 199.54, 199.65, 0.35, trim)
  }
  for (const t of [0.26, 4.84, 9.42]) {
    plaza.panel(t + 1.16, 1.12, 201.28, 201.39, 0.246, trim)
  }
  for (const [direction, k] of [
    ['x+', 17.17],
    ['x-', -5.35],
  ]) {
    const elevation = wall(direction, k)
    const top = 207.47 - 0.08431 * k
    for (let y = 198.47; y < top; y += 0.149) {
      elevation.panel(1.36, 33.06, y, y + 0.038, 0.034, metal)
    }
    span(-15.13, 17.9, 8, (v) => elevation.panel(v, 0.08, 198.4, top, 0.07, '#3d4147'))
  }
  for (let y = 198.46; y < 206; y += 0.149) {
    if (y < 199.28 || y > 205.42) plaza.panel(5.91, 22.5, y, y + 0.038, 0.033, metal)
    else {
      plaza.panel(-3.88, 2.89, y, y + 0.038, 0.033, metal)
      plaza.panel(15.79, 2.66, y, y + 0.038, 0.033, metal)
    }
  }
  // Shaded lower entry, long narrow openings and a glazed corner.
  main.pane(14.08, 6, 193.9, 198.16, { columns: 5, trim, rails: [196.88], tint: '#4c696a' })
  main.door(14.77, 2.04, 193.895, 2.96, 0.19, trim)
  main.panel(14.77, 2.17, 193.76, 193.878, 0.44, C.cap)
  // The concrete landing beside the last stair wraps to the name wall.
  const { face } = frame(art, cicAxis)
  const A = [12.02, signRim(12.02), 193.87],
    Q = [signHead, signRim(signHead), 193.87]
  const B = [signStart, signReturn, 192.571]
  const C0 = [signStart, signEdge(signStart), 193.87],
    D = [17.22, signEdge(17.22), 193.87]
  const E = [17.22, -10.84, 193.87],
    F = [12.02, -10.84, 193.87]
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
    frame(art, cicAxis).bar(lift(p), lift(q), 0.146, '#e0d0b7')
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
  for (const t of [-3.72, -0.3, 3.01, 6.27, 9.46]) {
    main.pane(t, 2.12, 195.63, 196.57, { trim: wood, tint: '#364949', sill: false })
    main.panel(t - 1.36, 0.129, 193.96, 196.79, 0.131, greenDark)
    main.panel(t - 1.09, 0.138, 193.96, 196.79, 0.088, green)
  }
  for (const t of [-4.38, -1.54, 1.32, 4.18, 7.04, 9.9, 12.76, 15.62]) {
    part(t, -12.81, 198.178, 0.066, 3.86, 0.064, '#393738')
    for (const z of [-14.61, -11.41]) part(t + 0.19, z, 198.186, 0.137, 0.168, 0.038, '#ffe6a7', art.light)
  }
  part(5.98, -15.11, 198.25, 22.44, 0.048, 0.042, '#f0ce92', art.light)
  const side = wall('x+', 17.17)
  side.pane(-8.05, 5.36, 193.86, 198.21, { columns: 4, trim, tint: '#4f7178', rails: [196.82] })
  // The Whittington side has a recessed upper gallery with an open
  // railing. Returns behind the face at ~199.55 m and the offset green
  // piers agree with the five openings in the overhead photograph.
  box(17.1, 20.47, -9.79, 20.14, 191.32, 198.68, clay, masonry)
  box(9.25, 17.2, 17.64, 20.15, 191.41, 202.92, green)
  shed(17.1, 20.47, -9.79, 20.14, 202.14, (u) => 204.85 - 0.0887 * u, green, simple)
  const street = wall('x+', 20.47)
  const opening = [
    [-7.43, -3.64],
    [-1.14, 3.22],
    [3.97, 8.67],
    [10.77, 16.87],
    [17.53, 19.85],
  ]
  street.panel(5.17, 29.93, 192.36, 194.76, 0.034, '#a37659', masonry)
  street.panel(5.17, 29.93, 198.61, 198.88, 0.07, lightClay, masonry)
  const greenPiers = [
    [-9.79, opening[0][0]],
    ...opening.map(([, b], i) => [b, opening[i + 1]?.[0] ?? 20.14]),
  ]
  for (const [i, [a, b]] of greenPiers.entries()) {
    const bottom = i === 0 ? 194.74 : 198.74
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
    range(a, b, Math.ceil((b - a) / 0.32), (t) => {
      street.panel(t, 0.042, bottom, 202.54, 0.165, greenDark)
    })
    for (const t of [a, b]) street.panel(t, 0.076, bottom, 202.56, 0.17, greenLight)
  }
  for (let i = 0; i < 92; i++) {
    street.panel(-9.69 + i * 0.325, 0.036, 202.17, 202.97, 0.11, greenDark)
  }
  const interior = wall('x+', 17.22)
  interior.panel(5.01, 29.5, 198.68, 202.13, 0.035, '#685947')
  for (const [a, b] of opening) {
    const w = b - a,
      t = (b + a) / 2
    street.panel(t, w, 198.65, 199.16, 0.139, '#86563e', masonry)
    street.panel(t, w + 0.11, 199.11, 199.19, 0.188, '#af8563')
    // Thin dark handrail and individual pickets reveal the depth behind.
    for (const y of [199.21, 199.99]) street.panel(t, w, y, y + 0.052, 0.115, '#333838')
    span(a, b, Math.ceil(w / 1.31), (v) => street.panel(v, 0.055, 199.13, 200.06, 0.135, '#454347'))
    range(a, b, Math.ceil(w / 0.136), (v) => street.panel(v, 0.022, 199.23, 199.99, 0.095, '#393736'))
    for (const h of [198.66, 202.1]) box(17.22, 20.33, a, b, h, h + 0.061, '#776956')
    part(19.27, t, 202.05, 0.06, w * 0.69, 0.046, '#ffda89', art.light)
    for (const v of [a, b]) part(19.07, v, 200.42, 2.24, 0.096, 3.39, '#514b40')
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
    street.pane((a + b) / 2, b - a, 197.04, 197.77, {
      trim: '#927459',
      tint: '#716454',
      sill: false,
      frame: 0.046,
    })
  }
  for (const v of [-2.01, -1.44, 8.13, 8.7]) {
    street.pane(v, 0.32, 194.89, 197.84, { sill: false, trim: wood, tint: '#85918c' })
    street.panel(v, 0.72, 197.43, 197.58, 0.54, C.zinc)
  }
  for (const [a, b] of [
    [-6.21, -2.28],
    [-2.07, 7.58],
    [7.96, 15.58],
  ]) {
    const n = Math.round((b - a) / 1.09)
    range(a, b, n, (v) => street.panel(v, (b - a) / n - 0.079, 198.075, 198.19, 1.06, '#929482'))
    street.panel((a + b) / 2, b - a + 0.11, 198.08, 198.23, 0.072, '#b3af90', simple, 0.98)
    span(a, b, n, (v) => street.panel(v, 0.066, 197.99, 198.28, 1.111, '#817460'))
  }
  for (const v of [-2.32, 7.82]) {
    street.panel(v, 0.122, 193.04, 198.46, 0.225, '#514637')
    street.panel(v, 0.265, 198.29, 198.48, 0.318, '#564c3c')
  }
  // Uphill elevation has a long metal screen, window strip and brick infill.
  const uphill = wall('x-', -15.91)
  uphill.panel(2.88, 29.34, 195.18, 203.7, 0.044, lightClay, masonry)
  for (const t of [-10.39, -0.98, 8.1, 15.69]) {
    uphill.panel(t, 2.61, 195.06, 204.41, 0.081, green)
    uphill.pane(t, 1.49, 195.43, 203.27, { columns: 2, rows: 3, offset: 0.1, trim })
  }
  uphill.pane(-5.69, 5.69, 200.77, 202.84, { columns: 5, trim: C.graphite, tint: '#405a60' })
  uphill.panel(4.1, 6.98, 196.61, 202.21, 0.16, '#aaa99e')
  range(0.74, 7.47, 16, (v) => uphill.panel(v, 0.046, 196.7, 202.19, 0.225, '#c1c4b9'))
  const returnWall = wall('z-', -11.77)
  returnWall.pane(-10.57, 8.94, 195.33, 203.35, { columns: 7, rows: 2, trim, tint: '#435764' })
  returnWall.door(-7.76, 2.12, 195.28, 3.03, 0.19, trim)
  const rear = wall('z+', 17.92)
  rear.pane(1.5, 10.28, 200.5, 204.6, { columns: 7, rows: 2, offset: 0.08, trim: metal })
  const back = wall('z+', 20.15)
  back.door(12.11, 2.09, 194.12, 2.73)
  box(10.91, 13.31, 20.14, 20.47, 193.56, 194.12, C.cap)
  span(9.28, 17.15, 25, (u) => back.panel(u, 0.042, 194.45, 202.91, 0.056, greenDark))
  // Freestanding masonry name wall along the lower step garden. This is
  // lettering, not a scan of the school seal.
  const sign = frame(art, cicSign),
    half = cicSign.w / 2
  sign.box(-half, half, -0.257, 0.257, 192.16, 195.23, '#ccad89', masonry)
  sign.box(-half - 0.035, half + 0.035, -0.291, 0.291, 195.23, 195.32, '#e7d6b8')
  const name = sign.wall('z+', 0.261)
  name.letters(0, 4.73, 194.36, 0.406, 'ARKANSAS SCHOOL', '#574a3e')
  name.letters(0, 4.87, 193.96, 0.216, 'FOR MATHEMATICS, SCIENCES, AND THE ARTS', '#5f5246')
  for (const offset of [-2.12, -0.74, 0.74, 2.12]) {
    const floor = sign.grade(offset, 0.63)
    sign.part(offset, 0.63, floor + 0.123, 0.064, 0.064, 0.25, '#33392e')
    sign.part(offset, 0.63, floor + 0.242, 0.184, 0.16, 0.09, '#414536', simple, 0, 'box', 0.37)
    sign.part(offset, 0.61, floor + 0.28, 0.163, 0.083, 0.029, '#ffeaca', art.light)
  }
  flush()
}
