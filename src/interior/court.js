import { chapelAxis } from '../layout.js'
import { chapelFloor, courtDoor, wingDoor, wingLights, dressingLight } from '../lancet.js'
import { exit, finish, level, link, room } from './plan.js'
import { galleryRise, galleryFront, galleryBend, galleryDoors, westStore } from './vault-stair.js'

// Public room outlines show a shallow crossover behind the platform,
// open to the green room and separated from the dressing room by a door.
// The clear widths and the joinery in these compact spaces are estimates.
function backstage(f, tall) {
  const windows = (edge, start, end) => {
    const centres = edge.dx < -0.95 ? wingLights : edge.dx > 0.95 && edge.z < 12 ? [dressingLight] : []
    return centres
      .map((t) => ({
        mid: edge.dx * (t - edge.x) - start,
        width: 1.224,
        base: 0.913,
        head: 2.355,
        rails: [],
        style: 'black',
      }))
      .filter((t) => t.mid > 0.615 && t.mid < end - start - 0.615)
      .sort((a, b) => a.mid - b.mid)
  }
  const low = { lamps: false, windows, wall: 'plaster #eeeae2', floor: 'stone #b7aea0' }
  room(f, 'stage', 'Stage', 'stage', [-3.3, 11.35, 3.55, 15.21], tall)
  room(f, 'green-room', 'Green room', 'greenRoom', [-9.19, 11.35, -3.3, 16.59], low)
  // Preserve older links to the former single-room lobby.
  room(f, 'lobby', 'Backstage corridor', 'chapelLobby', [-3.3, 15.21, 2.11, 16.59], {
    ...low,
    keywords: 'lobby crossover',
  })
  room(
    f,
    'dressing',
    'Dressing room',
    'dressingRoom',
    [
      [3.55, 11.35],
      [9.24, 11.35],
      [9.24, 16.59],
      [2.11, 16.59],
      [2.11, 15.21],
      [4.92, 15.21],
      [5.36, 14.77],
      [5.36, 13.31],
      [3.55, 13.31],
    ],
    low,
  )
  room(
    f,
    'washroom',
    'Dressing room washroom',
    'chapelWash',
    [
      [3.55, 13.31],
      [5.36, 13.31],
      [5.36, 14.77],
      [4.92, 15.21],
      [3.55, 15.21],
    ],
    { ...low, floor: 'tile #c4c0b7' },
  )
  link(f, 'nave', 'stage', 0, null, 'open')
  for (const [id, x] of [
    ['green-room', -3.3],
    ['dressing', 3.55],
  ])
    link(f, 'stage', id, 1.176, [x, 12.283], 'arch')
  link(f, 'green-room', 'lobby', 0, null, 'open')
  link(f, 'lobby', 'dressing', 1.018, [2.11, 15.907], 'frame')
  link(f, 'dressing', 'washroom', 1.01, [5.36, 13.999], 'frame')
  exit(f, 'lobby', -0.23, 16.59, 1.21, { clear: 2.242 })
}
function chapel() {
  const f = level('chapel', '1', 'Restored chapel', chapelFloor, 3.01, {
    main: 'nave',
    finish: 'stone #9f9485',
  })
  const tall = { height: 9.602, handmade: true, wall: 'plaster #eeeae2' }
  room(
    f,
    'nave',
    'Selig Auditorium',
    'vault',
    [
      [-5.105, westStore],
      [-1.6, westStore],
      [-1.6, galleryDoors],
      [5.355, galleryDoors],
      [5.355, 11.35],
      [-5.105, 11.35],
      [-5.105, courtDoor.z + courtDoor.span / 2],
      [courtDoor.x, courtDoor.z + courtDoor.span / 2],
      [courtDoor.x, courtDoor.z - courtDoor.span / 2],
      [-5.105, courtDoor.z - courtDoor.span / 2],
    ],
    { ...tall, fit: [-5.105, -8.95, 5.355, 11.35] },
  )
  backstage(f, tall)
  exit(f, 'nave', courtDoor.x, courtDoor.z, courtDoor.w, {
    id: 'court',
    clear: courtDoor.h,
    recessHeight: 2.603,
  })
  exit(f, 'green-room', wingDoor, 11.35, 1.092, { id: 'wing', clear: courtDoor.h })

  // These partitions stop at the timber soffit. The west passage
  // remains part of the nave, preserving both Selig Hall connections.
  const below = { height: 2.79, handmade: true, partitionHeight: 2.79, wall: tall.wall }
  room(
    f,
    'stair',
    'Gallery stair',
    'galleryStair',
    [
      [-1.6, -8.95],
      [5.355, -8.95],
      [5.355, -7.69],
      [2.18, -7.69],
      [2.18, galleryDoors],
      [-1.6, galleryDoors],
    ],
    { ...below, stair: true, up: { id: 'balcony', rise: galleryRise, label: '2' } },
  )
  room(f, 'store-west', 'West storage', 'chapelStore', [-5.105, -8.95, -1.6, westStore], below)
  room(f, 'store-east', 'East storage', 'chapelStore', [2.18, -7.69, 5.355, galleryDoors], below)
  link(f, 'nave', 'stair', 2.165, [0.03, galleryDoors], 'arch')
  link(f, 'nave', 'stair', 0, [-1.6, (westStore + galleryDoors) / 2], 'open')
  Object.assign(link(f, 'stair', 'store-east', 1.072, [2.18, -6.251], 'frame'), { plaque: false })
  Object.assign(link(f, 'nave', 'store-west', 1.65, [-3.16, westStore], 'frame'), { plaque: false })
  return f
}
const auditoriumMain = chapel()
function balcony() {
  const f = level('chapel-balcony', '2', 'Wood gallery', auditoriumMain.base + galleryRise, 5.92, {
    main: 'balcony',
    viewOf: auditoriumMain,
  })
  // Match the curve of the rail and the measured offset of the nave.
  room(
    f,
    'balcony',
    'Balcony',
    'balcony',
    [
      [-5.015, -8.95],
      [5.265, -8.95],
      [5.265, galleryFront - galleryBend],
      [4.574, galleryFront - galleryBend],
      [4.358, galleryFront - 0.216],
      [3.837, galleryFront],
      [-3.587, galleryFront],
      [-4.108, galleryFront - 0.216],
      [-4.324, galleryFront - galleryBend],
      [-5.015, galleryFront - galleryBend],
    ],
    {
      customFloor: true,
      handmade: true,
      stair: true,
      down: { id: 'stair', rise: galleryRise, label: '1' },
      keywords: 'study gallery',
    },
  )
  return f
}
export const auditorium = finish({
  id: 'auditorium',
  site: 3,
  name: 'Selig Auditorium',
  short: 'Auditorium',
  group: 'campus',
  axis: chapelAxis,
  entry: 'nave',
  highlights: ['nave', 'balcony', 'stage', 'green-room', 'dressing'],
  summary:
    'Walk under the gold-edged vault of the former chapel. Climb the stair to the wood gallery or pass through the wings behind the stage.',
  evidence:
    'The restored auditorium opened in 2022. School diagrams and restoration photos guide the layout, arches, lighting and platform. The furniture, colored glass, stair dimensions and backstage finishes are estimates.',
  source: 'https://eastharding.com/education-k12/',
  floors: [auditoriumMain, balcony()],
})
