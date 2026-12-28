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

// Flat tinted channels clamp the perforated panels to the outer posts.
// Keep the fixing plates on the same pitch as the two flights, including
// the small difference in floor-to-floor height above the library.
function screenFixings(stair, rise) {
  const halfRise = rise / 2
  const divisions = Math.ceil(Math.hypot(flight, halfRise) / 1.04)
  const channel = 'metal #595d60'
  for (const side of [-1, 1]) {
    const x = side * (width / 2 - 0.058)
    const h = (t) => 0.082 + (side > 0 ? t : 2 - t) * halfRise
    for (let i = 0; i <= divisions; i++) {
      const t = i / divisions
      const p = stair.at(x, -t * flight, side * half, h(t))
      p.box(0, 0.48, 0.022, 0.105, 0.623, 0.018, channel)
      for (const y of [0.215, 0.394, 0.573, 0.752])
        p.cylinder(0, y, 0.034, 0.023, 0.012, 0.023, rim, 0, half)
    }
    for (const y of [0.157, 0.823])
      stair.beam([x, h(0) + y, 0], [x, h(1) + y, -flight], 0.033, channel, 0.035)
  }
}

// The lobby photograph shows a framed screen at the landing, with
// bolted fixing strips along the inclined flight. Return the narrow
// channels right around the corner. Keep the inner face just behind
// the perforated skin, preserving the view through the small openings.
function lobbyRail(stair, rise) {
  const n = Math.ceil(Math.hypot(flight, rise / 2) / 1.04)
  const height = rise / 2 + 0.082
  const end = -flight - turn + 0.047
  const post = width / 2 - 0.058
  const channel = 'metal #555758'
  const skin = 'mesh #76797b'
  // A pale liner between the two steel webs is exposed under the return.
  const run = -width / 4
  stair.beam([run, rise - 0.191, 0], [run, rise / 2 - 0.191, -flight], width / 2 - 0.193, pale, 0.012)
  const fix = (q, face) => {
    q.box(0, 0.513, face - 0.014, 0.071, 0.912, 0.032, steel)
    q.box(0, 0.491, face, 0.105, 0.672, 0.021, channel)
    for (const y of [0.214, 0.394, 0.573, 0.752])
      q.cylinder(0, y, face + 0.016, 0.024, 0.016, 0.024, rim, 0, half)
  }
  for (const s of [-1, 1]) {
    const x = s * post
    const y = (t) => 0.082 + ((s > 0 ? t : 2 - t) * rise) / 2
    const edge = (t, h) => [x - s * 0.009, y(t) + h, -flight * t]
    // The brushed top strip leaves a thin bright lip on each edge.
    stair.beam([x, y(0) + 0.094, 0], [x, y(1) + 0.094, -flight], 0.105, '#655f57', 0.012)
    for (let i = 0; i < n; i++) {
      const a = i / n,
        b = (i + 1) / n
      stair.poly([edge(a, 0.167), edge(b, 0.167), edge(b, 0.802), edge(a, 0.802)], skin)
      const q = stair.at(x, -flight * a, s * half, y(a))
      q.box(0, -0.089, 0.048, 0.038, 0.292, 0.011, steel)
      q.box(0, 0.508, 0.005, 0.064, 0.919, 0.029, steel)
      q.box(0, 0.933, 0.024, 0.082, 0.056, 0.039, channel)
    }
    for (const h of [0.157, 0.822]) {
      stair.beam(edge(0, h), edge(1, h), 0.049, channel, 0.042)
      stair.beam([x, height + h, -flight], [x, height + h, end], 0.049, channel, 0.043)
    }
    const face = (z, h) => [x - s * 0.009, height + h, z]
    stair.poly([face(-flight, 0.168), face(end, 0.168), face(end, 0.805), face(-flight, 0.805)], skin)
    for (const z of [(-flight + end) / 2, end]) fix(stair.at(x, z, s * half, height), 0.056)
    const corner = stair.at(x, -flight, s * half, height)
    corner.box(0, 0.503, 0.009, 0.077, 1.027, 0.053, steel)
    for (const z of [-flight, end]) stair.ball(x, height + 1.045, z, 0.056, 0.056, 0.056, rim)
    const a = stair.at(s * (width / 2 - 0.049), -flight - turn / 2)
    a.box(s * 0.044, height - 0.139, 0, 0.009, 0.284, turn - 0.039, 'metal #646158')
    for (const z of [-turn / 2 + 0.047, 0, turn / 2 - 0.047])
      a.box(s * 0.052, height - 0.139, z, 0.011, 0.316, 0.044, steel)
    for (const h of [-0.309, 0.029]) a.box(s * 0.045, height + h, 0, 0.024, 0.026, turn + 0.032, channel)
  }
  const back = stair.at(0, end, Math.PI, height)
  for (const h of [0.157, 0.822]) back.box(0, h, 0, 2 * post, 0.045, 0.049, channel)
  for (const s of [-1, 1]) fix(back.at((s * post) / 3, 0), 0.024)
  // Bend the center rail back onto the next flight at the landing.
  const elbow = (a) => [0.058 * Math.cos(a), height + 1.045, -flight - 0.058 * Math.sin(a)]
  for (let j = 0; j <= 6; j++) {
    const a = (j * Math.PI) / 6
    if (j) stair.rod(elbow(a - Math.PI / 6), elbow(a), 0.054, rim)
    stair.ball(...elbow(a), 0.054, 0.054, 0.054, rim)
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
    panel: 'mesh #818384',
    deepStringer: true,
    extraFloor: gallery ? [curved, opening] : [curved],
    extraCeiling: library ? [curved, opening] : [curved],
  })
  if (f.room.up) screenFixings(stair, f.room.up.rise)
  if (f.room.up && !f.room.down) lobbyRail(stair, f.room.up.rise)
  if (f.room.down) trim(f, false)
  if (f.room.up) trim(f, true)
}
