import { exit, level, link, room } from './plan.js'
import {
  hallEdge,
  cicDoorLine,
  lobbyDoor,
  lobbyWidth,
  lowWalk,
  rearDoor,
  rearFace,
  rearWidth,
} from '../cic-lobby.js'
import { half } from './model.js'

// Sheet A109 in the school's June 2024 packet. Keep the openings on
// the scanned faces when the small printed plan and the elevation differ.
// The rooms retain the public IDs used in older versions of the tour.
const carpet = 'carpet #787875'
const porcelain = 'stone #c6bfae'
const soft = 'carpet #86817b'
const cream = 'plaster #e6decd'
const use = (f, glazing) => {
  const add = (id, name, kind, shape, opt = {}) =>
    room(f, id, name, kind, shape, { windows: false, ...opt })
  const passage = (id, name, shape, opt = {}) =>
    add(id, name, 'corridor', shape, { floor: porcelain, cicUse: 'passage', ...opt })
  const door = (from, to, at = null, w = 1.132, style = 'door') => link(f, from, to, w, at, style)
  const open = (from, to) => door(from, to, null, 0, 'open')
  const office = (id, name, shape, cicUse, angle = 0, opt = {}) =>
    add(id, name, 'office', shape, { cicUse, angle, floor: soft, ...opt })
  return { add, glazing, passage, office, door, open }
}
function north({ add, glazing, passage, office, door, open }) {
  passage('hall', 'Technology hall', [hallEdge, -4.827, 12.81, -2.281], {
    arrival: [-3.566, -3.611, 1.558, 0.153],
  })
  open('plaza', 'hall')
  // Five glazed rooms beyond the stair. The program is approximate.
  const bays = [hallEdge, -1.019, 2.395, 5.841, 9.262, 12.81]
  const names = [
    ['success', 'Student Success', 'advising'],
    ['advising', 'Advising', 'advising'],
    ['faculty', 'Faculty workroom', 'compact'],
    ['arts-workroom', 'Digital arts office', 'arts'],
    ['computing-workroom', 'Computing office', 'compact'],
  ]
  names.forEach(([id, name, detail], i) => {
    office(id, name, [bays[i], cicDoorLine, bays[i + 1], -4.827], detail, 0, {
      windows: glazing,
      floor: i % 2 ? soft : carpet,
    })
    door('hall', id, [bays[i] + 0.897, -4.827], 1.076)
  })
  add(
    'technology',
    'Dan Fredinburg Technology Center',
    'techLobby',
    [
      [12.81, cicDoorLine],
      [17.17, cicDoorLine],
      [17.17, -2.281],
      [12.81, -2.281],
    ],
    { windows: glazing, cicUse: 'arrival', lamps: false, wall: cream },
  )
  door('hall', 'technology', [12.81, -3.815], 1.469, 'glass')
  // The east pair on A109 open separately from the end of the gallery.
  // Estimate their division just before the first high avenue window.
  const partition = -5.692
  office('strings', 'String lesson', [17.17, cicDoorLine, 20.47, partition], 'strings', 0, {
    windows: glazing,
    floor: 'ribbed #525c54',
    wall: 'plaster #d4d1c6',
    lamps: false,
    keywords: 'string lesson violin viola bow private applied lessons studio music office',
  })
  office('street', 'Window office', [17.17, partition, 20.47, -2.281], 'tutoring', 0, {
    windows: glazing,
    keywords: 'advising lesson lounge tutoring appointment',
  })
  Object.assign(door('technology', 'strings', [17.17, -6.373], 1.061), { ajar: true, hinge: -1 })
  door('technology', 'street', [17.17, -4.992], 1.046)
}

// The lift and two perpendicular service strips enclose the central
// lab. The long glazed sight line faces the faculty offices.
function studios({ add, open, door, office }) {
  add('print', 'Print alcove', 'passage', [-7.627, 0.073, -4.97, 1.679], { cicUse: 'print', angle: -half })
  open('west', 'print')
  add('break', 'Break room', 'cic-break', [-7.627, 1.679, -4.97, 7.376], { cicUse: 'break', angle: -half })
  door('west', 'break', [-7.627, 5.529])

  add('fabrication', 'Photography studio', 'art', [-4.97, -2.281, -2.029, 4.29], {
    floor: 'stone #a29d95',
    cicUse: 'studio',
    wall: 'plaster #a6a3a0',
    ceiling: 'tile #aaa6a1',
    lamps: false,
    ceilingOrigin: [-3.33025, -0.29825],
    angle: Math.PI,
  })
  add('cic-camera', 'Equipment closet', 'cic-store', [-4.97, 4.29, -2.029, 5.548], {
    cicUse: 'photoStore',
    angle: half,
    arrival: [-2.605, 5.082, -1.636, 0.316],
  })
  add('digital', 'Digital arts lab', 'digital', [-2.029, -2.281, 6.951, 5.548], {
    cicUse: 'digitalLab',
    floor: 'wood #af7956',
    wall: 'plaster #f1e4cf',
    lamps: false,
    ceilingOrigin: [2.461, 1.32875],
    interiorWindows(e, a, b) {
      if (e.other?.id !== 'hall' || e.dx < 0.99) return []
      const start = Math.max(a + 0.236, 0.753),
        end = Math.min(b - 0.112, 6.932)
      return end - start > 0.48
        ? [
            {
              mid: (start + end) / 2 - a,
              width: end - start,
              columns: Math.max(1, Math.round((end - start) / 1.398)),
              base: 0.967,
              head: 2.327,
              rails: [],
              style: 'black',
            },
          ]
        : []
    },
  })
  door('hall', 'digital', [5.661, -2.281], 1.232, 'glass')
  Object.assign(door('digital', 'fabrication', [-2.029, -0.385]), {
    finish: 'oak #dab17d',
    ajar: 0.977,
    hinge: 1,
  })
  door('digital', 'cic-camera', [-2.029, 5.061], 0.909).finish = 'oak #ecbc7b'
  office('team', 'Team workroom', [6.951, -2.281, 10.124, 1.626], 'compact', -half)
  office('venture', 'Entrepreneurship lab', [6.951, 1.626, 10.124, 5.548], 'venture', -half)
  door('digital', 'team', [6.951, 0.752])
  door('digital', 'venture', [6.951, 2.388])
  // Four shallow support rooms with their doors on the project gallery.
  const marks = [-4.97, -1.894, 1.126, 4.156, 7.196]
  for (const [k, [id, name]] of [
    ['cic-service', 'Service room'],
    ['cic-supplies', 'Project supplies'],
    ['prototype', 'Prototype storage'],
    ['cic-stock', 'Studio storage'],
  ].entries()) {
    add(id, name, 'cic-store', [marks[k], 5.548, marks[k + 1], 7.376], { cicUse: 'stock' })
    door('project', id)
  }
  add('cic-display', 'Exhibition bay', 'passage', [7.196, 5.548, 10.124, 7.376], {
    cicUse: 'exhibit',
    lamps: false,
  })
  open('project', 'cic-display')
}

// A recessed doorway leads to each of the two flex rooms, and another
// lets the rear passage continue between the former computer rooms.
// Paired rectangles in the school diagram agree with the light
// mullions behind the classroom rows. Sill heights and glazing are
// estimates. Keep the central pier solid and the bases continuous.
function classroomWindows(edge, start, end) {
  if (!['projects', 'computing'].includes(edge.other?.id) || Math.abs(edge.dx) < 0.999) return []
  return [
    [15.22, 17.065],
    [17.255, 18.95],
  ]
    .map(([a, b]) => ({
      mid: ((a + b) / 2 - edge.x) / edge.dx - start,
      width: b - a,
      base: 0.976,
      head: 2.289,
      columns: 2,
      rails: [],
      style: 'bright',
    }))
    .filter((p) => p.mid >= p.width / 2 && p.mid + p.width / 2 <= end - start)
}

function streetWing({ add, glazing, passage, door, open }) {
  passage(
    'south',
    'Studio hall',
    [
      [10.124, -2.281],
      [13.696, -2.281],
      [13.696, -0.703],
      [12.81, -0.703],
      [12.81, 8.342],
      [13.696, 8.342],
      [13.696, 11.614],
      [12.81, 11.614],
      [12.81, 14.86],
      [10.748, 14.86],
      [10.748, 9.874],
      [10.124, 9.874],
    ],
    { fit: [10.124, -2.281, 12.81, 9.874], arrival: [11.599, -1.789, 0.061, 0.144] },
  )
  open('hall', 'south')
  passage('project', 'Project gallery', [-7.627, 7.376, 10.124, 9.874], {
    wall: cream,
    cicUse: 'gallery',
    lamps: false,
  })
  open('west', 'project')
  open('project', 'south')
  passage('rear-door', 'Rear landing', [10.748, 14.86, 12.81, rearFace])
  open('south', 'rear-door')
  add(
    'cic-flex',
    'Writing workshop',
    'classroom',
    [
      [13.696, -2.281],
      [20.47, -2.281],
      [20.47, 3.794],
      [12.81, 3.794],
      [12.81, -0.703],
      [13.696, -0.703],
    ],
    { cicUse: 'writing', floor: carpet, windows: glazing, angle: Math.PI },
  )
  door('south', 'cic-flex', [13.696, -1.446], 1.161)
  add(
    'projects',
    'Humanities seminar',
    'study',
    [
      [12.81, 3.794],
      [20.47, 3.794],
      [20.47, 9.948],
      [13.696, 9.948],
      [13.696, 8.342],
      [12.81, 8.342],
    ],
    { windows: glazing, floor: soft, cicUse: 'projectLab', angle: 0, interiorWindows: classroomWindows },
  )
  door('south', 'projects', [13.696, 9.147], 1.161)
  add(
    'computing',
    'English and humanities',
    'computer',
    [
      [13.696, 9.948],
      [20.47, 9.948],
      [20.47, rearFace],
      [12.81, rearFace],
      [12.81, 11.614],
      [13.696, 11.614],
    ],
    {
      windows: glazing,
      cicUse: 'computing',
      angle: Math.PI,
      floor: carpet,
      interiorWindows: classroomWindows,
    },
  )
  door('south', 'computing', [13.696, 10.769], 1.161)
}
function rearWing({ add, glazing, door }) {
  add(
    'design',
    'D-Space · Computer lab',
    'dspace',
    [
      [-9.975, 9.874],
      [-4.976, 9.874],
      [-4.976, 12.49],
      [-5.342, 12.49],
      [-5.342, 17.58],
      [-9.975, 17.58],
    ],
    { windows: glazing, angle: half, floor: soft, fit: [-9.975, 9.874, -5.342, 17.58] },
  )
  door('west', 'design', [-9.038, 9.874])
  add(
    'make',
    'Maker Space',
    'maker',
    [
      [-4.976, 9.874],
      [3.165, 9.874],
      [3.165, 10.84],
      [4.378, 10.84],
      [4.378, rearFace],
      [-5.342, rearFace],
      [-5.342, 12.49],
      [-4.976, 12.49],
    ],
    { windows: glazing, floor: 'wood #ad8665', angle: Math.PI },
  )
  add('cic-recess', 'Lab entrance', 'passage', [3.165, 9.874, 6.335, 10.84], {
    through: true,
    cicUse: 'recess',
    lamps: false,
    arrival: [4.808, 10.277, 2.94, 0.224],
  })
  door('project', 'cic-recess', null, 0, 'open')
  const makerDoor = door('cic-recess', 'make', [3.783, 10.84], 1.011, 'glass')
  makerDoor.ajar = 0.968
  makerDoor.aluminiumTrim = true
  makerDoor.finish = 'oak #daa467'
  add(
    'coding',
    'Programming and robotics',
    'computer',
    [
      [6.335, 9.874],
      [10.748, 9.874],
      [10.748, rearFace],
      [4.378, rearFace],
      [4.378, 10.84],
      [6.335, 10.84],
    ],
    {
      windows: glazing,
      floor: carpet,
      cicUse: 'computing',
      angle: Math.PI,
      // A workshop photo shows an interior window beside the work
      // counter. Its position on this shared wall is an estimate.
      interiorWindows(edge, start, end) {
        if (edge.other?.id !== 'make') return []
        const mid = (14.321 - edge.z) / edge.dz
        const width = 1.755
        if (mid - width / 2 < start || mid + width / 2 > end) return []
        return [
          { mid: mid - start, width, columns: 2, base: 0.964, head: 2.207, rails: [], style: 'bright' },
        ]
      },
    },
  )
  door('cic-recess', 'coding', [5.487, 10.84], 1.331)
}

function westWing({ add, door, office }) {
  add('cic-workroom', 'Staff workroom', 'cic-workroom', [-15.91, 4.277, -9.975, 7.376], {
    cicUse: 'workroom',
  })
  door('it', 'cic-workroom', [-14.561, 7.376])
  add(
    'it',
    'IT help desk',
    'helpDesk',
    [
      [-15.91, 7.376],
      [-9.975, 7.376],
      [-9.975, 13.927],
      [-14.033, 13.927],
      [-14.033, 17.58],
      [-15.91, 17.58],
    ],
    { angle: -half, cicUse: 'it', floor: 'carpet #646665', fit: [-15.91, 7.376, -9.975, 13.927] },
  )
  door('west', 'it', [-9.975, 8.493], 1.504, 'glass')
  add('it-supplies', 'Supply room', 'cic-store', [-14.033, 13.927, -10.975, 17.58], {
    cicUse: 'itStore',
    angle: -half,
  })
  add('it-cabinet', 'Office storage', 'cic-store', [-10.975, 13.927, -9.975, 17.58], {
    cicUse: 'closet',
    angle: Math.PI,
  })
  door('it', 'it-supplies', [-14.033, 15.717], 1.123)
  door('it-supplies', 'it-cabinet', [-10.975, 16.239], 1.076)
  const z = [7.376, 10.823, 14.112, 17.58]
  for (const [i, [id, name]] of [
    ['ideas', 'IT office'],
    ['modeling', 'Technical workspace'],
    ['materials', 'Loan equipment'],
  ].entries()) {
    office(id, name, [-19.36, z[i], -15.91, z[i + 1]], 'team', half, { height: 3.117 })
    door('it', id, [-15.91, z[i] + 1.019], 1.081)
  }
}

function classes(f) {
  // The older room outlines say little about current subjects. In Fall
  // 2026, the flex rooms and one computer room also host humanities.
  const schedule = {
    'cic-flex': [
      '110',
      'english writing creative composition philosophy literature humanities american studies flex lab classroom',
    ],
    projects: [
      '111',
      'english creative writing ancient greek literature humanities composition flex lab classroom',
    ],
    computing: ['112', 'english sophomore humanities through the arts classroom computer science II 2'],
    coding: ['113', 'python programming computing computer science I 1 robotics robots game programming'],
    digital: ['132', 'graphic design digital photography digital arts film animation production'],
  }
  for (const r of f.rooms) {
    const row = schedule[r.id]
    if (!row) continue
    r.classCode = row[0]
    r.classSource = 'Fall 2026'
    r.keywords = 'room ' + row[0] + ' cic cic' + row[0] + ' ' + row[1]
  }
}

export function technology(glazing, serviceCore) {
  const f = level('technology', '1', 'Dan Fredinburg Technology Center', lowWalk, 3.178, {
    finish: porcelain,
    main: 'technology',
  })
  const { lobby } = serviceCore(f, false)
  exit(f, lobby, lobbyDoor, cicDoorLine, lobbyWidth, {
    id: 'plaza',
    clear: 2.218,
    transom: { columns: 4, rails: [], head: 2.829 },
  })
  const kit = use(f, glazing)
  north(kit)
  studios(kit)
  streetWing(kit)
  rearWing(kit)
  westWing(kit)
  exit(f, 'rear-door', rearDoor, rearFace, rearWidth, { id: 'rear', clear: 2.17 })
  classes(f)
  return f
}
