import { cabAxis, local, world } from '../layout.js'
import { half } from './model.js'
import { exit, finish, level, link, room } from './plan.js'
import { windows } from './admin-windows.js'

const clean = 'plaster #f0eee7'
const carpet = 'carpet #878983'
const stone = 'stone #c2b7a5'
const tile = 'tile #c2bcaf'

// Match the three exterior setbacks. The 2022 concept establishes the
// public uses. The later 2023 architectural sheet shows the revised
// gallery, stacked workspace bays and shifted stair. Their interior
// locations, clearances and department placements are approximations.
const left = -11.406,
  end = 5.748
const cut = -0.16,
  stair = 3.742,
  wing = 8.213
const lawn = 29.67,
  porch = 45.79,
  turn = 35.35,
  windowBay = 43.679
const liftX = -14.14,
  liftV = 1.68
const [, liftEdge] = world(cabAxis, liftX, liftV)
const plan = (x, z) => local(cabAxis, x, z)
const c = Math.cos(cabAxis.a),
  s = Math.sin(cabAxis.a)
// Intersections of a constant wing coordinate with a street-aligned wall.
const atWingU = (u, z) => [u, (z - cabAxis.z + u * s) / c]
const atWingV = (v, z) => [(v * c - (z - cabAxis.z)) / s, v]
const box = (x, z, u, v) => [plan(x, z), plan(u, z), plan(u, v), plan(x, v)]
const corner = atWingV(-4.92, lawn)
const top = [left, -4.92]
const hinge = atWingU(left, turn)
const lift = [liftX, liftV]

function administrationLevel(L) {
  const low = L === 1,
    court = L === 2
  const entry = low ? 'pine-lobby' : court ? 'welcome' : 'commons'
  const base = [0, 201.529, 205.72, 209.997][L]
  const f = level(
    'administration-' + L,
    String(L),
    ['', 'Pine Street', 'Courtyard', 'Upper offices'][L],
    base,
    [0, 3.704, 3.735, 3.341][L],
    { finish: stone, main: entry },
  )
  const panes = windows(L, base)
  const add = (id, title, kind, outline, angle = 0, settings = {}) =>
    room(f, id, title, 'admin-' + kind, outline, {
      wall: clean,
      windows: panes,
      angle,
      lamps: false,
      ...settings,
    })
  const join = (a, b, w = 1.049, at = null, style = 'door') => link(f, a, b, w, at, style)
  const open = (a, b, at = null) => join(a, b, 0, at, 'open')
  const hub = 'branch' + L,
    route = 'avenue' + L,
    steps = 'office-stair' + L
  const street = low ? 'pine-lobby' : court ? 'n23' : 'commons'
  const welcome = court ? 'welcome' : 'lounge3'
  const car = 'lift' + L
  // The entrance bay runs parallel to Pine Street. Its glazing turns
  // around the stair while the adjoining offices use the gallery axis.
  add(steps, 'Window stair', 'stair', box(cut, turn, stair, windowBay), -cabAxis.a, {
    stair: true,
    stack: 'administration-stair',
    ceiling: 'plaster #ece8dc',
  })
  add(car, 'Elevator', 'lift', [lift, [left, liftV], atWingU(left, 39.281), atWingU(liftX, 39.281)], 0, {
    floor: 'stone #aaa699',
  })
  add(
    street,
    low ? 'Pine Street lobby' : court ? 'Admissions meeting room' : 'Conference suite',
    low ? 'front' : 'conference',
    [
      plan(stair, liftEdge),
      lift,
      atWingU(liftX, 39.281),
      plan(wing, 39.281),
      plan(wing, porch),
      plan(cut, porch),
      plan(cut, windowBay),
      plan(stair, windowBay),
    ],
    -cabAxis.a,
    { floor: low ? stone : carpet },
  )
  if (low) {
    add('supplies', 'Meeting supplies', 'supply', box(cut, lawn, stair, turn), -cabAxis.a, {
      windows: false,
    })
    add(hub, 'Clock tower landing', 'bend', [
      plan(stair, lawn),
      corner,
      top,
      [left, liftV],
      lift,
      plan(stair, liftEdge),
    ])
    join(hub, 'supplies', 1.085, plan(stair, 31.511), 'frame')
    open(hub, street, plan(5.12, liftEdge))
    open(hub, steps, plan(stair, 36.411))
    exit(f, street, ...plan(4.556, porch), 2.06, {
      id: 'street',
      clear: 2.745,
      transom: { style: 'regular', columns: 2, rails: [] },
    })
  } else {
    add(
      welcome,
      court ? 'Welcome lobby' : 'Upper commons',
      court ? 'welcome' : 'commons',
      [plan(cut, lawn), corner, top, hinge, plan(cut, turn)],
      -cabAxis.a,
    )
    add(hub, 'Clock tower landing', 'bend', [
      plan(stair, turn),
      hinge,
      [left, liftV],
      lift,
      plan(stair, liftEdge),
    ])
    open(welcome, hub)
    open(welcome, steps, plan(1.511, turn))
    join(hub, street, 1.533, plan(5.107, liftEdge), 'glass')
    if (court) exit(f, welcome, ...plan(1.915, lawn), 2.042, { id: 'court', clear: 2.839 })
  }
  join(hub, car, 1.618, [-12.773, liftV], 'arch')

  if (low) {
    add(route, 'Board room gallery', 'hall', [left, -0.96, end, 1.093])
    open(hub, route)
    add('wash1', 'Restroom', 'wash', [left, -4.92, -9.174, -0.96], 0, { floor: tile })
    join(route, 'wash1', 1.008, null, 'frame')
    add('board', 'Board room', 'board', [left, 1.093, -3.356, 8.65], Math.PI, { floor: carpet })
    join(route, 'board', 1.758, [-10.067, 1.093], 'frame')
    add('files', 'Archive', 'archive', [-3.356, 1.093, end, 6.43], Math.PI)
    join(route, 'files', 1.571, [0.31, 1.093], 'frame')
    join('board', 'files', 1.43, [-3.356, 3.618], 'frame')
    const walls = [-9.174, -5.704, -2.264, 1.159, end]
    const uses = ['Meeting storage', 'Storage', 'Supply room', 'Records room']
    for (let i = 0; i < 4; i++) {
      const key = 'store' + i
      add(key, uses[i], 'storage', [walls[i], -4.92, walls[i + 1], -0.96], 0, { variation: i })
      join(route, key, 1.075, null, 'frame')
    }
    return f
  }

  // The office gallery bends at its west end and wraps around the
  // service rooms. The upper floors step back twice toward Pine.
  const nose = 'turn' + L
  const north = -0.993,
    south = 2.478,
    outer = -9.561,
    inner = -7.694
  add(nose, 'Court gallery', 'court', [left, -4.92, inner, -3.036])
  open(welcome, nose)
  add(route, 'Office gallery', 'gallery', [
    [outer, -3.036],
    [inner, -3.036],
    [inner, north],
    [end, north],
    [end, south],
    [outer, south],
  ])
  open(route, nose)
  for (const [i, a, b] of [
    [0, -3.036, -0.335],
    [1, -0.335, south],
  ]) {
    const id = 'wash' + L + i
    add(id, 'Restroom', 'wash', [left, a, outer, b], half, { floor: tile, windows: false })
    join(route, id, 1.043, [outer, (a + b) / 2], 'frame')
  }
  const print = 'print' + L,
    tea = 'break' + L
  add(print, 'Copy room', 'copy', [inner, -4.92, -5.618, north], 0)
  join(route, print, 1.042, null, 'frame')
  add(tea, 'Break room', 'break', [-5.618, -4.92, -2.997, north], 0, { floor: tile })
  join(route, tea, 1.069)
  const upper = [-2.997, -0.137, 2.735, end]
  const small = court
    ? ['Visitor services', 'Public affairs', 'Outreach']
    : ['Outreach', 'Project room', 'Finance']
  for (let i = 0; i < 3; i++) {
    const id = 'n' + L + i
    add(id, small[i], 'office', [upper[i], -4.92, upper[i + 1], north], 0, {
      floor: carpet,
      variation: L + i,
    })
    join(route, id)
  }
  const lower = [left, -7.593, -3.356, -0.337, 2.665, end]
  const names = court
    ? ['Public affairs', 'Admissions office', 'Interview room', 'Admissions', 'Outreach']
    : ['Finance', 'Advancement', 'Human resources', 'Administration', 'Project room']
  for (let i = 0; i < 5; i++) {
    const id = 's' + L + (i + 1)
    add(
      id,
      names[i],
      i < 2 ? 'suite' : i === 2 && court ? 'interview' : 'office',
      [lower[i], south, lower[i + 1], i < 2 ? 8.65 : 6.43],
      Math.PI,
      { floor: carpet, variation: i + L },
    )
    join(route, id, 1.059, [i === 0 ? -8.397 : lower[i] + 0.786, south])
  }
  const east = 'office-end' + L
  if (court) {
    add(east, 'Admissions', 'admissions', [end, -4.92, 12.46, 4.032], 0, { floor: carpet })
    join(route, east, 1.402, [end, 0.577], 'glass')
  } else {
    add(east, 'Administration lounge', 'east', [end, 1.137, 12.46, 4.032])
    join(route, east, 1.262, [end, 1.822], 'arch')
    for (const [id, name, x0, x1] of [
      ['n33', 'Administration', end, 9.121],
      ['director', 'Director’s office', 9.121, 12.46],
    ]) {
      add(id, name, 'upper', [x0, -4.92, x1, 1.137], 0, { floor: carpet })
      join(east, id)
    }
  }
  return f
}

export const administration = finish({
  id: 'administration',
  name: 'Campus Administration',
  short: 'Administration',
  site: 1,
  group: 'campus',
  axis: cabAxis,
  entry: 'welcome',
  main: 'welcome',
  highlights: [
    'welcome',
    'branch2',
    'pine-lobby',
    'board',
    'office-end2',
    'commons',
    'n23',
    'office-stair2',
    'lounge3',
  ],
  summary:
    'Enter from the courtyard on level 2. Take the window stair down to the Pine Street lobby and board room or up to the offices on level 3.',
  evidence:
    'The school opened this building in 2024. The 2022 concept, later architectural sheet and exterior views guide this interpretation. Department placement, furnishings and interior dimensions are approximate.',
  source: 'https://www.asmsa.org/wp-content/uploads/2022/03/March-2022-ASMSA-Quarterly-Report1.pdf#page=13',
  floors: [1, 2, 3].map(administrationLevel),
})
