import { rearWindows, endWindows, landingGlass, lawnWindow, seligBays } from '../selig-glazing.js'
import { seligAxis, chapelAxis, local, world } from '../layout.js'
import { westDoors } from '../selig-stair.js'
import { upperHall } from './selig-upper.js'
import { lowerThreshold, cedarHalf } from './selig-stairs.js'
import { bridgeDoor, passageDoor, passageWidth } from './vault-stair.js'
import { exit, finish, level, link, room, cab } from './plan.js'

// Dimensions follow the model of the former convent. Public outlines
// (ASMSA, June 2024, pp. 23–25) guide the stairs, hall and partial basement.
// Room divisions and the arrangement of individual beds are illustrative.
const stone = 'stone #c2b8aa'
const carpet = 'carpet #96938d'
const lo = -1.04,
  hi = 1.06,
  east = upperHall.stair
// In the public drawings the conference room occupies the narrow
// west end, behind a pair of doors from the open community room.
const meetingWall = -13,
  kitchenWall = -5.28,
  diningEdge = -9.99
// The games area and kitchen are zones within larger open rooms.
// Their map boundaries leave room to walk between furniture groups.
const lobbyEast = 0.986,
  lobbyWest = -2.294,
  gameEdge = lobbyWest,
  lowerAisle = -0.24
// Use the exterior's sill elevations for each storey and facade.
const bases = [203.56, 206.54, ...westDoors.map((d) => d.base)]
function glazing(level) {
  return (edge, start, end) => {
    if (!level) return []
    const length = end - start
    const rear = edge.dx > 0.99 && Math.abs(edge.z + 4.9) < 0.06
    const eastEnd = edge.dz > 0.99 && Math.abs(edge.x - 16.96) < 0.06
    const westEnd = edge.dz < -0.99 && Math.abs(edge.x + 16.96) < 0.06
    if (rear || eastEnd || westEnd) {
      const row = rear ? rearWindows(level) : endWindows(level, eastEnd)
      return row
        .map(({ x, width, base, head, columns, rail }) => ({
          mid: (rear ? x - edge.x : (x - edge.z) / edge.dz) - start,
          // In both furnished and empty rooms the inside ledge is
          // nearly level with the mattress. Retain the deeper reveal
          // in the exterior brickwork.
          width,
          base: level > 1 && (rear || x < 0) ? (rear ? 0.842 : 0.865) : base - bases[level],
          head: head - bases[level],
          columns,
          rails: rail == null ? [] : [rail - bases[level]],
          style: 'black',
        }))
        .filter((p) => Math.min(p.mid, length - p.mid) > p.width / 2 + 0.065)
    }
    if (edge.dx > -0.99) return []
    const windows = []
    for (const x of [...seligBays[level], landingGlass]) {
      const mid = (x - edge.x) / edge.dx - start
      if (mid <= 0.365 || mid >= length - 0.365) continue
      const full = x === landingGlass
      const bay = lawnWindow(level, x)
      const max = full ? 1.576 : bay.width
      const width = Math.min(max, 2 * Math.min(mid, length - mid) - 0.24)
      if (width <= 0.49) continue
      const y = bases[level]
      const base = full ? [0, 208.23 - y, 0.022, 0.022][level] : bay.base - y
      const head = full ? [0, 210.416 - y, 2.952, 215.1 - y][level] : bay.head - y
      const rails = full ? [210.02 - y, 214.19 - y].filter((h) => h > base && h < head) : [bay.rail - y]
      windows.push({ mid, width, base, head, rails, style: 'black', columns: full ? 2 : 1 })
    }
    return windows
  }
}
function upperGlass(L) {
  const windows = glazing(L)
  return (edge, start, end) =>
    windows(edge, start, end).map((p) => ({ ...p, base: 1.35, rails: [p.head - 0.33] }))
}
// Across all four drawings the elevator opens to the hall, with a
// narrow service bay towards the lawn. Use the same footprint for
// the car between stops. Keep the extra space accessible behind it.
const elevatorFront = 1.399
const elevatorBack = 3.268
const landingStart = -0.347
const carSide = -0.159
function behindLift(a, b) {
  return [
    [a, b],
    [lobbyWest, b],
    [lobbyWest, elevatorBack],
    [carSide, elevatorBack],
    [carSide, elevatorFront],
    [lobbyEast, elevatorFront],
    [lobbyEast, 5.01],
    [a, 5.01],
  ]
}
function circulation(f, L) {
  const hall = L ? 'hall-' + L : 'common-hall'
  const landing = ['link-lower', 'landing', 'selig-2', 'selig-3'][L]
  const lift = 'lift-' + L
  const lower = L < 1,
    upper = L > 1
  const rear = upper ? upperHall.rear : lo,
    lawn = upper ? upperHall.lawn : hi,
    end = upper ? upperHall.end : east
  const left = upper ? -16.96 : kitchenWall
  // The landing is a section of the open corridor. Keep the light
  // panel above the eastern jamb entirely in this section.
  const apron = upper ? 1.326 : lobbyEast
  const stop = lower ? lowerAisle : landingStart
  const footprint = lower
    ? [left, lowerAisle, lobbyWest, lawn]
    : [
        [left, rear],
        [end, rear],
        [end, lawn],
        [apron, lawn],
        [apron, stop],
        [lobbyWest, stop],
        [lobbyWest, lawn],
        [left, lawn],
      ]
  room(f, hall, lower ? 'Lower hall' : 'Selig corridor', 'corridor', footprint, {
    selig: 'hall',
    lamps: false,
    windows: false,
    wall: 'plaster #f5f4f1',
    ...(L >= 2 ? { ceiling: 'plaster #f1f2ef', floor: 'sealed #dfd6c6' } : {}),
  })
  room(
    f,
    lift,
    'Elevator lobby',
    'seligLobby',
    upper
      ? [
          [lobbyWest, stop],
          [apron, stop],
          [apron, lawn],
          [lobbyEast, lawn],
          [lobbyEast, elevatorFront],
          [lobbyWest, elevatorFront],
        ]
      : [lobbyWest, stop, lobbyEast, elevatorFront],
    {
      ...(upper ? { floor: 'sealed #dfd6c6', wall: 'plaster #fcfcff' } : {}),
      selig: 'lift',
      windows: false,
      lamps: false,
    },
  )
  cab(f, lift, [lobbyWest, elevatorFront, carSide, elevatorBack], [-1.308, elevatorFront, Math.PI, 1.003])
  // Treat the area at the buttons as part of the walking surface.
  // For the lower hall the east edge opens into the Student Union.
  link(f, hall, lift, 0, [lobbyWest, 0.58], 'open')
  link(f, lower ? 'commons' : hall, lift, 0, [-0.654, stop], 'open')
  link(f, lower ? 'union' : hall, lift, 0, [apron, 0.58], 'open')
  room(
    f,
    landing,
    L === 1 ? 'Selig landing' : 'East landing',
    'seligStair',
    // On G the lower stair begins at the south edge of the passage.
    // Split this edge at that corner to keep the whole passage open.
    lower
      ? [
          [east, lo],
          [16.96, lo],
          [16.96, 5.24],
          [east, 5.24],
          [east, lowerThreshold],
        ]
      : upper
        ? [
            [end, rear],
            [16.96, rear],
            [16.96, 5.01],
            [upperHall.stair, 5.01],
            [upperHall.stair, lawn],
            [end, lawn],
          ]
        : [east, lo, 16.96, 5.01],
    {
      selig: 'east',
      ...(upper ? { hallBay: upperHall, wall: 'plaster #fcfcff', floor: 'sealed #dfd6c6' } : {}),
      stack: 'selig-east',
      stair: true,
      lamps: false,
      windows: glazing(L),
    },
  )
  link(f, lower ? 'union' : hall, landing, 0, [end, 0], 'open')
  if (!L) return
  const center = 'stair-' + L
  const sill = [0, 208.426, 211.543, 214.604][L] - bases[L]
  const high = L === 3 ? 3.348 : bases[L + 1] - bases[L] - 0.102
  room(f, center, 'Cedar landing', 'seligStair', [-cedarHalf, -6.191, cedarHalf, rear], {
    selig: 'center',
    stack: 'selig-center',
    stair: true,
    height: high,
    lamps: false,
    windows: (e, a, b) =>
      e.dx > 0.99 && b - a > 2.2
        ? [
            {
              mid: (b - a) / 2,
              base: sill,
              head: Math.min(high - 0.037, sill + 1.491),
              width: 1.525,
              style: 'black',
              columns: 2,
              rails: [sill + 1.086],
            },
          ]
        : false,
  })
  if (upper) link(f, hall, center, 2.316, [0, rear], 'arch').clear = 2.326
  else link(f, hall, center, 0, null, 'open')
  if (L === 1) {
    exit(f, landing, 15.79, 5.01, 1.89, {
      id: 'chapel',
      threshold: -1.133,
      clear: 2.235,
      transom: { style: 'black', columns: 2, rails: [] },
    })
    exit(f, center, 0.005, -6.191, 1.795, {
      id: 'cedar',
      threshold: 205.072 - bases[1],
      clear: 2.206,
      transom: { style: 'black', columns: 2, rails: [] },
    })
  }
  if (L > 2) return

  // Meet the chapel on its own (rotated) wall plane. The upper bridge
  // has a ribbon of windows facing the lawn above the enclosed passage.
  const chapel = (u, v) => local(seligAxis, ...world(chapelAxis, u, v))
  const join = (v) => {
    const [x, z] = chapel(-5.105, v),
      [u, t] = chapel(-11.63, v)
    return [16.96, z + ((16.96 - x) * (z - t)) / (x - u)]
  }
  const id = L === 1 ? 'passage' : 'bridge'
  room(
    f,
    id,
    L === 1 ? 'Chapel passage' : 'Gallery bridge',
    'passage',
    [join(-8.12), chapel(-5.105, -8.12), chapel(-5.105, -4.68), join(-4.68)],
    { selig: 'passage', lamps: false, windows: (e) => (L === 2 && e.dx < -0.5 ? 'curtain' : false) },
  )
  link(f, landing, id, 1.58, [16.96, 0.01])
  exit(f, id, ...chapel(-5.105, L === 1 ? passageDoor : bridgeDoor), L === 1 ? passageWidth : 1.173, {
    route: L === 1 ? 'auditorium/nave' : 'auditorium/balcony',
    label: L === 1 ? 'Selig Auditorium' : 'Balcony',
    clear: 2.278,
  })
}
function common() {
  const f = level('common', 'G', 'Student Union', bases[0], 2.716, {
    finish: 'stone #afa6a0',
    main: 'union',
  })
  const exposed = { ceiling: 'plaster #d3d1cf', lamps: false, windows: glazing(0), wall: 'plaster #e2e0dc' }
  room(f, 'union', 'Student Union', 'union', [lobbyEast, -4.9, east, 5.01], { ...exposed, selig: 'union' })
  room(f, 'commons', 'Games area', 'meeting', [gameEdge, -4.9, lobbyEast, lowerAisle], {
    ...exposed,
    selig: 'games',
  })
  room(f, 'alcove', 'Study nook', 'study', [east, -4.9, 16.96, lo], { ...exposed, selig: 'nook' })
  room(f, 'laundry', 'Laundry room', 'laundry', [kitchenWall, -4.9, gameEdge, lowerAisle], {
    selig: 'laundry',
    windows: false,
    floor: 'tile #c3beb5',
    keywords: 'washing machines dryers folding counter',
  })
  // The lower drawing separates the store from a small washroom.
  // Its recessed entrance is east of the lift and the two plumbing
  // fixtures are set across the short return behind the car.
  room(
    f,
    'utility-0',
    'Utility room',
    'supportShop',
    [
      [kitchenWall, hi],
      [lobbyWest, hi],
      [lobbyWest, elevatorBack],
      [-1.462, elevatorBack],
      [-1.462, 5.01],
      [kitchenWall, 5.01],
    ],
    {
      fit: [kitchenWall, hi, lobbyWest, 5.01],
      selig: 'utility',
      angle: Math.PI,
      windows: false,
      keywords: 'storage supplies',
    },
  )
  room(
    f,
    'wash-0',
    'Washroom',
    'bathSuite',
    [
      [carSide, elevatorFront],
      [lobbyEast, elevatorFront],
      [lobbyEast, 5.01],
      [-1.462, 5.01],
      [-1.462, elevatorBack],
      [carSide, elevatorBack],
    ],
    {
      selig: 'wash',
      publicWash: true,
      windows: false,
      lamps: false,
      floor: 'tile #cac9c1',
    },
  )
  circulation(f, 0)
  link(f, 'union', 'commons', 0, null, 'open')
  link(f, 'union', 'alcove', 0, null, 'open')
  link(f, 'alcove', 'link-lower', 0, null, 'open')
  exit(f, 'alcove', 16.96, -3.72, 1.17, { id: 'union', clear: 2.17, solid: true })
  link(f, 'common-hall', 'utility-0', 1.122).finish = 'metal #aaa9a6'
  link(f, 'lift-0', 'wash-0', 0.843).finish = 'metal #aaa9a6'
  link(f, 'common-hall', 'laundry', 1.546).finish = 'metal #aaa9a6'
  return f
}
function publicFloor(f) {
  const windows = glazing(1)
  const open = { windows, lamps: false, ceiling: 'plaster #eeede7' }
  room(f, 'h1n1', 'Conference room', 'meeting', [-16.96, -4.9, meetingWall, 5.01], {
    windows,
    selig: 'meeting',
    keywords: 'meeting lawn entrance',
  })
  exit(f, 'h1n1', -15.12, 5.01, 1.85, { id: 'lawn', clear: 2.235 })
  room(f, 'h1s0', 'Community room', 'lounge', [meetingWall, -4.9, kitchenWall, hi], {
    ...open,
    selig: 'lawn',
  })
  room(f, 'h1n0', 'Dining area', 'lounge', [meetingWall, hi, diningEdge, 5.01], {
    ...open,
    selig: 'dining',
  })
  room(f, 'kitchen', 'Community kitchen', 'kitchen', [diningEdge, hi, kitchenWall, 5.01], {
    ...open,
    selig: 'kitchen',
    angle: -Math.PI / 2,
  })
  link(f, 'h1s0', 'h1n1', 1.706, [meetingWall, -0.072])
  for (const id of ['hall-1', 'h1n0', 'kitchen']) link(f, 'h1s0', id, 0, null, 'open')
  link(f, 'h1n0', 'kitchen', 0, null, 'open')
  const office = { windows, floor: carpet }
  room(f, 'reading', 'Study room', 'reading', [kitchenWall, -4.9, -cedarHalf, lo], {
    ...office,
    selig: 'reading',
    keywords: 'resource room reading',
  })
  room(f, 'wash-1', 'Washroom', 'bathSuite', [cedarHalf, -4.9, 4.93, lo], {
    selig: 'wash',
    sharedBasin: true,
    windows: upperGlass(1),
    floor: 'tile #cac9c1',
  })
  room(f, 'living', 'Living room', 'lounge', [4.93, -4.9, 9.54, lo], {
    ...office,
    selig: 'living',
    keywords: 'kitchenette',
  })
  // The wide rear window spans the stair line, so the welcome
  // lounge continues west of the landing on the other side of the hall.
  const welcomeWall = 13.185
  room(f, 'h1n2', 'Student services', 'office', [9.54, -4.9, welcomeWall, lo], {
    ...office,
    selig: 'office',
  })
  room(f, 'reception', 'Welcome lounge', 'reception', [welcomeWall, -4.9, 16.96, lo], {
    ...office,
    selig: 'nook',
  })
  room(f, 'utility', 'Utility room', 'supportShop', behindLift(kitchenWall, hi), {
    fit: [kitchenWall, hi, lobbyWest, 5.01],
    selig: 'utility',
    angle: Math.PI,
    windows: upperGlass(1),
    keywords: 'storage supplies',
  })
  room(f, 'h1s1', 'Mental Health Hub', 'wellbeing', [lobbyEast, hi, 7.36, 5.01], {
    ...office,
    angle: Math.PI,
    selig: 'wellbeing',
  })
  room(f, 'h1s2', 'Offices', 'office', [7.36, hi, east, 5.01], {
    ...office,
    angle: Math.PI,
    selig: 'office',
  })
  for (const id of ['reading', 'living', 'h1n2', 'wash-1', 'utility', 'h1s1', 'h1s2'])
    link(f, 'hall-1', id, 1.19)
  link(f, 'landing', 'reception', 1.495)
  for (const door of f.links) if (door.style === 'door') door.finish = 'metal #a6a6a3'
}
function upperFloor(f, L) {
  const { rear: lo, lawn: hi, stair: frontEnd, end: hallEnd } = upperHall
  const landing = 'selig-' + L
  const windows = glazing(L),
    hall = 'hall-' + L
  const prefix = 'h' + L
  const west = westDoors.find((d) => d.storey === L)
  // The modeled push bar and leaf are furnished with the hall.
  exit(f, hall, west.x, west.z, west.width, {
    id: 'west-' + L,
    style: 'arch',
    solid: true,
    clear: 2.17,
    stairOnly: true,
    seligLevel: west.level,
    label: 'West stair · Floor ' + L,
  })
  // The door centres are staggered. The final two face the extension
  // of the corridor across the entrance to the east stair.
  const rearDoors = [-14.203, -9.897, -8.39, -4.075, 2.016, 6.203, 9.679, 13.985]
  const lawnDoors = [-16.008, -11.866, -8.39, 7.543, 13.087]
  function single(side, i, a, b, from = hall) {
    const id = prefix + side + i
    const front = side === 's'
    const entry = front ? lawnDoors[i] : rearDoors[i]
    room(f, id, 'Single room', 'bedroom', [a, front ? hi : -4.9, b, front ? 5.01 : lo], {
      selig: 'single',
      entry,
      basinSide: front ? [-1, 1, -1, -1, 1][i] : i % 2 === 0 ? 1 : -1,
      windows,
      floor: 'sealed #d5c7af',
      angle: front ? Math.PI : 0,
      variant: (i + (front ? 7 : 1) + L * 3) % 6,
    })
    const door = link(f, from, id, 1.033, [entry, front ? hi : lo])
    // The jamb on the swing side changes at the western pair. The
    // last doorway on the lawn faces the opposite way to its neighbours.
    door.hinge = front ? (i === 4 ? 1 : -1) : i < 2 ? -1 : 1
  }
  const bays = [-16.96, -12.54, -9.111, -5.769, -cedarHalf, cedarHalf, 4.513, 8.893, hallEnd, 16.96]
  for (let i = 0; i < 8; i++) {
    const a = i + (i < 4 ? 0 : 1)
    single('n', i, bays[a], bays[a + 1], i === 7 ? 'selig-' + L : hall)
  }
  // In the two upper-storey drawings, three of the five lawn-side
  // bedrooms lie west of the service rooms and two lie to the east.
  const front = [-16.96, -12.54, -9.111, -4.976]
  for (let i = 0; i < 3; i++) single('s', i, front[i], front[i + 1])
  single('s', 3, 6.876, 10.116)
  single('s', 4, 10.116, frontEnd, landing)
  // The service bay is west of the lift. East of it the public upper
  // floor drawings show a larger washroom followed by a mirrored pair.
  room(f, 'storage-' + L, 'Storage room', 'supportShop', behindLift(-4.976, hi), {
    fit: [-4.976, hi, lobbyWest, 5.01],
    selig: 'utility',
    angle: Math.PI,
    windows: upperGlass(L),
    keywords: 'storage supplies',
  })
  link(f, hall, 'storage-' + L, 1.132)
  for (const [i, a, b, side, door] of [
    [0, lobbyEast, 3.183, 0, 2.242],
    [2, 3.183, 5.03, -1, 3.824],
    [3, 5.03, 6.876, 1, 6.235],
  ]) {
    const id = 'wash-' + L + '-' + i
    room(f, id, 'Washroom', 'bathSuite', [a, hi, b, 5.01], {
      selig: 'wash',
      angle: Math.PI,
      washSide: side,
      windows: upperGlass(L),
      floor: 'ceramic #d1cbc1',
      floorOrigin: [a + 0.115, hi + 0.127],
    })
    link(f, hall, id, side ? 0.95 : 1.136, [door, hi]).hinge = side < 0 ? 1 : -1
  }
  for (const door of f.links) {
    door.finish = 'metal #c2c2c1'
    // Upper corridors use small wall-mounted identification plates.
    if ((door.from === hall || door.from === landing) && door.style === 'door' && door.to !== 'bridge') {
      door.plaque = false
      door.clear = 2.141
      door.residenceTrim = true
      door.finish = door.to.startsWith('wash-') ? '#cfc5b9' : 'metal #a3a1a0'
    }
  }
}
function floor(L) {
  const f = level(
    'selig-' + L,
    String(L),
    L === 1 ? 'Commons and meetings' : 'Residence hall',
    bases[L],
    2.798,
    { finish: stone, main: L === 1 ? 'landing' : 'selig-' + L },
  )
  circulation(f, L)
  if (L === 1) publicFloor(f)
  else upperFloor(f, L)
  return f
}
export const seligHall = finish({
  id: 'selig-hall',
  name: 'Helen Selig Hall',
  short: 'Selig Hall',
  site: 2,
  group: 'campus',
  axis: seligAxis,
  entry: 'union',
  previousRooms: new Map([
    ['study-2', 'h2s3'],
    ['study-3', 'h3s3'],
  ]),
  highlights: ['union', 'landing', 'h1n1', 'h2n0', 'kitchen', 'passage', 'bridge'],
  summary:
    'Walk in from the garden, lawn or lower Student Union entrance. Visit the community kitchen and furnished single rooms or take the bridge to the auditorium gallery.',
  evidence:
    'Public plans and restoration photos guide the layout and finishes. The 26 beds match the school’s reported total. Room use, furnishings and connector dimensions are approximate.',
  source: 'https://www.asmsa.org/news/selig-hall-renovation-project-earns-preservation-recognition/',
  floors: [common(), floor(1), floor(2), floor(3)],
})
// The garden half-flight does not continue to the lower storey, so
// connectLevels cannot infer its cutout from another full floor.
seligHall.rooms.get('stair-1').room.customFloor = true
