// The 2024 lower-level sketch and 2026 equipment list identify
// broad uses. All cabinets, pipes and fittings are illustrative.
import { half, seed, sequence } from './model.js'
import { steel, ink, paper, book, table, cabinet } from './furniture.js'

const grey = 'metal #787d7e',
  iron = 'metal #4c5150',
  ice = 'metal #b1b8b6',
  jacket = 'metal #dbdbd4',
  sky = 'metal #5f8588',
  red = 'metal #ab614b'

function strip(f, H) {
  for (const x of [-0.428, 0.428]) f.cyl(x, H - 0.12, 0, 0.012, 0.238, iron)
  f.box(0, H - 0.206, 0, 1.339, 0.105, 0.202, jacket)
  for (const s of [-1, 1])
    f.cylinder(0, H - 0.269, s * 0.052, 0.041, 1.211, 0.041, 'glow #f8fcff', 0, 0, half)
  f.light(0, H - 0.313, 0, 4.616, 1.074)
}
function trunk(f, length, size, H) {
  f.box(0, H, 0, length, 0.398, size, ice)
  f.block(0, 0, length, size, H + 0.204, 0, H - 0.219, 'soffit')
  const count = Math.ceil(length / 1.358)
  sequence(-length / 2 + 0.04, length / 2 - 0.04, count + 1, (x) => {
    f.box(x, H, 0, 0.033, 0.431, size + 0.024, grey)
    for (const s of [-1, 1]) f.cyl(x, (3.48 + H) / 2, s * (size / 2 + 0.028), 0.015, 3.48 - H, iron)
  })
}
function pipe(f, length, r, y, color) {
  f.cylinder(0, y, 0, r, length, r, color, 0, 0, half)
  const n = Math.ceil(length / 1.41)
  sequence(-length / 2 + 0.099, length / 2 - 0.099, n, (x) => {
    f.cylinder(x, y, 0, r + 0.031, 0.065, r + 0.031, grey, 0, 0, half)
    f.cyl(x, (3.48 + y) / 2, 0, 0.017, 3.48 - y, steel)
  })
}
function pad(f, w, d) {
  f.box(0, 0.069, 0, w + 0.294, 0.138, d + 0.268, 'sealed #aeaca3')
  f.box(0, 0.147, 0, w + 0.033, 0.086, d + 0.073, iron)
  f.block(0, 0, w + 0.277, d + 0.274, 1.786)
  f.shade(0, 0, w + 0.334, d + 0.361, 0.72)
}
function louver(f, w, h, y, n) {
  f.box(0, y, -0.008, w + 0.051, h + 0.042, 0.031, iron)
  for (let k = 0; k < n; k++)
    f.box(0, y - h / 2 + ((k + 0.5) * h) / n, 0.016, w, (h / n) * 0.56, 0.049, grey, 0, -0.225)
}
function panels(f, width, height, d, count) {
  f.box(0, height / 2 + 0.154, 0, width, height, d, iron)
  for (let i = 0; i < count; i++) {
    const at = f.at(width * ((i + 0.5) / count - 0.5), d / 2)
    at.box(0, height / 2 + 0.153, 0, width / count - 0.018, height - 0.031, 0.061, ice)
    for (const s of [-1, 1])
      at.box((-width / count) * 0.444, height * (0.5 + s * 0.32) + 0.145, 0.04, 0.039, 0.112, 0.029, grey)
    at.box((width / count) * 0.28, 0.995, 0.055, 0.037, 0.218, 0.05, iron)
    at.box((width / count) * 0.28, 0.996, 0.091, 0.028, 0.177, 0.024, steel)
    at.box(0, height + 0.025, 0.037, (width / count) * 0.32, 0.082, 0.008, paper)
    at.box(0, height + 0.038, 0.042, (width / count) * 0.258, 0.023, 0.005, sky)
  }
}
export function heater(f, w, d, h, detail, toHeader, ceiling = 3.48) {
  pad(f, w, d)
  panels(f, w, h, d, 2)
  const face = f.at(0, d / 2 + 0.052)
  louver(face, w * 0.803, 0.181, 0.338, 6)
  for (const s of [-1, 1]) {
    const side = f.at(s * (w / 2 + 0.025), 0, s * half)
    side.box(0, h / 2 + 0.155, 0, d + 0.048, h - 0.062, 0.059, ice)
    louver(side.at(0.098, 0.037), d * 0.593, 0.269, 0.433, 7)
  }
  const q = f.at(0, 0, 0, 0.154 + h)
  q.box(0, 0.012, 0, w + 0.086, 0.069, d + 0.106, grey)
  q.box(0, 0.105, -d * 0.181, w * 0.697, 0.142, d * 0.482, ice)
  q.box(0, 0.203, -d * 0.181, w * 0.638, 0.064, d * 0.418, iron)
  const flue = q.at(0, -d * 0.181)
  const height = ceiling - h - 0.154
  const r = detail ? 0.308 : 0.214
  flue.cyl(0, height / 2 + 0.108, 0, r, height - 0.216, ice)
  for (const y of [0.258, height * 0.57, height - 0.094]) flue.cyl(0, y, 0, r + 0.034, 0.058, grey)
  for (const s of [-1, 1]) {
    const pipe = q.at(s * w * 0.382, d * 0.204)
    const top = 2.748 + s * 0.122 - h - 0.154
    pipe.cyl(0, top / 2, 0, 0.096, top, jacket)
    for (const y of [0.138, top - 0.087]) pipe.cyl(0, y, 0, 0.112, 0.086, steel)
    const end = -(toHeader + s * 0.156 + d * 0.204)
    pipe.rod([0, top, 0], [0, top, end], 0.102, jacket)
    pipe.rod([0, top, end], [0, 3.024 - h - 0.154, end], 0.102, jacket)
    pipe.ball(0, top, 0, 0.109, 0.111, 0.111, jacket)
    pipe.ball(0, top, end, 0.109, 0.111, 0.111, jacket)
    pipe.block(0, end / 2, 0.109, -end, top + 0.054, 0, top - 0.054, 'soffit')
  }
}
export function receiver(f, h, diameter, col, ceiling = 3.48) {
  const r = diameter
  f.cyl(0, 0.083, 0, r + 0.14, 0.166, 'sealed #8a8a84')
  f.cyl(0, 0.191, 0, r - 0.16, 0.217, grey)
  f.cyl(0, h / 2 + 0.164, 0, r, h - 0.348, col)
  f.ball(0, h, 0, r, 0.318, r, col)
  f.cyl(0, (h + ceiling) / 2, 0, 0.127, ceiling - h, steel)
  for (const y of [0.321, h * 0.444, h * 0.814, h - 0.034]) f.cyl(0, y, 0, r + 0.022, 0.043, ice)
  f.box(0, 1.477, r / 2, 0.178, 0.21, 0.028, paper)
  f.block(0, 0, r + 0.087, r + 0.087, h + 0.188)
  f.shade(0, 0, r + 0.255, r + 0.255, 0.621)
}
function post(f, H) {
  f.box(0, H / 2, 0, 0.358, H, 0.354, 'sealed #bfb9aa')
  f.box(0, 0.484, 0, 0.371, 0.968, 0.37, '#dac07b')
  f.box(0, 0.109, 0, 0.419, 0.218, 0.408, iron)
  f.block(0, 0, 0.393, 0.394, H)
  f.shade(0, 0, 0.625, 0.625, 0.58)
}
function plantRoom(f, w, d, H, east) {
  const span = east ? 9.779 : w,
    offset = east ? (span - w) / 2 : 0
  const row = f.at(offset, 0)
  for (const x of [-2.617, 2.617]) for (const z of [-2.293, 2.308]) strip(row.at(x, z), H)
  for (const s of [-1, 1])
    pipe(row.at(0, 3.443 + s * 0.156), span, 0.184, H - 0.456, s === 1 ? jacket : ice)
  trunk(row.at(0, -0.708), span, 0.63, 3.028)
  // The columns follow the shared structural grid on the floor above.
  if (!east) {
    post(f.at(2.355, 0.159), H)
    heater(f.at(-0.81, 0.872, Math.PI), 1.286, 1.568, 1.462, true, 3.443 - 0.872)
    heater(f.at(-3.298, 0.596, Math.PI), 0.963, 1.117, 1.131, false, 3.443 - 0.596)
    for (let k = 0; k < 2; k++) receiver(f.at(-3.808 + 1.443 * k, 3.212), 2.309, 0.879, k ? sky : grey)
    const bench = f.at(-3.694, -3.782)
    cabinet(bench, 2.415, 0.768, 0.937, grey)
    book(bench.at(0.346, 0.082, 0.13, 0.947), 0.261, '#506d71')
    f.target(1.849, -3.562, -0.604, 0.135)
  } else {
    post(f.at(3.228, 0.159), H)
    const box = f.at(-0.364, -2.758)
    pad(box, 4.217, 1.758)
    panels(box, 4.217, 1.742, 1.758, 5)
    trunk(f.at(-0.849, -1.746, half), 2.127, 0.823, 2.503)
    f.box(-0.849, 2.115, -2.462, 0.827, 0.794, 0.621, ice)
    f.box(-0.849, 2.751, -0.734, 0.823, 0.533, 0.371, ice)
    louver(box.at(2.134, 0, half), 1.177, 0.992, 1.021, 17)
    for (let i = 0; i < 3; i++)
      receiver(f.at(-1.834 + 1.301 * i, 3.709), 1.939, 0.798, i === 1 ? red : grey)
    f.target(2.653, 1.811, -2.245, 0.121)
  }
}
function rack(f, n, tech) {
  const span = n * 1.127,
    rnd = seed(f.x + f.z)
  for (let j = 0; j <= n; j++) {
    const x = -span / 2 + 1.127 * j
    for (const s of [-1, 1]) {
      f.box(x, 1.078, 0.309 * s, 0.047, 2.157, 0.041, sky)
      f.box(x, 0.046, 0.31 * s, 0.091, 0.092, 0.092, grey)
    }
  }
  for (let i = 0; i < 5; i++) {
    const y = 0.114 + 0.484 * i
    f.box(0, y, 0, span, 0.038, 0.669, grey)
    f.box(0, y, 0.334, span, 0.049, 0.036, 'metal #bc9664')
    for (let j = 0; j < n; j++) {
      if (rnd() < 0.145 || i === 4) continue
      const q = f.at((j - (n - 1) / 2) * 1.127, 0.017, 0, y + 0.019)
      if (tech && rnd() < 0.58) {
        for (const s of [-1, 1]) {
          const panel = q.at(0.259 * s, 0.039, s * 0.094)
          panel.box(0, 0.019, 0, 0.249, 0.038, 0.164, ink)
          panel.box(0, 0.104, 0, 0.053, 0.179, 0.034, iron)
          panel.box(0, 0.243, 0.029, 0.439, 0.254, 0.039, ink)
          panel.box(0, 0.246, 0.051, 0.419, 0.233, 0.012, '#272c31')
        }
      } else {
        for (const s of [-1, 1]) {
          const part = q.at(0.254 * s, 0, rnd() * 0.123 - 0.062)
          const tint = tech ? '#acb3ae' : rnd() < 0.45 ? '#a88964' : '#c1ab86'
          part.box(0, 0.159, 0, 0.463, 0.318, 0.549, tint)
          part.box(0, 0.291, 0, 0.472, 0.064, 0.558, tint)
          part.box(0, 0.161, 0.276, 0.177, 0.115, 0.003, paper)
          part.box(0, 0.167, 0.278, 0.092, 0.021, 0.004, iron)
        }
      }
    }
  }
  f.block(0, 0, span + 0.047, 0.689, 2.164)
  f.shade(0, 0, span, 0.741, 0.542)
}
function stores(f, w, d, H, tech) {
  if (tech) {
    for (const z of [-2.664, -0.235, 1.946]) {
      rack(f.at(-2.155, z), 5, true)
      rack(f.at(3.559, z, z > 1 ? Math.PI : 0), 3, true)
    }
    for (const x of [-3.497, 0.852, 4.528]) for (const z of [-1.313, 0.969]) strip(f.at(x, z), H)
    strip(f.at(0.151, 4.363), H)
    f.target(0.346, 4.143, -0.344 + Math.PI, 0.131)
  } else {
    rack(f.at(-2.749, -0.145, half), 6, false)
    rack(f.at(-0.398, -0.795, half), 5, false)
    rack(f.at(2.761, 0.954, -half), 3, false)
    for (const x of [-1.619, 1.358]) for (const z of [-2.326, 1.91]) strip(f.at(x, z, half), H)
    f.target(1.383, 3.618, Math.PI + 0.073, 0.163)
  }
}
function air(f, w, d, H) {
  trunk(f.at(0, 0, half), d - 0.185, 0.631, H - 0.326)
  const unit = f.at(0, 4.96, Math.PI)
  pad(unit, 1.25, 2.588)
  panels(unit, 1.25, 2.106, 2.588, 2)
  louver(unit.at(0, 1.347), 0.965, 0.591, 0.666, 11)
  f.box(0, 2.516, 4.658, 0.794, 1.001, 1.115, ice)
  const rear = f.at(0, -5.735)
  pad(rear, 1.193, 1.146)
  panels(rear, 1.193, 2.027, 1.146, 2)
  f.box(0, 2.537, -5.764, 0.652, 0.88, 0.653, ice)
  for (const z of [-3.618, 1.987]) strip(f.at(-0.543, z, half), H)
  f.target(0.035, -3.241, 0.046, 0.127)
}
function utility(f, w, d, H) {
  const back = f.at(0, d / 2 - 0.498, Math.PI)
  panels(back, 3.936, 2.061, 0.646, 5)
  back.block(0, 0, 3.964, 0.705, 2.211)
  for (let i = -4; i <= 4; i++) back.cyl(i * 0.396, (2.205 + H) / 2, -0.037, 0.067, H - 2.205, steel)
  const counter = f.at(w / 2 - 0.517, -0.393, -half)
  table(counter, 3.042, 0.768, 0.841, grey)
  for (const s of [-1, 0, 1])
    counter.box(0.877 * s, 1.023, -0.028, 0.547, 0.363, 0.49, s === 0 ? grey : ice)
  strip(f.at(-0.392, -1.629), H)
  strip(f.at(-0.392, 1.119), H)
  f.target(-1.189, -2.208, 0.258, 0.16)
}
export function plant(f, w, d, H) {
  switch (f.room.id) {
    case 'lower-supply':
      return stores(f, w, d, H, false)
    case 'lower-stores':
      return stores(f, w, d, H, true)
    case 'lower-stock':
      return utility(f, w, d, H)
    case 'lower-air':
      return air(f, w, d, H)
    case 'lower-end': {
      strip(f, H)
      const door = f.at(0.211, d / 2 - 0.124, Math.PI)
      door.box(0, 1.122, 0, 1.197, 2.244, 0.089, iron)
      door.box(0, 1.079, 0.047, 1.064, 2.146, 0.039, sky)
      door.box(0, 0.226, 0.071, 1.03, 0.427, 0.019, steel)
      for (const x of [-0.432, 0.432]) door.box(x, 0.993, 0.107, 0.084, 0.103, 0.087, iron)
      door.box(0, 0.993, 0.149, 0.933, 0.074, 0.062, steel)
      f.target(-0.348, -0.365, 1.159, 0.118)
      return
    }
    default:
      return plantRoom(f, w, d, H, f.room.id === 'lower-work')
  }
}
