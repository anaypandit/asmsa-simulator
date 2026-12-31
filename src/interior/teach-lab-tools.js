import { half, sequence } from './model.js'
import { chalk, graphite, ink, paper, steel } from './furniture.js'

// The two upright outlet boxes, connected leads and transparent pencil
// cup appear together in ASMSA's October 2023 biology photo.
const chrome = 'brushed #c7cacf',
  clear = 'glass #d5eeef'
export function tower(
  f,
  occupied = false,
  compact = false,
  { width = 0.098, height = 0.196, depth = 0.117 } = {},
) {
  const k = height / 0.196
  f.soft(0, height / 2, 0, width, height, depth, chrome)
  for (const s of [-1, 1]) {
    const face = f.at(0, s * (depth / 2 + 0.0005), s > 0 ? 0 : Math.PI)
    face.box(0, 0.102 * k, 0, width - 0.017, 0.172 * k, 0.004, 'metal #beb49a')
    face.box(0, 0.102 * k, 0.004, 0.045, 0.118 * k, 0.012, '#272729')
    if (compact) continue
    for (const b of [-1, 1]) {
      face.box(0, (0.102 + b * 0.075) * k, 0.003, 0.006, 0.006, 0.003, graphite)
      for (const slot of [-1, 1])
        face.box(slot * 0.009, (0.102 + b * 0.029) * k, 0.011, 0.004, 0.012, 0.004, '#101112')
    }
  }
  if (occupied) {
    f.soft(0, 0.132, 0.087, 0.053, 0.046, 0.042, ink)
    const points = [
      [0, 0.132, 0.104],
      [0, 0.128, 0.144],
      [-0.031, 0.092, 0.192],
      [-0.087, 0.011, 0.222],
      [-0.126, 0.004, 0.226],
      [-0.158, 0.004, 0.197],
      [-0.168, 0.004, 0.152],
    ]
    for (let i = 1; i < points.length; i++) f.rod(points[i - 1], points[i], 0.006, ink)
    f.box(-0.165, 0.008, 0.145, 0.029, 0.016, 0.022, graphite)
  }
  f.block(0, 0, width, depth + 0.009, height)
}

export function cooler(f, w, d, h) {
  f.box(0, h * 0.4, 0, w, h * 0.8, d, '#f1f1ed')
  f.box(0, h * 0.9, 0, w + 0.003, h * 0.2, d + 0.002, chalk)
  f.box(0, h * 0.8, 0, w + 0.002, 0.003, d + 0.002, '#c7c9c2')
  f.block(0, 0, w, d, h)
}

// Top of the foreground bench in the 2022 photograph. This short
// chrome turret is distinct from the curved faucets behind the sinks.
export function turret(f) {
  f.cyl(0, 0.009, 0, 0.084, 0.018, chrome)
  f.cyl(0, 0.058, 0, 0.053, 0.106, chrome)
  f.cyl(0, 0.213, 0, 0.029, 0.217, 'metal #946449')
  f.cyl(0, 0.317, 0, 0.042, 0.035, chrome)
  f.cyl(0, 0.339, 0, 0.052, 0.017, graphite)
  for (const s of [-1, 1]) {
    f.rod([0, 0.078, 0], [s * 0.106, 0.078, 0], 0.036, chrome)
    f.rod([s * 0.072, 0.078, 0], [s * 0.116, 0.078, 0], 0.022, 'metal #c4ac72')
    f.cyl(s * 0.065, 0.097, 0, 0.034, 0.035, chrome)
    f.cyl(s * 0.065, 0.119, 0, 0.036, 0.012, ink)
    f.box(s * 0.045, 0.126, 0, 0.054, 0.009, 0.019, ink)
  }
  f.rod([-0.109, 0.078, 0], [-0.222, 0.066, -0.016], 0.025, ink)
  f.rod([-0.222, 0.066, -0.016], [-0.35, 0.013, -0.045], 0.025, ink)
  f.rod([-0.35, 0.013, -0.045], [-0.419, 0.013, -0.068], 0.025, ink)
  f.block(0, 0, 0.232, 0.084, 0.348)
}

export function cupOfSticks(f) {
  f.cyl(0, 0.094, 0, 0.117, 0.188, '#e2e1c9')
  f.cyl(0, 0.183, 0, 0.124, 0.012, chalk)
  f.cyl(0, 0.189, 0, 0.107, 0.003, '#917f5c')
  f.block(0, 0, 0.124, 0.124, 0.191)
  f.box(0, 0.133, 0.058, 0.092, 0.026, 0.002, '#d84635')
  for (const [x, h] of [
    [-0.086, 0.266],
    [-0.025, 0.291],
    [0.051, 0.26],
  ]) {
    f.rod([0, 0.133, 0], [x, h, 0.003], 0.004, '#baa06a')
    f.ball(x, h, 0.003, 0.012, 0.035, 0.012, paper)
  }
}

export function washBottle(f, fill) {
  f.cyl(0, 0.075, 0, 0.105, 0.15, '#e9e7db')
  if (fill) f.cyl(0, 0.031, 0, 0.106, 0.062, fill)
  f.ball(0, 0.148, 0, 0.105, 0.049, 0.105, '#e9e7db')
  f.cyl(0, 0.181, 0, 0.043, 0.04, paper)
  f.cyl(0, 0.205, 0, 0.013, 0.014, paper)
  f.rod([0, 0.21, 0], [0.068, 0.183, 0], 0.008, paper)
  f.block(0, 0, 0.106, 0.106, 0.212)
}

export function smallDevice(f, color, w = 0.299) {
  f.soft(0, 0.113, 0, w, 0.181, 0.298, color)
  f.box(0, 0.016, 0, w - 0.022, 0.032, 0.276, graphite)
  f.box(0, 0.124, 0.149, w * 0.619, 0.079, 0.012, ink)
  f.box(0.024, 0.124, 0.156, w * 0.268, 0.043, 0.005, '#70807c')
  f.box(0, 0.212, -0.017, w - 0.042, 0.023, 0.215, '#bdbeb6')
  f.block(0, 0, w, 0.298, 0.224)
}

export function incubator(f) {
  // The two ivory units in the 2022 instructor-side view have a
  // recessed glazed front and a lime strip below the window.
  const shell = '#fff1cb',
    lining = '#bdac86',
    trim = '#ded7a6'
  f.box(0, 0.011, 0, 0.302, 0.022, 0.339, graphite)
  f.box(0, 0.278, -0.18, 0.322, 0.51, 0.045, shell)
  f.box(0, 0.083, 0, 0.32, 0.123, 0.402, shell)
  f.box(0, 0.512, 0.003, 0.321, 0.043, 0.41, shell)
  f.box(0, 0.31, -0.155, 0.281, 0.356, 0.009, lining)
  for (let s of [-1, 1]) {
    f.box(s * 0.151, 0.317, 0.002, 0.02, 0.372, 0.408, shell)
    f.box(s * 0.136, 0.312, 0.204, 0.043, 0.357, 0.021, shell)
    f.box(-0.151, 0.305 + s * 0.123, 0.215, 0.016, 0.041, 0.008, trim)
    f.box(-0.151, 0.305 + s * 0.123, 0.22, 0.007, 0.019, 0.003, steel)
  }
  for (let j = 0; j < 2; j++) {
    const y = 0.234 + 0.127 * j
    for (let i = -4; i <= 4; i++) f.box(0.031 * i, y, 0.014, 0.007, 0.006, 0.309, trim)
    f.box(0, y, 0.158, 0.278, 0.009, 0.012, 'metal #ada184')
  }
  f.box(0, 0.316, 0.199, 0.251, 0.365, 0.006, 'glass #d5e8e8 cabinet')
  f.box(0, 0.084, 0.207, 0.309, 0.109, 0.016, '#99bf3b')
  f.cylinder(-0.075, 0.072, 0.224, 0.039, 0.026, 0.039, ink, 0, half)
  f.cylinder(-0.075, 0.072, 0.239, 0.022, 0.006, 0.022, graphite, 0, half)
  f.box(-0.077, 0.081, 0.243, 0.0032, 0.018, 0.004, paper, 0, 0, 0.296)
  f.box(0.089, 0.076, 0.218, 0.043, 0.069, 0.013, '#9c351c')
  f.box(0.089, 0.077, 0.225, 0.035, 0.055, 0.006, '#f14b20', 0, 0.167)
  f.box(-0.004, 0.087, 0.219, 0.016, 0.016, 0.011, '#44523f')
  f.block(0, 0, 0.322, 0.423, 0.534)
}

export function dryingRack(f) {
  f.box(0, 0, 0, 0.536, 0.682, 0.038, graphite)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const x = (j - 1.5) * 0.124,
        y = (i - 1.5) * 0.153
      f.beam([x, y, 0.013], [x, y + 0.096, 0.141], 0.012, '#e3e2d8')
      f.box(x, y + 0.096, 0.141, 0.02, 0.02, 0.02, chalk, 0, 0.59)
    }
  f.box(0, -0.354, 0.068, 0.544, 0.025, 0.196, steel)
  f.block(0, 0.078, 0.54, 0.181, 0.432, 0, -0.365)
}

// Use the existing paired exterior slots without changing facade
// geometry. The 2023 and 2025 photos show the blinds at different stops.
export function blinds(q) {
  for (const w of q.model.windows) {
    if (w.room !== q.room.id || w.x > -12) continue
    const at = q.at(w.x, w.z + 0.15, w.a)
    const end = w.x < -14 ? 1.566 : 0.979
    for (const s of [-1, 1])
      at.box(s * (w.w * 0.5 - 0.026), w.head - 0.029, -0.066, 0.042, 0.046, 0.103, steel)
    at.box(0, w.head - 0.032, 0, w.w + 0.01, 0.058, 0.047, ink)
    const rows = Math.round((w.head - end) / 0.041)
    sequence(end, w.head - 0.073, rows, (y) =>
      at.box(0, y, 0, w.w - 0.042, 0.007, 0.055, '#5f5245', 0, 0.764),
    )
    for (const s of [-1, 1]) at.cyl(s * 0.175, (w.head + end) / 2, 0.022, 0.003, w.head - end, '#a89d8a')
    at.box(0, end - 0.019, 0, w.w - 0.041, 0.024, 0.044, graphite)
  }
}

// The cart visible under the chart is separate from the fixed
// countertop. Its casters and shelves are estimated below the top rail.
export function supplyCart(f) {
  for (const s of [-1, 1]) {
    for (const t of [-1, 1]) {
      const x = s * 0.526,
        z = t * 0.267
      f.box(x, 0.509, z, 0.032, 0.804, 0.032, steel)
      f.cylinder(x, 0.058, z, 0.116, 0.052, 0.116, graphite, 0, half)
      f.cylinder(x, 0.058, z, 0.056, 0.06, 0.056, steel, 0, half)
    }
    f.box(s * 0.57, 0.879, 0, 0.11, 0.036, 0.56, steel)
  }
  for (const y of [0.201, 0.541, 0.901]) {
    f.box(0, y, 0, 1.091, 0.045, 0.579, 'metal #b0aaa1')
    f.box(0, y + 0.023, 0, 1.058, 0.006, 0.556, '#696c6b')
    f.box(0.339, y, 0.291, 0.14, 0.035, 0.006, paper)
    if (y < 0.8) for (const s of [-1, 1]) cooler(f.at(s * 0.25, 0, 0, y + 0.026), 0.446, 0.456, 0.223)
  }
  f.block(0, 0, 1.15, 0.578, 0.927)
  return f.at(0, 0, 0, 0.927)
}

export function tub(f, w, d, h, lid) {
  f.box(0, h / 2, 0, w, h, d, clear)
  f.box(0, 0.009, 0, w, 0.018, d, '#b6b7a6')
  f.box(0, h, 0, w + 0.021, 0.026, d + 0.022, lid)
  f.box(-w * 0.227, 0.34 * h, 0.502 * d, w * 0.349, 0.19 * h, 0.003, chalk)
  f.box(-w * 0.227, 0.461 * h, 0.502 * d, w * 0.349, 0.063 * h, 0.003, '#d18156')
  for (const s of [-1, 1])
    f.box(s * w * 0.202, 0.442 * h, 0, 0.368 * w, 0.819 * h, d * 0.69, s < 0 ? '#cabfaf' : '#dedbc9')
  f.block(0, 0, w, d, h + 0.013)
}

export function tabletopUnit(f) {
  f.box(0, 0.017, 0, 0.377, 0.034, 0.301, graphite)
  f.box(0, 0.084, 0, 0.409, 0.113, 0.349, '#d2c6ae')
  f.box(0, 0.176, 0, 0.395, 0.071, 0.334, '#e58f97')
  f.box(0, 0.238, 0, 0.369, 0.064, 0.313, 'glass #f0959f')
  f.box(0, 0.266, 0, 0.396, 0.016, 0.336, '#e78d93')
  f.box(0, 0.181, 0.168, 0.145, 0.042, 0.003, '#e0b245')
  f.box(0, 0.085, 0.176, 0.137, 0.059, 0.005, '#828681')
  for (const s of [-1, 1])
    f.box(s * 0.041, 0.084, 0.181, 0.015, 0.021, 0.005, s < 0 ? '#69625c' : 'glow #9bd46f')
  f.block(0, 0, 0.409, 0.349, 0.274)
}

// Vented instrument by the window and the dark dispenser on the
// return wall, as seen behind the bench in the 2026 biology images.
export function windowUnit(f) {
  f.box(0, 0.014, 0, 0.472, 0.028, 0.417, graphite)
  f.soft(0, 0.232, 0, 0.49, 0.41, 0.442, 'brushed #c5c6bd')
  f.box(0, 0.444, 0, 0.501, 0.022, 0.45, ink)
  f.box(0, 0.463, 0, 0.281, 0.017, 0.236, steel)
  f.box(0.037, 0.284, 0.235, 0.214, 0.044, 0.034, paper)
  f.box(0.037, 0.284, 0.253, 0.067, 0.015, 0.004, '#548ab2')
  for (let j = 0; j < 11; j++) f.box(0.005, 0.063 + 0.016 * j, 0.222, 0.346, 0.007, 0.004, graphite)
  for (const s of [-1, 1]) f.box(s * 0.056, 0.144, 0.225, 0.017, 0.185, 0.004, steel)
  const loop = [
    [-0.056, 0.284, 0.246],
    [0.017, 0.201, 0.266],
    [0.064, 0.117, 0.274],
    [0.065, 0.068, 0.273],
    [0.035, 0.036, 0.267],
    [-0.046, 0.021, 0.249],
    [-0.098, 0.066, 0.224],
  ]
  for (let i = 1; i < loop.length; i++) f.rod(loop[i - 1], loop[i], 0.009, chalk)
  f.block(0, 0.026, 0.496, 0.497, 0.472)
}

export function dispenser(f) {
  f.soft(0, 0, 0.088, 0.226, 0.348, 0.173, '#29333a')
  f.soft(0, 0.011, 0.171, 0.115, 0.233, 0.015, '#41494c')
  f.box(0, -0.178, 0.106, 0.133, 0.042, 0.007, paper)
  f.block(0, 0.088, 0.226, 0.177, 0.176, 0, -0.181)
}

// The open shelf shows stacked instruments, clear cylinders, an
// off-white squeeze bulb, red lids and a lead hanging over the edge.
function coiledLead(f, points, diameter = 0.006) {
  for (let i = 1; i < points.length; i++) f.rod(points[i - 1], points[i], diameter, ink)
}
export function benchTools(f) {
  // Small clear jar over the leftmost instrument.
  f.soft(-1.944, 0.096, -0.161, 0.185, 0.186, 0.198, '#e4cf93')
  f.box(-1.944, 0.131, -0.06, 0.092, 0.034, 0.008, '#595762')
  f.cyl(-1.944, 0.198, -0.161, 0.113, 0.023, graphite)
  f.cyl(-1.944, 0.297, -0.161, 0.159, 0.178, clear)
  f.cyl(-1.944, 0.384, -0.161, 0.164, 0.027, '#363637')
  f.cyl(-1.944, 0.227, -0.161, 0.119, 0.042, '#848350')
  f.box(-1.944, 0.293, -0.081, 0.009, 0.086, 0.003, 'metal #d9ede4')
  // Sloping front and a blue cover resting on the bench.
  const stand = f.at(-1.47, 0.197, -0.026)
  stand.box(0, 0.012, 0, 0.245, 0.022, 0.151, ink)
  stand.soft(0, 0.083, -0.023, 0.221, 0.133, 0.125, '#355070', 0, 0.149)
  stand.box(0.046, 0.041, 0.05, 0.084, 0.012, 0.01, '#707986')
  f.box(-1.536, 0.225, -0.048, 0.116, 0.006, 0.072, '#468e7e', -0.071)
  f.box(-0.957, 0.007, -0.198, 0.213, 0.014, 0.104, ink)
  f.box(-0.957, 0.147, -0.198, 0.022, 0.277, 0.018, ink)
  f.box(-0.957, 0.328, -0.189, 0.313, 0.167, 0.012, '#c9be71')
  f.box(-0.957, 0.331, -0.179, 0.263, 0.094, 0.011, '#ede8cc')
  f.box(-0.906, 0.291, 0.015, 0.273, 0.032, 0.198, '#ddd7c3', 0.145)
  f.box(-0.945, 0.319, 0.031, 0.322, 0.024, 0.191, '#ece9d1', -0.06)
  f.box(-0.528, 0.225, -0.051, 0.183, 0.005, 0.125, '#b24c55', 0.087)
  f.cyl(-1.193, 0.092, 0.285, 0.089, 0.184, clear)
  f.cyl(-1.193, 0.191, 0.285, 0.091, 0.024, '#a35737')
  f.cyl(-1.193, 0.06, 0.285, 0.079, 0.119, '#4e4c4a')
  for (const [i, x] of [-0.909, -0.816, -0.723, -0.63, -0.537, -0.444, -0.351].entries()) {
    const h = [0.078, 0.126, 0.087, 0.081, 0.132, 0.178, 0.22][i]
    const u = f.at(x, 0.289, 0.143 * ((i % 3) - 1))
    u.cyl(0, h * 0.5, 0, 0.076, h, i < 3 ? '#552f23' : i === 4 ? '#ede1ac' : '#f7f6e4')
    u.cyl(0, h + 0.014, 0, 0.055, 0.028, ['#30303c', '#b34330', '#363748'][i % 3])
    u.box(0, h * 0.488, 0.038, 0.048, h * 0.421, 0.003, ['#ebdca9', '#d3565c', '#c3dcd4'][i % 3])
  }
  for (const [x, color] of [
    [-0.14, '#bc4d31'],
    [0.245, '#227c95'],
    [0.38, '#789b91'],
    [0.972, '#d8a324'],
  ]) {
    const v = f.at(x, 0.245, x * 0.18)
    v.cyl(0, 0.088, 0, 0.094, 0.176, '#e7f0e2')
    v.cyl(0, 0.163, 0, 0.097, 0.052, color)
    v.cyl(0, 0.196, 0, 0.039, 0.021, graphite)
  }
  coiledLead(f, [
    [-1.941, 0.127, -0.064],
    [-1.834, 0.085, 0.001],
    [-1.801, 0.015, 0.127],
    [-1.768, 0.004, 0.248],
    [-1.664, 0.004, 0.332],
    [-1.513, 0.004, 0.307],
    [-1.41, 0.099, 0.226],
  ])
  coiledLead(f, [
    [-0.809, 0.109, 0.205],
    [-0.728, 0.073, 0.214],
    [-0.648, 0.011, 0.233],
    [-0.545, 0.004, 0.231],
    [-0.397, 0.004, 0.166],
    [-0.329, 0.012, 0.137],
    [-0.37, 0.053, 0.101],
  ])
}
export function openShelf(f) {
  const a = f.at(0.058, 0.032, -0.015)
  for (let i = 0; i < 2; i++) {
    const t = a.at(0, 0, 0.087 * i, 0.129 * i)
    t.soft(0, 0.064, 0, 0.259, 0.119, 0.228, '#54645b')
    t.box(0, 0.12, 0, 0.281, 0.018, 0.26, paper)
    t.box(0, 0.063, 0.114, 0.22, 0.086, 0.012, ink)
    t.box(0.056, 0.066, 0.121, 0.064, 0.035, 0.004, '#89ac81')
    for (const x of [-0.078, -0.041]) t.rod([x, 0.068, 0.118], [x, 0.068, 0.136], 0.03, steel)
  }
  coiledLead(
    f,
    [
      [-0.012, 0.195, 0.153],
      [-0.036, 0.179, 0.219],
      [-0.103, 0.083, 0.228],
      [-0.157, -0.002, 0.218],
      [-0.202, -0.132, 0.214],
      [-0.145, -0.265, 0.212],
    ],
    0.011,
  )
  f.soft(-0.143, -0.268, 0.212, 0.022, 0.042, 0.028, ink)
  f.cyl(0.443, 0.088, 0.051, 0.116, 0.176, clear)
  f.cyl(0.443, 0.088, 0.051, 0.097, 0.151, '#8d7863')
  f.cyl(0.443, 0.186, 0.051, 0.113, 0.038, '#e5462a')
  for (let j = 0; j < 4; j++) {
    const b = f.at(-0.502 + j * 0.089, 0.056, j * 0.074)
    b.cyl(0, 0.089, 0, 0.082, 0.178, 'glass #e7f8fb')
    b.cyl(0, 0.18, 0, 0.083, 0.008, steel)
    b.cyl(0, 0.046, 0, 0.061, 0.086, j === 0 ? '#796039' : '#845634')
    b.cyl(0, 0.178, 0, 0.073, 0.025, '#e9d8bd')
    b.box(0, 0.105, 0.04, 0.046, 0.039, 0.003, paper)
  }
}
// Only the outlines of these items are legible at the edge of the
// May photograph. Group a dark bundle of leads beside the trays.
export function trayStand(f) {
  const rack = f.at(0.981, 0.092)
  rack.box(0, 0.018, 0, 0.517, 0.036, 0.379, '#37383b')
  rack.soft(0, 0.046, 0, 0.455, 0.031, 0.293, graphite)
  for (const sign of [-1, 1]) {
    const x = sign * 0.179
    rack.rod([x, 0.033, -0.105], [x, 0.327, -0.096], 0.021, steel)
    rack.rod([x, 0.33, -0.096], [x, 0.33, 0.063], 0.021, ink)
    rack.rod([x, 0.331, 0.063], [x, 0.046, 0.155], 0.016, graphite)
  }
  rack.rod([-0.203, 0.329, 0.057], [0.203, 0.329, 0.057], 0.04, ink)
  for (let i = 0; i < 5; i++) {
    const x = -0.15 + i * 0.063
    const dx = 0.031 + i * 0.013
    const path = []
    for (let j = 0; j <= 36; j++) {
      const a = (j * Math.PI * 2) / 36
      const drop = (1 - Math.cos(a)) * 0.5
      const y = 0.355 - (0.28 - 0.006 * i) * drop
      path.push([
        x - 0.134 * drop + dx * Math.sin(a),
        y,
        0.057 + (0.087 + 0.07 * drop) * Math.sin(a) - 0.016 * i * drop,
      ])
    }
    coiledLead(rack, path, 0.012)
  }
  rack.block(0, 0, 0.517, 0.38, 0.363)
  // Glazed containers and the small orange-bordered label on the tray.
  const tray = f.at(0.401, 0.192)
  tray.box(0, 0.017, 0, 0.34, 0.034, 0.281, paper)
  for (const i of [-1, 1]) {
    tray.box(0.168 * i, 0.113, 0, 0.009, 0.17, 0.281, 'glass #dfe9ec')
    tray.box(0, 0.112, 0.138 * i, 0.341, 0.176, 0.008, 'glass #eee')
    tray.box(0, 0.197, 0.138 * i, 0.341, 0.012, 0.011, '#b5bcbb')
    tray.box(0.168 * i, 0.197, 0, 0.012, 0.012, 0.281, '#b5bcbb')
  }
  tray.box(0, 0.104, 0.146, 0.234, 0.113, 0.006, paper)
  for (const j of [-1, 1]) tray.box(0, 0.106 + j * 0.041, 0.149, 0.214, 0.011, 0.003, '#dd6d38')
  for (let j = 0; j < 3; j++)
    tray.box(-0.017, 0.121 - 0.015 * j, 0.15, 0.14 - (j === 2 ? 0.064 : 0), 0.004, 0.003, '#817d73')
  for (const side of [-1, 1]) {
    for (let j = -1; j <= 1; j++) {
      const x = 0.099 * j,
        z = 0.058 * side,
        h = 0.084 + 0.027 * (j + 1) + 0.059 * (1 - side)
      tray.cyl(x, 0.034 + h / 2, z, 0.082, h, 'glass #c8e1e8')
      tray.cyl(x, 0.034 + h, z, 0.085, 0.008, steel)
      tray.cyl(x, 0.033 + h + 0.027, z, 0.038, 0.055, 'glass #e6f6f8')
      tray.cyl(x, 0.034 + h + 0.056, z, 0.043, 0.009, j === 1 ? '#5a739e' : paper)
    }
  }
  tray.block(0, 0, 0.341, 0.281, 0.353)
}
