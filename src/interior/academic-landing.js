import { pan, underside, stairPanel, grip, bracket } from './academic-steel.js'
import { rail } from './stairs.js'

// Harris A200, section S-1. Above the fifth-floor door the short
// flight ends on a slab. No further door is drawn there.
export function upperLanding(g, w, reach, metal, tread, landing) {
  const steps = 9,
    pitch = 0.254,
    riser = 0.1778
  const run = (steps - 1) * pitch,
    H = steps * riser
  const span = w * 0.5 - 0.092,
    x = -w * 0.25
  const at = (u, t) => {
    const [x, z] = g.point(u, -t)
    return { x, z }
  }
  const cos = Math.cos(g.a),
    sin = Math.sin(g.a)
  const distance = (p) => (g.x - p.x) * sin + (g.z - p.z) * cos
  const side = (p) => (p.x - g.x) * cos - (p.z - g.z) * sin
  for (let i = 0; i < steps; i++) {
    const y = (i + 1) * riser,
      z = -pitch * i
    const depth = i === steps - 1 ? 0.045 : pitch
    pan(g, x, y, z - depth / 2, span, depth, riser, -1, metal, tread)
  }
  underside(g, x, span, 0, -run, 0, H - riser)
  for (const s of [-1, 1]) {
    const u = x + s * (span / 2 - 0.012)
    g.beam([u, 0.081, 0], [u, H - 0.092, -run], 0.095, metal, 0.159)
  }
  // The slab bears on the surrounding walls beyond the clear lane.
  const slab = reach + 0.09,
    mid = -(run + slab) / 2
  g.box(0, H - 0.091, mid, w + 0.161, 0.144, slab - run, metal)
  g.box(0, H - 0.015, mid, w + 0.161, 0.03, slab - run, landing)
  rail(g, -0.047, 0, -run, riser, H, metal, stairPanel)
  rail(g.at(w / 4, -run - 0.047, Math.PI / 2), 0, -w / 4 + 0.047, w / 4 - 0.047, H, H, metal, stairPanel)
  const u = -1.043
  g.rod([u, riser + 0.89, 0.014], [u, H + 0.89, -run], 0.044, grip)
  for (const [h, z] of [
    [riser + 0.89, 0.014],
    [H + 0.89, -run],
  ]) {
    g.rod([u, h, z], [u - 0.13, h, z], 0.044, grip)
    g.ball(u, h, z, 0.044, 0.044, 0.044, grip)
  }
  for (const t of [0.09, 0.49, 0.92]) {
    const y = 0.879 + riser + (H - riser) * t,
      z = -run * t
    bracket(g, u, y, z, -1, 0.121)
  }
  return {
    steps,
    run,
    start: at(x, 0),
    exit: at(x, -0.528),
    turn: at(x, run + 0.584),
    distance,
    contains: (p) => side(p) > -w / 2 && side(p) < w / 2 && distance(p) > 0 && distance(p) < reach,
    entered: (p) => side(p) < 0 && side(p) > -w / 2 && distance(p) > 0.119 && distance(p) < 1.28,
    height: (t) => Math.min(steps, Math.max(0, Math.ceil(t / pitch))) * riser,
  }
}
