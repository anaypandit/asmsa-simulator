import { frame, half, seed, sequence } from './model.js'
import { entryFlight } from './flight.js'
import { vending } from './vending.js'
import {
  steel,
  navy,
  teal,
  paper,
  table,
  chair,
  sofa,
  cabinet,
  screen,
  print,
  planter,
  book,
  stacks,
} from './furniture.js'

const wood = 'oak #926648',
  dark = 'metal #343f46'
function bench(f, w, material = wood) {
  for (let i = 0; i < 6; i++) f.box(0, 0.447, (i - 2.5) * 0.081, w, 0.083, 0.076, material)
  for (const s of [-1, 1]) {
    const t = f.at(s * (w / 2 - 0.242), 0)
    for (const j of [-1, 1]) t.box(0, 0.211, 0.169 * j, 0.076, 0.412, 0.032, dark)
    t.box(0, 0.036, 0, 0.084, 0.046, 0.365, dark)
    t.box(0, 0.392, 0, 0.114, 0.045, 0.436, dark)
  }
  f.block(0, 0, w, 0.488, 0.491)
}
function hallSign(f, text) {
  const h = f.model.floor.height - 0.399
  const w = Math.max(1.28, Math.min(2.073, text.length * 0.076 + 0.232))
  f.box(0, h, 0, w, 0.306, 0.049, '#293b4a')
  for (const j of [-1, 1]) {
    f.cyl(j * w * 0.367, h + 0.264, 0, 0.014, 0.229, steel)
    f.label(0, h, 0.026 * j, w * 0.956, 0.289, text, null, paper, j === 1 ? 0 : Math.PI)
  }
}
function trim(f, w, d, deep) {
  const long = w > d
  const q = f.at(0, 0, long ? 0 : half)
  const len = long ? w : d,
    span = long ? d : w
  const rim = deep ? 'stone #626861' : 'stone #72675d'
  for (const s of [-1, 1]) {
    const z = s * (span / 2 - 0.261)
    q.box(0, 0.003, z, len, 0.005, deep ? 0.124 : 0.052, rim)
    q.box(0, 0.003, z - 0.091 * s, len, 0.005, 0.013, 'metal #bc9f64')
  }
}
function hallway(f, w, d, H) {
  const r = f.room
  const long = w > d
  const center = f.at(0, 0, long ? 0 : half)
  const len = long ? w : d,
    span = long ? d : w
  const rng = seed(r.id)
  if (!r.central) trim(f, w, d, r.selig)
  // Decorate only the solid area between openings. Each inward wall
  // normal also works on the staggered sides of the residential wings.
  for (const e of f.model.floor.parts) {
    if (e.room !== r && e.other !== r) continue
    const other = e.room !== r
    const neighbor = other ? e.room : e.other
    if (!neighbor || Math.abs(e.dx) < 0.7 === long) continue
    const q = frame(f.model, e.x, e.z, e.a, 0, r)
    let start = 0
    for (const door of [...e.doors, { t: e.len, w: 0 }]) {
      const end = door.t - door.w / 2,
        length = end - start
      if (length > 1.281 && !e.doors.some((d) => d.style === 'glass')) {
        const wall = q.at((end + start) / 2, 0, other ? Math.PI : 0)
        if (r.selig) {
          wall.box(0, H / 2, 0.115, 0.242, H, 0.154, 'plaster #eeeae3')
          wall.box(0, 0.062, 0.119, 0.261, 0.126, 0.169, '#73726b')
          wall.box(0, H - 0.133, 0.137, 0.384, 0.266, 0.185, 'plaster #e5e3db')
        } else if (r.wing) {
          const tone = r.id.startsWith('n') ? '#547f86' : '#7c8746'
          wall.box(0, H / 2, 0.078, 0.396, H, 0.024, 'plaster ' + tone)
          wall.box(0, 1.451, 0.111, 0.236, 0.411, 0.053, navy)
          wall.label(0, 1.45, 0.142, 0.206, 0.341, r.id[0].toUpperCase() + r.id[1], null, paper)
        } else if (length > 1.655) {
          const n = Math.max(1, Math.floor(length / 2.51))
          const at = (length - length / n) / 2
          sequence(-at, at, n, (x) => {
            const variation = Math.floor(rng() * 12)
            print(wall.at(x, 0.121, 0, 1.597), Math.min(length * 0.62, 1.215), 0.868, variation)
            wall.box(x + 0.271, 1.078, 0.114, 0.204, 0.097, 0.026, '#574b43')
          })
        }
      }
      start = door.t + door.w / 2
    }
  }
  if (r.central) {
    // Leave both diagonal lines of travel through the offset central
    // hall clear. A plinth divides the bench seats.
    const q = f.at(0.151, 0.426)
    q.box(0, 0.143, 0, 0.881, 0.286, 2.091, 'stone #80786e')
    q.box(0, 0.675, 0, 0.071, 1.311, 1.959, 'oak #b89163')
    q.block(0, 0, 0.889, 2.107, 1.36)
    for (const s of [-1, 1]) {
      const a = q.at(s * 0.31, 0, s * half)
      a.soft(0, 0.371, 0, 2.019, 0.187, 0.58, 'fabric #4d6766')
      a.soft(0, 0.641, -0.209, 1.968, 0.428, 0.114, 'fabric #5a7472')
      a.block(0, 0, 2.059, 0.596, 0.897)
    }
    for (const s of [-1, 1]) {
      const point = f.at(6.716 * s, -s * 2.224, half)
      hallSign(
        point,
        s < 0 ? 'West hall   ·   ' + f.model.floor.label : 'East hall   ·   ' + f.model.floor.label,
      )
    }
    f.target(-5.85, 1.791, half + 0.165, 0.123)
    return
  }
  if (r.wing && r.id.endsWith('walk')) hallSign(center.at(len / 2 - 2.367, 0, half), r.name)
  if (r.selig) hallSign(center.at(0, 0, half), 'Selig Hall    ·    ' + f.model.floor.label)
  if (span >= 4.6 && r.id !== 'common-hall') {
    for (const s of [-1, 1]) {
      const q = center.at(s * (len / 2 - 5), 0)
      bench(q, 2.86)
      planter(q.at(-s * 2.033, 0), 1.55)
    }
  }
  // Short perpendicular passages open on their long sides. Face the
  // connected hall instead of pointing at the solid end wall.
  if (r.id === 'ag-west-foyer') f.target(0.312, 0.214, -2.672, 0.123)
  else if (r.id === 'ag-west-turn' || r.id.startsWith('studio-turn'))
    f.target(r.id === 'ag-west-turn' ? -0.651 : -0.128, 0.779, 1.023, 0.131)
  else if (r.id === 'service-hall') f.target(-0.754, 6.475, Math.PI - 0.053, 0.124)
  else center.target(-len / 2 + 1.705, 0, half, 0.113)
}
function commons(f, w, d, H) {
  const s = f.room.id.startsWith('n') ? -1 : 1
  const high = f.model.floor.label
  // Open space between the central passage and the wing.
  const q = f.at(2.677, 0)
  q.box(0, 0.004, 0, 5.989, 0.008, 6.299, 'carpet #79776a')
  for (const t of [-1, 1]) {
    const x = q.at(0, t * 2.042, t === 1 ? Math.PI : 0)
    sofa(x, 2.873, 'dots #526c77')
    table(x.at(0, 1.051), 1.344, 0.628, 0.41, wood)
    book(x.at(0.225, 1.053, -0.266, 0.416), 0.216, teal)
    sofa(x.at(2.444, 1.084, -half), 1.334, 'fabric #456064')
    sofa(x.at(-2.26, 1.005, half), 1.336, 'fabric #506365')
  }
  const pier = f.at(w / 2 - 0.178, -s * Math.min(2.989, d / 2 - 1.27), -half)
  pier.box(0, H / 2, 0, 2.362, H, 0.144, 'plaster #454e52')
  screen(pier.at(0, 0.146, 0, 1.661), 1.752, 'Student Center')
  cabinet(pier.at(0, 0.391), 2.311, 0.578, 0.531, 'oak #81583d')
  planter(f.at(w / 2 - 0.687, s * Math.min(3.731, d / 2 - 0.584)), 1.627, 5 + s)
  const work = f.at(-3.697, s * Math.min(2.971, d / 2 - 1.241))
  table(work, 4.117, 0.959, 0.747, paper)
  for (const side of [-1, 1])
    for (const x of [-1.537, -0.519, 0.519, 1.537]) {
      chair(work.at(x, side * 0.806, side > 0 ? Math.PI : 0), x > 0 ? '#526666' : '#638f92')
    }
  const back = f.at(-4.781, -s * (d / 2 - 0.449), s === 1 ? 0 : Math.PI)
  if (high === '3') {
    vending(back.at(0, 0.162))
  } else {
    stacks(back, 3.118, 1.413, 4)
    print(back.at(0, -0.338, 0, 2.014), 2.138, 0.741, s + 8)
  }
  f.target(-5.779, 0.008, half - 0.045, 0.117)
}
function rearEntry(f, w) {
  const door = f.model.openings.find((d) => d.external && d.from === f.room.id)
  const q = frame(f.model, door.x, door.z, door.a, 0, f.room)
  entryFlight(q, { w: door.w + 0.404, height: door.threshold, land: 0.818, travel: 0.318, count: 1 })
  const side = f.at(w / 2 - 0.294, 0, -half)
  print(side.at(0, 0, 0, 1.6), 1.376, 0.863, 9)
  bench(f.at(w / 2 - 1.493, -0.66), 2.142)
  f.target(-1.193, -0.731, 0, 0.217)
}
export function circulation(f, w, d, H) {
  switch (f.room.kind) {
    case 'hub':
      commons(f, w, d, H)
      break
    case 'corridor':
      hallway(f, w, d, H)
      break
    case 'cicEntry':
      rearEntry(f, w, d)
      break
    default:
      return false
  }
  return true
}
