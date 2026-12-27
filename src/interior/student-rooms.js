import { lifeFixtures } from './student-life.js'
import { lowerFixtures } from './student-basement.js'
import { half } from './model.js'
import { bed, desk } from './suites.js'
import { shower, toilet, vanitySink } from './bath-fixtures.js'
import { rack } from './workshop-fixtures.js'
import { vending } from './vending.js'
import {
  book,
  cabinet,
  chair,
  cup,
  ink,
  maple,
  navy,
  paper,
  planter,
  print,
  screen,
  sofa,
  stacks,
  steel,
  table,
} from './furniture.js'
import { libraryOffice, libraryStorage } from './library-service.js'
import { washDay } from './student-laundry.js'

const oak = 'oak #ad7b4c',
  ash = 'oak #cfaa77',
  warm = 'fabric #b1a17f'
const sideOf = (f) => (Math.cos(f.a) > 0 ? 1 : -1)

function clothes(q, width, tone) {
  const halfSpan = width / 2
  q.box(0, 1.047, 0, width - 0.095, 2.094, 0.574, 'oak #795940')
  for (const s of [-1, 1]) q.box(s * (halfSpan - 0.026), 1.046, 0, 0.052, 2.092, 0.675, maple)
  for (const y of [0.119, 1.748, 2.086]) q.box(0, y, 0.271, width - 0.073, 0.052, 0.122, ash)
  for (let i = 0; i < 4; i++) {
    const x = width * ((i + 0.5) / 4 - 0.5)
    q.box(x, 1.057, 0.303, width / 4 - 0.019, 1.994, 0.044, i % 2 ? ash : maple)
    q.box(x, 1.057, 0.326, width / 4 - 0.095, 1.86, 0.011, i % 2 ? maple : ash)
    if (i === 0 || i === 3) continue
    const knob = Math.sign(x) * 0.071
    q.rod([knob, 0.986, 0.386], [knob, 1.162, 0.386], 0.019, steel)
    for (const h of [1.005, 1.143]) q.rod([knob, h, 0.319], [knob, h, 0.385], 0.014, steel)
  }
  q.box(0, 0.055, 0, width - 0.104, 0.11, 0.583, 'oak #795638')
  q.box(0, 2.128, 0, width, 0.069, 0.691, maple)
  q.soft(halfSpan - 0.402, 2.274, 0, 0.644, 0.236, 0.43, tone)
  q.box(halfSpan - 0.402, 2.375, 0, 0.666, 0.044, 0.445, 'fabric #869393')
  q.box(halfSpan - 0.402, 2.273, 0.222, 0.176, 0.051, 0.007, paper)
  q.block(0, 0, width, 0.694, 2.397)
}

function wide(f, w, d) {
  const s = sideOf(f),
    first = f.room.id.endsWith('-a')
  const x = w / 2,
    z = d / 2
  const k = (first ? 1 : 2) + Number(f.model.floor.label) + Number(s < 0) * 2
  // Opposite ends of one wall, with the drawer fronts facing the
  // shared space. Leave the walk from corridor to bath completely open.
  for (const t of [-1, 1]) {
    const color = ['#556f84', '#697961', '#a37265', '#416067'][(k + (t < 0 ? 1 : 0)) % 4]
    bed(f.at(t * (x - 1.337), -z + 0.69, -t * half), maple, -t, color, 0.653)
    print(f.at(t * (x - 1.287), -z + 0.091, 0, 1.736), 1.14, 0.786, k + t)
  }
  desk(f.at(-0.039, -z + 0.456), maple, k)
  desk(f.at(s * (x - 0.476), -z + 1.938, -s * half), maple, k + 2, true)
  const closetWidth = f.room.closetWidth
  const q = f.at(x - closetWidth / 2, z + f.room.closet - 0.452, Math.PI)
  clothes(q, closetWidth - 0.218, warm)
  // These wide recesses occur on opposite sides of the paired baths.
  const runner = f.at(-s * 0.18, z - 0.439)
  runner.box(0, 0.008, 0, 2.282, 0.016, 0.788, 'carpet #64625b')
  for (const n of [-1, 1]) runner.box(n * 1.011, 0.017, 0, 0.038, 0.002, 0.767, 'fabric #ada695')
  f.target(-s * (x - 0.603), z - 0.74, half * s + 0.28 * s, 0.18)
}

function wideBath(f, w, d) {
  const x = w / 2,
    z = d / 2,
    s = sideOf(f)
  const approach = f.room.reverse ? -s : s
  // Keep fittings on the solid walls. The translucent portion of
  // the window shares the exterior opening and admits light above it.
  const t = f.room.windows ? -s : s
  const q = f.at(t * (x - 0.729), -z + 0.676)
  shower(q, 1.179, -t)
  toilet(f.at(-t * (x - 0.596), -z + 0.477))
  const rail = f.at(-t * (x - 0.194), -z + 0.723)
  rail.rod([0, 0.813, -0.482], [0, 0.813, 0.488], 0.034, steel)
  for (const k of [-1, 1]) rail.rod([0, 0.813, 0.436 * k], [-t * 0.131, 0.813, 0.436 * k], 0.026, steel)
  const front = f.at(0, z - 0.376, Math.PI)
  vanitySink(front.at(-approach * (x - 0.766), 0))
  f.target(-approach * 0.496, z - 0.456, Math.PI - approach * 0.163, 0.206)
}

function studio(f, w, d) {
  const x = w / 2,
    z = d / 2,
    t = sideOf(f)
  const color = t === 1 ? '#567173' : '#344862'
  bed(f.at(-t * (x - 0.691), -z + 1.246), maple, -t, color, 0.755)
  desk(f.at(t * 0.691, -z + 0.512), maple, t === 1 ? 5 : 4, true)
  clothes(f.at(t * (x - 0.464), -0.785, -t * half), 1.911, 'fabric #737876')
  const seat = f.at(-t * (x - 0.633), z - 1.185, t * half)
  sofa(seat, 1.459, 'dots #77817f')
  const stand = f.at(0.033 * t, z - 0.553, Math.PI)
  cabinet(stand, 1.273, 0.502, 0.722, oak)
  stand.box(0, 1.375, -0.31, 0.431, 0.233, 0.357, ink)
  screen(stand.at(0, -0.167, 0, 1.373), 1.055, 'Campus', false)
  print(f.at(-t * (x - 0.091), -z + 1.358, t * half, 1.664), 1.099, 0.808, t + 2)
  f.target(t * 0.426, z - 1.221, Math.PI + t * 0.296, 0.174)
}
function sitting(f, w, d) {
  const s = sideOf(f)
  const q = f.at(s * (w / 2 - 0.565), 0.121, -s * half)
  sofa(q, 1.422, 'dots #496265')
  print(q.at(0, -0.475, 0, 1.526), 1.143, 0.733, 5)
  table(f.at(s * 0.731, -d / 2 + 0.367), 0.393, 0.394, 0.464, oak, true)
  book(f.at(s * 0.721, -d / 2 + 0.375, 0.127, 0.467), 0.148, '#ca8762')
  f.target(-s * 0.783, d / 2 - 0.442, Math.PI - s * 0.828, 0.224)
}

function linen(f, w, d) {
  const narrow = w < 2.6
  // A shallow shelf along the side opposite the door, and low carts.
  const q = narrow ? f.at(-sideOf(f) * (w / 2 - 0.429), 0, sideOf(f) * half) : f.at(0, 0)
  const width = narrow ? d - 0.487 : 1.737
  const station = narrow ? q : f.at(sideOf(f) * (w / 2 - 0.505), 0, -sideOf(f) * half)
  rack(station, width, 0.54, 'bins')
  f.target(
    narrow ? sideOf(f) * 0.52 : -0.681,
    d / 2 - 0.414,
    Math.PI - (narrow ? -sideOf(f) * 0.493 : 0.817),
    0.198,
  )
}

function utility(f, w, d, H) {
  const q = f.at(0, -d / 2 + 0.178)
  for (const s of [-1, 1]) {
    const r = q.at(s * w * 0.21, 0)
    r.box(0, 1.239, 0.039, 0.86, 1.746, 0.188, 'metal #888e8e')
    r.box(0, 1.237, 0.135, 0.821, 1.705, 0.045, 'metal #acb5b8')
    r.box(-0.292, 1.247, 0.168, 0.041, 0.116, 0.028, 'metal #394543')
    r.box(0.004, 1.664, 0.16, 0.182, 0.105, 0.012, '#eee6c4')
    for (let i = 0; i < 9; i++) r.box(0, 0.566 + i * 0.018, 0.163, 0.442, 0.008, 0.012, '#647071')
    for (let i = -2; i <= 2; i++) r.rod([i * 0.124, 2.056, 0.046], [i * 0.124, H, 0.046], 0.045, steel)
    r.block(0, 0.039, 0.86, 0.213, 2.183)
  }
  if (f.room.equipment) {
    const c = f.at(w / 2 - 0.529, -0.471, -half)
    c.box(0, 0.064, 0, 1.461, 0.128, 0.697, ink)
    for (const s of [-1, 1]) {
      const v = c.at(s * 0.365, 0)
      v.box(0, 1.067, 0, 0.721, 1.878, 0.794, 'metal #535858')
      v.box(0, 1.067, 0.398, 0.647, 1.816, 0.043, 'metal #323b3e')
      v.box(0.263, 1.071, 0.431, 0.036, 0.229, 0.031, steel)
      for (const y of [0.31, 1.604])
        for (let j = 0; j < 8; j++) v.box(0, y + j * 0.027, 0.421, 0.457, 0.012, 0.009, ink)
    }
    c.block(0, 0.018, 1.46, 0.845, 2.01)
  } else rack(f.at(sideOf(f) * (w / 2 - 0.517), 0.491, -sideOf(f) * half), 1.24, 0.641, 'bins', false)
  f.target(-0.36, d / 2 - 0.393, Math.PI - 0.304, 0.162)
}

export function studentRoom(f, w, d, H) {
  const draw = {
    ...lifeFixtures,
    ...lowerFixtures,
    libraryOffice,
    libraryStorage,
    wide,
    'wide-bath': wideBath,
    studio,
    sitting,
    linen,
    utility,
    laundry: washDay,
    study,
    commons,
  }
  draw[f.room.studentSpace](f, w, d, H)
}

function study(f, w, d) {
  const x = w / 2,
    z = d / 2
  const sign = sideOf(f)
  const deskWall = f.at(sign * (x - 0.467), -0.142, -sign * half)
  cabinet(deskWall, 3.32, 0.551, 0.929, oak)
  for (const y of [1.461, 1.882]) {
    deskWall.box(0, y, 0.038, 3.273, 0.046, 0.411, ash)
    for (const i of [-1, 0, 1]) {
      deskWall.box(i * 1.332, y - 0.035, -0.184, 0.049, 0.038, 0.449, steel)
      deskWall.box(i * 1.332, y - 0.107, -0.376, 0.052, 0.184, 0.048, steel)
    }
    for (const i of [-1, 0, 1]) {
      const shelf = deskWall.at(i * 0.992, 0.023, Math.PI * (i + 0.121), y + 0.024)
      book(shelf, 0.242, i === 0 ? '#8b614b' : navy)
      book(shelf.at(-0.028, 0.074, 0.25, 0.036), 0.186, '#526563')
    }
  }
  for (const i of [-1, 1]) {
    const g = f.at(-sign * 0.23, i * 1.147)
    table(g, 1.72, 0.86, 0.748, maple)
    for (const j of [-1, 1]) {
      chair(g.at(j * 0.409, 0.733, Math.PI), j < 0 ? '#475f66' : '#6c7364')
      chair(g.at(j * 0.409, -0.736), j > 0 ? '#475f66' : '#847a6c')
    }
    book(g.at(-0.171, 0.087, 0.184, 0.752), 0.25, i > 0 ? navy : '#916140')
    cup(g.at(0.539, 0.173, 0, 0.751), paper)
  }
  stacks(f.at(-sign * (x - 0.309), -0.108, sign * half), 3.01, 1.557, 5)
  print(f.at(-sign * (x - 0.091), 0, sign * half, 2.169), 1.222, 0.728, 0)
  f.target(sign * 1.016, z - 0.461, Math.PI + sign * 0.339, 0.235)
}
function cinema(g, w, H) {
  g.box(0, H / 2, 0, w - 0.21, H, 0.079, 'fabric #3d4242')
  const sheet = g.at(0, 0.082, 0, 1.731)
  sheet.box(0, 0, -0.044, 3.307, 1.944, 0.072, '#212429')
  screen(sheet, 3.152, 'ASMSA')
  for (const sign of [-1, 1]) {
    const speaker = g.at(sign * (w / 2 - 0.453), 0.125)
    speaker.box(0, 1.658, 0, 0.296, 0.635, 0.182, '#262729')
    for (const y of [1.483, 1.791]) {
      speaker.cylinder(0, y, 0.096, 0.234, 0.027, 0.234, 'metal #545356', 0, half)
      speaker.cylinder(0, y, 0.118, 0.198, 0.021, 0.198, '#181920', 0, half)
      speaker.ball(0, y, 0.132, 0.081, 0.082, 0.028, '#434342')
    }
  }
  cabinet(g.at(0, 0.396), 3.022, 0.587, 0.486, 'oak #794d39')
  g.soft(0, 0.53, 0.381, 0.536, 0.094, 0.358, '#30343b')
  g.box(0, 0.544, 0.564, 0.46, 0.016, 0.005, '#171821')
  g.light(0, 1.61, 0.32, 2.638, 0.644, '#bee7fb')
}
function commons(f, w, d, H) {
  const h = f.model.floor.label === '3'
  const cinemaRoom = f.room.id === 'n2hub'
  const x = w / 2,
    z = d / 2
  const wall = f.at(0, -z + 0.139)
  if (cinemaRoom) cinema(wall, w, H)
  else if (h) {
    vending(wall.at(-0.954, 0.55))
    const display = wall.at(1.034, 0.059)
    print(display.at(0, 0, 0, 1.617), 1.563, 0.876, sideOf(f) < 0 ? 3 : 1)
    cabinet(wall.at(0.937, 0.337), 1.144, 0.531, 0.752, oak)
    planter(wall.at(1.91, 0.424), 1.386, 2)
  } else {
    wall.box(0, 1.634, -0.006, 0.914, 0.478, 0.169, ink)
    screen(wall.at(0, 0.093, 0, 1.634), 2.216, 'Media room')
    cabinet(wall.at(0, 0.389), 2.814, 0.619, 0.498, oak)
    planter(wall.at(1.842, 0.559), 1.58, 31)
    planter(wall.at(-1.842, 0.559), 1.368, 17)
  }
  const couch = f.at(0.046, h ? -0.975 : -1.266, Math.PI)
  sofa(couch, 2.614, cinemaRoom ? 'fabric #394554' : 'dots #536b6c')
  table(couch.at(0, 1.043), 1.346, 0.542, 0.418, oak)
  book(couch.at(0.281, 1.115, 0.277, 0.42), 0.212, navy)
  book(couch.at(0.206, 1.107, 0.13, 0.45), 0.204, '#a2754b')
  f.box(0, 0.006, -1.401, 3.204, 0.011, 2.347, 'carpet #686c64')
  // Preserve a full-width aisle behind the table on the corridor side,
  // plus a clear passage past the sofa to the projecting glass bay.
  const t = f.at(0.017, 1.557)
  table(t, 2.289, 0.936, 0.751, ash)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      const seat = t.at(b * 0.568, a * 0.751, a > 0 ? Math.PI : 0)
      chair(seat, b === a ? '#3e6164' : '#566574')
    }
  book(t.at(0.053, -0.023, -0.236, 0.753), 0.215, '#a35842')
  cup(t.at(0.853, 0.217, 0, 0.754), '#a27959')
  print(f.at(-sideOf(f) * (x - 0.091), -1.034, sideOf(f) * half, 1.656), 1.064, 1.235, 3)
  f.target(-sideOf(f) * (x - 0.586), z - 0.65, Math.PI - sideOf(f) * 0.401, 0.186)
}
