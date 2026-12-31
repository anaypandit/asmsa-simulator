import { link, room } from './plan.js'
import { half } from './model.js'

// The 2024 diagrams are schematic. Register each one independently to
// the A001 wing offsets, stair cores and elevator shafts. Keep the two
// 1.96 m main corridors at the built stair openings even where the hand
// drawn walls drift. The outer room dividers land on the brick piers
// between window slots. Room functions follow the diagrams, without names.
const grey = 'carpet #8c877f',
  bath = 'tile #dbd8cc',
  wet = { floor: 'tile #c2b898', wall: 'plaster #92aba6' },
  studio = { floor: 'stone #a39d92' }

function components(f, L, windows) {
  const add = (id, name, kind, outline, options = {}) =>
    room(f, id, name, kind, outline, { windows, ...options })
  const hall = (id, name, outline) => add(id, name, 'corridor', outline)
  const recess = (id, name, outline, options = {}) =>
    add(id, name, 'ag-niche', outline, { through: true, lamps: false, ...options })
  const stock = (id, name, outline, angle = 0, arrival) =>
    add(id, name, 'ag-stock', outline, { angle, arrival })
  const wc = (id, outline, angle = 0, fixture, arrival) =>
    add(id, 'Restroom', 'ag-wash', outline, { angle, floor: bath, fixture, arrival })
  const office = (id, name, outline, angle = 0, options = {}) =>
    add(id, name, 'ag-office', outline, { angle, floor: grey, ...options })
  const teach = (id, name, kind, outline, angle = 0, options = {}) =>
    add(id, name, kind, outline, { floor: grey, angle, ...options })
  const door = (from, to, at = null, width = 1.121, style = 'door') => link(f, from, to, width, at, style)
  const open = (from, to, at = null) => door(from, to, at, 0, 'open')
  return {
    add,
    hall,
    recess,
    stock,
    wc,
    office,
    teach,
    door,
    open,
    front: 'lift' + L,
    mid: 'crossing' + L,
    west: 'west' + L,
    east: 'east' + L,
  }
}

export function teachingFloor(f, L, windows, stair) {
  const kit = components(f, L, windows)
  const { add, mid, west, east, open, door } = kit
  add(mid, 'Elevator hall', 'ag-elevator', [-1.555, -7.25, 1.15, 1.628], { lamps: false })
  if (L === 2) lifeSciences(kit)
  if (L === 3) humanities(kit, windows)
  if (L === 4) science(kit, windows)
  if (L === 5) mathematics(kit, windows)
  open(mid, east)
  door(west, stair(f, L, false), [-13.311, 1.628], 1.044, 'frame')
  door(east, stair(f, L, true), [14.187, -3.259], 1.044, 'frame')
}

// Sheet 18. A south-projecting classroom over the entrance and two
// separate service passages distinguish the laboratory floor.
function lifeSciences({ add, hall, recess, stock, wc, office, teach, door, open, front, mid, west, east }) {
  // West wing. The workroom runs behind the first lab. Leave an
  // uninterrupted return around the pair of washrooms on the south.
  hall(west, 'West hall', [-16.946, 1.628, -11.732, 3.589]).arrival = [-15.249, 2.482, 1.907]
  recess('studio-turn2', 'Specimen passage', [-16.946, -0.845, -13.98, 1.628], {
    arrival: [-14.702, 0.914, -2.742],
  })
  open(west, 'studio-turn2')
  hall('a2-west-return', 'Biology passage', [-13.98, 3.589, -11.732, 6.58]).arrival = [
    -12.976, 4.096, 0.056,
  ]
  open(west, 'a2-west-return')
  hall('a2-south', 'South hall', [-13.98, 6.58, -3.914, 8.704])
  open('a2-west-return', 'a2-south')

  teach(
    'a2-biology-0',
    'Biology lab',
    'biology',
    [
      [-22.59, 1.628],
      [-16.946, 1.628],
      [-16.946, 3.589],
      [-13.98, 3.589],
      [-13.98, 8.704],
      [-14.479, 8.704],
      [-14.479, 12.55],
      [-22.59, 12.55],
    ],
    0,
    wet,
  )
  door('a2-south', 'a2-biology-0', [-13.98, 7.544], 1.246)
  add('a2-bio-store', 'Biology storage', 'ag-supplies', [-22.59, -7.25, -16.946, 1.628], {
    angle: half,
    ...wet,
  })
  door('studio-turn2', 'a2-bio-store', [-16.946, 0.511])
  teach(
    'a2-biology-1',
    'Life sciences',
    'biology',
    [
      [-16.946, -7.25],
      [-1.555, -7.25],
      [-1.555, -3.7],
      [-3.914, -3.7],
      [-3.914, 1.628],
      [-8.58, 1.628],
      [-8.58, -0.845],
      [-16.946, -0.845],
    ],
    0,
    {
      ...wet,
      floor: 'vct #e8d5a4',
      ceiling: 'tile #e2d9c5',
      lamps: false,
      // Fitted separately. The olive inserts and acoustic tiles do not
      // start at the same line relative to the end wall in the school photo.
      floorOrigin: [-0.288, -0.136],
      customCeiling: true,
      ceilingOrigin: [0.019, -0.203],
    },
  )
  door('studio-turn2', 'a2-biology-1', [-15.362, -0.845], 1.27)
  door(mid, 'a2-biology-1', [-1.555, -5.298], 1.223)

  wc('west-wash2', [-11.732, 1.628, -8.58, 3.34], half)
  wc('a2-west-wash', [-11.732, 3.34, -8.58, 5.029], half)
  hall('a2-west-alcove', 'Washroom lobby', [-8.58, 1.628, -6.538, 6.58]).arrival = [-7.153, 2.092, -0.134]
  open('a2-south', 'a2-west-alcove')
  door('a2-west-alcove', 'west-wash2')
  door('a2-west-alcove', 'a2-west-wash')
  recess('west-recess2', 'Hall recess', [-11.732, 5.029, -8.58, 6.58], { arrival: [-9.293, 5.754, -1.373] })
  open('a2-west-alcove', 'west-recess2')
  open('a2-west-return', 'west-recess2')
  open('west-recess2', 'a2-south')
  stock('prep2', 'Lab supplies', [-6.538, 1.628, -3.914, 4.12], half)
  stock('a2-materials', 'Class materials', [-6.538, 4.12, -3.914, 6.58], half)
  door(front, 'prep2')
  door(front, 'a2-materials')
  office('a2-office-3', 'Biology office', [-14.479, 8.704, -9.114, 12.55], Math.PI)
  door('a2-south', 'a2-office-3', [-10.942, 8.704])
  wc('a2-office-wash', [-9.114, 10.526, -6.666, 12.55], -half, 'compact')
  door('a2-office-3', 'a2-office-wash')
  stock('a2-south-stock', 'Supply cupboard', [-9.114, 8.704, -6.666, 10.526], half)
  stock('a2-class-stock', 'Biology class storage', [-6.666, 8.704, -3.914, 12.55], Math.PI)
  door('a2-class-stock', 'a2-south-stock')
  door(front, 'a2-class-stock', [-3.914, 9.69])

  hall(front, 'Floor lobby', [-3.914, 1.628, -1.555, 12.55])
  open(front, 'a2-south')
  recess('landing-bay2', 'Lift recess', [-1.555, 1.628, 1.15, 4.12], {
    arrival: [0.502, 3.351, -2.875, 0.164],
  })
  open('landing-bay2', front)
  open(mid, 'landing-bay2')
  stock('a2-east-stock', 'Lab storage', [-1.555, 4.12, 1.15, 8.106], -half)
  door(front, 'a2-east-stock', [-1.555, 6.994])
  add('a2-copy', 'Copy room', 'ag-copy', [-1.555, 8.106, 1.15, 12.55], { angle: -half })
  door(front, 'a2-copy', [-1.555, 10.738])
  teach('bay', 'Biology classroom', 'classroom', [-7.11, 12.55, 1.59, 23.79], Math.PI, {
    windows: (e, a, b) => {
      if (e.dx > 0.99) return false
      const end = e.dx < -0.99
      return [
        {
          mid: end ? (b - a) / 2 : (18.27 - e.z) / e.dz - a,
          width: end ? 6.84 : 8.35,
          base: 0.768,
          head: 2.838,
          columns: end ? 5 : 6,
          rails: [],
        },
      ]
    },
  })
  door(front, 'bay', [-2.76, 12.55], 1.86, 'glass')

  // East wing. The diagram shows a transverse staff passage behind
  // the stair and two angled wall returns between the chemistry rooms.
  hall(east, 'East hall', [1.15, -3.259, 17.47, -1.298])
  add(
    'a2-lounge-9',
    'Student lounge',
    'ag-lounge',
    [
      [1.15, -12.22],
      [6.61, -12.22],
      [6.61, -5.732],
      [5.79, -5.732],
      [5.79, -3.259],
      [1.15, -3.259],
    ],
    { floor: grey, fit: [1.15, -12.22, 6.61, -5.732] },
  )
  door(east, 'a2-lounge-9', [3.93, -3.259], 1.626, 'arch')
  wc('east-wash2', [5.79, -5.732, 7.647, -3.259])
  door(east, 'east-wash2')
  stock('a2-east-store', 'Chemistry supplies', [7.647, -5.732, 9.121, -3.259])
  door(east, 'a2-east-store')
  hall('a2-cross', 'Lab passage', [6.61, -7.539, 16.762, -5.732])
  open('a2-lounge-9', 'a2-cross')
  recess('east-turn2', 'East passage', [14.852, -5.732, 17.47, -3.259], {
    arrival: [15.684, -5.139, 0.419],
  })
  open(east, 'east-turn2')
  open('east-turn2', 'a2-cross')
  office('east-office2', 'Chemistry office', [6.61, -12.22, 11.84, -7.539])
  door('a2-cross', 'east-office2', [10.477, -7.539])
  add('a2-prep', 'Biology and chemistry storage', 'ag-supplies', [11.84, -12.22, 16.762, -7.539], wet)
  door('a2-cross', 'a2-prep', [13.507, -7.539])
  teach('a2-chemistry-6', 'General chemistry', 'chemistry', [16.762, -12.22, 24.88, -5.732], 0, wet)
  door('a2-cross', 'a2-chemistry-6', [16.762, -6.635], 1.223)
  teach(
    'a2-class',
    'Chemistry classroom',
    'classroom',
    [
      [17.47, -5.732],
      [24.88, -5.732],
      [24.88, 0.762],
      [18.74, 0.762],
      [17.47, -0.508],
    ],
    -half,
    { fit: [17.47, -5.732, 24.88, 0.762] },
  )
  door(east, 'a2-class', [17.47, -2.292], 1.239)
  add(
    'a2-junction',
    'Chemistry junction',
    'ag-junction',
    [
      [8.02, -1.298],
      [17.47, -1.298],
      [17.47, -0.508],
      [18.74, 0.762],
      [16.84, 2.662],
      [13.92, -0.258],
      [8.02, -0.258],
    ],
    { windows: false, lamps: false, arrival: [15.668, -0.406, -1.93] },
  )
  open(east, 'a2-junction')
  teach(
    'a2-chemistry-7',
    'Advanced chemistry',
    'chemistry',
    [
      [1.15, -1.298],
      [8.02, -1.298],
      [8.02, -0.258],
      [13.92, -0.258],
      [16.84, 2.662],
      [16.84, 7.67],
      [1.15, 7.67],
    ],
    0,
    {
      ...wet,
      floor: 'vct #ecdcb7',
      lamps: false,
      wall: 'plaster #afb6ae',
      exteriorPaint: (edge) => Math.abs(edge.dx) > 0.99 && 'plaster #92a89c',
      ceiling: 'tile #e3dcc8',
      // The far olive floor inset is offset from the acoustic ceiling grid.
      floorOrigin: [0.236, -0.028],
      ceilingOrigin: [-0.067, 0.065],
      customCeiling: true,
    },
  )
  door('a2-junction', 'a2-chemistry-7', [10.344, -0.258], 1.268)
  teach(
    'a2-chemistry-8',
    'Chemistry lab',
    'chemistry',
    [
      [16.84, 2.662],
      [18.74, 0.762],
      [24.88, 0.762],
      [24.88, 7.67],
      [16.84, 7.67],
    ],
    0,
    wet,
  )
  door('a2-junction', 'a2-chemistry-8', [17.79, 1.712], 1.258)
}

// The lift vestibule and the two restrooms west of the shafts line
// up on sheets 19 and 20. Their small stalls are grouped by room.
function centralWashrooms({ wc, door, open, mid, west, recess }, L) {
  wc('west-wash' + L, [-6.639, -7.25, -3.914, -3.7], half, 'pair')
  wc('central-wash' + L, [-6.639, -3.7, -3.914, 1.628], 0, 'long')
  door(L === 3 ? 'lift3' : west, 'central-wash' + L, [-5.61, 1.628], 1.074)
  recess('landing-bay' + L, 'Washroom lobby', [-3.914, -7.25, -1.555, -3.7], {
    arrival: [-2.058, -4.812, -1.882],
  })
  door('landing-bay' + L, 'west-wash' + L)
  open(mid, 'landing-bay' + L)
}

function humanities(kit, windows) {
  const { add, hall, recess, stock, teach, door, open, front, mid, west, east } = kit
  // Sheet 19. The former composition labs in the east wing are
  // identified as visual arts rooms in the fall 2026 class schedule.
  add(front, 'Student lounge', 'academicLobby', [-6.639, 1.628, 1.15, 12.55], {
    lamps: false,
    exteriorPaint: (edge) => Math.abs(edge.dx) > 0.99 && 'plaster #c5c668',
    wall: 'plaster #f0ece7',
    windows: (edge, start, end) =>
      windows(edge, start, end).map((p) => ({ ...p, style: 'bright', base: 1.143, rails: [] })),
  })
  open(mid, front)
  hall(west, 'West hall', [-16.751, 1.628, -6.639, 3.589])
  open(west, front)
  centralWashrooms(kit, 3)
  recess('studio-turn3', 'Studies passage', [-16.751, -0.845, -13.98, 1.628], {
    arrival: [-14.689, 0.946, -2.66],
  })
  open(west, 'studio-turn3')
  recess('west-recess3', 'Classroom entrance', [-8.58, -0.845, -6.639, 1.628], {
    arrival: [-7.66, 1.071, 3.048],
  })
  open(west, 'west-recess3')
  teach(
    'a3-classroom-1',
    'American studies',
    'classroom',
    [
      [-22.59, -7.25],
      [-14.463, -7.25],
      [-14.463, -0.845],
      [-16.751, -0.845],
      [-16.751, 1.163],
      [-22.59, 1.163],
    ],
    0,
    { fit: [-22.59, -7.25, -14.463, -0.845] },
  )
  door('studio-turn3', 'a3-classroom-1', [-15.58, -0.845], 1.222)
  teach('a3-classroom-3', 'English classroom', 'classroom', [-14.463, -7.25, -6.639, -0.845])
  door('west-recess3', 'a3-classroom-3')
  open('a3-classroom-1', 'a3-classroom-3')
  stock('prep3', 'Language supplies', [-22.59, 1.163, -20.442, 3.589])
  stock('a3-supplies', 'Teaching materials', [-20.442, 1.163, -16.751, 3.589])
  teach('a3-japanese', 'Japanese classroom', 'language', [-22.59, 3.589, -6.639, 12.55], Math.PI)
  door('a3-japanese', 'prep3')
  door('a3-japanese', 'a3-supplies')
  door(west, 'a3-japanese', [-15.034, 3.589])
  door(front, 'a3-japanese', [-6.639, 4.976], 1.181)

  hall(east, 'East hall', [1.15, -3.259, 16.747, -1.298])
  teach('a3-language-0', 'Spanish classroom', 'language', [
    [1.15, -12.22],
    [9.121, -12.22],
    [9.121, -3.259],
    [2.744, -3.259],
    [1.15, -4.853],
  ])
  add(
    'a3-turn',
    'Lobby corner',
    'ag-niche',
    [
      [1.15, -4.853],
      [2.744, -3.259],
      [1.15, -3.259],
    ],
    {
      lamps: false,
      through: true,
      arrival: [1.579, -3.447, -0.322],
    },
  )
  open(mid, 'a3-turn')
  open('a3-turn', east)
  door('a3-turn', 'a3-language-0', null, 1.206)
  teach('a3-french', 'French classroom', 'language', [9.121, -12.22, 16.747, -5.732])
  recess('a3-french-entry', 'Language passage', [14.852, -5.732, 16.747, -3.259], {
    arrival: [15.74, -3.813, 3.09],
  })
  open(east, 'a3-french-entry')
  door('a3-french-entry', 'a3-french')
  recess('east-turn3', 'Art entrance', [14.762, -1.298, 16.747, 0.136], {
    arrival: [15.295, -0.738, 2.295],
  })
  open(east, 'east-turn3')
  // Two studio classrooms open onto the same work area. Current
  // course lists combine their use, so the arrangement is illustrative.
  const artFinish = { floor: 'vct #dcc7a1', wall: 'plaster #ccb495', lamps: false }
  recess('a3-art-hall', 'Studio entry', [9.39, -1.298, 11.119, 0.136], { arrival: [10.151, -1.063, 0.217] })
  open(east, 'a3-art-hall')
  teach(
    'a3-art',
    'Visual arts studio',
    'art',
    [
      [1.15, -1.298],
      [9.39, -1.298],
      [9.39, 0.136],
      [11.119, 0.136],
      [11.119, -1.298],
      [14.762, -1.298],
      [14.762, 0.136],
      [16.747, 0.136],
      [16.747, 4.15],
      [16.747, 7.67],
      [1.15, 7.67],
    ],
    Math.PI,
    artFinish,
  )
  door('a3-art-hall', 'a3-art', null, 1.354, 'frame')
  teach('a3-drawing', 'Drawing studio', 'art', [16.747, -12.22, 24.88, -3.259], 0, artFinish)
  add(
    'a3-studio',
    'Studio work area',
    'ag-work',
    [
      [16.747, -3.259],
      [24.88, -3.259],
      [24.88, 2.258],
      [20.928, 2.258],
      [20.928, 7.67],
      [16.747, 7.67],
    ],
    artFinish,
  )
  open('a3-studio', 'a3-drawing')
  door(east, 'a3-studio', null, 1.628, 'frame')
  open('a3-art', 'a3-studio', [16.747, 6.337])
  add('a3-reading-4', 'Reading lounge', 'ag-reading', [20.928, 2.258, 24.88, 7.67], { floor: grey })
  door('a3-studio', 'a3-reading-4', [20.928, 6.654], 1.497, 'arch')
}

// Sheet 20. In this wing a narrow cross hall, instead of the deep
// lounge below, separates the lift from the row of science rooms.
function science(kit, windows) {
  const { add, hall, recess, wc, office, teach, door, open, front, mid, west, east } = kit
  hall(west, 'West hall', [-16.373, 1.628, -3.914, 3.589])
  hall(front, 'Floor lobby', [-3.914, 1.628, 2.357, 3.589]).arrival = [0.791, 2.557, -1.535]
  open(front, west)
  open(front, mid)
  centralWashrooms(kit, 4)
  recess('a4-turn', 'Lobby corner', [1.15, -1.298, 2.357, 1.628], { arrival: [1.684, 1.102, 3.406] })
  open('a4-turn', front)
  open('a4-turn', mid)
  recess('studio-turn4', 'Chemistry entrance', [-16.373, -0.845, -13.98, 1.628], {
    arrival: [-14.697, 0.969, -2.836],
  })
  recess('west-recess4', 'Geology entrance', [-8.58, -0.845, -6.639, 1.628], {
    arrival: [-7.807, 1.079, 3.04],
  })
  open(west, 'studio-turn4')
  open(west, 'west-recess4')
  teach('a4-classroom-0', 'Chemistry and society', 'classroom', [-22.59, -7.25, -14.413, -0.845], 0, {
    wall: 'plaster #d9d0b5',
  })
  door('studio-turn4', 'a4-classroom-0')
  teach('a4-geology-1', 'Geology lab', 'geology', [-14.413, -7.25, -6.639, -0.845], 0, studio)
  door('west-recess4', 'a4-geology-1')
  teach('a4-optics', 'Optics lab', 'optics', [-22.59, -0.845, -16.373, 5.882], half, studio)
  door(west, 'a4-optics')
  recess('a4-ocean-entry', 'Science passage', [-16.373, 3.589, -14.413, 5.882])
  open(west, 'a4-ocean-entry')
  teach(
    'a4-classroom-9',
    'Oceanography and chemistry',
    'classroom',
    [-22.59, 5.882, -14.413, 12.55],
    Math.PI,
  )
  door('a4-ocean-entry', 'a4-classroom-9')
  teach(
    'a4-engineering-3',
    'Engineering and physics',
    'engineering',
    [-14.413, 3.589, -6.639, 12.55],
    Math.PI,
    studio,
  )
  door(west, 'a4-engineering-3', [-9.528, 3.589], 1.336)
  teach('a4-life', 'Biology classroom', 'classroom', [-6.639, 3.589, 1.15, 12.55], Math.PI)
  door(front, 'a4-life', [-2.582, 3.589], 1.256)

  hall(east, 'East hall', [1.15, -3.259, 19.344, -1.298])
  open(east, 'a4-turn')
  teach('a4-circuits', 'Physics and circuits', 'circuits', [1.15, -12.22, 9.121, -3.259], 0, studio)
  door(east, 'a4-circuits', [2.793, -3.259], 1.255)
  add(
    'prep4',
    'Physics storage',
    'ag-instruments',
    [
      [9.121, -12.22],
      [14.852, -12.22],
      [14.852, -7.802],
      [16.732, -5.922],
      [16.732, -5.732],
      [9.121, -5.732],
    ],
    { fit: [9.121, -12.22, 14.852, -5.732] },
  )
  recess('east-turn4', 'Equipment passage', [14.852, -5.732, 16.732, -3.259], {
    arrival: [15.831, -5.164, -0.323],
  })
  open(east, 'east-turn4')
  door('east-turn4', 'prep4', null, 1.14)
  teach(
    'a4-physics-5',
    'Physical science',
    'physics',
    [
      [14.852, -12.22],
      [24.88, -12.22],
      [24.88, -3.699],
      // A short return leaves the outer window on the science side
      // and the clear corner by the 2405 cart on the lab side.
      [24.349, -3.699],
      [24.349, -4.012],
      [19.344, -4.012],
      [19.344, -3.259],
      [16.732, -3.259],
      [16.732, -5.922],
      [14.852, -7.802],
    ],
    0,
    {
      floor: 'vct #e5e1d9',
      wall: 'plaster #ede5d2',
      floorOrigin: [21.419, -2.525],
      height: 3.082,
      ceilingOrigin: [23.54, -11.872],
      lamps: false,
      windows: (edge, start, end) =>
        windows(edge, start, end).map((p) => ({
          ...p,
          base: 1.072,
          frame: 0.032,
          width: 0.614,
          rails: [],
        })),
      fit: [16.732, -12.22, 24.88, -4.012],
      arrival: [18.469, -4.501, 2.421, 0.245],
    },
  )
  door(east, 'a4-physics-5', [18.013, -3.259], 1.283)
  teach(
    'a4-classroom-7',
    'Physics classroom',
    'classroom',
    [
      [2.357, -1.298],
      [11.942, -1.298],
      [11.942, 7.67],
      [1.15, 7.67],
      [1.15, 3.589],
      [2.357, 3.589],
    ],
    Math.PI,
    { fit: [2.357, -1.298, 11.942, 7.67] },
  )
  door(east, 'a4-classroom-7', [9.097, -1.298], 1.504)
  // A small U-shaped passage goes around the teaching kitchen,
  // the two single washrooms and the office at the south windows.
  hall('a4-in', 'Physics passage', [11.942, -1.298, 13.456, 1.996])
  open(east, 'a4-in')
  hall('a4-inner', 'Office passage', [11.942, 1.996, 19.344, 3.589])
  open('a4-in', 'a4-inner')
  hall('a4-out', 'Lab passage', [17.644, -1.298, 19.344, 1.996])
  open(east, 'a4-out')
  open('a4-out', 'a4-inner')
  add('a4-kitchen', 'Physics kitchenette', 'ag-pantry', [13.456, -1.298, 15.874, 1.996], { angle: -half })
  door('a4-in', 'a4-kitchen')
  wc('east-wash4', [15.874, -1.298, 17.644, 0.349], half)
  wc('a4-east-wash', [15.874, 0.349, 17.644, 1.996], half)
  door('a4-out', 'east-wash4')
  door('a4-out', 'a4-east-wash')
  office('a4-office-8', 'Physics office', [11.942, 3.589, 16.763, 7.67], Math.PI)
  door('a4-inner', 'a4-office-8', [13.508, 3.589])
  teach(
    'a4-physics-6',
    'Physics lab',
    'physics',
    [
      [19.344, -4.012],
      [24.349, -4.012],
      [24.349, -3.699],
      [24.88, -3.699],
      [24.88, 7.67],
      [16.763, 7.67],
      [16.763, 3.589],
      [19.344, 3.589],
    ],
    0,
    {
      floor: 'vct #e5e1d9',
      wall: 'plaster #e4dbc7',
      floorOrigin: [21.419, -2.525],
      ceilingOrigin: [20.664, 0.503],
      lamps: false,
      // The ordinary full-height exterior slot has an opaque infill
      // up to desk level on the inside in the 2024 cart photographs.
      windows: (edge, start, end) =>
        windows(edge, start, end).map((p) => ({ ...p, base: 1.014, rails: [] })),
    },
  )
  door('a4-out', 'a4-physics-6', [19.344, -0.506], 1.116)
}

// Sheet 21. The office cluster fills most of the west wing. The
// teaching spaces line up with rooms in the Fall 2026 schedule.
function mathematics(kit, windows) {
  const { add, hall, recess, stock, wc, office, teach, door, open, front, mid, west, east } = kit
  const faculty = (id, outline, angle = 0, options) => office(id, 'Math office', outline, angle, options)
  hall(west, 'West hall', [-18.942, 1.628, -4.236, 3.406])
  add(front, 'Student lounge', 'ag-math-lounge', [-4.236, 1.628, 1.15, 8.322], { floor: grey })
  open(mid, front)
  open(west, front)
  recess('landing-bay5', 'Math entrance', [-2.966, -7.25, -1.555, -3.7], {
    arrival: [-1.947, -6.432, -0.349],
  })
  open(mid, 'landing-bay5')
  teach(
    'a5-math-1',
    'Mathematics · Hilbert',
    'math',
    [
      [-12.778, -7.25],
      [-2.966, -7.25],
      [-2.966, -3.7],
      [-3.914, -3.7],
      [-3.914, 1.628],
      [-8.58, 1.628],
      [-8.58, -0.845],
      [-12.778, -0.845],
    ],
    0,
    {
      fit: [-12.778, -7.25, -3.914, -0.845],
      floor: 'vct #e0cb9b',
      wall: 'plaster #d2bb8a',
      floorOrigin: [-4.002, -5.091],
      ceilingOrigin: [-4.368, -4.7],
      lamps: false,
    },
  )
  door('landing-bay5', 'a5-math-1', [-2.966, -5.814], 1.241)
  // Two short runs of offices and supply closets meet at a T.
  hall('a5-north', 'North passage', [-18.942, -4.651, -12.778, -3.15])
  hall('studio-turn5', 'Faculty passage', [-18.942, -3.15, -17.454, 1.628]).arrival = [
    -18.184, 0.643, 3.134,
  ]
  open('studio-turn5', 'a5-north')
  open('studio-turn5', west)
  faculty('a5-office-0', [-22.59, -7.25, -18.942, -3.15], half)
  door('a5-north', 'a5-office-0')
  faculty('a5-north-office', [-18.942, -7.25, -15.534, -4.651])
  door('a5-north', 'a5-north-office')
  stock('prep5', 'Academic storage', [-15.534, -7.25, -12.778, -4.651])
  door('a5-north', 'prep5')
  faculty('a5-office-2', [-22.59, -3.15, -18.942, -0.482], half)
  door('studio-turn5', 'a5-office-2')
  faculty('a5-mid-office', [-22.59, -0.482, -18.942, 2.154], half)
  door('studio-turn5', 'a5-mid-office', [-18.942, 0.716])
  stock(
    'a5-closet',
    'Supply closet',
    [-17.454, -3.15, -15.786, -1.719],
    -half,
    [-17.268, -2.638, 0.878, 0.52],
  )
  door('studio-turn5', 'a5-closet')
  add('a5-books', 'Math textbooks', 'ag-books', [
    [-17.454, -1.719],
    [-15.786, -1.719],
    [-15.786, -0.845],
    [-13.98, -0.845],
    [-13.98, 1.628],
    [-17.454, 1.628],
  ])
  door('studio-turn5', 'a5-books', [-17.454, -0.887])
  stock('a5-class-store', 'Class supplies', [-15.786, -3.15, -12.778, -0.845], Math.PI)
  door('a5-north', 'a5-class-store')
  wc('west-wash5', [-22.59, 2.154, -18.942, 4.416], half, 'compact', [-19.661, 3.259, -1.548, 0.262])
  door(west, 'west-wash5')
  hall('west-recess5', 'Office landing', [-18.942, 3.406, -13.886, 4.988])
  open(west, 'west-recess5')
  faculty('a5-corner', [-22.59, 4.416, -18.942, 8.436], half)
  hall('a5-link', 'Faculty hall', [-18.942, 4.988, -16.174, 8.322])
  open('a5-link', 'west-recess5')
  door('a5-link', 'a5-corner', [-18.942, 5.776])
  add(
    'a5-angled-store',
    'Storage',
    'ag-stock',
    [
      [-16.174, 4.988],
      [-13.886, 4.988],
      [-13.886, 7.154],
      [-14.954, 8.322],
      [-16.174, 8.322],
    ],
    { angle: -half, fit: [-16.174, 4.988, -13.886, 7.154], arrival: [-15.889, 6.785, 2.012, 0.435] },
  )
  door('a5-link', 'a5-angled-store', [-16.174, 6.768])
  stock('a5-equipment', 'Math equipment', [-13.886, 3.406, -10.639, 6.643])
  stock('a5-boards', 'Board storage', [-10.639, 3.406, -7.625, 6.643], 0, [-9.096, 6.292, 3.183, 0.287])
  hall('a5-inner', 'Inner passage', [-7.625, 3.406, -6.109, 6.643])
  open('a5-inner', west)
  wc('a5-basin', [-6.109, 3.406, -4.236, 4.918], half)
  door(front, 'a5-basin')
  add('a5-copier', 'Math copier', 'ag-copy', [-6.109, 4.918, -4.236, 6.643], {
    angle: half,
    arrival: [-4.52, 5.786, -half, 0.216],
  })
  door(front, 'a5-copier')
  hall('a5-south', 'South hall', [-12.076, 6.643, -4.236, 8.322])
  open('a5-south', 'a5-inner')
  open('a5-south', front)
  door('a5-south', 'a5-equipment')
  door('a5-south', 'a5-boards')
  add(
    'a5-branch',
    'Office junction',
    'ag-niche',
    [
      [-18.942, 8.322],
      [-14.954, 8.322],
      [-13.886, 7.154],
      [-13.886, 6.643],
      [-12.076, 6.643],
      [-12.076, 8.322],
      [-12.934, 8.322],
      [-14.794, 9.917],
      [-18.942, 9.917],
    ],
    {
      fit: [-18.942, 8.322, -14.794, 9.917],
      through: true,
      lamps: false,
      arrival: [-18.013, 9.145, 1.784],
    },
  )
  open('a5-link', 'a5-branch')
  open('a5-branch', 'a5-south')
  faculty('a5-sw', [-22.59, 8.436, -18.942, 12.55], Math.PI)
  door('a5-branch', 'a5-sw')
  wc('a5-south-wash', [-18.942, 9.917, -17.384, 12.55], half, 'compact', [-17.604, 10.914, -2.21, 0.529])
  add('a5-kitchen', 'Kitchenette', 'ag-pantry', [-17.384, 9.917, -14.794, 12.55], {
    angle: Math.PI,
    arrival: [-15.936, 10.398, -0.024, 0.361],
  })
  door('a5-branch', 'a5-kitchen', [-16.661, 9.917])
  door('a5-kitchen', 'a5-south-wash', [-17.384, 10.846])
  faculty(
    'a5-court',
    [
      [-14.794, 9.917],
      [-12.934, 8.322],
      [-11.644, 8.322],
      [-11.644, 12.55],
      [-14.794, 12.55],
    ],
    Math.PI,
    { fit: [-14.794, 9.917, -11.644, 12.55] },
  )
  door('a5-branch', 'a5-court', null, 1.097)
  faculty('a5-south-office', [-11.644, 8.322, -7.665, 12.55], Math.PI)
  door('a5-south', 'a5-south-office')
  teach('a5-meeting-6', 'Roebuck conference room', 'meeting', [-7.665, 8.322, 1.15, 12.55])
  door(front, 'a5-meeting-6', [-3.209, 8.322], 1.689, 'glass')

  // Only this level has the long horizontal bands of windows. Arrange
  // the boards on inner walls and align the two classes on either side
  // of the movable partition above the stair.
  hall(east, 'East hall', [1.15, -3.259, 19.885, -1.298])
  teach('a5-math-5', 'Calculus · Cauchy', 'math', [1.15, -12.22, 9.121, -3.259])
  door(mid, 'a5-math-5', [1.15, -4.348], 1.241)
  teach('a5-math-9', 'College algebra · Fisher', 'math', [9.121, -12.22, 19.885, -5.732])
  open('a5-math-5', 'a5-math-9')
  wc('east-wash5', [14.852, -5.732, 16.457, -3.259], 0, 'compact')
  wc('a5-east-wash', [16.457, -5.732, 18.062, -3.259], 0, 'compact')
  door(east, 'east-wash5')
  door(east, 'a5-east-wash')
  recess('east-turn5', 'Math passage', [18.062, -5.732, 19.885, -3.259], {
    arrival: [18.963, -3.858, 3.141],
  })
  open(east, 'east-turn5')
  door('east-turn5', 'a5-math-9')
  teach('a5-stats', 'Statistics · Connor', 'math', [19.885, -12.22, 24.88, -1.298])
  door(east, 'a5-stats', null, 1.366)
  // The paired strips match the long fifth-floor wall. One continues
  // beyond the partition. Keep the last full stile inside the return.
  teach('a5-math-7', 'Applied math · Germain', 'math', [1.15, -1.298, 12.526, 7.67], Math.PI, {
    lamps: false,
    floor: 'vct #e7e1cf',
    wall: 'plaster #ece6d8',
    floorOrigin: [1.278, -1.164],
    ceilingOrigin: [1.278, -1.164],
    windows: (edge, start, end) =>
      windows(edge, start, end).map((pane) => {
        if (pane.width > 5) return { ...pane, columns: 5 }
        const inset = 0.2365
        return {
          ...pane,
          mid: pane.mid + inset / 2,
          width: pane.width - inset,
          columns: 1,
          split: -0.11725,
        }
      }),
  })
  door(east, 'a5-math-7', [5.709, -1.298], 1.683)
  teach('a5-computer-8', 'Boole computer lab', 'computer', [12.526, -1.298, 24.88, 7.67], half)
  door(east, 'a5-computer-8', [16.197, -1.298], 1.472)
}
