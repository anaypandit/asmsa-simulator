import { footprint, ring, main, wing, alcove, turret, porch, eaves, wingEaves } from './district-sites.js'
import { trim, lap, block, boarded, historic } from './district-house-mesh.js'

// The conical roofs have different centres and profiles. Both appear
// in the 2025 flight lines, including the smaller rear one facing CIC.
// The 2013 public façade photo and August 2026 street view inform the
// porch shape and white millwork. Window spacing on the rear elevations
// is approximate. The scan resolves walls and rails, not every opening.
const paint = '#d9dad4',
  bright = '#efefe9',
  dark = '#38473f',
  base = '#8b8280'
const level = -8.32
const at = (loop, h) => loop.map((p) => [...p, h])
function cupola({ shell, slope, roof, post }) {
  // Flared square skirt below the open octagonal lantern.
  const oct = (r) => ring(0, 0, r, 8)
  const square = (a, b) => [
    [a, b],
    [a, -b],
    [b, -a],
    [-b, -a],
    [-a, -b],
    [-a, b],
    [-b, a],
    [b, a],
  ]
  const eave = square(2.13, 2.03),
    roll = square(1.681, 1.514),
    neck = oct(1.531)
  shell(eave, 0.133, 0.281, bright)
  roof(at(eave, 0.133), paint, trim, true)
  slope(eave, roll, 0.281, 0.921, dark)
  slope(roll, neck, 0.921, 1.763, dark)
  shell(oct(1.564), 1.708, 1.94, bright, trim, true)
  for (const [x, z] of oct(1.289)) {
    post(x, z, 0.11, 0.11, 1.94, 3.24, bright)
    post(x, z, 0.159, 0.159, 1.94, 2.14, paint)
    post(x, z, 0.202, 0.202, 3.07, 3.226, bright)
  }
  const rim = oct(1.82)
  shell(oct(1.57), 3.21, 3.386, bright)
  roof(at(oct(1.57), 3.21), '#bed4c4', trim, true)
  shell(rim, 3.378, 3.471, bright)
  roof(at(rim, 3.378), paint, trim, true)
  // Peak at 212.09 m NAVD88 in the returns. A wider lower flare
  // eases into a steep upper pitch, with only a small tip above it.
  slope(rim, oct(1.33), 3.471, 3.7, dark)
  slope(oct(1.33), oct(0.93), 3.7, 4.24, dark)
  slope(oct(0.93), oct(0.126), 4.24, 6.09, dark)
  shell(oct(0.13), 6.09, 6.183, bright)
  slope(oct(0.13), [[0, 0]], 6.183, 6.246, bright, trim)
}

function portico({ wall, box, post, slope, shell, roof, panel, shadow }) {
  const eave = porch
  const floor = eave.map(([u, v]) => [u * 0.957, v * 0.958])
  const deck = eave.map(([u, v]) => [u * 0.37, v * 0.723])
  shadow(floor)
  shell(floor, -11.6, level, '#a8a7a0', lap, true)
  shell(
    floor.map(([x, z]) => [x * 1.009, z * 1.008]),
    level - 0.219,
    level - 0.017,
    paint,
    trim,
    true,
  )
  shell(floor, level, level + 0.072, base, trim, true)
  shell(eave, -4.81, -4.594, bright)
  roof(at(eave, -4.81), '#797d72', trim, true)
  slope(eave, deck, -4.594, -4.252, '#59605a')
  roof(at(deck, -4.252), '#59605a')
  for (let i = 1; i < floor.length - 1; i++) {
    const a = floor[i],
      b = floor[i + 1]
    if (i !== 5 && i !== 8) {
      const u = a[0] - 0.165,
        v = a[1] * 0.969
      post(u, v, 0.135, 0.135, level, -4.78, bright)
      post(u, v, 0.222, 0.222, level, -7.267, paint, trim, true)
      post(u, v, 0.235, 0.235, -5.29, -4.786, bright)
    }
    if (i === 6) continue
    const p = a.map((t) => t * 0.974),
      q = b.map((t) => t * 0.974)
    wall(p, q, -7.49, -7.398, bright)
    wall(p, q, -8.11, -8.044, paint)
    wall(p, q, -5.339, -5.261, paint)
    const n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 0.217)
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n
      const f = (s) => p.map((v, k) => v + (q[k] - v) * s)
      wall(f(t - 0.156 / n), f(t + 0.156 / n), -8.044, -7.49, paint)
      if (j % 2 === 0) wall(f(t - 0.149 / n), f(t + 0.149 / n), -5.261, -4.8, paint)
    }
  }
  // Projecting central pediment and stairs over the rising bank.
  box(4.64, 5.891, -1.71, 1.71, -5.306, -4.617, bright)
  wall([5.9, 1.79], [5.9, 0], -4.66, -4.66, bright, trim, -3.965)
  wall([5.9, 0], [5.9, -1.79], -4.66, -3.965, bright, trim, -4.66)
  wall([5.914, 1.31], [5.914, 0], -4.583, -4.583, '#d4d5d2', trim, -4.061)
  wall([5.914, 0], [5.914, -1.31], -4.583, -4.061, '#d4d5d2', trim, -4.583)
  box(5.694, 5.959, -1.791, 1.791, -4.733, -4.636, paint, trim, true)
  for (const sign of [-1, 1]) {
    roof(
      [
        [1.72, 0, -3.926],
        [5.98, 0, -3.926],
        [5.98, sign * 1.867, -4.703],
        [1.72, sign * 1.867, -4.703],
      ],
      dark,
    )
    post(5.308, sign * 1.245, 0.149, 0.149, level, -5.269, bright)
    post(5.308, sign * 1.245, 0.237, 0.237, level, -7.299, paint, trim, true)
  }
  for (let i = 0; i < 16; i++) {
    const u = 5.43 + 0.245 * i,
      top = level - 0.19 * i - 0.063
    wall([u + 0.251, 1.223], [u + 0.251, -1.223], top - 0.21, top, base)
    roof(at(footprint(u, u + 0.251, -1.223, 1.223), top), '#8b8880', trim)
  }
  for (const sign of [-1, 1]) {
    const v = sign * 1.31
    for (const outward of [-1, 1]) {
      const z = v + outward * 0.079
      const a = [5.36, z],
        b = [9.285, z]
      wall(
        outward > 0 ? a : b,
        outward > 0 ? b : a,
        -11.85,
        outward > 0 ? -7.54 : -10.61,
        paint,
        trim,
        outward > 0 ? -10.61 : -7.54,
      )
    }
    roof(
      [
        [5.36, v - 0.079, -7.54],
        [9.285, v - 0.079, -10.61],
        [9.285, v + 0.079, -10.61],
        [5.36, v + 0.079, -7.54],
      ],
      bright,
      trim,
    )
    post(9.252, v, 0.398, 0.419, -11.85, -10.352, bright, trim, true)
    post(9.252, v, 0.459, 0.48, -10.401, -10.325, paint, trim, true)
  }
  panel(1.841, 0, 1, 0, 1.51, level, -5.214, '#afa999', historic, 0.057)
}

export function whittington(house) {
  const { shadow, shell, wall, roof, slope, panel } = house
  const body = (loop, top = -0.941) => {
    shadow(loop)
    shell(loop, -11.27, level, base, block)
    shell(loop, level, top, paint, lap)
  }
  const hip = (lower, upper, eave, peak) => {
    shell(lower, eave - 0.169, eave, bright)
    roof(at(lower, eave - 0.169), '#b8b9ae', trim, true)
    slope(lower, upper, eave, peak, dark)
    roof(at(upper, peak), dark)
  }
  body(main)
  body(wing, -0.925)
  body(footprint(-17.01, -11.31, 1.93, 6.966), -0.894)
  body(alcove, -4.41)
  body(footprint(-4.61, -1.235, 6.621, 8.341), -4.46)
  for (const [loop, y] of [
    [footprint(-7.7, -5.512, -9.63, -6.92), -4.387],
    [footprint(-4.86, -1.091, 6.583, 8.662), -4.412],
  ])
    shell(loop, y - 0.17, y, bright, trim, true)
  hip(eaves, footprint(-10.299, -3.54, -3.714, 2.147), -0.959, 3.014)
  hip(wingEaves, footprint(-15.014, -7.578, -5.81, -5.702), -0.935, 2.763)
  roof(
    [
      [-10.826, -5.702, 2.763],
      [-7.578, -5.702, 2.763],
      [-7.578, -3.714, 3.014],
      [-10.299, -3.714, 3.014],
    ],
    dark,
  )
  wall([-7.578, -3.714], [-7.578, -5.702], 0.79, 3.014, paint, lap, 2.763)
  wall([-10.826, -5.702], [-10.299, -3.714], 0.79, 2.763, paint, lap, 3.014)
  // Low shed dormer above the side facing campus.
  house.box(-14.47, -12.89, -9.436, -7.381, -0.949, 0.805, paint, lap)
  roof(
    [
      [-14.61, -9.591, 0.831],
      [-12.743, -9.591, 0.831],
      [-12.743, -7.212, 1.55],
      [-14.61, -7.212, 1.55],
    ],
    dark,
  )
  wall([-14.47, -9.436], [-14.47, -7.381], 0.805, 0.877, paint, lap, 1.498)
  wall([-12.89, -7.381], [-12.89, -9.436], 0.805, 1.498, paint, lap, 0.877)
  wall([-12.89, -9.436], [-14.47, -9.436], 0.805, 0.877, paint)
  panel(-13.68, -9.436, 0, -1, 1.206, -0.295, 0.664, bright, historic)
  hip(footprint(-17.49, -11.08, 1.52, 7.434), footprint(-14.442, -12.614, 4.387, 4.506), -0.896, 1.184)
  // Steep street-facing ridge runs right to both gables. The shallower
  // rear hips turn into it below the top deck.
  for (const sign of [-1, 1]) {
    const x = sign > 0 ? -0.64 : -6.423
    const v = sign > 0 ? 6.94 : -7.06
    const l = sign > 0 ? -6.423 : -0.64,
      r = sign > 0 ? -0.64 : -6.423
    roof(
      [
        [x, -7.552, -0.968],
        [x, 7.427, -0.968],
        [-3.513, 7.427, 2.974],
        [-3.513, -7.552, 2.974],
      ],
      dark,
    )
    wall([l, v], [-3.513, v], -0.941, -0.941, paint, lap, 2.974)
    wall([-3.513, v], [r, v], -0.941, 2.974, paint, lap, -0.941)
    const edge = sign > 0 ? 7.427 : -7.552
    for (const [a, b, ya, yb] of [
      [l, -3.513, -0.968, 2.974],
      [-3.513, r, 2.974, -0.968],
    ]) {
      house.fascia([a, edge, ya], [b, edge, yb], 0.123, bright)
      roof(
        [
          [a, edge, ya - 0.123],
          [b, edge, yb - 0.123],
          [b, v, yb - 0.123],
          [a, v, ya - 0.123],
        ],
        '#b9bcb5',
        trim,
        true,
      )
    }
  }
  body(turret(1.9), 1.06)
  shell(turret(2.036), 0.791, 1.08, bright)
  roof(at(turret(2.251), 1.013), paint, trim, true)
  shell(turret(2.251), 1.013, 1.096, bright)
  slope(turret(2.251), turret(1.862), 1.096, 1.324, dark)
  slope(turret(1.862), turret(1.3), 1.324, 3.012, dark)
  slope(turret(1.3), [[-8.9, -9.25]], 3.012, 4.132, dark)
  body(footprint(-2.13, 1.841, -1.827, 1.827), 0.264)
  cupola(house)
  const narrow = (u, v, nx, nz, h, w = 1.106, pane = historic) => {
    panel(u, v, nx, nz, w, h - 1.147, h + 1.147, bright, pane, 0.053)
    const sill = h - 1.121
    panel(u, v, nx, nz, w + 0.082, sill - 0.084, sill, bright, trim, 0.11)
    panel(u, v, nx, nz, w + 0.127, h + 1.108, h + 1.223, bright, trim, 0.097)
    const ledge = (sign, d) => [
      u + nx * d + (sign * nz * (w + 0.082)) / 2,
      v + nz * d - (sign * nx * (w + 0.082)) / 2,
      sill,
    ]
    roof([ledge(-1, 0), ledge(1, 0), ledge(1, 0.11), ledge(-1, 0.11)], paint, trim)
  }
  for (const y of [-6.382, -2.683]) {
    for (const u of [-17.2, -14.427, -11.986]) narrow(u, -9.46, 0, -1, y)
    for (const v of [-8.32, -5.79, -3.115]) narrow(-18.7, v, -1, 0, y)
    for (const u of [-15.49, -12.64, -9.64, -6.76]) narrow(u, 6.966, 0, 1, y)
    for (const v of [3.22, 5.811]) narrow(-17.01, v, -1, 0, y)
    for (const u of [-4.389, -2.363]) narrow(u, -7.06, 0, -1, y)
    if (y < -4) {
      narrow(-3.716, 8.341, 0, 1, y)
      narrow(-2.076, 8.341, 0, 1, y)
      narrow(-5.74, -8.342, 1, 0, y, 0.84)
    } else for (const u of [-4.71, -2.201]) narrow(u, 6.94, 0, 1, y)
    for (const sign of [-1, 1])
      for (const u of [2.708, 5.291]) {
        narrow(-1.19, sign * u, 1, 0, y, 1.112, y < -4 ? boarded : historic)
      }
    const arr = turret(1.917)
    for (const i of [1, 3, 5]) {
      const [x, z] = arr[i],
        [u, v] = arr[i + 1],
        a = (i * Math.PI) / 8
      panel(
        (u + x) / 2,
        (v + z) / 2,
        Math.cos(a),
        -Math.sin(a),
        0.728,
        y - 1.028,
        y + 1.054,
        bright,
        historic,
      )
    }
  }
  shell(turret(1.964), -4.122, -3.995, bright)
  for (const [p, q] of [
    [
      [-10.57, -9.492],
      [-18.731, -9.492],
    ],
    [
      [-18.731, -9.49],
      [-18.731, -1.9],
    ],
    [
      [-1.16, -7.089],
      [-7.13, -7.089],
    ],
  ]) {
    wall(p, q, -4.119, -3.998, bright)
  }
  for (const v of [-0.453, 0.453]) narrow(1.841, v, 1, 0, -2.044, 0.876)
  portico(house)
}
