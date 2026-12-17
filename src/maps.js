import { contextFootprints } from './neighbors.js'
import { buildings, trees, sites, north, PI, ground, bounds, connected } from './campus.js'
import { bridge } from './layout.js'
import { circle, plot, stroke } from './paint.js'
import { paving } from './paving.js'

const chart = document.createElement('canvas')
chart.width = 2496
chart.height = 1728
const g = chart.getContext('2d')
g.scale(6, 6)
g.translate(208, 144)
g.fillStyle = '#b5d395'
g.fillRect(-208, -144, 416, 288)
// Subdued two-metre contours help distinguish the upper residential terrace
// from the academic campus. Derive them from the same grid as the terrain.
g.fillStyle = '#466b5a23'
for (let x = -208; x < 208; x += 0.5) {
  let previous
  for (let z = -144; z < 144; z += 0.5) {
    const band = Math.floor(ground(x, z) / 2)
    if (previous !== undefined && (band !== previous || band !== Math.floor(ground(x - 0.5, z) / 2)))
      g.fillRect(x, z, 0.5, 0.5)
    previous = band
  }
}
paving(g, true)
const mask = document.createElement('canvas')
mask.width = 833
mask.height = 577
const brush = mask.getContext('2d')
brush.fillStyle = '#56675d48'
brush.fillRect(0, 0, 833, 577)
const cols = (bounds[2] - bounds[0]) * 2 + 1
for (let i = 0; i < connected.length; i++) {
  if (!connected[i]) continue
  let k = i
  while (connected[k + 1] && (k + 1) % cols) k++
  brush.clearRect(
    (bounds[0] + 208) * 2 + (i % cols) - 1,
    (bounds[1] + 144) * 2 + Math.floor(i / cols) - 1,
    k - i + 3,
    3,
  )
  i = k
}
g.drawImage(mask, -208, -144, 416.5, 288.5)
for (const [x, z, , r, crown] of trees) {
  if (crown) {
    for (const [u, , v, radius] of crown.clumps) circle(g, u + 0.48, v + 0.43, radius * 1.14, '#719873')
    for (const [u, , v, radius] of crown.clumps) circle(g, u, v, radius * 1.14, '#86ae6a')
  } else {
    circle(g, x + 0.65, z + 0.57, r, '#719873')
    circle(g, x, z, r, '#86ae6a')
  }
}
for (const { x, z, w, d, a } of contextFootprints) plot(g, x, z, a, w, d, '#a5ae9d')
plot(g, bridge.x, bridge.z, bridge.a, bridge.w, bridge.d, '#9c9c97')
for (const { x, z, w, d, a } of buildings) plot(g, x + 0.81, z + 0.85, a, w + 1, d + 1, '#839385')
for (const { x, z, w, d, a } of buildings) plot(g, x, z, a, w + 0.74, d + 0.74, '#fffcf1')
for (const { x, z, w, d, a, kind } of buildings)
  plot(g, x, z, a, w, d, kind === 'old' ? '#adaba3' : '#7293a6')

const streetLabels = [
  ['Pine Street', -39, 52.66, 0.016],
  ['Whittington Ave', 152.74, 70, 1.468],
  ['Cedar Street', 53, -91.1, -0.057],
  ['Alumni Lane', -46, -54.6, -0.08],
  ['Pine Terrace', 57.48, 97, 1.46],
]
function streets(ctx, atlas, unit) {
  // Draw once at view resolution so labels stay legible on a small map.
  const size = atlas ? 10.7 * unit : Math.max(2.15, 11.4 * unit)
  ctx.save()
  ctx.fillStyle = '#273f44'
  ctx.strokeStyle = '#fffdf2'
  ctx.lineJoin = 'round'
  ctx.lineWidth = size * 0.33
  ctx.font = '600 ' + size + 'px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (const [name, x, z, a] of streetLabels) {
    ctx.save()
    ctx.translate(x, z)
    ctx.rotate(a)
    ctx.strokeText(name, 0, 0)
    ctx.fillText(name, 0, 0)
    ctx.restore()
  }
  ctx.restore()
}
function scaleBar(ctx, w, range, cssWidth) {
  const dist = range < 138 ? 10 : range < 285 ? 20 : 50
  const scale = w / cssWidth
  ctx.save()
  ctx.scale(scale, scale)
  ctx.translate(13, 24)
  const l = (dist * cssWidth) / range
  ctx.fillStyle = '#163347'
  ctx.fillRect(0, 0, l, 2)
  ctx.fillRect(0, -4, 2, 6)
  ctx.fillRect(l - 2, -4, 2, 6)
  ctx.fillStyle = '#143247'
  ctx.strokeStyle = '#fffdf5'
  ctx.lineWidth = 3
  ctx.font = 'bold 10.4px sans-serif'
  ctx.textAlign = 'center'
  ctx.strokeText('~' + dist + ' m', l * 0.5, -4)
  ctx.fillText('~' + dist + ' m', l * 0.5, -4)
  ctx.restore()
}
export const full = { x: -12, z: 8, width: 372 }
export function maps(canvas, p, line, mode, scale = 1, viewport = full) {
  const ctx = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height
  const atlas = mode === 'atlas',
    mini = mode === 'mini'
  const zoom = atlas ? w / viewport.width : mini ? w / 116 : Math.min(w, h) / (90 * scale)
  const { x, z } = atlas ? viewport : p
  const cssWidth = canvas.clientWidth || w,
    unit = w / zoom / cssWidth
  const rot = mini ? PI + p.yaw : 0
  ctx.save()
  ctx.fillStyle = '#9cb486'
  ctx.fillRect(0, 0, w, h)
  ctx.translate(w / 2, h / 2)
  ctx.rotate(rot)
  ctx.scale(zoom, zoom)
  ctx.translate(-x, -z)
  ctx.drawImage(chart, -208, -144, 416, 288)
  ctx.lineCap = ctx.lineJoin = 'round'
  if (!mini) streets(ctx, atlas, unit)
  if (line.length) {
    const coords = line.map((a) => [a.x, a.z])
    stroke(ctx, coords, '#fff7de', atlas ? 4.2 * unit : 2.7)
    stroke(ctx, coords, '#bd6307', atlas ? 2.4 * unit : 1.7)
    const goal = line.at(-1)
    if (atlas) circle(ctx, goal.x, goal.z, 5 * unit, '#fff')
    circle(ctx, goal.x, goal.z, atlas ? 3.7 * unit : 2.2, '#dc730b')
  }
  if (!atlas) {
    for (const site of sites) {
      circle(ctx, site.tx, site.tz, mini ? 2.4 : 2, '#fffbed')
      circle(ctx, site.tx, site.tz, mini ? 1.9 : 1.7, '#19425b')
      if (!mini) {
        ctx.fillStyle = 'white'
        ctx.font = 'bold 2.3px sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(site.id + 1, site.tx, site.tz + 0.8)
        ctx.font = '600 2.2px sans-serif'
        ctx.lineWidth = 0.75
        ctx.strokeStyle = 'white'
        ctx.strokeText(site.name, site.tx, site.tz + 5)
        ctx.fillStyle = '#183e51'
        ctx.fillText(site.name, site.tx, site.tz + 5)
      }
    }
  }
  ctx.translate(p.x, p.z)
  ctx.rotate(PI - p.yaw)
  const size = mini ? 8 : atlas ? 7.8 * unit : Math.max(2.5, 8 * unit) + p.jump
  ctx.scale(size, size)
  ctx.beginPath()
  ctx.moveTo(0, -1.24)
  ctx.lineTo(0.87, 0.99)
  ctx.lineTo(0, 0.59)
  ctx.lineTo(-0.87, 0.99)
  ctx.closePath()
  ctx.strokeStyle = 'white'
  ctx.lineWidth = 0.31
  ctx.stroke()
  ctx.fillStyle = '#105dfa'
  ctx.fill()
  ctx.restore()
  if (atlas) scaleBar(ctx, w, viewport.width, cssWidth)
  const r = mini ? w * 0.064 : ((atlas ? 11 : 15) * w) / cssWidth
  let X = w - r * 2,
    Y = r * 2
  if (mini) {
    X = w / 2 + (north[0] * Math.cos(rot) - north[1] * Math.sin(rot)) * w * 0.411
    Y = h / 2 + (north[0] * Math.sin(rot) + north[1] * Math.cos(rot)) * w * 0.411
  }
  if (!mini) {
    const dx = north[0],
      dy = north[1]
    ctx.beginPath()
    ctx.moveTo(X + dx * r * 1.82, Y + dy * r * 1.82)
    ctx.lineTo(X + dx * r * 0.74 + dy * r * 0.39, Y + dy * r * 0.74 - dx * r * 0.39)
    ctx.lineTo(X + dx * r * 0.74 - dy * r * 0.39, Y + dy * r * 0.74 + dx * r * 0.39)
    ctx.fillStyle = '#15364b'
    ctx.fill()
  }
  circle(ctx, X, Y, r, '#15364b')
  ctx.fillStyle = 'white'
  ctx.font = 'bold ' + r * 1.23 + 'px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('N', X, Y + r * 0.44)
}
