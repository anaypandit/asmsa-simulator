import { half } from './model.js'

// Cedar's diagram reads right to left along the local z axis. Its
// south and north walls and the two long faces are the control lines
// on each sheet. Use the survey footprint for the (offset) tower.
const a = -11.47,
  b = 12.96,
  north = -19.728,
  south = 17.35
const carpet = 'carpet #a69884',
  stone = 'stone #c3bcac',
  tile = 'tile #c3c5b3'

function garageFloor({ add, join, transfer }, windows) {
  // Return around the garage office, the row of stores and the
  // equipment room. The photographed desk is a period interpretation.
  add(
    'garage',
    'Garage',
    'garage',
    [
      [-6.74, north],
      [7.63, north],
      [7.63, -11.11],
      [b, -11.11],
      [b, 3.26],
      [7.19, 3.26],
      [7.19, 9.12],
      [b, 9.12],
      [b, 12.39],
      [a, 12.39],
      [a, -3.92],
      [-6.74, -3.92],
    ],
    0,
    { lamps: false, ceiling: 'plaster #c2bbae', floor: 'stone #96948b', windows },
  )
  add('office', 'Garage office', 'reception', [a, north, -6.74, -11.11], 0, {
    windows,
    floor: 'oak #97755d',
  })
  add('store', 'Garage stores', 'deposit', [a, -11.11, -6.74, -3.92], half, { windows })
  add('supply', 'Supply room', 'deposit', [7.63, north, b, -11.11], 0, { windows })
  add('mower', 'Mower room', 'mower', [7.19, 3.26, b, 9.12], 0, { floor: stone, windows })
  add('south-store', 'South storage', 'stores', [a, 12.39, 7.19, south], Math.PI, { windows })
  add('court', 'Former passage', 'pass', [7.19, 12.39, b, south], Math.PI)
  join('office', 'garage', 1.228, [-6.74, -12.487])
  join('lift', 'store', 1.144, [a, -8.165])
  join('garage', 'store', 1.318, [-6.74, -7.42])
  join('garage', 'mower', 1.658, [9.31, 9.12])
  join('garage', 'supply', 1.43, [8.874, -11.11])
  join('garage', 'south-store', 1.437, [3.838, 12.39])
  join('garage', 'court', 1.731, [8.334, 12.39], 'arch')
  transfer('court', 8.211, south, 1.661, 'hospital-steps', 'cedar-link', 'View the main building')
}

function schoolFloor({ add, join }, windows) {
  const near = 2.77,
    far = 5.49
  add('main', 'Cedar hall', 'hall', [near, north, far, south], 0, { lamps: false, windows })
  const ends = [north, -14.64, -10.28, -5.81, 0.14, 4.06, 8.11, 11.98, south]
  const names = [
    ['Office', 'office'],
    ['Office', 'office'],
    ['Study room', 'study'],
    ['Office', 'office'],
    ['Office', 'office'],
    ['Study room', 'study'],
    ['Office', 'office'],
    ['Storage', 'stores'],
  ]
  for (const [i, [name, kind]] of names.entries()) {
    const id = 'front-' + i
    add(id, name, kind, [far, ends[i], b, ends[i + 1]], -half, { windows, floor: stone })
    join('main', id, 1.128)
  }
  // The assessment lists classrooms and offices here. Assignments
  // amongst these historical partitions are illustrative.
  add('class', 'Classroom', 'classroom', [a, north, near, -13.04], 0, { windows, floor: tile })
  join('class', 'main', 1.209, [near, -15.631])
  add('branch', 'Office passage', 'hall', [-2.02, -13.04, near, -5.81], 0, {
    lamps: false,
    arrival: [0.813, -11.937, 0.32, 0.151],
  })
  join('branch', 'main', 1.748, null, 'arch')
  add('offices', 'Shared office', 'office', [a, -13.04, -2.02, -5.81], 0, { windows, floor: carpet })
  join('lift', 'offices', 1.254, [a, -8.165])
  join('branch', 'offices', 1.168, [-2.02, -7.67])
  add('copy', 'Files', 'stores', [-2.02, -5.81, near, -1.32], half, { floor: stone })
  join('copy', 'main', 1.31)
  add('reading', 'Reading room', 'study', [-2.02, -1.32, near, 3.38], half, { floor: carpet })
  join('reading', 'main', 1.193)
  add('studio', 'Study room', 'study', [a, -5.81, -2.02, 1.44], half, { windows, floor: carpet })
  join('studio', 'reading', 1.237, [-2.02, 0.134])
  add('files', 'Clerical hall', 'office', [a, 1.44, -2.02, 9.78], half, { windows, floor: tile })
  add('front-office', 'Clerical office', 'office', [-2.02, 3.38, near, 9.78], half, { floor: tile })
  join('files', 'front-office', 1.271)
  join('main', 'front-office', 1.145)
  add('service', 'File room', 'deposit', [-1.66, 9.78, near, south], half, { windows })
  join('main', 'service', 1.23)
  add('desk', 'Former office', 'office', [a, 9.78, -6.43, south], half, { windows })
  add('back', 'Office records', 'deposit', [-6.43, 9.78, -1.66, south], half, { windows })
  join('desk', 'back')
  join('back', 'service')
}

function recordsFloor({ add, open, join }, windows) {
  // The storage plan shows an L-shaped route around a large records
  // room and a second collection of stores along the west wall.
  const hall = (id, name, coords, angle = 0) =>
    add(id, name, 'hall', coords, angle, { lamps: false, windows })
  const archive = (id, name, coords, angle = 0) =>
    add(id, name, 'deposit', coords, angle, { floor: stone, windows })
  hall('main', 'Records gallery', [9.47, north, b, south])
  hall('turn', 'North gallery', [-0.19, north, 9.47, -11.61], half)
  open('main', 'turn')
  archive('records', 'City records storage', [-0.19, -11.61, 9.47, 6.28], -half)
  join('turn', 'records', 2.21, [3.189, -11.61], 'arch')
  archive('parks', 'Former parks storage', [a, north, -5.88, 4.21], -half)
  archive('park-store', 'Parks storeroom', [-5.88, north, -0.19, -11.61], -half)
  join('park-store', 'turn', 1.69, [-0.19, -16.838])
  join('parks', 'park-store', 1.387, [-5.88, -15.263])
  join('lift', 'parks', 1.225, [a, -8.165])
  archive('supply', 'Records supplies', [-5.88, -11.61, -0.19, -5.9], half)
  archive('annex', 'Archive room', [-5.88, -5.9, -0.19, 6.28], half)
  join('parks', 'supply', 1.173)
  join('supply', 'annex', 1.16)
  join('annex', 'records', 1.586, [-0.19, -2.211])
  hall('branch', 'Cross passage', [-8.52, 6.28, -2.91, 12.11], half)
  hall('link', 'Records passage', [-8.52, 4.21, -5.88, 6.28])
  join('link', 'parks', 1.221)
  open('link', 'branch')
  hall('end', 'South gallery', [-5.29, 12.11, -1.93, south])
  join('end', 'branch', 1.334)
  hall('narrow', 'South passage', [-1.93, 15.7, 9.47, south], half)
  open('end', 'narrow')
  open('narrow', 'main')
  archive('front-0', 'Records storage', [-1.93, 12.11, 9.47, 15.7], half)
  join('front-0', 'end', 1.215)
  archive('front-1', 'Records storage', [-2.91, 6.28, 3.94, 12.11], half)
  archive('front-2', 'Files', [3.94, 6.28, 9.47, 12.11], half)
  join('front-1', 'branch', 1.232)
  join('front-2', 'front-1', 1.15)
  // The diagram shows a setback here. Do not fill in the rectangle.
}

// Page 185. Two long passages run around a core of medical spaces.
// The room uses outside the printed ICU and storage labels, door
// widths and fixtures represent an earlier use of the building.
function fourth({ add, open, join }, windows) {
  const hall = (id, name, coords, angle = 0) =>
    add(id, name, 'hall', coords, angle, { lamps: false, windows })
  const patient = (id, name, coords, angle = 0) =>
    add(id, name, 'patient', coords, angle, { floor: tile, windows })
  hall('main', 'Cedar hall', [1.94, -8.79, 4.72, 14.2])
  hall('branch', 'Ward gallery', [-8.28, -8.79, -5.85, 14.2])
  hall('link', 'South cross passage', [-5.85, 11.76, 1.94, 14.2], half)
  hall('middle', 'Middle cross passage', [-5.85, -1.55, 1.94, 0.75], half)
  for (const walk of ['link', 'middle']) {
    open('branch', walk)
    open('main', walk)
  }
  patient('ward', 'Former intensive care space', [a, -8.79, -8.28, -0.06], half)
  join('lift', 'ward', 1.147, [a, -8.075])
  join('ward', 'branch', 1.628, [-8.28, -4.3], 'arch')
  patient('west', 'Former intensive care bay', [a, -0.06, -8.28, 8.27], half)
  join('west', 'branch', 1.493)
  add('linen', 'Linen alcove', 'deposit', [a, 8.27, -8.28, 14.2], half, { windows })
  join('linen', 'branch')
  add('front-3', 'Office', 'office', [a, 14.2, -2.66, south], half, { windows, floor: carpet })
  join('front-3', 'branch')
  add('south', 'South recess', 'pass', [-2.66, 14.2, 4.72, south], Math.PI)
  join('south', 'main', 1.75, null, 'arch')
  patient('bay', 'Former ward room', [-5.85, 0.75, 1.94, 5.39], Math.PI)
  patient('day', 'Former ward room', [-5.85, 5.39, 1.94, 11.76])
  join('bay', 'middle', 1.333)
  join('day', 'link', 1.514)
  // The diagram clips both corners of the store. Those returns are
  // shared with the open space in front of the northern group of rooms.
  add('ward-store', 'Ward stores', 'deposit', [
    [-5.85, -7.82],
    [-4.29, -8.79],
    [-0.04, -8.79],
    [1.94, -7.82],
    [1.94, -1.55],
    [-5.85, -1.55],
  ])
  join('ward-store', 'middle')
  add(
    'station',
    'Nursing gallery',
    'station',
    [
      [a, -13.55],
      [-8.28, -13.55],
      [-6.61, -15.32],
      [6.28, -15.32],
      [8.3, -13.55],
      [8.3, -8.79],
      [1.94, -8.79],
      [1.94, -7.82],
      [-0.04, -8.79],
      [-4.29, -8.79],
      [-5.85, -7.82],
      [-5.85, -8.79],
      [a, -8.79],
    ],
    half,
    { floor: tile, windows },
  )
  open('main', 'station')
  open('branch', 'station')
  patient('icu-north', 'North bay', [
    [a, north],
    [-4.29, north],
    [-4.29, -15.32],
    [-6.61, -15.32],
    [-8.28, -13.55],
    [a, -13.55],
  ])
  join('station', 'icu-north', 1.207, [-9.82, -13.55])
  patient('icu-center', 'Former intensive care bay', [-4.29, north, 1.78, -15.32])
  join('station', 'icu-center', 1.381)
  patient('front-4', 'Former ward room', [
    [1.78, north],
    [8.3, north],
    [8.3, -13.55],
    [6.28, -15.32],
    [1.78, -15.32],
  ])
  add('sun', 'Former day room', 'sitting', [8.3, north, b, -8.79], -half, { floor: carpet, windows })
  join('front-4', 'station', 1.274, [4.022, -15.32])
  join('sun', 'station', 1.612, [8.3, -11.214], 'arch')
  add('front-0', 'Ward supplies', 'deposit', [4.72, -8.79, b, -2.41], -half, { windows })
  join('main', 'front-0')
  patient('front-1', 'Former ward room', [4.72, -2.41, b, 3.77], -half)
  join('main', 'front-1')
  patient('front-2', 'Former ward room', [4.72, 3.77, b, 10.153], -half)
  join('main', 'front-2')
  add('front-5', 'Lounge', 'sitting', [4.72, 10.153, b, south], -half, { floor: carpet, windows })
  join('main', 'front-5', 1.524)
}

// The last occupied plate is a different diagram. It has a narrow
// band of small rooms and a set of islands in an open circulation
// area. No legible legend assigns a precise purpose to each island.
function fifth({ add, open, join }, windows) {
  const hall = (id, name, coords, angle = 0) =>
    add(id, name, 'hall', coords, angle, { lamps: false, windows })
  const patient = (id, name, coords, angle = 0) =>
    add(id, name, 'patient', coords, angle, { windows, floor: tile })
  hall('main', 'Cedar hall', [3.84, -10.9, 8.24, south])
  hall('branch', 'West gallery', [a, -10.9, -7.04, south])
  join('lift', 'branch', 1.285, [a, -8.165])
  hall('north', 'North cross passage', [a, -13.9, b, -10.9], half)
  open('north', 'branch')
  open('north', 'main')
  add('north-store', 'Storage', 'deposit', [a, north, -3.9, -13.9], Math.PI, { floor: stone, windows })
  patient('north-bay', 'Former ward room', [-3.9, north, 0.55, -13.9])
  add('sun', 'Day room', 'sitting', [0.55, north, b, -13.9], 0, { floor: carpet, windows })
  join('north-store', 'north')
  join('north-bay', 'north')
  join('sun', 'north', 1.896, null, 'arch')
  hall('center', 'Center passage', [-7.04, -10.9, 3.84, -7.77], half)
  open('branch', 'center')
  open('main', 'center')
  add('ward-store', 'Ward stores', 'stores', [-7.04, -7.77, 3.84, -4.952], Math.PI)
  join('ward-store', 'center')
  patient('clinic', 'Illustrative ward', [-7.04, -4.952, 3.84, 1.98], half)
  join('main', 'clinic', 1.678)
  hall('crossing', 'Cross passage', [-7.04, 1.98, 3.84, 4.04], half)
  open('branch', 'crossing')
  open('main', 'crossing')
  hall('small', 'Upper passage', [-7.04, 4.04, -4.59, south])
  open('branch', 'small')
  open('crossing', 'small')
  patient('inset', 'Former ward room', [-4.59, 4.04, 3.84, 8.764], half)
  join('inset', 'main', 1.26)
  hall('recess', 'Side passage', [-4.59, 8.764, 3.84, 10.134], half)
  open('main', 'recess')
  open('small', 'recess')
  patient('inset-two', 'Former ward room', [-4.59, 10.134, 3.84, 14.23], half)
  join('inset-two', 'main')
  hall('south', 'South gallery', [-4.59, 14.23, 3.84, south], half)
  open('south', 'small')
  open('south', 'main')
  const front = [-10.9, -6.94, -2.92, 1.98, 6.41, 9.68, 13.81, south]
  for (let i = 0; i < 7; i++) {
    const id = 'front-' + i,
      outline = [8.24, front[i], b, front[i + 1]]
    if (i === 0 || i === 4 || i === 6) add(id, 'Ward supplies', 'deposit', outline, -half, { windows })
    else if (i === 3 || i === 5)
      add(id, i === 3 ? 'Former office' : 'Study room', i === 3 ? 'office' : 'study', outline, -half, {
        windows,
        floor: carpet,
      })
    else patient(id, 'Former ward room', outline, -half)
    join('main', id, 1.162)
  }
}
export function cedarFloor(L, helpers, windows) {
  return [null, garageFloor, schoolFloor, recordsFloor, fourth, fifth][L](helpers, windows)
}
export const cedarRedirects = new Map([['l3-front-3', 'l3-records']])
