import { northLimit, widths } from './grounds.js'
import { ground } from './elevation.js'
import { random } from './campus.js'
import { boulder } from './nursery.js'
import { stoneFinish } from './pavement-finish.js'
import { cedarSite } from './district-sites.js'

// September 2025 street view. The light entrance and the foot of the
// stoop reach the far sidewalk. Draw these on the walking texture too:
// the one-metre land classes alone smear the walk all the way into the
// lawn. Keep the road, sidewalk and surface elevations untouched.
export function cedarYard(g) {
  g.save()
  g.beginPath()
  g.moveTo(-90, -115)
  for (let x = -90; x <= -55; x += 5) g.lineTo(x, northLimit(x) - widths[1] - 1.739)
  g.lineTo(-55, -115)
  g.clip()
  const [a, b] = cedarSite([0, 0]),
    [c, d] = cedarSite([1, 0])
  g.transform(c - a, d - b, b - d, c - a, a, b)
  const lawn = g.createLinearGradient(0, 4, 0, 11.36)
  lawn.addColorStop(0, '#52652a00')
  lawn.addColorStop(0.55, '#53602fd2')
  lawn.addColorStop(1, '#738943e3')
  g.fillStyle = lawn
  g.beginPath()
  g.moveTo(-6.1, 3.91)
  g.lineTo(10.56, 4.53)
  g.lineTo(10.56, 12.92)
  g.lineTo(-8.34, 12.92)
  g.quadraticCurveTo(-6.34, 8.11, -6.1, 3.91)
  g.fill()
  const drive = g.createLinearGradient(0, 2.79, 0, 4.36)
  drive.addColorStop(0, '#89867d')
  drive.addColorStop(1, '#c2baad')
  g.fillStyle = drive
  g.fillRect(10.26, 2.88, 7.9, 10)
  g.fillStyle = '#c1b7a1'
  g.fillRect(-0.73, 8.35, 2.1, 4)
  g.fillStyle = '#53493d62'
  g.fillRect(14.19, 2.88, 0.034, 10)
  g.beginPath()
  g.moveTo(-5.1, 6.71)
  g.lineTo(5.42, 6.71)
  g.bezierCurveTo(7.32, 6.82, 7.29, 5.47, 8.68, 5.96)
  g.bezierCurveTo(9.92, 6.54, 9.35, 9.42, 7.86, 9.44)
  g.quadraticCurveTo(7.14, 9.52, 4.19, 8.95)
  g.lineTo(1.42, 8.76)
  g.lineTo(1.42, 7.01)
  g.lineTo(-0.81, 7.01)
  g.lineTo(-0.81, 8.74)
  g.bezierCurveTo(-5.54, 8.72, -6.76, 8.68, -5.1, 6.71)
  g.fillStyle = '#35281f'
  g.fill()
  g.strokeStyle = '#817559a6'
  g.lineWidth = 0.193
  g.stroke()
  g.restore()
}

// An approximate low border and sapling on the same side of Cedar as
// the house. Reuse the local stand's trunk and leaf materials. Separate
// randomness avoids moving even one surveyed tree or other planting.
export function cedarBed({ shape, beam, register }, leaf, low) {
  register('cedarStone', boulder(73, low))
  const rnd = random(23778)
  function tuft(x, y, z, w, h) {
    const n = low ? 6 : 10
    for (let i = 0; i < n; i++) {
      const a = i * 2.4
      const f = i / n
      const d = w * 0.36 * Math.sqrt(f)
      const col = f < 0.21 ? '#718239' : f < 0.57 ? '#50652d' : '#38491e'
      shape(
        'plane',
        x + d * Math.cos(a),
        y + 0.26 * h * (1 - 2 * f),
        z + d * Math.sin(a),
        0.88 * w,
        0.84 * h,
        1,
        col,
        a,
        leaf,
        rnd() - 0.5,
        3 * rnd(),
      )
    }
  }
  for (const [u, v, h] of [
    [-4.76, 7.65, 0.87],
    [-3.15, 7.73, 0.68],
    [-1.72, 7.78, 0.95],
    [2.34, 7.91, 0.82],
    [3.84, 7.77, 0.77],
    [5.44, 7.87, 0.91],
    [6.6, 8.3, 0.61],
    [8.43, 8.11, 0.7],
  ]) {
    const [x, z] = cedarSite([u, v])
    tuft(x, ground(x, z) + h * 0.43, z, h * 1.54, h)
  }
  for (const [u, v, n, step] of [
    [-5.15, 8.58, 7, 0.01],
    [1.84, 8.8, 11, 0.058],
    [8.79, 8.99, 3, -0.66],
  ]) {
    for (let i = 0; i < n; i++) {
      const [x, z] = cedarSite([
        u + (step < 0 ? 0.13 : 0.64) * i + 0.139 * (rnd() - 0.5),
        v + i * step + 0.247 * (rnd() - 0.5),
      ])
      const h = 0.35 + rnd() * 0.319
      const w = 0.568 + 0.264 * rnd()
      const tint = rnd() < 0.5 ? '#9d8665' : '#a69678'
      shape(
        'cedarStone',
        x,
        ground(x, z) + h * 0.09,
        z,
        w,
        h,
        0.566,
        tint,
        rnd() * 1.74,
        stoneFinish,
        0.672 * rnd() - 0.336,
        rnd() - 0.5,
      )
    }
  }
  const [x, z] = cedarSite([7.8, 7.46]),
    y = ground(x, z)
  beam([x, y - 0.15, z], [x + 0.07, y + 2.43, z], 0.112, '#675030', 'trunk')
  for (let i = 0; i < 6; i++) {
    const d = i * 0.145,
      a = i * 2.4
    const u = x + Math.cos(a) * d,
      v = z + Math.sin(a) * d,
      h = y + 2.85 - 0.78 * d
    beam([x + 0.04, y + 1.18, z], [u, h, v], 0.057, '#715a3c', 'trunk')
    tuft(u, h, v, 1.34, 1.59)
  }
}
