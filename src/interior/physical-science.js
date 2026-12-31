import { half, contains } from './model.js'
import { cabinetBank } from './teach-art-fixtures.js'
import { terminal } from './dynamics.js'
import { mounted } from './mounts.js'
import { board, notes, pencils, pinboard } from './teach-details.js'
import { labTiles } from './teach-lab-casework.js'
import { ballMotion } from './ball-motion.js'

const work = 0.755
const apron = 'oak #deb16f',
  edge = 'metal #464548',
  dark = 'rubber #222425'
const slate = 'resin #282830'

function lights(f) {
  const {
    height: H,
    ceilingOrigin: [ox, oz],
  } = f.room
  const cell = 0.6095
  for (const ix of [-11, -7, -3, 1])
    for (const iz of [0, 4, 8, 11]) {
      const x = ox + ix * cell,
        z = oz + (iz + 0.5) * cell
      if (
        ![-0.681, 0.681].every((dx) =>
          [-0.356, 0.356].every((dz) => contains(f.room.points, x + dx, z + dz)),
        )
      )
        continue
      f.box(x, H - 0.013, z, 1.219, 0.024, 0.609, 'metal #dddcd9')
      f.box(x, H - 0.028, z, 1.155, 0.01, 0.558, 'glow #fffced')
      f.light(x, H - 0.039, z, 3.25, 1.24, '#fff8ed', iz === 4)
    }
  for (const i of [-8.5, -3.5, 0.77]) {
    const x = ox + i * cell
    f.cyl(x, H - 0.009, oz + 0.416 * cell, 0.222, 0.017, 'metal #aca59b')
    f.cyl(x, H - 0.019, oz + 0.416 * cell, 0.195, 0.008, '#3d3c3b')
    f.cyl(x, H - 0.025, oz + 0.416 * cell, 0.139, 0.006, '#242626')
  }
  for (const w of f.model.windows) {
    if (w.room !== f.room.id) continue
    const pane = f.at(w.x, w.z, w.a)
    const blades = w.a !== 0 ? 67 : w.x > 21 ? 34 : 31
    w.blindEnd = 2.96 - 0.0246 * blades
    pane.box(0, w.base - 0.019, 0.101, w.w + 0.128, 0.037, 0.132, 'metal #34363b')
    pane.box(0, w.head - 0.045, 0.099, w.w + 0.09, 0.083, 0.092, edge)
    for (const side of [-1, 1]) {
      pane.box(
        side * (w.w / 2 + 0.025),
        (w.base + w.head) / 2,
        0.103,
        0.068,
        w.head - w.base,
        0.031,
        'plaster #d2cbbd',
      )
      pane.cyl(0.188 * side, 2.951 - blades * 0.0123, 0.145, 0.0022, blades * 0.0246, '#f5f0e1')
    }
    for (let i = 0; i < blades; i++)
      pane.box(0, 2.96 - 0.0246 * i, 0.126, w.w + 0.016, 0.002, 0.031, 'metal #bac5da', 0, -0.507)
    pane.box(0, w.blindEnd, 0.134, w.w + 0.03, 0.025, 0.046, 'metal #68767e')
  }
}

// Consistent width and end grain even when the benches turn a corner.
// Tall oak aprons meet the square legs inside the footprint of the top.
function table(f) {
  const w = 0.762,
    d = 1.829,
    x = w / 2 - 0.079,
    z = d / 2 - 0.078
  f.box(0, work - 0.0175, 0, w, 0.035, d, slate)
  f.box(0, work - 0.036, 0, w - 0.004, 0.005, d - 0.004, '#202023')
  for (const i of [-1, 1]) {
    f.box(i * x, 0.661, 0, 0.028, 0.12, 2 * z - 0.063, apron)
    f.box(0, 0.661, i * z, 2 * x - 0.063, 0.12, 0.028, apron)
    for (const j of [-1, 1]) {
      const u = f.at(i * x, j * z)
      u.box(0, 0.394, 0, 0.066, 0.654, 0.066, 'oak #d9ab68')
      u.box(0, 0.041, 0, 0.069, 0.064, 0.069, dark)
      u.cyl(0, 0.006, 0, 0.044, 0.012, edge)
      u.shade(0, 0, 0.171, 0.171, 0.56)
      for (const k of [-1, 1])
        u.cylinder(0, 0.67 + 0.026 * k, 0.034 * j, 0.009, 0.003, 0.009, edge, 0, half)
    }
  }
  f.block(0, 0, w, d, work)
  f.shade(0, 0, w + 0.192, d + 0.135, 0.406)
  return f.at(0, -d / 2, 0, work)
}

function slats(f) {
  f.soft(0, 0.432, 0, 0.444, 0.059, 0.44, dark)
  f.soft(0, 0.82, -0.261, 0.464, 0.095, 0.047, '#252529', 0, -0.147)
  f.soft(0, 0.61, -0.221, 0.45, 0.057, 0.043, '#222328', 0, -0.16)
  for (let i = -3; i <= 3; i++) {
    f.soft(i * 0.067, 0.703, -0.24, 0.047, 0.208, 0.031, '#2a2a2e', 0, -0.179)
  }
  for (const s of [-1, 1]) {
    const x = 0.193 * s
    for (const r of [-1, 1]) {
      f.rod([x * 1.1, 0.016, r * 0.23 - 0.015], [x, 0.415, r * 0.173], 0.023, edge)
      f.cyl(x * 1.1, 0.012, r * 0.23 - 0.015, 0.028, 0.024, dark)
    }
    f.rod([x, 0.39, -0.174], [x, 0.39, 0.19], 0.022, edge)
    f.rod([x, 0.389, -0.171], [x, 0.811, -0.26], 0.022, edge)
    f.rod([x, 0.396, 0.172], [x * 0.86, 0.39, -0.174], 0.017, dark)
  }
  f.rod([-0.203, 0.346, -0.185], [0.203, 0.346, -0.185], 0.021, edge)
  f.block(0, -0.026, 0.469, 0.506, 0.867)
  f.shade(0, 0, 0.586, 0.58, 0.369)
  f.seat(0.462, 'demonstration')
}

function folder(f) {
  const yellow = '#f0c738'
  f.box(0, 0.002, 0, 0.273, 0.004, 0.206, yellow)
  f.box(0, 0.005, 0, 0.247, 0.004, 0.196, '#fff6e7')
  f.box(0, 0.106, -0.112, 0.273, 0.004, 0.215, yellow, 0, -1.49)
  f.box(0, 0.213, -0.079, 0.27, 0.006, 0.081, '#714d29')
  f.block(0, -0.084, 0.275, 0.09, 0.217)
}

// The photographs end at the back corner. Use the adjoining lab's
// cabinet finish and power drops as a guide for the unseen prep area.
function preparation(f) {
  pinboard(f.at(20.654, -4.205, Math.PI), 2.076)
  const rear = f.at(23.055, -4.456, Math.PI)
  const worktop = cabinetBank(rear, 2.227)
  const light = 'oak #e8dec6'
  const upper = mounted(rear, 0.313, 0.19, 2.2)
  for (let j = -1; j <= 1; j++) {
    const bay = upper.at(j * 0.732, -0.175)
    bay.box(0, 1.909, 0, 0.731, 0.818, 0.276, light)
    for (const k of [-1, 1]) {
      bay.box(0.182 * k, 1.909, 0.147, 0.361, 0.806, 0.023, '#e7dfcc')
      bay.box(0.031 * k, 1.726, 0.185, 0.011, 0.142, 0.016, edge)
      for (const s of [-1, 1]) bay.box(0.031 * k, 1.726 + 0.061 * s, 0.172, 0.012, 0.011, 0.031, edge)
      for (const s of [-1, 1]) bay.cyl(0.357 * k, 1.909 + 0.274 * s, 0.151, 0.01, 0.055, 'metal #c1beb4')
    }
  }
  upper.block(0, -0.164, 2.203, 0.381, 2.318, 0, 1.49)
  const pair = worktop.at(-0.351, -0.02)
  for (let k = 0; k < 2; k++) {
    const a = pair.at(0.014 * k, 0, 0, k * 0.064)
    for (const x of [-0.392, 0.392]) a.box(x, 0.012, 0, 0.063, 0.024, 0.154, dark)
    a.box(0, 0.042, 0, 1.162, 0.036, 0.142, 'brushed #b9bbc0')
    for (const s of [-1, 1]) a.box(0, 0.053, s * 0.062, 1.151, 0.013, 0.014, 'brushed #dadce0')
    a.box(0, 0.061, 0.034, 1.145, 0.002, 0.016, '#d7c04f')
  }
  for (let i = 0; i < 4; i++) {
    const kit = worktop.at(0.474 + 0.136 * i, 0.022, 0.037 * i)
    kit.soft(0, 0.071, 0, 0.124, 0.142, 0.267, i % 2 ? '#474e5a' : '#304577')
    kit.box(0, 0.147, 0, 0.132, 0.015, 0.278, '#e5e1d7')
    kit.box(0, 0.071, 0.135, 0.089, 0.042, 0.006, '#e5e1d7')
    kit.box(0, 0.071, 0.14, 0.054, 0.005, 0.003, '#5b5a57')
  }
  // Reuse one of the adjoining room’s graphing stations. The data and
  // power leads run back to the fixed drop beneath the tabletop.
  const desk = f.at(24.389, -7.329, -half, work)
  terminal(desk, true, false, -1)
  slats(f.at(23.761, -7.624, half + 0.221))
  for (const [x, z, angle] of [
    [24.696, -5.777, -half],
    [24.696, -8.84, -half],
    [15.9, -11.99, 0],
    [18.02, -11.99, 0],
  ]) {
    const a = mounted(f.at(x, z, angle), 0.022, 0.24)
    a.box(0, 0.921, 0, 0.155, 0.117, 0.044, '#d4cebe')
    for (let i = -1; i <= 1; i += 2)
      for (let j = -1; j <= 1; j += 2) {
        a.cylinder(i * 0.034, 0.921 + j * 0.022, 0.022, 0.037, 0.004, 0.037, '#ece9df', 0, half)
        for (const s of [-1, 1])
          a.box(i * 0.034 + s * 0.006, 0.922 + j * 0.022, 0.025, 0.003, 0.009, 0.004, edge)
      }
  }
  const drop = mounted(f.at(24.689, -6.529, -half), 0.018)
  drop.box(0, 1.544, 0, 0.045, 2.959, 0.036, 'metal #d9d1c1')
  drop.box(0, 0.433, 0.019, 0.119, 0.135, 0.045, '#ede6dc')
  const thermostat = mounted(f.at(16.916, -5.127, half), 0.027, 0.21)
  thermostat.soft(0, 1.376, 0, 0.166, 0.137, 0.056, '#ece5dc')
  thermostat.box(0, 1.373, 0.03, 0.093, 0.061, 0.008, '#596869')
}

// A room assignment is suggested by the 2026 fall schedule. Only the
// foreground and fragments of the two perimeter benches are in focus.
// The number of tables and the centre aisle are a reconstruction.
export function physicalScience(f, { track, cradle, level }) {
  lights(f)
  labTiles(f, true)
  board(f.at(20.253, -12.042), 4.196)
  const rows = [
    [21.899, -5.7445, 0, 1],
    [19.361, -5.7445, 0, -1],
    [20.962, -9.1315, 0, 1],
    [19.109, -9.1315, 0, -1],
    [17.037, -9.944, 0, -1],
    [22.701, -11.549, half, -1],
    [24.251, -10.016, 0, -1],
    [24.389, -7.329, 0, -1],
  ]
  for (const [i, [x, z, a, side]] of rows.entries()) {
    const b = f.at(x, z, a)
    const top = table(b)
    const desk = b.at(0, 0, half, work)
    if (i === 0) ballMotion(top)
    else if (i === 1) {
      level(desk.at(-0.23, -0.172, 0.108))
      notes(desk.at(0.434, 0.061, -0.06))
    } else if (i === 3) cradle(desk.at(0.321, -0.058))
    else if (i === 4) track(desk.at(0.027, -0.061), 1.479, '#8a3951')
    else if (i === 6) folder(b.at(-0.084, -0.29, -half, work))
    else if (i !== 7) {
      notes(desk.at(0.176, -0.067, -0.139))
      if (i === 5) pencils(desk.at(0.675, -0.112), '#ba9050')
    }
    if (i === 6 || i === 7) continue
    if (i === 5) {
      slats(f.at(23.574, -10.364, 2.741))
      continue
    }
    for (const s of [-1, 1]) slats(b.at(side * (0.641 + 0.016 * s), s * 0.432, -side * half + 0.07 * s))
  }
  preparation(f)
  f.at(21.962, -7.006, -0.066).seat(0, 'bench')
  f.target(20.833, -5.486, 2.099, 0.55)
}
