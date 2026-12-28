import {
  plazaGlass,
  galleryReturn,
  hallFront,
  hallFrame,
  avenueLights,
  galleryBays,
  hallSideLights,
  hallGalleryDoor,
  studioSlots,
  studioClerestories,
  workshopLights,
} from '../cic-glazing.js'
import {
  cicDoorLine,
  crossEnd,
  deckFront,
  hallEdge,
  lobbyGlassEnd,
  highWalk as upperBase,
  lobbyDoor,
  lobbyWidth,
  lowWalk,
  officeHead,
  officeLights,
  officeSill,
  officeSlots,
  turnCenter,
  turnEdge,
  turnEntry,
  stairJambs,
  stairTransom,
  turnHeight,
} from '../cic-lobby.js'
import { technology } from './cic-technology.js'
import { cicAxis } from '../layout.js'
import { half } from './model.js'
import { exit, finish, level, link, room, cab } from './plan.js'

// Fit the two published room silhouettes to the wall faces, jambs and
// reveals of the exterior model. The outlines are diagrammatic. In
// particular, the technology rooms have changed uses since the plans.
const porcelain = 'stone #c6bfae'
const oak = 'wood #ae855c'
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
    const pane = {
      mid: (left + right) / 2 - start,
      width: right - left,
      base,
      head,
      columns: Math.max(1, Math.round((columns * (right - left)) / (b - a))),
      rails,
      style,
    }
    panes.push(pane)
    return pane
  }
  if (dx > 0.99 && z < -15) {
    if (r.id === 'oaklawn-plaza') {
      const { left, right, head } = hallFront
      const curtain = add(left, right, 0.046, head(left) - upperBase, 8, [], 'curtain')
      if (!curtain) return panes
      curtain.install = (g, w, base, limit) => {
        g.box(0, base - 0.016, 0.038, w, 0.051, 0.257, 'metal #b1afa1')
        hallFrame(
          (x, width, low, top) => {
            const y = top - upperBase
            g.box(x - g.x, (y + base) / 2, 0, width + 0.002, y - base, 0.012, 'view #ffffff')
            g.box(x - g.x, (limit + y) / 2 - 0.019, 0, width, limit - y + 0.042, 0.127, 'plaster #d2c7b7')
            g.box(x - g.x, y - 0.039, 0.055, width, 0.078, 0.192, 'metal #969286')
          },
          (x, width, low, top, major) => {
            g.box(
              x - g.x,
              (top + low) / 2 - upperBase,
              0.064,
              width,
              top - low,
              major ? 0.327 : 0.167,
              'metal #969286',
            )
          },
        )
      }
    }
  } else if (dx > 0.99 && (r.id === 'west-lobby' || r.id === 'plaza')) {
    const upper = r.id === 'west-lobby'
    add(
      -15.57,
      lobbyGlassEnd,
      upper ? 0.035 : 0.07,
      r.height - 0.213,
      8,
      [upper ? stairTransom : 2.688],
      'warm',
    )
  } else if (dx > 0.99 && Math.abs(z - cicDoorLine) < 0.01) {
    for (const [a, b, n] of plazaGlass.bays)
      add(
        a,
        b,
        plazaGlass.sill - lowWalk,
        plazaGlass.head - lowWalk,
        n,
        plazaGlass.rails.map((y) => y - lowWalk),
        'curtain',
      )
    for (const [a, b] of officeLights) add(a, b, officeSill - lowWalk, officeHead - lowWalk)
    for (const [a, b] of officeSlots) add(a, b, 0.085, officeHead - lowWalk)
  } else if (dz > 0.99 && x > 20) {
    for (const { a, b, sill, head, rails, frame } of avenueLights) {
      const bay = add(
        a,
        b,
        sill - lowWalk,
        head - lowWalk,
        1,
        rails.map((y) => y - lowWalk),
      )
      // Use the outside mullion width in the reveal too. Running a
      // double jamb through the entire wall pinched the slanting light.
      if (bay) Object.assign(bay, { frame, jamb: 0.104 })
    }
  } else if (dz < -0.99 && x < -15.8) {
    if (r.id === 'rehearsal') {
      // The uphill annex roof rises below the studio lights. Estimate
      // individual sills above that slope, retaining a common head.
      for (const { z: v, w, sill, head, rail } of studioSlots) {
        add(v - w / 2, v + w / 2, sill - upperBase, head - upperBase, 1, [rail - upperBase], 'regular')
      }
    } else {
      const upper = r.id === 'west-lobby'
      if (upper) add(-8.53, -2.846, 1.21, 3.28, 5, [], 'black')
    }
  } else if (dx < -0.99 && z > 17.5) {
    if (['design', 'make', 'coding'].includes(r.id)) {
      for (const { a, b, sill, head, columns } of workshopLights)
        add(a + 0.0465, b - 0.0465, sill - lowWalk, head - lowWalk, columns)
    }
    if (r.id === 'oaklawn-music' || r.id === 'equipment-south')
      add(-3.64, 6.64, 0.94, 5.04, 7, [2.99], 'curtain')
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
// lobby returns identical so the opening and stair share a world frame.
function serviceCore(f, upper) {
  const lobby = upper ? 'west-lobby' : 'plaza'
  const lift = upper ? 'gallery-lift' : 'technology-lift'
  const hall = upper ? 'music-passage' : 'west'
  room(
    f,
    lobby,
    upper ? 'Community lobby' : 'Plaza lobby',
    'cicLobby',
    [
      [-15.91, cicDoorLine],
      [hallEdge, cicDoorLine],
      [hallEdge, -2.281],
      [-9.975, -2.281],
      [-9.975, -3.417],
      [-15.91, -3.417],
    ],
    {
      cicUse: 'stair',
      windows: glazing,
      height: upper ? 4.01 : 3.157,
      lamps: false,
      stack: 'plaza',
      stair: true,
      floor: upper ? oak : porcelain,
      ceiling: upper ? 'tile #f8eed1' : undefined,
      wall: upper ? 'plaster #efddbd' : cream,
    },
  )
  room(f, lift, 'Elevator lobby', 'corridor', [-9.975, -2.281, -7.627, 0.073], {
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
    [-9.975, 0.073, -7.627, upper ? 4.277 : 9.874],
    { ...passage, cicUse: 'passage', floor: upper ? oak : porcelain },
  )
  cab(f, lift, [-7.627, -2.281, -4.97, 0.073], [-7.627, -1.104, -Math.PI / 2, 1.122])
  open(f, lobby, lift)
  open(f, lift, hall)
  for (let i = 0; i < 2; i++) {
    const id = (upper ? 'upper-wash-' : 'lower-wash-') + (i + 1)
    room(
      f,
      id,
      'Restroom ' + (i + 1),
      'bathSuite',
      [-15.91, i ? 0.472 : -3.417, -9.975, i ? 4.277 : 0.472],
      {
        ...bare,
        cicUse: 'wash',
        floor: 'tile #b8b6ae',
        wall: 'tile #dddacf',
        angle: half,
      },
    )
    link(f, i ? hall : lift, id, 1.125, [-9.975, i ? 2.118 : -1.246], 'frame')
  }
  return { lobby, lift, hall }
}

function terraceWindows(edge) {
  if (edge.dx > 0.99 && edge.z < 0) {
    const { a, b } = galleryReturn
    return [
      {
        mid: (a + b) / 2 - edge.x,
        width: b - a,
        base: 0.091,
        head: 2.512,
        columns: 1,
        rails: [],
        style: 'black',
      },
    ]
  }
  if (edge.dz < 0.99) return []
  return galleryBays.map(([a, b]) => ({
    mid: (a + b) / 2 - edge.z,
    width: b - a,
    base: 0.092,
    head: 2.512,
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

// View from the last four risers. The deep aluminum return exposes
// the lower sash and the black gasket just behind its inside face.
// This partition also forms the inside edge of the covered terrace.
function stairGlass(g, w, base, head) {
  const trim = 'metal #d3d1c2',
    reveal = '#e2e1d9',
    seal = '#332f2b'
  const h = head - base,
    y = base + h / 2
  const bar = (at, thick, depth, width, mat) => g.box(0, at, depth, w, thick, width, mat)
  bar(y, h, -0.084, 0.012, 'glass #a6bbc4 bay')
  bar(0.029, 0.058, -0.081, 0.193, trim)
  bar(0.067, 0.019, -0.134, 0.12, reveal)
  bar(0.076, 0.014, -0.09, 0.016, seal)
  for (const height of [stairTransom, 2.855, head - 0.03]) {
    bar(height, 0.058, -0.116, 0.123, trim)
    bar(height, 0.051, -0.139, 0.102, reveal)
    for (const s of [-1, 1]) bar(height + s * 0.029, 0.011, -0.089, 0.022, seal)
  }
  for (const x of [...stairJambs, g.x + w / 2]) {
    const dx = Math.max(0.029 - w / 2, Math.min(w / 2 - 0.029, g.x - x))
    g.box(dx, y, -0.116, 0.056, h, 0.123, trim)
    g.box(dx, y, -0.139, 0.058, h, 0.101, reveal)
    for (const s of [-1, 1]) g.box(dx + s * 0.03, y, -0.089, 0.01, h, 0.021, seal)
  }
}

// The public upper and lower outlines show a very similar doorway on
// each level. At the upper door the last flight passes over the low
// approach. Keep the outdoor edge open to the live view of the campus.
function terraceEntry(f, lobby) {
  const id = 'terrace-landing'
  room(
    f,
    id,
    'Plaza terrace',
    'cicLanding',
    [
      [turnEntry, turnEdge],
      [crossEnd, turnEdge],
      [crossEnd, deckFront],
      [hallEdge, deckFront],
      [hallEdge, cicDoorLine],
      [turnEntry, cicDoorLine],
    ],
    {
      cicUse: 'porch',
      lamps: false,
      customFloor: true,
      customCeiling: true,
      stack: 'plaza',
      wall: 'metal #49494c',
      windows: (e, start, end) => [
        {
          mid: (end - start) / 2,
          width: end - start,
          base: turnHeight - upperBase,
          head: e.room.height,
          install(g, w, y0, y1) {
            g.box(0, (y0 + y1) / 2, 0, w + 0.002, y1 - y0, 0.013, 'view #fff')
          },
        },
      ],
      interiorWindows(e, start, end) {
        if (e.other.id !== lobby || end - start < 0.23) return []
        return [
          {
            mid: (end - start) / 2,
            width: end - start,
            base: end - start > 4 ? 0 : 0.038,
            head: 3.767,
            install: end - start > 4 ? stairGlass : undefined,
            terraceLight: 0.612,
            columns: Math.max(1, Math.round((end - start) / 1.23)),
            rails: [1.051, 2.855],
            style: 'warm',
          },
        ]
      },
    },
  )
  exit(f, id, turnEntry, turnCenter, cicDoorLine - turnEdge, {
    id: 'terrace',
    stairOnly: true,
    threshold: turnHeight - upperBase,
    style: 'open',
    label: 'Continue down the plaza steps',
  })
  for (const s of [-1, 1]) {
    const x = lobbyDoor + (s * lobbyWidth) / 4
    const d = link(f, id, lobby, lobbyWidth / 2 - 0.07, [x, cicDoorLine], 'glass')
    Object.assign(d, {
      plaque: false,
      clear: 2.217,
      transom: { columns: 2, rails: [], head: 2.831 },
      sidelight: { run: 0 },
    })
  }
}
// The gallery itself is lit by the tall openings along Whittington.
// Keep the two sidelights transparent to that second space.
function musicGlazing(edge, start, end) {
  if (edge.other?.id !== 'terrace' || edge.dz < 0.99) return []
  return hallSideLights
    .filter(({ z }) => z > edge.z + start && z < edge.z + end)
    .map(({ z, w, base, head }) => ({
      mid: z - edge.z - start,
      width: w,
      base,
      head,
      columns: 1,
      rails: [],
      style: 'regular',
    }))
}

// The dashed cross-lines on sheet A110 indicate three sections. The
// regular hall has the tracks visible above the open floor. The
// rehearsal setup closes the divider next to the music wing.
// Room names in the schedule do not establish which end is which.
function oaklawnHall(f, lobby, hall) {
  const wall = -2.54
  const north = -5.495,
    south = 7.042
  const setup = {
    height: 5.442,
    windows: glazing,
    lamps: false,
    ceiling: '#373936',
    floor: 'carpet #655f53',
    wall: 'plaster #d2c7b7',
  }
  room(f, 'oaklawn', 'Oaklawn Foundation Community Center', 'oaklawn', [wall, north, 17.17, south], {
    ...setup,
    keywords: 'event presentation wind ensemble',
    sections: [
      { name: 'Measel', keywords: 'room 210C CIC210C 201C CIC201C Measel' },
      { name: 'Hugo', keywords: 'Hugo room' },
      { name: 'Rainey', keywords: 'Rainey room' },
    ],
  })
  room(
    f,
    'oaklawn-plaza',
    'Oaklawn · Plaza end',
    'oaklawn',
    [
      [-1.164, -15.15],
      [17.17, -15.15],
      [17.17, north],
      [wall, north],
      [wall, -8.43],
      [-1.164, -8.43],
    ],
    { ...setup, keywords: 'project posters showcase science fair' },
  )
  room(
    f,
    'oaklawn-music',
    'Oaklawn · Music end',
    'oaklawn',
    [
      [wall, south],
      [17.17, south],
      [17.17, 17.92],
      [-1.415, 17.92],
      [-1.415, 10.07],
      [wall, 10.07],
    ],
    {
      ...setup,
      wall: 'plaster #d0cfce',
      floor: 'ribbed #75736c',
      interiorWindows: musicGlazing,
      keywords: 'wind rehearsal ensemble conductor',
    },
  )
  open(f, 'oaklawn', 'oaklawn-plaza')
  open(f, 'oaklawn', 'oaklawn-music')
  room(f, 'events', 'Community entrance', 'corridor', [hallEdge, -8.43, wall, -2.281], {
    ...bare,
    cicUse: 'entry',
    wall: 'plaster #e6d2ad',
    ceiling: 'tile #faf0d6',
    lamps: false,
  })
  link(f, lobby, 'events', 4.816, [hallEdge, -5.715], 'arch')
  signedDoor(f, 'events', 'oaklawn-plaza', 1.882, [wall, -7.274])
  signedDoor(f, 'events', 'oaklawn', 1.833, [wall, -3.734])
  room(
    f,
    'catering',
    'Catering room',
    'cic-catering',
    [
      [-4.97, -2.281],
      [wall, -2.281],
      [wall, 3.93],
      [-7.627, 3.93],
      [-7.627, 0.073],
      [-4.97, 0.073],
    ],
    {
      ...bare,
      cicUse: 'catering',
      floor: 'tile #bbb9ae',
    },
  )
  link(f, hall, 'catering', 1.089, [-7.627, 1.603])
  link(f, 'events', 'catering', 1.02, [-3.992, -2.281])
  link(f, 'catering', 'oaklawn', 1.062, [wall, -1.188])

  // The equipment stores step back from the four gallery entrances.
  // Place both pairs of doors within the longer, recessed returns.
  for (const [side, bay, outline, positions] of [
    ['north', 'plaza', [hallEdge, -15.15, -1.164, -8.43], [-13.245, -10.208]],
    ['south', 'music', [-4.472, 10.07, -1.415, 17.92], [13.538, 16.015]],
  ]) {
    const id = 'equipment-' + side
    room(f, id, side === 'north' ? 'Event equipment' : 'Chair storage', 'cic-equipment', outline, {
      cicUse: 'equipment',
      windows: glazing,
      floor: 'carpet #796f66',
    })
    for (const z of positions) link(f, 'oaklawn-' + bay, id, 1.713, [outline[2], z], 'frame')
  }
  room(f, 'terrace', 'Whittington gallery', 'avenueGallery', [17.17, galleryReturn.z, 20.47, 20.14], {
    cicUse: 'terrace',
    windows: terraceWindows,
    lamps: false,
    floor: 'stone #928578',
    wall: 'metal #608679',
    ceiling: 'metal #8a847a',
    height: 2.54,
  })
  link(f, 'oaklawn-plaza', 'terrace', 1.188, [17.17, -7.992], 'frame')
  const door = link(f, 'oaklawn-music', 'terrace', hallGalleryDoor.w, [17.17, hallGalleryDoor.z], 'glass')
  Object.assign(door, {
    sidelight: { run: 0 },
    plaque: false,
    aluminiumTrim: true,
    finish: 'metal #d3d7dc',
    h: hallGalleryDoor.head,
  })
}

function morrisWing(f, hall) {
  // Map the curved return with short chords. Both rooms use the same
  // vertices so the wall and the two floor finishes follow one line.
  const curve = [
    [-9.975, 7.464],
    [-9.824, 7.976],
    [-9.549, 8.535],
    [-9.179, 9.044],
    [-8.727, 9.481],
    [-8.203, 9.874],
    [-7.539, 10.219],
  ]
  room(
    f,
    'morris',
    'Music gallery',
    'musicHall',
    [
      [-9.975, 4.277],
      [-7.627, 4.277],
      [-7.627, 3.93],
      [-2.54, 3.93],
      [-2.54, 10.07],
      [-4.472, 10.07],
      [-4.472, 10.219],
      ...curve.slice().reverse(),
    ],
    { cicUse: 'music', wall: cream, windows: false, lamps: false },
  )
  open(f, hall, 'morris')
  signedDoor(f, 'morris', 'oaklawn', 1.827, [-2.54, 5.186])
  signedDoor(f, 'morris', 'oaklawn-music', 1.835, [-2.54, 8.804])
  room(
    f,
    'rehearsal',
    'Morris Rehearsal Studio',
    'music',
    [[-15.91, 6.941], [-9.975, 6.941], ...curve, [-5.64, 10.219], [-5.64, 17.58], [-15.91, 17.58]],
    {
      angle: Math.PI,
      fit: [-15.91, 6.461, -5.64, 17.58],
      floor: 'ribbed #686762',
      wall: 'plaster #d8d6cf',
      ceiling: 'tile #d6d7d6',
      windows: glazing,
      lamps: false,
      height: 3.962,
      classCode: '209',
      classSource: 'Fall 2026',
      keywords: 'CIC209 room 209 string ensemble choir practice keyboard',
    },
  )
  signedDoor(f, 'morris', 'rehearsal', 1.676, [-6.596, 10.219])
  const add = (id, title, boundary, use) =>
    room(f, id, title, 'cic-practice', boundary, {
      ...bare,
      cicUse: use,
      floor: 'carpet #77736c',
    })
  add('practice', 'Practice room', [-15.91, 4.277, -13.292, 6.941], 'practice')
  add('instrument-cases', 'Instrument cases', [-13.292, 4.277, -12.14, 6.941], 'cases')
  add('scores', 'Music library', [-12.14, 4.277, -9.975, 6.941], 'practice')
  const practiceDoor = link(f, 'rehearsal', 'practice', 1.071, [-15.016, 6.941])
  practiceDoor.finish = 'oak #d8bb87'
  practiceDoor.plaque = false
  const casesDoor = link(f, 'rehearsal', 'instrument-cases', 0.851, null, 'frame')
  casesDoor.finish = 'oak #d5ba88'
  casesDoor.plaque = false
  link(f, 'morris', 'scores', 1.011, [-9.975, 5.637])
  // Keep this narrow run on the hall side of the second high window.
  add(
    'music-store',
    'Music storage',
    [
      [-5.64, 10.219],
      [-4.472, 10.219],
      [-4.472, 17.92],
      [hallEdge, 17.92],
      [hallEdge, 17.58],
      [-5.64, 17.58],
    ],
    'cases',
  )
  link(f, 'rehearsal', 'music-store', 0.947, [-5.64, 16.348], 'frame')
}
function community() {
  const f = level('community', '2', 'Community and music', upperBase, 4.01, {
    finish: oak,
    main: 'oaklawn',
  })
  const { lobby, hall } = serviceCore(f, true)
  terraceEntry(f, lobby)
  oaklawnHall(f, lobby, hall)
  morrisWing(f, hall)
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
    'The floor plans follow 2024 diagrams. Fall 2026 course listings inform the classroom labels. Room positions, windows and furnishings are approximate. Searches for named Oaklawn sections lead to the shared hall.',
  source: 'https://www.uasys.edu/wp-content/uploads/sites/16/2019/06/19-03-28_Board-Minutes.pdf#page=9',
  floors: [technology(glazing, serviceCore), community()],
})
