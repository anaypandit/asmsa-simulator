import { displays } from './admin-gallery.js'
import { pine, downlight } from './admin-fixtures.js'
import { frameOpening, returnStair, straightStair } from './stairs.js'
import { half } from './model.js'
import { lineLight } from './furniture.js'

const center = 1.791,
  width = 3.328
const upper = 36.79,
  lower = 43.751
const span = lower - upper
const axis = center - width / 4
const run = 3.632,
  land = 1.702
const steps = 24
const metal = 'metal #94948b'
const tread = 'stoneCast #cfbd9f'
const panel = {
  cap: 'metal #aaa89d',
  grip: 'satin #c9c4b6',
  infill: 'perforated #bfbeb6',
  riser: 'stoneCast #c6b490',
}

// Separate frames keep the gap around each perforated panel open.
// Shift the round grip inward, with an elbow at every post.
function pineGuard(g, x, h, side) {
  const stop = [0, 1.214, 2.568, 3.923, 5.281, span]
  const at = (u, y, d = 0) => [x + side * d, u * (h / span) + y, -u]
  const { cap, grip, infill } = panel
  for (const y of [0.247, 1.172]) g.beam(at(0, y), at(span, y), 0.047, cap, 0.046)
  g.rod(at(0, 1.021, 0.084), at(span, 1.021, 0.084), 0.043, grip)
  for (let i = 0; i < stop.length; i++) {
    const u = stop[i]
    g.box(...at(u, 0.617), 0.053, 1.116, 0.054, cap)
    g.box(...at(u, 0.044), 0.063, 0.072, 0.068, metal)
    g.rod(at(u, 0.939), at(u, 0.963, 0.084), 0.02, metal)
    g.rod(at(u, 0.963, 0.084), at(u, 1.021, 0.084), 0.019, grip)
    if (!i || i === stop.length - 1) {
      g.rod(at(u, 1.021), at(u, 1.021, 0.084), 0.043, grip)
      g.ball(...at(u, 1.021, 0.084), 0.043, 0.043, 0.043, grip)
    }
    if (!i) continue
    const a = stop[i - 1] + 0.077,
      b = u - 0.077
    g.poly([at(a, 0.359), at(b, 0.359), at(b, 1.07), at(a, 1.07)], infill)
    for (const y of [0.351, 1.077]) g.beam(at(a, y), at(b, y), 0.026, cap, 0.028)
    for (const v of [a, b]) {
      g.box(...at(v, 0.717), 0.026, 0.746, 0.026, cap)
      for (const y of [0.441, 0.984])
        g.box(...at(v + (v === a ? -0.032 : 0.032), y), 0.023, 0.041, 0.111, metal)
    }
  }
}

function pineFlight(f, H) {
  const g = pine(f, axis, lower)
  const ground = !f.room.down
  const { pitch, scale } = straightStair(g, { travel: span, steps, width: width / 2, transfer: 15 })
  const h = steps * scale
  const edge = width / 4
  if (!ground) {
    // The two flights overlap in plan. The active level has already
    // changed before the lower lane reaches either end of this guard.
    g.block(0, -span + run - 0.318, width / 2, 0.127, 0.04, 0, -h, 'rail')
    return
  }
  const r = pine(f, center, lower)
  frameOpening(r, [], [[-width / 2 - 0.045, 0, width / 2 + 0.045, 44.611 - lower]], width, span)
  // Each tread ends at the foot of the next riser. The final riser
  // meets the upper lobby slab instead of resting on a duplicate step.
  for (let i = 0; i < steps; i++) {
    const top = scale * (i + 1)
    g.box(0, top - scale / 2, -i * pitch, edge * 2 - 0.265, scale, 0.031, panel.riser)
    if (i === steps - 1) break
    g.box(0, top - 0.025, -(i + 0.5) * pitch, edge * 2 - 0.265, 0.05, pitch + 0.018, tread)
    g.box(0, top - 0.023, -i * pitch + 0.007, edge * 2 - 0.266, 0.044, 0.024, 'stoneCast #d1c3ac')
  }
  displays(f, center, lower, H, scale / pitch)
  for (const s of [-1, 1]) {
    const x = s * (edge - 0.045)
    const d = s > 0 ? 0.19 : 0.057
    g.beam([x, -d, 0], [x, h - scale - d, -span], 0.101, metal, s > 0 ? 0.414 : 0.222)
    // The steel ledge ties each tread back to the side plate.
    g.beam([x - s * 0.082, -0.046, 0], [x - s * 0.082, h - scale - 0.046, -span], 0.082, metal, 0.101)
    pineGuard(g, x, h - scale, -s)
    g.block(x, -span / 2, 0.099, span + 0.032, h + 1.145, 0, 0, 'rail')
  }
  g.block(0, -span - 0.052, width / 2, 0.099, h + 0.05, 0, 0, 'rail')
  downlight(r.at(0.501, -span - 0.733), H)
  g.target(0, 0.685, Math.PI, -0.174)
}

export function stair(f, H) {
  const level = f.model.floor.label
  if (level !== '3') pineFlight(f, H)
  if (level === '1') return
  const g = pine(f, center, upper, Math.PI)
  // Follow the long partition of both meeting rooms to the street
  // glass. Keep the stair void and light well on the other side.
  const well = 44.611 - upper
  const extra = [[-width / 2 - 0.045, -well, width / 2 + 0.045, 0.005]]
  returnStair(g, {
    w: width,
    travel: run,
    land,
    steps: 13,
    metal,
    tread,
    panel,
    extraFloor: extra,
    extraCeiling: extra,
    straightBelow: level === '2',
    closed: true,
  })
  g.block(
    0,
    -(45.79 - upper + run + land) / 2,
    width + 0.421,
    45.79 - upper - run - land,
    1.24,
    0,
    0,
    'rail',
  )
  lineLight(g.at(0, 0.987), 2.454, H, 0.194)
  const wall = pine(f, 3.618, 36.284, -half)
  wall.box(0, 1.614, 0, 0.947, 1.55, 0.058, '#244253')
  wall.label(0, 1.744, 0.031, 0.811, 1.091, level, null, '#f8f5ed')
  wall.label(0, 1.112, 0.031, 0.784, 0.172, level === '2' ? 'COURTYARD' : 'UPPER LEVEL', null, '#e7cf9b')
  if (level === '3') lineLight(g.at(0, -span + 0.392), 1.861, H, 0.241)
  g.target(f.room.up ? -0.396 : 0.808, 1.044, Math.PI, f.room.up ? -0.051 : 0.365)
}
