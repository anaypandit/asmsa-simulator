import { world, academicAxis, volume, segmentBox } from './layout.js'
import { ground } from './elevation.js'
import { stoneFinish } from './pavement-finish.js'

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

// A second, low bed faces Pine Street. The circular grade break and
// both slopes come from the March 2025 scan. The City aerial shows a
// dark patch reaching only partway back uphill, with no standing tree.
const pineX = 119.249,
  pineZ = 29.297,
  edge = 2.123
const pineArc = (a, r) => [pineX + r * Math.cos(a), pineZ + r * Math.sin(a)]
const fill = (u, v) => -11.837 + 0.005 * u + 0.083 * v
const cuts = 22
export const pineSoil = Array.from({ length: cuts * 2 }, (_, i) => {
  const t = (i * Math.PI) / cuts
  return [pineX + 2.012 * Math.cos(t), pineZ + (i < cuts ? 1.24 : 2.012) * Math.sin(t)]
})
function pineBed(x, z, base, deck) {
  const u = x - pineX,
    v = z - pineZ,
    d = Math.hypot(u, v) - edge
  if (d > 0.7 || v > 1.34) return base
  const soil = fill(u, v)
  const grass = -12.072 + 0.015 * u + 0.244 * v + 0.007 * v * v
  // Keep coarse terrain triangles below the edge. A piece of the
  // fitted soil plane covers the join, flush with the walkable grade.
  const t = limit((1.34 - v) / 1.15) * limit((0.7 - d) / 0.56)
  const front = limit((0.12 - v) / 0.33)
  const apron = limit((d + 0.76) / 0.47)
  const lower = deck ? (d > -0.115 ? grass : soil) : soil - 0.025 + (grass - soil + 0.025) * apron
  const back = limit((-0.09 - d) / 0.61)
  const y = soil + (lower - soil) * front
  return base + (y - base) * t * Math.max(front, back)
}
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
  ...Array.from({ length: cuts }, (_, i) => {
    const a = -Math.PI + (i * Math.PI) / cuts,
      b = a + Math.PI / cuts
    const top = fill(edge * Math.cos(a), edge * Math.sin(a)) + 0.073
    return {
      ...segmentBox(pineArc(a, edge - 0.115), pineArc(b, edge - 0.115), 0.236, 0.79, top - 0.79),
      kind: 'wall',
    }
  }),
]

// The gridded DEM smooths the 50 cm step. Keep the grass under the
// inside of the wall low, and bridge across it with the mulched surface.
export function lawnGrade(x, z, base, deck) {
  if (x < 123) return pineBed(x, z, base, deck)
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
  const wedge = (a, b, r, depth, top, base, tone, at = pos) => {
    const f = at(a, r, top),
      g = at(b, r, top)
    const p = at(a, r - depth, top),
      q = at(b, r - depth, top)
    const h = at(a, r, base),
      i = at(b, r, base)
    poly([f, g, q, p], tone)
    poly([f, h, i, g], tone)
    poly([f, p, at(a, r - depth, base), h], tone)
    poly([g, i, at(b, r - depth, base), q], tone)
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
  // Block sizes and individual joints are estimated. Keep the downhill
  // edge level within each block, rising slightly toward the two ends.
  const at = (a, r, y) => {
    const [x, z] = pineArc(a, r)
    return [x, y ?? fill(x - pineX, z - pineZ), z]
  }
  const pitch = Math.PI / cuts
  for (let i = 0; i < cuts; i++) {
    const a = -Math.PI + i * pitch,
      b = a + pitch
    const foot = edge - 0.23
    const top = at((a + b) / 2, edge)[1] + 0.073
    wedge(a, b, edge, 0.23, top - 0.02, top - 0.814, '#6e5e50', at)
    poly([at(a, foot, top), at(b, foot, top), at(b, foot, top - 0.32), at(a, foot, top - 0.32)], '#816e58')
    poly([at(a, 0), at(a, foot + 0.02), at(b, foot + 0.02)], '#604333', stoneFinish)
    for (let j = 0; j < 6; j++) {
      const y = top - j * 0.112,
        lip = 0.014 + j * 0.012
      wedge(a + 0.002, b - 0.002, edge + lip, 0.23 + lip, y, y - 0.105, tones[(i * 7 + j * 5) % 6], at)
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
