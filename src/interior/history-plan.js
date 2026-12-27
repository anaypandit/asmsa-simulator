import { level, room, exit, link } from './plan.js'
import { streetRooms, courtRooms, mainRedirects, pineRow, pineRedirects } from './history-rows.js'
import { cedarFloor, cedarRedirects } from './history-cedar-plan.js'
import { half } from './model.js'
import { frontWindows, galleryWindows, pineWindows, pineBridge, cedarWindows } from './history-windows.js'
import { legacyAxis, pineAxis, cedarAxis } from '../layout.js'

// Terracon's 2025 building descriptions and historical floor sketches.
// The site survey supplies the outer coordinates. Interior partitions,
// furniture, floor heights and cross-wing transitions are interpretations.
// No room assignments, restricted service spaces or roof routes are used.
const report =
  'https://www.hotspringsar.gov/DocumentCenter/View/28032/St-Joseph-Hospital-ABCA-Rev-122225-DRAFT?bidId=#page='
// Finish families from the assessment and photo log. These are
// representative colours, without a measured finish schedule.
function finishWall(slug, kind, level) {
  if (slug === 'cedar') return kind === 'patient' ? 'plaster #ebeeea' : 'plaster #e7e4d5'
  if (slug === 'pine') return kind === 'hall' ? 'plaster #e5e2d7' : 'plaster #eee8da'
  if (kind === 'twin')
    return (
      'plaster ' + ['#e7e4d1', '#dbe6e1', '#ede3d7', '#e5e0da', '#dfebdf', '#dee8e9', '#eadadd'][level - 1]
    )
  if (kind === 'classroom' || kind === 'study') return 'plaster #dbe3d9'
  return 'plaster #ede4d1'
}
const stone = 'stone #bfb29c'
const carpet = 'carpet #967d69'
const tile = 'tile #ece3cf'
const roomId = (L, key) => 'l' + L + '-' + key

// Each space is furnished facing its corridor. A local negative-z wall
// looks away from the hall. Its windows track the exterior bay rhythm.
function outer(a, low = 0.909, head = 2.591, spacing = 4.356) {
  return (e, start, end) => {
    if (Math.cos(a) * e.dx - Math.sin(a) * e.dz < 0.99) return false
    const w = end - start
    const count = Math.max(1, Math.round(w / spacing))
    return Array.from({ length: count }, (_, i) => ({
      mid: (w * (i + 0.5)) / count,
      width: Math.min(1.828, w / count - 0.45),
      style: 'warm',
      base: low,
      head,
      columns: 2,
      rails: [low + (head - low) * 0.556],
    }))
  }
}
function diagram(slug, L, title, main, base, height) {
  const key = (k) => roomId(L, k)
  const f = level(slug + '-history-' + L, String(L), title, base, height, {
    main: key(main),
    finish: stone,
  })
  const add = (id, name, kind, bounds, angle = 0, opts = {}) =>
    room(f, key(id), name, 'hist-' + kind, bounds, {
      angle,
      era: L,
      building: slug,
      wall: finishWall(slug, kind, L),
      windows: false,
      ...opts,
    })
  const join = (a, b, width = 1.068, at = null, style) => link(f, key(a), key(b), width, at, style)
  const open = (a, b) => join(a, b, 0, null, 'open')
  const transfer = (from, x, z, w, target, room, label) =>
    exit(f, key(from), x, z, w, {
      route: target + '/' + key(room),
      label,
      id: from + '-' + target,
    })
  return { f, key, add, join, open, transfer }
}
function span(a, b, count, fn) {
  const w = (b - a) / count
  for (let i = 0; i < count; i++) fn(a + w * i, a + w * (i + 1), i)
}

const office = ['Office', 'office'],
  study = ['Study room', 'study']
const wash = ['Washroom', 'wash'],
  linen = ['Laundry', 'laundry']
const stores = ['Storage', 'stores'],
  sitting = ['Lounge', 'sitting']
const levelNames = [
  '',
  'Front entry and classrooms',
  'Activity rooms',
  'Dining and student mail',
  'Library',
  'Music and photography',
  'Former residences',
  'Upper floor',
]
const baseMain = [0, 196.25, 200.18, 203.397, 206.614, 209.831, 213.048, 216.265]

function mainLevel(L) {
  const low = L === 1,
    last = L === 7
  const feature = ['', 'entry', 'movement', 'mail', 'library', 'music', 'front-suite', 'front-suite'][L]
  const { f, key, add, join, open, transfer } = diagram(
    'main',
    L,
    levelNames[L],
    feature,
    baseMain[L],
    low ? 3.634 : 2.937,
  )
  const x0 = -1.46,
    x1 = 1.39,
    frontage = frontWindows(L)
  const windows = (angle, w) => outer(angle, low ? 1.78 : 1.067, low ? 3.463 : 2.757, w)
  // The long Whittington-facing block has a single cross-campus spine.
  function walk(id, name, z0, z1) {
    add(id, name, 'hall', [x0, z0, x1, z1], 0, {
      lamps: false,
      windows: (e) => (Math.abs(e.dx) > 0.99 ? 'regular' : false),
    })
  }
  walk('north', 'Cedar hall', -46.75, -15.94)
  walk('cross', 'Central hall', -15.94, 6.44)
  walk('south', 'Pine hall', 6.44, 45.84)
  open('north', 'cross')
  open('cross', 'south')
  const corridor = (z) => (z < -15.94 ? 'north' : z > 6.44 ? 'south' : 'cross')
  function onHall(id, program, edge, z0, z1, settings = {}) {
    const front = edge > 0,
      a = front ? -half : half
    const [label, kind] = program
    const floors = { study: carpet, twin: tile, sitting: carpet, wash: tile, office: carpet, laundry: tile }
    const bounds = front ? [x1, z0, edge, z1] : [edge, z0, x0, z1]
    const { outline, ...options } = settings
    add(id, label, kind, outline ?? bounds, a, {
      windows: kind === 'stair' ? false : front ? frontage : windows(a, 3.928),
      floor: floors[kind],
      ...options,
    })
    const inset = options.recess ? -options.recess * Math.min(0.51, (z1 - z0) * 0.105) : 0
    const mid = (z0 + z1) * 0.5 + inset
    join(
      corridor(mid),
      id,
      kind === 'sitting' ? 2.912 : kind === 'pass' ? 2.33 : 1.083,
      [front ? x1 : x0, mid],
      kind === 'sitting' ? 'arch' : kind === 'pass' ? 'open' : 'door',
    )
  }
  streetRooms(L, onHall)
  if (low) {
    add('entry', 'Front entry', 'entry', [x1, -4.434, 8.71, 3.228], -half, {
      windows: frontage,
      lamps: false,
      ceiling: 'plaster #f4ebd8',
    })
    join('entry', 'cross', 3.751, [x1, -0.604], 'arch')
    exit(f, key('entry'), 8.71, -0.604, 2.03, { id: 'front', clear: 2.378 })
  }
  courtRooms(L, onHall)
  if (low) {
    // On the first-floor drawing the lab is between two computer
    // science classrooms. Keep the three rooms distinct. Their rear
    // wall and the depth of the low infill are less certain.
    onHall('lab-office', ['Lab passage', 'pass'], -6.08, 6.44, 10.13, { windows: false })
    onHall('lab-lobby', ['Lab lobby', 'pass'], -6.08, 10.13, 17.99, { windows: false })
    onHall('reading', study, -6.08, 17.99, 21.26, { windows: false })
    onHall('court-bay-0', ['Study passage', 'pass'], -6.56, 21.26, 26.61, { windows: false })
    onHall('court-bay-1', office, -6.56, 26.61, 30.03)
    onHall('court-bay-2', office, -6.56, 30.03, 33.07)
    add('cse-east', 'Computer science classroom', 'classroom', [-14.118, 6.44, -6.08, 11.94], 0, {
      floor: carpet,
    })
    add('computer', 'Computer lab', 'computer', [-16.162, 11.94, -6.08, 21.26], half, { floor: carpet })
    add('cse-west', 'Computer science classroom', 'classroom', [-16.162, 21.26, -6.56, 26.61], 0, {
      floor: carpet,
    })
    join('lab-office', 'cse-east', 1.142, [-6.08, 8.64])
    join('computer', 'lab-lobby', 1.661, [-6.08, 15.456])
    join('cse-west', 'court-bay-0', 1.22, [-6.56, 23.648])
    span(33.07, 45.84, 3, (lo, hi, i) => onHall('court-end-' + i, stores, -6.91, lo, hi))
    add('annex', 'Former lab store', 'stores', [-12.952, 37.18, -6.91, 45.695], half)
    join('court-end-1', 'annex', 1.045, [-6.91, 39.53])
  } else if (L >= 3) {
    onHall('pine-link', ['Pine passage', 'pass'], -6.91, 33.07, 38.458, { windows: false })
    transfer('pine-link', -6.91, 35.8, 2.074, 'pine-wing', 'bridge', 'View Pine Wing')
  }
  add('tower', 'South landing', 'landing', [-5.91, 45.84, 1.78, 48.92], Math.PI)
  join('tower', 'south', 1.619, [0, 45.84], 'arch')

  // The deep cross-wing holds different common spaces on each floor.
  const rear = last ? -11.68 : L === 4 ? -11.05 : -27.62
  add('rear', 'Rear hall', 'hall', [rear, -3.02, x0, 0.092], half, { lamps: false })
  open('rear', 'cross')
  onHall('lift', ['Lift lobby', 'lift'], -6.08, -8.04, -3.02, { windows: false })
  onHall(
    'side',
    low ? ['Telephone alcove', 'phones'] : L === 3 ? sitting : L >= 4 && L <= 6 ? linen : study,
    -6.08,
    -15.94,
    -8.04,
    { windows: false },
  )
  if (last) {
    add('small', 'Upper study', 'study', [-11.68, -8.04, -6.08, -3.02])
    add('loft', 'Archive room', 'stores', [-13.782, -15.94, -6.08, -8.04])
    join('small', 'rear')
    join('small', 'loft')
    add('head', 'Common room', 'sitting', [-11.68, 0.092, x0, 6.44], Math.PI, { floor: carpet })
    join('rear', 'head', 1.536)
    return f
  }
  if (L === 4) {
    // The open library crosses the central spine on the fourth-floor
    // diagram. The gallery continues *through* it toward the west.
    add('library', 'Former library', 'library', [-27.62, -15.94, rear, 6.44], half, {
      floor: carpet,
      windows: windows(Math.PI, 3.998),
    })
    join('rear', 'library', 2.528, null, 'arch')
    add('wing-0', 'Library study', 'study', [rear, 0.092, x0, 6.44], Math.PI, {
      floor: carpet,
      windows: windows(Math.PI, 4.38),
    })
    join('rear', 'wing-0', 1.219)
    add('wing-2', 'Library supplies', 'stores', [rear, -15.94, -6.08, -8.04])
    add('cedar-link', 'Reading alcove', 'pass', [rear, -8.04, -6.08, -3.02], 0, { floor: carpet })
    join('wing-2', 'cedar-link')
    open('cedar-link', 'rear')
  } else {
    add('cedar-link', 'Cedar passage', 'pass', [-27.62, -15.94, -22.24, -3.02])
    open('cedar-link', 'rear')
    if (L === 1) transfer('cedar-link', -23.96, -15.94, 1.659, 'cedar-wing', 'court', 'View Cedar Wing')
    const [id, title, kind] = [
      null,
      ['commons', 'Waiting hall', 'sitting'],
      ['movement', 'Tumbling mat room', 'gym'],
      ['mail', 'Student mail room', 'mail'],
      null,
      ['music', 'Music complex', 'music'],
      ['department', 'Maintenance department', 'archive'],
    ][L]
    add(id, title, kind, [-22.24, -15.94, -6.08, -3.02], 0, {
      floor:
        kind === 'gym' ? 'rubber #727675' : ['sitting', 'library', 'music'].includes(kind) ? carpet : tile,
      windows: L === 6 ? outer(0) : false,
    })
    join(id, 'rear', 2.072, null, 'arch')
    const southUses = [
      null,
      [office, study, ['Reception office', 'office']],
      [['Music room', 'music'], ['Weight room', 'gym'], wash],
      [['Red Room', 'red'], study, wash],
      null,
      [['Art and photography', 'art'], ['Practice room', 'music'], study],
      [stores, office, sitting],
    ][L]
    const southEdges = [-27.62, -18.94, -9.166, x0]
    southUses.forEach(([name, kind], i) => {
      const u = southEdges[i],
        v = southEdges[i + 1]
      add('wing-' + i, name, kind, [u, 0.092, v, 6.44], Math.PI, {
        windows: kind === 'wash' ? false : windows(Math.PI, 4.38),
        floor: kind === 'wash' ? tile : kind === 'gym' ? 'rubber #778080' : carpet,
      })
      join('rear', 'wing-' + i, 1.224)
    })
    if (L === 6) return f
  }
  add('west', 'West gallery', 'hall', [-30.58, -7.82, -27.62, 6.44], 0, { lamps: false })
  if (L === 4) join('west', 'library', 2.379, [-27.62, -4.75], 'arch')
  else open('rear', 'west')
  const [rearCode, rearTitle, rearKind] = [
    null,
    ['store', 'Former hospital stores', 'stores'],
    ['workshop', 'Former woodshop', 'craft'],
    ['service', 'Dining office', 'office'],
    ['office', 'Library office', 'office'],
    ['photo', 'Photography classroom', 'art'],
  ][L]
  if (L === 4) {
    add('west-supply', 'Library storeroom', 'stores', [-36.82, -7.82, -30.58, -2.438], half, {
      windows: outer(half),
    })
    join('west-supply', 'west')
  }
  add(rearCode, rearTitle, rearKind, [-36.82, L === 4 ? -2.438 : -7.82, -30.58, 6.44], half, {
    windows: outer(half),
  })
  join('west', rearCode, 1.428)
  if (L >= 2 && L <= 4) {
    const [tail, name, use] =
      L === 2
        ? ['food', 'Cafeteria stores', 'pantry']
        : L === 3
          ? ['dining', 'Dining room', 'dining']
          : ['stack', 'Library storage', 'archive']
    add(
      tail,
      name,
      use,
      [
        [-36.82, 6.44],
        [-27.62, 6.44],
        [-27.62, 33.53],
        [-36.82, 36.7],
      ],
      Math.PI,
      { windows: galleryWindows(L), lamps: false, floor: L === 3 ? tile : stone },
    )
    open('west', tail)
    if (L < 4)
      transfer(tail, -32.22, 35.115, 1.942, 'pine-wing', L === 2 ? 'pantry' : 'cafeteria', 'View Pine Wing')
  }
  return f
}

const pineHeights = [0, 0, 199.493, 202.78, 206.231, 209.452, 212.699, 215.941]
const pineNames = [
  '',
  '',
  'Cafeteria stores',
  'Cafeteria',
  'Residence hall and lounge',
  'Residence hall',
  'Residence hall and study',
  'Upper residence hall',
]
function pineLevel(L) {
  const main = L === 2 ? 'pantry' : L === 3 ? 'cafeteria' : 'lounge'
  const { f, add, join, open, transfer } = diagram(
    'pine',
    L,
    pineNames[L],
    main,
    pineHeights[L],
    L === 3 ? 3.067 : 2.965,
  )
  const a = -15.12,
    b = 21.97,
    z0 = L < 4 ? -2.04 : L === 4 ? -1.09 : -1.51,
    z1 = L < 4 ? 1.76 : L === 4 ? 0.58 : 0.954
  const lower = L < 4
  const ribbon = pineWindows(L)
  add('hall', 'Pine hall', 'hall', [a, z0, b, z1], -half, {
    lamps: false,
    floor: lower ? stone : 'tile #bbb6a8',
  })
  add('bridge', 'Glazed passage', 'pass', [b, -2.04, 31.41, 1.76], -half, { windows: pineBridge })
  open('hall', 'bridge')
  if (L >= 3)
    transfer('bridge', 31.41, -0.14, 2.074, 'hospital-steps', 'pine-link', 'View the main building')
  add('landing', 'West stairs', 'stair', [-18.6, -1.43, a, 7.51], half, {
    lamps: false,
    stair: true,
    stack: 'former west',
  })
  join('hall', 'landing', 1.621, [a, 0.164], 'arch')
  add('lift', 'Floor gallery', 'lift', [-21.76, -0.19, -18.6, 7.56], half)
  join('landing', 'lift', 1.323, [-18.6, 1.143])
  function row(id, program, left, right, s, style = 'door', settings = {}) {
    const [name, kind] = program
    const z = s < 0 ? [lower ? -9.52 : -8.833, z0] : [z1, lower ? 6.514 : 7.29]
    add(id, name, kind, [left, z[0], right, z[1]], s < 0 ? 0 : Math.PI, {
      windows: ribbon,
      ...settings,
      lamps: kind !== 'booths',
      floor: kind === 'twin' ? 'tile #d2d2c6' : kind === 'sitting' || kind === 'study' ? carpet : stone,
    })
    const mid = (left + right) / 2
    const offset = settings.paired * s * ((right - left) / 2 - 0.823)
    const at = settings.paired ? [mid + offset, s < 0 ? z0 : z1] : null
    join('hall', id, style === 'door' ? 1.093 : 2.19, at, style)
  }
  if (L === 2) {
    row('dry', ['Dry storage', 'pantry'], a, 1.126, -1)
    row('pantry', ['Cafeteria stores', 'pantry'], 1.126, b, -1, 'arch')
    row('stock', ['Linen storage', 'linen'], a, -3.42, 1)
    row('work', ['Sorting room', 'craft'], -3.42, 10.47, 1)
    row('clerical', ['Office', 'office'], 10.47, b, 1)
    transfer('pantry', 8.071, -9.52, 1.94, 'hospital-steps', 'food', 'View the rear gallery')
  } else if (L === 3) {
    row('prep', ['Kitchen', 'kitchen'], a, -1.561, -1)
    row('cafeteria', ['Cafeteria', 'servery'], -1.561, b, -1, 'open')
    row('booths', ['Window tables', 'booths'], a, b, 1, 'open')
    transfer('cafeteria', 8.071, -9.52, 1.941, 'hospital-steps', 'dining', 'View the dining room')
  } else pineRow(L, row)
  return f
}

const cedarTitles = [
  '',
  'Garage',
  'Offices and classrooms',
  'City records',
  'Former medical floor',
  'Upper rooms',
  'Upper gallery',
]
function cedarLevel(L) {
  const main = ['', 'garage', 'class', 'records', 'ward', 'clinic', 'loft'][L]
  const { f, add, join, open, transfer } = diagram(
    'cedar',
    L,
    cedarTitles[L],
    main,
    195.314 + 3.49 * (L - 1),
    3.112,
  )
  const a = -11.47,
    b = 12.96,
    z1 = 17.35,
    windows = cedarWindows(L, f.base)
  if (L === 6) {
    // The sixth sheet is largely an open roof. Keep the visit inside
    // the stepped-up enclosed portion on the south half of the block.
    add('loft', 'Former service loft', 'loft', [a, 1.18, 6.061, z1], 0, {
      windows: outer(0),
      floor: 'stone #9e9688',
      lamps: false,
      ceiling: 'plaster #ddd7c9',
    })
    add('hall', 'Upper gallery', 'hall', [6.061, 1.18, 8.881, z1], 0, { lamps: false })
    add('lift', 'Floor gallery', 'lift', [8.881, 1.18, b, 7.84], -half)
    add('archive', 'Store room', 'stores', [8.881, 7.84, b, z1], -half)
    join('loft', 'hall', 1.646)
    join('hall', 'lift')
    join('hall', 'archive')
    return f
  }
  add('lift', 'Tower landing', 'lift', [-14.38, -12.14, a, -4.19], half)
  cedarFloor(L, { add, join, open, transfer }, windows)
  return f
}
const historicalNote =
  'ASMSA vacated the city-owned complex in May 2025. Demolition is planned. This reconstruction combines several periods.'
const levels = (a, n, fn) => Array.from({ length: n }, (_, i) => fn(a + i))
export function plans() {
  return [
    {
      id: 'hospital-steps',
      previousRooms: mainRedirects(),
      site: 10,
      name: 'Former Residential Life Building',
      short: 'Former RLB',
      axis: legacyAxis,
      floors: levels(1, 7, mainLevel),
      entry: 'l1-entry',
      highlights: [
        'l1-entry',
        'l1-computer',
        'l2-movement',
        'l3-mail',
        'l3-dining',
        'l4-library',
        'l5-music',
      ],
      summary:
        'The former St. Joseph’s Hospital later housed ASMSA. Visit seven levels, including the computer lab, dining room, student mail room and library.',
      evidence:
        'Historic floor diagrams guide the shared spaces. Furnishings and private rooms are illustrative. ' +
        historicalNote,
      source: report + '182',
    },
    {
      id: 'pine-wing',
      previousRooms: pineRedirects,
      site: 6,
      name: 'Pine Street Wing',
      short: 'Pine Wing',
      axis: pineAxis,
      floors: levels(2, 6, pineLevel),
      entry: 'l3-cafeteria',
      highlights: ['l3-cafeteria', 'l3-booths', 'l3-bridge', 'l2-pantry', 'l4-lounge', 'l5-street-0'],
      summary:
        'Explore the former cafeteria, glazed passage and residence halls on six levels. Floor labels begin at 2 to match the historical drawings.',
      evidence:
        'The outer bays follow survey data. The interiors and generic residence rooms are approximate. ' +
        historicalNote,
      source: report + '184',
    },
    {
      id: 'cedar-wing',
      previousRooms: cedarRedirects,
      site: 7,
      name: 'Cedar Street Wing',
      short: 'Cedar Wing',
      axis: cedarAxis,
      floors: levels(1, 6, cedarLevel),
      entry: 'l1-garage',
      highlights: ['l1-garage', 'l1-office', 'l2-class', 'l3-records', 'l4-ward', 'l5-clinic', 'l6-loft'],
      summary:
        'Explore the former garage, records storage and medical spaces. The upper level shows only the enclosed portion of the roof.',
      evidence:
        'The room proportions and period objects are interpretations of the city’s published assessment. ' +
        historicalNote,
      source: report + '185',
    },
  ]
}
