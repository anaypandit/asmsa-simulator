import { ink, paper, steel, chair, table, cup } from './furniture.js'
import { notes, board } from './teach-details.js'
import { writingExercise } from './cic-coursework.js'
import { seed, half } from './model.js'

const chrome = 'brushed #c7cdce',
  graphite = '#555855'
const workHeight = 0.711

// One continuous front and top. The rails widen the footprint by a
// few centimetres at each side and continue below the modesty panel.
function writingDesk(f) {
  f.deskTop(0, 0.587, -0.0165, 0.66, 0.248, 0.491, '#b0cf69')
  for (const s of [-1, 1]) {
    const x = 0.353 * s
    f.deskRail(x, 0.35, 0, 0.013, 0.696, 0.635, chrome)
    for (const z of [-0.128, 0.132]) {
      f.rod([s * 0.264, 0.69, z], [x, 0.69, z], 0.013, chrome)
      f.soft(s * 0.294, 0.692, z, 0.064, 0.015, 0.024, graphite)
    }
    for (const z of [-0.237, 0.237]) {
      f.soft(x, 0.009, z, 0.031, 0.018, 0.067, '#737775')
      f.shade(x, z, 0.047, 0.118, 0.44)
    }
    // Curved front spreader ends on the raked edge of each runner.
    f.rod([s * 0.353, 0.248, -0.276], [s * 0.141, 0.248, -0.296], 0.012, chrome)
  }
  f.rod([-0.142, 0.248, -0.296], [0.142, 0.248, -0.296], 0.012, chrome)
  f.shade(0, 0, 0.923, 0.764, 0.185)
  f.block(0, 0, 0.737, 0.635, workHeight)
}

function moldedChair(f) {
  f.deskChair(0, 0.6125, -0.0325, 0.457, 0.465, 0.513, graphite)
  for (const s of [-1, 1]) {
    const x = s * 0.254
    f.chairRail(x, 0.205, -0.0225, 0.013, 0.403, 0.54, chrome)
    for (const z of [-0.209, 0.181]) {
      f.soft(x, 0.009, z, 0.025, 0.018, 0.063, graphite)
      f.shade(x, z, 0.055, 0.128, 0.41)
    }
    f.rod([s * 0.201, 0.392, -0.138], [s * 0.201, 0.547, -0.188], 0.015, chrome)
    f.soft(s * 0.201, 0.542, -0.186, 0.036, 0.05, 0.023, graphite)
    for (const z of [-0.14, 0.131]) {
      f.rod([x, 0.398, z], [s * 0.171, 0.398, z], 0.014, chrome)
      f.soft(s * 0.189, 0.408, z, 0.048, 0.028, 0.036, graphite)
    }
  }
  f.block(0, -0.019, 0.521, 0.562, 0.462)
  f.block(0, -0.228, 0.45, 0.115, 0.844, 0, 0.434)
  f.shade(0, -0.02, 0.801, 0.837, 0.256)
  return f.seat(0.419, 'sled')
}

function keyboard(g, w, h) {
  g.scale(w / 320, h / 113)
  g.fillStyle = '#23272a'
  g.fillRect(0, 0, 320, 113)
  for (let r = 0; r < 6; r++) {
    let x = 2
    for (const span of [
      Array(16).fill(1),
      Array(14).fill(1).concat(2),
      [1.5, ...Array(13).fill(1), 1.5],
      [1.9, ...Array(12).fill(1), 2.1],
      [2.33, ...Array(11).fill(1), 2.67],
      [1.2, 1.2, 1.2, 1.2, 5.2, 1.2, 1.2, 1.2, 1.2, 1.2],
    ][r]) {
      g.fillStyle = '#454849'
      g.fillRect(x, 1 + r * 18.75, span * 19.9 - 1.8, 16.8)
      g.fillStyle = '#aaaead'
      g.fillRect(x + 4, 6 + r * 18.75, 3.9, 2.2)
      x += 19.9 * span
    }
  }
}
function portable(f, n) {
  const finish = n % 3 ? 'metal #6b7074' : 'brushed #bec3c8'
  f.soft(0, 0.009, 0, 0.347, 0.017, 0.231, finish)
  f.panel(0, 0.0181, -0.036, 0.321, 0.113, 'small-keys', keyboard, 0, -half)
  f.soft(0, 0.018, 0.065, 0.108, 0.0018, 0.069, n % 3 ? '#55585d' : '#a9aeb3')
  f.cylinder(0, 0.017, -0.109, 0.014, 0.295, 0.014, ink, 0, 0, half)
  const tilt = -0.286 - (n % 5) * 0.021
  const up = 0.107 * Math.cos(tilt) + 0.018,
    back = 0.107 * Math.sin(tilt) - 0.11
  f.soft(0, up, back, 0.347, 0.214, 0.009, finish, 0, tilt)
  f.box(0, up + 0.0018, back + 0.0048, 0.342, 0.211, 0.0022, ink, 0, tilt)
  f.panel(
    0,
    up + 0.0026,
    back + 0.006,
    0.324,
    0.182,
    writingExercise.key,
    writingExercise.paint,
    0,
    tilt,
    true,
  )
  if (n % 3 === 2) {
    // Original adhesive dots and a small open-book motif on one lid.
    const a = f.at(0, back, 0, up)
    for (const [x, y, d, color] of [
      [-0.103, 0.032, 0.052, '#dfaa46'],
      [-0.127, -0.02, 0.036, '#50806e'],
      [0.112, -0.039, 0.049, '#7fa9b6'],
    ]) {
      a.cylinder(
        x,
        y * Math.cos(tilt) + 0.0054 * Math.sin(tilt),
        y * Math.sin(tilt) - 0.0054 * Math.cos(tilt),
        d,
        0.0012,
        d,
        color,
        0,
        half + tilt,
      )
    }
    for (const s of [-1, 1])
      a.box(
        s * 0.014,
        0.0051 * Math.sin(tilt),
        -0.0051 * Math.cos(tilt),
        0.025,
        0.034,
        0.0014,
        paper,
        0,
        tilt,
        0.122 * s,
      )
  }
}

function desk(f, n, device, rng, listen = false) {
  writingDesk(f)
  const seat = moldedChair(
    f.at((rng() - 0.5) * 0.022, 0.477 + (rng() - 0.5) * 0.019, Math.PI + (rng() - 0.5) * 0.084),
  )
  seat.lesson = listen ? (n === 12 || n === 13 ? 'thinking' : 'front') : device ? 'screen' : 'notes'
  if (listen) {
    // In the seat's own frame, the screen is behind the instructor.
    const angle = Math.atan2(14.99 - seat.x, 17.26 - seat.z) - seat.a
    seat.look = Math.atan2(Math.sin(angle), Math.cos(angle))
  }
  if (device) portable(f.at(0.007, 0.044, (rng() - 0.5) * 0.059, workHeight), n)
  else {
    notes(f.at(0.014, 0.051, -0.081 + 0.152 * rng(), workHeight), false)
    const pencil = f.at(-0.063, 0.013, 0.122, workHeight + 0.007)
    pencil.cylinder(0, 0.004, 0, 0.008, 0.132, 0.008, '#f0bd3e', 0, half)
    pencil.cylinder(0, 0.004, 0.076, 0.0085, 0.015, 0.0085, '#cd7e68', 0, half)
    pencil.cylinder(0, 0.004, 0.066, 0.0085, 0.012, 0.0085, steel, 0, half)
    if (n % 2 === 0 || n === 7) {
      const binder = f.at(-0.224, -0.021, 0.029, workHeight)
      binder.soft(0, 0.011, 0, 0.167, 0.022, 0.236, '#b0482b')
      binder.box(0, 0.011, 0.005, 0.162, 0.015, 0.231, paper)
      binder.box(0, 0.023, 0, 0.142, 0.002, 0.205, '#faf8f2')
    }
  }
}

// A wall board and a freestanding flat display share the instructor's
// end of the room in the March lesson. Keep the later course on screen.
function instructor(front) {
  board(front.at(-1.058, 0), 3.127, 1.26)
  const monitor = front.at(1.65, 0.175)
  for (const x of [-0.397, 0.397])
    for (const z of [-0.157, 0.157]) {
      monitor.cyl(x, 0.011, z, 0.071, 0.022, ink)
      monitor.shade(x, z, 0.189, 0.139, 0.31)
    }
  monitor.soft(0, 0.048, 0, 0.956, 0.061, 0.459, ink)
  monitor.block(0, 0, 0.956, 0.46, 1.089)
  monitor.box(0, 0.748, -0.11, 0.174, 1.376, 0.124, steel)
  monitor.box(0, 1.468, -0.061, 0.42, 0.31, 0.142, ink)
  monitor.soft(0, 1.561, 0.03, 1.789, 1.059, 0.087, '#191a1e')
  monitor.block(0, 0.03, 1.789, 0.088, 2.091, 0, 1.031)
  monitor.panel(0, 1.573, 0.075, 1.706, 0.96, writingExercise.key, writingExercise.paint, 0, 0, true)
  monitor.soft(0, 1.065, 0.074, 0.409, 0.007, 0.006, steel)
  const podium = front.at(0.226, 0.812)
  table(podium, 1.642, 0.681, 0.744, paper)
  chair(podium.at(-0.212, -0.525, 0.039), '#424849', 'office')
  portable(podium.at(-0.182, 0.056, Math.PI + 0.044, 0.744), 0)
  cup(podium.at(0.666, 0.153, 0, 0.744))
  notes(podium.at(0.247, -0.065, Math.PI - 0.173, 0.744))
  for (const [i, col] of [ink, '#398672', '#cc5142'].entries()) {
    const pen = podium.at(0.535 + 0.044 * i, -0.074, 0.07 * i, 0.744)
    pen.cylinder(0, 0.009, 0, 0.018, 0.13, 0.018, paper, 0, half)
    pen.cylinder(0, 0.009, -0.061, 0.019, 0.029, 0.019, col, 0, half)
  }
}

// Estimates in the teaching wing's local frame. Desks can be turned
// with the chairs for discussion. Preserve the door and window aisles.
export function classroom(f, front) {
  instructor(front)
  // One of the dark rectangles behind the rows may be a screen
  // over the glazed wall. Its lower trim clears the sill.
  const shade = f.at(16.64 - 18.1025, 3.745, Math.PI)
  shade.cylinder(0, 2.251, 0, 0.067, 1.683, 0.067, steel, 0, 0, half)
  shade.box(0, 1.632, 0.025, 1.615, 1.238, 0.009, 'fabric #50514e')
  shade.soft(0, 1.008, 0.025, 1.63, 0.025, 0.024, steel)
  for (const s of [-1, 1]) shade.box(0.827 * s, 2.255, -0.013, 0.026, 0.072, 0.079, steel)
  const rng = seed('CIC writing')
  let n = 0
  for (const v of [-1.256, 0.533, 2.011]) {
    // Leave space for a visitor to stand between the first two desks.
    // The short rear row stops before the swing of the side door.
    const left = v < 0 ? [2.876, 1.342] : v > 1 ? [1.625] : [2.414, 1.625]
    for (const u of [...left, 0.04, -0.821, v > 1 ? -2.702 : -2.428]) {
      const center = f.at(u, v + (n === 8 ? 0.209 : 0), (rng() - 0.5) * 0.037)
      desk(center, n, ![1, 3, 7, 8, 10, 12].includes(n), rng, [3, 7, 8, 12, 13].includes(n))
      n++
    }
  }
}

export function groups(f) {
  const rng = seed('CIC discussion')
  let n = 0
  for (const s of [-1, 1]) {
    const q = f.at(s * 1.563 - 0.143, -0.19, half)
    for (const k of [-1, 1])
      for (const j of [-1, 0, 1]) {
        desk(q.at(j * 0.765, k * 0.334, k < 0 ? Math.PI : 0), n, j !== 0, rng)
        n++
      }
  }
}
