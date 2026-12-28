import { rearWindows, endWindows, landingGlass, lawnWindow, seligBays } from '../selig-glazing.js'
import { seligAxis, chapelAxis, local, world } from '../layout.js'
import { lowerThreshold } from './selig-stairs.js'
import { bridgeDoor, passageDoor, passageWidth } from './vault-stair.js'
import { exit, finish, level, link, room, cab } from './plan.js'

// Dimensions follow the model of the former convent. Public outlines
// (ASMSA, June 2024, pp. 23–25) guide the stairs, hall and partial basement.
// Room divisions and the arrangement of individual beds are illustrative.
const stone = 'stone #c2b8aa'
const carpet = 'carpet #96938d'
const lo = -1.04,
  hi = 1.06,
  east = 13.185
// In the public drawings the conference room occupies the narrow
// west end, behind a pair of doors from the open community room.
const meetingWall = -13,
  kitchenWall = -5.28,
  diningEdge = -9.99
// The games area and kitchen are zones within larger open rooms.
// Their map boundaries leave room to walk between furniture groups.
const gameEdge = -2.85,
  lowerAisle = -0.24
// Use the exterior's sill elevations for each storey and facade.
const bases = [203.56, 206.54, 209.682, 212.843]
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
function circulation(f, L) {
  const hall = L ? 'hall-' + L : 'common-hall'
  const landing = ['link-lower', 'landing', 'selig-2', 'selig-3'][L]
  const lift = 'lift-' + L
  const lower = L < 1
  room(
    f,
    hall,
    lower ? 'Lower hall' : 'Selig corridor',
    'corridor',
    [L > 1 ? -16.96 : kitchenWall, lower ? lowerAisle : lo, lower ? 0.61 : east, hi],
    {
      selig: 'hall',
      lamps: false,
      windows: false,
      wall: 'plaster #f5f4f1',
      ...(L >= 2 ? { ceiling: 'plaster #f1f2ef', floor: 'sealed #dfd6c6' } : {}),
    },
  )
  room(f, lift, 'Elevator lobby', 'seligLobby', [-2.67, hi, 0.61, 3.49], {
    selig: 'lift',
    windows: false,
    lamps: false,
  })
  cab(f, lift, [-2.67, 3.49, 0.61, 5.01], [-1.03, 3.49, Math.PI, 1.26])
  link(f, hall, lift, 0, null, 'open')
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
      : [east, lo, 16.96, 5.01],
    {
      selig: 'east',
      stack: 'selig-east',
      stair: true,
      lamps: false,
      windows: glazing(L),
    },
  )
  link(f, lower ? 'union' : hall, landing, 0, [east, 0], 'open')
  if (!L) return
  const center = 'stair-' + L
  const sill = [0, 208.426, 211.543, 214.604][L] - bases[L]
  const high = L === 3 ? 3.348 : bases[L + 1] - bases[L] - 0.102
  room(f, center, 'Cedar landing', 'seligStair', [-1.743, -6.191, 1.741, lo], {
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
  link(f, hall, center, 0, null, 'open')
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
  room(f, 'union', 'Student Union', 'union', [0.61, -4.9, east, 5.01], { ...exposed, selig: 'union' })
  room(f, 'commons', 'Games area', 'meeting', [gameEdge, -4.9, 0.61, lowerAisle], {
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
  room(f, 'wash-0', 'Washroom', 'bathSuite', [kitchenWall, hi, -2.67, 5.01], {
    selig: 'wash',
    angle: Math.PI,
    publicWash: true,
    windows: false,
    floor: 'tile #cac9c1',
  })
  circulation(f, 0)
  link(f, 'common-hall', 'union', 0, null, 'open')
  link(f, 'common-hall', 'commons', 0, null, 'open')
  link(f, 'union', 'commons', 0, null, 'open')
  link(f, 'union', 'alcove', 0, null, 'open')
  link(f, 'alcove', 'link-lower', 0, null, 'open')
  exit(f, 'alcove', 16.96, -3.72, 1.17, { id: 'union', clear: 2.17, solid: true })
  link(f, 'common-hall', 'wash-0', 1.122).finish = 'metal #aaa9a6'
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
  room(f, 'reading', 'Study room', 'reading', [kitchenWall, -4.9, -1.743, lo], {
    ...office,
    selig: 'reading',
    keywords: 'resource room reading',
  })
  room(f, 'wash-1', 'Washroom', 'bathSuite', [1.741, -4.9, 4.93, lo], {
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
  room(f, 'h1n2', 'Student services', 'office', [9.54, -4.9, east, lo], { ...office, selig: 'office' })
  room(f, 'reception', 'Welcome lounge', 'reception', [east, -4.9, 16.96, lo], { ...office, selig: 'nook' })
  room(f, 'utility', 'Utility room', 'supportShop', [kitchenWall, hi, -2.67, 5.01], {
    selig: 'utility',
    angle: Math.PI,
    windows: upperGlass(1),
    keywords: 'storage supplies',
  })
  room(f, 'h1s1', 'Mental Health Hub', 'wellbeing', [0.61, hi, 7.36, 5.01], {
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
  const windows = glazing(L),
    hall = 'hall-' + L
  const prefix = 'h' + L
  function single(side, i, a, b, from = hall) {
    const id = prefix + side + i
    const front = side === 's'
    room(f, id, 'Single room', 'bedroom', [a, front ? hi : -4.9, b, front ? 5.01 : lo], {
      selig: 'single',
      basinSide: front ? [-1, 1, -1, -1, 1][i] : i % 2 === 0 ? 1 : -1,
      windows,
      floor: 'sealed #d5c7af',
      angle: front ? Math.PI : 0,
      variant: (i + (front ? 7 : 1) + L * 3) % 6,
    })
    link(f, from, id, 1.078)
  }
  const bays = [-16.96, -13.15, -9.16, -5.23, -1.743, 1.741, 4.96, 8.95, 12.92, 16.96]
  for (let i = 0; i < 8; i++) {
    const a = i + (i < 4 ? 0 : 1)
    single('n', i, bays[a], bays[a + 1], i === 7 ? 'selig-' + L : hall)
  }
  // In the two upper-storey drawings, three of the five lawn-side
  // bedrooms lie west of the service rooms and two lie to the east.
  const front = [-16.96, -13.15, -9.16, -4.976]
  for (let i = 0; i < 3; i++) single('s', i, front[i], front[i + 1])
  single('s', 3, 7.36, 10.32)
  single('s', 4, 10.32, east)
  // The service bay is west of the lift. East of it the public upper
  // floor drawings show a larger washroom followed by a mirrored pair.
  room(f, 'storage-' + L, 'Storage room', 'supportShop', [-4.976, hi, -2.67, 5.01], {
    selig: 'utility',
    angle: Math.PI,
    windows: upperGlass(L),
    keywords: 'storage supplies',
  })
  link(f, hall, 'storage-' + L, 1.132)
  for (const [i, a, b, side, door] of [
    [0, 0.61, 3.183, 0, 2.247],
    [2, 3.183, 5.232, -1, 3.94],
    [3, 5.232, 7.36, 1, 6.487],
  ]) {
    const id = 'wash-' + L + '-' + i
    room(f, id, 'Washroom', 'bathSuite', [a, hi, b, 5.01], {
      selig: 'wash',
      angle: Math.PI,
      washSide: side,
      windows: upperGlass(L),
      floor: 'tile #a7a49e',
    })
    link(f, hall, id, side ? 1.028 : 1.136, [door, hi])
  }
  for (const door of f.links) {
    door.finish = 'metal #c2c2c1'
    // Upper corridors use small wall-mounted identification plates.
    if (door.from === hall && door.style === 'door') door.plaque = false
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
