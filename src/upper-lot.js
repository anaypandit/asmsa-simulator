import * as T from 'three'
import { ground } from './elevation.js'
import { mast, yard } from './parking.js'
import { frame } from './construction.js'
import { paint } from './paint.js'

// The scan resolves the shaft and the two low roof patches. Material,
// screen fabric and the simplified silhouette at the top are estimates.
export function upperFixtures(art) {
  const { shape, beam, poly } = art
  const { x, z, y, h } = mast
  const steel = '#a6aba9'
  const centre = (t) => [x + 0.058 * t, y + h * t, z - 0.348 * t]
  const ring = (t, i) => {
    const [u, v, w] = centre(t)
    const r = 0.577 - 0.355 * t,
      a = (Math.PI * i) / 9
    return [u + r * Math.cos(a), v, w + r * Math.sin(a)]
  }
  for (let i = 0; i < 18; i++) poly([ring(0, i), ring(1, i), ring(1, i + 1), ring(0, i + 1)], steel)
  for (let i = 1; i <= 6; i++) {
    const t = i / 6
    shape('cyl', ...centre(t), 1.18 - 0.708 * t, 0.112, 1.18 - 0.708 * t, '#909791')
  }
  shape('cyl', x, y + 0.126, z, 1.63, 0.492, 1.63, '#b7b1a4')
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3
    const side = (t, r) => {
      const p = centre(t)
      return [p[0] + r * Math.sin(a), p[1], p[2] + r * Math.cos(a)]
    }
    for (const t of [0.897, 0.962]) {
      for (const s of [-0.018, 0.018]) beam(side(t + s, 0), side(t + s, 0.497), 0.086, '#858986', 'cyl')
      shape('box', ...side(t, 0.538), 0.334, 2.177, 0.174, '#dbdcd6', a)
    }
  }
  const f = frame(art)
  for (const [a, b, c, d, t] of [
    [-130.39, -126.51, -20.543, -16.512, 219.346],
    [-126.17, -121.064, -16.408, -14.061, 219.343],
  ]) {
    f.box(a, b, c, d, 214.9, t - 0.103, '#b2ad9e')
    f.box(a - 0.072, b + 0.072, c - 0.081, d + 0.08, t - 0.116, t + 0.019, '#dadcd7')
  }
  chainLink(art, yard, true, 2.21)
}
// A short span per panel lets each chain-link section follow the grade.
export function chainLink(art, points, closed = false, height = 1.37, at = ground) {
  const { beam, shape, simple } = art
  const net = paint(384, 384, (g, w) => {
    g.strokeStyle = '#777d7b'
    g.lineWidth = 1.6
    for (let j = -w; j <= w; j += 24)
      for (const e of [-1, 1]) {
        g.beginPath()
        g.moveTo(j, e > 0 ? 0 : w)
        g.lineTo(j + w, e > 0 ? w : 0)
        g.stroke()
      }
  })
  const fabric = new T.MeshLambertMaterial({
    map: net,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
  fabric.userData.skipShadow = true
  for (let i = 0; i < points.length - (closed ? 0 : 1); i++) {
    const [a, b] = points[i],
      [c, d] = points[(i + 1) % points.length]
    const l = Math.hypot(c - a, d - b),
      n = Math.ceil(l / 2.63),
      angle = Math.atan2(b - d, c - a)
    const spot = (t, k) => {
      const X = a + (c - a) * t,
        Z = b + (d - b) * t
      return [X, at(X, Z) + k, Z]
    }
    for (let j = 0; j < n; j++) {
      const s = j / n,
        t = (j + 1) / n
      beam(spot(s, -0.123), spot(s, height), 0.077, '#899593', 'cyl', simple)
      if (!closed && i === points.length - 2 && j === n - 1)
        beam(spot(t, -0.123), spot(t, height), 0.077, '#899593', 'cyl', simple)
      for (const ht of [height - 0.08, 0.124]) beam(spot(s, ht), spot(t, ht), 0.053, '#858987', 'cyl')
      shape(
        'plane',
        ...spot((s + t) * 0.5, height * 0.502),
        l / n,
        height - 0.126,
        1,
        '#c6c6bf',
        angle,
        fabric,
      )
    }
  }
}
