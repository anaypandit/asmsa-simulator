import { half } from './model.js'
import { notes } from './teach-details.js'

const edge = 'brushed #686b70',
  housing = 'metal #363440',
  barrel = 'metal #101016'
const zinc = 'brushed #c8c7c4',
  elastomer = 'rubber #1f1d24',
  ivory = '#f0eff6'

// Two ASMSA photographs show the equipment from slightly different
// heights. The scale, feet and concealed side are illustrative.
function dial(g, w, h) {
  g.fillStyle = '#242533'
  g.fillRect(0, 0, w, h)
  g.translate(w * 0.91, h * 0.82)
  g.strokeStyle = '#e5e6e6'
  g.fillStyle = '#f6f6ef'
  g.lineWidth = w * 0.009
  for (let i = 0; i <= 18; i++) {
    g.save()
    g.rotate(((i - 1) * Math.PI) / 36)
    const r = w * 0.645
    g.beginPath()
    g.moveTo(-r, 0)
    g.lineTo(-(i % 3 ? 0.56 : 0.505) * w, 0)
    g.stroke()
    if (i % 3 === 0) {
      g.font = '600 ' + Math.round(0.084 * h) + 'px Arial'
      g.textAlign = 'center'
      g.fillText(String(5 * i), -0.404 * w, 0)
    }
    g.restore()
  }
}
function plate(f) {
  // The slotted plate is visible almost edge-on through the goggles.
  f.box(0.006, 0.0017, -0.039, 0.146, 0.0034, 0.086, housing)
  f.box(0, 0.061, 0, 0.073, 0.116, 0.0037, housing)
  f.box(0.001, 0.118, -0.034, 0.071, 0.0031, 0.069, housing)
  f.box(0.023, 0.022, -0.044, 0.022, 0.041, 0.021, edge)
  f.box(0.023, 0.022, -0.044, 0.023, 0.039, 0.017, barrel)
  f.box(-0.026, 0.061, -0.003, 0.011, 0.078, 0.005, barrel)
  for (let i = 0; i < 23; i++) {
    const a = -0.79 + i * 0.066
    f.box(
      0.023 - 0.052 * Math.cos(a),
      0.061 + 0.052 * Math.sin(a),
      0.0024,
      0.0033,
      0.00368,
      0.0017,
      '#0a0c11',
      0,
      0,
      -a,
    )
  }
  // Ribbed hand wheels, two recesses and small specular screw heads.
  for (const y of [0.018, 0.106]) {
    f.cylinder(0.022, y, 0.006, 0.009, 0.013, 0.009, edge, 0, half)
    f.cylinder(0.022, y, 0.014, 0.016, 0.008, 0.016, barrel, 0, half)
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5
      f.box(
        0.022 + 0.0079 * Math.cos(a),
        y + 0.0079 * Math.sin(a),
        0.014,
        0.0012,
        0.002,
        0.008,
        elastomer,
        0,
        0,
        a,
      )
    }
    f.cylinder(0.022, y, 0.0183, 0.004, 0.001, 0.004, housing, 0, half)
  }
  for (const x of [-0.014, 0.01]) {
    f.cylinder(x, 0.061, 0.0024, 0.0046, 0.001, 0.0046, '#0b0a0e', 0, half)
    f.cylinder(x, 0.061, 0.003, 0.0021, 0.0005, 0.0021, edge, 0, half)
  }
  f.box(-0.025, 0.033, -0.038, 0.086, 0.037, 0.032, housing, 0, 0, 0.315)
  f.cylinder(0.006, 0.043, -0.038, 0.032, 0.121, 0.032, barrel, 0, 0, half + 0.315)
  f.cylinder(0.063, 0.062, -0.038, 0.032, 0.005, 0.032, edge, 0, 0, half + 0.315)
  f.cylinder(0.065, 0.063, -0.038, 0.026, 0.004, 0.026, '#08090d', 0, 0, half + 0.315)
  f.box(-0.058, 0.025, -0.019, 0.048, 0.042, 0.003, ivory, 0, 0, 0.251)
  f.panel(-0.058, 0.025, -0.017, 0.046, 0.038, 'bench-arc', dial)
  // The cord lies on the bench in the resting display.
  let prev = [-0.074, 0.03, -0.034]
  for (let k = 1; k <= 21; k++) {
    const t = k / 21
    const next = [
      -0.074 - 0.106 * Math.sin(t * 3.8),
      0.0015 + 0.0285 * Math.max(1 - 2.6 * t, 0) ** 1.5,
      -0.034 + 0.119 * t,
    ]
    f.rod(prev, next, 0.0015, '#f1cf44')
    prev = next
  }
  f.ball(...prev, 0.004, 0.004, 0.004, '#edb22d')
  f.box(0.17, 0.0065, -0.031, 0.044, 0.013, 0.024, barrel)
  f.box(0.17, 0.012, -0.04, 0.042, 0.022, 0.004, housing)
  f.box(0.17, 0.011, -0.019, 0.042, 0.017, 0.003, housing)
  for (const x of [0.153, 0.187]) f.box(x, 0.011, -0.029, 0.004, 0.017, 0.02, barrel)
  f.ball(0.167, 0.021, -0.029, 0.016, 0.016, 0.016, 'brushed #ecedeb')
}

function pencil(f, body, tip) {
  const d = 0.009
  f.cylinder(0, 0.0047, 0, d, 0.126, d, body, 0, 0, half)
  f.cylinder(-0.06, 0.0047, 0, 0.01, 0.015, 0.01, ivory, 0, 0, half)
  f.cylinder(-0.07, 0.0047, 0, 0.008, 0.006, 0.008, tip, 0, 0, half)
  f.box(-0.044, 0.009, 0, 0.037, 0.002, 0.003, ivory)
  f.box(-0.06, 0.008, 0, 0.005, 0.004, 0.005, ivory)
  for (let j = 0; j < 4; j++) {
    const w = d - j * 0.0019
    f.cylinder(0.061 + 0.003 * j, 0.0047, 0, w, 0.0035, w, ivory, 0, 0, half)
  }
  f.cylinder(0.073, 0.0047, 0, 0.0016, 0.004, 0.0016, '#454546', 0, 0, half)
}
function gear(q) {
  const shell = 'rubber #20252a'
  const f = q.at(-0.263, 0.343, 0.33)
  f.soft(0, 0.016, 0, 0.076, 0.025, 0.132, shell)
  f.soft(0, 0.026, 0, 0.076, 0.021, 0.131, 'fabric #23252a')
  f.soft(0, 0.019, 0, 0.078, 0.004, 0.134, barrel)
  f.box(-0.039, 0.027, 0.057, 0.008, 0.004, 0.026, edge)
  f.box(0.001, 0.038, -0.044, 0.028, 0.002, 0.009, '#552f32')
  const s = q.at(-0.194, 0.456, -0.006)
  s.box(0, 0.003, 0, 0.03, 0.006, 0.314, '#1b1d25')
  for (let i = 0; i < 31; i++) {
    const x = i % 5 === 0 ? 0.006 : 0.0026
    s.box(0.015 - x * 0.5, 0.0064, 0.15 - i * 0.01, x, 0.0008, 0.00085, zinc)
  }
  s.box(0, 0.01, -0.145, 0.026, 0.008, 0.016, housing)
  const pad = q.at(-0.226, 1.019, -0.069)
  pad.box(0, 0.003, 0, 0.245, 0.006, 0.303, '#ac8b63')
  notes(pad.at(0.007, 0, 0.048, 0.006), false)
  pencil(q.at(-0.0535, 0.22, -1.01), '#983bad', '#d7bbe1')
  pencil(q.at(-0.202, 0.642, -0.73), '#d96544', '#593128')
  q.cyl(-0.289, 0.006, 0.19, 0.014, 0.012, elastomer)
  q.cyl(-0.289, 0.0124, 0.19, 0.008, 0.001, '#101216')
}
export function ballMotion(q) {
  plate(q.at(0.051, 0.071))
  gear(q)
}
