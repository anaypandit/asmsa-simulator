import { mounted } from './mounts.js'
import { galleryFurniture } from '../gallery-seats.js'
import { galleryBays, galleryFace, galleryReturn } from '../cic-glazing.js'
import { returnStair } from './stairs.js'
import { frame, half, sequence } from './model.js'
import { book, cabinet, chair, computer, lineLight, maple, planter, print, table } from './furniture.js'
import {
  cicDoorLine,
  crossEnd,
  crossHeight,
  deckFront,
  hallEdge,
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
function spot(f, h, strength = 0.71, beam = false) {
  f.cyl(0, h - 0.003, 0, 0.203, 0.013, 'metal #dacdab')
  f.cyl(0, h - 0.011, 0, 0.175, 0.011, 'metal #71553e')
  f.cyl(0, h - 0.017, 0, 0.152, 0.007, wash)
  f.light(0, h - 0.044, 0, 2.61, strength, '#ffe6b5', beam ? 'wash' : true)
}
function diffuser(f, h, scale = 1) {
  f.box(0, h - 0.02, 0, 0.601 * scale, 0.039, 0.605 * scale, '#77756c')
  for (let i = 0; i < 6; i++) {
    const w = (0.575 - i * 0.094) * scale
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
  // The stair helper cuts an opening in a rectangular slab. Also cut
  // the corner occupied by the first restroom to keep its tile visible.
  // Fit the last four nosings, glazing and guard together in the school
  // photograph. The stair width is an estimate. Keep the turn and both
  // travel directions registered to the same slab opening.
  const center = -6.578
  const notch = [[center + 3.417, -5.1, center + 2.281, 0.965]]
  returnStair(g.at(-10.992, center, half), {
    w: 4.086,
    extraCeiling: notch,
    extraFloor: notch,
    travel: 3.659,
    land: 1.115,
    // The plan fixes the run. Estimate 26 risers for the 4.284 m climb.
    steps: 13,
    closed: true,
    wallRail: 0.209,
    metal: 'metal #745e48',
    tread: 'stoneCast #d4cdbb',
    panel: {
      infill: 'perforated #857160',
      cap: 'metal #7e6b56',
      grip: 'satin #9d9688',
      riser: 'stoneCast #ced0c3',
    },
  })
  if (f.room.up) {
    for (const x of [-10.324, -8.374, -6.424]) lineLight(g.at(x, -6.34), 1.788, H, 0.114)
    lineLight(g.at(-7.986, -3.429), 2.569, H, 0.109)
    const wall = mounted(g.at(hallEdge - 0.16, -7.669, -half), 0.003)
    wall.label(0.547, 1.974, 0, 1.992, 0.258, 'DAN FREDINBURG', null, '#3c463c')
    wall.label(0.547, 1.743, 0, 1.839, 0.157, 'TECHNOLOGY CENTER', null, '#565348')
    bench(wall.at(0.54, 0.402), 1.939)
    planter(wall.at(-0.746, 0.565), 1.468)
    g.target(-7.975, -7.581, -1.032, 0.183)
  } else {
    // The 2022 stair photograph shows a dropped grid ceiling, a
    // recessed opening under a double line of lettering and a shallow
    // circular cloud with a green reveal. The perimeter glazing keeps
    // the full exterior head height behind the edge of the ceiling.
    const drop = 3.348
    g.box(-10.265, (drop + H) / 2, -6.041, 11.253, H - drop, 5.267, 'tile #f5ebce')
    g.box(-7.298, (drop + H) / 2, -2.889, 5.343, H - drop, 1.102, 'tile #f5ebce')
    const lintel = g.at(hallEdge, -5.715, -half)
    const clear = 2.546
    lintel.box(0, (H + clear) / 2, 0, 4.823, H - clear, 0.146, 'plaster #e8ce9f')
    lintel.block(0, 0, 4.823, 0.146, H, 0, clear, 'wall')
    // Fit the opening and its sign on a single plane. Keep the axis
    // clear of the cab wall at x = -7.627 in the lobby behind it.
    const signX = -8.019
    const fascia = g.at(signX, -3.552, Math.PI)
    const throat = 2.094
    const face = 'plaster #eaca94'
    const depth = 1.266
    const lintelPart = (u, w, top, bottom) => {
      fascia.box(u, (top + bottom) / 2, -depth / 2, w, top - bottom, depth, face)
      fascia.block(u, -depth / 2, w, depth, top, 0, bottom, 'soffit')
    }
    const offset = signX + 7.3
    lintelPart(offset, 5.349, drop, throat)
    const halfOpening = 0.604
    const reveal = 2.076
    for (const sign of [-1, 1]) {
      const edge = 5.349 / 2 + sign * offset
      lintelPart((sign * (halfOpening + edge)) / 2, edge - halfOpening, throat, reveal)
    }
    fascia.box(0, throat - 0.003, -depth / 2, halfOpening * 2, 0.006, depth - 0.004, 'plaster #b58f65')
    fascia.box(0, (throat + reveal) * 0.5, -0.527, halfOpening * 2, throat - reveal, 0.059, 'metal #8c6842')
    fascia.block(0, -0.527, halfOpening * 2, 0.059, throat, 0, reveal, 'soffit')
    function mountedName(text, y, width) {
      fascia.label(0, y, 0.004, width, 0.084, text, null, '#442f1d')
      Object.assign(f.model.panels.at(-1), {
        key: text,
        surface: 'letters',
        finish: 'metal #503c27',
        d: 0.007,
      })
    }
    mountedName('OAKLAWN FOUNDATION', 2.328, 1.182)
    mountedName('COMMUNITY CENTER', 2.211, 1.047)
    const downlight = fascia.at(-0.194, 0.113)
    downlight.cyl(0, drop - 0.022, 0, 0.213, 0.044, 'metal #cfbf99')
    spot(downlight, drop - 0.043, 1.285, true)
    spot(fascia.at(-2.397, 0.223), drop, 1.244, true)
    const canopy = g.at(-6.638, -5.637)
    canopy.cyl(0, drop - 0.112, 0, 3.838, 0.224, sage)
    canopy.cyl(0, drop - 0.234, 0, 3.831, 0.02, 'plaster #85643d')
    // Three warm downlights are visible. Continue the spacing around
    // the far side of the disk, which is hidden in the photograph.
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6 + 0.08
      spot(canopy.at(1.364 * Math.cos(a), 1.364 * Math.sin(a)), drop - 0.244, 1.026)
    }
    for (const z of [-7.941, -4.012]) {
      for (const x of [-14.81, -12.28, -10.09, -8.301, -6.189]) {
        if (
          Math.hypot(x - canopy.x, z - canopy.z) > 2.103 &&
          Math.hypot(x - downlight.x, z - downlight.z) > 1.122
        )
          spot(g.at(x, z), drop)
      }
    }
    diffuser(g.at(-7.304, -7.913), drop, 0.88)
    diffuser(g.at(-11.988, -7.104), drop)
    const wall = g.at(-13.268, -3.547, Math.PI)
    print(wall.at(0.065, 0.015, 0, 1.893), 2.183, 1.094, 4)
    g.target(-6.224, -5.465, 4.282, 0.114)
  }
}

// The side of the projecting hall is visible across the upper walk.
// Use the folds of the Wave profile here, where the camera can stand
// right next to the wall. The outer hall uses a filtered material.
function terraceFlutes(g, H) {
  const inch = 0.0254
  const profile = [
    [0, 0],
    [1.625, 0],
    [2.5, 0.875],
    [3.625, 0.875],
    [4, 0],
  ]
  const at = (z, y, d) => [hallEdge - 0.079 - inch * d, y, z]
  for (let start = 0; start < H; start += 4 * inch) {
    for (let i = 1; i < profile.length; i++) {
      const [a, u] = profile[i - 1],
        [b, v] = profile[i]
      const low = start + a * inch
      if (low >= H) break
      const top = Math.min(H, start + b * inch)
      const end = u + ((v - u) * (top - low)) / ((b - a) * inch)
      g.poly(
        [
          at(deckFront, low, u),
          at(cicDoorLine, low, u),
          at(cicDoorLine, top, end),
          at(deckFront, top, end),
        ],
        'metal #b5b2aa',
      )
    }
  }
}
function porch(f, w, d, H) {
  const g = world(f)
  const deck = 'stone #d2c6b2',
    rails = 'metal #494643',
    view = 'view #fff'
  terraceFlutes(g, H)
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
  // The return catches light from the soffit strip at the corner.
  g.light(hallEdge - 0.452, H - 0.22, deckFront + 0.378, 2.94, 1.1, '#ffe6ba')
  for (const x of [-9.801, -7.056]) g.light(x, H - 0.351, -10.58, 2.713, 0.753)
  g.target(-6.264, -10.586, -1.492, 0.157)
}
function lift(f, w, d, H) {
  const g = world(f),
    x = f.room.x1 - 0.103,
    z = f.z
  const wall = g.at(x - 0.035, z, -half)
  wall.box(0, 2.531, 0, d - 0.072, 0.55, 0.063, brass)
  wall.box(0, H - 0.149, 0.217, d, 0.291, 0.443, 'oak #af8a66')
  wall.box(0, H - 0.302, 0.315, d - 0.235, 0.019, 0.059, wash)
  for (const v of [-0.681, 0.681]) spot(wall.at(v, 1.251), H)
  wall.target(-0.158, 1.964, Math.PI, 0.016)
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
  const wall = g.at(14.936, -2.412, Math.PI)
  destination(wall, 4.034, H)
  bench(wall.at(0, 0.719), 2.636)
  planter(wall.at(-1.718, 0.648), 1.647)
  // The school photograph shows a desk below the corner windows
  // and warm wood storage behind it.
  const end = g.at(13.302, -7.375, half)
  cabinet(end, 2.204, 0.721, 0.878, maple)
  const top = mounted(end.at(0, -0.112), 0.208)
  cabinet(top.at(0, 0, 0, 1.651), 2.204, 0.416, 0.734, maple)
  top.box(0, 1.633, 0.041, 2.223, 0.042, 0.458, wash)
  for (let i = 0; i < 3; i++) book(end.at(0.571, 0.104, i * 0.149, 0.883 + i * 0.031), 0.208)
  const desk = g.at(15.494, -8.187)
  table(desk, 2.69, 0.761, 0.741, maple)
  computer(desk.at(-0.052, -0.031, 0, 0.748), 'Technology', true)
  chair(desk.at(-0.05, 0.637, Math.PI - 0.12), '#454841', 'office')
  planter(desk.at(1.017, -0.067, 0, 0.744), 0.704)
  for (const x of [13.562, 15.844]) for (const z of [-7.957, -5.615, -3.289]) spot(g.at(x, z), H, 0.955)
  diffuser(g.at(14.623, -6.027), H)
  g.target(13.984, -6.414, 0.349, 0.117)
}
function passage(f, w, d) {
  const horizontal = w > d
  const g = f.at(0, 0, horizontal ? 0 : half)
  const l = Math.max(w, d)
  const end = Math.min(w, d) / 2 - 0.276
  const stripe = (axis, ext, s, offset) => {
    axis.box(0, 0.002, s * offset, ext, 0.004, 0.083, 'stone #887969')
    axis.box(0, 0.003, s * (offset - 0.097), ext, 0.004, 0.013, brass)
  }
  for (const s of [-1, 1]) {
    stripe(g, l, s, end)
    if (f.room.id === 'south') {
      // Past the side opening the corridor narrows on its way
      // to the rear door. Continue the inlay on that centerline.
      const z0 = f.room.fit[3],
        length = f.room.z1 - z0
      stripe(world(f).at(11.779, z0 + length / 2, half), length, s, 0.755)
    }
  }
  for (const e of f.model.floor.parts) {
    if (e.room !== f.room && e.other !== f.room) continue
    if (!e.other || e.doors.some((d) => d.style === 'glass')) continue
    let start = 0
    for (const door of [...e.doors, { t: e.len, w: 0 }]) {
      const b = door.t - door.w * 0.5
      if (b - start > (f.room.id === 'hall' ? 3.038 : 2.106)) {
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
  f = mounted(f, 0.003)
  f.label(0, 3.094, 0, 3.201, 0.299, 'OAKLAWN FOUNDATION', null, '#4d4339')
  f.label(0, 2.809, 0, 2.672, 0.244, 'COMMUNITY CENTER', null, '#4d4339')
}
function entry(f, w, d, H) {
  const g = world(f)
  // The main lettering is on the landing soffit above the approach.
  for (const z of [-7.493, -5.373, -3.157]) {
    for (const x of [-4.123, -3.058]) spot(g.at(x, z), H)
  }
  g.target(-4.148, -7.709, 1.017, 0.073)
}
function music(f, w, d, H) {
  const g = world(f)
  letters(g.at(-2.647, 7.021, -half))
  const west = g.at(-6.591, 10.114, Math.PI)
  west.label(0, 2.843, 0, 2.153, 0.291, 'MORRIS STUDIO', null, '#444344')
  const benchWall = g.at(-5.104, 4.078)
  bench(benchWall.at(-0.199, 0.502), 3.154)
  for (let i = 0; i < 3; i++) print(benchWall.at(1.217 * (i - 1), 0, 0, 1.731), 1.078, 1.218, 11 + i)
  for (const x of [-8.962, -7.182, -5.307, -3.382]) {
    for (const z of [4.996, 7.058, 9.137]) {
      if (z > 8.8 && x < -8) continue
      spot(g.at(x, z), H)
    }
  }
  diffuser(g.at(-5.234, 5.937), H)
  g.target(-8.827, 5.736, 0.786, 0.144)
}
function terrace(f, w, d, H) {
  const g = world(f)
  for (const window of f.model.windows) {
    if (window.room !== f.room.id) continue
    const end = Math.abs(window.z - galleryReturn.z) < 1e-5
    const q = end ? g.at(window.x, galleryReturn.z + 0.168) : g.at(galleryFace - 0.071, window.z, -half)
    const rim = 'metal #41443c'
    const len = window.w
    const curb = end ? 0.14 : 0.338
    q.box(0, 0.043, 0, len, 0.087, curb, 'stone #ae8367')
    for (const y of [0.113, 1.026]) q.box(0, y, 0, len, 0.045, 0.079, rim)
    const count = end
      ? galleryReturn.count
      : galleryBays.find(([a, b]) => window.z >= a && window.z <= b)[2]
    const pitch = len / count
    for (let i = 0; i <= count; i++) {
      const post = -len / 2 + i * pitch
      q.box(post, 0.565, 0, 0.055, 0.953, 0.056, rim)
      if (i === count) continue
      const x = post + pitch / 2
      q.box(x, 0.526, 0, pitch - 0.126, 0.711, 0.013, 'mesh #69676a')
      for (const y of [0.155, 0.894]) q.box(x, y, 0, pitch - 0.134, 0.031, 0.038, rim)
      for (const side of [-1, 1]) q.box(x + side * (pitch / 2 - 0.07), 0.526, 0, 0.031, 0.755, 0.038, rim)
    }
    for (const s of [-1, 1]) q.cyl(s * len * 0.272, H - 0.039, 0.913, 0.026, 0.081, dark)
    q.box(0, H - 0.116, 0.913, len * 0.679, 0.088, 0.148, dark)
    q.box(0, H - 0.166, 0.913, len * 0.667, 0.019, 0.102, wash)
    q.light(0, H - 0.198, 0.913, 2.633, 0.788)
    q.block(0, 0, len, curb + 0.003, 1.052, 0, 0, 'rail')
  }
  // Fixed fins at the side piers leave one continuous passage against
  // the event hall. The two gallery doors are clear of the platform.
  for (const z of galleryBays.flatMap(([a, b]) => [a - 0.106, b + 0.106])) {
    const q = g.at(19.917, z, -half)
    q.box(0, H / 2, 0, 0.19, H, 0.723, 'metal #5e7969')
    q.block(0, 0, 0.194, 0.727, H, 0, 0, 'rail')
  }
  galleryFurniture((x, y, z, w, h, d, color, a, cyl) => {
    const draw = cyl ? g.cylinder : g.box
    draw(x, y, z, w, h, d, 'metal ' + color, a)
  }, g.block)
  g.target(18.333, -6.339, 0.302, 0.121)
}
export const circulation = { stair: core, lift, arrival, passage, entry, music, terrace, porch }
