import { frame } from './construction.js'
import { endPiers } from './layout.js'

// The west ends look similar on a plan but the metal stair enclosures,
// projecting masonry blades and glazed bays have distinct setbacks.
// The north face is visible in ASMSA's upper court photo. Apply its
// window detail to the other end where the measured profiles agree.
export function courtEnd(art, side) {
  const { wall, box, bar, face } = frame(art)
  const { blade, corner, metal, stair } = endPiers.find((b) => b.side === side)
  const base = side < 0 ? 213.181 : 213.204
  const shift = side < 0 ? 0 : -0.116
  const at = (t) => side * (t + shift)
  const panel = (b, color, mat, low = 212.683) => {
    box(b.x - b.w / 2, b.x + b.w / 2, b.z - b.d / 2, b.z + b.d / 2, low, b.y + b.h + 206, color, mat)
  }
  const zinc = '#505760',
    trim = '#82908f',
    seal = '#2f3536',
    sandstone = '#dac8a4'
  panel(blade, sandstone, art.masonry)
  panel(corner, sandstone, art.masonry)
  // Extend the recessed masonry below the metal down to the
  // lower parking-lot walk, where the ground falls away sharply.
  box(
    metal.x - metal.w / 2 + 0.043,
    metal.x + metal.w / 2,
    metal.z - metal.d / 2 + 0.035,
    metal.z + metal.d / 2 - 0.035,
    210.61,
    212.69,
    '#b48a63',
    art.buffBrick,
  )
  panel(metal, zinc)
  panel(stair, seal)
  box(-81.502, -79.965, blade.z - 0.301, blade.z + 0.301, 223.65, 223.738, '#8a8880')
  // Standing seams are visible down the outside strip and over the bay.
  const cl = wall('x-', -80.565)
  const top = (t) => 222.832 + 0.08484 * t
  for (let t = 23.122 + shift; t < 26.84; t += 0.339) {
    cl.panel(side * t, 0.027, 213.047, top(t), 0.054, '#3e4449')
  }
  for (let t = 12.946; t < 23.16; t += 0.667) {
    const z = side * t
    cl.panel(z, 0.675, 223.461, top(t), 0.039, zinc)
    cl.panel(z - side * 0.332, 0.034, 223.451, top(t), 0.083, '#3f4348')
  }
  box(
    -80.625,
    -79.881,
    Math.min(side * 12.61, side * 23.55),
    Math.max(side * 12.61, side * 23.55),
    223.398,
    223.48,
    '#64605a',
  )
  // The short end wall extends half a metre into the court.
  box(
    -79.927,
    -78.844,
    corner.z - corner.d / 2,
    corner.z + corner.d / 2,
    212.816,
    223.216,
    sandstone,
    art.masonry,
  )
  const ws = wall('x-', -80.311)
  const foot = base + 0.033
  ws.pane(stair.z, stair.d - 0.063, foot, 223.375, {
    trim,
    frame: 0.071,
    rails: [215.33, 217.03, 220.23],
    sill: false,
    tint: '#576967',
  })
  const front = wall('x-', -79.94)
  const door = (where, t, y, w) => {
    const clear = w - 0.13
    where.pane(t, clear, y + 0.072, y + 2.116, {
      trim: '#aeb4ae',
      rails: [y + 1.11],
      reveal: 0.052,
      offset: 0.151,
      frame: 0.083,
      sill: false,
      tint: '#475555',
    })
    where.panel(t, w, y, y + 0.095, 0.238, trim)
    where.panel(t, w, y - 0.058, y, 0.368, '#c7bfb1')
    where.panel(t - side * 0.37, 0.042, y + 0.828, y + 1.293, 0.278, '#bdb9ac')
    where.panel(t - side * 0.37, 0.026, y + 0.898, y + 1.23, 0.346, seal)
  }
  door(ws, stair.z, foot, 1.157)
  const outer = at(20.847),
    inner = at(14.73 - shift + (side > 0 ? 0.107 : 0))
  const middle = at(19.377)
  const yEnd = 223.328
  for (const [a, b, off] of [
    [outer, middle, 0.012],
    [middle, inner, 0.057],
  ]) {
    front.pane((a + b) / 2, Math.abs(b - a), base, yEnd, {
      offset: off,
      trim: seal,
      tint: '#567278',
      reveal: 0.067,
      frame: 0.083,
      sill: false,
      rails: [217.302, 220.296],
    })
    for (const y of [217.32, 220.296]) {
      front.panel((a + b) / 2, Math.abs(b - a), y - 0.048, y + 0.046, 0.061, trim, art.simple, 0.164)
    }
  }
  for (const t of [20.832, 19.367, 18.003, 14.75]) {
    const v = t === 14.75 ? inner : at(t)
    front.panel(v, 0.072, base, yEnd, 0.212, trim)
  }
  const rib = at(16.421)
  front.panel(rib, 0.286, base, 223.456, 0.349, '#a2aeb0')
  front.panel(rib, 0.182, base - 0.035, 223.486, 0.386, '#b0babb')
  // Offset rails follow the rhythm of the three stacked lites.
  for (const y of [215.239, 218.149, 221.243]) {
    for (const [a, b] of [
      [outer, at(18.028)],
      [rib, inner],
    ]) {
      front.panel((a + b) / 2, Math.abs(a - b), y - 0.031, y + 0.037, 0.064, trim, art.simple, 0.129)
    }
  }
  for (const y of [214.41, 216.46, 219.283, 222.47])
    front.panel(at(17.19), 1.49, y - 0.029, y + 0.035, 0.188, trim)
  door(front, at(20.177), base, 1.112)
  // Low sill and framed returns visible to either side of the door.
  front.panel(at(17.091), 4.65, 212.63, base + 0.042, 0.119, '#aeaa9e')
  for (const y of [217.25, 220.237]) {
    front.panel(at(17.016), 4.43, y - 0.388, y - 0.037, 0.074, '#34434c', art.simple, 0.086)
    front.panel(at(17.016), 4.43, y - 0.411, y - 0.361, 0.078, trim, art.simple, 0.104)
  }
  front.panel(at(19.362), 0.183, base, 217.19, 0.191, seal, art.simple, 0.067)
  front.panel(at(20.197), 1.434, 216.91, 217.236, 0.179, seal)
  // The two paths continue under the overhang up to the doors.
  for (const [x, z, y] of [
    [-80.004, at(20.175), base],
    [-80.338, stair.z, foot],
  ]) {
    const a = x - 0.27,
      b = x - 1.08
    const sideY = side > 0 ? 213.178 : 213.155
    face(
      [
        [a, z - 0.693, y - 0.005],
        [a, z + 0.693, y - 0.005],
        [b, z + 0.693, sideY - 0.01],
        [b, z - 0.693, sideY - 0.01],
      ],
      '#ded6c6',
    )
  }
  // Small shielded lamp on the blade.
  const b = wall('x-', -81.464)
  b.panel(blade.z, 0.338, 215.719, 215.903, 0.157, seal)
  b.panel(blade.z, 0.228, 215.704, 215.75, 0.161, '#f2d7ab', art.light)
  bar([-81.473, blade.z, 215.888], [-81.714, blade.z, 215.835], 0.089, '#575d5b')
}
