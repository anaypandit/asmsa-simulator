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
const gymView = (edge, start, end) => {
  if (edge.dx > 0.99)
    return glass([
      [3.91 + 82.53, 102.3, 1.7, 13.15, 5, [8.32, 9.95]],
      [106, 121.32, 8.26, 13.15, 5, [9.95]],
    ])(edge, start, end)
  if (edge.dz < -0.99)
    return glass(
      [
        [3.51, 18.88, 1.7, 12.8, 4, [8.25]],
        [21.3, 38.92, 1.7, 12.8, 4, [8.25]],
      ],
      true,
    )(edge, start, end)
  if (edge.dz > 0.99) return glass([[2.07, 18.45, 8.26, 13.12, 5, [9.95]]], true)(edge, start, end)
  return false
}
const exerciseView = (e, start, end) => {
  if (e.dx > 0.99)
    return glass([
      [6.578, 12.994, 0.082, 9.84, 2, [3.45, 6.45]],
      [14.38, 28.325, 0.091, 9.84, 5, [2.2, 4.4, 6.6, 8.8]],
      [35.93, 49.962, 0.091, 9.84, 5, [2.2, 4.4, 6.6, 8.8]],
      [51.27, 58.23, 0.092, 9.84, 2, [3.45, 6.45]],
    ])(e, start, end)
  if (e.dx < -0.99) return glass([[3, 29, 8.4, 12.8, 7, [9.95]]])(e, start, end)
  if (e.dz < -0.99)
    return glass(
      [
        [51.4, 57.5, 0.14, 9.66, 2, [6.45]],
        [80.94, 87.04, 0.14, 9.66, 2, [6.45]],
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
    height: 4.273,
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
  const high = (edge, left, right) => {
    if (Math.abs(edge.dx) > 0.8 && Math.abs(edge.dx) < 0.96) {
      const w = right - left
      return [
        {
          mid: w * 0.5,
          width: w - 0.061,
          base: 0.069,
          head: 6.514,
          columns: Math.max(1, Math.round(w / 0.787)),
          style: 'curtain',
          rails: [2.254, 3.961],
        },
      ]
    }
    return false
  }
  space('welcome', 'Welcome lobby', 'lobby', [[mid, 49.26], entryCorner, seam, south, long, [mid, e]], {
    windows: high,
    height: 6.948,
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
      [123.86, 20.41],
      [113.8, 20.41],
      [113.8, 29.307],
      [116.644, 29.307],
      [116.644, 39.995],
      [113.8, 39.995],
      [113.8, 49.03],
      [xg, 49.03],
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
  space('wash-north', 'North washroom', 'bath', [113.8, 20.41, east, 29.307], { floor: wash })
  space('wash-south', 'South washroom', 'bath', [113.8, 39.995, east, 49.03], { floor: wash })
  space('wash-hall', 'Washroom lobby', 'washHall', [116.644, 29.307, east, 39.995], {
    floor: 'grano #b6b0a4',
  })
  space('support', 'Media support', 'support', [xg, 49.03, 117.49, bay[1]], { floor: slab })
  space('storage', 'Studio storage', 'storage', [117.49, 49.03, east, bay[1]], { floor: slab })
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
  space('utility', 'Supply room', 'storeroom', [44.05, e, 61.82, 102.79], { floor: slab, windows: 'high' })
  space('wash-west', 'Accessible shower', 'shower', [61.82, e, 72.76, 102.79], {
    floor: wash,
    windows: 'high',
  })
  space('wash-east', 'Shower', 'shower', [72.76, e, long[0], 102.79], { floor: wash, windows: 'high' })

  door('studio-2', 'equipment', 4.08, [0, 67.5])
  door('studio-1', 'studio-2', 26.183, [32.1, 66.93], 'arch')
  // W14 and W15 open to the corridor. W13 flanks the three-section
  // mirror on the lobby side and has fixed glazing on both sides.
  for (const [to, p, w, n] of [
    ['studio-1', [41.327, 81.015], 12.25, 4],
    ['studio-2', [32.1, 88.18], 2.75, 1],
  ]) {
    const d = door('crosshall', to, 3, p, 'glass')
    d.clear = 8 * ft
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
  door('welcome', 'gym', 15.042, diag(19.72, 15.135), 'arch')
  door('gym', 'wash-hall', 0, null, 'open')
  door('wash-hall', 'wash-north', 3.692)
  door('wash-hall', 'wash-south', 3.692)
  door('gym', 'support', 3.6, [xg, 52.141])
  door('esports', 'storage', 3.6, [120.23, bay[1]])
  // Sheet A4.01. W11 and W12 are 9 ft 9 in and 6 ft 9 in respectively.
  // The shared doors and frames occupy different sides of the two bays.
  const storefront = (to, u, v, width, columns) => {
    const d = door('esports', to, 3, diag(u, v), 'glass')
    d.clear = 8 * ft
    d.sidelight = { run: width * ft, columns, head: 10 * ft, rails: [2.083 * ft, 8 * ft] }
    d.transom = { style: 'black', columns: 1, head: 10 * ft, rails: [] }
  }
  storefront('stream', 24.97, 49.148, -3.75, 1)
  storefront('welcome', 19.72, 44.842, 6.75, 2)
  door('crosshall', 'utility', 3.542, [47.99, e])
  door('welcome', 'wash-west', 3.212, [69.751, e])
  door('welcome', 'wash-east', 3.4, [75.6, e])
  out('welcome', diag(12.59, lobbyDepth), 6.082, 'porch')
  out('welcome', [(mid + entryCorner[0]) / 2, (49.26 + entryCorner[1]) / 2], 5.986, 'north')
  out('gym', [109.81, 0], 3.294, 'gym')
  out('studio-2', [4.817, 49.26], 3.329, 'west')
  out('studio-1', [60.097, 49.26], 3.29, 'field')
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
  highlights: ['welcome', 'gym', 'studio-1', 'esports', 'stream', 'studio-2'],
  summary:
    'Preview the high lobby, exercise studios, cardio and strength area, esports lab and streaming studio in ASMSA’s design.',
  evidence:
    'ASMSA broke ground in December 2026 and estimated completion in mid-2028. The footprint, partitions and finishes draw on the 2026 bid documents. Equipment follows sheet A12.01. Specific products, furnishings and the view onto the earlier site are illustrative.',
  source:
    'https://www.asmsa.org/wp-content/uploads/2026/10/Construction-Documents_ASMSA_Alumni-Hall_Bid-Set.pdf#page=48',
  floors: [scheme()],
})
