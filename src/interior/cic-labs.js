import { half, seed, sequence } from './model.js'
import { workspaces } from './workspaces.js'
import {
  book,
  cabinet,
  chair,
  computer,
  cup,
  ink,
  maple,
  navy,
  paper,
  planter,
  screen,
  stacks,
  steel,
  table,
  teal,
} from './furniture.js'
import { board, notes, pencils, pinboard } from './teach-details.js'
import { canvasStudy, graphicsDisplay } from './teach-gallery.js'

const graphite = 'metal #4a5253'
const oak = 'oak #b78c67'

// The desk faces the visitor in the two consulting rooms. Keep the two
// seats off center so there is a clear path to the occupied side.
function advising(f, w, d) {
  const s = f.room.id === 'success' ? 1 : -1
  const q = f.at(-s * 0.397, -0.524)
  table(q, 1.58, 0.797, 0.757, s > 0 ? maple : oak)
  q.box(0, 0.467, 0.318, 1.351, 0.397, 0.048, oak)
  computer(q.at(-s * 0.471, 0.129, Math.PI + s * 0.191, 0.761), 'ASMSA', true)
  notes(q.at(s * 0.203, -0.032, Math.PI + 0.128, 0.761))
  cup(q.at(s * 0.688, -0.182, 0, 0.762), navy)
  chair(q.at(s * 0.091, -0.732, 0.123), '#434a49', 'office')
  chair(f.at(-s * 0.587, 0.577, Math.PI - s * 0.258), '#436065', 'soft')
  const wall = f.at(-s * (w / 2 - 0.167), -0.168, s * half)
  if (s > 0) {
    pinboard(wall, 1.881, true)
    const a = f.at(w / 2 - 0.395, 0.604, -half)
    cabinet(a, 1.372, 0.463, 0.856, oak)
    planter(a.at(0.386, 0.007, 0, 0.86), 0.589)
    for (let i = 0; i < 3; i++)
      book(a.at(-0.327, 0, 0.02 * i, 0.861 + 0.034 * i), 0.232, i % 2 ? paper : teal, 0.031)
    f.label(0.048, 1.406, -d / 2 + 0.129, 1.534, 0.226, 'Student Success', navy, paper)
  } else {
    canvasStudy(wall.at(0.132, 0, 0, 1.706), 1.648, 3, true)
    stacks(f.at(-w / 2 + 0.37, -0.498, half), 2.148, 1.544, 4)
    planter(f.at(-w / 2 + 0.42, 1.18), 1.569)
  }
  f.target(0.101 * s, d / 2 - 0.471, Math.PI + 0.032 * s, 0.219)
}
function arts(f, w, d) {
  const a = f.at(-0.089, -d / 2 + 0.583)
  table(a, 2.342, 0.753, 0.745, maple)
  const mon = a.at(-0.274, -0.119, 0, 0.748)
  mon.box(0, 0.032, 0, 0.329, 0.057, 0.215, graphite)
  mon.box(0, 0.179, -0.045, 0.046, 0.318, 0.044, ink)
  graphicsDisplay(mon.at(0, 0, 0, 0.359), 0.696, 3)
  mon.box(0.14, 0.031, 0.32, 0.415, 0.022, 0.194, ink, -0.111)
  mon.rod([0.196, 0.047, 0.273], [0.332, 0.047, 0.351], 0.012, steel)
  pencils(a.at(0.812, -0.178, 0, 0.749))
  notes(a.at(0.527, 0.106, 0.208, 0.749))
  chair(a.at(-0.118, 0.689, Math.PI - 0.112), '#484647', 'office')
  for (const s of [-1, 1]) {
    const wall = f.at(s * (w / 2 - 0.159), 0.46, -s * half)
    canvasStudy(wall.at(0, 0, 0, 1.736), 1.536, s > 0 ? 5 : 0, true)
    if (s < 0) cabinet(wall.at(0, 0.248), 1.655, 0.421, 0.811, oak)
  }
  planter(f.at(w / 2 - 0.477, 1.213), 1.51)
  f.target(-0.176, d / 2 - 0.519, Math.PI + 0.133, 0.242)
}

// Original plots for the screens on the benches. This one texture is
// reused at laptop and teaching-wall scale.
function plot(g, w, h) {
  g.scale(w / 640, h / 360)
  const rect = (x, y, u, v, c) => {
    g.fillStyle = c
    g.fillRect(x, y, u, v)
  }
  rect(0, 0, 640, 360, '#eef0e9')
  rect(0, 0, 640, 53, '#224756')
  g.fillStyle = '#ffffff'
  g.font = '600 23px Arial, sans-serif'
  g.fillText('Sampling a curve', 24, 34)
  for (let i = 0; i < 18; i++) rect(32 + i * 34, 80, 1, 243, '#d1dddb')
  for (let i = 0; i < 8; i++) rect(32, 82 + i * 34, 577, 1, '#d1dddb')
  rect(32, 203, 577, 2, '#8b999c')
  const y = (x) => 202 - Math.sin(x * 0.023) * 83 - Math.cos(x * 0.045) * 20
  g.strokeStyle = '#1a7d88'
  g.lineWidth = 3.5
  g.beginPath()
  for (let i = 0; i <= 577; i++) g.lineTo(i + 32, y(i))
  g.stroke()
  for (let i = 0; i <= 560; i += 35) {
    g.fillStyle = '#c57538'
    g.beginPath()
    g.arc(i + 32, y(i), 5.5, 0, 2 * Math.PI)
    g.fill()
  }
}
function notebook(a, on) {
  a.soft(0, 0.015, 0.013, 0.351, 0.024, 0.241, graphite)
  a.box(0, 0.027, 0.072, 0.105, 0.004, 0.064, steel)
  for (let i = 0; i < 5; i++) a.box(0, 0.029, -0.081 + i * 0.022, 0.301, 0.006, 0.019, ink)
  a.box(0, 0.129, -0.124, 0.35, 0.211, 0.016, ink, 0, -0.206)
  if (on) a.panel(0, 0.129, -0.113, 0.328, 0.185, 'cic-sampling', plot, 0, -0.206, true)
}
function computing(f, w, d) {
  const rng = seed(f.room.id)
  const front = f.at(0, -d / 2 + 0.161)
  if (f.room.id === 'computing') {
    // The upper strip of windows turns into two vertical slots on the
    // left. Offset the projected lesson to keep both slots uncovered.
    const wall = front.at(1.205, 0)
    board(wall.at(0.995, 0), 1.52)
    wall.box(-0.82, 1.577, 0, 1.938, 1.116, 0.065, steel)
    wall.panel(-0.82, 1.579, 0.033, 1.892, 1.064, 'cic-sampling', plot)
    const projector = wall.at(-0.823, 0.441)
    projector.box(0, 2.478, -0.201, 0.096, 0.096, 0.541, steel)
    projector.soft(0, 2.409, 0, 0.508, 0.194, 0.329, '#dad9ce')
    projector.cylinder(0, 2.409, -0.162, 0.083, 0.037, 0.083, ink, 0, half)
    const podium = front.at(2.003, 1.074)
    table(podium, 1.411, 0.672, 0.762, paper)
    chair(podium.at(0.038, -0.579), navy, 'office')
    notebook(podium.at(-0.314, 0, Math.PI + 0.023, 0.769), true)
    cup(podium.at(0.49, 0.031, 0, 0.769))
    for (let j = 0; j < 3; j++) {
      for (const side of [-1, 1]) {
        const q = f.at(side * 1.728, -1.383 + j * 1.814)
        table(q, 2.102, 0.682, 0.747, '#dbd7c8')
        for (const x of [-0.519, 0.519]) {
          const seat = q.at(x, 0)
          chair(seat.at(0, 0.6, Math.PI + (rng() - 0.5) * 0.183), '#303741', 'dark')
          notebook(seat.at(0, 0, (rng() - 0.5) * 0.14, 0.752), rng() > 0.27)
          if (rng() > 0.4) notes(seat.at(0.311, 0.016, 0.083, 0.752))
        }
      }
    }
    pinboard(f.at(w / 2 - 0.145, 0.398, -half), 2.357, true)
    planter(f.at(-w / 2 + 0.573, -d / 2 + 0.573), 1.483)
    f.target(-0.176, d / 2 - 0.509, Math.PI - 0.142, 0.166)
  } else {
    screen(front.at(-0.642, 0, 0, 1.66), 2.393, 'Programming')
    cabinet(front.at(-0.647, 0.302), 2.788, 0.581, 0.827, oak)
    for (const s of [-1, 1]) {
      const end = f.at(s * (w / 2 - 0.135), 0, -s * half)
      if (s < 0) board(end, 3.186)
      else pinboard(end, 2.758, true)
      // Break each row into pairs so students can reach the outside
      // seats from the cross aisle without stepping through a desk.
      for (const z of [-1.158, 1.632]) {
        const island = f.at(1.636 * s, z, s * half)
        table(island, 1.915, 1.207, 0.758, maple)
        island.box(0, 0.822, 0, 1.84, 0.138, 0.057, graphite)
        for (const side of [-1, 1]) {
          const q = island.at(0, side * 0.143, side > 0 ? 0 : Math.PI)
          sequence(-0.474, 0.474, 2, (x, i) => {
            const station = q.at(x, 0)
            computer(station.at(-0.033, 0.056, 0, 0.763), 'Studio', (i + s + side) % 3 !== 0)
            chair(station.at(0.037, 0.748, Math.PI + (rng() - 0.5) * 0.154), '#42535c', 'office')
          })
        }
      }
    }
    planter(front.at(-2.563, 0.467), 1.336)
    f.target(0.012, d / 2 - 0.574, Math.PI - 0.013, 0.157)
  }
}
function it(f, w, d, H) {
  workspaces(f, w, d, H)
  const counter = f.at(-w / 2 + 0.536, -0.692, half)
  cabinet(counter, 2.663, 0.66, 0.923, 'oak #b9926a')
  const top = counter.at(0, 0, 0, 0.925)
  notebook(top.at(-0.552, -0.087, 0.046), true)
  notebook(top.at(0.303, -0.102, -0.125), false)
  for (let i = 0; i < 3; i++) {
    top.soft(0.937, 0.014 + i * 0.032, 0, 0.348, 0.027, 0.234, i % 2 ? steel : graphite)
  }
  chair(counter.at(0.433, 0.689, Math.PI - 0.242), '#495157', 'stool')
  pinboard(counter.at(0, -0.391), 2.158, true)
  // Shelved laptops and storage bins are generic student-loan supplies.
  const shelf = f.at(w / 2 - 0.279, -1.223, -half)
  for (let i = 0; i < 5; i++) {
    const y = 0.191 + i * 0.391
    shelf.box(0, y, 0, 1.728, 0.034, 0.351, oak)
    for (let j = 0; j < 4; j++) {
      const q = shelf.at((j - 1.5) * 0.407, 0.033, 0, y + 0.017)
      if (i > 1) {
        q.soft(0, 0.119, 0, 0.348, 0.238, 0.277, i % 2 ? '#858875' : '#7e817e')
        q.box(0, 0.182, 0.143, 0.103, 0.026, 0.014, steel)
      } else {
        q.box(0, 0.013, 0, 0.337, 0.026, 0.234, graphite)
      }
    }
  }
  for (const s of [-1, 1]) shelf.box(s * 0.856, 0.949, 0, 0.023, 1.898, 0.357, graphite)
  shelf.block(0, 0, 1.731, 0.356, 1.98)
  f.target(-0.696, d / 2 - 0.488, Math.PI - 0.168, 0.213)
}
function projectLab(f, w, d) {
  const top = f.at(0, -d / 2 + 0.159)
  board(top, 3.665)
  for (const s of [-1, 1]) {
    const wall = f.at(s * (w / 2 - 0.168), 0.184, -s * half)
    pinboard(wall, 3.449, true)
    cabinet(wall.at(0, 0.253), 3.717, 0.529, 0.878, s < 0 ? maple : oak)
    pencils(wall.at(-0.792, 0.241, 0, 0.88))
    book(wall.at(0.377, 0.276, 0.111, 0.883), 0.232, navy)
    planter(top.at(s * (w / 2 - 0.696), 0.671), 1.632)
    const q = f.at(0, 1.767 * s)
    table(q, 2.773, 1.057, 0.754, '#e0dac8')
    for (const k of [-1, 1])
      for (const j of [-1, 0, 1]) {
        chair(q.at(0.853 * j, 0.824 * k, k < 0 ? 0 : Math.PI), s > 0 ? '#436664' : '#464d54')
      }
    notebook(q.at(-0.816, 0.122 * s, s < 0 ? Math.PI : 0, 0.757), true)
    notes(q.at(0.846, -0.134, 0.119, 0.759))
    pencils(q.at(0.01, 0, 0, 0.759))
  }
  f.target(-1.592, d / 2 - 0.732, Math.PI - 0.337, 0.199)
}
export const labs = { advising, arts, computing, it, projectLab }
