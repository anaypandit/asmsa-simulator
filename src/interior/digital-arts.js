import { half, seed } from './model.js'
import { mounted } from './mounts.js'
import { book } from './furniture.js'
import { photoSheet, supplies } from './digital-supplies.js'
import { edit, keycaps, proof, studies } from './digital-displays.js'

// ASMSA DSC1-0829 looks down the paired worktops toward the studio.
// The 2026 admissions film still shows the facing computers, headsets
// and short return. Desk pitch, seat count and wall fit are estimates.
const dark = 'metal #323436',
  caster = 'rubber #222528',
  chrome = 'brushed #b6bbbd'
const laminate = '#dacfc1',
  slate = '#34383b',
  cable = '#424145'
const deskHeight = 0.75
const pitch = 1.2192
const finishes = [
  ['#b9d9cd', 'metal #45504e', 'metal #9ac3b2'],
  ['#f1ce69', 'metal #e1a746', 'metal #e1b33b'],
  ['#bcd2e3', 'metal #293d5d', 'metal #96aec2'],
  ['#c3c3bc', 'metal #494c50', 'metal #949591'],
]

function wire(q, pts, mat = cable, d = 0.0043) {
  // Round the changes of direction where the leads lie on the desk.
  let last = pts[0]
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i],
      prev = pts[i - 1],
      next = pts[i + 1]
    for (const sx of [-1, 1]) {
      const sample = p.map(
        (v, k) => v * 0.746 + prev[k] * (0.127 - 0.125 * sx) + next[k] * (0.127 + 0.125 * sx),
      )
      q.rod(last, sample, d, mat)
      last = sample
    }
  }
  q.rod(last, pts.at(-1), d, mat)
}

function bench(f, length, depth, finish = laminate) {
  const w = length - 0.003,
    d = depth - 0.002
  f.box(0, 0.735, 0, w, 0.03, d, finish)
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.058)
    f.box(x, 0.687, 0, 0.034, 0.066, d - 0.083, 'metal #aaa9a3')
    for (const z of [-1, 1]) {
      const q = f.at(x, z * (d / 2 - 0.069))
      q.cyl(0, 0.371, 0, 0.043, 0.7, 'metal #d6d4cb')
      q.cyl(0, 0.114, 0, 0.037, 0.189, chrome)
      q.cyl(0, 0.022, 0, 0.048, 0.044, '#4f5153')
    }
  }
  f.box(0, 0.683, -d * 0.32, w - 0.114, 0.074, 0.041, 'metal #9a9b97')
  f.block(0, 0, w, d, deskHeight)
  f.shade(0, 0, w + 0.141, d + 0.129, 0.283)
  return f.at(0, 0, 0, deskHeight)
}

// Mesh chair with a cantilevered lumbar pad and five polished spokes.
// Use the same seat coordinates for the optional classroom visitors.
function chair(f, screen = true) {
  f.cyl(0, 0.241, 0, 0.068, 0.348, dark)
  f.cyl(0, 0.314, 0, 0.047, 0.142, chrome)
  f.cyl(0, 0.111, 0, 0.105, 0.084, 'metal #a9afb0')
  for (let i = 0; i < 5; i++) {
    const a = f.at(0, 0, i * Math.PI * 0.4 + 0.163)
    a.beam([0, 0.123, 0.026], [0, 0.082, 0.294], 0.037, chrome, 0.028)
    a.cyl(0, 0.071, 0.294, 0.036, 0.041, dark)
    a.cylinder(0, 0.032, 0.292, 0.064, 0.046, 0.064, caster, 0, 0, half)
  }
  f.soft(0, 0.389, 0, 0.449, 0.043, 0.419, slate)
  f.soft(0, 0.431, 0.008, 0.476, 0.065, 0.443, 'fabric #343435')
  for (const s of [-1, 0, 1]) {
    const q = f.at(0.145 * s, s ? -0.221 : -0.237, -s * 0.21)
    q.soft(0, 0.728, 0, 0.149, 0.412, 0.015, 'mesh #333639', 0, -0.104)
    q.soft(0, 0.565, 0.014, 0.153, 0.066, 0.045, slate, 0, -0.115)
    q.soft(0, 0.931, -0.022, 0.151, 0.023, 0.03, dark, 0, -0.104)
  }
  f.beam([0, 0.385, -0.141], [0, 0.546, -0.252], 0.088, dark, 0.037)
  for (const s of [-1, 1]) {
    const q = f.at(s * 0.218, 0)
    q.soft(0, 0.729, -0.206, 0.022, 0.421, 0.034, dark, 0, -0.103)
    q.rod([-0.033 * s, 0.385, -0.089], [0.04 * s, 0.479, -0.097], 0.032, dark)
    q.beam([0.04 * s, 0.474, -0.097], [0.043 * s, 0.654, -0.036], 0.039, dark, 0.033)
    q.soft(0.043 * s, 0.667, 0.003, 0.064, 0.031, 0.245, 'rubber #2c3031', 0, -0.036)
  }
  f.block(0, 0, 0.583, 0.631, 0.455)
  f.block(0, -0.231, 0.467, 0.084, 0.948, 0, 0.455)
  f.shade(0, -0.013, 0.784, 0.838, 0.368)
  const spot = f.seat(0.454, 'office')
  spot.forward = 0.396
  if (screen) spot.lesson = 'screen'
  return spot
}

// Nominal 547 mm all-in-one on a shallow metal foot. The slim case,
// bevel, chin and display are pitched around the same centre.
function terminal(f, id, exercise, tilt, older = false) {
  const [chin, shell, stand] = finishes[id]
  const width = older ? 0.593 : 0.547,
    depth = older ? 0.038 : 0.012
  const h = older ? 0.289 : 0.275
  const top = f.at(0, 0, 0, h)
  const panel = (y, z) => [y * Math.cos(tilt) + z * Math.sin(tilt), z * Math.cos(tilt) - y * Math.sin(tilt)]
  top.soft(0, 0, 0, width, 0.372, depth, shell, 0, -tilt)
  const face = depth / 2 + 0.001
  const [ey, ez] = panel(0, face)
  top.box(0, ey, ez, width - 0.003, 0.369, 0.0016, older ? '#1c2025' : '#f8f7f1', 0, -tilt)
  const [cy, cz] = panel(-0.153, face + 0.0014)
  top.box(0, cy, cz, width - 0.004, 0.064, 0.0016, chin, 0, -tilt)
  const [sy, sz] = panel(0.026, face + 0.0023)
  top.panel(0, sy, sz, width - 0.026, 0.293, 'cic-art-edit-' + exercise, edit(exercise), 0, -tilt, true)
  const [ay, az] = panel(0.178, face + 0.0018)
  top.cylinder(0, ay, az, 0.0041, 0.002, 0.0041, slate, 0, half - tilt)
  f.soft(0, 0.003, 0.006, 0.138, 0.006, 0.147, stand)
  f.box(0, 0.007, -0.055, 0.137, 0.007, 0.026, stand)
  f.beam([0, 0.006, -0.059], [0, h - 0.049, -0.031], 0.115, stand, 0.009)
  f.cylinder(0, h - 0.052, -0.026, 0.033, 0.122, 0.033, shell, 0, 0, half)
  f.box(0, 0.143, -0.049, 0.036, 0.02, 0.009, dark)
  wire(
    f,
    [
      [0.026, h - 0.052, -0.031],
      [0.051, 0.197, -0.086],
      [0.073, 0.105, -0.097],
      [0.083, 0.013, -0.089],
      [0.111, 0.004, -0.096],
    ],
    cable,
    0.0041,
  )
  const [by, bz] = panel(-0.136, -depth / 2 - 0.001)
  f.box(0.151, h + by, bz, 0.047, 0.012, 0.0019, '#c4c5c7', 0, -tilt)
  f.block(0, -0.002, width, 0.057, h + 0.188, 0, h - 0.188)
}

function controls(q, boardColor, pos = [0.223, 0.03, -0.127]) {
  q.soft(0, 0.005, 0, 0.279, 0.01, 0.115, boardColor)
  q.panel(0, 0.0107, 0, 0.276, 0.112, 'cic-compact-keys', keycaps, 0, -half)
  const mouse = q.at(...pos)
  mouse.ball(0, 0.007, 0, 0.056, 0.014, 0.102, boardColor)
  mouse.ball(0, 0.013, -0.004, 0.057, 0.032, 0.107, 'glaze #f6f5f0')
  return mouse.at(0, -0.004)
}

// Each item gives displacement along the bank, lateral offset,
// hinge pitch, case yaw and finish. The four nearest stations and
// keyboard corners tie this arrangement to the 35 mm class view.
const computers = [
  [
    [0, 0.181, 0.088, 0.041, 0],
    [0.168, 0.128, 0.064, 0.002, 0],
  ],
  [
    [1.296, 0.249, 0.092, -0.039, 1],
    [1.262, 0.139, 0.125, 0.087, 1],
  ],
  [
    [2.636, 0.287, 0.066, -0.017, 2],
    [2.718, 0.096, 0.073, -0.062, 2],
  ],
  [
    [3.818, 0.219, 0.092, 0.022, 0],
    [3.917, 0.208, 0.112, 0.099, 1],
  ],
  [
    [4.955, 0.17, 0.155, -0.082, 1],
    [4.982, 0.16, 0.092, -0.054, 2],
  ],
]
function stations(origin) {
  const random = seed('CIC class')
  for (const [i, pair] of computers.entries()) {
    const shift = i ? -0.048 : 0
    const v = 0.532 + (i - 0.5) * pitch
    for (const [side, [z, x, t, r, color]] of pair.entries()) {
      const s = side ? 1 : -1
      const q = origin.at(0, 0, side ? Math.PI : 0)
      bench(q.at(s * v, s * shift + 0.383), pitch, 0.766, side ? '#dad8d5' : i ? '#b9aa99' : '#b9a692')
      const desk = q.at(0, 0, 0, deskHeight)
      const m = desk.at(s * z, x, r)
      terminal(m, color, (i + side) % 3, t)
      const labels =
        i === 0
          ? side
            ? [0.11, 0.409, -0.204]
            : [0.016, 0.492, 0.028]
          : [z - 0.029, s * shift + 0.496, 0.092 * (random() - 0.5)]
      const [keyZ, keyX, ang] = labels
      const k = desk.at(s * keyZ, keyX, ang)
      const mouse =
        i === 0
          ? side
            ? [0.193, -0.037, 0.18]
            : [0.285, -0.011, 0.063]
          : i === 1
            ? side
              ? [0.23, 0.069, 0.036]
              : [0.326, -0.078, 0.11]
            : undefined
      const pointer = controls(k, finishes[color][2], mouse)
      const e = side && i === 0 ? -1 : 1
      const socket = desk.at(s * keyZ + e * 0.169, x + 0.058, -0.143 * e)
      socket.soft(0, 0.006, 0, 0.092, 0.012, 0.036, chrome)
      for (let j = -1; j <= 1; j++) socket.box(0.024 * j, 0.007, 0.018, 0.012, 0.005, 0.002, slate)
      wire(
        desk,
        [
          [s * keyZ, 0.006, keyX - 0.053],
          [s * keyZ, 0.005, keyX - 0.087],
          [s * keyZ + e * 0.058, 0.004, keyX - 0.13],
          [s * keyZ + e * 0.129, 0.004, x + 0.112],
          [s * keyZ + e * 0.17, 0.006, x + 0.067],
        ],
        finishes[color][0],
      )
      const lead = [
        s * z + 0.111 * Math.cos(r) - 0.096 * Math.sin(r),
        0.004,
        x - 0.111 * Math.sin(r) - 0.096 * Math.cos(r),
      ]
      wire(desk, [[s * keyZ + e * 0.194, 0.006, x + 0.052], [s * keyZ + e * 0.181, 0.004, x - 0.055], lead])
      const turn = (random() - 0.5) * 0.097
      const spot = chair(q.at(s * keyZ, s * shift + 0.977, Math.PI + turn))
      // Keep both devices in chair coordinates, including their
      // small differences in yaw and position on the desk.
      const local = (point) => {
        const c = Math.cos(spot.a),
          si = Math.sin(spot.a)
        const x = point.x - spot.x,
          z = point.z - spot.z
        return [x * c - z * si, x * si + z * c]
      }
      spot.workstation = { id: i * 2 + side, keys: local(k), mouse: local(pointer), screen: local(m) }
    }
  }
}

// A flatbed, pads, headsets and the cutting mat suggest the workflow
// seen across the photo sequence. Their exact positions are estimates.
function flatbed(q) {
  q.soft(0, 0.052, 0, 0.391, 0.104, 0.296, slate)
  q.soft(0, 0.109, -0.012, 0.373, 0.037, 0.271, '#232727')
  q.soft(0.037, 0.129, -0.009, 0.274, 0.011, 0.208, '#4e5353')
  q.box(0, 0.069, 0.149, 0.324, 0.024, 0.004, '#232526')
  for (let i = 0; i < 3; i++) q.cyl(-0.16, 0.13, -0.081 + i * 0.022, 0.011, 0.005, '#7c878a')
  q.cyl(-0.16, 0.131, 0.08, 0.009, 0.005, 'glow #91c5b7')
}
function olderMachine(work, id, angle) {
  const q = work.at(0, 0, angle)
  terminal(q, 3, id, 0.097, true)
  q.soft(0.171, 0.006, -0.097, 0.098, 0.012, 0.038, chrome)
  q.box(0.149, 0.008, -0.078, 0.019, 0.004, 0.003, dark)
  wire(q, [
    [0.111, 0.004, -0.096],
    [0.117, 0.004, -0.096],
    [0.126, 0.004, -0.096],
  ])
}

function sideTables(origin) {
  // Two short returns hold earlier, thicker silver cases similar to
  // those in the September 2021 close-up. Counts are estimated.
  for (let i = 0; i < 2; i++) {
    const q = origin.at(-3.343 - (i + 0.5) * pitch, 2.097)
    const work = bench(q, pitch, 0.609)
    olderMachine(work.at(0.014, -0.126), i + 1, -0.044 + 0.105 * i)
    controls(work.at(0.011, 0.132, 0.054), chrome)
    chair(q.at(i ? -0.05 : 0.041, 0.531, Math.PI + 0.072 - 0.13 * i))
    if (!i) photoSheet(work.at(0.433, 0.087, -0.142), 0)
    else photoSheet(work.at(-0.331, 0.105, 0.076), 2)
  }
  const rear = bench(origin.at(-6.568, 0.309, half), 1.162, 0.477)
  flatbed(rear.at(0, -0.024, 0.017))
  photoSheet(rear.at(-0.363, 0.026, 0.106), 2)
  const table = origin.at(-4.492, -2.096, Math.PI)
  const work = bench(table, 1.816, 0.747)
  olderMachine(work.at(-0.357, -0.163), 0, 0.064)
  controls(work.at(-0.322, 0.121, -0.076), chrome)
  chair(table.at(-0.27, 0.546, Math.PI + 0.09))
  book(work.at(0.436, -0.175, 0.046, 0.002), 0.195, '#4e5959')
  photoSheet(work.at(0.578, 0.147, 0.149), 1)
}

function framed(f, id, w = 0.56) {
  const q = mounted(f, 0.021, 0.212, w)
  q.box(0, 0, 0, w, w * 1.274, 0.042, 'metal #3a3735')
  q.panel(0, 0, 0.022, w - 0.035, w * 1.274 - 0.036, 'cic-art-proof-' + id, proof(id))
}

function preparation(side, H) {
  const chase = mounted(side.at(2.516, 0), 0.191, 0.183, 0.463)
  chase.box(0, H / 2, 0.157, 0.454, H, 0.695, 'plaster #ebdcc7')
  chase.box(0, 0.066, 0.167, 0.479, 0.132, 0.713, slate)
  chase.block(0, 0.157, 0.454, 0.695, H)
  const mat = bench(side.at(0.926, 0.192), 1.695, 0.444)
  // A paper trimmer on the wall bench. Keep the blade in its guide.
  const q = mat.at(-0.339, 0.007, 0.063)
  q.soft(0, 0.013, 0, 0.541, 0.025, 0.371, '#394e50')
  q.box(0, 0.027, 0, 0.495, 0.004, 0.335, '#688181')
  photoSheet(q.at(-0.028, 0.006, 0, 0.03), 1)
  q.box(0.147, 0.05, 0, 0.028, 0.043, 0.367, chrome)
  q.soft(0.147, 0.086, 0.119, 0.058, 0.045, 0.091, dark)
  q.box(-0.049, 0.045, -0.162, 0.389, 0.032, 0.022, slate)
  photoSheet(mat.at(0.267, 0.029, -0.143), 1)
  book(mat.at(0.558, -0.013, 0.166, 0.003), 0.185, '#687877', 0.034, 0.257)
  photoSheet(mat.at(0.566, -0.004, 0.14, 0.04), 0)
  const board = mounted(side.at(0.931, 0, 0, 1.575), 0.026, 0.186, 1.668)
  board.box(0, 0, 0, 1.662, 0.938, 0.052, dark)
  board.box(0, 0, 0.025, 1.633, 0.904, 0.014, 'fabric #343538')
  for (let i = 0; i < 5; i++) {
    const proofing = board.at(0.305 * (i - 2), 0.036, 0, 0.143 - 0.059 * (i % 3))
    const id = (i + 1) % 3
    proofing.panel(0, 0, 0, 0.226, 0.293, 'cic-art-proof-' + id, proof(id))
    proofing.ball(0, 0.126, 0.003, 0.017, 0.018, 0.008, '#dbab55')
  }
}

// Use three rows of prismatic luminaires on the suspended tile grid.
// The film shows the shape of the lenses but not the full grid.
function ceiling(f, H) {
  const tile = 0.6095
  const [x, z] = f.room.ceilingOrigin
  const at = (i, j) => f.at(x - f.x + i * tile, z - f.z + j * tile, 0, H)
  for (const i of [-4, 0, 4])
    for (const j of [-3.5, 0.5, 4.5]) {
      const q = at(i, j)
      q.box(0, -0.009, 0, 1.219, 0.018, 0.609, 'metal #bbb9af')
      q.box(0, -0.022, 0, 1.172, 0.014, 0.559, 'glow #fffaf1')
      for (const s of [-1, 1]) q.box(0, -0.031, s * 0.131, 1.169, 0.009, 0.009, '#f4f1e8')
      q.light(0, -0.05, 0, 3.378, i < 0 ? 1.573 : 1.308, '#fffdf7')
    }
  for (const s of [-1, 1]) {
    const q = at(s * 2.5, 0.5 + s * 2)
    q.box(0, -0.012, 0, 0.603, 0.024, 0.603, '#d6d5cd')
    for (let i = 0; i < 5; i++) {
      const size = 0.519 - i * 0.101
      q.box(0, -0.025 - i * 0.008, 0, size, 0.014, size, i % 2 ? '#dddcd4' : '#868785')
    }
  }
}

function room(f, w, d, H) {
  const a = w / 2,
    b = d / 2
  const back = f.at(-a + 0.166, 0, half)
  for (const [i, [x, y, width]] of [
    [-2.187, 1.257, 0.581],
    [-1.264, 1.454, 0.61],
    [0.751, 1.399, 0.624],
  ].entries()) {
    const q = mounted(back.at(x, 0, 0, y), 0.004, 0.23, width)
    q.box(0, 0, 0, width, width * 1.21, 0.008, '#eee9d6')
    q.panel(0, 0, 0.005, width - 0.006, width * 1.21 - 0.006, 'cic-art-study-' + i, studies(i))
  }
  const side = f.at(0, b - 0.209, Math.PI)
  preparation(side, H)
  const screen = mounted(side.at(-1.449, 0, 0, 1.63), 0.081, 0.156, 1.879)
  screen.box(0, 0, -0.04, 0.942, 0.577, 0.082, slate)
  screen.soft(0, 0, 0.017, 1.879, 1.098, 0.068, dark)
  screen.panel(0, 0, 0.053, 1.831, 1.029, 'cic-art-edit-0', edit(0), 0, 0, true)
  screen.block(0, 0, 1.879, 0.102, 0.545, 0, -0.552)
  for (const [i, x] of [-1.95, -1.369].entries()) framed(screen.at(x, 0), i + 1, 0.481)
  framed(f.at(a - 0.169, 2.648, -half, 1.484), 0, 0.637)
  ceiling(f, H)
}

export function digitalLab(f, w, d, H) {
  const origin = f.at(5 - f.x, 1.642 - f.z)
  stations(origin)
  supplies(origin.at(0, 0, half, deskHeight))
  sideTables(origin)
  room(f, w, d, H)
  f.target(3.017, -3.09, -0.781, 0.228)
}
