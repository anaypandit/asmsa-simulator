import { half } from './model.js'
import { keycaps } from './digital-displays.js'
const dark = 'metal #323436',
  chrome = 'brushed #b6bbbd',
  caster = 'rubber #222528',
  slate = '#34383b',
  cable = '#424145'
// Mesh chair with a cantilevered lumbar pad and five polished spokes.
// Use the same seat coordinates for the optional classroom visitors.
export function chair(f, screen = true) {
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

export function controls(q, boardColor, pos = [0.223, 0.03, -0.127]) {
  q.soft(0, 0.005, 0, 0.279, 0.01, 0.115, boardColor)
  q.panel(0, 0.0107, 0, 0.276, 0.112, 'cic-compact-keys', keycaps, 0, -half)
  const mouse = q.at(...pos)
  mouse.ball(0, 0.007, 0, 0.056, 0.014, 0.102, boardColor)
  mouse.ball(0, 0.013, -0.004, 0.057, 0.032, 0.107, 'glaze #f6f5f0')
  return mouse.at(0, -0.004)
}

export function wire(q, pts, mat = cable, d = 0.0043) {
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
