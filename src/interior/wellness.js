import { exit, finish, level, link, room } from './plan.js'

// Project only. Dimensions in feet use the same field-facing coordinate
// frame as the C401/A2.02 roof fit. Partitions are approximations from
// the public program and A2.01. Diagonal bays turn 25 degrees.
export const ft = 1200 / 3937
export const angle = (25 * Math.PI) / 180
const c = Math.cos(angle),
  s = Math.sin(angle)
export const diag = (u, v) => [59.88 + c * u + s * v, 49.7 - s * u + c * v]
const pt = (x, z) => [x * ft, z * ft]
const location = { x: -258.1597, z: 28.3282, a: Math.acos(0.357821) }
const lobbyDepth = 46.92
const long = diag(4.84, lobbyDepth),
  south = diag(19.72, lobbyDepth)
const seam = diag(19.72, 28.55),
  bay = diag(44.12, 28.55)
const body = 'plaster #ebede7',
  paint = 'plaster #596261'
const wash = 'tile #d4ccc0',
  dark = 'carpet #98988e'
const rubber = 'grano #b6b5b0'
const slab = 'stone #a19b91'

function glass(lines, atX = false) {
  return (e, start, end) => {
    const w = end - start
    const offset = (t) => (atX ? (t * ft - e.z) / e.dz - start : (t * ft - e.x) / e.dx - start)
    const spec = []
    for (const [from, to, lo, hi, columns, rails = []] of lines) {
      const a = Math.max(0.069, Math.min(offset(from), offset(to))),
        b = Math.min(w - 0.069, Math.max(offset(from), offset(to)))
      if (b - a > 0.238)
        spec.push({
          mid: (a + b) / 2,
          width: b - a,
          base: lo * ft,
          head: hi * ft,
          columns,
          rails: rails.map((v) => v * ft),
          style: 'curtain',
        })
    }
    return spec
  }
}
// A4.01 sets the glazing sizes and sill levels. W9 and W6 follow
// the corrections in Addendum 2, items 21–22, in the published set.
const w2 = (start) => [start, start + 16.25, 2, 10, 5, [8 + 1 / 12]]
const gymView = (edge, start, end) => {
  if (edge.dx > 0.99)
    return glass([
      w2(85.33),
      [106.56, 107.89, 0.08, 10, 1, [2 + 1 / 12, 8 + 1 / 12]],
      [111.06, 120.81, 8, 10, 3],
    ])(edge, start, end)
  if (edge.dz < -0.99) return glass([w2(3), w2(22.24)], true)(edge, start, end)
  if (edge.dz > 0.99) return glass([[3, 19.25, 8, 10, 5]], true)(edge, start, end)
  return false
}
const exerciseView = (e, start, end) => {
  if (e.dx > 0.99)
    return glass([
      [6.47, 13.21, 0.064, 10, 2, [2 + 1 / 12, 8 + 1 / 12]],
      [14.465, 28.465, 0.07, 10, 4, [2, 4, 6, 8]],
      [36.115, 50.115, 0.07, 10, 4, [2, 4, 6, 8]],
      [51.36, 58.107, 0.064, 10, 2, [2 + 1 / 12, 8 + 1 / 12]],
    ])(e, start, end)
  if (e.dx < -0.99) return glass([[3.277, 28.61, 8, 10, 8]])(e, start, end)
  if (e.dz < -0.99)
    return glass(
      [
        [54.3, 60.3, 2, 10, 2, [8 + 1 / 12]],
        [78.785, 84.785, 2, 10, 2, [8 + 1 / 12]],
      ],
      true,
    )(e, start, end)
  return false
}
function scheme() {
  const f = level('wellness-ground', '1', 'Wellness and exercise', 721.75 * ft, 3.048, {
    main: 'welcome',
    finish: rubber,
  })
  const space = (key, name, kind, poly, opts = {}) => {
    const points = Array.isArray(poly[0]) ? poly.map((p) => pt(...p)) : poly.map((t) => t * ft)
    room(f, key, name, 'wc-' + kind, points, { windows: false, wall: body, ...opts })
  }
  const door = (from, to, width, point, style) =>
    link(f, from, to, width * ft, point && pt(...point), style)
  const out = (from, xy, width, id) => exit(f, from, ...pt(...xy), width * ft, { id })
  const e = long[1]
  const east = 127.95
  const mid = 64.8
  const xg = bay[0]
  const entryCorner = diag(19.72, 1.8)
  // The field-side operable partitions are drawn open in this preview.
  const flex = {
    height: 4.747,
    windows: exerciseView,
    ceiling: '#e6e4da',
    floor: 'vinyl #c9b79c',
    lamps: false,
  }
  space('studio-2', 'Multipurpose studio 2', 'exercise', [0, 49.26, 32.1, e], flex)
  // Storage bays in A12.01 are on the studio side of the corridor glazing.
  const alcoves = [
    [32.1, 83.76],
    [39.33, 83.76],
    [39.33, 81.015],
    [55.14, 81.015],
    [55.14, 83.76],
    [mid, 83.76],
  ]
  space(
    'studio-1',
    'Multipurpose studio 1',
    'exercise',
    [[32.1, 49.26], [mid, 49.26], ...alcoves.slice().reverse()],
    flex,
  )
  space('equipment', 'Equipment store', 'equipment', [-5.58, 60.36, 0, 78.84], { floor: slab })
  space('crosshall', 'Studio corridor', 'hall', [...alcoves, [mid, e], [32.1, e]], { windows: 'high' })
  // W3 and W7 share a 12 ft 4 in frame. Leave room for one full
  // sidelight on each side of the 6 ft opening. The upper frame slopes
  // under the roof and is finished on the room side in wellness-lobby.
  const head = (23 + 5.5 / 12) * ft
  const rails = [(2 + 1 / 12) * ft, 8 * ft, (12 + 7.5 / 12) * ft, (13 + 10 / 12) * ft, (18 + 4.5 / 12) * ft]
  const high = (edge, left, right) => {
    if (Math.abs(edge.dx) < 0.8 || Math.abs(edge.dx) > 0.96) return false
    const width = (3 + 2 / 12) * ft
    const mid = left < 0.01 ? right - left - width / 2 : width / 2
    return [{ mid, width, base: 0.041, head, columns: 1, style: 'alloy', rails }]
  }
  space('welcome', 'Welcome lobby', 'lobby', [[mid, 49.26], entryCorner, seam, south, long, [mid, e]], {
    windows: high,
    height: 25.1 * ft,
    customCeiling: true,
    lamps: false,
    ceiling: 'deck #ad815b',
    floor: 'grano #c6c3bb',
  })
  space(
    'gym',
    'Cardio and strength',
    'gym',
    [
      [82.53, 0],
      [123.86, 0],
      [123.86, 20.74],
      [114.07, 20.74],
      [114.07, 49.29],
      [xg, 49.29],
      bay,
      seam,
      entryCorner,
      [82.53, 40.92],
    ],
    {
      height: 4.774,
      windows: gymView,
      lamps: false,
      ceiling: '#dfdfdd',
      floor: 'fitness #b7b7bc',
    },
  )
  // A3.01 shows the entries on either side of one short partition.
  // Each room turns through a recess before reaching the basins.
  const bath = { floor: 'grano #a19a90', lamps: false }
  space(
    'wash-north',
    'North washroom',
    'bath',
    [
      [114.07, 20.74],
      [east, 20.74],
      [east, 35.08],
      [116.97, 35.08],
      [116.97, 29.4],
      [114.07, 29.4],
    ],
    bath,
  )
  space(
    'wash-south',
    'South washroom',
    'bath',
    [
      [116.97, 35.08],
      [east, 35.08],
      [east, 49.29],
      [114.07, 49.29],
      [114.07, 40.72],
      [116.97, 40.72],
    ],
    bath,
  )
  space('wash-hall', 'Washroom lobby', 'washHall', [114.07, 29.4, 116.97, 40.72], {
    floor: 'grano #b6b0a4',
  })
  space('support', 'Media support', 'support', [xg, 49.29, 117.669, bay[1]], { floor: slab })
  space('storage', 'Studio storage', 'storage', [117.669, 49.29, east, bay[1]], { floor: slab })
  space(
    'esports',
    'Esports lab',
    'esports',
    [seam, bay, [east, bay[1]], [east, 82.4], diag(24.97, 58.1), diag(24.97, lobbyDepth), south],
    {
      wall: 'plaster #ede8de',
      ceiling: 'tile #494442',
      floor: dark,
      lamps: false,
      height: 3.355,
    },
  )
  space(
    'stream',
    'Streaming studio',
    'stream',
    [south, diag(24.97, lobbyDepth), diag(24.97, 58.1), diag(19.72, 58.1)],
    {
      height: 3.355,
      wall: paint,
      ceiling: 'tile #393936',
      floor: dark,
    },
  )
  space('utility', 'Supply room', 'storeroom', [44.05, e, 61.82, 102.24], { floor: slab })
  // The two shower suites each have an internal return and a separate
  // passage. A3.02 has a solid exterior wall behind the benches.
  const suite = { floor: wash, lamps: false }
  space('wash-west', 'Accessible shower', 'shower', [61.82, e, 72.72, 102.24], suite)
  space('wash-east', 'Shower', 'shower', [72.72, e, long[0], 102.24], suite)

  // Door 114-01 faces north. A1.01 and A2.01 show the route outside
  // the corner of room 113, on the field-side apron.
  space(
    'west-walk',
    'Field terrace',
    'apron',
    [
      [-10, 32.35],
      [60.6, 32.35],
      [82.53, 21.96],
      [82.53, 40.92],
      entryCorner,
      [mid, 49.26],
      [0, 49.26],
      [0, 60.36],
      [-5.58, 60.36],
      [-5.58, 71.7],
      [-12.2, 71.7],
      [-12.2, 50],
      [-10, 50],
    ],
    {
      openAir: true,
      height: 9.1,
      ceiling: 'view #fff',
      floor: 'stone #c4baac',
      lamps: false,
      wall: 'brick #d8ccba',
    },
  )
  door('equipment', 'west-walk', 3.16, [-2.85, 60.36]).clear = 8 * ft
  door('studio-1', 'studio-2', 26.183, [32.1, 66.93], 'arch').clear = 10 * ft
  // W14 and W15 open to the corridor. W13 flanks the three-section
  // mirror on the lobby side and has fixed glazing on both sides.
  for (const [to, p, w, n] of [
    ['studio-1', [41.327, 81.015], 12.25, 4],
    ['studio-2', [32.1, 88.18], 2.75, 1],
  ]) {
    const d = door('crosshall', to, 3, p, 'glass')
    d.clear = 8 * ft
    // The first sign clears the projecting painted soffit.
    if (to === 'studio-1') d.plaquePad = 0.017
    d.sidelight = { run: w * ft, columns: n, head: 8 * ft, rails: [] }
  }
  door('crosshall', 'welcome', 0, null, 'open')
  f.rooms.find((r) => r.id === 'studio-1').interiorWindows = (edge, start, end) =>
    edge.other.id === 'welcome'
      ? glass(
          [
            [53.29, 59.29, 0.085, 10, 2, [2.083, 8.083]],
            [75.08, 81.08, 0.085, 10, 2, [2.083, 8.083]],
          ],
          true,
        )(edge, start, end)
      : []
  door('welcome', 'gym', 23.15, diag(19.72, 16.676), 'arch').clear = 10 * ft
  door('gym', 'wash-hall', 0, null, 'open').clear = 10 * ft
  door('wash-hall', 'wash-north', 3.14, [116.97, 31.5])
  door('wash-hall', 'wash-south', 3.14, [116.97, 38.58])
  door('gym', 'support', 3.6, [xg, 52.141])
  door('esports', 'storage', 3.6, [120.23, bay[1]])
  // Sheet A4.01. W11 and W12 are 9 ft 9 in and 6 ft 9 in respectively.
  // The shared doors and frames occupy different sides of the two bays.
  const storefront = (to, u, v, width, columns) => {
    const d = door('esports', to, 3, diag(u, v), 'glass')
    d.clear = 8 * ft
    d.sidelight = { run: width * ft, columns, head: 10 * ft, rails: [2.083 * ft, 8 * ft] }
    d.plaquePad = 0.018
    d.transom = { style: 'black', columns: 1, head: 10 * ft, rails: [] }
  }
  storefront('stream', 24.97, 49.148, -3.75, 1)
  storefront('welcome', 19.72, 44.842, 6.75, 2)
  door('crosshall', 'utility', 3.542, [47.99, e])
  door('welcome', 'wash-west', 3.16, [70.145, e])
  door('welcome', 'wash-east', 3.16, [75.267, e])
  const lobbyGlazing = {
    clear: 8 * ft,
    plaque: false,
    transom: { style: 'alloy', head, columns: 2, rails },
  }
  exit(f, 'welcome', ...pt(...diag(12.28, lobbyDepth)), 6 * ft, {
    id: 'porch',
    style: 'aluminium',
    ...lobbyGlazing,
  })
  Object.assign(door('welcome', 'west-walk', 6, diag(12.28, 1.8), 'glass'), lobbyGlazing, {
    finish: 'metal #b2b3b1',
  })
  const transom = {
    plaque: false,
    clear: 8 * ft,
    transom: { style: 'alloy', columns: 1, head: 10 * ft, rails: [] },
  }
  exit(f, 'gym', ...pt(109.475, 0), 3.25 * ft, { id: 'gym', style: 'aluminium', ...transom })
  for (const [id, x] of [
    ['studio-2', 4.84],
    ['studio-1', 59.73],
  ]) {
    Object.assign(door(id, 'west-walk', 3.25, [x, 49.26], 'glass'), transom, { finish: 'metal #b2b3b1' })
  }
  out('crosshall', [39.726, e], 5.879, 'side')
  return f
}
export const wellness = finish({
  id: 'wellness',
  site: null,
  name: 'Wellness Center',
  short: 'Wellness',
  axis: location,
  group: 'project',
  entry: 'welcome',
  highlights: ['welcome', 'gym', 'west-walk', 'studio-1', 'esports', 'stream', 'studio-2'],
  summary:
    'Walk through the high lobby onto the field terrace, visit the exercise studios or try the gym, esports lab and streaming studio.',
  evidence:
    'ASMSA broke ground in December 2026 and estimated completion in mid-2028. The footprint, partitions and finishes draw on the 2026 bid documents. Equipment follows sheet A12.01. Specific products, furnishings and the view onto the earlier site are illustrative.',
  source:
    'https://www.asmsa.org/wp-content/uploads/2026/10/Construction-Documents_ASMSA_Alumni-Hall_Bid-Set.pdf#page=48',
  floors: [scheme()],
})
