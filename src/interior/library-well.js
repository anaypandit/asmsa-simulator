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
const opening = [north, west - shaftX, south, east - shaftX]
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

export function hubStair(f) {
  const gallery = f.room.kind === 'gallery'
  const library = f.room.kind === 'library'
  returnStair(f.at(shaftX, 0, half), {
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
  if (f.room.down) trim(f, false)
  if (f.room.up) trim(f, true)
}
