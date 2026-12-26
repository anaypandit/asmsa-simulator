import { academicAxis } from '../layout.js'
import { exit, finish, level, link, room } from './plan.js'
import { half } from './model.js'

// Broad subject groupings come from the school's 2024 sketches.
// Keep staff assignments out of the model. The 2025 plans supersede
// the earlier office layout on level one.
const subjects = [
  ['Academic commons'],
  [
    'Biology and chemistry',
    [
      ['biology', 'Biology lab'],
      ['biology', 'Life sciences'],
      ['biology', 'Biology research lab'],
      ['office', 'Research workroom'],
      ['study', 'Science commons'],
      ['meeting', 'Science seminar'],
      ['chemistry', 'General chemistry'],
      ['chemistry', 'Advanced chemistry'],
      ['chemistry', 'Chemistry lab'],
      ['lounge', 'Student lounge'],
    ],
  ],
  [
    'Humanities',
    [
      ['language', 'Spanish classroom'],
      ['classroom', 'World history'],
      ['classroom', 'American studies'],
      ['classroom', 'Humanities'],
      ['reading', 'Reading room'],
      ['language', 'Languages'],
      ['classroom', 'English composition'],
      ['classroom', 'English seminar'],
      ['classroom', 'Composition studio'],
      ['drama', 'Drama studio'],
    ],
  ],
  [
    'Science and engineering',
    [
      ['classroom', 'Geoscience classroom'],
      ['geology', 'Geology lab'],
      ['meeting', 'Science seminar'],
      ['engineering', 'Engineering and physics'],
      ['study', 'Research commons'],
      ['physics', 'Physical science'],
      ['physics', 'Physics lab'],
      ['classroom', 'Physics classroom'],
      ['office', 'Research offices'],
      ['classroom', 'Environmental science'],
    ],
  ],
  [
    'Mathematics',
    [
      ['office', 'Faculty offices'],
      ['math', 'Mathematics'],
      ['office', 'Math workroom'],
      ['meeting', 'Teaching seminar'],
      ['lounge', 'Student lounge'],
      ['math', 'Calculus'],
      ['meeting', 'Seminar room'],
      ['math', 'Applied math'],
      ['computer', 'Math computer lab'],
      ['math', 'Mathematics classroom'],
    ],
  ],
]
const wet = { floor: 'tile #c2b898', wall: 'plaster #92aba6' }
const studio = { floor: 'stone #a39d92' }
function academicPanes(L) {
  return (edge, start, end) => {
    const w = end - start,
      specs = []
    // Project the exterior's paired strips and continuous top-storey
    // clerestories onto this section of wall, including the two offsets.
    const near = Math.abs(edge.dx) > 0.5
    const groups = near
      ? [
          [-21.317, -14.711],
          [-14.039, -7.106],
          [-6.332, 0.194],
          [2.456, 8.429],
          [9.237, 16.365],
          [17.142, 23.523],
        ]
      : edge.x > 20
        ? [
            [-10.977, -3.934],
            [-0.711, 6.358],
          ]
        : edge.x < -20
          ? [
              [-5.971, 1.022],
              [4.236, 11.221],
            ]
          : []
    const coord = (t) => (near ? (t - edge.x) / edge.dx - start : (t - edge.z) / edge.dz - start)
    for (const [a, b] of groups) {
      if (L === 5) {
        const lo = Math.max(0.137, Math.min(coord(a), coord(b))),
          hi = Math.min(w - 0.137, Math.max(coord(a), coord(b)))
        if (hi - lo > 0.46)
          specs.push({
            mid: (lo + hi) / 2,
            width: hi - lo,
            base: 1.012,
            head: 2.798,
            columns: Math.max(1, Math.round((hi - lo) / 1.37)),
            style: 'black',
            rails: [],
          })
      } else
        for (const t of [a + 0.3, b - 0.3]) {
          const mid = coord(t)
          if (mid > 0.259 && mid < w - 0.259)
            specs.push({ mid, width: 0.546, base: 0.168, head: 3.043, style: 'black', rails: [1.617] })
        }
    }
    return specs
  }
}
// ASMSA-FB-25-005 sheets A001/A100/A101. Register the two 65 ft deep
// wings and the long dimension of 156 ft against the modeled shell.
// Coordinates are partition centrelines in local metres. Close offsets,
// small closets and chamfers are resolved in larger usable spaces.
const record = 195.52
const rise = [-4.2672, 0, 4.572, 8.636, 12.7, 16.764]
const vinyl = 'vinyl #aaa496',
  grey = 'carpet #85817d',
  bath = 'tile #dbd8cc'

function stair(f, L, east) {
  const id = (east ? 'east-stair' : 'landing') + L
  room(
    f,
    id,
    east ? 'East stair' : 'West stair',
    'landing',
    east ? [9.18, -5.83, 14.97, -3.27] : [-14.04, -0.82, -8.63, 1.71],
    {
      windows: false,
      stair: true,
      east,
      stack: east ? 'academic-east' : 'academic-west',
      lamps: false,
      floor: vinyl,
      wall: 'plaster #ede8dc',
      ceiling: 'plaster #eae5d9',
    },
  )
  return id
}
// The east stair continues down below the main floor. A much
// coarser earlier drawing gives the extent of a partial basement.
// Group its support areas into generic work and storage spaces.
function basement() {
  const f = level('academic-basement', 'B', 'Lower level', record + rise[0], 3.48, {
    main: 'east-stair0',
    finish: 'sealed #98958a',
  })
  const opts = { windows: false }
  const hall = 'lower-east'
  room(f, hall, 'Lower hall', 'corridor', [1.15, -3.27, 22.61, -1.29], opts)
  link(f, hall, stair(f, 0, true), 1.044, [9.967, -3.27], 'frame')
  room(f, 'lower-recess', 'Lift recess', 'ag-elevator', [-1.56, -7.25, 1.15, 1.71], {
    ...opts,
    lamps: false,
  })
  link(f, 'lower-recess', hall, 0, null, 'open')
  room(f, 'lower-supply', 'Supplies', 'archive', [1.15, -12.22, 9.18, -3.27], opts)
  link(f, hall, 'lower-supply', 1.358, [6.528, -3.27])
  room(f, 'lower-stores', 'Storage', 'supportShop', [14.97, -12.22, 22.61, -3.27], opts)
  link(f, hall, 'lower-stores', 1.566, [19.341, -3.27])
  room(f, 'lower-turn', 'Workroom passage', 'corridor', [22.61, -12.22, 24.88, 7.67], opts)
  link(f, hall, 'lower-turn', 0, null, 'open')
  room(f, 'lower-stock', 'Storeroom', 'ag-stock', [9.18, -12.22, 14.97, -5.83], { ...opts, angle: half })
  link(f, 'lower-stores', 'lower-stock', 1.296, [14.97, -11.424])
  room(f, 'lower-service', 'Service area', 'supportShop', [1.15, -1.29, 13.31, 7.67], {
    ...opts,
    angle: Math.PI,
  })
  room(f, 'lower-work', 'Workroom', 'supportShop', [13.31, -1.29, 22.61, 7.67], { ...opts, angle: Math.PI })
  link(f, hall, 'lower-service', 1.861)
  link(f, 'lower-turn', 'lower-work', 1.443, [22.61, 0.141])
  link(f, 'lower-work', 'lower-service', 1.438, [13.31, -0.24])
  return f
}
function core(f, L) {
  const lower = L === 1,
    front = lower ? 'entry' : 'lift' + L,
    mid = 'crossing' + L
  const west = 'west' + L,
    east = 'east' + L
  const cross = { windows: false, lamps: false }
  const wing = { windows: academicPanes(L) }
  // The main lobby sits south of the lift bank. There are two parallel
  // corridors, at different offsets in their respective wings.
  room(
    f,
    front,
    lower ? 'Academic entrance' : 'Floor lobby',
    'academicLobby',
    lower
      ? [
          [-6.68, 1.71],
          [1.15, 1.71],
          [1.15, 11.11],
          [-1.08, 11.11],
          [-1.08, 9.96],
          [-4.45, 9.96],
          [-4.45, 11.11],
          [-6.68, 11.11],
        ]
      : [-6.68, 1.71, 1.15, 12.55],
    {
      windows: lower
        ? (e) => (e.dx < -0.99 ? 'curtain' : false)
        : (e, a, b) => (e.z > 12 ? wing.windows(e, a, b) : false),
      lamps: false,
      floor: vinyl,
    },
  )
  if (lower) {
    room(f, 'vestibule', 'Glass vestibule', 'ag-entry', [-4.45, 9.96, -1.08, 12.55], {
      windows: 'curtain',
      floor: 'rubber #464941',
    })
    exit(f, 'vestibule', -2.76, 12.55, 2.24)
    link(f, front, 'vestibule', 1.826, [-2.76, 9.96], 'glass')
  }
  if (L === 2) {
    room(f, 'bay', 'Biology classroom', 'classroom', [-7.11, 12.55, 1.59, 23.79], {
      angle: Math.PI,
      windows: (e, a, b) => {
        if (e.dx > 0.99) return false
        const front = e.dx < -0.99
        return [
          {
            mid: front ? (b - a) / 2 : (18.27 - e.z) / e.dz - a,
            width: front ? 6.84 : 8.35,
            base: 0.768,
            head: 2.838,
            columns: front ? 5 : 6,
            rails: [],
          },
        ]
      },
    })
    link(f, front, 'bay', 1.86, null, 'glass')
  }
  room(f, mid, 'Elevator hall', 'ag-elevator', [-1.56, -7.25, 1.15, 1.71], {
    ...cross,
    windows: wing.windows,
  })
  link(f, front, mid, 0, null, 'open')
  room(f, west, 'West hall', 'corridor', [lower ? -16.83 : -17.964, 1.71, -6.68, 3.67], wing)
  link(f, front, west, 0, null, 'open')
  room(f, 'west-recess' + L, 'Gallery alcove', 'ag-niche', [-8.63, -0.82, -6.68, 1.71], cross)
  link(f, west, 'west-recess' + L, 0, null, 'open')
  room(f, 'landing-bay' + L, 'Lift recess', 'ag-niche', [-6.68, -0.82, -3.92, 1.71], {
    ...cross,
    through: true,
  })
  link(f, 'west-recess' + L, 'landing-bay' + L, 0, null, 'open')
  link(f, front, 'landing-bay' + L, 0, null, 'open')
  room(f, east, 'East hall', 'corridor', [1.15, -3.27, lower ? 16.87 : 24.88, -1.29], wing)
  link(f, mid, east, 0, null, 'open')
  link(f, west, stair(f, L, false), 1.044, [-9.336, 1.71], 'frame')
  link(f, east, stair(f, L, true), 1.044, [9.967, -3.27], 'frame')
  // The lift shafts use solid walls. Open the level directory at the
  // lift doors to move without climbing a flight.
  return { front, mid, west, east }
}

// The schedule retains former department names. Use the partitions and
// finish types from the drawings without assigning current staff offices.
function groundFloor(f, L, keys) {
  const { front, mid, west, east } = keys
  const glazing = academicPanes(1)
  const put = (id, name, kind, rect, opts = {}) =>
    room(f, id, name, kind, rect, { windows: glazing, floor: grey, ...opts })
  const door = (a, b, at = null, w = 1.099, style = 'door') => link(f, a, b, w, at, style)
  const section = (id, name, rect, from, at = null) => {
    put(id, name, 'corridor', rect, { floor: vinyl })
    door(from, id, at, 1.146, 'frame')
  }
  const service = (id, name, kind, box, from, angle = 0, at = null) => {
    put(id, name, kind, box, { angle, floor: kind === 'ag-wash' ? bath : vinyl })
    door(from, id, at, 1.026)
  }
  const office = (id, name, box, from, angle = 0, at = null) => {
    put(id, name, 'ag-office', box, { angle })
    door(from, id, at)
  }
  // The west end has a studio with an operable divider, two former
  // board rooms, a break area and a pair of tiled washrooms.
  put('a1-ceramics-0', 'Ceramics studio', 'ceramics', [-22.59, -7.25, -8.79, -0.82], { floor: vinyl })
  put('a1-office-2', 'Faculty workroom', 'ag-office', [-8.79, -7.25, -3.92, -0.82], { angle: 0 })
  put('ag-files', 'Supply room', 'ag-stock', [-3.92, -7.25, -1.56, -3.71], { angle: half })
  door(mid, 'ag-files')
  door('landing-bay1', 'a1-office-2')
  put('ag-west-turn', 'Studio passage', 'corridor', [-16.83, -0.82, -14.04, 1.71], { floor: vinyl })
  door(west, 'ag-west-turn', [-15.77, 1.71], 1.662, 'arch')
  door('ag-west-turn', 'a1-ceramics-0', [-15.825, -0.82], 1.233)
  service('ag-sink', 'Studio kitchenette', 'ag-pantry', [-22.59, -0.82, -16.83, 1.35], 'ag-west-turn', half)
  put('ag-west-foyer', 'West foyer', 'corridor', [-16.83, 3.67, -14.61, 5.3], { floor: vinyl })
  door('ag-west-foyer', west, null, 0, 'open')
  section('ag-tile-foyer', 'Tiled passage', [-20.05, 3.916, -16.83, 5.3], 'ag-west-foyer')
  service('ag-west-wash-a', 'Restroom', 'ag-wash', [-22.59, 1.35, -20.05, 5.3], 'ag-tile-foyer', half)
  service('ag-west-wash-b', 'Restroom', 'ag-wash', [-20.05, 1.35, -16.83, 3.916], 'ag-tile-foyer')
  put('a1-meeting-3', 'Board room', 'ag-board', [-22.59, 5.3, -14.61, 12.55], { floor: vinyl })
  door('ag-west-foyer', 'a1-meeting-3', [-15.525, 5.3])
  put('a1-art-1', 'Visual arts studio', 'art', [-14.61, 3.67, -6.68, 12.55], {
    angle: Math.PI,
    floor: vinyl,
  })
  door('a1-meeting-3', 'a1-art-1', [-14.61, 6.086])
  door(front, 'a1-art-1', [-6.68, 9.298], 1.272)
  // East wing, north of the main corridor.
  office('ag-records', 'Workroom', [1.15, -12.22, 5.16, -8.91], 'ag-copy', half)
  service('ag-stock-a', 'Storage', 'ag-stock', [1.15, -8.91, 5.16, -7.25], 'ag-records', Math.PI)
  office('ag-staff', 'Office', [1.15, -7.25, 5.16, -3.27], 'ag-mail', half)
  service('ag-copy', 'Copy room', 'ag-copy', [5.16, -12.22, 9.18, -8.17], 'ag-mail')
  service('ag-mail', 'Mail room', 'ag-mail', [5.16, -8.17, 9.18, -3.27], east, 0, [8.107, -3.27])
  section('ag-turn', 'East passage', [14.97, -5.83, 16.87, -3.27], east)
  section('ag-top', 'Office corridor', [9.18, -7.52, 24.88, -5.83], 'ag-turn', [15.925, -5.83])
  office('ag-north-a', 'Office', [9.18, -12.22, 13.04, -7.52], 'ag-top')
  service('ag-north-b', 'Restroom', 'ag-wash', [13.04, -12.22, 14.7, -7.52], 'ag-top')
  office('ag-north-c', 'Office', [14.7, -12.22, 17.89, -7.52], 'ag-top')
  service('ag-break', 'Break room', 'ag-pantry', [17.89, -12.22, 21.37, -7.52], 'ag-top')
  office('ag-north-d', 'Office', [21.37, -12.22, 24.88, -7.52], 'ag-top')
  service('ag-stock-b', 'Supply room', 'ag-stock', [21.58, -5.83, 24.88, -4.27], 'ag-top', Math.PI)
  put('ag-east-link', 'Office landing', 'corridor', [19.95, -5.83, 21.58, -1.29], { floor: vinyl })
  office('ag-inner-a', 'Office', [16.87, -5.83, 19.95, -1.29], 'ag-east-link', half)
  office('ag-inner-b', 'Office', [21.58, -4.27, 24.88, -1.29], 'ag-east-link', -half)
  door('ag-top', 'ag-east-link', [20.727, -5.83], 1.312, 'arch')
  // South of the corridor.
  section('ag-lower', 'South gallery', [4.71, 1.95, 13.66, 3.56], 'ag-waiting')
  office('ag-academics', 'Academic office', [1.15, -1.29, 4.71, 3.56], east, Math.PI, [2.555, -1.29])
  service('ag-south-store', 'Storage', 'ag-stock', [4.71, -1.29, 8.27, 1.95], 'ag-lower')
  service('ag-south-break', 'Kitchen', 'ag-pantry', [8.27, -1.29, 11.94, 1.95], east, Math.PI)
  service('ag-south-wash', 'Restroom', 'ag-wash', [11.94, -1.29, 13.66, 1.95], 'ag-lower')
  office('ag-office-a', 'Faculty office', [1.15, 3.56, 5.86, 7.67], 'ag-lower', Math.PI, [5.28, 3.56])
  office('ag-office-b', 'Workroom', [5.86, 3.56, 10.79, 7.67], 'ag-lower', Math.PI)
  service('ag-office-c', 'Storage', 'ag-stock', [10.79, 3.56, 13.66, 7.67], 'ag-lower', Math.PI)
  put('ag-waiting', 'Waiting area', 'ag-reception', [13.66, -1.29, 20.27, 3.56], {
    angle: Math.PI,
    floor: vinyl,
  })
  door(east, 'ag-waiting', [15.576, -1.29], 1.256)
  office('ag-office-d', 'Meeting office', [13.66, 3.56, 24.88, 7.67], 'ag-waiting', Math.PI, [19.18, 3.56])
  service('ag-east-wash', 'Restroom', 'ag-wash', [20.27, -1.29, 21.99, 3.56], 'ag-waiting', -half)
  service('ag-east-break', 'Kitchenette', 'ag-pantry', [21.99, -1.29, 24.88, 3.56], 'ag-office-d')
}

// Hold both stair and lift cores fixed above the ground plan. The
// arrangement of teaching rooms and common areas is an approximation.
function teaching(f, L, { front, west, east, mid }) {
  const glazing = academicPanes(L)
  const boxes = [
    [-22.59, -7.25, -14.51, -0.82],
    [-14.51, -7.25, -6.48, -0.82],
    [-22.59, 3.67, -14.51, 12.55],
    [-14.51, 3.67, -6.68, 12.55],
    [1.15, 3.3, 8.83, 7.67],
    [9.18, -12.22, 17.46, -5.83],
    [17.46, -12.22, 24.88, -3.27],
    [8.83, -1.29, 16.72, 7.67],
    [16.72, -1.29, 24.88, 7.67],
    [1.15, -12.22, 9.18, -3.27],
  ]
  const cross = 'studio-turn' + L,
    stop = 'east-turn' + L
  room(f, cross, 'West passage', 'corridor', [-17.964, -0.82, -14.04, 1.71], { windows: false })
  link(f, west, cross, 1.635, [-15.713, 1.71], 'arch')
  room(f, 'west-wash' + L, 'Restroom', 'ag-wash', [-22.59, -0.82, -17.964, 3.67], {
    windows: glazing,
    floor: bath,
    angle: half,
  })
  link(f, cross, 'west-wash' + L, 1.061)
  room(f, 'central-study' + L, 'Study room', 'ag-office', [-6.48, -7.25, -3.92, -0.82], {
    windows: glazing,
    floor: grey,
  })
  link(f, 'landing-bay' + L, 'central-study' + L, 1.12)
  room(f, 'prep' + L, 'Storage', 'ag-stock', [-3.92, -7.25, -1.56, -3.71], {
    windows: glazing,
    angle: half,
  })
  link(f, mid, 'prep' + L, 1.106)
  room(f, stop, 'East passage', 'ag-niche', [14.97, -5.83, 17.46, -3.27], { windows: false, through: true })
  link(f, east, stop, 0, null, 'open')
  room(f, 'east-wash' + L, 'Restroom', 'ag-wash', [1.15, -1.29, 4.52, 3.3], { floor: bath, angle: Math.PI })
  link(f, east, 'east-wash' + L, 1.08)
  room(f, 'east-office' + L, 'Faculty office', 'ag-office', [4.52, -1.29, 8.83, 3.3], {
    angle: Math.PI,
    floor: grey,
  })
  link(f, east, 'east-office' + L, 1.072)
  for (const [i, [kind, name]] of subjects[L - 1][1].entries()) {
    const id = 'a' + L + '-' + kind + '-' + i,
      north = [0, 1, 5, 6, 9].includes(i)
    const opt = ['biology', 'chemistry'].includes(kind)
      ? wet
      : kind === 'drama'
        ? { floor: 'wood #846452' }
        : ['engineering', 'geology'].includes(kind)
          ? studio
          : { floor: 'carpet #8c877f' }
    room(f, id, name, kind, boxes[i], {
      ...opt,
      // These two rooms have their own lab ceiling grids and diffusers.
      ...(id === 'a2-biology-1' ? { lamps: false } : {}),
      ...(id === 'a2-chemistry-7' ? { lamps: false, wall: 'plaster #9ba49f' } : {}),
      stand: i === 6 || i === 8,
      angle: i === 4 ? -half : north ? 0 : Math.PI,
      windows: glazing,
    })
    const from = [cross, 'west-recess' + L, west, west, front, stop, east, east, east, east][i]
    link(f, from, id, 1.239, i === 2 ? [-17.097, 3.67] : null, kind === 'lounge' ? 'glass' : 'door')
  }
}
function teachingLevel(L) {
  const f = level(
    'academic-' + L,
    String(L),
    subjects[L - 1][0],
    record + rise[L],
    L === 5 ? 3.72 : L === 1 ? 3.19 : 3.24,
    { finish: vinyl, main: L === 1 ? 'entry' : 'crossing' + L },
  )
  const keys = core(f, L)
  if (L === 1) groundFloor(f, L, keys)
  else teaching(f, L, keys)
  return f
}
export const academic = finish({
  id: 'academic-building',
  name: 'Academic Building',
  site: 4,
  short: 'Academic',
  axis: academicAxis,
  entry: 'entry',
  group: 'campus',
  highlights: [
    'entry',
    'a1-ceramics-0',
    'a1-art-1',
    'a2-biology-0',
    'a3-drama-9',
    'a4-physics-6',
    'a5-math-1',
  ],
  summary:
    'Walk through the glass vestibule, visit the arts and science rooms or take either stair to the fifth floor.',
  evidence:
    'The first floor and stair heights follow 2025 drawings. Earlier diagrams guide the partial basement and subject areas upstairs. Partitions, present classroom uses, support spaces and finishes are approximate.',
  source:
    'https://ualr.edu/procurement/wp-content/uploads/sites/238/2025/06/ASMSA-FB-25-005-LittlePine_QuestionsAnswers-06.06.2025.pdf#page=1',
  floors: [basement(), ...[1, 2, 3, 4, 5].map(teachingLevel)],
})
