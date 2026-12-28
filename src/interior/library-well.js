import { libraryClerestory, wingPlan } from '../wing-bays.js'
import { half } from './model.js'
import { returnStair } from './stairs.js'

// Shared section through the lobby, Sugg Library and upper landing.
// The two curves in the 2024 level diagrams reach the outer edge of
// the first tread. The rail profile and intermediate widths are fitted.
export const shaftX = 5.732
export const west = -7.045,
  east = 0.916,
  north = -4.487,
  south = -north
const flight = 3.175,
  turn = 1.453,
  width = 3.008
export const turnX = shaftX - flight - turn
const back = turnX - 0.046,
  nose = shaftX + 0.005
const throat = width / 2 + 0.045
const breadth = 3.193
// Keep the common stair datum while the high glass steps inward.
export const clerestoryWest = west + (libraryClerestory.x - wingPlan.east)
const opening = [north, clerestoryWest - shaftX, south, east - shaftX]
const curved = [-breadth, back - shaftX, breadth, 0.005]
const steel = 'metal #47494b'
const rim = 'metal #bbbdb7'
const pale = 'plaster #f3f0e7'
const sections = 16
function flare(t) {
  // Rounded edge of the stair opening. Start tangent to the inner
  // glass wall and meet the first tread near its edge.
  return breadth - (breadth - throat) * t * t * (0.842 + 0.158 * t)
}
export function insideWell(x, z) {
  return x >= back && x <= nose && Math.abs(z) < flare((x - back) / (nose - back))
}

function trim(f, up) {
  const floorY = up ? f.room.up.rise - 0.084 : 0
  const bottom = up ? f.room.height : -0.084
  const finish = up ? f.room.ceiling : f.room.floor
  const point = (t, s) => [back + (nose - back) * t, s * flare(t)]
  for (const s of [-1, 1]) {
    for (let j = 0; j < sections; j++) {
      const [x, z] = point(j / sections, s)
      const [u, v] = point((j + 1) / sections, s)
      const outer = s * breadth
      const horizontal = (h) => {
        const points = [
          [x, h, z],
          [u, h, v],
          [u, h, outer],
        ]
        if (j) points.push([x, h, outer])
        return s < 0 ? points.reverse() : points
      }
      // The upper floor plate and the lower ceiling layer share the
      // same boundary, even through the tight end of the arc.
      f.poly(horizontal(floorY), finish)
      f.poly(horizontal(bottom).reverse(), finish)
      f.poly(
        [
          [x, bottom, z],
          [u, bottom, v],
          [u, floorY, v],
          [x, floorY, z],
        ],
        up ? pale : steel,
      )
      const length = Math.hypot(u - x, v - z)
      const a = Math.atan2(z - v, u - x)
      const q = f.at((x + u) / 2, (z + v) / 2, a)
      if (up) {
        q.box(0, bottom + 0.139, 0, length + 0.012, 0.275, 0.086, steel)
        for (const d of [0.023, 0.256]) q.box(0, bottom + d, 0, length + 0.015, 0.031, 0.123, rim)
        continue
      }
      // Glass and steel protect the two sides. A separate strip on
      // the floor guide covers the void between the stair and guard.
      q.box(0, 0.516, 0, length + 0.006, 0.975, 0.016, 'glass #becfca')
      q.box(0, 0.052, 0, length + 0.009, 0.097, 0.086, steel)
      q.box(0, 0.986, 0, length + 0.01, 0.045, 0.044, steel)
      q.rod([-length / 2 - 0.007, 1.068, 0], [length / 2 + 0.007, 1.068, 0], 0.052, rim)
      if (j % 3 === 0 || j === sections - 1) {
        q.box(-length / 2, 0.531, 0, 0.044, 1.082, 0.046, steel)
        q.box(-length / 2, 0.057, 0, 0.096, 0.014, 0.113, rim)
      }
      q.block(0, 0, length + 0.012, 0.071, 1.113, 0, -0.084, 'rail')
      const edge = Math.max(Math.abs(z), Math.abs(v)) - 0.014
      if (edge > throat)
        f.block((x + u) / 2, (s * (throat + edge)) / 2, u - x, edge - throat, 1.083, 0, -0.083, 'void')
    }
    if (!up) {
      f.box(nose, 0.529, s * throat, 0.052, 1.084, 0.046, steel)
      f.box((back + east) / 2, 0.532, s * breadth, back - east + 0.016, 1.085, 0.036, steel)
    }
  }
}

// A lower face in the lobby photo is exposed under the return flight.
// The turn is one panel wide on each side, with no center post.
function lobbyRail(stair, rise) {
  const height = rise / 2 + 0.082
  const run = -width / 4
  stair.beam([run, rise - 0.191, 0], [run, rise / 2 - 0.191, -flight], width / 2 - 0.193, pale, 0.012)
  for (const s of [-1, 1]) {
    const a = stair.at(s * (width / 2 - 0.049), -flight - turn / 2)
    a.box(s * 0.044, height - 0.139, 0, 0.009, 0.284, turn - 0.039, 'metal #646158')
    for (const z of [-turn / 2 + 0.047, turn / 2 - 0.047])
      a.box(s * 0.052, height - 0.139, z, 0.011, 0.316, 0.044, steel)
    for (const h of [-0.309, 0.029])
      a.box(s * 0.045, height + h, 0, 0.024, 0.026, turn + 0.032, 'metal #6e706d')
  }
  const elbow = (a) => [0.058 * Math.cos(a), height + grip, -flight - 0.058 * Math.sin(a)]
  for (let j = 0; j <= 6; j++) {
    const a = (j * Math.PI) / 6
    if (j) stair.rod(elbow(a - Math.PI / 6), elbow(a), 0.044, rim)
    if (j > 0 && j < 6) stair.ball(...elbow(a), 0.045, 0.045, 0.045, rim)
  }
}

// The central steel straps at each post carry two separate edge
// plates. Narrow clear bands between the sheets are visible in P0496.
// Keep one layer of perforations so the stair behind can be seen.
const grip = 1.077
function screen(f, x, from, to, start, end, joined) {
  const run = to - from,
    fall = end - start
  const inclined = Math.abs(fall) > 0.01
  const n = inclined ? 4 : joined ? 1 : 3
  const pt = (t, h, offset = 0) => [x + offset, start + t * fall + h, from + t * run]
  const frame = 'metal #60615d'
  const mesh = 'mesh #777974'
  const side = Math.sign(x) || -1
  f.rod(pt(0, grip), pt(1, grip), 0.044, rim)
  for (const y of [0.132, 0.942]) f.beam(pt(0, y), pt(1, y), 0.035, frame, 0.032)
  for (let i = 0; i <= n; i++) {
    const t = i / n
    // The flights and back rail already supply the two corner posts.
    if (joined) continue
    const [u, y, z] = pt(t, 0)
    // Wide faces sit on the stringer. Small risers hold the grip above.
    f.box(u, y + 0.442, z, 0.046, 1.046, 0.039, steel)
    f.cyl(u, y + 0.995, z, 0.022, 0.157, frame)
    f.box(u, y + 0.047, z, 0.093, 0.039, 0.089, frame)
    if (!inclined || i === 0 || i === n) f.ball(u, y + grip, z, 0.045, 0.045, 0.045, rim)
  }
  const outer = Math.abs(x) > 1
  for (let j = 0; j < n; j++) {
    const space = (i) => (i === 0 || i === n ? 0.057 : inclined && outer ? 0.1206 : 0.041) / Math.abs(run)
    const a = j / n + space(j),
      b = (j + 1) / n - space(j + 1)
    const low = 0.229,
      high = 0.903
    f.poly([pt(a, low), pt(b, low), pt(b, high), pt(a, high)], mesh)
    for (const y of [low, high]) f.beam(pt(a, y), pt(b, y), 0.026, frame, 0.025)
    for (const i of [0, 1]) {
      const t = i ? b : a
      const [u, y, z] = pt(t, 0)
      f.box(u, y + 0.562, z, 0.031, 0.759, 0.031, frame)
      const v = t + ((i ? -1 : 1) * 0.037) / Math.abs(run)
      const [vx, base, vz] = pt(v, 0)
      // The two vertical straps follow the pitch of the steel channel.
      const lowBolt = base + 0.393 + (inclined ? (i ? 0.032 : -0.032) : 0)
      const pitch = 0.135
      f.box(vx, lowBolt + 1.5 * pitch, vz, 0.043, 0.544, 0.074, 'metal #696a67')
      for (let k = 0; k < 4; k++)
        f.cylinder(vx + side * 0.025, lowBolt + k * pitch, vz, 0.025, 0.019, 0.025, rim, 0, 0, half)
      const post = (j + i) / n
      for (const h of [0.246, 0.86]) f.beam(pt(post, h), pt(t, h), 0.034, steel, 0.028)
    }
  }
}

export function hubStair(f) {
  const gallery = f.room.kind === 'gallery'
  const library = f.room.kind === 'library'
  const stair = f.at(shaftX, 0, half)
  returnStair(stair, {
    w: width,
    travel: flight,
    land: turn,
    steps: 11,
    rocks: true,
    mirrored: true,
    tread: 'stone #8b887f',
    panel: { draw: screen },
    deepStringer: true,
    extraFloor: gallery ? [curved, opening] : [curved],
    extraCeiling: library ? [curved, opening] : [curved],
  })
  if (f.room.up) lobbyRail(stair, f.room.up.rise)
  if (f.room.down) trim(f, false)
  if (f.room.up) trim(f, true)
}
