import { half, sequence } from './model.js'
import { sofa, table, lineLight, book, planter, print, cabinet, steel, ink, cup } from './furniture.js'
import { toilet } from './bath-fixtures.js'
import { galleryFlight, westStore } from './vault-stair.js'

const dark = 'oak #614533'
const casework = 'oak #875f42'
const cushion = 'fabric #415955'

// The room uses are documented. These movable pieces, the finishes
// and the contents of the storage spaces are representative.
function greenRoom(g, H) {
  lineLight(g.at(-6.55, 13.97, half), 3.248, H, 0.185)
  const lounge = g.at(-8.565, 14.12, half)
  sofa(lounge, 2.293, cushion)
  print(lounge.at(0, -0.498, 0, 1.773), 1.806, 0.914, 8)
  const q = lounge.at(0, 1.134)
  table(q, 1.509, 0.592, 0.428, dark)
  book(q.at(0.383, 0.074, 0.152, 0.428), 0.199, '#967137')
  book(q.at(0.342, 0.063, 0.081, 0.46), 0.178, '#53636b')
  cup(q.at(-0.457, 0.096, 0, 0.428))
  planter(g.at(-8.624, 15.889), 1.46)
  const cupboard = g.at(-3.874, 14.177, -half)
  cabinet(cupboard, 1.8, 0.934, 2.342, casework)
  for (const h of [0.148, 1.69, 2.258]) cupboard.box(0, h, 0.49, 1.797, 0.028, 0.016, dark)
  const side = g.at(-5.611, 11.799)
  cabinet(side, 1.452, 0.588, 0.87, dark)
  print(side.at(-0.092, -0.344, 0, 1.666), 1.403, 0.769, 3)
  for (let i = 0; i < 3; i++) cup(side.at(0.211 + 0.183 * i, 0.071, 0, 0.871))
  const jug = side.at(-0.521, 0, 0, 0.871)
  jug.cyl(0, 0.169, 0, 0.169, 0.336, steel)
  jug.cyl(0, 0.356, 0, 0.147, 0.052, ink)
  for (const s of [-1, 1]) jug.rod([0.071, 0.201 + s * 0.094, 0], [0.14, 0.201 + s * 0.094, 0], 0.017, ink)
  jug.cyl(0.14, 0.201, 0, 0.018, 0.194, ink)
  g.target(-4.549, 15.932, -2.11, 0.193)
}
function rack(q) {
  q.block(0, 0, 1.414, 0.557, 1.761)
  for (const s of [-1, 1]) {
    const at = q.at(s * 0.666, 0)
    at.box(0, 0.107, 0, 0.057, 0.045, 0.536, steel)
    at.cyl(0, 0.888, 0, 0.039, 1.61, steel)
    for (const b of [-1, 1]) at.cylinder(0, 0.048, b * 0.214, 0.088, 0.049, 0.088, ink, 0, 0, half)
    q.box(0, 0.109, 0.191 * s, 1.349, 0.039, 0.039, steel)
  }
  q.rod([-0.703, 1.692, 0], [0.703, 1.692, 0], 0.037, steel)
  const colors = ['#343f4e', '#606a72', '#eee5d0', '#413e39']
  sequence(-0.484, 0.328, 8, (x, i) => {
    const t = q.at(x, 0, half + 0.061 * Math.cos(i * 3.18))
    t.rod([0, 1.548, 0], [0, 1.724, 0], 0.011, steel)
    for (const side of [-1, 1]) t.rod([0, 1.57, 0], [side * 0.225, 1.462, 0], 0.029, casework)
    t.rod([-0.225, 1.462, 0], [0.225, 1.462, 0], 0.018, casework)
    if (i > 3) return
    const color = 'fabric ' + colors[i]
    t.soft(0, 1.146, 0, 0.381, 0.749, 0.089, color)
    t.soft(0, 1.505, 0, 0.183, 0.113, 0.071, color)
    for (const side of [-1, 1])
      t.soft(side * 0.211, 1.212, 0, 0.078, 0.593, 0.073, color, 0, 0, side * 0.081)
  })
}
function dressing(g, H) {
  lineLight(g.at(6.697, 14.104, half), 3.211, H, 0.17)
  rack(g.at(5.865, 11.829))
  // A single reflection pass serves both stations. The pair of
  // stools tucks partly beneath the counter so the aisle stays clear.
  const q = g.at(9.113, 13.903, -half)
  const w = 3.152
  q.box(0, 0.8, 0.303, w, 0.074, 0.594, 'stone #d1caca')
  q.box(0, 0.715, 0.306, w - 0.029, 0.105, 0.557, casework)
  q.box(0, 0.896, 0.029, w, 0.131, 0.057, 'stone #c3b9aa')
  q.box(0, 1.574, 0.026, w, 1.148, 0.054, dark)
  q.mirror(0, 1.574, 0.06, 2.976, 1.045, 2, 0.152)
  q.block(0, 0.311, w, 0.611, 0.857)
  for (const x of [-1.549, 0, 1.549]) {
    q.box(x, 0.35, 0.296, 0.041, 0.709, 0.534, casework)
    const p = q.at(x, 0.064)
    p.box(0, 1.571, 0, 0.104, 1.127, 0.053, steel)
    p.box(0, 1.571, 0.045, 0.081, 1.078, 0.059, 'glow #fff2d4')
    p.light(0, 1.59, 0.083, 1.001, 0.37, '#fff2df')
  }
  for (const s of [-1, 1]) {
    const t = q.at(0.774 * s, 0.835)
    t.block(0, 0, 0.444, 0.444, 0.491)
    t.cyl(0, 0.036, 0, 0.391, 0.072, steel)
    t.cyl(0, 0.252, 0, 0.064, 0.397, steel)
    t.cyl(0, 0.419, 0, 0.399, 0.036, steel)
    t.cyl(0, 0.468, 0, 0.414, 0.069, 'leather #4a4746')
    t.shade(0, 0, 0.478, 0.478)
    t.box(0, 1.013, -0.77, 0.167, 0.092, 0.017, '#e4dfd6')
    for (const k of [-1, 1]) t.cylinder(0.042 * k, 1.013, -0.759, 0.047, 0.014, 0.047, '#b9b6ac', 0, half)
    const tray = t.at(0.426 * s, -0.481, 0, 0.838)
    tray.soft(0, 0.027, 0, 0.284, 0.043, 0.167, 'oak #795746')
    for (let i = 0; i < 3; i++) {
      const h = [0.105, 0.13, 0.071][i]
      tray.cyl(i * 0.079 - 0.079, h / 2 + 0.046, 0, 0.066, h, i === 1 ? '#a17255' : '#ddd2bd')
      tray.cyl(i * 0.079 - 0.079, h + 0.059, 0, 0.043, 0.031, ink)
    }
  }
  g.target(5.604, 15.854, 2.246, 0.144)
}
function wash(g, H) {
  const q = g.at(3.954, 13.854, half)
  lineLight(g.at(4.452, 14.198), 1.095, H, 0.144)
  toilet(g.at(3.984, 14.608, half))
  q.soft(0, 0.807, 0, 0.698, 0.152, 0.488, 'glaze #edece4')
  q.soft(0, 0.884, 0.056, 0.546, 0.014, 0.263, 'glaze #c7cac5')
  q.cyl(0, 0.892, 0.024, 0.049, 0.013, steel)
  q.cyl(0, 0.943, -0.153, 0.047, 0.127, steel)
  q.box(0, 1, -0.077, 0.05, 0.029, 0.164, steel)
  q.cyl(0, 0.635, -0.065, 0.059, 0.245, steel)
  q.rod([0, 0.529, -0.065], [0, 0.529, -0.342], 0.058, steel)
  q.box(0, 1.591, -0.314, 0.525, 0.79, 0.05, steel)
  q.box(0, 1.591, -0.284, 0.621, 0.994, 0.041, steel)
  q.mirror(0, 1.591, -0.259, 0.578, 0.953)
  q.block(0, 0, 0.698, 0.489, 0.883)
  const rail = g.at(4.274, 15.036)
  rail.rod([-0.479, 0.825, 0], [0.479, 0.825, 0], 0.037, steel)
  for (const s of [-1, 1]) rail.rod([s * 0.431, 0.825, 0], [s * 0.431, 0.825, 0.116], 0.027, steel)
  g.target(4.878, 14.174, -1.47, 0.376)
}
function storage(g) {
  // A narrow trolley of folded chairs and smooth banquet table tops
  // leave a usable strip in each of the two spaces under the gallery.
  const west = g.room.id === 'store-west'
  const q = west ? g.at(-4.441, -8.249, half) : g.at(4.514, -6.437, -half)
  lineLight(west ? g.at(-3.302, -7.635) : g.at(3.783, -6.297), 1.241, 2.79, 0.088)
  // Park the cupboard leaves parallel to their walls. They cannot
  // sweep across the passage or the bottom of the gallery stair.
  for (const s of west ? [-1, 1] : [1]) {
    const door = west ? g.at(-3.16 + s * 1.164, westStore + 0.149) : g.at(2.693, -7.424, 0)
    const w = west ? 0.731 : 0.901
    door.box(0, 1.082, 0, w, 2.164, 0.051, dark)
    for (const side of [-1, 1]) {
      door.box(0, 1.075, 0.031 * side, w - 0.095, 2.065, 0.022, casework)
      door.box(w * 0.5 - 0.098, 1.015, 0.061 * side, 0.077, 0.149, 0.041, steel)
      door.rod([w * 0.5 - 0.093, 1.004, 0.099 * side], [w * 0.5 - 0.206, 1.004, 0.099 * side], 0.019, steel)
    }
    door.block(0, 0, w, 0.084, 2.165, 0, 0, 'wall')
  }
  q.block(0, 0, 0.843, 1.089, 1.261)
  q.box(0, 0.145, 0, 0.796, 0.067, 1.064, ink)
  for (const s of [-1, 1]) {
    q.box(s * 0.353, 0.551, -0.487, 0.042, 0.845, 0.046, ink)
    for (const t of [-1, 1]) q.cylinder(s * 0.343, 0.067, t * 0.452, 0.128, 0.052, 0.128, ink, 0, 0, half)
  }
  q.rod([-0.367, 0.961, -0.487], [0.367, 0.961, -0.487], 0.04, ink)
  sequence(-0.398, 0.471, 7, (z) => {
    const t = q.at(0, z)
    if (west) {
      t.cylinder(0, 0.611, 0, 0.867, 0.072, 0.867, 'oak #aa957c', 0, half)
      for (const s of [-1, 1]) t.box(0.171 * s, 0.642, 0.058, 0.031, 0.634, 0.028, steel)
      return
    }
    for (const s of [-1, 1]) t.box(s * 0.224, 0.715, 0, 0.034, 1.081, 0.038, ink)
    for (const y of [0.603, 1.11]) t.soft(0, y, 0, 0.429, y > 1 ? 0.195 : 0.436, 0.071, 'leather #3b3b40')
    t.box(0, 0.309, 0, 0.461, 0.034, 0.032, steel)
  })
  if (west) g.target(-2.273, -7.496, -half, 0.412)
  else g.target(2.577, -6.054, half, 0.393)
}
export function community(f, w, d, H) {
  // These room footprints are not symmetric. Use the same coordinates
  // for the casework, the stepped walls and the plan.
  const g = f.at(-f.x, -f.z)
  switch (f.room.kind) {
    case 'chapelLobby':
      lineLight(g.at(-0.583, 15.904), 3.549, H, 0.129)
      // At the shallow outside threshold the wall is close to the
      // camera. Keep the wayfinding plaque small enough to read there.
      g.box(-0.23, 1.557, 15.305, 0.527, 0.176, 0.036, dark)
      g.label(-0.23, 1.587, 15.325, 0.462, 0.09, 'Selig Auditorium', null, '#fff0d1')
      g.label(-0.23, 1.521, 15.325, 0.489, 0.064, '‹ Green room    Dressing room ›', null, '#f8f1e6')
      g.target(0.976, 15.892, -half, 0.114)
      break
    case 'greenRoom':
      greenRoom(g, H)
      break
    case 'dressingRoom':
      dressing(g, H)
      break
    case 'chapelWash':
      wash(g, H)
      break
    case 'chapelStore':
      storage(g)
      break
    case 'galleryStair':
      galleryFlight(f)
      break
    case 'stage':
      f.target(1.05, 0.017, Math.PI - 0.106, 0.113)
      break
    default:
      return false
  }
  return true
}
