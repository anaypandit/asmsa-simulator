import { returnStair } from './stairs.js'
import { frame, half, sequence } from './model.js'
import {
  book,
  cabinet,
  chair,
  computer,
  elevator,
  lineLight,
  maple,
  planter,
  print,
  steel,
  table,
} from './furniture.js'
import {
  cicDoorLine,
  crossEnd,
  crossHeight,
  highApproach,
  highWalk,
  turnCenter,
  turnEdge,
  turnEntry,
  turnHeight,
} from '../cic-lobby.js'

// The stair core and gallery details use the axes of the building. This
// keeps portals and signs lined up across two independently built levels.
const world = (f) => frame(f.model, 0, 0, 0, 0, f.room)
const brass = 'metal #8f7851'
const dark = 'metal #47443c'
const wood = 'oak #b58254'
const sage = 'plaster #8d915c'
const wash = 'glow #fff3cf'
function spot(f, h, strength = 0.71) {
  f.cyl(0, h - 0.018, 0, 0.19, 0.036, steel)
  f.cyl(0, h - 0.041, 0, 0.145, 0.015, wash)
  f.light(0, h - 0.081, 0, 2.61, strength)
}
function diffuser(f, h) {
  f.box(0, h - 0.02, 0, 0.601, 0.039, 0.605, '#77756c')
  for (let i = 0; i < 6; i++) {
    const w = 0.575 - i * 0.094
    f.box(0, h - 0.037 - 0.01 * i, 0, w, 0.014, w, i % 2 ? '#aaa89c' : '#d5d2ca')
  }
}
function bench(f, w) {
  sequence(-0.205, 0.205, 6, (z) => f.box(0, 0.453, z, w, 0.064, 0.078, wood))
  for (const s of [-1, 1]) {
    const leg = f.at(s * (w / 2 - 0.153), 0)
    leg.box(0, 0.41, 0, 0.081, 0.05, 0.473, dark)
    for (const z of [-0.17, 0.17]) {
      leg.box(0, 0.214, z, 0.037, 0.42, 0.065, dark)
      leg.box(0, 0.019, z, 0.125, 0.038, 0.086, dark)
    }
  }
  f.block(0, 0, w, 0.483, 0.485)
}
function core(f, w, d, H) {
  const g = world(f)
  returnStair(g.at(-10.94, -6.695, half), {
    w: 3.722,
    travel: 3.659,
    land: 1.115,
    steps: 12,
    closed: true,
    wallRail: 0.26,
    metal: 'metal #938e7f',
    tread: 'stone #bbb4a7',
    panel: 'mesh #786948',
  })
  if (f.room.up) {
    for (const x of [-10.324, -8.374, -6.424]) lineLight(g.at(x, -6.34), 1.788, H, 0.114)
    const wall = g.at(-5.51, -7.719, -half)
    wall.label(0.547, 1.974, 0, 1.992, 0.258, 'DAN FREDINBURG', null, '#3c463c')
    wall.label(0.547, 1.743, 0, 1.839, 0.157, 'TECHNOLOGY CENTER', null, '#565348')
    bench(wall.at(0.54, 0.402), 1.939)
    planter(wall.at(-0.551, 0.482), 1.468)
    g.target(-7.975, -7.581, -1.032, 0.183)
  } else {
    // A round ochre ceiling feature and bronze perforated balustrade
    // are visible in ASMSA's photograph looking up the last flight.
    // The event hall name is also visible over a recessed entrance.
    const lintel = g.at(-5.35, -6.455, -half)
    const clear = 2.546
    lintel.box(0, (H + clear) / 2, 0, 3.621, H - clear, 0.146, 'plaster #e6decd')
    lintel.block(0, 0, 3.621, 0.146, H, 0, clear, 'wall')
    const fascia = g.at(-6.637, -4.657, Math.PI)
    fascia.box(0, 3.403, -0.021, 2.58, 1.214, 0.177, 'plaster #ead4b3')
    fascia.block(0, -0.021, 2.58, 0.177, H, 0, 2.796, 'wall')
    fascia.label(0.389, 3.127, 0.075, 1.776, 0.229, 'OAKLAWN FOUNDATION', null, '#4d4339')
    fascia.label(0.389, 2.952, 0.075, 1.661, 0.195, 'COMMUNITY CENTER', null, '#4d4339')
    spot(fascia.at(-0.607, 0.518), H, 0.859)
    const canopy = g.at(-7.891, -6.53)
    canopy.cyl(0, H - 0.188, 0, 3.465, 0.376, sage)
    canopy.cyl(0, H - 0.389, 0, 3.434, 0.036, 'plaster #888059')
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7
      spot(canopy.at(1.237 * Math.cos(a), 1.237 * Math.sin(a)), H - 0.402, 0.884)
    }
    for (const z of [-7.861, -5.297]) {
      for (const x of [-14.81, -12.28, -10.09, -7.723, -6.42]) {
        if (Math.hypot(x - canopy.x, z - canopy.z) > 2.08) spot(g.at(x, z), H)
      }
    }
    diffuser(g.at(-11.988, -7.104), H)
    const wall = g.at(-13.268, -4.621, Math.PI)
    print(wall.at(0.065, 0.015, 0, 1.893), 2.183, 1.094, 4)
    g.target(-6.224, -5.465, 4.282, 0.114)
  }
}

function porch(f, w, d, H) {
  const g = world(f)
  const deck = 'stone #d2c6b2',
    rails = 'metal #494643',
    view = 'view #fff'
  const pt = ([x, z, y]) => [x, y - highWalk, z]
  highApproach({
    slab(a, b, u, v, y) {
      g.box((a + b) / 2, y - highWalk - 0.094, (u + v) / 2, b - a, 0.188, v - u, deck)
      if (y > turnHeight && a < crossEnd)
        g.box(a + 0.023, y - highWalk - 0.01, (u + v) / 2, 0.048, 0.022, v - u, 'stone #e0d5bf')
    },
    rail(a, b, width) {
      if (width > 0.05) g.rod(pt(a), pt(b), width, rails)
      else g.beam(pt(a), pt(b), width, rails)
    },
  })
  const mid = (turnEntry + crossEnd) / 2
  const drop = highWalk - turnHeight
  f.model.rises.push({
    x: mid,
    z: turnCenter,
    w: crossEnd - turnEntry,
    d: cicDoorLine - turnEdge,
    a: 0,
    recess: true,
    sample: (x) => crossHeight(mid + x) - highWalk,
  })
  // The exterior pass supplies the view through the free edge of the
  // landing as well as the uncovered strip in the soffit overhead.
  g.box(turnEntry, H / 2 - drop, turnCenter, 0.012, H, cicDoorLine - turnEdge, view)
  g.box(f.x, H, f.z, f.room.w, 0.016, f.room.d, view)
  g.box(mid, -drop / 2, cicDoorLine, crossEnd - turnEntry, drop, 0.115, 'metal #75766f')
  for (const x of [-9.801, -7.056]) g.light(x, H - 0.351, -10.58, 2.713, 0.753)
  g.target(-6.264, -10.586, -1.492, 0.157)
}
function lift(f, w, d, H) {
  const g = world(f),
    x = -7.8,
    z = -3.195
  const wall = g.at(x - 0.035, z, -half)
  wall.box(0, H / 2, -1.241, d, H, 2.479, 'plaster #dfd6c5')
  wall.block(0, -1.231, d - 0.15, 2.289, H, 0, 0, 'wall')
  wall.box(0, 1.41, 0, 2.42, 2.812, 0.09, brass)
  elevator(wall.at(0, 0.041), 'Level', f.model.floor.label)
  wall.box(0, H - 0.149, 0.217, d, 0.291, 0.443, 'oak #af8a66')
  wall.box(0, H - 0.302, 0.315, 2.319, 0.019, 0.059, wash)
  for (const v of [-0.681, 0.681]) spot(wall.at(v, 1.251), H)
  wall.target(0.032, 1.946, Math.PI, 0.138)
}
function destination(g, w, H) {
  const n = Math.round(w / 0.081)
  g.box(0, H / 2, 0, w, H, 0.098, 'oak #62412a')
  sequence(-w / 2 + 0.045, w / 2 - 0.045, n, (x) => {
    g.box(x, H / 2, 0.056, 0.063, H, 0.055, wood)
  })
  g.box(0, 1.93, 0.099, w - 0.367, 1.054, 0.092, '#203c4a')
  g.box(0, 2.462, 0.115, w - 0.349, 0.024, 0.092, 'metal #c8a673')
  g.label(0, 2.069, 0.152, w - 0.523, 0.465, 'Dan Fredinburg', null, '#f8f7f0')
  g.label(0, 1.692, 0.152, w - 0.831, 0.216, 'T E C H N O L O G Y    C E N T E R', null, '#e2c796')
  g.block(0, 0.067, w, 0.131, H)
  g.light(0, 2.751, 0.527, 2.213, 0.689)
}
function arrival(f, w, d, H) {
  const g = world(f)
  const wall = g.at(14.936, -3.882, Math.PI)
  destination(wall, 4.034, H)
  bench(wall.at(0, 0.719), 2.636)
  planter(wall.at(-1.718, 0.676), 1.859)
  // The school photograph shows a desk below the corner windows
  // and warm wood storage behind it.
  const end = g.at(12.788, -7.375, half)
  cabinet(end, 2.204, 0.721, 0.878, maple)
  cabinet(end.at(0, -0.112, 0, 1.651), 2.204, 0.416, 0.734, maple)
  end.box(0, 1.633, -0.071, 2.223, 0.042, 0.458, wash)
  for (let i = 0; i < 3; i++) book(end.at(0.571, 0.104, i * 0.149, 0.883 + i * 0.031), 0.208)
  const desk = g.at(15.494, -8.187)
  table(desk, 2.69, 0.761, 0.741, maple)
  computer(desk.at(-0.052, -0.031, 0, 0.748), 'Technology', true)
  chair(desk.at(-0.05, 0.637, Math.PI - 0.12), '#454841', 'office')
  planter(desk.at(1.017, -0.067, 0, 0.744), 0.704)
  for (const x of [13.562, 15.844]) for (const z of [-8.112, -6.382, -4.655]) spot(g.at(x, z), H, 0.955)
  diffuser(g.at(14.623, -6.027), H)
  g.target(13.779, -7.13, 0.544, 0.131)
}
function passage(f, w, d) {
  const horizontal = w > d
  const g = f.at(0, 0, horizontal ? 0 : half)
  const l = Math.max(w, d)
  const end = Math.min(w, d) / 2 - 0.276
  for (const s of [-1, 1]) {
    g.box(0, 0.002, s * end, l, 0.004, 0.083, 'stone #887969')
    g.box(0, 0.003, s * (end - 0.097), l, 0.004, 0.013, brass)
  }
  for (const e of f.model.floor.parts) {
    if (e.room !== f.room && e.other !== f.room) continue
    if (!e.other || e.doors.some((d) => d.style === 'glass')) continue
    let start = 0
    for (const door of [...e.doors, { t: e.len, w: 0 }]) {
      const b = door.t - door.w * 0.5
      if (b - start > 2.106) {
        const [x, z] = e.point((start + b) * 0.5)
        const wall = world(f).at(x, z, e.a + (e.room === f.room ? 0 : Math.PI))
        const n = Math.max(1, Math.round((b - start) / 3.68))
        sequence(-0.5 * (1 - 1 / n) * (b - start), 0.5 * (1 - 1 / n) * (b - start), n, (u, i) => {
          print(wall.at(u, 0.117, 0, 1.636), 1.035, 0.758, i + Math.abs(Math.floor(x + z)))
          wall.box(u + 0.408, 1.143, 0.09, 0.213, 0.092, 0.02, dark)
        })
      }
      start = door.t + door.w * 0.5
    }
  }
  g.target(-l / 2 + 0.976, -0.091, half - 0.068, 0.105)
}
function letters(f) {
  f.label(0, 3.094, 0, 3.201, 0.299, 'OAKLAWN FOUNDATION', null, '#4d4339')
  f.label(0, 2.809, 0, 2.672, 0.244, 'COMMUNITY CENTER', null, '#4d4339')
}
function entry(f, w, d, H) {
  const g = world(f)
  g.label(-2.162, 2.502, -6.293, 1.127, 0.206, 'Oaklawn', '#233f50', '#fff5db', -half)
  bench(g.at(-3.731, -2.477, Math.PI), 2.018)
  print(g.at(-3.705, -2.04, Math.PI, 1.731), 1.838, 1.093, 6)
  for (const z of [-7.601, -5.471, -3.138]) {
    for (const x of [-4.536, -2.968]) spot(g.at(x, z), H)
  }
  g.target(-4.819, -7.716, 1.061, 0.064)
}
function music(f, w, d, H) {
  const g = world(f)
  letters(g.at(-2.164, 7.081, -half))
  const west = g.at(-6.534, 9.958, Math.PI)
  west.label(0, 2.843, 0, 2.153, 0.291, 'MORRIS STUDIO', null, '#444344')
  // The maple double doors face a clear expanse of plank flooring.
  const benchWall = g.at(-5.071, 3.966)
  bench(benchWall.at(-0.184, 0.502), 3.261)
  planter(benchWall.at(2.194, 0.561), 1.66)
  for (let i = 0; i < 3; i++) print(benchWall.at(1.348 * (i - 1), 0, 0, 1.728), 1.135, 1.249, 11 + i)
  for (const x of [-9.379, -7.506, -5.267, -3.183]) {
    for (const z of [4.757, 6.932, 9.074]) {
      if (z > 8.812 && x < -8) continue
      spot(g.at(x, z), H)
    }
  }
  diffuser(g.at(-5.234, 5.606), H)
  g.target(-9.017, 5.596, 0.797, 0.14)
}
function terrace(f, w, d, H) {
  const g = world(f)
  for (const window of f.model.windows) {
    if (window.room !== f.room.id) continue
    const q = g.at(20.237, window.z, -half)
    const rim = 'metal #41443c'
    const len = window.w
    q.box(0, 0.043, 0, len + 0.13, 0.087, 0.383, 'stone #ae8367')
    for (const y of [0.113, 1.026]) q.box(0, y, 0, len, 0.045, 0.079, rim)
    sequence(-len / 2 + 0.047, len / 2 - 0.047, Math.ceil(len / 0.133), (x) => {
      q.box(x, 0.57, 0, 0.022, 0.924, 0.029, rim)
    })
    q.box(0, H - 0.116, 0.913, len * 0.679, 0.088, 0.148, dark)
    q.box(0, H - 0.166, 0.913, len * 0.667, 0.019, 0.102, wash)
    q.light(0, H - 0.198, 0.913, 2.633, 0.788)
    q.block(0, 0, len, 0.386, 1.052, 0, 0, 'rail')
  }
  // Fixed fins at the side piers leave one continuous passage against
  // the event hall. The two gallery doors are clear of the platform.
  for (const z of [-7.497, -3.608, -1.21, 3.285, 3.888, 8.733, 10.705, 16.93, 17.474]) {
    const q = g.at(20.03, z, -half)
    q.box(0, H / 2, 0, 0.19, H, 0.779, 'metal #5e7969')
    q.block(0, 0, 0.194, 0.783, H, 0, 0, 'rail')
  }
  g.target(18.368, -6.763, 0.302, 0.121)
}
export const circulation = { stair: core, lift, arrival, passage, entry, music, terrace, porch }
