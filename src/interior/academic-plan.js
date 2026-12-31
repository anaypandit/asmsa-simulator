import { academicEntrance } from '../automatic-door.js'
import { academicBays, academicBand } from '../academic-bays.js'
import { academicAxis } from '../layout.js'
import { exit, finish, level, link, room, cab } from './plan.js'
import { cornerPosts } from './academic-posts.js'
import { teachingFloor } from './academic-upper.js'
import { half } from './model.js'

import { identifyClassrooms, previousRooms } from './academic-classes.js'

const subjects = [
  'Academic commons',
  'Biology and chemistry',
  'Languages, humanities and art',
  'Science and engineering',
  'Mathematics',
]

// Select the actual elevation before projecting the slots onto the
// floor polygon. The openings on opposite faces are staggered, and
// the two ends have different numbers of lights than the long walls.
function academicPanes(L) {
  return (edge, start, end) => {
    const w = end - start
    if (Math.abs(edge.dx * edge.dz) > 0.001 || w < 0.79) return []
    const side = Math.abs(edge.dx) < 0.5
    const east = edge.x + edge.dx * ((start + end) * 0.5) > 1.15
    const name = side
      ? edge.x > 20
        ? 'eastEnd'
        : edge.x < -20
          ? 'westEnd'
          : ''
      : (east ? 'east' : 'west') + (edge.dx > 0 ? 'North' : 'South')
    const groups = academicBays[name] || []
    const specs = []
    const coord = (t) => (side ? (t - edge.z) / edge.dz : (t - edge.x) / edge.dx) - start
    const inset = side ? 0.3565 : 0.355
    for (const [index, pair] of groups.entries()) {
      const [a, b] = pair
      if (L === 5) {
        // The two 2021 classroom angles constrain the inside edge
        // behind the high glass. The wide pier has a deep reveal.
        const [u, v] = academicBand(groups, index)
        const lo = Math.max(0.137, Math.min(coord(u), coord(v)))
        const hi = Math.min(w - 0.137, Math.max(coord(u), coord(v)))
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
        continue
      }
      if (index === 2 && name === 'westSouth' && L < 3) continue
      for (const t of [a + inset, b - inset]) {
        if (index === 2 && name === 'westNorth' && L === 1 && t > b - 1) continue
        const mid = coord(t)
        // At the second-floor projection the west return covers one
        // jamb. Keep the part of the opening that remains visible.
        if (mid < 0 || mid > w) continue
        // A001 shows a 710–713 mm masonry opening, with a 610 mm
        // frame, and glazing around 175 mm behind the outside face.
        const lo = Math.max(0.005, mid - inset + 0.05),
          hi = Math.min(w - 0.005, mid + inset - 0.05)
        specs.push({
          mid: (lo + hi) * 0.5,
          width: hi - lo,
          frame: 0.026,
          reveal: 0.175,
          base: 0.168,
          head: 3.043,
          style: 'black',
          rails: [1.617],
        })
      }
    }
    return specs
  }
}
// ASMSA-FB-25-005 sheets A001/A100/A101. Register the two 65 ft deep
// wings and the long dimension of 156 ft against the modeled shell.
// Coordinates are partition axes in local metres. The five corner
// posts project from the original outer wall dimensions.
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
    east
      ? [L === 0 ? 7.851 : 9.121, -5.732, 14.852, -3.259]
      : L === 1
        ? [
            [-13.98, -0.845],
            [-8.58, -0.845],
            [-8.58, 0.408],
            [-9.898, 0.408],
            [-9.898, 1.628],
            [-13.98, 1.628],
          ]
        : [-13.98, -0.845, -8.58, 1.628],
    {
      windows: false,
      stair: true,
      east,
      stack: east ? 'academic-east' : 'academic-west',
      // A200 shows the underside of the roof 14 feet above level 5.
      height: L === 5 ? 14 * 0.3048 : f.height,
      lamps: false,
      floor: vinyl,
      wall: 'stairPaint #cbc9c9',
      ceiling: 'stairPaint #cccac9',
    },
  )
  return id
}
// The openings on A001 are offset towards the north wall of each
// car. The centre partition and both stop sequences are estimates.
function lifts(f, lobby) {
  cab(f, lobby, [-3.914, -3.7, -1.555, -1.036], [-1.555, -2.852, Math.PI / 2, 1.124], 'A')
  cab(f, lobby, [-3.914, -1.036, -1.555, 1.628], [-1.555, -0.129, Math.PI / 2, 1.124], 'B')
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
  lifts(f, 'lower-recess')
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
function entranceLevel(f) {
  const front = 'entry',
    mid = 'crossing1',
    west = 'west1',
    east = 'east1'
  const cross = { windows: false, lamps: false }
  const wing = { windows: academicPanes(1) }
  // A100, photo 4. The glazing returns around the east corner. A bay
  // on each side of the projecting airlock has a deep transom bar.
  const storefront = (e, start, end) => {
    const w = end - start,
      side = Math.abs(e.dx) < 0.1
    const inset = side ? 0.123 : 0.057
    return [
      {
        mid: w / 2,
        width: w - 2 * inset,
        base: 0.057,
        head: 3.172,
        style: 'black',
        frame: 0.056,
        columns: side ? 3 : 2,
        rails: [2.284],
      },
    ]
  }
  // The main lobby sits south of the lift bank. There are two parallel
  // corridors, at different offsets in their respective wings.
  room(
    f,
    front,
    'Academic entrance',
    'academicLobby',
    [
      [-6.639, 1.628],
      [1.15, 1.628],
      [1.15, 11.122],
      [-1.08, 11.122],
      [-1.08, 9.96],
      [-4.45, 9.96],
      [-4.45, 11.122],
      [-6.639, 11.122],
    ],
    {
      windows: storefront,
      lamps: false,
      floor: vinyl,
      earlierFloor: { setup: 'reception', material: 'vct #beb3a2' },
      ceilingOrigin: [0.2426, 5.0645],
      wall: 'plaster #d4c4ae',
      keywords: '2108 Dolphin Echoes alumni reception Whittington',
    },
  )
  const { x, z, width, clear, head, frame: span } = academicEntrance
  const sidelight = (span - width) / 2
  room(f, 'vestibule', 'Glass vestibule', 'ag-entry', [-4.45, 9.96, -1.08, 12.55], {
    windows: (e, start, end) =>
      Math.abs(e.dx) < 0.1
        ? false
        : [
            {
              mid: start === 0 ? end - sidelight / 2 : sidelight / 2,
              width: sidelight,
              base: 0.061,
              head,
              // The fixed side glass shares the automatic door's framing.
              install: (g, w, low, high) =>
                g.box(0, (high + low) / 2, 0, w, high - low, 0.012, 'view #fff opening'),
            },
          ],
    lamps: false,
    ceilingOrigin: [0.2426, 5.0645],
    wall: 'brick #c39c72',
    floor: 'vct #ccc5b8',
  })
  const transom = { head, style: 'black', columns: 2, rails: [] }
  exit(f, 'vestibule', x, z, width, { clear, transom, plaque: false, automatic: academicEntrance })
  Object.assign(link(f, front, 'vestibule', 1.846, [-2.765, 9.96], 'glass'), {
    plaque: false,
    clear: 2.146,
    transom: { ...transom, columns: 1 },
    storefront: true,
    finish: 'metal #282221',
  })
  room(f, mid, 'Elevator hall', 'ag-elevator', [-1.555, -7.25, 1.15, 1.628], {
    ...cross,
    windows: wing.windows,
  })
  link(f, front, mid, 0, null, 'open')
  // The 2155 door sits back from the cross hall. Its alcove shares
  // the hall floor and stops at the partition between the flights.
  room(
    f,
    west,
    'West hall',
    'corridor',
    [
      [-16.72, 1.628],
      [-9.898, 1.628],
      [-9.898, 0.408],
      [-8.58, 0.408],
      [-8.58, 1.628],
      [-6.639, 1.628],
      [-6.639, 3.589],
      [-16.72, 3.589],
    ],
    {
      ...wing,
      fit: [-16.72, 1.628, -6.639, 3.589],
      galleryWall: 'a1-writing',
      wall: 'plaster #b5a594',
      ceiling: 'tile #d1c9ba',
      lamps: false,
    },
  )
  link(f, front, west, 0, null, 'open')
  room(f, 'west-recess1', 'Gallery alcove', 'ag-niche', [-8.58, -0.845, -6.639, 1.628], cross)
  link(f, west, 'west-recess1', 0, null, 'open')
  room(f, 'landing-bay1', 'Lift recess', 'ag-niche', [-6.639, -0.845, -3.914, 1.628], {
    ...cross,
    through: true,
  })
  link(f, 'west-recess1', 'landing-bay1', 0, null, 'open')
  link(f, front, 'landing-bay1', 0, null, 'open')
  room(f, east, 'East hall', 'corridor', [1.15, -3.259, 16.778, -1.298], wing)
  link(f, mid, east, 0, null, 'open')
  Object.assign(link(f, west, stair(f, 1, false), 1.013, [-9.275, 0.408], 'door'), {
    frame: 'enamel #7b9e96',
    finish: 'enamel #668c80',
    clear: 2.13,
    hinge: 1,
    swingOut: true,
    quarterTurn: true,
    ajarOn: 'reception',
    solid: true,
    plaque: false,
  })
  link(f, east, stair(f, 1, true), 1.044, [9.908, -3.259], 'frame')
  return { front, mid, west, east }
}

// The drawings predate changes in how the two boardrooms are used.
// Match the partitions to A001 and the classes to the Fall 2026 schedule.
function groundFloor(f, keys) {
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
  put('a1-meeting-3', '3D art studio', 'ag-sculpture', [-22.59, 5.17, -14.475, 12.55], { floor: vinyl })
  door('ag-west-foyer', 'a1-meeting-3', [-15.13, 5.17], 1.011)
  put('a1-writing', 'English and history', 'classroom', [-14.475, 3.589, -6.639, 12.55], {
    angle: Math.PI,
    floor: vinyl,
  })
  door('a1-meeting-3', 'a1-writing', [-14.475, 5.994], 1.043)
  Object.assign(door(front, 'a1-writing', [-6.639, 9.192], 1.025), {
    residenceTrim: true,
    hinge: 1,
    swingOut: true,
    ajarOn: 'reception',
    finish: 'plaster #c5ae93',
    clear: 2.152,
    plaque: false,
  })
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
  put('ag-office-a', 'Music office', 'ag-office', [1.15, 3.187, 5.831, 7.67], { angle: Math.PI })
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
function teachingLevel(L) {
  const f = level(
    'academic-' + L,
    String(L),
    subjects[L - 1],
    record + rise[L],
    L === 5 ? 3.72 : L === 1 ? 3.19 : 3.24,
    { finish: vinyl, main: L === 1 ? 'entry' : 'crossing' + L },
  )
  if (L === 1) groundFloor(f, entranceLevel(f))
  else teachingFloor(f, L, academicPanes(L), stair)
  lifts(f, 'crossing' + L)
  cornerPosts(f)
  identifyClassrooms(f)
  return f
}
export const academic = finish({
  id: 'academic-building',
  name: 'Academic Building',
  site: 4,
  short: 'Academic',
  axis: academicAxis,
  previousRooms,
  entry: 'entry',
  group: 'campus',
  highlights: [
    'entry',
    'a1-ceramics-0',
    'a1-writing',
    'a2-biology-0',
    'a3-art',
    'a4-physics-6',
    'a5-math-1',
  ],
  summary:
    'Walk through the glass vestibule, visit the arts and science rooms or take either stair to the fifth floor.',
  evidence:
    'First-floor walls and stair rises follow 2025 drawings. The other levels use 2024 diagrams, with teaching spaces updated from the Fall 2026 schedule. Partitions, furnishings and some room uses are approximate.',
  source:
    'https://ualr.edu/procurement/wp-content/uploads/sites/238/2025/06/ASMSA-FB-25-005-LittlePine_QuestionsAnswers-06.06.2025.pdf#page=1',
  floors: [basement(), ...[1, 2, 3, 4, 5].map(teachingLevel)],
})
