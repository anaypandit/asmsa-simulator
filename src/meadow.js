import { hillCover } from './hillside-data.js'
import { inflate, hillSurface, ground } from './elevation.js'
import {
  driveExit,
  entryFlare,
  lotHead,
  pad,
  gravelRoad,
  wheelTrack,
  glasshouseAxis as axis,
} from './upland.js'
import { circle, stroke, plot } from './paint.js'
import { random } from './campus.js'

// Limited color classes from the July aerial. No image tiles in the build.
const palette = [
  [181, 166, 139],
  [160, 145, 115],
  [155, 148, 95],
  [148, 151, 79],
  [139, 152, 81],
  [114, 144, 71],
  [91, 126, 69],
  [72, 105, 57],
]
let swatch
function clearing() {
  if (swatch) return swatch
  const source = inflate(hillCover)
  const canvas = document.createElement('canvas')
  canvas.width = 360
  canvas.height = 240
  const g = canvas.getContext('2d')
  const raw = g.createImageData(canvas.width, canvas.height)
  const rnd = random(894)
  for (let i = 0; i < source.length; i++) {
    const x = (i % 360) * 0.5 - 399.75,
      z = Math.floor(i / 360) * 0.5 - 59.75
    let color = palette[source[i]]
    if (x > -327 && x < -279 && Math.abs(z) < 20 && hillSurface(x, z) - ground(x, z) > 0.12)
      color = x < -305 ? [180, 176, 159] : [155, 145, 134]
    // Blend adjacent half-metre classes across their shared edge. A
    // little variation avoids rectangular patches across the dry field.
    const shade = rnd() * 12 - 6
    const blend = source[i] > 0 ? 0.45 : 0.28
    for (let k = 0; k < 3; k++) {
      let near = 0
      for (const j of [i - 1, i + 1, i - 360, i + 360]) near += (palette[source[j]] ?? color)[k]
      raw.data[4 * i + k] = shade + (1 - blend) * color[k] + blend * near * 0.25
    }
    raw.data[4 * i + 3] = Math.min(255, (x + 400) * 39, (-220 - x) * 47, (60 - Math.abs(z)) * 39)
  }
  g.putImageData(raw, 0, 0)
  swatch = canvas
  return canvas
}
export function clearingTints(g) {
  g.drawImage(clearing(), -400, -60, 180, 120)
}
function shift(line, d) {
  return line.map(([x, z], i) => {
    const [x0, z0] = line[Math.max(i - 1, 0)],
      [x1, z1] = line[Math.min(i + 1, line.length - 1)]
    const a = Math.atan2(z1 - z0, x1 - x0)
    return [x - d * Math.sin(a), z + d * Math.cos(a)]
  })
}

export function clearingPaving(g, diagram, area, near) {
  if (!near(-248, 13, 82)) return
  const asphalt = diagram ? '#c3cabc' : '#6a6c6b'
  stroke(g, driveExit, diagram ? asphalt : '#797871', 5.54)
  area(g, entryFlare, diagram ? asphalt : '#85827a')
  area(g, lotHead, asphalt)
  area(g, pad, diagram ? asphalt : '#78776e')
  stroke(g, gravelRoad, diagram ? '#ded8b9' : '#afa37f93', 4.24)
  stroke(g, gravelRoad, diagram ? '#ebdfc6' : '#bfb49086', 3.31)
  for (const side of [-1, 1]) {
    const track = shift(wheelTrack, 0.827 * side)
    stroke(g, track, diagram ? '#fff1d2' : '#a69671b7', 0.78)
    if (!diagram) stroke(g, track, '#d5c59ac9', 0.47)
  }
  if (diagram) return
  plot(g, axis.x, axis.z, axis.a, 12.83, 6.54, '#47433c68')
  const rnd = random(42139)
  for (let i = 1; i < gravelRoad.length; i++) {
    const [x, z] = gravelRoad[i - 1],
      [u, v] = gravelRoad[i]
    for (let k = 0; k < 272; k++) {
      const t = rnd(),
        X = x + (u - x) * t + 4.8 * (rnd() - 0.5),
        Z = z + (v - z) * t + 4.8 * (rnd() - 0.5),
        r = 0.016 + rnd() ** 3 * 0.093
      const tint = rnd() < 0.5 ? '#4834247b' : '#efe2bd93'
      if (near(X, Z, r)) circle(g, X, Z, r, tint)
    }
  }
}
