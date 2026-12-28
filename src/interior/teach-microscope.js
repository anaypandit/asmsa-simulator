import { half } from './model.js'
import { tower } from './teach-lab-tools.js'
import { steel, ink, graphite } from './furniture.js'

// A view from the back in ASMSA's October 2023 photograph shows the
// recessed vents, two focus wheels and the long enamel casting. The
// eyepieces point towards +z. Labels, optical parts and sizes are estimates.
const ivory = '#eeeae3',
  grey = 'metal #878a8e',
  rubber = '#222329',
  alloy = 'metal #b6b9bf'
function dial(g, w, h) {
  g.translate(w / 2, h / 2)
  for (let i = 0; i < 44; i++) {
    g.fillStyle = i % 4 ? '#2d3032' : '#16191b'
    g.fillRect(-0.007 * w, -0.488 * h, 0.014 * w, (i % 4 ? 0.054 : 0.101) * h)
    g.rotate(Math.PI / 22)
  }
}
function rear(g, w, h) {
  g.fillStyle = '#404347'
  g.fillRect(0, 0, w, h)
  for (let s of [-1, 1])
    for (let y of [0.088, 0.524, 0.917]) {
      const x = w * (0.5 + s * 0.421)
      g.fillStyle = '#14171b'
      g.beginPath()
      g.arc(x, y * h, w * 0.048, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#aeb1aa'
      g.beginPath()
      g.arc(x, y * h, w * 0.037, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = '#343737'
      g.fillRect(x - 0.029 * w, y * h - 0.006 * h, 0.058 * w, 0.01 * h)
    }
  for (let i = -2; i <= 2; i++) {
    const x = w * (0.472 + i * 0.116)
    g.fillStyle = '#a6a5a1'
    g.fillRect(x, 0.639 * h, 0.065 * w, 0.201 * h)
    g.fillStyle = '#0c1012'
    g.fillRect(x, 0.637 * h, 0.055 * w, 0.197 * h)
  }
}
function focus(f, s) {
  const metal = 'metal #a7a8a2'
  f.rod([s * 0.031, 0.139, -0.119], [s * 0.055, 0.139, -0.119], 0.075, metal)
  f.rod([s * 0.048, 0.139, -0.119], [s * 0.068, 0.139, -0.119], 0.077, rubber)
  f.rod([s * 0.067, 0.139, -0.119], [s * 0.071, 0.139, -0.119], 0.073, alloy)
  f.rod([s * 0.07, 0.139, -0.119], [s * 0.075, 0.139, -0.119], 0.065, metal)
  f.panel(s * 0.0751, 0.139, -0.119, 0.064, 0.064, 'microscope-dial', dial, s * half)
  f.rod([s * 0.074, 0.139, -0.119], [s * 0.093, 0.139, -0.119], 0.044, rubber)
  f.rod([s * 0.093, 0.139, -0.119], [s * 0.095, 0.139, -0.119], 0.036, graphite)
  // A small lip breaks the highlight on the knurled outer ring.
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    f.box(
      0.058 * s,
      0.139 + 0.0382 * Math.cos(a),
      -0.119 + 0.0382 * Math.sin(a),
      0.018,
      0.0029,
      0.004,
      graphite,
      0,
      a,
    )
  }
}
function lightPath(f) {
  f.cyl(0, 0.069, 0.055, 0.097, 0.027, ink)
  f.cyl(0, 0.083, 0.055, 0.082, 0.005, grey)
  f.cyl(0, 0.086, 0.055, 0.067, 0.004, 'glow #f9e9b8')
  f.cyl(0, 0.119, 0.055, 0.064, 0.065, ink)
  f.cyl(0, 0.118, 0.055, 0.071, 0.025, rubber)
  f.box(0, 0.16, 0.017, 0.186, 0.015, 0.146, ink)
  f.box(0, 0.17, 0.024, 0.164, 0.006, 0.128, graphite)
  f.cyl(0, 0.174, 0.055, 0.025, 0.003, alloy)
  f.box(0, 0.176, 0.055, 0.078, 0.002, 0.026, 'glass #adced6')
  f.box(0.028, 0.176, 0.055, 0.02, 0.002, 0.024, '#d7dddd')
  f.box(-0.067, 0.18, 0.017, 0.011, 0.012, 0.136, alloy)
  f.box(-0.026, 0.18, 0.074, 0.076, 0.009, 0.008, steel)
  f.cyl(-0.057, 0.139, 0.023, 0.012, 0.045, steel)
  f.cyl(-0.057, 0.118, 0.023, 0.03, 0.031, ink)
  // The revolving nosepiece carries three different objectives. The
  // straight one is centered over the slide. Each has a color band.
  f.cyl(0, 0.287, 0.047, 0.087, 0.032, ink)
  f.cyl(0, 0.271, 0.047, 0.082, 0.007, grey)
  for (let i of [-1, 0, 1]) {
    const x = 0.022 * i,
      z = i ? 0.032 : 0.055
    const t = (a) => [x + 0.025 * i * a, 0.272 - a * (i ? 0.05 : 0.067), z - (i ? 0.014 : 0) * a]
    f.rod(t(0), t(0.68), 0.025, graphite)
    f.rod(t(0.65), t(0.95), 0.02, ink)
    f.rod(t(0.92), t(1), 0.017, alloy)
    f.rod(t(0.52), t(0.58), 0.026, ['#a73935', '#d7b132', '#195486'][i + 1])
  }
}
export function microscope(f) {
  f.soft(0, 0.023, 0, 0.203, 0.042, 0.302, ivory)
  f.soft(0, 0.046, -0.005, 0.202, 0.014, 0.291, '#9ca5a7')
  f.box(0, 0.007, 0, 0.186, 0.014, 0.272, rubber)
  f.soft(0, 0.059, -0.063, 0.142, 0.024, 0.172, ivory)
  f.scopeFrame(0, 0.209, -0.054, 0.079, 0.322, 0.212, ivory)
  f.panel(0, 0.191, -0.1594, 0.059, 0.204, 'microscope-back', rear, Math.PI)
  f.box(0, 0.349, -0.074, 0.027, 0.001, 0.052, '#d35443', 0, -0.287)
  f.box(0, 0.35, -0.074, 0.007, 0.001, 0.037, '#f4e4d9', 0, -0.287)
  lightPath(f)
  f.cyl(0, 0.323, 0.045, 0.078, 0.059, ivory)
  f.cyl(0, 0.358, 0.045, 0.082, 0.021, ivory)
  f.cyl(0, 0.37, 0.045, 0.105, 0.006, graphite)
  f.scopeHead(0, 0.4, 0.031, 0.126, 0.061, 0.117, ivory)
  f.cyl(0, 0.435, 0.021, 0.07, 0.015, ink)
  f.cyl(0, 0.444, 0.021, 0.059, 0.004, graphite)
  for (const s of [-1, 1]) {
    focus(f, s)
    const t = (a) => [s * (0.032 + 0.006 * a), 0.411 + 0.054 * a, 0.064 + 0.076 * a]
    f.rod(t(0), t(0.43), 0.048, rubber)
    f.rod(t(0.38), t(0.94), 0.035, graphite)
    f.rod(t(0.68), t(0.75), 0.037, grey)
    f.rod(t(0.81), t(1), 0.043, ink)
    f.rod(t(1), t(1.014), 0.029, '#182a35')
    f.rod([s * 0.055, 0.407, -0.002], [s * 0.069, 0.407, -0.002], 0.011, graphite)
  }
  f.block(0, 0, 0.21, 0.305, 0.484)
}

// The smaller hardware sits outside the drawer and chair collision
// volumes. The cord leaves the adapter on the front face, clears the
// tower by the right side and turns back to the inlet on the casting.
export function scopeStation(f, near) {
  const angle = near ? Math.PI + 0.21 : -1.03
  const stand = f.at(0.132, -0.338, angle)
  microscope(stand)
  tower(f.at(-0.169, 0))
  tower(f.at(0.169, 0))
  f.soft(0.169, 0.132, 0.091, 0.077, 0.048, 0.051, ink)
  f.soft(0.169, 0.132, 0.066, 0.044, 0.033, 0.016, rubber)
  f.box(0.169, 0.132, 0.117, 0.045, 0.018, 0.002, graphite)
  f.soft(0.296, 0.017, -0.026, 0.067, 0.034, 0.114, ink)
  f.box(0.296, 0.035, -0.023, 0.049, 0.002, 0.082, graphite)
  const loop = [
    [0.209, 0.133, 0.094],
    [0.238, 0.133, 0.094],
    [0.25, 0.124, 0.113],
    [0.26, 0.098, 0.143],
    [0.278, 0.046, 0.139],
    [0.301, 0.019, 0.1],
    [0.296, 0.017, 0.029],
    [0.296, 0.017, -0.083],
    [0.296, 0.006, -0.12],
  ]
  const rear = (k, y) => [0.132 - k * Math.sin(angle), y, -0.338 - k * Math.cos(angle)]
  if (near)
    loop.push(
      [0.291, 0.004, -0.163],
      [0.257, 0.004, -0.192],
      [0.224, 0.012, -0.175],
      [0.206, 0.025, -0.132],
    )
  else
    loop.push(
      [0.352, 0.004, -0.174],
      [0.385, 0.004, -0.297],
      [0.423, 0.004, -0.401],
      [0.387, 0.004, -0.462],
    )
  loop.push(rear(0.207, 0.027), rear(0.171, 0.031))
  for (let i = 1; i < loop.length; i++) if (i !== 7) f.rod(loop[i - 1], loop[i], 0.0058, ink)
  stand.box(0, 0.03, -0.149, 0.039, 0.022, 0.009, graphite)
  stand.soft(0, 0.03, -0.162, 0.021, 0.017, 0.023, ink)
  // Transparent cup with the erasers projecting above the lip.
  const cup = f.at(-0.009, 0.089)
  cup.cyl(0, 0.004, 0, 0.082, 0.008, '#4b3e32')
  cup.cyl(0, 0.063, 0, 0.092, 0.121, 'glass #c6d9d9')
  cup.cyl(0, 0.124, 0, 0.097, 0.003, 'glass #f6fafa')
  for (let i = 0; i < 10; i++) {
    const q = cup.at(0, 0, (i * Math.PI) / 5)
    const h = 0.159 + 0.031 * (0.5 + 0.5 * Math.sin(i * 1.73))
    const p = (t) => [0, 0.008 + (h - 0.008) * t, 0.014 + (0.031 + 0.007 * Math.cos(i * 1.9)) * t]
    const yellow = [1, 3, 4, 6, 8].includes(i)
    q.rod(p(0), p(1), 0.0082, yellow ? '#e1aa25' : ['#ae3d39', ink, '#3a8887'][i % 3])
    q.rod(p(0.912), p(0.963), 0.0095, alloy)
    q.rod(p(0.962), p(1), 0.0088, yellow ? '#eb8e86' : graphite)
  }
}
