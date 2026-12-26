import { diningFront, origin } from '../layout.js'
import { exit, finish, level, link, room } from './plan.js'
import { readingWindow } from './reading-bay.js'
import { wing } from './student-wing.js'

const quiet = 'carpet #958e7e'
const hall = 'stone #a49e8e'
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
    const side = Math.sign(edge.z)
    if (L === 3)
      return [6.62, 11.1]
        .map((t) => ({
          mid: edge.z - side * t - a,
          width: 1.342,
          base: 0.205,
          head: 2.2,
          style: 'black',
          rails: [],
          columns: 1,
        }))
        .filter((p) => p.mid > 0.68 && p.mid < b - a - 0.68)
    const base = L === 1 ? 0.69 : 0.7
    return [6.62, 8.92, 11.1]
      .map((t) => ({
        mid: edge.z - side * t - a,
        width: 0.82,
        base,
        head: base + 2.64,
        style: 'black',
        rails: [base + 0.894],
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
      // The first-floor plan places the passage against the garden
      // glazing. Hursley's photo constrains the prep wall and two islands.
      const passage = -21.163,
        prep = -14.869
      place('rear', 'Servery', 'servery', passage, prep, 5.64, 16.13, {
        windows: false,
        floor: 'sealed #595448',
        wall: 'plaster #f0deb9',
        lamps: false,
        ceiling: 'plaster #181816',
      })
      place('way', 'North passage', 'corridor', -23.65, passage, 5.64, 16.13, { windows: studyPanes })
      place('front', 'Kitchen', 'sc-kitchen', prep, -9.56, 5.64, 20.194, {
        ...steel,
        windows: frontWindows,
      })
      place('hub', 'North hall', 'corridor', -23.65, prep, 16.13, 20.194, { windows: false })
      place('store', 'Pantry', 'sc-pantry', prep, -9.56, 20.194, k, { ...steel, windows: frontWindows })
      place('closet', 'Supplies', 'ag-stock', -23.65, -21.273, 20.194, k, steel)
      place('wash', 'Washroom', 'ag-wash', -21.273, -18.587, 20.194, k, {
        windows: false,
        floor: 'tile #bdb6ac',
      })
      place('work', 'Dining office', 'ag-office', -18.587, prep, 20.194, k, {
        windows: false,
        floor: quiet,
      })
      link(f, slug + 'rear', centre, 5.629, null, 'arch')
      link(f, slug + 'way', centre, 0, null, 'open')
      link(f, slug + 'rear', slug + 'front', 1.136, [prep, -10.893]).finish = 'oak #dfac59'
      link(f, slug + 'hub', slug + 'way', 0, null, 'open')
      link(f, slug + 'front', slug + 'store', 1.38)
      for (const id of ['wash', 'work', 'closet']) link(f, slug + 'hub', slug + id, 1.084)
      wing(f, L, s)
      continue
    }
    // The second-floor library reaches the inner edge of the wing
    // corridor. Its vestibules sit just beyond the main stair landing.
    const end = L === 2 ? 17.368 : 16.13
    place('hub', name + ' commons', 'hub', -23.65, -9.56, end, k, { floor: quiet, windows: frontWindows })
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
    const left = L === 2 ? -17.706 : -18.69,
      right = L === 2 ? -15.855 : -15.08
    place('way', name + ' passage', 'corridor', left, right, 5.64, end, { windows: false })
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
    place('rear', program[0], program[1], -23.65, left, 5.64, end, {
      angle: L === 2 ? 0 : Math.PI / 2,
      windows: studyPanes,
      floor: quiet,
      ...(L === 2
        ? { stack: 'library', lamps: false, ceiling: 'plaster #faf9f4', floor: 'carpet #999887' }
        : {}),
    })
    if (L === 2) link(f, slug + 'rear', centre, 0, null, 'open')
    const split = L === 1
    place('front', program[2], program[3], right, -9.56, 5.64, split ? 11.72 : end, {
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
    if (L === 2) {
      const opening = link(f, slug + 'way', slug + 'rear', 1.182, [left, s < 0 ? -6.82 : 7.754], 'glass')
      // Glazed return beside the library entry. Leave a solid back
      // wall for the magazine shelves farther down the same aisle.
      opening.sidelight = { run: s < 0 ? -2.712 : 2.712, head: 2.834, columns: 2, rails: [2.227] }
    } else link(f, slug + 'way', slug + 'rear', 1.53, null, 'glass')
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
        [diningFront.x, diningFront.center - diningFront.width / 2],
        [-23.65, -5.64],
        [-23.65, 5.64],
        [diningFront.x, diningFront.center + diningFront.width / 2],
      ],
      {
        height: 8.49,
        customCeiling: true,
        stack: 'library',
        ceiling: 'deck #a96c33',
        floor: 'sealed #575550',
        windows: (edge, start, end) => {
          if (edge.dz > -0.99)
            return [
              {
                mid: (end - start) / 2,
                width: end - start - 0.119,
                base: 0.065,
                head: 3.233,
                columns: 12,
                style: 'cafe',
                rails: [2.164, 2.852, 3.164],
              },
            ]
          const span = end - start
          return [
            {
              mid: span / 2,
              width: span - 0.113,
              base: 0.07,
              head: 8.35,
              columns: span > 4 ? 6 : 1,
              style: 'cafe',
              rails: [2.164, 2.852, 3.164],
            },
          ]
        },
        lamps: false,
      },
    )
    for (const z of diningFront.doors)
      exit(f, 'cafe', diningFront.x, z, diningFront.clear, {
        id: z < 0 ? 'upper' : 'upper-south',
        clear: diningFront.doorHead,
        // The cross rail behind this transom is clear in the café photo.
        plaque: false,
        transom: { style: 'cafe', columns: 2, rails: [2.164, 2.852, 3.164] },
      })
    link(f, 'atrium', 'cafe', 9.885, null, 'arch')
    f.links.at(-1).top = 3.75
  } else if (L === 2) {
    room(f, centre, 'B. Alan Sugg Library Research Center', 'library', [-23.65, -5.64, -9.56, 5.64], {
      stack: 'library',
      stair: true,
      windows: readingWindow,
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
                base: 0.884,
                head: 2.591,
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
