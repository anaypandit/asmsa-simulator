import * as T from 'three'
import { bankZ, bluffs, sectionAt } from './bluff.js'
import { datum } from './elevation.js'
import { paint } from './paint.js'
import { random } from './campus.js'

// Layered stone with irregular breaks. Color and fractures are procedural.
// The grade profile is independent of this decorative surface relief.
function stoneMap() {
  const rand = random(60157)
  const value = Float32Array.from({ length: 128 * 128 }, () => rand() * 2 - 1)
  const noise = (u, v, n) => {
    const i = Math.floor(u * n),
      j = Math.floor(v * n)
    const x = u * n - i,
      y = v * n - j
    const ix = x * x * (3 - 2 * x),
      iy = y * y * (3 - 2 * y)
    const get = (a, b) => value[(a & (n - 1)) + ((b & (n - 1)) << 7)]
    const f = get(i, j) * (1 - ix) + get(i + 1, j) * ix
    const g = get(i, j + 1) * (1 - ix) + get(i + 1, j + 1) * ix
    return f * (1 - iy) + g * iy
  }
  const map = paint(512, 512, (g, w) => {
    const image = g.createImageData(w, w)
    for (let j = 0; j < w; j++)
      for (let i = 0; i < w; i++) {
        const u = i / w,
          v = j / w
        const a = noise(u, v, 4),
          b = noise(u, v, 16),
          c = noise(u, v, 32),
          d = noise(u, v, 128)
        const band = 7 * v + u * 3 + 1.227 * a + 0.558 * b + 0.192 * c + 0.077 * d
        const cut = 11 * u + v + 0.25 * a + 0.217 * b + 0.104 * c + 0.051 * d
        const joint = Math.exp(-49 * Math.abs(cut - Math.round(cut)))
        const seam = band - Math.round(band)
        const streak = noise(u, 0.25, 32) * 0.61 + noise(u, v, 8) * 0.39
        const relief = 14 * a + 15 * b + 13 * c + 17 * d + 24 * streak + (rand() - 0.5) * 42
        const shade =
          111 +
          relief -
          25 * Math.exp(-30 * Math.abs(seam)) +
          7 * Math.exp(-12 * Math.abs(seam - 0.051)) -
          33 * joint
        const pos = (j * w + i) * 4
        image.data[pos] = shade + 6 * c + 3
        image.data[pos + 1] = shade - 3
        image.data[pos + 2] = shade - 9 - 8 * c
        image.data[pos + 3] = 255
      }
    g.putImageData(image, 0, 0)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}
export function exposedRock(scene, low) {
  const ids = [],
    vertices = [],
    colors = [],
    uv = [],
    tone = new T.Color()
  const rand = random(715)
  const dx = low ? 0.47 : 0.275,
    dy = low ? 0.42 : 0.238
  for (const line of bluffs) {
    const x0 = line[0][0],
      x1 = line.at(-1)[0]
    const count = Math.ceil((x1 - x0) / dx),
      rows = Math.ceil(5.44 / dy)
    for (let i = 0; i <= count; i++) {
      const x = x0 + ((x1 - x0) * i) / count
      const row = sectionAt(line, x)
      for (let j = 0; j <= rows; j++) {
        const top = j === rows,
          bottom = j === 0,
          edge = top || bottom || i === 0 || i === count
        const alt = -0.364 + (j * (row[7] + 0.368)) / rows
        const y = alt + (edge ? 0 : (rand() - 0.5) * 0.145)
        const axial = x + (edge ? 0 : (rand() - 0.5) * 0.182)
        const layer = 0.021 * Math.sin(y * 6.8 + x * 0.897) + 0.053 * Math.sin(y * 1.344 - x * 0.722)
        const z =
          bankZ(row, Math.max(0, y)) +
          (top ? 0.348 : bottom ? -0.122 : layer + rand() * 0.114 - 0.103) +
          (line === bluffs[0] && i === count ? 0.111 : 0)
        const ht = row[1] + y - datum
        const k = vertices.length / 3
        vertices.push(axial, ht, z)
        const level = Math.max(0, Math.min(1, alt / row[7]))
        const amount = 0.353 + rand() * 0.291 + level * 0.256 + 0.188 * Math.sin(x * 0.554 + 1.3 * y)
        tone.setRGB(amount, amount * 0.993, amount * 0.968)
        colors.push(tone.r, tone.g, tone.b)
        uv.push(axial / 8.4, (ht + 0.47 * z) / 6.89)
        if (i && j) {
          const a = k - rows - 2,
            b = k - rows - 1,
            c = k - 1
          if (rand() > 0.5) ids.push(a, b, c, b, k, c)
          else ids.push(a, b, k, k, c, a)
        }
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setIndex(ids)
  geo.computeVertexNormals()
  const map = stoneMap()
  const mat = new T.MeshLambertMaterial({
    map,
    vertexColors: true,
    side: T.DoubleSide,
    bumpMap: low ? null : map,
    bumpScale: 0.063,
  })
  const face = new T.Mesh(geo, mat)
  face.receiveShadow = face.castShadow = true
  scene.add(face)
}
