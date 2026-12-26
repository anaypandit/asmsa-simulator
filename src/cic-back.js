import { cicAxis, local, volume } from './layout.js'
import { datum } from './elevation.js'
import {
  lowWalk,
  rearDoor,
  rearEnd,
  rearFace,
  rearGrade,
  rearInner,
  rearOuter,
  rearStart,
  rearWidth,
} from './cic-lobby.js'
import { workshopLights } from './cic-glazing.js'
import { range } from './construction.js'

// The Whittington photograph shows two flights on opposite sides of
// the ribbed green return. The school's lower outline sets the door
// behind that screen. Estimate uniform steps between the measured
// sidewalk and technology floor. Do not add a door on the screen.
const count = 14,
  pitch = 0.286,
  rise = (lowWalk - rearGrade) / count
const head = rearEnd - pitch * count
export const rearSteps = Array.from({ length: count }, (_, i) => ({
  a: rearEnd - pitch * (i + 1),
  b: rearEnd - pitch * i,
  y: rearGrade + rise * (i + 1),
}))
export function rearHeight(x, z) {
  const [u, v] = local(cicAxis, x, z)
  if (v < rearInner || v > rearOuter || u < rearStart || u > rearEnd) return null
  return (u <= head ? lowWalk : rearSteps[Math.floor((rearEnd - u) / pitch)].y) - datum
}
export const rearBarriers = [
  // The upper flight is only partly visible. Its continuation is closed.
  volume(cicAxis, 'wall', 6.045, 9.279, 17.736, 19.606, 194.881, 197.132),
  volume(cicAxis, 'rail', head - 0.269, rearEnd + 0.11, 17.639, 17.77, rearGrade, lowWalk + 0.98),
  volume(cicAxis, 'rail', head - 0.269, rearEnd + 0.11, 19.648, 19.799, rearGrade, lowWalk + 0.98),
]

export function workshopWindows({ wall }) {
  for (const { a, b, columns, sill, head, z } of workshopLights) {
    wall('z+', z).pane((a + b) / 2, b - a - 0.093, sill, head, {
      columns,
      trim: '#927459',
      tint: '#485859',
      sill: false,
      frame: 0.042,
    })
  }
  const door = wall('z+', rearFace + 0.04)
  door.pane(rearDoor, rearWidth, lowWalk, lowWalk + 2.17, {
    trim: '#a19f98',
    tint: '#334e56',
    sill: false,
    frame: 0.078,
  })
  door.panel(rearDoor, rearWidth, lowWalk, lowWalk + 0.186, 0.121, '#928e84')
  door.panel(rearDoor + 0.398, 0.043, lowWalk + 0.844, lowWalk + 1.292, 0.052, '#c5c1b5', undefined, 0.162)
}

// Visible from indoors as well as from the driveway.
export function rearBay({ box, part, bar, shed, grade, wall }, art) {
  const green = '#63897d',
    rib = '#486e64',
    steel = '#4e5050',
    cap = '#d3c8b6'
  for (const { a, b, columns, z } of workshopLights) {
    for (let k = 0; k < 6; k++) {
      const t = k / 5
      const depth = z < 17.6 ? 0.91 : 0.856
      part((a + b) / 2, z + 0.066 + t * depth, 198.247 - t * 0.154, b - a, 0.134, 0.05, '#a5aaa6')
    }
    for (let i = 0; i <= columns; i++) {
      const x = a + 0.058 + ((b - a - 0.116) * i) / columns
      bar([x, z, 198.242], [x, 18.598, 198.067], 0.062, '#9ca39e')
      bar([x, z, 197.881], [x, 18.144, 198.136], 0.043, '#777e7b')
    }
  }
  const roof = (u) => 205.0 - 0.0887 * u - 0.175
  shed(9.25, 17.15, 17.64, 20.15, 197.938, roof, green, art.simple)
  box(9.25, rearStart, 17.64, 20.15, 192.73, 197.939, green)
  box(rearStart, 20.47, rearOuter, 20.15, 192.44, 197.981, green)
  box(rearStart, 20.47, rearInner, rearOuter, 197.946, 198.167, '#48655f')
  box(17.1, 20.47, 17.34, 20.14, 198.156, 198.68, green)
  box(17.12, 20.51, 17.311, rearInner, 192.44, 198.6, rib)
  range(17.34, 20.14, 9, (v) => part(20.515, v, 198.365, 0.135, 0.042, 0.818, rib))
  // A single skin continues across the junction between the rear
  // cover and the street gallery. Ribs run past the line of the deck.
  box(9.25, 20.47, 20.131, 20.166, 192.48, 202.64, green)
  const screen = wall('z+', 20.166)
  range(9.25, 20.48, 30, (u) => screen.panel(u, 0.042, grade(u, 20.15) - 0.127, roof(u), 0.061, rib))
  for (const u of [11.976, 15.136, 18.824])
    part(u, 18.583, 197.931, 0.487, 0.131, 0.043, '#ffe4ac', art.light)
  box(rearStart, head, 17.653, rearOuter, 193.366, lowWalk, '#a59889')
  for (const { a, b, y } of rearSteps) {
    box(a, b, rearInner, rearOuter, 192.621, y, '#afa396')
    box(b - 0.044, b + 0.007, rearInner, rearOuter, y - 0.025, y + 0.002, cap)
  }
  for (const v of [17.708, 19.719]) {
    const top = (x) => lowWalk + 0.924 - ((x - head) * rise) / pitch
    bar([head, v, top(head)], [rearEnd, v, top(rearEnd)], 0.052, steel, 'cyl')
    for (const [x, t] of [
      [head, -0.239],
      [rearEnd, 0.123],
    ]) {
      bar([x, v, top(x)], [x + t, v, top(x)], 0.052, steel, 'cyl')
      bar([x + t, v, top(x)], [x + t, v, top(x) - 1.012], 0.045, steel, 'cyl')
    }
    for (const offset of [3, 7, 11]) {
      const x = head + offset * pitch
      bar([x, v, top(x)], [x, v, top(x) - 0.945], 0.045, steel, 'cyl')
    }
  }
  // The other flight climbs from 195.0 m to about 197.0 m at
  // the edge of the screen. Both the stringers and the dark void
  // under the top end are visible in the architectural photograph.
  const start = 6.045,
    end = 9.265,
    base = 195.019
  box(9.214, 9.251, 17.756, 19.568, 194.33, 199.569, '#273833')
  for (let i = 0; i < 12; i++) {
    const x = start + ((end - start) * i) / 12,
      y = base + (i + 1) * 0.168
    box(x, x + (end - start) / 12, 17.813, 19.516, y - 0.087, y, '#615e59')
    box(x - 0.015, x + 0.045, 17.813, 19.516, y - 0.037, y + 0.002, '#98938b')
  }
  box(5.683, start, 17.753, 19.581, 194.737, base, cap)
  for (const v of [17.791, 19.541]) {
    const at = (t, off) => [start + t * (end - start), v, base + t * 2.016 + off]
    bar(at(0, -0.011), at(1, -0.011), 0.15, steel)
    for (const height of [0.246, 0.928, 1.046]) bar(at(0, height), at(1, height), 0.046, steel)
    for (let j = 0; j <= 3; j++) bar(at(j / 3, 0), at(j / 3, 1.05), 0.048, steel)
    for (let j = 0; j < 27; j++) bar(at((j + 0.5) / 27, 0.252), at((j + 0.5) / 27, 0.933), 0.021, steel)
  }
}
