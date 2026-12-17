import { academicAxis, cicAxis, blocks, bridge, supports, world, local } from './layout.js'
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
  box(-4.38, 1.09, -4.1, 2.03, 216.58, 219.98, '#aa9d8c', masonry)
  box(2.72, 8.84, -4.1, 2.03, 216.58, 220.13, '#a39983', masonry)
  for (const u of [-1.64, 5.72]) {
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
  const { masonry, simple, glass, flush } = art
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
  main.door(14.77, 2.04, 193.92, 2.94, 0.19, trim)
  for (const t of [-3.72, -0.3, 3.01, 6.27, 9.46]) {
    main.pane(t, 2.12, 195.63, 196.57, { trim: wood, tint: '#364949', sill: false })
    main.panel(t - 1.36, 0.129, 193.96, 196.79, 0.131, greenDark)
    main.panel(t - 1.09, 0.138, 193.96, 196.79, 0.088, green)
  }
  for (const t of [-4.38, -1.54, 1.32, 4.18, 7.04, 9.9, 12.76, 15.62]) {
    part(t, -12.81, 198.185, 0.135, 3.86, 0.044, '#edc58a', art.light)
  }
  part(5.98, -15.11, 198.25, 22.44, 0.048, 0.042, '#f0ce92', art.light)
  const side = wall('x+', 17.17)
  side.pane(-8.05, 5.36, 193.86, 198.21, { columns: 4, trim, tint: '#4f7178', rails: [196.82] })
  box(17.1, 20.47, -9.79, 20.14, 191.32, 198.68, clay, masonry)
  box(9.25, 17.2, 17.64, 20.15, 191.41, 202.92, green)
  shed(17.1, 20.47, -9.79, 20.14, 198.66, (u) => 204.85 - 0.0887 * u, green, simple)
  const street = wall('x+', 20.47)
  street.panel(5.17, 29.93, 192.36, 194.76, 0.034, '#a37659', masonry)
  street.panel(5.17, 29.93, 198.59, 199.18, 0.054, lightClay, masonry)
  for (let i = 0; i < 88; i++) {
    const v = -9.71 + i * 0.34
    const down = v < -7.53 || v > 18.51
    street.panel(v, 0.045, down ? 194.78 : 199.1, 202.95, 0.078, greenDark)
    if (down) street.panel(v, 0.325, 194.78, 199.12, 0.04, green)
  }
  for (const v of [-5.5, 1.49, 8.31, 15.08]) {
    street.panel(v, 5.03, 199.13, 202.03, 0.084, '#242d2b')
    street.panel(v, 4.91, 199.24, 201.94, 0.116, '#142126', glass)
    street.panel(v, 4.99, 199.14, 200.04, 0.167, '#393e41')
    street.panel(v, 5.01, 199.98, 200.06, 0.233, C.zinc)
    for (let i = -2; i <= 2; i++) street.panel(v + i * 1.17, 0.052, 199.2, 200.21, 0.221, C.zinc)
    for (const d of [-1, 1]) street.panel(v + d * 2.54, 0.17, 199.11, 202.17, 0.191, greenLight)
  }
  for (const [v, w] of [
    [-4.38, 3.88],
    [0.19, 2.96],
    [5.37, 4.74],
    [11.07, 4.68],
    [15.94, 3.25],
  ]) {
    street.pane(v, w, 196.94, 197.77, { columns: 3, trim: '#927f69', tint: '#828b80', sill: false })
    street.panel(v, w + 0.07, 197.81, 197.98, 0.58, C.cap)
  }
  for (const v of [-2.01, -1.44, 8.13, 8.7]) {
    street.pane(v, 0.32, 194.89, 197.84, { sill: false, trim: wood, tint: '#85918c' })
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
  back.door(12.11, 2.09, 194.52, 2.65)
  // Freestanding masonry name wall along the lower step garden. This is
  // lettering, not a scan of the school seal.
  const a = world(cicAxis, 17.44, -10.89),
    b = world(cicAxis, 15.68, -15.02)
  const angle = Math.atan2(a[1] - b[1], b[0] - a[0])
  const sign = frame(art, { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, a: angle })
  sign.box(-2.25, 2.25, -0.257, 0.257, 192.16, 194.18, '#c6a17b', masonry)
  sign.box(-2.3, 2.3, -0.291, 0.291, 194.18, 194.26, '#e7d6b8')
  const name = sign.wall('z+', 0.261)
  name.letters(0, 3.98, 193.59, 0.364, 'ARKANSAS SCHOOL', '#73593c')
  name.letters(0, 4.06, 193.23, 0.194, 'FOR MATHEMATICS, SCIENCES, AND THE ARTS', '#705238')
  flush()
}
