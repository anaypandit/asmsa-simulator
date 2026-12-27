import { meadowClearance } from './upland.js'
import { approaches } from './avenues.js'
import { skyline } from './skyline.js'
import * as T from 'three'
import {
  land,
  ground,
  valley,
  valleyX as W,
  valleyZ as D,
  halfWidth as A,
  halfDepth as B,
  hillTop as T0,
  hillLeft as L,
  cell,
} from './elevation.js'
import { terrainSectors } from './screen-detail.js'
import { paint } from './paint.js'

// Surface type and broad changes in tone come from a classified 2025
// orthophoto. The compiled data has eighteen values per 1 m cell.
const colors = [
  [75, 83, 89],
  [91, 97, 102],
  [108, 111, 111],
  [125, 125, 119],
  [143, 140, 133],
  [159, 155, 142],
  [71, 88, 59],
  [85, 105, 64],
  [106, 128, 76],
  [130, 143, 82],
  [147, 156, 91],
  [174, 171, 115],
  [49, 74, 53],
  [60, 88, 58],
  [76, 104, 59],
  [90, 123, 61],
  [109, 133, 75],
  [121, 140, 83],
]
const clamp = (x) => Math.max(0, Math.min(1, x))
export function district(scene, low) {
  const base = paint(2 * W, 2 * D, (g, w, h) => {
    const data = g.createImageData(w, h)
    for (let i = 0; i < land.length; i++) {
      const x = (i % w) - W,
        z = Math.floor(i / w) - D
      const fade = clamp(Math.max((Math.abs(x) - W + 67) / 65, (Math.abs(z) - D + 67) / 65))
      const color = colors[land[i]]
      for (let k = 0; k < 3; k++) data.data[4 * i + k] = color[k] * (1 - fade) + [69, 98, 70][k] * fade
      data.data[4 * i + 3] = 255
    }
    g.putImageData(data, 0, 0)
  })
  const scale = low ? 1 : 2
  const image = paint(2 * W * scale, 2 * D * scale, (g, w, h) => {
    g.drawImage(base.image, 0, 0, w, h)
    g.scale(scale, scale)
    g.save()
    g.translate(W, D)
    approaches(g)
    g.restore()
    skyline(scene, g, low)
  })
  image.anisotropy = 2
  // A lighter border mesh joins the walking surface to the far ridges.
  // Always sample the common edge from the high-detail campus grid.
  const material = new T.MeshLambertMaterial({ map: image, side: T.DoubleSide })
  function tile(x0, x1, z0, z1) {
    const step = low ? 4 : 2
    const cols = (x1 - x0) / step + 1,
      rows = (z1 - z0) / step + 1
    const pos = [],
      uv = [],
      indices = []
    const vertex = (x, z, y) => {
      const index = pos.length / 3
      pos.push(x, y, z)
      uv.push(0.5 + x / (2 * W), 0.5 - z / (2 * D))
      return index
    }
    const detailed = (x, z) =>
      (Math.abs(x) <= A && Math.abs(z) <= B) || (x >= L && x <= -A && Math.abs(z) <= -T0)
    const sample = (x, z) => (detailed(x, z) ? ground(x, z) : valley(x, z))
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const x = x0 + i * step,
          z = z0 + j * step
        vertex(x, z, sample(x, z))
      }
    // Insert half-metre samples on the shared campus perimeter. The other
    // three sides of each border cell retain the coarser district spacing.
    const fan = (a, b, c) => {
      let prev = a
      for (let k = 1; k < step / cell; k++) {
        const x = pos[3 * a] + ((pos[3 * b] - pos[3 * a]) * cell * k) / step
        const z = pos[3 * a + 2] + ((pos[3 * b + 2] - pos[3 * a + 2]) * cell * k) / step
        const id = vertex(x, z, ground(x, z))
        indices.push(prev, id, c)
        prev = id
      }
      indices.push(prev, b, c)
    }
    for (let j = 1; j < rows; j++)
      for (let i = 1; i < cols; i++) {
        const x = x0 + i * step,
          z = z0 + j * step,
          k = i + j * cols
        const a = k - cols - 1,
          b = k - 1,
          c = k,
          d = k - cols
        const left = detailed(x - step, z - step / 2)
        const bottom = detailed(x - step / 2, z)
        const right = detailed(x, z - step / 2)
        const top = detailed(x - step / 2, z - step)
        // At an inside corner two edges of the same triangle would
        // require a fan. Join the cell to its center in that case.
        if ((left && bottom) || (right && top)) {
          const xMid = x - step / 2,
            zMid = z - step / 2
          const m = vertex(xMid, zMid, valley(xMid, zMid))
          for (const [edge, u, v] of [
            [left, a, b],
            [bottom, b, c],
            [right, c, d],
            [top, d, a],
          ]) {
            if (edge) fan(u, v, m)
            else indices.push(u, v, m)
          }
          continue
        }
        if (left) fan(a, b, c)
        else if (bottom) fan(b, c, a)
        else indices.push(a, b, c)
        if (right) fan(c, d, a)
        else if (top) fan(d, a, c)
        else indices.push(a, c, d)
      }
    // Only the irregular outer perimeter where the ridges begin needs
    // a skirt. Duplicate its top vertices to preserve the surface normals.
    function skirt(start, n, inc) {
      const extra = (k, h) => vertex(pos[k * 3], pos[k * 3 + 2], pos[k * 3 + 1] + h)
      for (let i = 0; i < n - 1; i++) {
        const a = start + inc * i,
          b = a + inc
        const A = extra(a, 0),
          B = extra(b, 0),
          C = extra(a, -12),
          D = extra(b, -12)
        indices.push(A, B, C, B, D, C)
      }
    }
    if (z0 === -D) skirt(0, cols, 1)
    if (z1 === D) skirt(cols * (rows - 1), cols, 1)
    if (x0 === -W) skirt(0, rows, cols)
    if (x1 === W) skirt(cols - 1, rows, cols)
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    for (const part of terrainSectors(geo, 160)) scene.add(new T.Mesh(part, material))
  }
  tile(-W, L, -D, D)
  tile(L, -A, -D, T0)
  tile(L, -A, -T0, D)
  tile(A, W, -D, D)
  tile(-A, A, -D, -B)
  tile(-A, A, B, D)
  return image.image
}

// The walking texture is authored at a higher density. Keep a feathered
// collar for the public streets and for scene elements outside the grounds.
export function border(g, img) {
  const layer = document.createElement('canvas')
  const k = img.width / (2 * W),
    w = (A - L) * k,
    h = 2 * B * k
  layer.width = w
  layer.height = h
  const c = layer.getContext('2d')
  c.drawImage(img, (W + L) * k, (D - B) * k, w, h, 0, 0, w, h)
  const data = c.getImageData(0, 0, w, h)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = i / k + L,
        z = j / k - B
      const outer = Math.min(
        Math.max((x - 155) / 34, (-181 - x) / 22, (-z - 93) / 34, (z - 115) / 27),
        Math.max((x + 182) / 6, (-meadowClearance(x, z) - 2) / 9),
      )
      const t = clamp(outer)
      data.data[4 * (j * w + i) + 3] = 255 * t * t * (3 - 2 * t)
    }
  c.putImageData(data, 0, 0)
  g.drawImage(layer, L, -B, A - L, 2 * B)
  return layer
}
