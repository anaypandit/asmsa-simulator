import { Color, Vector3 } from 'three'
import { meshData, wood } from './court-trees.js'
import { random } from './campus.js'
import { paint } from './paint.js'
import { bankSeason } from './bramble.js'

// Individual tufts of needles surrounding the last centimetres of a
// woody shoot. Several forked tips share the same whorl. Reuse the lawn
// shader for the two-sided lighting and its anti-aliasing of thin blades.
export function pineFinish(leaf) {
  const size = leaf.map.image.width / 2
  const brush = leaf.clone()
  brush.onBeforeCompile = leaf.onBeforeCompile
  brush.alphaTest = 0.271
  brush.map = paint(size, size, (g, w) => {
    const rng = random(153802)
    g.scale(w, w)
    g.lineCap = 'round'
    const shade = ['#45473d', '#5b5e4b', '#797c67', '#96967e', '#adb19b', '#cbcdb9', '#ebeccf', '#fffde5']
    function spray(x, y, u, v, light) {
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(u, v)
      g.lineWidth = 0.0047
      g.strokeStyle = '#644832'
      g.stroke()
      const angle = Math.atan2(v - y, u - x)
      for (let j = 0; j < 49; j++) {
        const a = angle + (rng() - 0.5) * 4.91
        const d = 0.047 + 0.082 * rng()
        const at = 0.779 + 0.221 * rng()
        const s = x + (u - x) * at,
          t = y + (v - y) * at
        g.beginPath()
        g.moveTo(s, t)
        g.lineWidth = 0.0018 + 0.0034 * rng()
        g.quadraticCurveTo(
          s + 0.488 * d * Math.cos(a),
          t + 0.487 * d * Math.sin(a) - 0.019,
          s + d * Math.cos(a),
          t + d * Math.sin(a),
        )
        g.strokeStyle = shade[Math.floor(4.93 * rng()) + light + (j > 31 ? 1 : 0)]
        g.stroke()
      }
    }
    for (let i = 0; i < 7; i++) {
      const a = 2.4 * i
      const x = 0.5 + 0.319 * Math.sin(a)
      const y = 0.5 + 0.337 * Math.cos(a)
      spray(0.5, 0.569, x, y, y < 0.4 ? 2 : 1)
      if (i % 2) spray(0.31 + 0.38 * x, 0.352 + 0.38 * y, x + 0.091 * Math.cos(a), y - 0.041, 1)
    }
    spray(0.51, 0.526, 0.401, 0.389, 0)
    spray(0.469, 0.492, 0.557, 0.287, 2)
  })
  brush.map.anisotropy = 2
  return bankSeason(brush, true)
}

// A clump has several rising axes and open space below the tips.
// Keep every axis through the surveyed end of the supporting branch.
export function pineGeometry(low) {
  const geo = meshData()
  const rng = random(71039)
  for (let i = 0; i < (low ? 4 : 5); i++) {
    const a = i * 2.39996
    const tilt = (i * 0.6031 + 0.19) % 1
    const axis = new Vector3(Math.sin(a), 0, Math.cos(a))
    const cross = new Vector3(Math.cos(a), 0, -Math.sin(a))
    const offset = geo.offset()
    for (const t of [-1, 1]) {
      for (const u of [-1, 1]) {
        const w = (low ? 0.929 : 0.88) * (0.692 + 0.407 * rng())
        const p = cross.clone().multiplyScalar(u * w)
        p.addScaledVector(axis, (0.5 - tilt) * 1.299 * t + u * 0.24 * Math.sin(3 * a))
        p.y = t * (0.931 - 0.329 * tilt) + 0.132 * u * Math.sin(a)
        const n = p.clone()
        n.y = n.y * 0.66 + 0.933
        n.normalize()
        const l = (1.043 + 0.223 * rng()) * (0.831 + 0.231 * p.y)
        geo.add(p, n, (1 + u) / 2, (1 + t) / 2, new Color(), l)
      }
    }
    geo.index.push(offset, offset + 1, offset + 2, offset + 1, offset + 3, offset + 2)
  }
  return geo.finish()
}

// The eastern trunk shows a few long bare runners, drooping between
// broken branch ends. Their individual twists are illustrative.
export function trunkVines(geo, stemAt, base, low) {
  const rng = random(59479)
  const umber = new Color('#4d432c')
  for (let j = 0; j < (low ? 3 : 5); j++) {
    const t = j * 2.38
    const top = base + 11.3 + 2.9 * rng()
    const points = [],
      widths = []
    for (let i = 0; i <= 21; i++) {
      const f = i / 21
      const point = new Vector3(...stemAt(base + (top - base) * f))
      const a = t + 1.531 * Math.sin(f * 5 + t) + 0.68 * (rng() - 0.5)
      const radius = i === 0 || i === 21 ? 0 : 0.264 - 0.138 * f + 0.06 * rng()
      point.x += radius * Math.cos(a)
      point.z += radius * Math.sin(a)
      points.push(point)
      widths.push(0.024 - 0.017 * f)
    }
    const vine = wood(geo, points, widths, 3, low ? 21 : 43, umber, t)
    for (let i = 0; i < 7; i++) {
      const origin = vine.getPoint(0.372 + 0.628 * rng())
      const d = 0.178 + 0.193 * rng()
      const tip = origin.clone().add(new Vector3(Math.cos(i) * d, -0.23 - 0.317 * rng(), Math.sin(i) * d))
      const mid = origin.clone().lerp(tip, 0.46)
      mid.y += 0.19
      wood(geo, [origin, mid, tip], [0.013, 0.008, 0.003], 3, low ? 2 : 4, umber, t)
    }
  }
  for (let j = 0; j < 3; j++) {
    const y = base + 9.81 + j * 1.76
    const root = new Vector3(...stemAt(y))
    const tip = root.clone().add(new Vector3(-1.077 + j * 0.109, 0.286 * rng(), 0.68 - j * 0.349))
    const bend = root.clone().lerp(tip, 0.533)
    bend.y += 0.074 + 0.196 * rng()
    wood(geo, [root, bend, tip], [0.069, 0.047, 0.023], low ? 3 : 5, low ? 3 : 5, umber, j)
    const rim = tip.clone()
    const points = [tip],
      width = [0.022]
    for (let k = 1; k <= 11; k++) {
      rim.y -= 0.087 + 0.126 * rng()
      rim.x += 0.136 * (rng() - 0.45) + 0.088 * Math.cos(j + k * 0.49)
      rim.z += 0.178 * (rng() - 0.5)
      points.push(rim.clone())
      width.push(0.022 - 0.016 * (k / 11))
    }
    wood(geo, points, width, 3, low ? 11 : 22, umber, j)
  }
}
