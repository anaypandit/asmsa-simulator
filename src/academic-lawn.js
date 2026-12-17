import { world, academicAxis, volume, segmentBox } from './layout.js'
import { ground } from './elevation.js'

// The grade breaks around a shallow arc below the tree. The two
// ends disappear into the slope before they reach the back of the bed.
const cx = 134.944,
  cz = 46.403,
  radius = 2.184
const start = -1.139,
  end = 1.16,
  cap = -11.891
const arc = (a, r) => [cx + Math.cos(a) * r, cz + Math.sin(a) * r]
const limit = (t) => Math.min(1, Math.max(0, t))
const inner = (r) => cap - 0.059 + (radius - r) * 0.154
export const lawnBarriers = [
  volume(academicAxis, 'hedge', 25.715, 27.69, -13.86, 2.16, 194.9, 196.91),
  volume(academicAxis, 'hedge', 23.34, 26.8, -15.465, -13.41, 194.9, 196.91),
  ...Array.from({ length: 14 }, (_, i) => {
    const p = (end - start) / 14
    return {
      ...segmentBox(
        arc(start + p * i, radius - 0.11),
        arc(start + p * (i + 1), radius - 0.11),
        0.223,
        0.74,
        cap - 0.74,
      ),
      kind: 'wall',
    }
  }),
]

// The gridded DEM smooths the 50 cm step. Keep the grass under the
// inside of the wall low, and bridge across it with the mulched surface.
export function lawnGrade(x, z, base, deck) {
  const u = x - cx,
    v = z - cz,
    r = Math.hypot(u, v)
  const delta = r - radius,
    a = Math.atan2(v, u)
  if (delta > 0.8 || a < start - 0.16 || a > end + 0.16) return base
  const lower = -11.8443 - 0.2326 * (u - 0.018) + 0.0198 * (v - 0.037) - 0.0279 * (u - 0.018) ** 2
  const t = limit((a - start + 0.16) / 0.3) * limit((end + 0.16 - a) / 0.3)
  if (deck && delta < -0.11) return base + Math.max(0, inner(r) - base) * t
  const alpha = limit((0.8 - delta) / 0.66) * limit((delta + 0.7) / 0.41)
  return base + Math.min(0, lower - base) * t * alpha
}
export function academicLawn(art, bush, rnd, fan) {
  const { poly, shape } = art
  const pos = (a, r, y) => [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]
  const wedge = (a, b, r, depth, top, base, tone) => {
    const f = pos(a, r, top),
      g = pos(b, r, top)
    const p = pos(a, r - depth, top),
      q = pos(b, r - depth, top)
    const h = pos(a, r, base),
      i = pos(b, r, base)
    poly([f, g, q, p], tone)
    poly([f, h, i, g], tone)
    poly([f, p, pos(a, r - depth, base), h], tone)
    poly([g, i, pos(b, r - depth, base), q], tone)
  }
  const section = (end - start) / 16
  const tones = ['#a0896f', '#bbab90', '#a08566', '#957b5e', '#b19c80', '#a58f74']
  for (let i = 0; i < 16; i++) {
    const a = start + i * section,
      b = a + section
    // Dark backing shows only through the joints.
    wedge(a, b, radius + 0.005, 0.23, cap - 0.029, cap - 0.816, '#655949')
    poly(
      [
        pos(a, radius - 0.224, cap - 0.03),
        pos(b, radius - 0.224, cap - 0.03),
        pos(b, radius - 0.224, cap - 0.39),
        pos(a, radius - 0.224, cap - 0.39),
      ],
      '#716351',
    )
    const r = radius - 0.199
    poly([pos(a, 0, inner(0)), pos(a, r, inner(r)), pos(b, r, inner(r))], '#69503b')
  }
  // Stagger the joints by half a block on alternate courses.
  for (let j = 0; j < 6; j++) {
    const stagger = (j % 2) * 0.5
    const top = cap - j * 0.114
    for (let i = 0; i < 16 + stagger; i++) {
      const a = Math.max(start, start + (i - stagger) * section) + 0.00155
      const b = Math.min(end, start + (i + 1 - stagger) * section) - 0.00155
      const tone = tones[Math.floor(rnd() * tones.length)]
      wedge(a, b, radius + 0.003 + rnd() * 0.023 + 0.013 * j, 0.222 + 0.013 * j, top, top - 0.108, tone)
    }
  }
  // The long hedge wraps the end of the academic wing. Match measured
  // canopy heights instead of stepping down with the slope of the lawn.
  function hedge(u, v) {
    const [x, z] = world(academicAxis, u, v)
    const y = ground(x, z),
      top = 196.76 + 0.2 * limit(Math.abs(v + 4) / 8) + rnd() * 0.114 - 206
    const h = top - y
    shape('crown', x, y + h * 0.436, z, 1.925, h * 1.098, 1.975, '#2f4523', rnd() * 3.142)
    bush(x, z, h * 0.98, 1.88 + rnd() * 0.17, false, y + 0.067)
    for (let k = 0; k < 6; k++) {
      const a = k * 1.047 + rnd() * 0.214
      const low = k % 3 === 0
      fan(
        x + 0.706 * Math.cos(a),
        y + (low ? 0.27 : 0.623) * h,
        z + 0.706 * Math.sin(a),
        0.96 + rnd() * 0.343,
        h * (low ? 0.773 : 0.87),
        a,
        ['#34482a', '#395128', '#4b672c', '#506b34'][Math.floor(rnd() * 4)],
        2,
      )
    }
  }
  for (let j = 0; j < 19; j++) hedge(26.553 + 0.188 * rnd(), -14.29 + j * 0.859)
  for (let j = 0; j < 3; j++) hedge(24.018 + j * 0.859, -14.33 + 0.174 * rnd())
}
