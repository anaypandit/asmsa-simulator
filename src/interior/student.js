import { diningFront, origin } from '../layout.js'
import { exit, finish, level, link, room } from './plan.js'
import { readingWindow } from './reading-bay.js'
import { upperBays } from './student-bays.js'
import { lower, tower } from './student-tower-plan.js'
import { diningWing, lifeWing } from './student-services.js'
import { wing } from './student-wing.js'

const quiet = 'carpet #958e7e'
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
        const columns = s.columns === 2 && hi - lo < 1.29 ? 1 : s.columns
        return { ...s, columns, mid: (lo + hi) / 2, width: hi - lo }
      })
      .filter((s) => s.width > 0.26)
  }
}
function upper(L) {
  const id = String(L),
    label = ['', 'Dolphin Bay Café', 'Library and studies', 'Upper gallery'][L]
  const f = level('residence-' + L, id, label, [0, 213.22, 216.97, 220.74][L], L === 3 ? 3.08 : 3.41, {
    finish: 'stone #a49e8e',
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
    if (L > 1) upperBays(f, L, s, frontWindows, studyPanes)
    else if (s < 0) diningWing(f, frontWindows, studyPanes)
    else lifeWing(f, frontWindows, studyPanes)
    wing(f, L, s)
  }
  if (L === 1) {
    room(f, 'atrium', 'Student Center lobby', 'atrium', [-23.65, -5.64, -9.56, 5.64], {
      windows: false,
      lamps: false,
      stack: 'library',
      stair: true,
      floor: 'sealed #544f47',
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
                style: 'regular',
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
  previousRooms: new Map(
    ['n', 's'].flatMap((side) => [
      [side + '2front', side + '2hub'],
      [side + '3front', side + '3hub'],
      [side + '3rear', side + '3quiet'],
    ]),
  ),
  highlights: ['cafe', 'atrium', 'reading', 'n1lounge', 'n1wi0a', 'tower'],
  summary:
    'The upper court opens into the timber-roofed Dolphin Bay Café. A glass tower links the lawns. Three residential levels frame the upper lawn.',
  evidence:
    'School diagrams and architectural photographs guide the café, lobby, B. Alan Sugg Library and lounges. Faris and Nichols use neutral directions. Suites, lower rooms, floor connections and furnishings are approximate.',
  source: 'https://www.asmsa.org/about-us/facilities/',
  floors: [lower(-1), lower(0), upper(1), upper(2), upper(3)],
})
