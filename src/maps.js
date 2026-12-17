import { buildings, roads, crossings, lots, paths, trees, sites, north, PI, TAU, random } from './campus.js'
import { circle, plot, stroke } from './art.js'
const chart = document.createElement('canvas')
chart.width = 2400
chart.height = 2000
const g = chart.getContext('2d')
g.scale(6, 6)
g.translate(200, 160)
g.fillStyle = '#bfd7a0'
g.fillRect(-200, -160, 400, 340)
const rnd = random()
for (let j = 0; j < 1300; j++) {
  const x = rnd() * 400 - 200,
    z = rnd() * 340 - 160
  if (x < -92 || z < -69 || (z > 45 && x < 39) || x > 113 || z > 80)
    circle(g, x, z, rnd() * 7 + 3, rnd() > 0.5 ? '#93bb83' : '#a0c38c')
}
g.lineCap = g.lineJoin = 'round'
for (const l of paths) stroke(g, l, '#fffae6', 2.8)
for (const [x, z, w, d, a] of lots) plot(g, x, z, a, w, d, '#ccd1bf')
for (const l of roads) {
  stroke(g, l, '#fffcee', 10)
  stroke(g, l, '#c0c7bd', 6)
}
for (const [x, z, a] of crossings) {
  g.save()
  g.translate(x, z)
  g.rotate(-a)
  for (let j = -3; j <= 3; j++) plot(g, 0, j, 0, 3, 0.55, '#fdfcf5')
  g.restore()
}
for (const [x, z, h] of trees) {
  circle(g, x + 1, z + 1, h * 0.39, '#6c986d')
  circle(g, x, z, h * 0.39, '#85b370')
}
plot(g, 93, 30, 0.11, 4.4, 33, '#adaa9e')
for (const { x, z, w, d, a, kind } of buildings) {
  plot(g, x + 1, z + 1, a, w, d, '#839385')
  plot(g, x, z, a, w + 0.85, d + 0.85, '#fffcf1')
  plot(g, x, z, a, w, d, kind === 'old' ? '#adaba3' : '#7293a6')
}
const streetLabels = [
  ['Pine Street', -41, 54.5, 0.032],
  ['Whittington Ave', 149.7, 53, 1.43],
  ['Cedar Street', 73, -97, -0.06],
  ['Alumni Lane', -42, -50.1, -0.08],
  ['Pine Terrace', 73.5, 87, 1.43],
]
function streets(ctx, atlas) {
  // Draw once at view resolution so labels stay legible on a small map.
  const size = atlas ? (innerWidth <= 740 ? 7.3 : 5.5) : 2.15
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
function scaleBar(ctx) {
  ctx.save()
  ctx.translate(-129, 104)
  ctx.fillStyle = '#163347'
  ctx.fillRect(-2, -1, 54, 2.5)
  ctx.fillRect(-2, -5, 2, 5)
  ctx.fillRect(50, -5, 2, 5)
  ctx.fillStyle = '#143247'
  ctx.strokeStyle = '#fffdf5'
  ctx.lineWidth = 1.96
  ctx.font = 'bold 7px sans-serif'
  ctx.textAlign = 'center'
  ctx.strokeText('~50 m', 25, -4)
  ctx.fillText('~50 m', 25, -4)
  ctx.restore()
}
export const full = { x: 16, z: 6, width: 310 }
export function maps(canvas, p, line, mode, scale = 1) {
  const ctx = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height
  const atlas = mode === 'atlas',
    mini = mode === 'mini'
  const zoom = atlas ? w / full.width : mini ? w / 132 : Math.min(w, h) / (90 * scale)
  const { x, z } = atlas ? full : p
  const rot = mini ? PI + p.yaw : 0
  ctx.save()
  ctx.fillStyle = '#bfd7a0'
  ctx.fillRect(0, 0, w, h)
  ctx.translate(w / 2, h / 2)
  ctx.rotate(rot)
  ctx.scale(zoom, zoom)
  ctx.translate(-x, -z)
  ctx.drawImage(chart, -200, -160, 400, 2000 / 6)
  ctx.lineCap = ctx.lineJoin = 'round'
  if (!mini) streets(ctx, atlas)
  if (atlas) scaleBar(ctx)
  if (line.length) {
    const coords = line.map((a) => [a.x, a.z])
    stroke(ctx, coords, '#fff7de', 2.7)
    stroke(ctx, coords, '#d88212', 1.7)
    const goal = line.at(-1)
    circle(ctx, goal.x, goal.z, 2.2, '#ed8f1e')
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
  const size = mini ? 8 : atlas ? 5.3 : 2.5 + p.jump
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
  const r = mini ? w * 0.064 : Math.min(w, h) * 0.032
  let X = w - r * 2,
    Y = r * 2
  if (mini) {
    X = w / 2 + (north[0] * Math.cos(rot) - north[1] * Math.sin(rot)) * w * 0.411
    Y = h / 2 + (north[0] * Math.sin(rot) + north[1] * Math.cos(rot)) * w * 0.411
  }
  circle(ctx, X, Y, r, '#15364b')
  ctx.fillStyle = 'white'
  ctx.font = 'bold ' + r * 1.23 + 'px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('N', X, Y + r * 0.44)
  if (!mini)
    stroke(
      ctx,
      [
        [X, Y],
        [X + north[0] * r * 1.46, Y + north[1] * r * 1.46],
      ],
      '#15364b',
      r * 0.25,
    )
}
