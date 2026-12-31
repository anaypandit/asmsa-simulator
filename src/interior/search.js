import { directory } from './catalog.js'

// Search across common campus names without assigning Faris or Nichols
// to a particular wing. Their sides are not verified.
const buildingNames = {
  'student-center': 'residence halls residential life student centre',
  cic: 'innovation creativity complex',
  auditorium: 'chapel sanctuary',
  administration: 'campus admin cab',
  'academic-building': 'academics',
  'hospital-steps': 'old main st joseph hospital st josephs rlb',
  'pine-wing': 'former st joseph hospital st josephs',
  'cedar-wing': 'former st joseph hospital st josephs',
  wellness: 'alumni hall health fitness center',
  woodshop: 'maintenance woodworking facilities wood shop',
}
const related = {
  cafe: 'cafeteria dining meal breakfast lunch dinner dining hall dolphin bay',
  servery: 'buffet dining service salad bar serving line',
  'sc-pantry': 'kitchen dry food storage',
  bedroom: 'dorm dormitory bedroom double suite dorm room',
  double: 'dorm dormitory bedroom double suite residence hall',
  lounge: 'common room',
  bath: 'washroom bathroom restroom',
  bathSuite: 'washroom bathroom restroom',
  'wc-bath': 'bathroom restroom',
  'ws-wash': 'bathroom restroom',
  tower: 'elevator lift',
  towerBay: 'window bay',
  libraryAnnex: 'library stacks books research reading',
  library: 'book stacks reading',
  supportShop: 'support supplies',
  'ag-plant': 'basement service equipment',
  linen: 'housekeeping laundry',
  'ag-wash': 'restroom toilets bathroom washroom',
  'admin-wash': 'restroom toilets bathroom washroom',
  'admin-lift': 'elevator lift',
  'admin-board': 'meeting boardroom',
  'admin-welcome': 'entrance reception',
  'admin-admissions': 'admissions interview',
  'admin-front': 'entrance street',
  'ag-stock': 'supply closet',
  'ag-elevator': 'lift elevator',
  'ag-entry': 'entrance front door',
  'ag-pantry': 'kitchen breakroom',
  theater: 'theatre movie cinema',
  music: 'orchestra wind ensemble band instruments piano music rehearsal',
  maker: 'makerspace workshop robotics robots',
  dspace: 'dspace',
  helpDesk: 'information technology technical support it suite helpdesk',
  oaklawn: 'oak lawn event hall conference concert community center',
  glassTower: 'atrium stairs stairwell',
  union: 'lounge ping pong pool tables billiards table tennis games student union',
  games: 'foosball air hockey student union',
  'wc-exercise': 'exercise fitness yoga studio',
  'wc-gym':
    'gym fitness exercise equipment dumbbells weights bench press rowing treadmill elliptical foosball air hockey',
  'wc-lobby': 'welcome ping pong table tennis',
  'wc-esports': 'gaming e sports',
  'wc-stream': 'broadcast podcast streaming',
  'ws-plants': 'garden plants',
  'hist-twin': 'dorm dormitory bedroom',
  'hist-dining': 'cafeteria dining hall',
  'hist-booths': 'cafeteria dining hall',
  'hist-lift': 'elevator',
  'hist-landing': 'stairs',
  art: 'painting visual arts',
  ceramics: 'pottery clay',
  health: 'health nurse infirmary',
  vault: 'chapel nave',
  reading: 'study',
  techLobby: 'fredinburg technology centre',
  clubs: 'clubs student activities',
  computer: 'computers technology programming',
}
const normal = (s) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
// A course is assigned to the Maintenance Shop but its exact building is
// not established. Show the related areas together with the evidence.
export function shopCourse(query) {
  return /^(modern design( maintenance shop)?|maintenance shop modern design)$/.test(normal(query))
}
let index
function indexed() {
  if (index) return index
  index = []
  for (const b of directory) {
    const building = normal(
      [
        b.name,
        b.short,
        b.id,
        buildingNames[b.id],
        b.group === 'history' ? 'history historical former' : '',
      ].join(' '),
    )
    for (const { room: r, floor: f } of b.rooms.values()) {
      const name = normal(r.name)
      const aliases = r.aliases?.map(normal)
      const tags = normal(
        [
          r.keywords,
          aliases?.join(' '),
          r.sections?.map((section) => section.keywords).join(' '),
          related[r.kind],
          related[r.selig],
          r.id === 'fabrication'
            ? 'photo photography design camera'
            : r.id === 'digital'
              ? 'digital photography graphic design'
              : '',
          r.kind === 'libraryAnnex'
            ? r.id === 'n2rear'
              ? 'sugg library magazines periodicals cart checkout returns scanner'
              : 'sugg library computers'
            : '',
          r.id === 'studio-1' ? 'dumbbells exercise balls rack' : '',
          r.id === 'pine-lobby' ? 'student exhibits art gallery display reception' : '',
          r.kind === 'hub' && f.label === '3' ? 'vending machine snacks drinks' : '',
          r.kind === 'bedroom' ? 'faris hall nichols hall' : '',
          r.stair ? 'stairs stairwell' : '',
        ].join(' '),
      )
      const other = normal([building, 'floor', f.label, 'level', f.label, f.name].join(' '))
      const combined = [name, tags, other].join(' ')
      index.push({
        b,
        r,
        f,
        name,
        aliases,
        tags,
        building,
        combined,
        short: normal(b.short),
        full: normal(b.name),
      })
    }
  }
  return index
}
export function findRooms(query) {
  const wanted = normal(query)
  if (!wanted) return []
  const words = wanted.split(' ')
  const found = new Map()
  for (const { b, f, r, name, aliases, tags, building, combined, short, full } of indexed()) {
    if (!words.every((word) => combined.includes(word))) continue
    const key = b.id + '/' + f.id + '/' + name
    const group = found.get(key)
    // Use exact room numbers ahead of partial matches (209 and 2209).
    // A named area with no verified orientation points to its parent hall.
    const section = r.sections?.find(({ keywords }) =>
      words.some((word) => word !== 'room' && normal(keywords).split(' ').includes(word)),
    )
    const code = r.classCode?.toLowerCase()
    const entry = r.id === b.entry
    const match =
      (entry && (short === wanted || full === wanted)) ||
      (code && (wanted === code || wanted === 'room ' + code))
        ? -1
        : name === wanted || aliases?.includes(wanted)
          ? 0
          : entry && building.includes(wanted)
            ? 1
            : words.every((w) => name.includes(w))
              ? 2
              : words.every((w) => name.includes(w) || tags.includes(w))
                ? 3
                : 4
    // A full course name from the timetable should beat a partial
    // historical room name, especially when I or II specifies a class.
    const phrase = match === 3 && words.length > 1 && (' ' + tags + ' ').includes(' ' + wanted + ' ')
    const score =
      match * 10 -
      (phrase ? (r.classSource ? 8 : 3) : 0) +
      (entry ? 0 : b.highlights.includes(r.id) ? 1 : 2) +
      (b.group === 'history' ? 4 : b.group === 'project' ? 3 : 0)
    // Prefer the highlighted example even if another room on this
    // level shares its name and happens to appear first in the plan.
    if (group && group.score <= score) group.total++
    else found.set(key, { r, b, f, score, section: section?.name, total: (group?.total || 0) + 1 })
  }
  return [...found.values()].sort((a, b) => a.score - b.score)
}
