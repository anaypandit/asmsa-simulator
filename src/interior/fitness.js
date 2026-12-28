import { mounted } from './mounts.js'
import { machines } from './wellness-equipment.js'
import { fieldTerrace, studioTrim } from './wellness-studios.js'
import { lobby } from './wellness-lobby.js'
import { hockey, foosball } from './game-tables.js'
import { esports, stream } from './wellness-media.js'
import { uprightLetters, notices } from './wellness-signs.js'
import { wash, showerSuite } from './wellness-wash.js'
import { frame, half, sequence } from './model.js'
import { angle, diag, ft } from './wellness.js'
import { cabinet, paper, steel, navy, lineLight } from './furniture.js'

const warm = 'oak #654a3a'
const honey = '#e7b341',
  graphite = '#353638'
function at(f, x, z, a = 0) {
  return frame(f.model, x * ft, z * ft, a, 0, f.room)
}
function diagonal(f, u, v, yaw = 0) {
  return at(f, ...diag(u, v), angle + yaw)
}
function truss(f, width, top) {
  const count = Math.max(4, Math.round(width / 0.647))
  const steel = 'metal #e1e1dc'
  const depth = 0.405
  f.box(0, top - 0.038, 0, width, 0.076, 0.094, steel)
  f.box(0, top - depth, 0, width, 0.053, 0.084, steel)
  for (let i = 0; i < count; i++) {
    const u = (i / count - 0.5) * width
    const v = u + (0.5 * width) / count
    const w = u + width / count
    f.beam([u, top - 0.038, 0], [v, top - depth, 0], 0.033, steel)
    f.beam([v, top - depth, 0], [w, top - 0.038, 0], 0.033, steel)
  }
}
// Reflected ceiling A5.01. AP-1 runs across the cardio area. AP-2
// and the joists turn through 90 degrees above the two exercise bays.
const enamel = 'metal #e3e2de'
function acoustic(f, H) {
  f.box(0, H - 0.052, 0, 8 * ft, 0.046, 4 * ft - 0.026, 'fabric #dddcd6')
  f.box(0, H - 0.021, 0, 8 * ft - 0.03, 0.042, 4 * ft - 0.052, '#c1bfb9')
}
function gymCeiling(f, H) {
  const axis = at(f, 113.73, 28.64)
  axis.box(0, H - 0.171, 0, 0.16, 0.342, 56.74 * ft, enamel)
  // Separate extensions over the mirror and the drinking fountains.
  for (const z of [5.75, 10.75, 15.75, 20.74, 25.74, 30.73, 35.73, 40.72, 45.84, 51.45, 57]) {
    const start = z < 40.8 ? 82.79 : 78.51 + (z - 43) * 0.466
    const end = z < 20.74 ? 123.64 : z > 49.29 ? 111.8 : 113.91
    truss(at(f, (start + end) * 0.5, z), (end - start) * ft, H)
  }
  for (const z of [3.36, 13.27, 23.24, 33.24, 43.52, 54.75]) {
    for (const x of z > 50 ? [95.55, 105.87] : [90.31, 99.55, 108.79]) acoustic(at(f, x, z), H)
  }
  for (const x of [92.08, 105.08])
    for (const z of [8.23, 18.23, 28.22, 38.22, 49.13]) lineLight(at(f, x, z), 8 * ft, H, H - 13 * ft)
}
function studioCeiling(f, H, west) {
  const a = west ? 0 : 31.96
  for (const i of [5.64, 10.97, 16.29, 21.63, 26.96]) {
    const x = i + a,
      start = 49.56,
      end = west ? 89.75 : x < 39.33 || x > 55.14 ? 83.63 : 80.88
    truss(at(f, x, (start + end) / 2, half), (end - start) * ft, H)
  }
  for (const x of west ? [8.31, 18.96] : [45.61, 56.24]) {
    for (const z of [56.2, 65.56, 74.93]) acoustic(at(f, x, z, half), H)
  }
  for (const x of west ? [3.06, 13.63, 24.23] : [40.35, 50.94, 61.51]) {
    for (const [z, l] of [
      [56.23, 6],
      [65.54, 8],
      [74.86, 6],
    ])
      lineLight(at(f, x, z, half), l * ft, H, H - 13 * ft)
  }
}

// A10.01 view 6. The cabinets are recessed in the wall opposite the
// equipment rows. Edge banding and joint positions are illustrative.
function gymCabinet(back) {
  const dark = 'oak #483528',
    face = 'oak #705342'
  const q = back.at(-0.426, 0.074)
  q.box(0, 1.201, 0.001, 5.39, 2.405, 0.068, dark)
  q.box(-0.642, 1.681, 0.044, 2.319, 1.468, 0.034, 'plaster #73865c')
  for (const side of [-1, 1]) {
    const j = q.at(-2.252 + side * 0.412, 0)
    j.box(0, 1.205, 0.05, 0.745, 2.395, 0.086, dark)
    for (let i = 0; i <= 6; i++) j.box(0, 0.073 + i * 0.384, 0.138, 0.755, 0.035, 0.203, face)
    j.box(-0.368, 1.2, 0.136, 0.031, 2.39, 0.202, face)
    const leaf = q.at(1.518 + side * 0.461, 0.096)
    leaf.box(0, 1.212, 0, 0.91, 2.39, 0.058, face)
    leaf.box(-side * 0.357, 1.049, 0.034, 0.058, 0.276, 0.066, 'metal #2b2924')
  }
  const counter = q.at(-0.643, 0.118)
  counter.box(0, 0.491, 0, 2.282, 0.861, 0.176, dark)
  counter.box(0, 0.94, 0.035, 2.318, 0.05, 0.238, 'stone #d0beae')
  for (let j = -1; j <= 1; j++)
    for (const [y, h] of [
      [0.331, 0.489],
      [0.752, 0.281],
    ]) {
      const drawer = counter.at(j * 0.758, 0.091)
      drawer.box(0, y, 0, 0.739, h, 0.035, face)
      drawer.box(0, y + h * 0.269, 0.036, 0.209, 0.023, 0.048, graphite)
    }
  q.box(0, 2.412, 0.19, 5.42, 0.035, 0.056, 'glow #f8e8cd')
  q.light(-0.571, 2.3, 0.399, 2.62, 0.388, '#ffdc9e')
  q.block(-0.927, 0.105, 3.78, 0.291, 2.416)
}
function gym(f, H) {
  const area = at(f, 97.711, 23.937)
  // Addendum 2 identifies W9 here. The A10.01 east wall elevation
  // places four 4 ft mirror panels below the two-foot transom.
  const glass = at(f, 123.43, 11.125, -half)
  const y = (4 + 2 / 12) * ft
  glass.box(0, y, 0, 16 * ft + 0.006, (7 + 8 / 12) * ft, 0.037, steel)
  glass.mirror(0, y, 0.023, 16 * ft, (7 + 8 / 12) * ft, 4)
  const wash = at(f, 113.73, 35.06, -half)
  uprightLetters(mounted(wash.at(-2.325, 0.01, 0, 2.401), 0.002), 'GYM', 0.613, 1.874)
  wash.box(0, 3.163, 0, 4.012, 0.269, 0.201, 'oak #70563e')
  for (const s of [-1, 1]) wash.box(1.865 * s, 1.519, 0, 0.287, 3.038, 0.197, 'oak #69503b')
  wash.box(0, (H + 3.048) / 2, -0.494, 3.448, H - 3.048, 0.94, 'plaster #c2bdb9')
  gymCeiling(f, H)
  machines(f)
  const back = diagonal(f, 31.846, 28.198, Math.PI)
  for (let j = -4; j <= 4; j++) {
    const q = back.at(j * 0.807, 0)
    q.box(0, 2.385, 0, 0.802, 4.766, 0.084, warm)
    q.box(0, 2.492, 0.042, 0.807, 0.016, 0.012, '#382d21')
  }
  gymCabinet(back)
  hockey(diagonal(f, 26.82, 14.29))
  foosball(diagonal(f, 27.01, 21.3))
  const wall = diagonal(f, 22.562, 28.158, Math.PI)
  wall.box(0, 1.462, 0, 1.279, 2.924, 0.078, '#456544')
  for (const s of [-1, 1]) {
    const tap = wall.at(s * 0.294, 0.046)
    const top = s > 0 ? 0.881 : 1.017
    tap.box(0, top - 0.207, 0.12, 0.502, 0.414, 0.24, 'metal #aaaead')
    tap.soft(0, top - 0.066, 0.234, 0.498, 0.143, 0.466, 'metal #c7c5bc')
    tap.soft(0, top + 0.011, 0.224, 0.408, 0.012, 0.339, 'metal #91978e')
    tap.cyl(0.164, top + 0.067, 0.154, 0.036, 0.139, steel)
    tap.rod([0.165, top + 0.133, 0.156], [0.098, top + 0.12, 0.209], 0.026, steel)
    tap.soft(0, top - 0.063, 0.47, 0.165, 0.052, 0.017, graphite)
    tap.block(0, 0.224, 0.491, 0.471, top + 0.088)
  }
  area.target(2.459, 7.492, Math.PI + 0.117, 0.125)
}

function exercise(f, w, d, H) {
  const a = f.room.id === 'studio-2'
  studioTrim(f, H, a)
  studioCeiling(f, H, a)
  // A movable acoustic divider is folded against the common wall.
  if (a) {
    for (const z of [-d / 2 + 1.248, 3.619]) {
      const b = f.at(w / 2 - 0.245, z, -half)
      for (let i = 0; i < 6; i++)
        b.box(i * 0.076 - 0.196, 1.451, 0.302, 0.062, 2.902, 0.752, '#d5c5a1', -0.051 * (i % 2))
      b.block(0, 0.274, 0.461, 0.843, 2.907)
    }
    // A10.03. Six mirror sections on the south wall below W6.
    const mirror = at(f, 16.08, 89.746, Math.PI)
    mirror.box(0, 1.27, 0, 7.743, 2.392, 0.042, steel)
    mirror.mirror(0, 1.27, 0.027, 25.25 * ft, (7 + 8 / 12) * ft, 6)
    f.target(-2.518, d * 0.316, Math.PI - 0.607, 0.1)
  } else {
    machines(f)
    for (const [x, y] of [
      [35.92, 2.478],
      [59.96, 2.978],
    ]) {
      const a = at(f, x, 83.48, Math.PI)
      a.box(0, H / 2, 0, y - 0.446, H, 0.051, 'plaster #d7ac60')
    }
    const mirror = at(f, 64.438, 67.185, -half)
    mirror.box(0, 1.58, 0, 4.767, 3.16, 0.051, 'plaster #d2a44c')
    mirror.box(0, 1.309, 0.034, 3.705, 2.458, 0.031, steel)
    mirror.mirror(0, 1.309, 0.054, 12 * ft, 8 * ft, 3)
    f.target(3.429, 2.818, Math.PI + 0.89, 0.103)
  }
}
function service(f, w, d, H) {
  const kind = f.room.kind
  if (kind === 'wc-washHall') {
    const a = f.at(w / 2 - 0.117, 0, -half)
    a.box(0, H / 2, 0, 0.557, H, 0.065, 'plaster #d7aa53')
    a.label(0, 1.602, 0.041, 0.412, 0.087, 'WASHROOMS', null, '#3d3835')
    f.target(0.011, -0.124, -half + 0.185, 0.133)
  } else if (kind === 'wc-hall') {
    f.target(-w / 2 + 0.661, 0.034, half, 0.113)
    // The supply door occupies the centre of the hall. Keep the
    // illustrative corkboard within the 3.676 m solid span beside it.
    const q = mounted(f.at(2.237, d / 2 - 0.152, Math.PI), 0.034)
    notices(q)
  } else if (kind === 'wc-shower') {
    showerSuite(f, H)
  } else if (kind === 'wc-stream') {
    stream(f)
  } else {
    storage(f, w, d)
  }
}
// A10.03, views 9 and 10, put shallow shelves along the east and
// south walls of 114. Contents and the other service rooms are illustrative.
function wallShelves(f, w, n, balls = false) {
  f = mounted(f, 0)
  const count = Math.max(2, Math.floor(w / 0.394))
  for (let j = 0; j < n; j++) {
    const y = (2 + (j * 4) / 3) * ft
    f.box(0, y, 0.203, w, 0.035, 0.401, 'oak #ccad80')
    for (const t of [-1, 0, 1]) {
      const x = t * (w / 2 - 0.29)
      f.box(x, y - 0.155, 0.025, 0.037, 0.307, 0.05, steel)
      f.rod([x, y - 0.279, 0.046], [x, y - 0.016, 0.345], 0.025, steel)
    }
    sequence(-w / 2 + 0.228, w / 2 - 0.228, count, (x, i) => {
      if ((i + j * 3) % 7 === 3) return
      const q = f.at(x, 0.194, 0, y + 0.022)
      if (balls && (j === 1 || i === 0 || i === count - 1)) {
        const c = [honey, navy, paper][(j + i) % 3]
        q.ball(0, 0.164, 0, 0.325, 0.331, 0.329, 'rubber ' + c)
        q.cyl(0, 0.165, 0, 0.328, 0.014, 'rubber #626665')
      } else if ((i + 2 * j) % 5 === 2) {
        for (let k = -1; k <= 1; k++) {
          q.cylinder(k * 0.107, 0.049, 0, 0.107, 0.322, 0.107, 'fabric #b8bdb8', 0, half)
          q.cylinder(k * 0.107, 0.061, 0.161, 0.048, 0.004, 0.048, 'fabric #808b88', 0, half)
        }
      } else {
        const h = (j + i) % 3 === 1 ? 0.19 : 0.267
        q.box(0, h / 2, 0, 0.339, h, 0.336, i % 2 ? '#b7aa95' : '#b0aaa0')
        q.box(0, h - 0.008, 0, 0.352, 0.052, 0.352, '#cfc6b3')
        q.box(0, h * 0.47, 0.171, 0.125, 0.051, 0.006, paper)
        q.box(0, h * 0.48, 0.176, 0.074, 0.01, 0.009, graphite)
      }
    })
  }
  f.block(0, 0.194, w, 0.397, (2 + ((n - 1) * 4) / 3) * ft + 0.36)
}
function storage(f, w, d) {
  const kind = f.room.kind
  if (kind === 'wc-equipment') {
    wallShelves(f.at(w / 2 - 0.108, -d / 2 + 1.533, -half), 2.37, 3, true)
    wallShelves(f.at(0, d / 2 - 0.123, Math.PI), w - 0.301, 4, true)
    f.target(-0.282, -d / 2 + 0.619, 0.131, 0.171)
  } else if (kind === 'wc-support') {
    const q = mounted(f.at(w / 2 - 0.14, 0, -half), 0.009)
    cabinet(q.at(0, 0.176), d - 0.556, 0.37, 0.946, graphite)
    for (const y of [1.474, 1.863, 2.246]) {
      for (const s of [-1, 1]) {
        const x = s * (d / 2 - 0.42)
        q.box(x, y - 0.111, 0.006, 0.028, 0.217, 0.039, steel)
        q.rod([x, y - 0.201, 0.011], [x, y - 0.011, 0.286], 0.021, steel)
      }
      q.box(0, y, 0.158, d - 0.541, 0.033, 0.321, 'oak #ae9474')
      for (let k = -2; k <= 2; k++) {
        if ((k + Math.round(y * 2)) % 6 === 0) continue
        const x = k * 0.324
        const bin = q.at(x, 0.15, 0, y + 0.018)
        bin.soft(0, 0.104, 0, 0.298, 0.21, 0.273, k % 2 ? 'rubber #676e70' : 'rubber #989d9b')
        bin.box(0, 0.151, 0.14, 0.091, 0.018, 0.023, '#44494a')
      }
    }
    f.target(-0.389, 0.613, 2.212, 0.321)
  } else if (kind === 'wc-storage') {
    wallShelves(f.at(w / 2 - 0.183, 0, -half), d - 0.372, 4)
    wallShelves(f.at(0.248, -d / 2 + 0.127), 1.641, 4, true)
    f.target(-0.619, 0.484, 2.27, 0.232)
  } else {
    const q = f.at(-0.847, d / 2 - 0.403, Math.PI)
    cabinet(q, 2.829, 0.461, 0.896, warm)
    for (let i = 0; i < 5; i++) {
      const p = mounted(q.at(-0.941 + i * 0.467, 0), 0.2415)
      p.box(0, 1.83, -0.073, 0.452, 1.02, 0.337, 'oak #aa8661')
      p.box(0.123, 1.515, 0.113, 0.021, 0.162, 0.023, steel)
    }
    // Janitorial tub, bib tap and hanging tools.
    const tap = f.at(1.923, d / 2 - 0.179, Math.PI)
    tap.box(0, 0.127, 0.349, 0.805, 0.251, 0.703, 'stone #9e9b8e')
    for (const s of [-1, 1]) tap.box(s * 0.379, 0.281, 0.349, 0.057, 0.163, 0.701, paper)
    tap.box(0, 0.282, 0.669, 0.709, 0.156, 0.06, paper)
    tap.box(0, 0.282, 0.048, 0.709, 0.156, 0.06, paper)
    tap.cyl(0, 0.256, 0.364, 0.111, 0.022, steel)
    tap.cylinder(0, 1.029, -0.039, 0.087, 0.178, 0.087, steel, 0, half)
    tap.rod([0, 1.029, 0.048], [0, 1.035, 0.323], 0.035, steel)
    tap.rod([0, 1.051, 0.32], [0, 0.961, 0.321], 0.035, steel)
    tap.block(0, 0.341, 0.814, 0.719, 0.38)
    for (let i = 0; i < 3; i++) {
      const p = f.at(w / 2 - 0.139, i * 0.427, -half)
      p.rod([0.043, 0.113, 0.142], [0, 1.669, 0.078], 0.028, i === 1 ? steel : navy)
      p.box(0.044, 0.069, 0.14, 0.331, 0.123, 0.155, i ? graphite : honey)
      p.block(0, 0.103, 0.348, 0.21, 1.71)
    }
    f.target(-1.492, -d / 2 + 0.698, 0.51, 0.259)
  }
}

export function fitness(f, w, d, H) {
  switch (f.room.kind) {
    case 'wc-apron':
      fieldTerrace(f)
      break
    case 'wc-gym':
      gym(f, H)
      break
    case 'wc-lobby':
      lobby(f)
      break
    case 'wc-exercise':
      exercise(f, w, d, H)
      break
    case 'wc-esports':
      esports(f, H)
      break
    case 'wc-bath':
      wash(f, H)
      break
    default:
      service(f, w, d, H)
  }
}
