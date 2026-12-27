import { glasshouseAxis } from '../upland.js'
import { shopDesign } from '../woodshop.js'
import { shopAxis, shops } from '../shops.js'
import { finish, level, room, exit, link } from './plan.js'
import { glasshouseInterior } from './workshop-garden.js'
import { hall, landing, studio, store, bay } from './workshop-bays.js'
import { staffRoom } from './workshop-rooms.js'

const procurement = 'https://ualr.edu/procurement/wp-content/uploads/sites/238/2025/07/'
const concrete = 'stone #9e9c93'
const body = { handmade: true, wall: 'plaster #d9d7cc', windows: false }
const sheet = 'https://www.asmsa.org/wp-content/uploads/2026/10/Addendum-2-ASMSA-FB-27002.pdf#page=18'

// Coordinates and elevations share the exterior model's local frames.
// For the 2025 structures, only the outer dimensions come from survey
// evidence. The walkable rooms are unoccupied, illustrative interiors.
function greenhouse() {
  const fl = level('glasshouse', '1', 'Greenhouse', 220.65, 2.87, {
    main: 'plants',
    finish: 'stone #808279',
  })
  // Use clearance beneath the low ties for the camera and jumping.
  room(fl, 'plants', 'Growing benches', 'ws-plants', [-5.805, -2.812, 5.805, 2.812], {
    ...body,
    customFloor: true,
    height: 2.271,
  })
  exit(fl, 'plants', 5.805, 0, 1.255, { id: 'main' })
  return finish({
    id: 'greenhouse',
    name: 'Greenhouse',
    short: 'Greenhouse',
    axis: glasshouseAxis,
    group: 'survey',
    site: 11,
    entry: fl.main,
    main: fl.main,
    highlights: ['plants'],
    floors: [fl],
    summary:
      'Step between the growing benches beneath a curved roof on the upper hill. This view uses the greenhouse site from 2025.',
    evidence:
      'Laser measurements guide the roof. The plants, benches and fittings are imagined. An October 2026 drawing identifies a possible new site. The move is unconfirmed.',
    source: sheet,
  })
}
function shed(i) {
  const b = shops[i],
    east = i === 1
  const names = east
    ? ['Sorting tables', 'Classroom furniture', 'Exhibit storage']
    : ['Potting supplies', 'Grounds supplies', 'Event furniture']
  const main = east ? 'furniture' : 'grounds',
    area = east ? ['sort', main, 'exhibits'] : ['pots', main, 'events']
  const id = east ? 'shop-east' : 'shop-west',
    title = east ? 'East shed' : 'West shed'
  const fl = level(
    id + '-floor',
    '1',
    title,
    b.floor,
    b.top - b.floor - (b.ridge - b.front) * b.pitch - 0.145,
    { main, finish: concrete },
  )
  const edges = [b.left, b.left + 6.1, b.left + 18.29, b.right]
  // The three numbered areas are a single open hall. Keeping the edges
  // coincident puts all three overhead doors on their measured axes.
  area.forEach((key, j) => {
    room(fl, key, names[j], 'ws-bay', [edges[j], b.front, edges[j + 1], b.back], {
      ...body,
      shed: i,
      section: j,
    })
    exit(fl, key, b.doors[j], b.front, 3.064, { id: ['main', 'center', 'end'][j] })
    if (j) link(fl, area[j - 1], key, 0, null, 'open')
  })
  return finish({
    id,
    name: title,
    short: title,
    axis: shopAxis,
    group: 'survey',
    site: null,
    entry: main,
    main,
    highlights: [main, area[2], area[0]],
    floors: [fl],
    summary: east
      ? 'Explore an imagined collection of spare desks, chairs and exhibition panels inside the east shed.'
      : 'Explore the west shed with an imagined collection of garden supplies, outdoor benches and event furniture.',
    evidence:
      'The 2025 scan places the pitched roof and three bays. The open hall, its furnishings and its use are artistic interpretations.',
    source: procurement + 'Questions-Answers-from-Bidders-07.09.2025.pdf#page=7',
  })
}

// Center and heading from the later October civil outline, C401.
// The partition proportions follow the earlier July 2025 partial plan
// (Addendum 5, page 4). The building measures 100 by 40 feet. The room
// uses, upper deck, exact door openings and furnishings are approximations.
function project() {
  const { halfWidth: x, halfDepth: d, window: windowBay } = shopDesign
  const p = -3.048,
    q = 6.096,
    loft = 2.643
  const fl = level(
    'woodshop-floor',
    '1',
    'Maintenance & Woodshop',
    (shopDesign.floor * 1200) / 3937,
    shopDesign.eave - 0.075,
    {
      main: 'studio',
      finish: 'stone #aeaba0',
    },
  )
  const add = (id, name, kind, b, settings = body) => room(fl, id, name, 'ws-' + kind, b, settings)
  add('studio', 'Woodshop', 'studio', [
    [-x, -d],
    [p, -d],
    [p, d],
    [-12.6, d],
    [-12.6, 1.44],
    [-x, 1.44],
  ])
  add('display', 'Project shelves', 'shelf', [-x, 1.44, -12.6, 3.57])
  add('materials', 'Materials', 'shelf', [-x, 3.57, -12.6, d])
  add('storage', 'Storage', 'store', [
    [p, -d],
    [loft, -d],
    [loft, -3.72],
    [q, -3.72],
    [q, 1.76],
    [4.76, 1.76],
    [4.76, d],
    [p, d],
  ])
  add('loft', 'Timber loft', 'landing', [loft, -d, q, -3.72])
  add('stock', 'Supply shelves', 'shelf', [4.76, 1.76, q, d])
  link(fl, 'studio', 'display', 1.05, [-12.6, 2.232])
  link(fl, 'studio', 'materials', 1.08, [-12.6, 5.373])
  link(fl, 'studio', 'storage', 1.208, [p, 3.782])
  link(fl, 'storage', 'loft', 0, [loft, -4.56], 'open')
  link(fl, 'storage', 'loft', 0, [4, -3.72], 'open')
  link(fl, 'storage', 'stock', 1.12, [4.76, 3.966])
  const finishOffice = { height: 2.826, windows: false, wall: 'plaster #eeeae1', floor: 'carpet #9e9588' }
  const front = (e) =>
    e.dz === 0 && e.dx > 0
      ? [{ ...windowBay, mid: windowBay.x - e.x, width: windowBay.w, columns: 1, style: 'black' }]
      : false
  const corridor = { ...finishOffice, floor: 'stone #c8c2b8', lamps: false }
  const lo = 10.585,
    hi = 12.26
  add('hall', 'Office hall', 'hall', [lo, -d, hi, d], corridor)
  add('passage', 'Shop passage', 'passage', [q, 0.097, lo, 1.76], corridor)
  const west = (id, title, kind, z0, z1, options) => {
    add(id, title, kind, [q, z0, lo, z1], { ...finishOffice, ...options })
    link(fl, 'hall', id, 1.03, [lo, id === 'planning' ? -3.562 : -2.037])
  }
  west('planning', 'Planning office', 'office', -d, -2.73, { windows: front })
  west('operations', 'Maintenance office', 'office', -2.73, 0.097)
  add('break', 'Break room', 'break', [q, 1.76, lo, d], { ...finishOffice, floor: 'stone #beb8ae' })
  link(fl, 'passage', 'break', 1.06, [7.32, 1.76])
  function east(id, title, kind, z0, z1, opening, opts) {
    add(id, title, kind, [hi, z0, x, z1], { ...finishOffice, ...opts })
    link(fl, 'hall', id, 1.025, [hi, opening])
  }
  east('meeting', 'Meeting room', 'meeting', -d, -1.92, -2.721, { windows: front })
  east('desk', 'Shared office', 'office', -1.92, 2.26, -1.174)
  east('wash', 'Washroom', 'wash', 2.26, 4.07, 2.939, { floor: 'stone #d5d5ce' })
  east('coats', 'Coat room', 'coats', 4.07, d, 5.116, { floor: 'rubber #98938b' })
  link(fl, 'hall', 'passage', 0, null, 'open')
  link(fl, 'storage', 'passage', 1.146, [q, 0.927])
  for (const { from, x: u, id, w, h } of [...shopDesign.bays, ...shopDesign.doors])
    exit(fl, from, u, -d, w, { id, clear: h, solid: id === 'main' })
  return finish({
    id: 'woodshop',
    name: 'Maintenance & Woodshop',
    short: 'Woodshop',
    group: 'project',
    site: null,
    axis: shopDesign.axis,
    entry: fl.main,
    main: fl.main,
    highlights: ['studio', 'loft', 'break', 'planning'],
    floors: [fl],
    // The earlier lot occupies this site. Return to clear ground at the
    // centre bay, facing campus, away from vehicles at the western end.
    outside: { x: -183.37, z: 19.33, yaw: 1.989, pitch: 0.164 },
    summary:
      'Preview the proposed woodworking classroom, storage bay and offices. The building’s opening is unverified.',
    evidence:
      'The 4,000 sq ft outline follows the October 2026 site plan. The July 2025 drawing guides the partitions. The later illustration guides the front doors and window. The bid schedule places an ice bin in storage and appliances in the break room. Exact positions and final finishes are estimates.',
    source: procurement + 'Maintenance-Building-Construction-IFB-ASMSA-Addenda-5-07.09.2025-PDF.pdf#page=4',
  })
}
export const workshops = [greenhouse(), shed(0), shed(1), project()]

export function workshopDetail(f, w, d, H) {
  const { kind } = f.room
  if (!kind?.startsWith('ws-')) return false
  switch (kind) {
    case 'ws-plants':
      glasshouseInterior(f)
      break
    case 'ws-bay': {
      const b = shops[f.room.shed]
      if (!f.room.section) hall(f.at((b.left + b.right) * 0.5 - f.room.x, 0), b, f.room.shed)
      bay(f, w, d)
      break
    }
    case 'ws-studio':
      hall(f.at(-4.572 - f.room.x, 0))
      studio(f, w, d)
      break
    case 'ws-store':
      store(f, w, d)
      break
    case 'ws-landing':
      landing(f, w, d)
      break
    default:
      return staffRoom(f, w, d, H)
  }
  return true
}
