import { frame, half, seed } from './model.js'
import { ft } from './wellness.js'
import { ink, paper, steel } from './furniture.js'
import { toilet } from './bath-fixtures.js'

const stainless = 'brushed #a4a199'
const porcelain = 'glaze #ecebe3'
const sides = [-1, 1]
function mosaic(south) {
  // Original tessellation based on the color fields on A9.03. The
  // placement of the light tiles is repeatable across visits.
  return (g, W, H) => {
    const rnd = seed(634)
    g.fillStyle = south ? '#835228' : '#183229'
    g.fillRect(0, 0, W, H)
    const r = W / 80
    for (let j = -1; j <= H / r; j++)
      for (let i = 0; i <= 54; i++) {
        const x = i * 1.5 * r,
          y = (j + (i % 2) / 2) * 1.732 * r
        const band = (y / H - 0.475) / 0.118
        g.beginPath()
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3
          g.lineTo(x + Math.cos(a) * r * 0.94, y + Math.sin(a) * r * 0.94)
        }
        g.closePath()
        const light = (south ? 0.83 : 0.94) * Math.exp((-band * band) / 2)
        g.fillStyle =
          rnd() < light
            ? rnd() > 0.45
              ? '#eae5dc'
              : '#d2c6b0'
            : south
              ? rnd() > 0.3
                ? '#d59c48'
                : '#c58e40'
              : rnd() > 0.21
                ? '#1c573c'
                : '#205f43'
        g.fill()
      }
  }
}
function lavatory(f) {
  f.box(0, 0.743, 0.012, 0.483, 0.105, 0.058, porcelain)
  f.soft(0, 0.73, 0.189, 0.216, 0.17, 0.215, porcelain)
  f.soft(0, 0.521, 0.145, 0.185, 0.342, 0.21, porcelain)
  f.soft(0, 0.754, 0.242, 0.595, 0.142, 0.452, porcelain)
  f.soft(0, 0.82, 0.263, 0.511, 0.033, 0.317, 'glaze #bebdb3')
  f.soft(0, 0.824, 0.267, 0.464, 0.027, 0.292, 'glaze #deddd6')
  f.cyl(0, 0.838, 0.224, 0.05, 0.006, stainless)
  f.cyl(0, 0.908, 0.082, 0.038, 0.18, steel)
  f.rod([0, 0.995, 0.086], [0, 0.99, 0.195], 0.033, steel)
  f.cyl(0, 0.976, 0.196, 0.035, 0.044, stainless)
  f.cylinder(0.036, 0.941, 0.082, 0.039, 0.058, 0.039, stainless, 0, 0, half)
  f.rod([0.068, 0.94, 0.082], [0.073, 1, 0.08], 0.016, steel)
  f.block(0, 0.23, 0.597, 0.466, 1.032)
}
function dispenser(f) {
  f.box(0, 1.093, 0.015, 0.445, 1.228, 0.056, stainless)
  f.box(0, 1.462, 0.047, 0.413, 0.474, 0.018, 'metal #d3cfc6')
  f.box(0, 1.054, 0.046, 0.403, 0.331, 0.019, 'metal #625c51')
  f.box(0, 1.2, 0.066, 0.343, 0.019, 0.045, ink)
  f.soft(0, 0.71, 0.098, 0.435, 0.482, 0.181, steel)
  f.soft(0, 0.945, 0.104, 0.389, 0.027, 0.139, '#4d4538')
  f.block(0, 0.099, 0.433, 0.159, 1.723)
}
function bay(g, d, south) {
  g.box(0, 1.5, -0.032, d, 3, 0.064, '#d0c5b7')
  g.panel(0, 1.514, 0.005, d, 3.028, 'wellness-mosaic-' + south, mosaic(south))
  for (const side of sides) {
    const a = g.at(0.483 * side, 0)
    a.box(0, 1.507, 0.025, 0.641, 0.936, 0.044, steel)
    lavatory(a)
  }
  g.mirror(0, 1.507, 0.052, 1.582, 0.893, 2, 0.35)
  g.soft(0, 1.139, 0.062, 0.101, 0.195, 0.117, paper)
  g.cyl(0, 1.034, 0.099, 0.031, 0.028, steel)
  g.box(0, 2.508, 0.068, 1.889, 0.085, 0.132, ink)
  g.box(0, 2.463, 0.077, 1.779, 0.015, 0.077, 'glow #fff9dd')
  g.light(0, 2.386, 0.213, 2.416, 0.636, '#fff6ed', true)
  for (const side of sides) {
    const returnDepth = (south ? side === -1 : side === 1) ? 0.794 : 3.893
    const q = g.at((side * d) / 2, 0, -side * half)
    const x = (side * returnDepth) / 2
    q.box(x, 1.524, -0.011, returnDepth, 3.046, 0.031, '#e6e0d4')
    for (let j = 1; j < 10; j++) q.box(x, j * 0.3048, 0.006, returnDepth, 0.005, 0.004, '#8c847c')
    for (let i = 1; i < returnDepth / 1.216; i++)
      q.box(side * i * 1.216, 1.524, 0.006, 0.004, 3.046, 0.006, '#999189')
    dispenser(q.at(0.476 * side, 0.012))
  }
}

function cubicles(q, north, d) {
  // The accessible stall is deeper than the small bay. The outer
  // dispenser side changes between the two mirrored arrangements.
  const metal = 'metal #a8a39e'
  const divider = north ? -0.281 : 0.281
  const panel = (x, v, len, a = 0) => {
    const p = q.at(x, v, a)
    p.box(0, 1.081, 0, len, 1.816, 0.036, metal)
    p.box(0, 1.986, 0, len, 0.031, 0.049, 'metal #77766e')
    for (const s of sides) p.box(s * (len / 2 - 0.034), 0.105, 0, 0.048, 0.211, 0.044, stainless)
    p.block(0, 0, len, 0.048, 2)
  }
  const rear = north ? 1 : -1
  panel(divider, 0.751, 1.5, half)
  const width = d / 2 + 0.281
  const x = divider + (rear * width) / 2
  panel(x, 1.513, width)
  const first = q.at(x, 0)
  toilet(first.at(-rear * 0.245, 0.356))
  first.box(0.008, 1.212, 1.552, 0.177, 0.042, 0.027, steel)
  first.rod([-0.489, 0.852, 0.105], [0.534, 0.852, 0.105], 0.031, steel)
  const next = q.at(-rear * (d / 4 + 0.141), 0)
  if (north) {
    toilet(next.at(0, 0.354))
    panel(-rear * (d / 4 + 0.14), 1.515, d / 2 - 0.281)
    next.box(-0.199, 1.028, 1.551, 0.119, 0.045, 0.027, steel)
  } else {
    next.box(0, 0.674, 0.019, 0.311, 0.563, 0.098, porcelain)
    next.soft(0, 0.672, 0.116, 0.352, 0.655, 0.18, porcelain)
    next.soft(0, 0.482, 0.243, 0.382, 0.23, 0.313, porcelain)
    next.cyl(0, 1.021, 0.102, 0.045, 0.136, steel)
    next.box(0, 1.118, 0.102, 0.091, 0.192, 0.113, steel)
    next.block(0, 0.215, 0.446, 0.42, 1.221)
  }
  // Both cubicles are closed. Keep users clear of the inaccessible
  // region behind the doors, including potential route endpoints.
  q.block(0.018 * rear, 0.74, d - 0.051, 1.495, 1.981)
}

export function wash(f, H) {
  const north = f.room.id === 'wash-north'
  const z = north ? 25.07 : 45.005
  const d = (north ? 8.66 : 8.57) * ft - 0.165
  const at = (x, y, a = 0) => frame(f.model, x * ft, y * ft, a, 0, f.room)
  const side = north ? 1 : -1
  const v = north ? 32.24 : 37.9
  const wall = at(127.49, z, -half)
  bay(wall, d, !north)
  cubicles(at(114.38, z, half), north, d)
  const chase = at(126.17, v)
  const depth = (north ? 5.68 : 5.64) * ft
  chase.box(0, H / 2, 0, 1.052, H, depth - 0.028, 'tile #e4ded4')
  chase.block(0, 0, 1.049, depth - 0.038, H)
  const recessed = at(120.52, v)
  recessed.box(0, H - 0.053, 0, 1.732, 0.098, 0.618, 'tile #f4f0e8')
  for (const x of [119.108, 121.846]) at(x, v).cyl(0, H - 0.114, 0, 0.131, 0.024, 'glow #fff9df')
  recessed.light(0, 2.691, 0, 2.826, 0.756)
  wall.light(0, 2.515, 1.631, 3.21, 1.016, '#fff0d6')
  wall.target(side * 0.443, 2.018, Math.PI + 0.158 * side, 0.061)
}

// A3.02 gives different bay widths and opposing fixture elevations.
// Work in the plan's local feet so the four-foot openings stay centered.
export function showerSuite(f, H) {
  const west = f.room.id === 'wash-west',
    hand = west ? -1 : 1
  const at = (x, z, a = 0) => frame(f.model, x * ft, z * ft, a, 0, f.room)
  const common = west ? 72.26 : 73.18
  const divider = west ? 66.86 : 78.68
  const bayX = west ? 63.63 : 80.86
  const bayZ = west ? 91.72 : 93.38
  const tile = 'tile #e6e3db',
    gray = 'tile #939595'
  const surface = at(common - hand * 0.057, 96, hand * half)
  surface.box(0, H / 2, 0, 11.76 * ft, H, 0.089, gray)
  const vanity = at(common + hand * 0.101, 94.82, hand * half)
  lavatory(vanity)
  vanity.box(0, 1.474, 0.021, 0.577, 0.863, 0.035, stainless)
  vanity.mirror(0, 1.474, 0.047, 0.544, 0.821)
  for (const x of [-0.482, 0.482]) vanity.rod([x, 2.474, -0.011], [x, 2.474, 0.146], 0.034, stainless)
  vanity.rod([-0.562, 2.474, 0.146], [0.562, 2.474, 0.146], 0.042, stainless)
  vanity.box(0, 2.443, 0.154, 1.116, 0.035, 0.033, 'glow #fff7ef')
  vanity.light(0, 2.364, 0.587, 2.686, 0.923)
  const wc = at(common + hand * 1.155, 100.07, hand * half)
  toilet(wc)
  if (west) {
    const rail = at(70.39, 101.54, Math.PI)
    rail.rod([-0.516, 0.877, 0.065], [0.521, 0.877, 0.065], 0.035, steel)
    for (const x of [-0.481, 0.481]) rail.rod([x, 0.877, 0.077], [x, 0.877, -0.124], 0.032, steel)
    surface.rod([1.568, 0.87, 0.099], [0.359, 0.87, 0.099], 0.037, steel)
    for (const x of [0.442, 1.507]) surface.rod([x, 0.87, 0.011], [x, 0.87, 0.102], 0.032, steel)
    for (const y of [1.029, 1.458]) surface.rod([0.442, y, 0.021], [0.442, y, 0.085], 0.034, steel)
    surface.rod([0.442, 1.009, 0.085], [0.442, 1.478, 0.085], 0.041, steel)
  }
  for (const [min, max] of [
    [90.16, 95.52],
    [99.52, 101.98],
  ]) {
    const q = at(divider, (min + max) / 2)
    const depth = (max - min) * ft
    q.box(0, H / 2, 0, 0.129, H, depth, tile)
    q.block(0, 0, 0.13, depth, H)
    q.box(0, 0.048, 0, 0.136, 0.096, depth + 0.012, 'tile #a39f98')
  }
  dispenser(at(divider - hand * 0.24, 94.25, -hand * half))
  const shower = at(bayX, bayZ)
  const sw = (west ? 3.14 : 3.78) * ft,
    sd = (west ? 3.04 : 3.21) * ft
  const edge = -sd / 2
  shower.box(0, 0.021, 0, sw, 0.042, sd, 'stone #deddd9')
  shower.cyl(0, 0.047, 0, 0.081, 0.011, steel)
  for (let i = -1; i <= 1; i++) shower.box(i * 0.017, 0.054, 0, 0.007, 0.005, 0.053, ink)
  shower.box(0, 1.123, edge, sw, 2.178, 0.038, 'glaze #dcdbd6')
  for (const s of sides) {
    const x = s * (sw / 2 - 0.012)
    shower.box(x, 1.114, 0, 0.041, 2.181, sd, 'glaze #e3e1db')
    shower.box(x, 1.114, sd / 2, 0.058, 2.21, 0.061, 'metal #d1cfca')
    shower.rod([x * 0.862, 0.882, -0.359], [x * 0.862, 0.882, 0.335], 0.031, steel)
    for (const z of [-0.315, 0.274]) shower.rod([x, 0.882, z], [x * 0.862, 0.882, z], 0.028, steel)
  }
  if (!west) {
    const chase = at(bayX, 90.899)
    chase.box(0, H / 2, 0, sw + 0.046, H, 0.389, tile)
    chase.block(0, 0, sw + 0.054, 0.389, H)
  } else {
    // The accessible insert has a wider dressing area beside it.
    const returnWall = at(66.063, 91.757)
    returnWall.box(0, H / 2, 0, 0.38, H, 0.958, tile)
    returnWall.block(0, 0, 0.38, 0.958, H)
    shower.box(sw / 2 - 0.198, 0.468, 0.007, 0.374, 0.049, 0.518, 'glaze #faf5e6')
    for (const z of [-0.179, 0.179])
      shower.rod([sw / 2, 0.128, z], [sw / 2 - 0.298, 0.441, z], 0.036, steel)
  }
  shower.rod([0, 0.963, edge + 0.071], [0, 2.028, edge + 0.071], 0.025, steel)
  shower.cylinder(0, 1.015, edge + 0.061, 0.133, 0.082, 0.133, steel, 0, half)
  shower.rod([0, 1.974, edge + 0.071], [0, 1.906, edge + 0.351], 0.037, steel)
  shower.cylinder(0, 1.883, edge + 0.339, 0.117, 0.041, 0.133, steel, 0, -0.243)
  shower.rod([-sw / 2, 2.138, sd / 2], [sw / 2, 2.138, sd / 2], 0.024, steel)
  for (let i = 0; i < 6; i++) {
    const x = hand * (sw / 2 - 0.043 - i * 0.033)
    shower.soft(x, 1.139, sd / 2 + (i % 2) * 0.018, 0.054, 1.873, 0.057, 'fabric #e3e0d6')
    shower.rod([x, 2.065, sd / 2], [x, 2.151, sd / 2], 0.008, steel)
  }
  const bench = at(west ? 64.43 : 80.84, 100.94)
  const wide = west ? 1.311 : 1.042
  for (let i = 0; i < 5; i++) bench.box(0, 0.465, (i - 2) * 0.088, wide, 0.046, 0.078, 'oak #be9064')
  for (const x of [-wide * 0.376, wide * 0.376]) {
    bench.box(x, 0.225, 0, 0.044, 0.443, 0.307, steel)
    bench.box(x, 0.021, 0, 0.123, 0.034, 0.368, stainless)
  }
  bench.block(0, 0, wide, 0.423, 0.484)
  bench.shade(0, 0, wide, 0.568)
  for (const [x, z] of [
    [west ? 69.37 : 75.92, 97.65],
    [bayX, 97.09],
  ]) {
    const p = at(x, z)
    p.cyl(0, H - 0.016, 0, 0.181, 0.034, steel)
    p.cyl(0, H - 0.036, 0, 0.134, 0.012, 'glow #fff9ed')
    p.light(0, H - 0.156, 0, 3.106, 0.841, '#fff2de')
  }
  at(west ? 69.402 : 75.798, 91.851).target(0, 0, hand * 0.056, 0.248)
}
