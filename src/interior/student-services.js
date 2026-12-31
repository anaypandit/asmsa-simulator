import { half } from './model.js'
import { link, room } from './plan.js'

const west = -23.65,
  east = -9.56
const tile = 'tile #d7d3c9',
  quiet = 'carpet #958e7e',
  hall = 'stone #a49e8e'
const basis = 'Placement estimated'

// At the dining level the two passages move to the garden windows.
// FA-2 gives a few complete wall runs, a counter, service enclosures
// and fixtures. It doesn't resolve all the office subdivisions.
export function diningWing(f, frontWindows, studyPanes) {
  const steel = { windows: false, floor: 'sealed #8d8a80' }
  const passage = -21.163,
    prep = -14.869,
    store = -17.557,
    lav = -12.312
  const x0 = -22.492,
    corner = -18.872,
    end = -21.391
  const add = (id, name, kind, points, opts = {}) =>
    room(f, 'n1' + id, name, kind, points, { ...steel, ...opts })
  const join = (a, b, w, at, style) => link(f, 'n1' + a, 'n1' + b, w, at, style)
  add('rear', 'Servery', 'servery', [passage, -16.13, prep, -5.64], {
    floor: 'sealed #595448',
    wall: 'plaster #f0deb9',
    lamps: false,
    ceiling: 'plaster #181816',
  })
  add('way', 'North passage', 'corridor', [west, -16.13, passage, -5.64], {
    windows: studyPanes,
    floor: hall,
  })
  add(
    'front',
    'Kitchen',
    'sc-kitchen',
    [
      [store, end],
      [lav, end],
      [lav, -19.137],
      [east, -19.137],
      [east, -5.64],
      [prep, -5.64],
      [prep, -16.13],
      [store, -16.13],
    ],
    {
      fit: [prep, -19.137, east, -5.64],
      floor: 'vct #d3d1c3',
      wall: 'plaster #ede8d8',
      windows: frontWindows,
      // Hursley's serving photo shows the edge of a second opening
      // beside the clock. The service hatch dimensions are estimated.
      interiorWindows(edge, start) {
        return edge.other?.id === 'n1rear' && edge.dz < -0.99 && start === 0
          ? [{ mid: 1.823, width: 2.08, base: 0.945, head: 2.301, columns: 1, rails: [] }]
          : []
      },
    },
  )
  add(
    'hub',
    'North hall',
    'corridor',
    [
      [west, x0],
      [store, x0],
      [store, corner],
      [passage, corner],
      [passage, -16.13],
      [west, -16.13],
    ],
    { fit: [west, x0, store, corner], floor: hall, studentSpace: 'kitchenHall' },
  )
  add('cold', 'Cold storage', 'storage', [passage, corner, store, -16.13], {
    studentSpace: 'cold',
    floor: 'sealed #a09987',
    angle: Math.PI,
    wall: 'metal #aaa9a2',
    basis,
  })
  add('store', 'Pantry', 'sc-pantry', [store, -25.42, east, end], { windows: frontWindows, basis })
  add('closet', 'Dining supplies', 'ag-stock', [west, -25.42, -20.653, x0], {
    studentSpace: 'supply',
    basis,
  })
  add('work', 'Dining office', 'ag-office', [-20.653, -25.42, store, x0], {
    floor: quiet,
    studentSpace: 'smallOffice',
    basis,
  })
  add('wash', 'Washroom', 'ag-wash', [lav, end, east, -19.137], {
    windows: frontWindows,
    angle: -half,
    studentSpace: 'wash',
    floor: tile,
  })
  // The open queue and the window passage share a ceiling line.
  link(f, 'n1rear', 'atrium', 0, null, 'open')
  join('rear', 'way', 0, null, 'open')
  link(f, 'n1way', 'atrium', 0, null, 'open')
  const kitchenDoor = join('rear', 'front', 1.136, [prep, -10.893])
  kitchenDoor.finish = 'oak #f0bd6e'
  kitchenDoor.plaque = false
  kitchenDoor.aluminiumTrim = true
  // In the café photograph the closer and hinges are on the left
  // as seen from the line, with the cart racks visible through the gap.
  kitchenDoor.hinge = 1
  kitchenDoor.ajar = 0.884
  join('hub', 'way', 0, null, 'open')
  join('hub', 'front', 1.172, [store, -20.18])
  join('hub', 'cold', 1.14, [-19.466, corner])
  join('front', 'store', 1.271, [-14.594, end])
  join('front', 'wash', 1.064, [lav, -20.449])
  join('hub', 'work', 1.042, [-19.726, x0])
  join('hub', 'closet', 1.171, [-22.083, x0])
}

export function lifeWing(f, frontWindows, studyPanes) {
  // FA-2 shows the front of the counter open to the stair lobby. The
  // passage widens alongside the short leg as far as the inset gate.
  const passage = -21.742,
    counter = -21.267,
    ledge = 7.208,
    gate = 9.315,
    inside = -17.651,
    returnWall = -13.164
  const corner = 10.579,
    pier = 9.216,
    split = -16.71,
    turn = 14.937
  const junction = 19.896,
    divider = -14.765,
    end = 25.57
  const add = (id, name, kind, points, studentSpace, opts = {}) =>
    room(f, 's1' + id, name, kind, points, { windows: false, floor: quiet, basis, studentSpace, ...opts })
  const join = (a, b, w, at, style) => link(f, 's1' + a, 's1' + b, w, at, style)
  add(
    'way',
    'South passage',
    'corridor',
    [
      [west, 5.64],
      [counter, 5.64],
      [counter, ledge],
      [counter, gate],
      [counter, corner],
      [passage, corner],
      [passage, junction],
      [west, junction],
    ],
    null,
    {
      fit: [west, 5.64, passage, junction],
      windows: studyPanes,
      floor: 'sealed #817465',
      basis: undefined,
    },
  )
  add('front', 'Residential Life desk', 'office', [counter, 5.64, inside, corner], 'reception', {
    counterEdge: 's1way',
    aliases: [
      'Residential Life',
      'Residence Life',
      'Res Life',
      'ResLife',
      'RLO',
      'Lost and found',
      'Lost & found',
      'Lost property',
    ],
    keywords: 'student life front desk reception mail',
    basis: 'Counter position estimated',
    lamps: false,
    floor: 'sealed #817465',
  })
  add('office', 'Residential Life office', 'office', [inside, 5.64, returnWall, corner], 'office', {
    keywords: 'student life assistant dean recreation games equipment',
    ceiling: 'plaster #edece7',
    wall: 'plaster #f9f3e6',
    lamps: false,
  })
  add('supply', 'Office supplies', 'ag-stock', [returnWall, 5.64, east, pier], 'supply', {
    angle: -half,
    windows: frontWindows,
    floor: 'sealed #b5afa1',
  })
  add('waiting', 'Health center', 'lounge', [passage, corner, split, turn], 'waiting', {
    keywords: 'school nurse waiting room',
    floor: 'wood #b9ab8d',
  })
  add(
    'health',
    'School nurse',
    'health',
    [
      [split, corner],
      [returnWall, corner],
      [returnWall, pier],
      [east, pier],
      [east, turn],
      [split, turn],
    ],
    'nurse',
    {
      fit: [split, corner, east, turn],
      windows: frontWindows,
      keywords: 'exam health services',
      floor: 'stone #b7b5a9',
    },
  )
  add('post', 'Mail area', 'lobby', [passage, turn, divider, junction], 'post', {
    floor: hall,
    keywords: 'mailboxes post office ATM',
  })
  add('hub', 'South commons', 'hub', [divider, turn, east, end], 'lounge', {
    windows: frontWindows,
    keywords: 'lounge study TV',
  })
  add('rear', 'Club room', 'clubs', [west, junction, inside, end], 'club')
  add('store', 'Storage', 'ag-stock', [inside, junction, divider, 22.99], 'supply', {
    floor: 'sealed #bcb7a5',
    angle: Math.PI,
  })
  add('wash', 'Washroom', 'ag-wash', [inside, 22.99, divider, end], 'wash', { floor: tile, angle: -half })

  link(f, 's1way', 'atrium', 0, null, 'open')
  link(f, 's1front', 'atrium', 0, null, 'open')
  // One opening in front, one at the inward swing behind the desk.
  join('way', 'front', 0, [counter, 6.41], 'open')
  join('way', 'front', 0, [counter, 9.84], 'open')
  // The photograph shows an aluminium jamb beside the counter.
  // Retain the estimated lobby end at z=5.898. At the other end
  // seat the 58 mm frame against the photographed return at 7.075.
  const office = join('front', 'office', 1.235, [inside, 6.5155], 'glass')
  office.plaque = false
  // Hinge by the lobby so the resting leaf misses the mail shelf.
  office.hinge = -1
  office.finish = 'metal #b1aca0'
  office.clear = 2.728
  office.aluminiumTrim = true
  join('office', 'supply', 1.083, [returnWall, 7.215]).plaque = false
  join('way', 'waiting', 1.194, [passage, 12.218], 'glass')
  join('waiting', 'health', 1.126, [split, 12.419])
  join('way', 'post', 2.694, [passage, 18.307], 'arch')
  join('post', 'hub', 2.078, [divider, 18.424], 'arch')
  join('post', 'store', 1.144, [-16.536, junction])
  join('way', 'rear', 1.112, [-22.77, junction], 'glass')
  join('rear', 'wash', 1.093, [inside, 24.167])
}
