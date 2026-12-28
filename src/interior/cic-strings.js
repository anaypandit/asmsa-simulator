import { lessonMullion, lessonPier, plazaGlass } from '../cic-glazing.js'
import { cicDoorLine, lowWalk } from '../cic-lobby.js'
import { frame, half } from './model.js'
import { book, chair, cup, ink, lineLight, paper, planter, print, table } from './furniture.js'
import { laptop } from './teach-class.js'
import { notes, pencils, pinboard } from './teach-details.js'
import { rehearsalChair, stand } from './teach-stage.js'

// The two offices in A109 sit across the end of the teaching hall.
// Furniture in the second office is an illustrative advising arrangement.
export function tutoring(f, w, d) {
  const a = f.at(0.137, 0.083)
  table(a, 1.637, 0.81, 0.75, 'oak #e0b77d')
  chair(a.at(0.013, -0.714, 0.051), '#373a3f', 'office')
  chair(a.at(-0.133, 0.738, Math.PI - 0.103), '#53525a', 'office')
  laptop(a.at(-0.075, -0.233, Math.PI - 0.104, 0.752), true)
  laptop(a.at(-0.204, 0.204, -0.161, 0.752), true)
  notes(a.at(-0.59, -0.022, -0.146, 0.752))
  pencils(a.at(0.474, 0.241, 0, 0.752), ink)
  cup(a.at(0.244, -0.181, 0.53, 0.752))
  for (let i = 0; i < 3; i++) book(a.at(0.601, -0.086, 0.083 * i, 0.752 + 0.031 * i), 0.193)
  pinboard(f.at(0.292, -d / 2 + 0.139), 1.765, true)
  print(f.at(0.147, d / 2 - 0.167, Math.PI, 1.601), 0.899, 0.56, 3)
  planter(f.at(w / 2 - 0.419, d / 2 - 0.424), 1.292)
  f.target(-1.044, -0.822, 0.94, 0.265)
}

// Seen from inside, one of the panels behind the projecting green
// pier is opaque. Keep the vertical seam just behind the aluminum frame.
function returnPanel(g) {
  // Thin inner stops flank the fixed panes. Cap the ordinary sill
  // casting with a separate pale bead seen from the doorway.
  const rise = plazaGlass.head - plazaGlass.sill
  const start = plazaGlass.sill - lowWalk
  const trimMetal = 'metal #d4d2c5'
  for (const s of [-1, 1]) {
    g.box(lessonMullion + 0.85 * s, start + rise / 2, cicDoorLine + 0.099, 0.042, rise, 0.068, trimMetal)
    g.box(
      lessonMullion + 0.831 * s,
      start + rise / 2,
      cicDoorLine + 0.132,
      0.01,
      rise,
      0.021,
      'metal #858c82',
    )
    g.box(lessonMullion + 0.029 * s, start + rise / 2, cicDoorLine + 0.147, 0.008, rise, 0.011, trimMetal)
  }
  for (const y of plazaGlass.rails)
    g.box(lessonMullion, y - lowWalk + 0.022, cicDoorLine + 0.084, 1.668, 0.013, 0.055, trimMetal)
  const edge = plazaGlass.bays[1][1],
    width = lessonPier - edge
  const f = g.at(edge + width * 0.5, cicDoorLine + 0.133)
  const trim = 'metal #acafa9'
  const bottom = plazaGlass.sill - lowWalk,
    top = plazaGlass.head - lowWalk
  const h = top - bottom
  f.box(0, bottom + h / 2, 0, width, h, 0.038, 'metal #accc8c')
  for (const k of [-0.465, 0.02, 0.452]) {
    f.box(k * width, bottom + h / 2, 0.043, 0.025, h, 0.055, 'metal #809f60')
    f.box(k * width, bottom + h / 2, 0.073, 0.021, h, 0.009, 'metal #b7c8ac')
  }
  for (const k of [-1, 1]) f.box((k * width) / 2, bottom + h / 2, 0.033, 0.053, h, 0.107, trim)
  for (const v of [bottom, top, ...plazaGlass.rails.map((y) => y - lowWalk)])
    f.box(0, v, 0.028, width, 0.043, 0.08, trim)
}

// The little fan faces the chair. Keep the casing solid from behind,
// with a recessed three-blade rotor and a grille in front.
function fan(f) {
  const green = 'metal #87a6a4'
  f.cyl(0, 0.009, 0, 0.126, 0.017, green, 0.113)
  f.cyl(0, 0.048, -0.012, 0.029, 0.096, green)
  f.cylinder(0, 0.127, -0.007, 0.157, 0.065, 0.157, green, 0, half)
  f.cylinder(0, 0.127, 0.027, 0.138, 0.009, 0.138, '#314c53', 0, half)
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3
    f.ball(
      -0.033 * Math.sin(a),
      0.127 + 0.033 * Math.cos(a),
      0.036,
      0.044,
      0.064,
      0.01,
      '#94b3b2',
      0,
      0,
      a - 0.39,
    )
  }
  f.cylinder(0, 0.127, 0.042, 0.039, 0.023, 0.039, 'metal #b5bfbc', 0, half)
  for (let i = 0; i < 22; i++) {
    const x = Math.sin((i * Math.PI) / 11),
      y = Math.cos((i * Math.PI) / 11)
    f.rod(
      [0.016 * x, 0.127 + 0.016 * y, 0.051],
      [0.077 * x, 0.127 + 0.077 * y, 0.033],
      0.0022,
      'metal #c0c7be',
    )
  }
  f.ball(0, 0.127, 0.049, 0.03, 0.03, 0.015, '#597f86')
}

function deskPhone(f) {
  f.soft(0, 0.011, 0, 0.206, 0.022, 0.145, ink)
  f.soft(0, 0.078, -0.009, 0.192, 0.174, 0.027, '#3e4246', 0, -0.44)
  f.soft(-0.071, 0.097, 0.018, 0.033, 0.194, 0.03, ink, 0, -0.44)
  for (const s of [-1, 1])
    f.soft(-0.072, 0.096 + s * 0.066, 0.036 - s * 0.032, 0.044, 0.041, 0.055, ink, 0, -0.44)
  f.box(0.012, 0.111, -0.005, 0.088, 0.043, 0.009, '#637068', 0, -0.44)
  for (let k = 0; k < 4; k++)
    for (let j = -1; j <= 1; j++)
      f.box(
        0.003 + j * 0.022,
        0.085 - k * 0.013,
        0.008 + k * 0.0063,
        0.017,
        0.008,
        0.009,
        '#979797',
        0,
        -0.44,
      )
  for (let i = 0; i < 3; i++)
    f.box(0.071, 0.062 + 0.022 * i, 0.016 - i * 0.01, 0.022, 0.008, 0.01, ink, 0, -0.44)
}

// A shallow curve from the gutter through the fore-edge. The open
// notebook rests across the lip of the desk below the laptop.
function notebook(f) {
  f.box(0, 0.002, 0, 0.349, 0.004, 0.242, '#7e7575')
  for (const s of [-1, 1]) {
    const points = [
      [0, 0.017],
      [0.021, 0.027],
      [0.053, 0.029],
      [0.103, 0.023],
      [0.166, 0.012],
    ]
    for (let i = 1; i < points.length; i++) {
      const [x, h] = points[i - 1],
        [u, y] = points[i]
      const p = [s * x, h, 0.118],
        q = [s * u, y, 0.118]
      f.poly([p, q, [s * u, y, -0.118], [s * x, h, -0.118]], '#f1f0e8')
      for (const sign of [-1, 1]) {
        const z = 0.118 * sign
        f.poly(
          [
            [s * x, 0.004, z],
            [s * x, h, z],
            [s * u, y, z],
            [s * u, 0.004, z],
          ],
          '#d7d5cb',
        )
        f.beam([s * x, h - 0.005, z], [s * u, y - 0.005, z], 0.0012, '#aca59b')
      }
      if (i === 4) f.box(s * u, 0.008, 0, 0.001, 0.008, 0.236, '#d8d7ce')
    }
  }
  f.box(0.007, 0.009, 0.128, 0.012, 0.002, 0.059, '#9d5246')
}

function cables(f, points, color, diameter = 0.006) {
  for (let i = 1; i < points.length; i++) f.rod(points[i - 1], points[i], diameter, color)
}
function sideWall(g) {
  // Pairs of short hooks on plain wooden backplates and a small
  // hanging fork. Both wall prints are original, anonymous stand-ins.
  const w = g.at(20.367, -8, -half)
  print(w.at(-0.06, -0.01, 0, 1.526), 0.283, 0.401, 2)
  const diploma = w.at(0.403, 0, 0, 1.608)
  diploma.box(0, 0, 0.017, 0.474, 0.337, 0.034, ink)
  diploma.box(0, 0, 0.034, 0.441, 0.308, 0.009, '#d0cfc1')
  diploma.box(0, 0, 0.04, 0.391, 0.267, 0.005, paper)
  diploma.panel(0, 0, 0.044, 0.359, 0.236, 'lesson-print', (c, W, H) => {
    c.fillStyle = '#f7f5f1'
    c.fillRect(0, 0, W, H)
    c.strokeStyle = '#a39f8d'
    c.lineWidth = W * 0.004
    c.strokeRect(W * 0.015, H * 0.026, W * 0.97, H * 0.948)
    c.fillStyle = '#88877b'
    for (const [i, width] of [0.32, 0.51, 0.42, 0.61, 0.52, 0.6, 0.66, 0.56].entries())
      c.fillRect(0.5 * (1 - width) * W, H * (0.16 + 0.073 * i), W * width, H * (i === 1 ? 0.036 : 0.011))
    c.beginPath()
    c.arc(W * 0.5, H * 0.826, W * 0.049, 0, Math.PI * 2)
    c.fillStyle = '#b97250'
    c.fill()
  })
  for (const [u, h] of [
    [0.247, 1.332],
    [0.549, 1.238],
  ]) {
    const a = w.at(u, 0, 0, h)
    a.box(0, 0, 0.014, 0.055, 0.103, 0.028, 'oak #946039')
    for (const s of [-1, 1]) {
      a.ball(0, 0.039 * s, 0.028, 0.014, 0.014, 0.011, ink)
      cables(
        a,
        [
          [0, -0.012, 0.028],
          [s * 0.023, -0.013, 0.083],
          [s * 0.028, 0, 0.091],
        ],
        ink,
        0.009,
      )
      a.ball(s * 0.028, 0, 0.091, 0.013, 0.013, 0.014, ink)
      if (h < 1.25) a.cyl(0.013 * s, -0.068, 0.069, 0.005, 0.202, 'metal #d9c6ab')
    }
    if (h < 1.25) {
      a.rod([-0.013, -0.167, 0.069], [0.013, -0.167, 0.069], 0.005, 'metal #d9c6ab')
      a.cyl(0, -0.185, 0.069, 0.009, 0.044, 'metal #ceb998')
    }
  }
  const a = w.at(0.842, 0.004, 0, 0.455)
  a.soft(0, 0, 0.003, 0.074, 0.119, 0.011, paper)
  for (const y of [-0.025, 0.025]) a.cylinder(0, y, 0.01, 0.03, 0.008, 0.03, '#c2beb3', 0, half)
  a.soft(0, 0.022, 0.028, 0.031, 0.024, 0.039, '#79664d')
  cables(
    a,
    [
      [0, 0.021, 0.036],
      [-0.004, -0.159, 0.056],
      [-0.028, -0.284, 0.085],
      [-0.065, -0.365, 0.118],
      [-0.115, -0.427, 0.16],
      [-0.226, -0.446, 0.22],
      [-0.746, -0.454, 0.358],
      [-1.015, -0.454, 0.744],
    ],
    '#4c5a90',
    0.007,
  )
  cables(
    a,
    [
      [-0.008, -0.032, 0.019],
      [-0.021, -0.078, 0.052],
      [-0.103, -0.108, 0.064],
      [-0.229, -0.133, 0.055],
      [-0.386, -0.14, 0.061],
      [-0.904, -0.092, 0.088],
      [-1.012, 0.128, 0.169],
      [-1.124, 0.308, 0.604],
    ],
    ink,
    0.006,
  )
  w.soft(1.079, 0.032, 0.054, 1.021, 0.061, 0.065, 'rubber #39373a')
}

function desk(f) {
  const w = 1.368,
    d = 0.737,
    h = 0.744
  const desk = 'oak #f1c374'
  f.box(0, h - 0.018, 0, w, 0.036, d, 'oak #f3d594')
  f.box(0, h - 0.016, d / 2, 0.032 + w, 0.032, 0.008, desk)
  for (const s of [-1, 1]) {
    f.box((w / 2 - 0.023) * s, (h - 0.036) / 2, 0, 0.03, h - 0.036, d - 0.014, desk)
    f.box((w / 2 - 0.023) * s, 0.016, 0.003, 0.035, 0.032, d - 0.021, ink)
  }
  f.box(0, 0.496, -0.247, w - 0.061, 0.424, 0.031, 'oak #956536')
  f.block(0, 0, w, d, h)
  f.shade(0, 0, w * 1.05, d * 1.04, 0.293)
  const a = f.at(0, 0, 0, h)
  laptop(a.at(-0.17, 0.224, 0.041), false)
  a.at(-0.17, 0.224, 0.041).panel(
    0,
    0.12,
    -0.116,
    0.325,
    0.181,
    'planner-week',
    (g, w, h) => {
      g.fillStyle = '#d1d9e1'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#30425b'
      g.fillRect(0, 0, w, h * 0.083)
      for (let i = 0; i < 6; i++) {
        g.fillStyle = '#eff1f2'
        g.fillRect(w * (0.028 + i * 0.161), h * 0.135, w * 0.156, h * 0.82)
        for (let j = 0; j < 3; j++) {
          g.fillStyle = ['#b8d2eb', '#c4d7bd', '#f1dbb7'][(j + i) % 3]
          g.fillRect(
            w * (0.032 + i * 0.161),
            h * (0.148 + 0.27 * j + ((j + i) % 3) * 0.062),
            w * 0.142,
            h * (0.065 + 0.019 * i),
          )
        }
      }
    },
    0,
    -0.164,
    true,
  )
  notebook(a.at(-0.533, 0.253, -0.042))
  fan(a.at(0.295, -0.218, -0.412))
  deskPhone(a.at(0.559, -0.101, -0.241))
  cables(
    a,
    [
      [0.535, 0.023, -0.153],
      [0.621, 0.044, -0.195],
      [0.677, 0.02, -0.238],
      [0.699, -0.02, -0.264],
      [0.708, -0.19, -0.281],
    ],
    ink,
  )
  cables(
    a,
    [
      [0.259, 0.019, -0.196],
      [0.15, 0.044, -0.257],
      [0.107, 0.052, -0.281],
      [-0.189, 0.014, -0.223],
      [-0.336, 0.011, -0.101],
      [-0.341, 0.018, 0.154],
    ],
    '#c0c0b6',
  )
  for (let j = 0; j < 2; j++)
    book(
      a.at(-0.514, -0.047, -0.087 + 0.136 * j, 0.004 + j * 0.019),
      0.196,
      j ? '#fffefd' : '#a64e40',
      0.016,
      0.213,
    )
  pencils(a.at(-0.324, -0.258), ink)
  const mug = a.at(0.124, 0.171, -0.182)
  mug.cyl(0, 0.052, 0, 0.084, 0.104, paper)
  mug.cyl(0, 0.104, 0, 0.088, 0.009, paper)
  mug.cyl(0, 0.107, 0, 0.079, 0.005, '#66635c')
  for (const y of [0.023, 0.057, 0.082]) mug.cyl(0, y, 0, 0.086, 0.008, '#70797d')
  cables(
    mug,
    [
      [0.038, 0.091, 0],
      [0.063, 0.09, 0],
      [0.073, 0.076, 0],
      [0.068, 0.046, 0],
      [0.056, 0.033, 0],
      [0.042, 0.033, 0],
    ],
    paper,
    0.01,
  )
  for (const [x, z] of [
    [-0.024, -0.239],
    [0.385, -0.082],
  ]) {
    const c = a.at(x, z)
    c.cylinder(0, 0.088, 0, 0.079, 0.177, 0.098, 'metal #4b4b52')
    c.cyl(0, 0.173, 0, 0.104, 0.033, ink)
    c.cyl(0, 0.188, 0, 0.091, 0.017, 'metal #d3d5d3')
    c.cyl(-0.022, 0.199, 0.02, 0.032, 0.015, ink)
  }
  for (let j = 0; j < 3; j++)
    book(
      a.at(0.496, 0.178, -0.079 + 0.064 * j, 0.004 + 0.016 * j),
      0.244,
      [ink, '#cbcc72', paper][j],
      0.013,
      0.294,
    )
  a.rod([0.258, 0.007, 0.199], [0.381, 0.007, 0.297], 0.01, '#354d61')
  a.rod([0.283, 0.007, 0.218], [0.356, 0.007, 0.276], 0.013, 'metal #c5c2bb')
}

// The near edge of the case and its pale piping are visible at the
// foot of both photographs. The rest of the outline is an estimate.
function travelCase(f) {
  const body = 'leather #323037',
    face = 'leather #3e3941'
  const edge = 'metal #a5a09d'
  // A wide bout, a narrow waist and a rounded end. The inner ribbon of
  // each half traces the zipper, interrupted by two flat metal latches.
  const outline = [
    [-0.35, 0.073],
    [-0.282, 0.087],
    [-0.147, 0.094],
    [-0.065, 0.082],
    [0.061, 0.104],
    [0.214, 0.137],
    [0.304, 0.132],
    [0.348, 0.106],
    [0.372, 0.064],
    [0.378, 0],
  ]
  const curve = [
    ...outline,
    ...outline
      .slice(0, -1)
      .reverse()
      .map(([x, z]) => [x, -z]),
    [-0.391, -0.041],
    [-0.397, 0],
    [-0.391, 0.041],
  ]
  for (let i = 0; i < curve.length; i++) {
    const [x, z] = curve[i],
      [u, v] = curve[(i + 1) % curve.length]
    f.poly(
      [
        [x, 0.011, z],
        [u, 0.011, v],
        [u, 0.119, v],
        [x, 0.119, z],
      ],
      body,
    )
    f.poly(
      [
        [x, 0.119, z],
        [u, 0.119, v],
        [0.91 * u, 0.148, 0.87 * v],
        [0.91 * x, 0.148, 0.87 * z],
      ],
      face,
    )
    const verts = [
      [0.91 * x, 0.148, 0.87 * z],
      [0.91 * u, 0.148, 0.87 * v],
    ]
    if (v) verts.push([0.91 * u, 0.149 + Math.abs(v) * 0.108, 0])
    if (z) verts.push([0.91 * x, 0.149 + Math.abs(z) * 0.108, 0])
    f.poly(verts, face)
    f.rod([x, 0.12, z], [u, 0.12, v], 0.006, '#828087')
    f.rod([x, 0.092, z], [u, 0.092, v], 0.005, ink)
  }
  f.poly(
    curve.map(([x, z]) => [x, 0.011, z]),
    body,
  )
  for (const x of [-0.272, 0.217]) f.soft(x, 0.089, x > 0 ? 0.137 : 0.087, 0.034, 0.044, 0.017, edge)
  f.beam([-0.154, 0.067, 0.089], [-0.147, 0.064, 0.141], 0.016, ink)
  f.beam([-0.147, 0.064, 0.141], [-0.023, 0.064, 0.145], 0.021, ink)
  f.beam([-0.023, 0.064, 0.145], [-0.019, 0.067, 0.09], 0.016, ink)
  f.block(-0.009, 0.004, 0.779, 0.255, 0.159)
  f.shade(0, 0, 0.797, 0.253, 0.5)
}

function taskChair(f) {
  const black = 'leather #2b2b34',
    pad = 'leather #373741'
  const edge = 'metal #505158'
  f.seat(0.491, 'office')
  f.cyl(0, 0.176, 0, 0.069, 0.274, ink)
  f.cyl(0, 0.347, 0, 0.046, 0.187, edge)
  for (let i = 0; i < 5; i++) {
    const leg = f.at(0, 0, Math.PI * 0.4 * i + 0.319)
    leg.beam([0, 0.135, 0], [0, 0.108, 0.199], 0.042, ink, 0.063)
    leg.beam([0, 0.108, 0.198], [0, 0.077, 0.316], 0.042, ink, 0.057)
    leg.cyl(0, 0.064, 0.312, 0.049, 0.055, ink)
    for (const side of [-1, 1])
      leg.cylinder(0.019 * side, 0.032, 0.319, 0.058, 0.026, 0.062, ink, 0, 0, half)
  }
  f.soft(0, 0.411, -0.033, 0.41, 0.052, 0.373, ink, 0, -0.053)
  f.soft(0, 0.45, 0, 0.491, 0.079, 0.466, black, 0, -0.031)
  f.ball(0, 0.448, 0.192, 0.484, 0.078, 0.118, black)
  f.soft(0, 0.637, -0.243, 0.368, 0.308, 0.106, black, 0, -0.161)
  // Curved back and piping, supported by the tilt mechanism under the seat.
  f.ball(0, 0.747, -0.286, 0.502, 0.438, 0.152, black, 0, -0.324)
  f.ball(0, 0.742, -0.238, 0.462, 0.326, 0.104, pad, 0, -0.322)
  f.ball(0, 0.893, -0.295, 0.406, 0.162, 0.116, black, 0, -0.369)
  for (const s of [-1, 1]) {
    f.beam([s * 0.094, 0.383, -0.135], [s * 0.12, 0.568, -0.277], 0.05, ink, 0.046)
    f.beam([s * 0.12, 0.568, -0.277], [s * 0.118, 0.791, -0.319], 0.061, ink, 0.057)
    f.beam([s * 0.21, 0.411, -0.045], [s * 0.263, 0.672, 0.021], 0.03, ink, 0.051)
    f.soft(s * 0.258, 0.673, 0.015, 0.075, 0.044, 0.309, black, 0, 0.042)
    f.ball(s * 0.258, 0.685, 0.016, 0.086, 0.041, 0.307, pad, 0, 0.04)
    for (let i = 0; i < 8; i++) {
      const at = (t) => [
        s * 0.225 * (1 - t),
        0.794 + 0.05 * t * t,
        -0.29 + 0.064 * Math.sqrt(2 * t - t * t),
      ]
      f.rod(at(i / 8), at((i + 1) / 8), 0.006, ink)
    }
  }
  f.block(0, -0.058, 0.542, 0.57, 0.974)
  f.shade(0, 0, 0.512, 0.533, 0.29)
}

export function strings(f, w, d, H) {
  const g = frame(f.model, 0, 0, 0, 0, f.room)
  returnPanel(g)
  const x = lessonMullion
  desk(g.at(x + 1.002, -8.28))
  const student = g.at(x - 0.613, -8.044, 1.604)
  rehearsalChair(student)
  taskChair(g.at(x + 0.923, -7.356, -1.803))
  travelCase(g.at(17.663, -7.288, 0.303))
  // Reflected sled legs on the left of the second photo suggest glass
  // beside the door. Only the near edge of its frame is visible.
  const glass = g.at(17.242, -7.274, half - 0.055)
  glass.box(0, 1.052, 0.018, 0.561, 1.798, 0.036, 'metal #aeb4b1')
  glass.mirror(0, 1.052, 0.038, 0.531, 1.77)
  stand(g.at(x + 0.0084, -8.1324, -1.1677), 0.8334, 'folder', -0.735)
  sideWall(g)
  lineLight(f, 1.721, H, 0.101)
  g.target(17.611, -6.216, 2.537, 0.437)
}
