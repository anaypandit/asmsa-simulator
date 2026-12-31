import { half } from './model.js'
import { board, notes } from './teach-details.js'
import { labTiles } from './teach-lab-casework.js'
import { laptop } from './class-tools.js'
import { runway, terminal } from './dynamics.js'
import { sink } from './sink.js'
const mat = '#202128',
  legs = 'metal #36393a',
  trim = 'metal #acafb2',
  boot = 'rubber #202328'
const ochre = 'metal #ffc447'
const work = 0.755

function ceiling(f, H) {
  const [x0, z0] = f.room.ceilingOrigin
  const cell = 2.438 / 4
  // Two long rows and two fixtures over the wider end of the room.
  for (const x of [-3, 0, 4])
    for (const [i, z] of [-5.5, -1.5, 2.5, 6.5, 10.5].entries()) {
      if ((x < 0 && i < 3) || (x === 4 && i === 4)) continue
      const u = x0 + x * cell,
        v = z0 + z * cell
      f.box(u, H - 0.013, v, 1.219, 0.024, 0.609, trim)
      f.box(u, H - 0.028, v, 1.16, 0.012, 0.564, 'glow #fffced')
      f.light(u, H - 0.053, v, 3.17, x < 0 ? 0.926 : 1.376, '#fcfbef', i === 2)
    }
}

// Tall strips are visible from outside. Inside, the lower section is
// a painted apron. In the wide shot the nearest blind is nearly down.
function blinds(q) {
  for (const w of q.model.windows) {
    if (w.room !== q.room.id) continue
    const f = q.at(w.x, w.z, w.a)
    const closer = w.z < 0
    f.box(0, 0.582, 0.108, w.w - 0.013, 0.811, 0.013, 'plaster #ded7ba')
    f.box(0, 1.006, 0.094, w.w + 0.02, 0.041, 0.126, '#39373e')
    f.box(0, 2.994, 0.104, w.w + 0.038, 0.072, 0.089, '#383637')
    const n = closer ? 76 : 26
    for (let i = 0; i < n; i++)
      f.box(0, 2.953 - 0.0248 * i, 0.118, w.w - 0.032, 0.002, 0.032, 'metal #9ba2ad', 0, -0.417)
    for (const x of [-0.18, 0.18]) {
      f.cyl(x, 2.957 - n * 0.0124, 0.134, 0.0026, n * 0.0248, '#cacbd2')
    }
    f.box(0, 2.953 - n * 0.0248, 0.119, w.w - 0.022, 0.017, 0.044, '#666871')
    for (const side of [-1, 1]) f.box(side * 0.304, 1.559, 0.118, 0.059, 3.067, 0.042, 'plaster #e0dccb')
  }
}

function bar(f, x, y, z, r = 0) {
  f.box(x, y, z, 0.012, 0.125, 0.012, trim, 0, 0, r)
  for (const s of [-1, 1])
    f.box(x - s * 0.047 * Math.sin(r), y + s * 0.047 * Math.cos(r), z - 0.012, 0.009, 0.009, 0.024, trim)
}

// A continuous bench with a small sink at the window, cream cabinet
// doors and paired metal pulls. The room beyond the photo is estimated.
function cabinets(q) {
  const front = 'plaster #ebe7d6',
    body = '#c3baa6'
  // Keep the sink below the first strip, leaving the lined corner
  // of the post clear. Preserve the approach to the end of the run.
  const left = 1.269,
    n = 7,
    cell = (6.648 - left) / n,
    w = cell * n
  const f = q.at(left, 0)
  f.box(w * 0.5, 0.067, 0.414, w - 0.023, 0.134, 0.486, '#777367')
  f.box(w * 0.5, 0.487, 0.454, w, 0.767, 0.535, body)
  f.box(w * 0.5, 0.895, 0.453, w + 0.022, 0.05, 0.642, 'resin #e4dcca')
  for (let i = 0; i < n; i++) {
    const x = cell * (i + 0.5)
    for (const s of [-1, 1]) {
      f.box(x + s * cell * 0.25, 0.412, 0.738, cell * 0.5 - 0.006, 0.593, 0.029, front)
      bar(f, x + s * 0.046, 0.608, 0.778)
    }
    f.box(x, 0.795, 0.738, cell - 0.008, 0.15, 0.031, front)
    if (i > 0) bar(f, x, 0.795, 0.778, half)
    if (i < 2) continue
    f.box(x, 1.977, 0.251, cell, 0.899, 0.296, body)
    for (const s of [-1, 1]) {
      f.box(x + s * cell * 0.25, 1.977, 0.413, cell * 0.5 - 0.006, 0.884, 0.029, front)
      bar(f, x + 0.046 * s, 1.668, 0.451)
    }
  }
  f.block(w * 0.5, 0.454, w, 0.646, 0.921)
  f.block((w + cell * 2) * 0.5, 0.282, cell * 5, 0.359, 2.436, 0, 1.514)
  f.shade(w * 0.5, 0.759, w, 0.38, 0.52)
  sink(f.at(cell / 2, 0.531, 0, 0.92), 0.491)
  // Spare tracks rest in pairs along the wall, one on rubber spacers.
  for (const y of [0.936, 0.994]) {
    for (const x of [3.239, 4.205]) f.box(x, y, 0.529, 0.062, 0.032, 0.192, mat)
    f.box(3.711, y + 0.029, 0.529, 1.2, 0.026, 0.108, trim)
    for (const s of [-1, 1])
      f.box(3.711, y + 0.039, 0.529 + 0.046 * s, 1.2, 0.013, 0.012, 'brushed #d8dbe0')
  }
  for (let i = 0; i < 3; i++) {
    const x = 1.045 + i * 0.219
    f.soft(x, 0.997, 0.464, 0.195, 0.154, 0.211, i === 0 ? '#38489d' : '#ebe8d6')
    f.box(x, 1.071, 0.464, 0.198, 0.018, 0.219, '#edf1f2')
    f.box(x, 0.99, 0.571, 0.096, 0.044, 0.003, i === 1 ? '#af442a' : '#846645')
  }
  for (const s of [-1, 1]) {
    const x = 1.997 + s * 0.16
    f.cyl(x, 0.942, 0.599, 0.213, 0.044, '#dfdacf')
    f.cyl(x, 0.966, 0.599, 0.164, 0.01, '#4c66a3')
  }
}

function bench(f, w, d, grey) {
  const frame = grey ? mat : ochre
  const top = grey ? 'resin #bdb9bc' : 'resin #292932'
  f.box(0, work - 0.019, 0, w, 0.038, d, grey ? 'oak #c69048' : '#151619')
  f.box(0, work - 0.005, 0, w + 0.003, 0.014, d + 0.003, top)
  for (const s of [-1, 1]) {
    const u = s * (w / 2 - 0.071)
    const v = s * (d / 2 - 0.062)
    f.box(0, work - 0.076, v, w - 0.146, 0.082, 0.031, frame)
    f.box(u, work - 0.076, 0, 0.032, 0.082, d - 0.142, frame)
    for (const j of [-1, 1]) {
      f.box(u, 0.384, j * v, 0.066, 0.669, 0.066, frame)
      f.soft(u, 0.037, j * v, 0.075, 0.074, 0.075, boot)
      f.shade(u, j * v, 0.134, 0.134, 0.514)
    }
  }
  f.block(0, 0, w, d, work)
  f.shade(0, 0, w + 0.172, d + 0.16, 0.372)
}

// Upholstered stackers with a bent, dark tubular frame. The two metal
// ribs and inset back pad are visible from the aisle between benches.
function chair(f, screen) {
  f.soft(0, 0.434, 0, 0.442, 0.063, 0.433, 'fabric #383a45')
  f.soft(0, 0.397, -0.014, 0.43, 0.032, 0.426, mat)
  f.soft(0, 0.675, -0.219, 0.434, 0.351, 0.047, mat, 0, -0.123)
  f.soft(0, 0.679, -0.197, 0.412, 0.328, 0.047, 'fabric #555961', 0, -0.124)
  for (const s of [-1, 1]) {
    const x = s * 0.198
    for (const d of [-1, 1]) {
      const start = [x * 1.086, 0.015, d * 0.223 - 0.014]
      f.rod(start, [x, 0.398, 0.181 * d - 0.012], 0.023, legs)
      f.cyl(start[0], 0.013, start[2], 0.031, 0.026, boot)
    }
    f.rod([x, 0.373, -0.197], [x, 0.373, 0.192], 0.019, legs)
    f.rod([x, 0.379, -0.189], [x, 0.809, -0.242], 0.023, legs)
    f.rod([x, 0.806, -0.242], [x * 0.87, 0.84, -0.245], 0.024, legs)
    f.beam([x * 0.42, 0.376, -0.19], [x * 0.45, 0.789, -0.262], 0.033, legs, 0.014)
    for (const h of [0.573, 0.785])
      f.cylinder(x * 0.45, h, -0.252 - 0.13 * (h - 0.574), 0.014, 0.006, 0.014, trim, 0, half)
  }
  f.rod([-0.171, 0.84, -0.245], [0.171, 0.84, -0.245], 0.024, legs)
  f.rod([-0.2, 0.237, -0.206], [0.2, 0.237, -0.206], 0.021, legs)
  f.shade(0, 0, 0.535, 0.592, 0.361)
  f.block(0, -0.015, 0.471, 0.487, 0.86)
  const seat = f.seat(0.465, screen ? 'lab' : 'demonstration')
  if (screen) seat.screen = Math.atan2(screen.x - f.x, screen.z - f.z) - f.a
  return seat
}

function spirit(f) {
  f.soft(0, 0.017, 0, 0.234, 0.034, 0.029, '#ed5d19')
  for (const side of [-1, 1]) {
    f.box(0, 0.033, 0.006 * side, 0.213, 0.003, 0.008, trim)
    for (const [i, theta] of [0, half, 0.785].entries()) {
      const x = (i - 1) * 0.069
      f.box(x, 0.017, 0.0149 * side, 0.041, 0.023, 0.002, '#e8e4dc')
      f.box(x, 0.017, 0.0164 * side, 0.032, 0.018, 0.0013, mat)
      f.box(x, 0.017, 0.0172 * side, 0.019, 0.007, 0.001, '#ade23e', 0, 0, theta)
      f.box(x, 0.017, 0.0178 * side, 0.004, 0.005, 0.001, '#f4fad7')
    }
  }
}

// Z here is distance back from the cabinet wall. Keep a break on
// either side of the real hall opening instead of blocking it with
// the last computer station.
export function motionLab(q, H) {
  labTiles(q, true)
  ceiling(q, H)
  blinds(q)
  const floor = q.at(24.88, 7.67, Math.PI)
  cabinets(floor)
  const rows = [
    [0.176, 2.412, 1.439],
    [0.176, 4.766, 1.451],
    [0.176, 7.116, 1.462],
    [7.98, 1.73, 1.395],
    [5.409, 4.695, 1.463],
    [5.409, 8.954, 1.294],
  ]
  for (const [i, [base, z, w]] of rows.entries()) {
    const side = i < 3 ? -1 : 1
    const x = base - 0.907 * side
    const track = floor.at(x, z + 0.369, -Math.PI)
    const d = floor.at(base - 0.37 * side, z + 0.744 + w / 2, side * half - Math.PI)
    const run = i === 5
    bench(track, 1.806, 0.734, false)
    const top = track.at(0, 0, 0, work + 0.002)
    runway(top, i === 1 || i === 3 ? '#4232d9' : '#e63226', run, [0.121, -0.248, -0.301, 0.114, 0.22, 0][i])
    if (i === 1 || i === 3) spirit(top.at(-0.165, -0.193, 0.085))
    if (i === 2) laptop(top.at(-0.577, -0.222, 0.032), true)
    if (i === 4) notes(top.at(0.378, -0.222, -0.024))
    bench(d, w, 0.726, true)
    const monitor = d.at(0, 0, 0, work + 0.002)
    terminal(monitor, i === 0 || i === 2, run, side)
    if (i !== 2 && i !== 4) notes(monitor.at(-0.433, 0.151, -0.041))
    for (const s of [-1, 1]) {
      const seated = d.at(s * 0.304, 0.635 + 0.038 * s, Math.PI + 0.031 * s)
      chair(seated, d)
    }
    if (i === 2 || i === 4) {
      const seat = floor.at(base - 1.504 * side, z + 1.064, Math.PI + 0.004 * i)
      chair(seat)
    }
  }
  board(q.at(22.664, -3.817), 2.922)
  // Fitted work run and vertical raceways to the socket height.
  for (const [x, z] of [
    [0.143, 4.082],
    [0.143, 6.662],
    [5.439, 6.808],
    [5.439, 10.284],
  ]) {
    floor.box(x, 1.68, z, 0.035, 3.112, 0.047, '#d2ccba')
  }
  q.target(21.17, -0.516, 0.498, 0.235)
}
