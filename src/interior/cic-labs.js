import { mounted } from './mounts.js'
import { programmingBench } from './maker-lab.js'
import { writingExercise, codingExercise, blueprint } from './cic-coursework.js'
import { half, seed } from './model.js'
import { artDesk } from './cic-studio.js'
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
  const q = f.at(s > 0 ? -0.361 : 0.507, -0.149)
  table(q, 1.58, 0.797, 0.757, s > 0 ? maple : oak)
  q.box(0, 0.467, 0.318, 1.351, 0.397, 0.048, oak)
  computer(q.at(-s * 0.471, 0.129, Math.PI + s * 0.191, 0.761), 'ASMSA', true)
  notes(q.at(s * 0.203, -0.032, Math.PI + 0.128, 0.761))
  cup(q.at(s * 0.688, -0.182, 0, 0.762), navy)
  chair(q.at(s * 0.091, -0.732, 0.123), '#434a49', 'office')
  chair(f.at(s > 0 ? -0.09 : 0.449, 0.819, Math.PI - s * 0.258), '#436065', 'soft')
  const wall = f.at(-s * (w / 2 - 0.167), -0.168, s * half)
  if (s > 0) {
    pinboard(wall, 1.881, true)
    const a = f.at(w / 2 - 0.395, 1.072, -half)
    cabinet(a, 1.088, 0.463, 0.856, oak)
    planter(a.at(0.386, 0.007, 0, 0.86), 0.589)
    for (let i = 0; i < 3; i++)
      book(a.at(-0.327, 0, 0.02 * i, 0.861 + 0.034 * i), 0.232, i % 2 ? paper : teal, 0.031)
    f.label(0.048, 1.222, -d / 2 + 0.129, 1.534, 0.226, 'Student Success', navy, paper)
  } else {
    canvasStudy(wall.at(0.132, 0, 0, 1.706), 1.648, 3, true)
    stacks(f.at(-w / 2 + 0.346, -0.869, half), 1.338, 1.516, 4)
    planter(f.at(-w / 2 + 0.346, -0.572, 0, 1.523), 0.584)
  }
  f.target(s > 0 ? 0.521 : -0.354, d / 2 - 0.474, Math.PI + 0.032 * s, 0.219)
}
function arts(f, w, d) {
  const a = f.at(0.063, -d / 2 + 0.612)
  table(a, 2.342, 0.753, 0.745, maple)
  const mon = a.at(-0.274, -0.119, 0, 0.748)
  mon.box(0, 0.032, 0, 0.329, 0.057, 0.215, graphite)
  mon.box(0, 0.179, -0.045, 0.046, 0.318, 0.044, ink)
  graphicsDisplay(mon.at(0, 0, 0, 0.359), 0.696, 3)
  mon.box(0.14, 0.008, 0.32, 0.415, 0.022, 0.194, ink, -0.111)
  mon.rod([0.196, 0.024, 0.273], [0.332, 0.024, 0.351], 0.012, steel)
  pencils(a.at(0.812, -0.178, 0, 0.749))
  notes(a.at(0.527, 0.106, 0.208, 0.749))
  chair(a.at(0.031, 0.689, Math.PI - 0.112), '#484647', 'office')
  for (const s of [-1, 1]) {
    const wall = f.at(s * (w / 2 - 0.159), 0.169, -s * half)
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
function notebook(a, on, design = writingExercise) {
  a.soft(0, 0.015, 0.013, 0.351, 0.024, 0.241, graphite)
  a.box(0, 0.027, 0.072, 0.105, 0.004, 0.064, steel)
  for (let i = 0; i < 5; i++) a.box(0, 0.029, -0.081 + i * 0.022, 0.301, 0.006, 0.019, ink)
  a.box(0, 0.129, -0.124, 0.35, 0.211, 0.016, ink, 0, -0.206)
  if (on) a.panel(0, 0.129, -0.113, 0.328, 0.185, design.key, design.paint, 0, -0.206, true)
}
function computing(f, w, d) {
  const rng = seed(f.room.id)
  const front = f.at(0, -d / 2 + 0.216)
  if (f.room.id === 'computing') {
    // The upper strip of windows turns into two vertical slots on the
    // left. Offset the projected lesson to keep both slots uncovered.
    const wall = mounted(front.at(1.205, 0), 0.0325)
    board(wall.at(0.995, 0), 1.52)
    wall.box(-0.82, 1.577, 0, 1.938, 1.116, 0.065, steel)
    wall.panel(-0.82, 1.579, 0.033, 1.892, 1.064, writingExercise.key, writingExercise.paint)
    const projector = wall.at(-0.823, 0.441)
    projector.box(0, 2.478, -0.45, 0.203, 0.222, 0.047, steel)
    projector.box(0, 2.478, -0.201, 0.096, 0.096, 0.541, steel)
    projector.soft(0, 2.409, 0, 0.508, 0.194, 0.329, '#dad9ce')
    projector.cylinder(0, 2.409, -0.162, 0.083, 0.037, 0.083, ink, 0, half)
    const podium = front.at(2.07, 0.998)
    table(podium, 1.411, 0.672, 0.762, paper)
    chair(podium.at(0.038, -0.579), navy, 'office')
    notebook(podium.at(-0.314, 0, Math.PI + 0.023, 0.769), true)
    cup(podium.at(0.49, 0.031, 0, 0.769))
    // Leave a cross aisle ahead of the back row at the side entrance.
    for (const z of [-1.527, -0.008, 1.875]) {
      for (const side of [-1, 1]) {
        const q = f.at(side * 1.631 - 0.284, z)
        table(q, 2.033, 0.682, 0.747, '#dbd7c8')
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
    // Leave the inside corner of the recessed doorway and the rear
    // window free. The middle aisle continues all the way to the screen.
    screen(front.at(-0.562, 0, 0, 1.614), 2.658, codingExercise())
    cabinet(front.at(-0.575, 0.337), 2.822, 0.612, 0.813, oak)
    board(f.at(-w / 2 + 0.214, -0.206, half), 3.342)
    pinboard(f.at(w / 2 - 0.157, 1.661, -half), 1.584, true)
    for (const [row, z] of [-1.969, -0.568, 0.837].entries()) {
      for (const s of [-1, 1]) {
        const q = f.at(s * 1.297, z)
        table(q, 1.83, 0.74, 0.758, maple)
        q.box(0, 0.809, -0.315, 1.805, 0.1, 0.068, graphite)
        const kit = s < 0 && row === 2
        if (kit) programmingBench(q.at(0, 0, 0, 0.758))
        for (const k of [-1, 1]) {
          const place = q.at(0.444 * k, 0)
          if (!kit)
            computer(
              place.at(0, -0.109, 0, 0.762),
              codingExercise(3 + row + (s > 0 ? 2 : 0) + (k > 0 ? 1 : 0)),
              (row + s + k) % 5 !== 0,
            )
          chair(place.at(0.021, 0.602, Math.PI + (rng() - 0.5) * 0.124), '#455360', 'office')
        }
      }
    }
    const work = front.at(-0.834, 0.312, 0, 0.818)
    notebook(work.at(-0.823, 0, 0.073), true, codingExercise())
    book(work.at(0.733, 0, 0.17), 0.254, teal)
    f.target(0.019, 2.61, Math.PI + 0.116, 0.212)
  }
}
function it(f, w, d) {
  // A low two-part counter faces the end of the hallway, with
  // clearance for the three workroom doors beyond it.
  const desk = f.at(0.318, -0.177, Math.PI)
  cabinet(desk, 2.563, 0.782, 1.033, oak)
  desk.box(0, 1.039, 0, 2.708, 0.083, 0.903, 'stone #cac4b9')
  for (let i = -7; i <= 7; i++) desk.box(0.165 * i, 0.547, 0.421, 0.139, 0.907, 0.041, maple)
  desk.label(0, 0.682, 0.445, 1.542, 0.224, 'IT help desk', navy, paper)
  computer(desk.at(0.657, -0.136, Math.PI - 0.191, 1.085), 'Help desk', true)
  chair(desk.at(0.356, -0.91, 0), '#343e48', 'stool')
  notes(desk.at(-0.638, -0.053, 0.124, 1.083))
  const counter = f.at(-w / 2 + 0.536, -0.427, half)
  cabinet(counter, 2.663, 0.66, 0.923, 'oak #b9926a')
  const top = counter.at(0, 0, 0, 0.925)
  notebook(top.at(-0.552, -0.087, 0.046), true, codingExercise(5))
  notebook(top.at(0.303, -0.102, -0.125), false)
  for (let i = 0; i < 3; i++) {
    top.soft(0.937, 0.014 + i * 0.032, 0, 0.348, 0.027, 0.234, i % 2 ? steel : graphite)
  }
  chair(counter.at(0.433, 0.689, Math.PI - 0.242), '#495157', 'stool')
  pinboard(counter.at(0, -0.391), 2.158, true)
  // Shelved laptops and storage bins are generic student-loan supplies.
  const shelf = f.at(w / 2 - 0.317, -0.949, -half)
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
  f.target(-1.978, -d / 2 + 0.568, 0.639, 0.213)
}
function projectLab(f, w, d) {
  const top = f.at(0.043, -d / 2 + 0.23)
  board(top, 3.451)
  // The six-place tables turn lengthwise. A discussion leader can
  // move between them without walking through either row of seats.
  const display = f.at(-w / 2 + 0.16, -0.86, half)
  pinboard(display, 2.398, true)
  const cabinetFace = f.at(w / 2 - 0.446, -0.044, -half)
  cabinet(cabinetFace, 3.587, 0.554, 0.874, maple)
  pencils(cabinetFace.at(0.472, -0.068, 0, 0.88))
  book(cabinetFace.at(-0.411, 0, 0.208, 0.877), 0.229, navy)
  for (const s of [-1, 1]) {
    const q = f.at(s * 1.563, -0.233, half)
    table(q, 2.704, 1.031, 0.754, '#e0dac8')
    for (const k of [-1, 1])
      for (const j of [-1, 0, 1]) {
        chair(q.at(0.853 * j, 0.824 * k, k < 0 ? 0 : Math.PI), s > 0 ? '#436664' : '#464d54')
      }
    notebook(q.at(-0.816, 0.122 * s, s < 0 ? Math.PI : 0, 0.757), true)
    notes(q.at(0.846, -0.134, 0.119, 0.759))
    pencils(q.at(0.01, 0, 0, 0.759))
  }
  f.target(-0.593, d / 2 - 0.577, Math.PI - 0.261, 0.199)
}
export const labs = { advising, arts, computing, it, projectLab, writing, digitalLab, venture }

function writing(f, w, d) {
  // Movable tables face the solid wall between the two flex rooms.
  const rng = seed(f.room.id)
  const front = f.at(0, -d / 2 + 0.217)
  board(front.at(-0.589, 0), 3.72)
  pinboard(front.at(2.447, 0), 1.634, true)
  for (const k of [-1, 1]) {
    for (const j of [-1, 1]) {
      const row = f.at(k * 1.254 - 0.156, j * 0.773 - 0.429)
      table(row, 1.636, 0.708, 0.749, paper)
      for (const s of [-1, 1]) {
        const q = row.at(s * 0.419, 0)
        chair(q.at(0.041, 0.619, Math.PI + 0.159 * (rng() - 0.5)), '#355160', 'dark')
        if (k + j === 0) notebook(q.at(0.064, 0.041, 0.046, 0.754), s > 0)
        else {
          book(q.at(-0.172, -0.076, 0.112, 0.751), 0.213, s > 0 ? navy : teal)
          notes(q.at(0.149, 0.008, 0.093, 0.752))
        }
      }
    }
  }
  const desk = f.at(-0.597, d / 2 - 0.366, Math.PI)
  cabinet(desk, 2.656, 0.466, 0.809, maple)
  screen(desk.at(0, -0.214, 0, 1.694), 1.948, writingExercise)
  for (const s of [-1, 1]) {
    const q = desk.at(s * 1.169, 0.041, 0, 0.813)
    for (let j = 0; j < 4; j++)
      book(q.at(0.017, 0, rng() * 0.131, j * 0.047), 0.232, j % 2 ? navy : teal, 0.046)
  }
  f.target(0.079, 1.556, Math.PI + 0.028, 0.152)
}

function venture(f, w, d) {
  const wall = f.at(0, -d / 2 + 0.133)
  pinboard(wall.at(-0.265, 0), 2.894, true)
  const q = f.at(0.216, 0.155)
  table(q, 1.911, 0.929, 0.768, maple, true)
  for (const s of [-1, 1]) {
    for (const u of [-0.517, 0.517]) chair(q.at(u, s * 0.731, s > 0 ? Math.PI : 0), '#4e5459', 'office')
    notebook(
      q.at(0.404 * s, 0.119 * s, s > 0 ? 0 : Math.PI, 0.772),
      true,
      s > 0 ? blueprint : { key: 'cic-sampling', paint: plot },
    )
    notes(q.at(-0.381 * s, 0.191 * s, s > 0 ? 0.143 : 3.208, 0.771))
  }
  pencils(q.at(0.037, 0.011, 0, 0.771))
  screen(f.at(w / 2 - 0.142, 0, -half, 1.661), 1.859, 'Entrepreneurship')
  f.target(-1.496, 1.122, 2.239, 0.237)
}

function digitalLab(f, w, d) {
  // Two cutting tables with proof prints back on to the computer
  // benches. Keep the glazed wall and the attached studio doors clear.
  const a = w / 2,
    b = d / 2
  const wall = f.at(0, b - 0.145, Math.PI)
  graphicsDisplay(wall.at(0, 0, 0, 1.637), 3.308, 3)
  for (const s of [-1, 1]) {
    const work = f.at(s * 1.867, 1.938, Math.PI)
    artDesk(work, s)
    const pc = f.at(s * 1.945, -1.498, Math.PI)
    table(pc, 2.696, 0.831, 0.762, maple)
    for (let j = -1; j <= 1; j++) {
      const q = pc.at(j * 0.866, -0.113)
      const p = q.at(0, 0, 0, 0.767)
      p.box(0, 0.024, 0, 0.287, 0.038, 0.191, steel)
      p.box(0, 0.153, -0.038, 0.069, 0.267, 0.046, steel)
      graphicsDisplay(p.at(0, 0, 0, 0.394), 0.682, (j + s + 5) % 5)
      p.box(-0.041, 0.013, 0.281, 0.414, 0.022, 0.185, ink)
      p.soft(0.274, 0.019, 0.247, 0.078, 0.033, 0.105, graphite)
      chair(q.at(0, 0.946, Math.PI + 0.068 * j), '#48565f', 'office')
    }
  }
  const proof = f.at(-a + 0.187, -0.133, half, 1.594)
  for (const s of [-1, 1]) canvasStudy(proof.at(s * 0.683, 0), 1.118, s > 0 ? 3 : 0, true)
  const end = f.at(a - 0.162, -2.751, -half)
  pinboard(end, 1.641, true)
  f.target(3.007, -3.217, -0.546, 0.227)
}
