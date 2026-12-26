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
    east ? [L === 0 ? 7.851 : 9.121, -5.732, 14.852, -3.259] : [-13.98, -0.845, -8.58, 1.628],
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
// The lower sketch is less detailed than A001. Keep the single stair
// and offset its lower landing by the extra five treads shown on A200.
// A service bay continues the plant room with no divider between them.
function basement() {
  const f = level('academic-basement', 'B', 'Lower level', record + rise[0], 3.48, {
    main: 'east-stair0',
    finish: 'sealed #98958a',
  })
  const opts = { windows: false, wall: 'plaster #d9d6c8' }
  const hall = 'lower-east'
  room(f, hall, 'Lower hall', 'corridor', [1.15, -3.259, 21.363, -1.298], opts)
  link(f, hall, stair(f, 0, true), 1.044, [8.638, -3.259], 'frame')
  room(f, 'lower-recess', 'Lift recess', 'ag-elevator', [-1.555, -7.25, 1.15, 1.628], {
    ...opts,
    lamps: false,
  })
  link(f, 'lower-recess', hall, 0, null, 'open')
  const plant = (id, name, boundary, fit) =>
    room(f, 'lower-' + id, name, 'ag-plant', boundary, {
      ...opts,
      fit,
      lamps: false,
      ceiling: 'sealed #a19e93',
    })
  plant('supply', 'Storage', [1.15, -12.22, 7.851, -3.259])
  link(f, hall, 'lower-supply', 1.358, [6.528, -3.259])
  plant('stock', 'Utility room', [7.851, -12.22, 12.561, -5.732])
  link(f, 'lower-supply', 'lower-stock', 1.13, [7.851, -10.437])
  plant(
    'stores',
    'Technology storage',
    [
      [12.561, -12.22],
      [24.88, -12.22],
      [24.88, -5.732],
      [21.363, -5.732],
      [21.363, -3.259],
      [14.852, -3.259],
      [14.852, -5.732],
      [12.561, -5.732],
    ],
    [12.561, -12.22, 24.88, -5.732],
  )
  room(f, 'lower-turn', 'Service passage', 'corridor', [21.363, -5.732, 23.091, 7.67], opts)
  link(f, hall, 'lower-turn', 0, null, 'open')
  link(f, 'lower-turn', 'lower-stores', 1.242, [22.127, -5.732])
  plant('air', 'Air handling', [23.091, -5.732, 24.88, 7.67])
  link(f, 'lower-turn', 'lower-air', 1.18, [23.091, -2.331])
  plant('service', 'Boiler room', [1.15, -1.298, 11.584, 7.67])
  plant(
    'work',
    'Plant room · East bay',
    [
      [11.584, -1.298],
      [21.363, -1.298],
      [21.363, 5.593],
      [18.984, 5.593],
      [18.984, 7.67],
      [11.584, 7.67],
    ],
    [11.584, -1.298, 18.984, 7.67],
  )
  plant('end', 'Corner landing', [18.984, 5.593, 21.363, 7.67])
  link(f, hall, 'lower-service', 2.164, [8.556, -1.298], 'frame')
  link(f, 'lower-service', 'lower-work', 0, null, 'open')
  link(f, 'lower-work', 'lower-end', 0.989, [18.984, 6.67], 'frame')
  link(f, 'lower-turn', 'lower-end', 0, null, 'open')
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
          [-6.639, 1.628],
          [1.15, 1.628],
          [1.15, 11.122],
          [-1.08, 11.122],
          [-1.08, 9.96],
          [-4.45, 9.96],
          [-4.45, 11.122],
          [-6.639, 11.122],
        ]
      : [-6.639, 1.628, 1.15, 12.55],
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
  room(f, mid, 'Elevator hall', 'ag-elevator', [-1.555, -7.25, 1.15, 1.628], {
    ...cross,
    windows: wing.windows,
  })
  link(f, front, mid, 0, null, 'open')
  room(f, west, 'West hall', 'corridor', [lower ? -16.72 : -17.964, 1.628, -6.639, 3.589], wing)
  link(f, front, west, 0, null, 'open')
  room(f, 'west-recess' + L, 'Gallery alcove', 'ag-niche', [-8.58, -0.845, -6.639, 1.628], cross)
  link(f, west, 'west-recess' + L, 0, null, 'open')
  room(f, 'landing-bay' + L, 'Lift recess', 'ag-niche', [-6.639, -0.845, -3.914, 1.628], {
    ...cross,
    through: true,
  })
  link(f, 'west-recess' + L, 'landing-bay' + L, 0, null, 'open')
  link(f, front, 'landing-bay' + L, 0, null, 'open')
  room(f, east, 'East hall', 'corridor', [1.15, -3.259, lower ? 16.778 : 24.88, -1.298], wing)
  link(f, mid, east, 0, null, 'open')
  link(f, west, stair(f, L, false), 1.044, [lower ? -9.286 : -13.311, 1.628], 'frame')
  link(f, east, stair(f, L, true), 1.044, [lower ? 9.908 : 14.187, -3.259], 'frame')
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
  const service = (id, name, kind, box, from, angle = 0, at = null) => {
    put(id, name, kind, box, { angle, floor: kind === 'ag-wash' ? bath : vinyl })
    door(from, id, at, 1.026)
  }
  const office = (id, name, box, from, angle = 0, at = null) => {
    put(id, name, 'ag-office', box, { angle })
    door(from, id, at)
  }
  // A001 puts the accordion wall on the east side of the studio.
  // The little room beside the west flight is a separate closet.
  put('a1-ceramics-0', 'Ceramics studio', 'ceramics', [-22.59, -7.25, -8.756, -0.845], { floor: vinyl })
  put(
    'a1-office-2',
    'Faculty workroom',
    'ag-office',
    [
      [-8.756, -7.25],
      [-1.555, -7.25],
      [-1.555, -5.434],
      [-3.914, -5.434],
      [-3.914, -0.845],
      [-8.756, -0.845],
    ],
    { fit: [-8.756, -7.25, -3.914, -0.845] },
  )
  door(mid, 'a1-office-2', [-1.555, -6.319], 1.021)
  put('ag-files', 'Supply room', 'ag-stock', [-3.914, -5.434, -1.555, -3.7], { angle: half })
  door(mid, 'ag-files', null, 0.936)
  put('ag-west-turn', 'Studio passage', 'corridor', [-16.72, -0.845, -15.074, 1.628], { floor: vinyl })
  door(west, 'ag-west-turn', null, 0, 'open')
  door('ag-west-turn', 'a1-ceramics-0', [-15.937, -0.845], 1.012)
  put('ag-stair-store', 'Stair closet', 'ag-stock', [-15.074, -0.845, -13.98, 1.628], {
    floor: vinyl,
    angle: Math.PI,
  })
  door('ag-west-turn', 'ag-stair-store', [-15.074, 0.114], 0.926)
  put('ag-west-foyer', 'West foyer', 'corridor', [-16.72, 3.589, -14.475, 5.17], { floor: vinyl })
  door('ag-west-foyer', west, null, 0, 'open')
  put('ag-tile-foyer', 'Tiled passage', 'corridor', [-19.965, 3.82, -16.72, 5.17], { floor: bath })
  door('ag-west-foyer', 'ag-tile-foyer', null, 0, 'open')
  // Two independent tiled rooms. The smaller northern compartment
  // belongs to the west room and has no connection to the classroom.
  put('ag-west-wash-a', 'Washbasins', 'ag-wash', [-22.59, 1.37, -19.965, 5.17], {
    floor: bath,
    fixture: 'basins',
  })
  door('ag-tile-foyer', 'ag-west-wash-a', null, 0.975)
  put('ag-sink', 'Restroom', 'ag-wash', [-22.59, -0.845, -19.965, 1.37], { floor: bath, fixture: 'stall' })
  door('ag-west-wash-a', 'ag-sink', [-21.907, 1.37], 0.925, 'frame')
  put('ag-west-wash-b', 'Restroom', 'ag-wash', [-19.965, -0.845, -16.72, 3.82], {
    floor: bath,
    fixture: 'west',
  })
  door('ag-west-turn', 'ag-west-wash-b', [-16.72, 0.936], 1.023)
  put('a1-meeting-3', 'Board room', 'ag-board', [-22.59, 5.17, -14.475, 12.55], { floor: vinyl })
  door('ag-west-foyer', 'a1-meeting-3', [-15.13, 5.17], 1.011)
  put('a1-art-1', 'Visual arts studio', 'art', [-14.475, 3.589, -6.639, 12.55], {
    angle: Math.PI,
    floor: vinyl,
  })
  door('a1-meeting-3', 'a1-art-1', [-14.475, 5.994], 1.043)
  door(front, 'a1-art-1', [-6.639, 9.285], 1.058)
  // The back of the east stair meets a second, narrow office hall.
  // A001 has chamfered entrances at both ends of the inner return.
  office('ag-records', 'Workroom', [1.15, -12.22, 5.14, -8.815], 'ag-copy', 0, [5.14, -10.944])
  service(
    'ag-stock-a',
    'Storage',
    'ag-stock',
    [1.15, -8.815, 5.14, -7.25],
    'ag-records',
    Math.PI,
    [2.569, -8.815],
  )
  office('ag-staff', 'Office', [1.15, -7.25, 5.14, -3.259], east, 0, [4.47, -3.259])
  service('ag-copy', 'Copy room', 'ag-copy', [5.14, -12.22, 9.121, -8.101], 'ag-mail', 0, [8.416, -8.101])
  service('ag-mail', 'Mail room', 'ag-mail', [5.14, -8.101, 9.121, -3.259], east, 0, [8.193, -3.259])
  put('ag-turn', 'East passage', 'ag-niche', [14.852, -5.732, 16.778, -3.259], {
    through: true,
    floor: vinyl,
  })
  door(east, 'ag-turn', null, 0, 'open')
  put(
    'ag-top',
    'Office corridor',
    'corridor',
    [
      [9.121, -7.758],
      [12.968, -7.758],
      [12.968, -7.452],
      [20.588, -7.452],
      [21.241, -8.105],
      [22.342, -7.185],
      [21.469, -6.312],
      [19.821, -6.312],
      [19.821, -5.732],
      [9.121, -5.732],
    ],
    { floor: vinyl, fit: [9.121, -7.452, 21.469, -5.732] },
  )
  door('ag-turn', 'ag-top', [15.701, -5.732], 0, 'open')
  door('ag-top', 'ag-mail', [9.121, -7.066], 0.964)
  office('ag-north-a', 'Office', [9.121, -12.22, 12.968, -7.758], 'ag-top', 0, [11.874, -7.758])
  service('ag-north-b', 'Restroom', 'ag-wash', [12.968, -8.956, 14.613, -7.452], 'ag-top')
  service('ag-north-store', 'Storage', 'ag-stock', [12.968, -10.838, 14.613, -8.956], 'ag-north-c', half)
  put(
    'ag-north-c',
    'Office',
    'ag-office',
    [
      [12.968, -12.22],
      [17.781, -12.22],
      [17.781, -7.452],
      [14.613, -7.452],
      [14.613, -10.838],
      [12.968, -10.838],
    ],
    { fit: [14.613, -12.22, 17.781, -7.452] },
  )
  door('ag-top', 'ag-north-c', [15.183, -7.452], 1.024)
  put(
    'ag-break',
    'Break room',
    'ag-pantry',
    [
      [17.781, -12.22],
      [21.241, -12.22],
      [21.241, -8.105],
      [20.588, -7.452],
      [17.781, -7.452],
    ],
    { floor: bath, angle: -half },
  )
  door('ag-top', 'ag-break', [19.492, -7.452], 1.032)
  door('ag-north-c', 'ag-break', [17.781, -11.249], 1.018)
  put(
    'ag-north-d',
    'Office',
    'ag-office',
    [
      [21.241, -12.22],
      [24.88, -12.22],
      [24.88, -7.185],
      [22.342, -7.185],
      [21.241, -8.105],
    ],
    { fit: [21.241, -12.22, 24.88, -7.847] },
  )
  door('ag-top', 'ag-north-d', null, 1.004)
  put(
    'ag-stock-b',
    'Supply room',
    'ag-stock',
    [
      [22.342, -7.185],
      [24.88, -7.185],
      [24.88, -4.757],
      [21.469, -4.757],
      [21.469, -6.312],
    ],
    { angle: -half, fit: [22.342, -7.185, 24.88, -4.757], floor: vinyl },
  )
  door('ag-east-link', 'ag-stock-b', [21.469, -5.485], 0.916)
  put('ag-east-link', 'Office landing', 'corridor', [19.821, -6.312, 21.469, -0.845], { floor: vinyl })
  office('ag-inner-a', 'Office', [16.778, -5.732, 19.821, -0.845], 'ag-east-link', half, [19.821, -3.099])
  office('ag-inner-b', 'Office', [21.469, -4.757, 24.88, -0.845], 'ag-east-link', -half, [21.469, -4.024])
  door('ag-top', 'ag-east-link', null, 0, 'open')
  // South offices, the two small washrooms and the recessed break
  // room straddle the cross passage behind the main waiting area.
  put(
    'ag-lower',
    'South gallery',
    'corridor',
    [
      [5.831, 1.864],
      [13.563, 1.864],
      [13.563, 3.475],
      [8.034, 3.475],
      [6.814, 4.695],
      [5.831, 4.695],
      [5.831, 3.187],
    ],
    { fit: [5.831, 1.864, 13.563, 3.475], floor: vinyl },
  )
  door('ag-waiting', 'ag-lower', null, 0.983, 'frame')
  put(
    'ag-academics',
    'Academic office',
    'ag-office',
    [
      [1.15, -1.298],
      [4.656, -1.298],
      [4.656, 1.864],
      [5.831, 1.864],
      [5.831, 3.187],
      [1.15, 3.187],
    ],
    { fit: [1.15, -1.298, 4.656, 3.187], angle: Math.PI },
  )
  door(east, 'ag-academics', [2.327, -1.298], 1.03)
  door('ag-lower', 'ag-academics', [5.831, 2.534], 0.967)
  service(
    'ag-south-store',
    'Storage',
    'ag-stock',
    [4.656, -1.298, 8.191, 1.864],
    'ag-lower',
    0,
    [7.114, 1.864],
  )
  service(
    'ag-south-break',
    'Kitchen',
    'ag-pantry',
    [8.191, -1.298, 11.855, 1.864],
    east,
    half,
    [11.15, -1.298],
  )
  service('ag-hall-wash', 'Restroom', 'ag-wash', [11.855, -1.298, 13.563, 0.234], east, Math.PI)
  service('ag-south-wash', 'Restroom', 'ag-wash', [11.855, 0.234, 13.563, 1.864], 'ag-lower')
  put('ag-office-a', 'Faculty office', 'ag-office', [1.15, 3.187, 5.831, 7.67], { angle: Math.PI })
  put(
    'ag-office-b',
    'Workroom',
    'ag-office',
    [
      [5.831, 4.695],
      [6.814, 4.695],
      [8.034, 3.475],
      [10.723, 3.475],
      [10.723, 7.67],
      [5.831, 7.67],
    ],
    { angle: Math.PI, fit: [5.831, 4.695, 10.723, 7.67] },
  )
  door('ag-lower', 'ag-office-b', [7.424, 4.085], 1.023)
  door('ag-office-a', 'ag-lower', [5.831, 4.001], 1.009)
  service(
    'ag-office-c',
    'Storage',
    'ag-stock',
    [10.723, 3.475, 13.563, 7.67],
    'ag-lower',
    Math.PI,
    [12.984, 3.475],
  )
  put(
    'ag-waiting',
    'Waiting area',
    'ag-reception',
    [
      [13.563, -1.298],
      [16.778, -1.298],
      [16.778, -0.845],
      [20.13, -0.845],
      [20.13, 3.475],
      [13.563, 3.475],
    ],
    { fit: [13.563, -0.845, 20.13, 3.475], floor: vinyl },
  )
  door(east, 'ag-waiting', [15.296, -1.298], 1.124)
  office(
    'ag-office-d',
    'Meeting office',
    [13.563, 3.475, 24.88, 7.67],
    'ag-waiting',
    Math.PI,
    [19.082, 3.475],
  )
  put('ag-east-foyer', 'Waiting area passage', 'corridor', [20.13, 2.064, 23.276, 3.475], { floor: vinyl })
  door('ag-waiting', 'ag-east-foyer', null, 0, 'open')
  service('ag-east-wash', 'Restroom', 'ag-wash', [23.276, 1.82, 24.88, 3.475], 'ag-east-foyer', -half)
  service('ag-east-supply', 'Store cupboard', 'ag-stock', [20.13, 1.071, 21.948, 2.064], 'ag-east-foyer')
  service('ag-east-inner', 'Restroom', 'ag-wash', [20.13, -0.845, 21.948, 1.071], 'ag-east-break', half)
  put(
    'ag-east-break',
    'Kitchenette',
    'ag-pantry',
    [
      [21.948, -0.845],
      [24.88, -0.845],
      [24.88, 1.82],
      [23.276, 1.82],
      [23.276, 2.064],
      [21.948, 2.064],
    ],
    { fit: [21.948, -0.845, 24.88, 1.82], angle: 0, floor: bath },
  )
  door('ag-east-foyer', 'ag-east-break', null, 0.971)
}

// Hold both stair and lift cores fixed above the ground plan. The
// arrangement of teaching rooms and common areas is an approximation.
function teaching(f, L, { front, west, east, mid }) {
  const glazing = academicPanes(L)
  const boxes = [
    [-22.59, -7.25, -14.51, -0.845],
    [-14.51, -7.25, -6.48, -0.845],
    [-22.59, 3.589, -14.51, 12.55],
    [-14.51, 3.589, -6.639, 12.55],
    [1.15, 3.3, 8.83, 7.67],
    [9.121, -12.22, 17.46, -5.732],
    [17.46, -12.22, 24.88, -3.259],
    [8.83, -1.298, 16.72, 7.67],
    [16.72, -1.298, 24.88, 7.67],
    [1.15, -12.22, 9.121, -3.259],
  ]
  const cross = 'studio-turn' + L,
    stop = 'east-turn' + L
  room(f, cross, 'West passage', 'corridor', [-17.964, -0.845, -13.98, 1.628], { windows: false })
  link(f, west, cross, 1.635, [-15.713, 1.628], 'arch')
  room(f, 'west-wash' + L, 'Restroom', 'ag-wash', [-22.59, -0.845, -17.964, 3.589], {
    windows: glazing,
    floor: bath,
    angle: half,
  })
  link(f, cross, 'west-wash' + L, 1.061)
  room(f, 'central-study' + L, 'Study room', 'ag-office', [-6.48, -7.25, -3.914, -0.845], {
    windows: glazing,
    floor: grey,
  })
  link(f, 'landing-bay' + L, 'central-study' + L, 1.12)
  room(f, 'prep' + L, 'Storage', 'ag-stock', [-3.914, -7.25, -1.555, -3.7], {
    windows: glazing,
    angle: half,
  })
  link(f, mid, 'prep' + L, 1.106)
  room(f, stop, 'East passage', 'ag-niche', [14.852, -5.732, 17.46, -3.259], {
    windows: false,
    through: true,
  })
  link(f, east, stop, 0, null, 'open')
  room(f, 'east-wash' + L, 'Restroom', 'ag-wash', [1.15, -1.298, 4.52, 3.3], {
    floor: bath,
    angle: Math.PI,
  })
  link(f, east, 'east-wash' + L, 1.08)
  room(f, 'east-office' + L, 'Faculty office', 'ag-office', [4.52, -1.298, 8.83, 3.3], {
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
    link(
      f,
      from,
      id,
      1.239,
      i === 2 ? [-17.097, 3.589] : id === 'a5-math-1' ? [-7.798, -0.845] : null,
      kind === 'lounge' ? 'glass' : 'door',
    )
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
