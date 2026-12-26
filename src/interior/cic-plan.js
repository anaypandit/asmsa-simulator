import { studioSlots, studioClerestories } from '../cic-glazing.js'
import { cicAxis } from '../layout.js'
import { half } from './model.js'
import { exit, finish, level, link, room } from './plan.js'

// Fit the two published room silhouettes to the wall faces, jambs and
// reveals of the exterior model. The outlines are diagrammatic. In
// particular, the technology rooms have changed uses since the plans.
const upperBase = 198.56
const porcelain = 'stone #c6bfae'
const oak = 'wood #ae855c'
const soft = 'carpet #86817b'
const cream = 'plaster #e6decd'
const bare = { windows: false }
const passage = { ...bare, floor: porcelain }
const open = (f, a, b) => link(f, a, b, 0, null, 'open')

// Measured along the elevations, in the same coordinates as academic.js.
// Coordinates are clipped to the unobstructed part of each wall, including
// the panes either side of the two pairs of glass entrance doors.
function glazing(edge, start, end) {
  const { x, z, dx, dz, room: r } = edge
  const horizontal = Math.abs(dx) > 0.9
  const startAt = horizontal ? x : z
  const direction = horizontal ? dx : dz
  const panes = []
  const add = (a, b, base, head, columns = 1, rails = [], style = 'warm') => {
    const l = (a - startAt) / direction
    const h = (b - startAt) / direction
    const left = Math.max(start + 0.026, Math.min(l, h))
    const right = Math.min(end - 0.026, Math.max(l, h))
    if (right - left < 0.194 || head <= base) return
    panes.push({
      mid: (left + right) / 2 - start,
      width: right - left,
      base,
      head,
      columns: Math.max(1, Math.round((columns * (right - left)) / (b - a))),
      rails,
      style,
    })
  }
  if (dx > 0.99 && z < -15) {
    add(-1.84, 13.48, 1, 5.91, 8, [2.315, 4.86], 'curtain')
  } else if (dx > 0.99 && z < -11.5) {
    const upper = r.id === 'west-lobby'
    add(-15.04, -6.1, upper ? 0.044 : 1.39, r.height - 0.035, 7, [upper ? 1.31 : 2.951], 'black')
  } else if (dx > 0.99 && z < -10.6) {
    add(11.08, 17.08, 0.05, r.height - 0.06, 5, [2.94], 'curtain')
    for (const c of [-3.72, -0.3, 3.01, 6.27, 9.46]) add(c - 1.06, c + 1.06, 1.69, 2.63)
  } else if (dz > 0.99 && x > 20) {
    for (const [a, b] of [
      [-6.17, -4.43],
      [-4.12, -2.37],
      [-0.84, 0.97],
      [1.23, 3.03],
      [3.48, 5.26],
      [5.61, 7.34],
      [9.46, 11.23],
      [11.55, 13.27],
      [13.56, 15.26],
    ])
      add(a, b, 3.1, 3.83)
    for (const c of [-2.01, -1.44, 8.13, 8.7]) add(c - 0.16, c + 0.16, 0.95, 3.84)
  } else if (dz > 0.99 && x > 17 && z < -9.7) {
    add(-10.73, -5.37, 0.06, r.height - 0.06, 4, [2.88], 'curtain')
  } else if (dz < -0.99 && x < -15.8) {
    if (r.id === 'rehearsal') {
      // The uphill annex roof rises below the studio lights. Estimate
      // individual sills above that slope, retaining a common head.
      for (const { z: v, w, sill, head, rail } of studioSlots) {
        add(v - w / 2, v + w / 2, sill - upperBase, head - upperBase, 1, [rail - upperBase], 'regular')
      }
    } else {
      const upper = r.id === 'west-lobby'
      add(-11.548, -10.326, upper ? 0.085 : 1.49, r.height - 0.062, 2, [upper ? 1.316 : 2.934], 'black')
      if (upper) add(-8.53, -2.846, 2.21, r.height - 0.06, 5, [], 'black')
    }
  } else if (dx < -0.99 && z > 17.5) {
    if (r.id === 'oaklawn' || r.id === 'equipment-south') add(-3.64, 6.64, 1.94, 6.04, 7, [3.99], 'curtain')
    if (r.id === 'rehearsal') {
      // Two projecting shades register on the scan at about 202.25 m.
      for (const { x: u, w, sill, head } of studioClerestories) {
        add(u - w / 2, u + w / 2, sill - upperBase, head - upperBase, 1, [], 'regular')
      }
    }
  }
  return panes
}

// The stairs, baths and lift line up as one west-side core. Keep the two
// lobby rectangles identical so the opening and stair share a world frame.
function serviceCore(f, upper) {
  const lobby = upper ? 'west-lobby' : 'plaza'
  const lift = upper ? 'gallery-lift' : 'technology-lift'
  const hall = upper ? 'music-passage' : 'west'
  room(f, lobby, upper ? 'Community lobby' : 'Plaza lobby', 'cicLobby', [-15.91, -11.77, -5.35, -4.48], {
    cicUse: 'stair',
    windows: glazing,
    height: upper ? 4.01 : 4.278,
    lamps: false,
    stack: 'plaza',
    stair: true,
    floor: upper ? oak : porcelain,
    wall: cream,
  })
  room(f, lift, 'Elevator lobby', 'corridor', [-10.33, -4.48, -5.35, -1.91], {
    ...passage,
    cicUse: 'lift',
    lamps: false,
    floor: upper ? oak : porcelain,
  })
  room(
    f,
    hall,
    upper ? 'Music passage' : 'West gallery',
    'corridor',
    [-10.33, -1.91, -7.8, upper ? 3.82 : 8.89],
    { ...passage, cicUse: 'passage', floor: upper ? oak : porcelain },
  )
  link(f, lobby, lift, 2.222, [-9.063, -4.48], 'arch')
  open(f, lift, hall)
  for (let i = 0; i < 2; i++) {
    const id = (upper ? 'upper-wash-' : 'lower-wash-') + (i + 1)
    room(f, id, 'Restroom ' + (i + 1), 'bathSuite', [-15.91, i ? -0.33 : -4.48, -10.33, i ? 3.82 : -0.33], {
      ...bare,
      cicUse: 'wash',
      floor: 'tile #b8b6ae',
      wall: 'tile #dddacf',
      angle: half,
    })
    link(f, i ? hall : lift, id, 1.125, [-10.33, i ? 2.407 : -3.293], 'frame')
  }
  return { lobby, lift, hall }
}

function technology() {
  const f = level('technology', '1', 'Dan Fredinburg Technology Center', 193.94, 3.944, {
    finish: porcelain,
    main: 'technology',
  })
  const { lobby, hall } = serviceCore(f, false)
  exit(f, lobby, -7.76, -11.77, 2.12, { id: 'plaza', threshold: 1.336, clear: 2.349 })
  room(
    f,
    'technology',
    'Dan Fredinburg Technology Center',
    'techLobby',
    [
      [10.693, -10.86],
      [17.17, -10.86],
      [17.17, -3.75],
      [10.19, -3.75],
      [10.19, -6.68],
      [10.693, -6.68],
    ],
    {
      cicUse: 'arrival',
      windows: glazing,
      lamps: false,
      wall: cream,
    },
  )
  exit(f, 'technology', 14.77, -10.86, 2.04, { clear: 2.94, transom: { columns: 2, rails: [] } })
  room(f, 'street', 'Window lounge', 'lounge', [17.17, -9.79, 20.47, -3.75], {
    cicUse: 'lounge',
    windows: glazing,
    floor: soft,
  })
  link(f, 'technology', 'street', 2.015, [17.17, -7.65], 'glass')

  // The circulation loop surrounds a central workshop, its smaller team
  // rooms and the display bays. The stair and all three entrances lead
  // onto the loop without having to walk through an occupied classroom.
  room(f, 'hall', 'Technology hall', 'corridor', [-5.35, -6.68, 10.19, -3.75], {
    ...passage,
    cicUse: 'passage',
  })
  room(f, 'south', 'Studio hall', 'corridor', [10.19, -3.75, 12.81, 17.65], {
    ...passage,
    cicUse: 'passage',
  })
  room(f, 'project', 'Project gallery', 'corridor', [-7.8, 4.5, 10.19, 8.89], {
    ...passage,
    cicUse: 'gallery',
    lamps: false,
    wall: cream,
  })
  open(f, lobby, 'hall')
  open(f, 'technology', 'hall')
  open(f, 'technology', 'south')
  open(f, 'project', 'south')
  open(f, 'project', hall)
  room(f, 'rear-door', 'Rear vestibule', 'cicEntry', [9.28, 17.65, 17.17, 20.15], bare)
  link(f, 'south', 'rear-door', 1.827, [11.71, 17.65], 'glass')
  exit(f, 'rear-door', 12.11, 20.15, 2.09, { id: 'rear', threshold: 0.18, clear: 2.73 })

  const bays = [-5.35, -2.01, 1.346, 4.63, 7.882, 10.693]
  // One workroom per narrow strip on the plaza face. The final bay
  // steps back into the main glazed corner.
  for (const [i, [id, name]] of [
    ['success', 'Student Success'],
    ['advising', 'Advising'],
    ['faculty', 'Faculty workroom'],
    ['arts-workroom', 'Digital arts office'],
    ['computing-workroom', 'Computing office'],
  ].entries()) {
    const end = bays[i + 1]
    room(f, id, name, 'office', [bays[i], -10.86, end, -6.68], {
      windows: glazing,
      floor: i % 2 ? soft : 'carpet #797a74',
      cicUse: ['advising', 'advising', undefined, 'arts', 'compact'][i],
    })
    link(f, 'hall', id, 1.12)
  }

  room(f, 'print', 'Print alcove', 'passage', [-5.35, -3.75, -2.84, -1.91], {
    ...passage,
    cicUse: 'print',
    angle: Math.PI,
  })
  open(f, 'hall', 'print')
  room(f, 'it', 'IT help desk', 'helpDesk', [-7.8, -1.91, -2.84, 4.5], {
    ...bare,
    angle: -half,
    floor: 'carpet #646665',
    cicUse: 'it',
  })
  link(f, hall, 'it', 1.465, [-7.8, 0.628])
  room(f, 'make', 'Maker Space', 'maker', [-2.84, -3.75, 7.11, 4.5], { ...bare, floor: 'wood #ad8665' })
  link(f, 'hall', 'make', 1.841, [2.069, -3.75], 'glass')
  link(f, 'project', 'make', 1.685, [2.069, 4.5])
  for (const [i, id] of ['team', 'prototype'].entries()) {
    room(
      f,
      id,
      i ? 'Prototype studio' : 'Team workroom',
      'office',
      [7.11, i ? 0.37 : -3.75, 10.19, i ? 4.5 : 0.37],
      {
        ...bare,
        angle: half,
        floor: soft,
        cicUse: 'compact',
      },
    )
    link(f, 'south', id, 1.134)
  }
  room(f, 'break', 'Break room', 'cic-break', [-15.91, 3.82, -10.33, 6.39], { ...passage, cicUse: 'break' })
  link(f, hall, 'break', 1.244)
  room(f, 'design', 'D-Space', 'dspace', [-15.91, 6.39, -10.33, 17.58], {
    ...bare,
    angle: half,
    floor: 'carpet #85857b',
    cicUse: 'design',
  })
  link(f, hall, 'design', 1.642, [-10.33, 7.732])
  const wing = [6.83, 10.445, 13.983, 17.58]
  for (const [i, id] of ['ideas', 'modeling', 'materials'].entries()) {
    room(
      f,
      id,
      ['Idea room', 'Model workshop', 'Materials room'][i],
      'cic-team',
      [-19.36, wing[i], -15.91, wing[i + 1]],
      {
        ...bare,
        angle: half,
        floor: soft,
        cicUse: 'team',
        height: 3.117,
      },
    )
    link(f, 'design', id, 1.126)
  }
  for (const [id, name, kind, x0, x1] of [
    ['venture', 'Entrepreneurship', 'meeting', -10.33, -5.34],
    ['fabrication', 'Project studio', 'art', -5.34, 3.56],
    ['projects', 'Project lab', 'study', 3.56, 10.19],
  ]) {
    room(f, id, name, kind, [x0, 8.89, x1, x1 <= -5.34 ? 17.58 : 17.65], {
      ...bare,
      angle: Math.PI,
      floor: kind === 'art' ? 'stone #a29d95' : soft,
      cicUse: id === 'projects' ? 'projectLab' : id === 'fabrication' ? 'studio' : undefined,
    })
    link(f, id === 'venture' ? hall : 'project', id, id === 'venture' ? 1.154 : 1.685)
  }
  for (const [id, name, kind, z0, z1] of [
    ['computing', 'Computer science', 'computer', -3.75, 2.62],
    ['coding', 'Programming studio', 'computer', 2.62, 9.036],
    ['digital', 'Digital arts', 'digital', 9.036, 17.65],
  ]) {
    room(f, id, name, kind, [12.81, z0, 20.47, z1], {
      windows: glazing,
      angle: -half,
      floor: 'carpet #787875',
      cicUse: kind === 'computer' ? 'computing' : undefined,
    })
    link(f, 'south', id, 1.47)
  }
  return f
}

function terraceWindows(edge) {
  if (edge.dz < 0.99) return []
  return [
    [-7.43, -3.64],
    [-1.14, 3.22],
    [3.97, 8.67],
    [10.77, 16.87],
    [17.53, 19.85],
  ].map(([a, b]) => ({
    mid: (a + b) / 2 - edge.z,
    width: b - a,
    base: 0.601,
    head: 3.481,
    columns: 1,
    rails: [],
    style: 'black',
  }))
}
function signedDoor(f, from, to, width, at) {
  link(f, from, to, width, at, 'frame')
  // The oversized lettering above the double doors serves as the label.
  Object.assign(f.links[f.links.length - 1], { plaque: false, finish: 'oak #c69666' })
}
function community() {
  const f = level('community', '2', 'Community and music', upperBase, 4.01, {
    finish: oak,
    main: 'oaklawn',
  })
  const { lobby, hall } = serviceCore(f, true)
  room(f, 'oaklawn', 'Oaklawn Foundation Community Center', 'oaklawn', [-2.06, -15.15, 17.17, 17.92], {
    height: 6.24,
    windows: glazing,
    lamps: false,
    ceiling: '#373936',
    floor: 'carpet #655f53',
    wall: 'plaster #d2c7b7',
  })
  room(f, 'events', 'Community entrance', 'corridor', [-5.35, -8.43, -2.06, -1.91], {
    ...bare,
    cicUse: 'entry',
    wall: cream,
    lamps: false,
  })
  link(f, lobby, 'events', 3.614, [-5.35, -6.455], 'arch')
  signedDoor(f, 'events', 'oaklawn', 2.214, [-2.06, -6.293])
  room(f, 'catering', 'Catering room', 'cic-catering', [-7.8, -1.91, -2.06, 3.82], {
    ...bare,
    cicUse: 'catering',
    floor: 'tile #bbb9ae',
  })
  link(f, hall, 'catering', 1.169, [-7.8, 1.302])
  link(f, 'catering', 'oaklawn', 1.229, [-2.06, -0.577])
  // Small equipment bays outside the uninterrupted hall. The street
  // gallery is open to the exterior through five recessed railing bays.
  for (const [side, a, b] of [
    ['north', -15.15, -8.43],
    ['south', 10.07, 17.92],
  ]) {
    const id = 'equipment-' + side
    room(
      f,
      id,
      side === 'north' ? 'Event equipment' : 'Chair storage',
      'cic-equipment',
      [-5.35, a, -2.06, b],
      {
        cicUse: 'equipment',
        windows: glazing,
        floor: 'carpet #796f66',
      },
    )
    link(f, 'oaklawn', id, 1.837)
  }
  room(f, 'terrace', 'Whittington gallery', 'avenueGallery', [17.17, -9.79, 20.47, 20.14], {
    cicUse: 'terrace',
    windows: terraceWindows,
    lamps: false,
    floor: 'stone #928578',
    wall: 'metal #608679',
    ceiling: 'metal #8a847a',
    height: 3.609,
  })
  for (const z of [-8.436, 10.267]) link(f, 'oaklawn', 'terrace', 1.262, [17.17, z], 'frame')

  // The rounded return beside Morris is approximated with three chords.
  // Both rooms reuse the exact points so the floor, walls and doors meet.
  const curve = [
    [-10.33, 7.805],
    [-9.791, 8.727],
    [-8.911, 9.506],
    [-7.718, 10.07],
  ]
  room(
    f,
    'morris',
    'Music gallery',
    'musicHall',
    [[-10.33, 3.82], [-2.06, 3.82], [-2.06, 10.07], ...curve.slice().reverse()],
    {
      cicUse: 'music',
      wall: cream,
      windows: false,
      lamps: false,
    },
  )
  open(f, hall, 'morris')
  signedDoor(f, 'morris', 'oaklawn', 1.887, [-2.06, 7.081])
  room(
    f,
    'rehearsal',
    'Morris Rehearsal Studio',
    'music',
    [[-15.91, 6.48], [-10.33, 6.48], ...curve, [-5.35, 10.07], [-5.35, 17.58], [-15.91, 17.58]],
    {
      angle: Math.PI,
      floor: 'carpet #565550',
      wall: 'plaster #dbd4c6',
      windows: glazing,
      lamps: false,
      height: 4.184,
    },
  )
  signedDoor(f, 'morris', 'rehearsal', 1.874, [-6.54, 10.07])
  for (const [i, id] of ['practice', 'scores'].entries()) {
    room(
      f,
      id,
      i ? 'Music library' : 'Practice room',
      'cic-practice',
      [i ? -13.12 : -15.91, 3.82, i ? -10.33 : -13.12, 6.48],
      {
        ...bare,
        cicUse: 'practice',
        floor: 'carpet #77736c',
      },
    )
    link(f, 'rehearsal', id, 1.125)
  }
  return f
}

export const cic = finish({
  id: 'cic',
  name: 'Creativity & Innovation Complex',
  short: 'CIC',
  site: 5,
  group: 'campus',
  axis: cicAxis,
  entry: 'oaklawn',
  highlights: ['oaklawn', 'rehearsal', 'technology', 'make', 'digital', 'it'],
  summary:
    'Visit the Oaklawn Foundation Community Center, the Morris Rehearsal Studio and the Dan Fredinburg Technology Center.',
  evidence:
    'The technology center is downstairs, with Oaklawn upstairs. Room outlines follow published diagrams. Teaching uses, finishes, furnishings and some windows are approximate. The photo assignment in the project studio is illustrative.',
  source: 'https://www.uasys.edu/wp-content/uploads/sites/16/2019/06/19-03-28_Board-Minutes.pdf#page=9',
  floors: [technology(), community()],
})
