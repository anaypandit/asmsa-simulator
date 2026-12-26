import { seligAxis, chapelAxis, local, world } from '../layout.js'
import { exit, finish, level, link, room } from './plan.js'

// Dimensions follow the model of the former convent. Public outlines
// (ASMSA, June 2024, pp. 23–25) guide the stairs, hall and partial basement.
// Room divisions and the arrangement of individual beds are illustrative.
const stone = 'stone #c2b8aa'
const carpet = 'carpet #96938d'
const north = [-14.19, -10.81, -7.486, -4.134, 4.134, 7.486, 10.81, 14.19]
const lawn = [-15.21, -12.27, -9.19, -6.28, -3.47, -0.82, 1.958, 5.607, 8.95, 11.801, 15.18]
const lo = -1.04,
  hi = 1.06,
  east = 13.185
// Use the exterior's sill elevations for each storey and facade.
const bases = [203.56, 206.54, 209.682, 212.843]
function glazing(level) {
  return (edge, start, end) => {
    if (!level) return []
    const length = end - start
    const rear = edge.dx > 0.99
    if (edge.dz > 0.99 && Math.abs(edge.x - 16.96) < 0.06) {
      const sill = [0, 207.06, 210.34, 213.42][level] - bases[level]
      return [-3.09, 0, 3.09]
        .map((z) => ({
          mid: z - edge.z - start,
          width: 1.24,
          base: sill,
          head: sill + 1.6,
          rails: [sill + 1.16],
          style: 'black',
        }))
        .filter((p) => p.mid > 0.638 && p.mid < length - 0.638)
    }
    const centers = rear ? north : edge.dx < -0.99 ? lawn : []
    const sill = (rear ? [0, 207.047, 210.275, 213.407] : [0, 207.08, 210.28, 213.44])[level] - bases[level]
    const windows = []
    for (const x of centers) {
      const mid = (x - edge.x) / edge.dx - start
      const narrow = !rear && x > 0 && x < 10
      const full = Math.abs(x) > 15 && level > 1
      const max = rear ? 1.208 : narrow ? 1.057 : full ? 1.65 : 1.18
      const width = Math.min(max, 2 * Math.min(mid, length - mid) - 0.24)
      if (width <= 0.49) continue
      const base = full ? 0.235 : sill
      const head = full ? 2.55 : base + (rear ? 1.592 : narrow && level > 1 ? 1.387 : 1.57)
      const rail = full ? [0, 0, 210.63, 213.81][level] - bases[level] : base + (rear ? 1.086 : 1.12)
      windows.push({ mid, width, base, head, rails: [rail], style: 'black' })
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
    [lower ? -4.93 : L === 1 ? -10.91 : -16.96, lo, lower ? 0.61 : east, hi],
    {
      selig: 'hall',
      lamps: false,
      windows: false,
      wall: 'plaster #f2f0eb',
      ...(L >= 2 ? { ceiling: 'plaster #eeefed', floor: 'stone #d4cbbd' } : {}),
    },
  )
  room(f, lift, 'Elevator lobby', 'seligLobby', [-2.67, hi, 0.61, 5.01], { selig: 'lift', windows: false })
  link(f, hall, lift, 0, null, 'open')
  room(
    f,
    landing,
    L === 1 ? 'Selig landing' : 'East landing',
    'seligStair',
    [east, lo, 16.96, lower ? 5.24 : 5.01],
    {
      selig: 'east',
      stack: 'selig-east',
      stair: true,
      lamps: false,
      windows: glazing(L),
    },
  )
  link(f, lower ? 'union' : hall, landing, 1.676, [east, 0], lower ? 'door' : 'open')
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
    exit(f, landing, 15.79, 5.01, 1.89, { id: 'chapel', threshold: -1.133, clear: 2.235 })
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
  exit(f, id, ...chapel(-5.105, L === 1 ? -6.4 : -7.3835), L === 1 ? 2.216 : 1.173, {
    route: L === 1 ? 'auditorium/nave' : 'auditorium/balcony',
    label: L === 1 ? 'Selig Auditorium' : 'Balcony',
    clear: 2.278,
  })
}
function common() {
  const f = level('common', 'G', 'Student Union', bases[0], 2.716, {
    finish: 'stone #a49f9b',
    main: 'union',
  })
  const exposed = { ceiling: '#646264', lamps: false, windows: glazing(0), wall: 'plaster #e2e0dc' }
  room(f, 'union', 'Student Union', 'union', [0.61, -4.9, east, 5.01], { ...exposed, selig: 'union' })
  room(f, 'commons', 'Games area', 'meeting', [-4.93, -4.9, 0.61, lo], { ...exposed, selig: 'games' })
  room(f, 'alcove', 'Study nook', 'study', [east, -4.9, 16.96, lo], { ...exposed, selig: 'nook' })
  room(f, 'wash-0', 'Washroom', 'bathSuite', [-4.93, hi, -2.67, 5.01], {
    selig: 'wash',
    angle: Math.PI,
    windows: false,
    floor: 'tile #cac9c1',
  })
  circulation(f, 0)
  link(f, 'common-hall', 'union', 0, null, 'open')
  link(f, 'common-hall', 'commons', 0, null, 'open')
  link(f, 'union', 'commons', 0, null, 'open')
  link(f, 'union', 'alcove', 0, null, 'open')
  exit(f, 'alcove', 16.96, -3.72, 1.17, { id: 'union', clear: 2.17 })
  link(f, 'common-hall', 'wash-0', 1.122)
  return f
}
function publicFloor(f) {
  const windows = glazing(1)
  const open = { windows, lamps: false, ceiling: 'plaster #eeede7' }
  room(f, 'h1s0', 'Community room', 'lounge', [-16.96, -4.9, -10.91, 5.01], { ...open, selig: 'lawn' })
  exit(f, 'h1s0', -15.12, 5.01, 1.85, { id: 'lawn' })
  room(f, 'h1n0', 'Dining area', 'lounge', [-10.91, -4.9, -5.81, lo], { ...open, selig: 'dining' })
  room(f, 'kitchen', 'Community kitchen', 'kitchen', [-10.91, hi, -4.93, 5.01], {
    ...open,
    selig: 'kitchen',
    angle: Math.PI,
  })
  for (const id of ['hall-1', 'h1n0', 'kitchen']) link(f, 'h1s0', id, 0, null, 'open')
  for (const id of ['h1n0', 'kitchen']) link(f, 'hall-1', id, 0, null, 'open')
  const office = { windows, floor: carpet }
  room(f, 'reading', 'Resource room', 'reading', [-5.81, -4.9, -1.743, lo], { ...office, selig: 'reading' })
  room(f, 'h1n1', 'Conference room', 'meeting', [1.741, -4.9, 8.968, lo], { ...office, selig: 'meeting' })
  room(f, 'h1n2', 'Student services', 'office', [8.968, -4.9, east, lo], { ...office, selig: 'office' })
  room(f, 'reception', 'Welcome lounge', 'reception', [east, -4.9, 16.96, lo], { ...office, selig: 'nook' })
  room(f, 'wash-1', 'Washroom', 'bathSuite', [-4.93, hi, -2.67, 5.01], {
    selig: 'wash',
    angle: Math.PI,
    windows: upperGlass(1),
    floor: 'tile #cac9c1',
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
  for (const id of ['reading', 'h1n1', 'h1n2', 'wash-1', 'h1s1', 'h1s2']) link(f, 'hall-1', id, 1.19)
  link(f, 'landing', 'reception', 1.495)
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
      windows,
      angle: front ? Math.PI : 0,
      variant: (i + (front ? 7 : 1) + L * 3) % 6,
    })
    link(f, from, id, 1.078)
  }
  const bays = [-16.96, -12.5, -9.16, -5.81, -1.743, 1.741, 5.81, 9.16, east, 16.96]
  for (let i = 0; i < 8; i++) {
    const a = i + (i < 4 ? 0 : 1)
    single('n', i, bays[a], bays[a + 1], i === 7 ? 'selig-' + L : hall)
  }
  for (let i = 0; i < 4; i++) single('s', i, -16.96 + i * 3.0075, -16.96 + (i + 1) * 3.0075)
  single('s', 4, 10.32, east)
  room(f, 'study-' + L, 'Study room', 'study', [7.36, hi, 10.32, 5.01], {
    selig: 'nook',
    windows,
    angle: Math.PI,
    floor: carpet,
  })
  link(f, hall, 'study-' + L, 1.146)
  const wet = [-4.93, -2.67, 0.61, 3.98, 7.36]
  for (const i of [0, 2, 3]) {
    const id = 'wash-' + L + '-' + i
    room(f, id, 'Washroom', 'bathSuite', [wet[i], hi, wet[i + 1], 5.01], {
      selig: 'wash',
      angle: Math.PI,
      windows: upperGlass(L),
      floor: 'tile #cac9c1',
    })
    link(f, hall, id, 1.168)
  }
  for (const door of f.links) {
    door.finish = 'metal #aba9a4'
    // Upper corridors use small wall-mounted identification plates.
    if (door.from === hall && door.style === 'door') door.plaque = false
  }
}
function floor(L) {
  const f = level(
    'selig-' + L,
    String(L),
    L === 1 ? 'Commons and meetings' : 'Residence and study',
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
