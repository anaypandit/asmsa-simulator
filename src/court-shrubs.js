import * as T from 'three'
import { random } from './campus.js'
import { fronds } from './screen-detail.js'
import { sprigFinish, sprigMargin, sprigHeight } from './lawn-sprigs.js'

// Small broadleaf mounds along the low walls. More upright, much
// finer growth stands against the brick on the clock tower side.
// The heights and centres come from the existing garden layout.
export function shrubGeometry(low, upright) {
  const rng = random(upright ? 16344 : 41523)
  const vertices = [],
    normal = [],
    uv = [],
    colors = []
  const n = low ? 68 : 189
  // Stay inside the envelope of the original planting even at full detail.
  const radius = upright ? 0.48 : 0.565
  const ceiling = upright ? 1.03 : 0.97
  const soften = (x, limit) => (x < limit - 0.058 ? x : limit - 0.058 * Math.exp((limit - x) / 0.058 - 1))
  const side = new T.Vector3(),
    origin = new T.Vector3(),
    tip = new T.Vector3(),
    axis = new T.Vector3(),
    face = new T.Vector3()
  for (let i = 0; i < n; i++) {
    const angle = i * 2.39996 + rng() * 0.376
    const u = Math.cos(angle),
      v = Math.sin(angle)
    const t = 0.137 + rng() * 0.878
    const lobes = 0.5 + 0.5 * Math.sin(angle * 5.017) * Math.cos(angle * 3.117 + 2.669 * t)
    const reach = upright
      ? 0.543 * (1.043 - t) ** 0.43
      : 1.012 * Math.sqrt(Math.max(0.019, t * (1.038 - t)))
    const r = reach * (0.738 + 0.234 * lobes + 0.221 * rng())
    const y = t * (0.878 + 0.084 * lobes + 0.083 * rng())
    const f = 0.005 + 0.005 * rng()
    const h = upright ? 0.214 + rng() * 0.184 : 0.152 + rng() * 0.158
    origin.set(u * f, Math.max(0.019, Math.min(0.68, y - h)), v * f)
    tip.set(u * r, y, v * r)
    axis.subVectors(tip, origin).normalize()
    side.set(-v, 0, u).applyAxisAngle(axis, (rng() - 0.5) * 1.972)
    face.crossVectors(side, axis).normalize()
    const w = (low ? 0.227 : 0.157) * (0.723 + rng() * 0.566)
    const fade = 0.369 + 0.763 * t
    const gain = fade * (0.66 + 0.792 * rng()) * (upright ? 0.903 : 0.897)
    const tu = upright ? 0.5 : rng() < 0.3 ? 0.5 : 0,
      tv = upright || tu === 0 ? 0.5 : 0
    const p = new T.Vector3()
    function vertex(x, s, level) {
      p.lerpVectors(origin, tip, s).addScaledVector(side, x * w)
      if (s === 0.503) p.addScaledVector(face, 0.034)
      const distance = Math.hypot(p.x, p.z)
      const scale = distance ? soften(distance, radius) / distance : 1
      vertices.push(p.x * scale, soften(Math.max(-0.02, p.y), ceiling), p.z * scale)
      normal.push(face.x, face.y, face.z)
      uv.push(tu + 0.25 * (x + 1), tv + sprigMargin + sprigHeight * s)
      const light = gain * level
      colors.push(light * (0.837 + 0.189 * lobes), light, light * (1.051 - 0.126 * lobes))
    }
    const ring = [
      [-0.772, 0, 0.212],
      [0.833, 0, 0.249],
      [0.833, 1, 1.449],
      [-0.772, 1, 1.347],
    ]
    for (let j = 0; j < 4; j++) {
      vertex(...ring[j])
      vertex(...ring[(j + 1) % 4])
      vertex(0, 0.503, 0.871)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  return fronds(g, n, 4, low ? 42 : 86)
}

export function courtyardBeds(art, low) {
  art.register('courtBroad', shrubGeometry(low, false))
  art.register('courtSpire', shrubGeometry(low, true))
  const leaf = sprigFinish(art, low)
  return (x, y, z, w, h, d, c, a, roll, upright) => {
    art.shape(upright ? 'courtSpire' : 'courtBroad', x, y, z, w, h, d, c, a, leaf, 0, roll)
    // The central stem leans with the sprays (YXZ instance rotation).
    const height = h * 0.691,
      lean = height * Math.sin(roll)
    const tip = [x - lean * Math.cos(a), y + height * Math.cos(roll), z + lean * Math.sin(a)]
    art.beam([x, y, z], tip, 0.038 * w, '#503d2c', 'trunk')
  }
}
