import { planScale, obstaclesOnPlan, planMarkers } from './overhead.js'
import { inflate, land, valley, valleyX, valleyZ, hillLeft as start } from './elevation.js'
import { outlines, woodland } from './skyline-data.js'
import { meadowClearance } from './upland.js'
import { mapApproaches } from './avenues.js'
import { contextFootprints } from './neighbors.js'
import { random, buildings, trees, sites, north, PI, ground, bounds, connected } from './campus.js'
import { bridge } from './layout.js'
import { circle, plot, stroke } from './paint.js'
import { paving } from './paving.js'

const chart = document.createElement('canvas')
const span = 208 - start
chart.width = span * 6
chart.height = 1728
const g = chart.getContext('2d')
g.scale(6, 6)
g.translate(-start, 144)
g.fillStyle = '#b5d395'
g.fillRect(start, -144, span, 288)
// Subdued two-metre contours help distinguish the upper residential terrace
// from the academic campus. Derive them from the same grid as the terrain.
g.fillStyle = '#466b5a23'
for (let x = start; x < 208; x += 0.5) {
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
mask.width = span * 2 + 1
mask.height = 577
const brush = mask.getContext('2d')
brush.fillStyle = '#56675d48'
brush.fillRect(0, 0, mask.width, mask.height)
const cols = (bounds[2] - bounds[0]) * 2 + 1
for (let i = 0; i < connected.length; i++) {
  if (!connected[i]) continue
  let k = i
  while (connected[k + 1] && (k + 1) % cols) k++
  brush.clearRect(
    (bounds[0] - start) * 2 + (i % cols) - 1,
    (bounds[1] + 144) * 2 + Math.floor(i / cols) - 1,
    k - i + 3,
    3,
  )
  i = k
}
g.drawImage(mask, start, -144, span + 0.5, 288.5)
for (const [x, z, , r, crown] of trees) {
  if (crown) {
    for (const [u, , v, radius] of crown.clumps) circle(g, u + 0.48, v + 0.43, radius * 1.14, '#719873')
    for (const [u, , v, radius] of crown.clumps) circle(g, u, v, radius * 1.14, '#86ae6a')
  } else {
    circle(g, x + 0.65, z + 0.57, r, '#719873')
    circle(g, x, z, r, '#86ae6a')
  }
}
for (const { x, z, w, d, a, kind } of contextFootprints)
  plot(g, x, z, a, w, d, kind === 'greenhouse' ? '#7293a6' : '#a5ae9d')
plot(g, bridge.x, bridge.z, bridge.a, bridge.w, bridge.d, '#9c9c97')
for (const { x, z, w, d, a } of buildings) plot(g, x + 0.81, z + 0.85, a, w + 1, d + 1, '#839385')
for (const { x, z, w, d, a } of buildings) plot(g, x, z, a, w + 0.74, d + 0.74, '#fffcf1')
for (const { x, z, w, d, a, kind } of buildings)
  plot(g, x, z, a, w, d, kind === 'old' ? '#adaba3' : '#7293a6')

// A dimmer backdrop keeps hillside contours and streets continuous on the
// rotating radar and in the 2D fallback when a walker reaches the map edge.
// Build it on demand from the 2025 land classes, without a network map.
// Blend the chart into the neighboring streets outside the walking
// boundary. Three metre tree crowns otherwise end abruptly at a tile edge.
g.save()
g.globalCompositeOperation = 'destination-out'
// The added survey strip is deliberately narrow. Let the adjacent
// streets and wooded slopes show through around the edges of the glade.
const feather = brush.createImageData(mask.width, mask.height)
for (let i = 0; i <= -182 - start; i++) {
  const x = i + start
  for (let j = 0; j < 288; j++) {
    const z = j - 143.5
    const t = Math.min(1, (-182 - x) / 20, Math.max(0, (-meadowClearance(x + 0.5, z) - 3) / 12))
    feather.data[(j * mask.width + i) * 4 + 3] = 255 * t * t * (3 - 2 * t)
  }
}
brush.putImageData(feather, 0, 0)
g.drawImage(mask, 0, 0, -182 - start, 288, start, -144, -182 - start, 288)
for (const [x, z, u, v] of [
  [start, 0, start + 22, 0],
  [208, 0, 187, 0],
  [0, -144, 0, -127],
  [0, 144, 0, 127],
]) {
  const fade = g.createLinearGradient(x, z, u, v)
  fade.addColorStop(0, '#fff')
  fade.addColorStop(1, '#fff0')
  g.fillStyle = fade
  g.fillRect(start, -144, span, 288)
}
g.restore()
let surroundings
function backdrop() {
  if (surroundings) return surroundings
  const map = document.createElement('canvas')
  const w = 2 * valleyX,
    h = 2 * valleyZ
  map.width = w * 2
  map.height = h * 2
  const ctx = map.getContext('2d')
  const small = document.createElement('canvas')
  small.width = w
  small.height = h
  const sc = small.getContext('2d')
  const pixels = sc.createImageData(w, h)
  const colors = [
    [171, 181, 166],
    [155, 181, 135],
    [144, 172, 121],
  ]
  for (let i = 0; i < land.length; i++) {
    const base = colors[Math.floor(land[i] / 6)]
    const shade = 1.85 * ((land[i] % 6) - 2.5)
    for (let j = 0; j < 3; j++) pixels.data[4 * i + j] = base[j] + shade
    pixels.data[4 * i + 3] = 255
  }
  sc.putImageData(pixels, 0, 0)
  ctx.scale(2, 2)
  ctx.drawImage(small, 0, 0, w, h)
  ctx.translate(valleyX, valleyZ)
  ctx.fillStyle = '#304e3d24'
  for (let x = -388; x < 357; x += 0.5) {
    let prev
    for (let z = -310; z <= 313; z += 0.5) {
      if (Math.abs(x) < 207 && Math.abs(z) < 143) continue
      const band = Math.floor(valley(x, z) / 2)
      if (prev !== undefined && (band !== prev || band !== Math.floor(valley(x - 0.5, z) / 2)))
        ctx.fillRect(x, z, 0.5, 0.5)
      prev = band
    }
  }
  const heights = inflate(woodland),
    rnd = random(3701)
  for (let i = 0; i < heights.length; i++) {
    const height = heights[i] * 0.5
    if (height < 3.5) continue
    const x = 4 * (i % (valleyX / 2)) - valleyX + 2 + (rnd() - 0.5) * 3.2
    const z = 4 * Math.floor(i / (valleyX / 2)) - valleyZ + 2 + (rnd() - 0.5) * 3.2
    if ((Math.abs(x) < 198 && Math.abs(z) < 136) || (x < -198 && meadowClearance(x, z) > -11)) continue
    const radius = Math.min(5.7, height * 0.21 + 1.45) * (0.81 + 0.31 * rnd())
    circle(ctx, x + 0.55, z + 0.48, radius, '#739574')
    circle(ctx, x, z, radius, '#8daf77')
  }
  mapApproaches(ctx)
  for (const outline of outlines) {
    ctx.fillStyle = '#909f90'
    ctx.strokeStyle = '#829686'
    ctx.lineWidth = 1.1
    ctx.beginPath()
    for (const [x, z] of outline[6]) ctx.lineTo(x, z)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  surroundings = map
  return map
}
const streetLabels = [
  ['Pine Street', -39, 52.66, 0.016],
  ['Whittington Ave', 152.74, 70, 1.468],
  ['Cedar Street', 53, -91.1, -0.057],
  ['Alumni Lane', -46, -54.6, -0.08],
  ['Pine Terrace', 57.48, 97, 1.46],
]
const alternateLabels = [
  [
    [-90, 58.93, -0.153],
    [-128, 63.53, -0.113],
    [-171, 68.91, -0.146],
    [-257, 82.6, -0.12],
    [82, 35.9, -0.448],
  ],
  [
    [142.2, -25.85, 1.51],
    [148.52, 26.38, 1.465],
    [156.43, 94.5, 1.43],
  ],
  [
    [5, -88.99, 0.001],
    [-46.5, -91.61, 0.106],
    [-111, -97.1, 0.122],
    [-169, -103.39, 0.093],
  ],
  [
    [-30, -56.859, -0.052],
    [-60.4, -55.62, -0.047],
    [-173.2, -10.3, -0.009],
  ],
  [
    [59.48, 113.59, 1.48],
    [55.97, 83.76, 1.45],
  ],
]
function streets(ctx, atlas, unit, layout, view, width) {
  // Draw once at view resolution so labels stay legible on a small map.
  const size = atlas ? 10.7 * unit : Math.min(14.5 * unit, Math.max(2.15, 11.4 * unit))
  ctx.save()
  ctx.fillStyle = '#273f44'
  ctx.strokeStyle = '#fffdf2'
  ctx.lineJoin = 'round'
  ctx.lineWidth = size * 0.33
  ctx.font = '600 ' + size + 'px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const other = []
  function available(x, z, a, r) {
    if (!layout) return true
    const { pins, radius, pad, walker, bar } = layout
    const X = width * 0.5 + (x - view.x) / unit,
      Y = (width * 480) / 1320 + (z - view.z) / unit
    const segments = Math.ceil((2 * r) / 6),
      c = Math.cos(a),
      s = Math.sin(a)
    for (let k = 0; k <= segments; k++) {
      const u = r * ((2 * k) / segments - 1)
      const xx = X + c * u,
        yy = Y + s * u
      if (
        xx < 8 ||
        xx > width - 8 ||
        yy < 10 ||
        yy > (width * 960) / 1320 - 8 ||
        (xx < bar + 4 && yy < 34) ||
        (xx > width - 44 && yy < 43) ||
        (xx < pad.x + 8 && yy > pad.y - 8)
      )
        return false
      if (
        Math.hypot(xx - walker.x, yy - walker.y) < 18 ||
        pins.some((p) => Math.hypot(xx - p.x, yy - p.y) < radius + 8) ||
        other.some((p) => Math.hypot(xx - p[0], yy - p[1]) < 15)
      )
        return false
    }
    for (let k = -r; k <= r; k += 6) other.push([X + c * k, Y + s * k])
    return true
  }
  for (const [i, [name, ...base]] of streetLabels.entries()) {
    const r = layout ? ctx.measureText(name).width / (unit * 2) : 0
    const position = [base, ...alternateLabels[i]].find(([x, z, a]) => available(x, z, a, r))
    if (!position) continue
    const [x, z, a] = position
    ctx.save()
    ctx.translate(x, z)
    ctx.rotate(a)
    ctx.strokeText(name, 0, 0)
    ctx.fillText(name, 0, 0)
    ctx.restore()
  }
  ctx.restore()
}
export const scaleDistance = (range) => (range < 138 ? 10 : range < 285 ? 20 : 50)
function scaleBar(ctx, w, range, cssWidth) {
  const dist = scaleDistance(range)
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
export const campusView = { x: -49, z: 4, width: 463 }
export const full = { x: -115, z: 4, width: 596 }
export function maps(canvas, p, line, mode, scale = 1, viewport = full, layout = null) {
  const ctx = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height
  const atlas = mode === 'atlas',
    mini = mode === 'mini'
  const zoom = atlas ? w / viewport.width : mini ? w / 116 : 1 / planScale(w, h, scale * 6)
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
  if (
    x - (mini ? 58 : w / zoom / 2) < -201 ||
    x + (mini ? 58 : w / zoom / 2) > 186 ||
    Math.abs(z) + (mini ? 58 : h / zoom / 2) > 126
  )
    ctx.drawImage(backdrop(), -valleyX, -valleyZ, 2 * valleyX, 2 * valleyZ)
  ctx.drawImage(chart, start, -144, span, 288)
  ctx.lineCap = ctx.lineJoin = 'round'
  if (!atlas && !mini) obstaclesOnPlan(ctx, x, z, w / zoom, h / zoom)
  if (!mini) streets(ctx, atlas, unit, layout, viewport, cssWidth)
  if (line.length) {
    const coords = line.map((a) => [a.x, a.z])
    stroke(ctx, coords, '#fff7de', atlas ? 4.2 * unit : 2.7)
    stroke(ctx, coords, '#bd6307', atlas ? 2.4 * unit : 1.7)
    // Overlay the indoor portion and its doorways on the normal gold
    // walk. Points have already been transformed from floor coordinates.
    if (atlas) {
      const indoor = line.filter((p) => p.indoor)
      if (indoor.length > 1) {
        stroke(
          ctx,
          indoor.map((p) => [p.x, p.z]),
          '#1651a0',
          2.6 * unit,
        )
        for (const p of [indoor[0], indoor.at(-1)]) {
          circle(ctx, p.x, p.z, 3.6 * unit, '#fff')
          circle(ctx, p.x, p.z, 2.45 * unit, '#124488')
        }
      }
    }
    const goal = line.at(-1)
    if (atlas) circle(ctx, goal.x, goal.z, 5 * unit, '#fff')
    circle(ctx, goal.x, goal.z, atlas ? 3.7 * unit : 2.2, '#dc730b')
  }
  if (mini) {
    for (const site of sites) {
      circle(ctx, site.tx, site.tz, 2.4, '#fffbed')
      circle(ctx, site.tx, site.tz, 1.9, '#19425b')
    }
  } else if (!atlas) planMarkers(ctx, p, unit, w / zoom, h / zoom)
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
  if (!atlas && !mini) {
    X = 2.38 * r
    Y = Math.max(6.8, Math.min(8.7, cssWidth / 425 + 5.3)) * r
  }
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
