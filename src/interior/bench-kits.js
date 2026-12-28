import { CatmullRomCurve3, Vector3 } from 'three'
import { half, seed } from './model.js'
import { ink, graphite, steel } from './furniture.js'

const alloy = 'metal #d1d6d8'
const stone = 'metal #737a80'
const green = 'glaze #336f60'
const belt = 'rubber #173b35'
const bolt = 'metal #515861'
const dark = 'rubber #252626'

// Each piece of channel has punched square holes, a rolled lip
// on each edge and the same fastening pitch as the next piece.
function rail(t, x, y, z, r = 0, n = 1, flip = 1) {
  const length = 0.156 * n
  const c = Math.cos(r),
    s = Math.sin(r)
  for (let k = 0; k < n; k++) {
    const u = (k - (n - 1) / 2) * 0.156
    t.channel(x + u * c, y + u * s, z, 0.156, 0.039, 0.0023, alloy, 0, 0, r)
  }
  for (const sign of [-1, 1]) {
    t.box(
      x - 0.0185 * s * sign,
      y + 0.0185 * c * sign,
      z - flip * 0.009,
      length,
      0.002,
      0.02,
      alloy,
      0,
      0,
      r,
    )
  }
}

function axle(t, x, y, z, d, length, mat = alloy) {
  t.cylinder(x, y, z, d, length, d, mat, 0, half)
}

function hub(t, x, y, z, r) {
  t.gear(x, y, z, r, r, 0.021, green)
  for (const s of [-1, 1]) {
    const u = z + s * 0.012
    axle(t, x, y, u, 0.034, 0.004, 'metal #35665b')
    axle(t, x, y, z + s * 0.016, 0.015, 0.006, bolt)
  }
}

function tracks(q) {
  // One continuous strip around the pair of sprockets, with a
  // raised tread on the outside of each link.
  const r = 0.062
  const rise = 0.128
  for (const sign of [-1, 1]) {
    const y = 0.068 + (sign > 0 ? rise : 0)
    hub(q, 0, y, 0, 0.119)
    axle(q, 0, y, -0.066, 0.011, 0.16, bolt)
    const center = sign > 0 ? 0 : Math.PI
    for (let j = 0; j < 15; j++) {
      const a = center + (Math.PI * (j + 0.5)) / 15
      const c = Math.cos(a),
        s = Math.sin(a)
      q.box(c * r, y + s * r, 0, 0.007, 0.014, 0.025, belt, 0, 0, a)
      q.box(c * 0.065, y + s * 0.065, 0, 0.005, 0.007, 0.032, green, 0, 0, a)
    }
    q.box(sign * r, 0.132, 0, 0.007, rise, 0.025, belt)
    for (let i = 0; i < 10; i++) q.box(sign * 0.065, 0.074 + 0.013 * i, 0, 0.005, 0.006, 0.032, green)
  }
  for (const s of [-1, 1]) {
    const x = s * 0.051
    rail(q, x, 0.163, -0.057, half)
    q.box(x, 0.176, -0.082, 0.027, 0.209, 0.043, stone)
    q.cylinder(x, 0.047, -0.097, 0.091, 0.021, 0.091, dark, 0, 0, half)
  }
  q.soft(0, 0.094, -0.11, 0.132, 0.061, 0.151, ink)
  q.soft(0, 0.038, -0.012, 0.05, 0.075, 0.024, belt)
  q.soft(0, 0.26, -0.101, 0.077, 0.038, 0.128, graphite)
  q.box(0, 0.278, -0.086, 0.067, 0.006, 0.081, stone)
  q.box(0.048, 0.263, -0.125, 0.03, 0.081, 0.036, steel)
  rail(q, 0, 0.24, -0.121)
}

function inclined(q) {
  // Back-to-back sloping channels join two rails resting on
  // the bench. The nearer brace leaves the gearing exposed.
  for (const s of [-1, 1]) {
    rail(q, 0.017, 0.057, s * 0.053, -0.51, 1, s)
    rail(q, 0, 0.099, s * 0.061, -0.553, 2, s)
    q.rod([-0.124, 0.18, s * 0.052], [-0.139, 0.079, s * 0.052], 0.008, alloy)
    q.rod([-0.139, 0.079, s * 0.052], [-0.062, 0.11, s * 0.052], 0.008, alloy)
    axle(q, -0.123, 0.178, s * 0.057, 0.009, 0.025)
  }
  q.rod([-0.139, 0.079, -0.052], [-0.139, 0.079, 0.052], 0.008, alloy)
  q.rod([-0.126, 0.18, -0.061], [-0.126, 0.18, 0.061], 0.008, alloy)
  for (const z of [-0.023, 0.023]) {
    hub(q, -0.029, 0.056, z, 0.109)
    hub(q, -0.077, 0.024, z, 0.044)
  }
  q.box(0.052, 0.087, 0, 0.086, 0.022, 0.116, dark, 0, 0, -0.553)
  q.soft(0.045, 0.101, 0.049, 0.071, 0.022, 0.041, graphite, 0, 0, -0.553)
}
const clear = 'glass #c7d3df'

function organizer(q, side) {
  const rand = seed(25)
  const tray = 'glaze #606f7f'
  const outer = 'glaze #191d22'
  q.soft(0, 0.021, 0, 0.397, 0.042, 0.454, outer)
  // Lift-out cups with a darker bottom under the fittings.
  for (const s of [-1, 1]) {
    q.box(0.195 * s, 0.04, 0, 0.009, 0.021, 0.444, outer)
    q.box(0, 0.04, s * 0.22, 0.39, 0.021, 0.009, outer)
    q.soft(-0.031, 0.042, s * 0.229, 0.071, 0.021, 0.035, tray)
    q.box(-0.031, 0.031, s * 0.248, 0.066, 0.031, 0.006, tray)
  }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++) {
      const x = (i - 1) * 0.124,
        z = (j - 1.5) * 0.104
      const left = i === 0 && j >= 2
      const p = q.at(x, z)
      const shell = left ? outer : tray
      p.box(0, 0.042, 0, 0.119, 0.004, 0.1, left ? '#161b1d' : '#404a54')
      for (const s of [-1, 1]) {
        p.box(0.059 * s, 0.052, 0, 0.004, 0.019, 0.101, shell)
        p.box(0, 0.052, 0.049 * s, 0.119, 0.019, 0.004, shell)
      }
      const count = side < 0 ? (i === 1 && j === 1 ? 4 : 0) : left || (!i && !j) ? 0 : 5
      for (let k = 0; k < count; k++) {
        const u = ((k % 3) - 1) * 0.032 + rand() * 0.011
        const v = (k < 3 ? -0.017 : 0.012) + rand() * 0.008
        const screw = j === 3 || k === 4
        const color = screw ? stone : outer
        p.cyl(u, 0.053, v, 0.023, 0.018, color)
        if (screw) p.cyl(u, 0.064, v, 0.01, 0.01, alloy)
        else p.cyl(u, 0.062, v, 0.013, 0.001, '#070a0d')
      }
    }
  // Two hinges, an open transparent lid and the ribs that keep
  // the contents in their own compartments when it closes.
  for (const z of [-1, 1]) {
    axle(q, side * 0.207, 0.046, z * 0.138, 0.014, 0.082, stone)
    q.box(side * 0.201, 0.043, z * 0.138, 0.019, 0.011, 0.034, ink)
  }
  const lid = q.at(side * 0.403, 0, 0, 0.0238)
  const r = -side * 0.099
  lid.box(0, 0, 0, 0.39, 0.004, 0.443, clear, 0, 0, r)
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.064
    const y = x * r + 0.008
    lid.box(x, y, 0, 0.006, 0.016, 0.439, clear, 0, 0, r)
    if (i % 2) lid.box(x, y + 0.009, 0, 0.007, 0.002, 0.444, clear, 0, 0, r)
  }
  for (const s of [-1, 1]) {
    lid.box(0, 0.008, s * 0.219, 0.39, 0.015, 0.006, clear, 0, 0, r)
    lid.box(0, 0.016, s * 0.219, 0.39, 0.002, 0.008, clear, 0, 0, r)
  }
}

function lead(t, pts, color = ink, d = 0.004) {
  // Catmull-Rom through the bends of a loose jumper cable.
  const curve = new CatmullRomCurve3(pts.map((p) => new Vector3(...p)))
  const parts = curve.getPoints(pts.length * 2)
  for (let i = 1; i < parts.length; i++) t.rod(parts[i - 1].toArray(), parts[i].toArray(), d, color)
}

function looseParts(t) {
  const driver = t.at(2.012, 14.925, -1.15)
  driver.rod([-0.123, 0.014, 0], [-0.034, 0.014, 0], 0.03, ink)
  for (const s of [-1, 1]) {
    driver.rod([-0.115, 0.025, s * 0.008], [-0.051, 0.025, s * 0.008], 0.007, '#dbb01f')
    driver.rod([-0.115, 0.014, s * 0.013], [-0.051, 0.014, s * 0.013], 0.006, '#dbb01f')
  }
  driver.rod([-0.049, 0.014, 0], [-0.023, 0.014, 0], 0.022, '#ebbd25')
  driver.rod([-0.021, 0.014, 0], [0.114, 0.011, 0], 0.008, alloy)
  const card = t.at(1.782, 14.111, -0.152)
  card.box(0, 0.022, 0, 0.224, 0.044, 0.137, '#d2b180')
  card.box(-0.108, 0.022, 0, 0.011, 0.046, 0.139, '#ac4938')
  const q = t.at(1.551, 14.18, -0.381)
  q.channel(0, 0.002, 0, 0.264, 0.064, 0.003, alloy, 0, half)
  for (const s of [-1, 1]) q.box(0, 0.008, s * 0.032, 0.262, 0.014, 0.002, alloy)
  rail(t.at(1.576, 13.967, -1.452), 0, 0.0195, 0)
  // The wire from the test controller loops over the edge of the
  // open bin and back down to the small motor.
  lead(
    t,
    [
      [1.966, 0.096, 15.242],
      [1.981, 0.164, 15.249],
      [2.098, 0.164, 15.211],
      [2.149, 0.052, 15.22],
      [2.243, 0.032, 15.214],
      [2.316, 0.074, 15.114],
    ],
    dark,
    0.005,
  )
  lead(t, [
    [1.83, 0.055, 14.61],
    [1.866, 0.062, 14.639],
    [1.954, 0.018, 14.686],
    [2.029, 0.005, 14.766],
    [2.033, 0.012, 14.909],
    [2.097, 0.008, 15.015],
    [2.273, 0.053, 15.035],
  ])
  lead(t, [
    [2.315, 0.067, 14.737],
    [2.296, 0.026, 14.672],
    [2.173, 0.005, 14.691],
    [2.096, 0.008, 14.737],
    [1.98, 0.012, 14.746],
    [1.918, 0.055, 14.678],
    [1.867, 0.026, 14.662],
  ])
  const port = t.at(2.196, 15.615, -1.146)
  port.soft(0, 0.026, 0, 0.146, 0.052, 0.114, ink)
  port.soft(0, 0.049, 0, 0.135, 0.016, 0.099, steel)
  for (let j = -3; j <= 3; j++) port.box(0.017 * j, 0.029, 0.057, 0.013, 0.018, 0.003, stone)
  lead(
    port,
    [
      [0, 0.023, -0.053],
      [0.006, 0.029, -0.089],
      [-0.166, 0.01, -0.114],
      [-0.127, 0.007, -0.068],
      [-0.08, 0.028, -0.027],
    ],
    ink,
    0.006,
  )
}

function driveWheel(q, roller) {
  q.cylinder(0, 0.055, 0, 0.11, 0.032, 0.11, roller ? dark : belt, 0, 0, half)
  for (const s of [-1, 1]) {
    const shade = roller ? steel : green
    q.cylinder(s * 0.016, 0.055, 0, 0.079, 0.004, 0.079, shade, 0, 0, half)
    q.cylinder(s * 0.021, 0.055, 0, 0.035, 0.011, 0.035, bolt, 0, 0, half)
    q.cylinder(s * 0.027, 0.055, 0, 0.014, 0.003, 0.014, alloy, 0, 0, half)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    const y = 0.055 + 0.05 * Math.cos(a),
      z = 0.05 * Math.sin(a)
    if (roller) {
      q.cylinder(0, y, z, 0.01, 0.034, 0.01, '#a69f8a', 0, a, 1.12)
    } else q.box(0, y, z, 0.035, 0.009, 0.014, 'rubber #2e4e43', 0, a)
  }
}
function chassis(t, short) {
  const track = short ? 0.154 : 0.2
  for (const s of [-1, 1]) {
    rail(t, 0, 0.055, s * 0.078, 0, 2, s)
    if (short) rail(t, 0, 0.096, s * 0.078, 0, 2, s)
    t.box(0.136 * s, 0.069, 0, 0.021, 0.016, 0.166, alloy)
    for (const v of [-1, 1]) {
      driveWheel(t.at(track * s, v * 0.093), short)
      t.cylinder((track - 0.044) * s, 0.055, v * 0.093, 0.013, 0.099, 0.013, bolt, 0, 0, half)
    }
  }
  t.box(0, 0.047, 0, 0.287, 0.012, 0.134, stone)
  for (const s of [-1, 1]) {
    t.soft(0.073 * s, 0.072, 0, 0.074, 0.04, 0.087, dark)
    t.box(0.073 * s, 0.091, 0, 0.059, 0.006, 0.082, graphite)
  }
  const pack = t.at(0.069, -0.012)
  pack.soft(0, 0.111, 0, 0.086, 0.037, 0.079, short ? '#3577ac' : '#d7e4e1')
  for (let i = -2; i <= 2; i++) pack.box(0.014 * i, 0.115, 0.039, 0.009, 0.011, 0.005, stone)
  lead(t, [
    [0.041, 0.121, 0.018],
    [0.03, 0.139, 0.026],
    [-0.064, 0.152, -0.013],
    [-0.076, 0.091, 0.011],
  ])
  lead(
    t,
    [
      [0.08, 0.111, 0.03],
      [0.074, 0.151, 0.039],
      [-0.009, 0.174, 0.026],
      [-0.074, 0.152, 0.025],
      [-0.058, 0.091, 0.012],
    ],
    dark,
    0.003,
  )
}
function controller(t) {
  t.soft(0, 0.016, 0, 0.157, 0.032, 0.122, ink)
  t.soft(0, 0.032, 0, 0.137, 0.009, 0.097, stone)
  t.box(0, 0.037, 0, 0.118, 0.003, 0.081, 'glaze #323f52')
  for (let i = -3; i <= 3; i++) t.box(0.018 * i, 0.018, 0.061, 0.012, 0.008, 0.003, graphite)
  t.box(0.079, 0.016, 0.023, 0.005, 0.007, 0.022, '#a33020')
}

function notebook(q) {
  q.soft(0, 0.008, 0, 0.215, 0.016, 0.246, ink)
  q.box(0, 0.008, 0, 0.213, 0.009, 0.249, '#d2cebb')
  q.panel(
    0,
    0.0163,
    0,
    0.21,
    0.24,
    'robotics-log',
    (g, w, h) => {
      g.fillStyle = '#20262d'
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#e2e2d9'
      g.font = 'bold ' + 0.108 * w + 'px sans-serif'
      g.fillText('Engineering', 0.117 * w, 0.283 * h)
      g.fillText('notebook', 0.117 * w, 0.381 * h)
      g.fillRect(0.118 * w, 0.445 * h, 0.692 * w, 0.008 * h)
      g.fillStyle = '#bb7845'
      g.fillRect(0.12 * w, 0.74 * h, 0.064 * w, 0.053 * h)
    },
    0,
    -half,
  )
  for (let i = -4; i <= 4; i++) q.cylinder(-0.102, 0.012, i * 0.024, 0.016, 0.006, 0.016, bolt, 0, half)
}

function spareParts(t) {
  notebook(t.at(1.234, 14.5, -1.396))
  const bag = t.at(1.321, 14.727, -0.728)
  bag.soft(0, 0.016, 0, 0.094, 0.03, 0.122, clear)
  bag.box(0, 0.03, -0.061, 0.101, 0.016, 0.005, '#35795d', 0, 0.29)
  for (let i = 0; i < 6; i++) {
    const x = (i % 3) * 0.023 - 0.023,
      z = i < 3 ? -0.024 : 0.017
    bag.cyl(x, 0.008, z, 0.019, 0.016, steel)
    bag.cyl(x, 0.016, z, 0.009, 0.002, bolt)
  }
  for (const [x, z] of [
    [1.274, 14.255],
    [1.289, 14.241],
    [1.64, 14.073],
    [1.783, 14.24],
    [1.532, 14.252],
  ]) {
    t.cyl(x, 0.005, z, 0.012, 0.01, stone)
    t.cyl(x, 0.01, z, 0.006, 0.002, ink)
  }
  const tape = t.at(2.163, 14.711)
  tape.cyl(0, 0.006, 0, 0.056, 0.012, 'glaze #e2b43d')
  tape.cyl(0, 0.012, 0, 0.033, 0.004, alloy)
  tape.cyl(0, 0.015, 0, 0.017, 0.004, '#a5aeb2')
  tape.box(-0.033, 0.01, 0.006, 0.059, 0.009, 0.033, clear, -0.103)
}

export function machines(t) {
  spareParts(t)
  chassis(t.at(2.35, 13.27, -0.367), false)
  chassis(t.at(1.995, 12.962, -0.604), true)
  controller(t.at(2.025, 13.404, -0.348))
  organizer(t.at(1.641, 14.525, -1.374), 1)
  organizer(t.at(2.035, 13.796, 0.04), -1)
  looseParts(t)
  tracks(t.at(2.272, 14.751, -0.847))
  const wheel = t.at(2.218, 14.84, 0.187)
  wheel.gear(0, 0.012, 0, 0.098, 0.098, 0.023, green, 0, half)
  wheel.cyl(0, 0.022, 0, 0.021, 0.006, stone)
  inclined(t.at(2.303, 15.097, -1.022))
}

// A second project in the computing room follows the tracked vehicle,
// white control brick and blue balloon on the September report cover.
export function crawler(t) {
  const body = '#d6dad6',
    accent = '#ba3e29'
  for (const s of [-1, 1]) {
    const x = 0.097 * s
    const a = t.at(x, 0, half * s)
    a.soft(0, 0.037, 0, 0.224, 0.071, 0.042, dark)
    a.box(0, 0.038, 0.023, 0.152, 0.031, 0.004, graphite)
    for (const u of [-1, 1]) {
      axle(a, u * 0.082, 0.037, 0.021, 0.066, 0.008, bolt)
      axle(a, u * 0.082, 0.037, 0.026, 0.042, 0.003, body)
      axle(a, u * 0.082, 0.037, 0.028, 0.014, 0.004, stone)
      t.cylinder(s * 0.066, 0.037, u * 0.082, 0.034, 0.06, 0.034, steel, 0, 0, half)
    }
    for (let i = -5; i <= 5; i++) {
      a.box(i * 0.018, 0.071, 0, 0.011, 0.008, 0.047, graphite)
      a.box(i * 0.018, 0.004, 0, 0.011, 0.008, 0.047, graphite)
    }
    t.box(0.071 * s, 0.129, -0.028, 0.012, 0.143, 0.016, body)
    t.box(0.071 * s, 0.111, -0.028, 0.014, 0.016, 0.018, accent)
    t.rod([0.071 * s, 0.097, -0.104], [0.071 * s, 0.183, -0.028], 0.008, steel)
    t.box(0.076 * s, 0.183, -0.033, 0.012, 0.023, 0.018, stone)
    t.box(0.073 * s, 0.055, 0, 0.014, 0.032, 0.204, body)
    t.box(0.05 * s, 0.048, 0.108, 0.016, 0.022, 0.036, body)
    t.box(0.05 * s, 0.037, 0.121, 0.014, 0.018, 0.009, accent)
    lead(
      t,
      [
        [s * 0.037, 0.083, 0.081],
        [s * 0.056, 0.127, 0.058],
        [s * 0.074, 0.143, -0.006],
        [s * 0.062, 0.112, -0.085],
        [s * 0.041, 0.089, -0.067],
      ],
      dark,
      0.006,
    )
  }
  t.box(0, 0.048, 0, 0.137, 0.033, 0.206, graphite)
  t.soft(0, 0.074, 0.008, 0.119, 0.043, 0.145, body)
  t.box(0, 0.097, 0.038, 0.084, 0.006, 0.061, ink)
  t.box(0, 0.1, 0.038, 0.062, 0.002, 0.045, 'glaze #80918d')
  t.box(0, 0.074, 0.081, 0.087, 0.023, 0.002, ink)
  for (let i = -1; i <= 1; i++) t.box(0.025 * i, 0.074, 0.083, 0.004, 0.024, 0.002, body)
  for (const [x, z] of [
    [0, 0],
    [-1, 0],
    [1, 0],
    [0, 1],
    [0, -1],
  ]) {
    t.box(0.016 * x, 0.097, -0.031 + 0.016 * z, 0.015, 0.006, 0.015, x || z ? graphite : accent)
  }
  t.box(0, 0.174, -0.03, 0.136, 0.014, 0.015, body)
  t.box(0, 0.115, -0.079, 0.069, 0.033, 0.061, stone)
  t.rod([0, 0.103, -0.087], [0, 0.208, -0.087], 0.01, steel)
}

export function balloon(t) {
  const blue = 'glaze #267bcd'
  t.rod([0, 0.004, 0], [0.019, 0.196, 0], 0.0023, graphite)
  t.cyl(0, 0.009, 0, 0.028, 0.018, steel)
  t.ball(0.025, 0.343, 0, 0.253, 0.307, 0.251, blue, 0, 0, 0.101)
  t.cyl(0.018, 0.191, 0, 0.019, 0.016, blue)
}
