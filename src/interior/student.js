import { origin } from '../layout.js'
import { exit, finish, level, link, room } from './plan.js'

const quiet = 'carpet #958e7e'
const hall = 'stone #a49e8e'
const floor = 'wood #ab8562'
// Match the outer frame, the narrow low window and the two-storey
// projecting bay in student-tower.js. The top level has its own
// taller ceiling below the butterfly roof.
function tower(f, L) {
  const id = L < 0 ? 'tower' : L === 0 ? 'lower-landing' : 'lift' + L
  const bay = L === 1 || L === 2
  const H = L === 3 ? 4.605 : f.height
  const windows = (edge, start, end) => {
    if (edge.dz < 0.99 || edge.x < -0.5 || L < 0 || bay) return false
    return [
      {
        mid: (end - start) / 2,
        width: L === 0 ? 2.316 : 2.91,
        base: L === 0 ? 0.906 : 0.024,
        head: L === 0 ? 3.202 : H - 0.055,
        columns: L === 0 ? 2 : 4,
        rails: L === 0 ? [] : [2.684, 3.077, 4.117],
      },
    ]
  }
  room(
    f,
    id,
    L < 0 ? 'Glass tower' : 'Tower landing',
    L < 0 ? 'glassTower' : 'tower',
    [-9.56, -5.44, -0.44, 5.46],
    {
      windows,
      lamps: false,
      height: H,
      stack: 'public-tower',
      stair: true,
      ceiling: L === 3 ? 'deck #b77239' : 'plaster #efece4',
    },
  )
  if (L < 0) exit(f, id, -0.44, 0, 2.124, { id: 'court', clear: 2.18, transom: { columns: 2, rails: [] } })
  if (bay) {
    const depth = 1.437
    room(f, id + '-bay', 'Courtyard overlook', 'towerBay', [-0.44, -1.756, -0.44 + depth, 1.756], {
      stack: 'public-tower',
      lamps: false,
      ceiling: 'plaster #efece4',
      windows: (e, a, b) => {
        const front = e.dz > 0.99
        const rails = L === 1 ? [1.114, 3.167] : [0.702, 1.533]
        return [
          {
            mid: (b - a) / 2,
            width: b - a - 0.078,
            base: L === 1 ? 0.211 : 0.039,
            head: 3.347,
            columns: front ? 4 : 1,
            rails: front ? rails.slice(L === 1 ? 1 : 0, L === 1 ? 2 : 1) : rails,
          },
        ]
      },
    })
    link(f, id, id + '-bay', 0, null, 'open')
  }
}
// The courtyard is nearly seven metres below the main dining floor.
// B1 is a partial level. The sizes of support spaces and their link
// with the public stair are illustrative and carry no room assignments.
function lower(L) {
  const low = L < 0
  const f = level(
    low ? 'lower' : 'mezzanine',
    low ? 'B2' : 'B1',
    low ? 'Lower courtyard' : 'Intermediate landing',
    low ? 206.44 : 209.85,
    low ? 3.192 : 3.218,
    { main: low ? 'tower' : 'lower-landing', finish: 'stone #c7c1b4' },
  )
  tower(f, L)
  if (!low) {
    const common = { windows: false, floor: 'sealed #a7a29c' }
    room(f, 'service-hall', 'Lower hall', 'corridor', [-13.22, -17.414, -9.56, 1.256], common)
    link(f, 'lower-landing', 'service-hall', 1.48, [-9.56, 0])
    room(f, 'housekeeping', 'Linen room', 'linen', [-19.57, -10.418, -13.22, -5.44], {
      ...common,
      angle: Math.PI / 2,
    })
    room(f, 'tower-stock', 'Supplies', 'archive', [-19.57, -17.414, -13.22, -10.418], {
      ...common,
      angle: Math.PI / 2,
    })
    room(f, 'tower-shop', 'Workroom', 'supportShop', [-19.57, -23.75, -9.56, -17.414], {
      ...common,
      angle: Math.PI,
    })
    link(f, 'service-hall', 'housekeeping', 1.289)
    link(f, 'service-hall', 'tower-stock', 1.677)
    link(f, 'service-hall', 'tower-shop', 1.667)
  }
  return f
}
// Outside, the small windows run along a regular grid. Here windows
// are selected by their exterior coordinates, including split walls.
function easternWindows(L, base) {
  return (e, start, end) => {
    if (e.dz < 0.99 || e.x < -9.59) return false
    const side = Math.sign(e.z),
      mid = (t) => side * t - e.z - start
    const bay = (t, width, low, high, options = {}) => ({
      mid: mid(t),
      width,
      base: Math.max(0.032, low - base),
      head: Math.min(e.room.height - 0.058, high - base),
      ...options,
    })
    const items = [bay(6.48, 1.74, 213.49, 224.22, { columns: 2, rails: [1.846] })]
    const y = [0, 214.13, 217.93, 221.74][L]
    for (const t of [9.13, 12.51, 15.88, 19.25])
      items.push(
        bay(t, L === 1 ? 1.12 : 1.35, y, y + (L === 1 ? 1.89 : 1.94), {
          style: 'blind',
          rails: [y - base + 1.41],
        }),
      )
    if (L === 1) items.push(bay(22.31, 3.22, 213.52, 216.58, { columns: 4, style: 'black', rails: [2.34] }))
    return items
      .map((s) => {
        const lo = Math.max(0.053, s.mid - s.width / 2),
          hi = Math.min(end - start - 0.053, s.mid + s.width / 2)
        return { ...s, mid: (lo + hi) / 2, width: hi - lo }
      })
      .filter((s) => s.width > 0.26)
  }
}
// Each side of the upper lawn has two staggered six-bay bars. The
// changing wall line and level of the upper lawn come from the exterior.
// Each pair of rooms is an illustrative furnished suite. The simulated
// distribution, labels and bath locations carry no real assignments.
function wing(f, L, s) {
  const side = s < 0 ? 'North' : 'South',
    slug = (s < 0 ? 'n' : 's') + L
  const rooms = (id, name, kind, a, b, c, d, extra = {}) =>
    room(f, slug + id, name, kind, [a, s < 0 ? -d : c, b, s < 0 ? -c : d], extra)
  const join = (from, to, w, at, style) => link(f, slug + from, slug + to, w, at, style)
  const a = -79.94,
    m = -51.835,
    b = -23.65
  const outer = s < 0 ? 26.85 : 26.98,
    inner = s < 0 ? 13.55 : 13.67
  const far = s < 0 ? 25.42 : 25.57,
    near = s < 0 ? 12.09 : 12.24
  const central = (outer + inner) / 2,
    mid = (far + near) / 2
  const dx = (m - a) / 6,
    dx2 = (b - m) / 6,
    x1 = a + 2 * dx,
    x2 = b - 2 * dx2
  const hallOpts = { finish: hall, windows: false, wing: true }
  rooms('walk', side + ' wing', 'corridor', m, b, mid - 1.26, mid + 1.26, hallOpts)
  rooms('end', side + ' hall', 'corridor', a, m, central - 1.26, central + 1.26, {
    ...hallOpts,
    windows: 'curtain',
  })
  join('walk', 'end', 0, null, 'open')
  link(f, slug + 'walk', slug + 'hub', 0, null, 'open')
  const lounge = (id, k, name, left, right, lo, hi, which, away, windows) => {
    const angle = away * s > 0 ? 0 : Math.PI
    rooms(id, name, k, left, right, lo, hi, {
      angle,
      windows,
      lamps: k !== 'lounge',
      endLounge: k === 'lounge',
      ceiling: k === 'lounge' ? 'plaster #efe4d1' : undefined,
      floor: k === 'laundry' ? 'rubber #797875' : floor,
    })
    join(which, id, 1.36, null, k === 'lounge' ? 'glass' : 'door')
  }
  lounge('lounge', 'lounge', side + ' lounge', a, a + dx, inner, central - 1.26, 'end', 1, 'curtain')
  lounge('laundry', 'laundry', 'Laundry', a + dx, x1, inner, central - 1.26, 'end', 1, 'narrow')
  // The two west doors are separate. One is in the glazed corridor,
  // the other in the narrow strip by the metal stair enclosure.
  const stairZ = s < 0 ? -22.344 : 22.239
  rooms('stair', side + ' stair', 'wingStair', -80.311, a + dx, central + 1.26, outer, {
    angle: s > 0 ? Math.PI : 0,
    stack: side + ' stair',
    stair: true,
    lamps: false,
    windows: (edge, start) => {
      if (Math.abs(edge.x + 80.311) > 0.01 || Math.abs(edge.dz) < 0.95 || L === 1) return false
      return [
        {
          mid: (stairZ - edge.z) / edge.dz - start,
          width: 1.314,
          style: 'black',
          base: 0.064,
          head: f.height - 0.12,
        },
      ]
    },
  })
  join('end', 'stair', 1.202, [a + 0.802, s * (central + 1.26)])
  if (L === 1) {
    exit(f, slug + 'end', a, s < 0 ? -20.177 : 20.061, 1.112, { id: slug + 'west', clear: 2.114 })
    exit(f, slug + 'stair', -80.311, stairZ, 1.157, { id: slug + 'steps', clear: 2.114 })
  }
  lounge('quiet', 'study', 'Quiet study', a + dx, x1, central + 1.26, outer, 'end', -1, 'blind')
  // A small offset at the middle of the building keeps the two
  // corridor centre lines true to their corresponding wing.
  function pair(ax, bx, lo, hi, dir, hall, key) {
    const p = (ax + bx) / 2,
      depth = hi - lo
    const front = dir === 1 ? lo : hi,
      back = dir === 1 ? hi : lo
    const bend = front + dir * 2.13
    const place = (x, v) => [x, s * v]
    const id = slug + key
    for (const k of [-1, 1]) {
      const left = k === -1 ? ax : bx
      const r = id + (k < 0 ? 'a' : 'b')
      const pts = [
        place(left, front),
        place(p + 1.09 * k, front),
        place(p + 1.09 * k, bend),
        place(p, bend),
        place(p, back),
        place(left, back),
      ]
      if (-k * s * dir < 0) pts.reverse()
      room(f, r, 'Twin room', 'bedroom', pts, {
        floor: 'wood #b29677',
        windows: (edge) => {
          if (Math.abs(edge.dx) < 0.9) return false
          return [
            { mid: edge.len / 2, width: L === 1 ? 1.37 : 1.58, base: 0.86, head: 2.76, style: 'blind' },
          ]
        },
        compact: true,
        angle: s * dir > 0 ? Math.PI : 0,
        mirror: k * (s * dir > 0 ? -1 : 1),
        pair: key,
      })
      link(f, slug + hall, r, 1.01, place(p + k * 2.656, front))
    }
    rooms(
      key + 'bath',
      'Shared bath',
      'bath',
      p - 1.09,
      p + 1.09,
      Math.min(front, bend),
      Math.max(front, bend),
      { compact: true, windows: false, angle: dir * s > 0 ? 0 : Math.PI, depth, floor: 'stone #e1e2df' },
    )
    for (const k of ['a', 'b'])
      link(
        f,
        id + k,
        id + 'bath',
        0.935,
        place(p + (k === 'a' ? -1 : 1) * 1.09, front + 1.32 * dir),
        'frame',
      )
  }
  for (const q of [-1, 1]) {
    const count = q > 0 ? 3 : 2,
      left = q > 0 ? a : x1,
      right = q > 0 ? b : x2
    for (let i = 0; i < count; i++) {
      const p = left + (i * (m - left)) / count
      if (q < 0 || i > 0)
        pair(
          p,
          p + (m - left) / count,
          q < 0 ? inner : central + 1.26,
          q < 0 ? central - 1.26 : outer,
          q,
          'end',
          'w' + (q < 0 ? 'i' : 'o') + i,
        )
      const t = m + (i * (right - m)) / count
      pair(
        t,
        t + (right - m) / count,
        q < 0 ? near : mid + 1.26,
        q < 0 ? mid - 1.26 : far,
        q,
        'walk',
        'e' + (q < 0 ? 'i' : 'o') + i,
      )
    }
  }
  pair(x2, b, near, mid - 1.26, -1, 'walk', 'ei2')
}
function upper(L) {
  const id = String(L),
    label = ['', 'Dolphin Bay Café', 'Library and studies', 'Upper gallery'][L]
  const f = level('residence-' + L, id, label, [0, 213.22, 216.97, 220.74][L], L === 3 ? 3.08 : 3.41, {
    finish: hall,
  })
  const centre = ['', 'atrium', 'reading', 'gallery'][L]
  f.main = centre
  tower(f, L)
  const frontWindows = easternWindows(L, f.base)
  // Share the narrow windows and continuous upper band on the two
  // short returns at the back of the courtyard with residences.js.
  const studyPanes = (edge, a, b) => {
    if (edge.dz > -0.99) return false
    if (L === 3)
      return [
        { mid: (b - a) / 2, width: b - a - 0.136, base: 0.19, head: 2.83, style: 'black', columns: 5 },
      ]
    const side = Math.sign(edge.z)
    const base = L === 1 ? 0.69 : 0.7
    return [6.62, 8.92, 11.1]
      .map((t) => ({
        mid: edge.z - side * t - a,
        width: 0.82,
        base,
        head: base + 2.64,
        style: 'black',
        rails: [base + 1.32],
      }))
      .filter((s) => s.mid > 0.45 && s.mid < b - a - 0.45)
  }
  for (const s of [-1, 1]) {
    const name = s < 0 ? 'North' : 'South',
      slug = (s < 0 ? 'n' : 's') + L
    const place = (id, title, kind, x0, x1, a, b, opts = {}) =>
      room(f, slug + id, title, kind, [x0, s > 0 ? a : -b, x1, s > 0 ? b : -a], opts)
    const k = s > 0 ? 25.57 : 25.42
    if (L === 1 && s < 0) {
      // The food service side of the pavilion is continuous with
      // the lower lobby. Equipment arrangements are interpretive.
      const steel = { floor: 'sealed #8d8a80', windows: false }
      place('rear', 'Servery', 'servery', -23.65, -18.69, 5.64, 16.13, {
        windows: studyPanes,
        floor: 'sealed #605d54',
        lamps: false,
        ceiling: 'plaster #282827',
      })
      place('way', 'North passage', 'corridor', -18.69, -16.28, 5.64, 16.13, { windows: false })
      place('front', 'Kitchen', 'sc-kitchen', -16.28, -9.56, 5.64, 20.194, {
        ...steel,
        windows: frontWindows,
      })
      place('hub', 'North hall', 'corridor', -23.65, -16.28, 16.13, 20.194, { windows: false })
      place('store', 'Pantry', 'archive', -16.28, -9.56, 20.194, k, { ...steel, windows: frontWindows })
      place('closet', 'Supplies', 'ag-stock', -23.65, -21.273, 20.194, k, steel)
      place('wash', 'Washroom', 'ag-wash', -21.273, -18.587, 20.194, k, {
        windows: false,
        floor: 'tile #bdb6ac',
      })
      place('work', 'Dining office', 'ag-office', -18.587, -16.28, 20.194, k, {
        windows: false,
        floor: quiet,
      })
      link(f, slug + 'rear', centre, 3.862, null, 'arch')
      link(f, slug + 'way', centre, 0, null, 'open')
      link(f, slug + 'way', slug + 'rear', 1.869, [-18.69, -10.712], 'arch')
      link(f, slug + 'way', slug + 'front', 1.427, [-16.28, -9.178])
      link(f, slug + 'hub', slug + 'way', 0, null, 'open')
      link(f, slug + 'front', slug + 'store', 1.38)
      for (const id of ['wash', 'work', 'closet']) link(f, slug + 'hub', slug + id, 1.084)
      wing(f, L, s)
      continue
    }
    place('hub', name + ' commons', 'hub', -23.65, -9.56, 16.13, k, { floor: quiet, windows: frontWindows })
    if (L > 1) {
      place('alcove', 'Window study', 'towerBay', -9.56, -8.065, 20.4, 24.22, {
        lamps: false,
        floor: quiet,
        windows: (e, a, b) => [
          {
            mid: (b - a) / 2,
            width: b - a - 0.072,
            columns: e.dz > 0.99 ? 4 : 2,
            base: L === 2 ? 0.12 : 0.035,
            head: L === 2 ? 3.39 : 3.02,
            rails: L === 2 ? [1.05, 3.32] : [2.24, 2.82],
            style: 'black',
          },
        ],
      })
      link(f, slug + 'hub', slug + 'alcove', 0, null, 'open')
    }
    const left = L === 2 ? -16.664 : -18.69,
      right = L === 2 ? -14.8 : -15.08
    place('way', name + ' passage', 'corridor', left, right, 5.64, 16.13, { windows: false })
    link(f, slug + 'hub', slug + 'way', 0, null, 'open')
    link(f, slug + 'way', centre, 0, null, 'open')
    const program =
      L === 1
        ? ['Club room', 'clubs', 'Student Life', 'office']
        : L === 2
          ? s < 0
            ? ['Reference desk', 'libraryAnnex', 'Abernathy Theater Room', 'theater']
            : ['Reading room', 'libraryAnnex', 'Media room', 'computer']
          : s < 0
            ? ['Club room', 'clubs', 'Project room', 'meeting']
            : ['Study room', 'study', 'Lounge', 'lounge']
    place('rear', program[0], program[1], -23.65, left, 5.64, 16.13, {
      angle: L === 2 ? 0 : Math.PI / 2,
      windows: studyPanes,
      floor: quiet,
      ...(L === 2
        ? { stack: 'library', lamps: false, ceiling: 'plaster #faf9f4', floor: 'carpet #999887' }
        : {}),
    })
    if (L === 2) link(f, slug + 'rear', centre, 0, null, 'open')
    const split = L === 1
    place('front', program[2], program[3], right, -9.56, 5.64, split ? 11.72 : 16.13, {
      angle: -Math.PI / 2,
      windows: frontWindows,
      floor: quiet,
    })
    if (split) {
      place('health', 'School nurse', 'health', -15.08, -9.56, 11.72, 16.13, {
        angle: -Math.PI / 2,
        windows: frontWindows,
        floor: 'stone #b7b5a9',
      })
      link(f, slug + 'way', slug + 'health', 1.233)
    }
    link(f, slug + 'way', slug + 'front', 1.57, null, 'glass')
    link(f, slug + 'way', slug + 'rear', 1.53, null, 'glass')
    wing(f, L, s)
  }
  if (L === 1) {
    room(f, 'atrium', 'Student Center lobby', 'atrium', [-23.65, -5.64, -9.56, 5.64], {
      windows: false,
      lamps: false,
      stack: 'library',
      stair: true,
      floor: 'sealed #7f7c67',
      ceiling: 'plaster #e8dfc8',
    })
    room(
      f,
      'cafe',
      'Dolphin Bay Café',
      'cafe',
      [
        [-41.44, -7.89],
        [-23.65, -5.64],
        [-23.65, 5.64],
        [-41.44, 7.98],
      ],
      {
        height: 8.49,
        customCeiling: true,
        stack: 'library',
        ceiling: 'deck #a96c33',
        floor: 'sealed #575550',
        windows: 'cafe',
        lamps: false,
      },
    )
    exit(f, 'cafe', -41.44, -4.36, 2.06, {
      id: 'upper',
      transom: { style: 'cafe', columns: 2, rails: [3.18, 4.04, 5.56, 7.06] },
    })
    link(f, 'atrium', 'cafe', 9.885, null, 'arch')
    f.links.at(-1).top = 3.75
  } else if (L === 2) {
    room(f, centre, 'B. Alan Sugg Library Research Center', 'library', [-23.65, -5.64, -9.56, 5.64], {
      stack: 'library',
      stair: true,
      windows: (e, start, end) =>
        e.dz < -0.99
          ? [
              {
                mid: (end - start) / 2,
                width: 9.648,
                base: 0.137,
                head: 3.322,
                columns: 10,
                rails: [],
                style: 'black',
                interior: true,
              },
            ]
          : false,
      floor: 'carpet #999887',
      ceiling: 'plaster #faf9f4',
      lamps: false,
    })
  } else {
    room(f, centre, 'Reading gallery', 'gallery', [-23.65, -5.64, -9.56, 5.64], {
      floor: quiet,
      stack: 'library',
      stair: true,
      lamps: false,
      ceiling: 'plaster #f5f1ea',
      windows: (e, a, b) =>
        e.dz < -0.99
          ? [
              {
                mid: (b - a) / 2,
                width: 8.515,
                base: 1.347,
                head: 2.885,
                columns: 7,
                rails: [],
                style: 'black',
              },
            ]
          : false,
    })
  }
  link(f, 'lift' + L, centre, 3.058, null, L === 2 ? 'glass' : 'arch')
  return f
}
export const student = finish({
  id: 'student-center',
  site: 0,
  name: 'Student Center',
  short: 'Student Center',
  axis: origin,
  group: 'campus',
  entry: 'cafe',
  highlights: ['cafe', 'atrium', 'reading', 'n1lounge', 'n1wi0a', 'tower'],
  summary:
    'The upper court opens into the timber-roofed Dolphin Bay Café. A glass tower links the lawns. Three residential levels frame the upper lawn.',
  evidence:
    'School diagrams and architectural photographs guide the café, lobby, B. Alan Sugg Library and lounges. Faris and Nichols use neutral directions. Suites, lower rooms, floor connections and furnishings are approximate.',
  source: 'https://www.asmsa.org/about-us/facilities/',
  floors: [lower(-1), lower(0), upper(1), upper(2), upper(3)],
})
