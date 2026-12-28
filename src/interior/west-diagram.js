import { local, seligAxis } from '../layout.js'
import { datum } from '../elevation.js'
import { westFloor, westStair } from '../selig-stair.js'

// Top-down lines overlap on the second trip round the same two lanes.
// Project the stair from the lawn and draw the route above those treads.
export function westDiagram(canvas, line, w, h) {
  const g = canvas.getContext('2d')
  g.scale(canvas.width / w, canvas.height / h)
  const { levels, flights, near, far, end, inside, outside } = westStair
  const small = Math.min(w, h) < 195
  const scale = Math.min((w - (small ? 40 : 88)) / 7.3, (h - (small ? 26 : 42)) / 7.67)
  if (scale <= 0) return
  const midX = (end - 16.96) / 2,
    midY = (levels[4] + levels[0]) / 2
  const shade = '#9aabbb',
    ink = '#41566c'
  const pt = (u, v, y) => [
    w * 0.5 - Math.min(27, w * 0.064) + scale * (0.944 * (u - midX) + 0.418 * v),
    h * 0.49 + scale * (0.256 * v - 0.093 * (u - midX) + midY - y),
  ]
  const grad = g.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, '#f7f9fc')
  grad.addColorStop(1, '#e2e9ef')
  g.fillStyle = grad
  g.fillRect(0, 0, w, h)
  g.lineJoin = g.lineCap = 'round'
  function stroke(points, color, width = 1, fill = null) {
    g.beginPath()
    for (const [x, y] of points) g.lineTo(x, y)
    if (fill) {
      g.closePath()
      g.fillStyle = fill
      g.fill()
    }
    g.strokeStyle = color
    g.lineWidth = width
    g.stroke()
  }
  function slab(x, X, z, Z, y, d) {
    const a = pt(x, z, y),
      b = pt(X, z, y),
      c = pt(X, Z, y),
      e = pt(x, Z, y)
    const below = ([u, v]) => [u, v + scale * d]
    stroke([e, c, below(c), below(e)], shade, 0.71, '#bac8d5')
    stroke([a, e, below(e), below(a)], shade, 0.71, '#91a6b8')
    stroke([a, b, c, e], shade, 0.71, '#fbfdff')
  }
  // The top and bottom platforms have different support lengths.
  for (const x of [end, inside])
    for (const z of [near, far])
      stroke(
        [pt(x, z, levels[0] - 0.17), pt(x, z, levels[x === end ? 3 : 4])],
        '#adbdca',
        Math.max(1, scale * 0.048),
      )
  for (const [i, y] of levels.entries()) {
    slab(i % 2 ? end : inside, i % 2 ? outside : -16.96, near, far, y, 0.125)
    if (i === 4) break
    for (const { left, right, a, b, y } of flights[i].steps) slab(left, right, a, b, y, 0.078)
  }
  // On the middle wall landing the camera sees the return from
  // behind. A literal projection would cross the next flight over
  // the previous one. Show the turn at the center of the platform
  // when passing through, keeping any start or end point exact.
  const pos = []
  for (let i = 0; i < line.length; i++) {
    const p = line[i],
      level = p.seligLevel
    const [u, v] = local(seligAxis, p.x, p.z)
    const floor = level == null ? null : westFloor(p, p.x, p.z)
    const y = floor == null ? levels[0] : floor + datum
    const turn =
      level === 2 &&
      line[i + 1]?.seligLevel === 2 &&
      i > 0 &&
      i + 2 < line.length &&
      u >= inside &&
      Math.abs(line[i - 1].seligLevel - line[i + 2].seligLevel) === 2
    pos.push(pt(u, turn ? 0 : v, y + 0.068))
    if (turn) i++
  }
  const width = small ? 2.9 : 4
  stroke(pos, '#fff', width + 2.7)
  stroke(pos, '#b55a09', width)
  function dot(p, color, r) {
    g.beginPath()
    g.arc(...p, r, 0, Math.PI * 2)
    g.fillStyle = color
    g.fill()
    g.strokeStyle = '#fff'
    g.lineWidth = 1.9
    g.stroke()
  }
  for (const [i, a] of pos.entries()) {
    if (!i) continue
    const b = pos[i - 1],
      dx = a[0] - b[0],
      dy = a[1] - b[1]
    if (Math.hypot(dx, dy) < (small ? 26 : 53)) continue
    g.save()
    g.translate(a[0] - 0.47 * dx, a[1] - 0.47 * dy)
    g.rotate(Math.atan2(dy, dx))
    stroke(
      [
        [-3, -4],
        [2, 0],
        [-3, 4],
      ],
      '#fff',
      width + 2.2,
    )
    stroke(
      [
        [-3, -4],
        [2, 0],
        [-3, 4],
      ],
      '#b55a09',
      width,
    )
    g.restore()
  }
  dot(pos[0], '#145ec0', small ? 4.3 : 6)
  if (Math.hypot(pos[0][0] - pos.at(-1)[0], pos[0][1] - pos.at(-1)[1]) > 5)
    dot(pos.at(-1), '#cb650a', small ? 4.3 : 6)
  const dest = line.at(-1).seligLevel ?? 0
  const size = small ? 11 : 13
  g.font = '600 ' + size + 'px system-ui,sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (const [i, label] of [
    [0, 'Path'],
    [2, 'Floor 2'],
    [4, 'Floor 3'],
  ]) {
    const [u, v] = pt(-16.96, 0, levels[i])
    const bw = g.measureText(label).width + (small ? 10 : 21),
      bh = small ? 18 : 26
    const x = Math.min(w - 6 - bw / 2, u + scale * 0.99 + bw / 2)
    const y = Math.max(bh / 2 + 3, Math.min(h - bh / 2 - 3, v))
    stroke(
      [
        [u + scale * 0.35, v],
        [x - bw / 2 + 4, y],
      ],
      '#a3b3c1',
      1.2,
    )
    g.beginPath()
    g.roundRect(x - bw / 2, y - bh / 2, bw, bh, bh / 2)
    g.fillStyle = dest === i ? '#1e4970' : '#ffffff'
    g.fill()
    g.fillStyle = dest === i ? '#ffffff' : ink
    g.fillText(label, x, y)
  }
}
