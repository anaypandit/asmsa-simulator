import { meadowClearance } from './upland.js'
import { approaches } from './avenues.js'
import { northLimit, widths } from './grounds.js'
import { skyline } from './skyline.js'
import { scatter } from './district-finish.js'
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
  [67, 77, 88],
  [87, 93, 101],
  [108, 110, 111],
  [124, 123, 117],
  [138, 134, 126],
  [159, 155, 147],
  [61, 75, 62],
  [81, 99, 69],
  [104, 121, 78],
  [130, 137, 91],
  [151, 155, 107],
  [175, 172, 141],
  [46, 68, 54],
  [57, 80, 59],
  [72, 96, 64],
  [88, 112, 72],
  [107, 126, 83],
  [120, 137, 92],
]
const clamp = (x) => Math.max(0, Math.min(1, x))
// March ground returns distinguish the flat, dark-reflecting aprons
// across Cedar from the brighter strip and field. The 2025 summer
// bands support the change in cover. Tint only, under road and shade.
export const cedarCover = [
  [
    [-58.5, -122],
    [-49, -123],
    [-20.5, -124.5],
    [-18, -119.5],
    [-15, -111.5],
    [-16.5, -106],
    [-18, -101.5],
    [-24.5, -99],
    [-34, -98],
    [-44.5, -99],
    [-48.5, -102],
    [-54.5, -101.5],
    [-53.5, -110.5],
    [-55.5, -112.5],
    [-53, -116.5],
  ],
  [
    [14.5, -102],
    [15, -116.5],
    [17, -118],
    [34.5, -118],
    [41, -115],
    [46.5, -112.5],
    [45, -108.5],
    [57, -102.5],
    [58.5, -99],
    [47, -98.5],
    [30.5, -99.5],
    [17, -98.5],
  ],
  [
    [-18.5, -99],
    [-16, -102],
    [-14, -109],
    [-11.5, -111],
    [-13.5, -114.5],
    [-12.5, -116],
    [4.5, -118],
    [10, -118],
    [13, -113.5],
    [13, -102.5],
    [10.5, -99],
    [-10, -100],
  ],
  [
    [65.5, -171.5],
    [56.5, -167],
    [55.5, -155],
    [65.5, -145],
    [54.5, -144],
    [50.5, -150.5],
    [52.5, -158.5],
    [45, -161.5],
    [39, -139],
    [33, -135.5],
    [32.5, -124.5],
    [49.5, -129],
    [56.5, -123.5],
    [51, -121],
    [54, -117.5],
    [69, -111],
    [83, -111],
    [85.5, -106.5],
    [125.5, -106.5],
    [120.5, -134],
    [108, -139],
    [108, -143],
    [96.5, -151],
    [94.5, -146.5],
    [86, -149.5],
    [76, -165],
  ],
]
function aprons(g) {
  for (const [i, points] of cedarCover.entries()) {
    g.beginPath()
    for (const [x, z] of points) g.lineTo(x, z)
    g.closePath()
    g.fillStyle = ['#736e698e', '#686664a8', '#717e4b63', '#838a4e7c'][i]
    g.fill()
    if (i > 1) continue
    g.strokeStyle = '#38373160'
    g.lineWidth = 0.4
    g.stroke()
  }
}

export function district(scene, low) {
  const base = paint(2 * W, 2 * D, (g, w, h) => {
    const data = g.createImageData(w, h)
    for (let i = 0; i < land.length; i++) {
      const x = (i % w) - W,
        z = Math.floor(i / w) - D
      const fade = clamp(Math.max((Math.abs(x) - W + 67) / 65, (Math.abs(z) - D + 67) / 65))
      const color = colors[land[i]]
      const n = Math.imul(i ^ (i >>> 11), 0x6d4c7a35)
      const grain = ((n ^ (n >>> 16)) & 255) / 255 - 0.5
      const tone = 1 + grain * (land[i] < 6 ? 0.061 : 0.087)
      for (let k = 0; k < 3; k++)
        data.data[4 * i + k] = color[k] * tone * (1 - fade) + [69, 98, 70][k] * fade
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
    aprons(g)
    approaches(g)
    g.restore()
    skyline(scene, g, low)
  })
  image.anisotropy = 2
  // A lighter border mesh joins the walking surface to the far ridges.
  // Always sample the common edge from the high-detail campus grid.
  const material = new T.MeshLambertMaterial({ map: image, side: T.DoubleSide })
  // The land labels are metre samples. Break up the flat colours at
  // walking scale with subtle grain, filtered out as the camera climbs.
  // Only modulate brightness; the mapped street edges stay put.
  material.onBeforeCompile = (s) => {
    s.fragmentShader =
      scatter +
      `
      float mottling(vec2 p) {
        vec2 d=floor(p),t=fract(p);
        t=t*t*(3.-2.*t);
        float a=mix(districtHash(d),districtHash(d+vec2(1.,0.)),t.x);
        float b=mix(districtHash(d+vec2(0.,1.)),districtHash(d+1.),t.x);
        return mix(a,b,t.y)-.5;
      }
    ` +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
      #include <map_fragment>
      vec2 site=vMapUv*vec2(${W * 2}.,${D * 2}.);
      float area=max(length(dFdx(site)),length(dFdy(site)));
      float grass=smoothstep(.005,.042,diffuseColor.g-diffuseColor.r);
      float broad=mottling(site*.351)*(.107+.154*grass);
      float fine=mottling(mat2(1.37,.913,-.913,1.37)*site)*(.169+.163*grass)*(1.-smoothstep(.24,1.05,area));
      float grit=(districtHash(floor(site*6.1))-.5)*(.11+.108*grass)*(1.-smoothstep(.091,.316,area));
      diffuseColor.rgb*=1.+broad+fine+grit;
    `,
      )
  }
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
    for (const part of terrainSectors(geo, 160)) {
      const mesh = new T.Mesh(part, material)
      mesh.receiveShadow = true
      scene.add(mesh)
    }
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
  // The public sidewalk already follows Cedar's slight curve. Bring
  // the classified ground in just beyond its *far* edge. The original
  // broad feather made the paved aprons look like blurry grass.
  const cedar = Float32Array.from(
    { length: w },
    (_, i) => northLimit((i + 0.5) / k + L) - widths[1] - 2.184,
  )
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = (i + 0.5) / k + L,
        z = (j + 0.5) / k - B
      const frontage = clamp(Math.min((x + 197) / 21, (126 - x) / 18))
      const north = clamp((-z - 93) / 34) * (1 - frontage) + clamp((cedar[i] - z) / 2.04) * frontage
      const outer = Math.min(
        Math.max((x - 155) / 34, (-181 - x) / 22, north, (z - 115) / 27),
        Math.max((x + 182) / 6, (-meadowClearance(x, z) - 2) / 9),
      )
      const t = clamp((outer - 0.13) / 0.72)
      const n = j * w + i,
        id = 4 * n
      if (t > 0) {
        const r = Math.imul(n ^ (n >>> 8), 0x8da6b343)
        const grain =
          (((r ^ (r >>> 16)) & 255) / 255 - 0.5) * (data.data[id + 1] > data.data[id] + 6 ? 22 : 14)
        for (let c = 0; c < 3; c++) data.data[id + c] += grain
      }
      data.data[id + 3] = 255 * t * t * (3 - 2 * t)
    }
  c.putImageData(data, 0, 0)
  g.drawImage(layer, L, -B, A - L, 2 * B)
  return layer
}
