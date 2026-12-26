import * as T from 'three'
import { woodshopGeometry } from './woodshop-design.js'
import { parkingGeometry } from './parking-design.js'

// An isolated architectural illustration. No part of the proposed design
// participates in the campus data, lighting, scan, collisions or destinations.
// A2.02 axes in feet, registered to the corners shared with C401. See SOURCES.
const foot = 1200 / 3937
const c = 0.357821,
  s = Math.sqrt(1 - c * c)
export function sitePoint([u, v], h, level) {
  return { x: -258.1597 + foot * (c * u + s * v), z: 28.3282 + foot * (c * v - s * u), y: level + foot * h }
}
const a = (25 * Math.PI) / 180
const diag = (u, v) => [59.88 + u * Math.cos(a) + v * Math.sin(a), 49.7 - u * Math.sin(a) + v * Math.cos(a)]
const box = (x, z, w, d, at = (u, v) => [u, v]) => [at(x, z), at(x + w, z), at(x + w, z + d), at(x, z + d)]
const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
const WAX = '#ffe1a1',
  IVORY = '#fff0c5',
  GOLD = '#ffc157',
  BRONZE = '#c37737',
  FRAME = '#744329',
  GLASS = '#326074',
  DARK = '#244452',
  CURB = '#ffe2a0'
export function designGeometry(level) {
  const vertices = [],
    colors = []
  let paint
  const shade = (color, amount = 1) => (paint = new T.Color(color).multiplyScalar(amount))
  const point = ({ x, y, z }) => {
    vertices.push(x, y, z)
    colors.push(paint.r, paint.g, paint.b)
  }
  const triangle = (p, q, r) => {
    point(p)
    point(r)
    point(q)
  }
  function wall(p, q, base, top, color, offset = 0, atEnd = top) {
    const du = q[0] - p[0],
      dv = q[1] - p[1],
      length = Math.hypot(du, dv)
    const nx = dv / length,
      nz = -du / length
    const start = [p[0] + nx * offset, p[1] + nz * offset],
      end = [q[0] + nx * offset, q[1] + nz * offset]
    const b = sitePoint(start, base, level),
      d = sitePoint(end, base, level),
      f = sitePoint(end, atEnd, level),
      g = sitePoint(start, top, level)
    shade(color, 0.81 + 0.16 * nz - 0.2 * nx)
    triangle(b, d, f)
    triangle(f, g, b)
  }
  function slab(shape, base, top, side, lid = side) {
    const height = typeof top === 'function' ? top : () => top
    const ring = shape.map((p) => new T.Vector2(...p))
    const points = shape.map((p) => sitePoint(p, height(p), level))
    for (let i = 0; i < shape.length; i++) {
      const p = shape[i],
        q = shape[(i + 1) % shape.length]
      wall(p, q, base, height(p), side, 0, height(q))
    }
    shade(lid)
    for (const [i, j, k] of T.ShapeUtils.triangulateShape(ring, []))
      triangle(points[i], points[j], points[k])
  }
  function band(p, q, lo, hi, bays, fill = GLASS, rails = []) {
    const n = Math.hypot(p[0] - q[0], p[1] - q[1])
    wall(p, q, lo - 0.21, hi + 0.21, DARK, 0.05)
    for (let i = 0; i < bays; i++) {
      wall(
        mix(p, q, i / bays + 0.092 / n),
        mix(p, q, (i + 1) / bays - 0.092 / n),
        lo,
        hi,
        i % 2 ? fill : fill === GLASS ? '#407184' : fill,
        0.1,
      )
    }
    for (const y of rails) wall(p, q, y - 0.1, y + 0.1, DARK, 0.16)
  }
  // Front walk, field-side apron and the stair on the parking lot side.
  slab(
    [
      [-10, 32.35],
      [60.6, 32.35],
      [82.5, 22.3],
      [82.5, 47],
      [64.82, 50],
      [0.3, 50],
      [0.3, 60.5],
      [-6, 60.5],
      [-6, 71.7],
      [-12.2, 71.7],
      [-12.2, 50],
      [-10, 50],
    ],
    -0.8,
    -0.12,
    BRONZE,
    CURB,
  )
  slab(
    [
      [-12.2, 69.8],
      [-5.15, 69.8],
      [0.2, 85],
      [50, 87],
      [84, 91],
      diag(7.1, 56),
      diag(7.1, 66),
      [82.12, 112.48],
      [66.24, 114.29],
      [53.81, 114.62],
      [41.18, 111.56],
      [31.32, 106.59],
      [13.25, 98.36],
      [0, 90],
      [-5.8, 83.7],
      [-11.9, 78.89],
    ],
    -1.8,
    -0.13,
    BRONZE,
    CURB,
  )
  // The April survey placed the south-east corner below the field side.
  // Revised C500 gives a 716.36 ft landing, about 5.4 ft below the floor.
  slab(box(4.85, 46.9, 14.87, 19.96, diag), -5.45, -0.05, BRONZE, IVORY)
  for (let i = 0; i < 9; i++)
    slab(box(7.12, 66.86 + i * 0.93, 10.2, 0.93, diag), -5.77, -0.32 - (i + 1) * 0.558, BRONZE, CURB)
  slab(box(7.12, 75.23, 10.2, 6.96, diag), -5.8, -5.39, BRONZE, IVORY)
  // The sloping plinth is schematic. It expresses the grade change
  // between C500 spot levels without implying new surveyed terrain.
  const east = [127.95, 82.4],
    porch = diag(19.72, 58.1)
  const bottom = (p, q, start, end) => {
    const l = sitePoint(p, -0.28, level),
      r = sitePoint(q, -0.28, level)
    const a = sitePoint(p, start, level),
      b = sitePoint(q, end, level)
    shade('#c48a54')
    triangle(a, b, r)
    triangle(a, r, l)
  }
  bottom([127.95, 69.7], east, -0.75, -3)
  bottom(east, porch, -3, -1.25)
  bottom(porch, diag(19.72, 47), -1.25, -0.5)
  slab(
    [east, diag(30.7, 82), diag(17.35, 82), diag(17.35, 63), porch],
    -6.36,
    (p) => -0.4 - Math.max(0, Math.min(1, (p[1] - 94) / 22)) * 5.5 - Math.max(0, p[0] - 103) * 0.11,
    '#b97939',
    '#c8ad63',
  )
  for (const u of [7.34, 17.1]) {
    for (const v of [65.3, 70.8, 76.7]) {
      const bottom = v < 67 ? -0.05 : v > 75 ? -5.39 : -2.9
      slab(box(u, v, 0.23, 0.23, diag), bottom - 0.06, bottom + 3.2, FRAME)
    }
    for (const h of [3.17, 1.56]) {
      const p = diag(u + 0.12, 65.4),
        q = diag(u + 0.12, 76.7)
      const [A, B, C, D] = [
        sitePoint(p, h, level),
        sitePoint(p, h - 0.18, level),
        sitePoint(q, h - 5.51, level),
        sitePoint(q, h - 5.33, level),
      ]
      shade(FRAME)
      triangle(A, B, C)
      triangle(C, D, A)
    }
  }
  // Low wings. Simplified parapet levels from A6.10 to A6.12. Omit
  // roof equipment, small returns, flashing, art, signage and drainage.
  function wing(shape, h, side) {
    slab(shape, -0.3, h - 1.45, side, BRONZE)
    slab(shape, h - 1.45, h - 1.19, FRAME, WAX)
    slab(shape, h - 1.19, h - 1, WAX, '#f5d692')
    for (let i = 0; i < shape.length; i++) {
      const p = shape[i],
        q = shape[(i + 1) % shape.length]
      const u = q[0] - p[0],
        v = q[1] - p[1],
        k = 0.63 / Math.hypot(u, v)
      slab([p, q, [q[0] - v * k, q[1] + u * k], [p[0] - v * k, p[1] + u * k]], h - 1.02, h, BRONZE, IVORY)
    }
  }
  wing(box(-5.58, 60.36, 5.63, 18.48), 14, WAX)
  wing(box(0, 49.26, 32.1, 41.42), 16, GOLD)
  wing(
    [
      [32, 49.25],
      [64.8, 49.25],
      diag(4.84, 46.9),
      [84, 90.55],
      [44.05, 90.55],
      [44.05, 90.98],
      [32, 90.98],
    ],
    17 + 2 / 12,
    BRONZE,
  )
  wing(box(44.05, 90.47, 39.97, 12.32), 18, WAX)
  wing([diag(21, 4.0), diag(19.72, 47), diag(4.84, 46.9), [64.8, 49.25], [82.53, 40.92]], 17 + 4 / 12, GOLD)
  wing(
    [
      [82.53, 0],
      [123.86, 0],
      [123.86, 20.41],
      [127.95, 20.41],
      [127.95, 82.4],
      diag(19.72, 58.1),
      diag(19.72, 47),
      diag(21, 4.0),
      [82.53, 40.92],
    ],
    18,
    WAX,
  )
  // A7.01 and A6.13 show a raised, sloping clerestory over the
  // angled entrance. The 1 : 12 slope runs across the short side.
  const highEnd = 23 + 11 / 12 + 25.29 / 12
  const top = (p) => highEnd - ((p[0] - 59.88) * Math.cos(a) - (p[1] - 49.7) * Math.sin(a)) / 12
  const shaft = box(2, 1.8, 21.3, 45.1, diag)
  slab(shaft, 17, (p) => top(p) - 1.56, BRONZE)
  for (const [u, w] of [
    [2, 2.84],
    [19.66, 3.64],
  ]) {
    slab(box(u, 46.73, w, 11.36, diag), -0.2, (p) => top(p) - 1.6, BRONZE)
  }
  const roof = box(0, 0, 25.29, 61.92, diag)
  function sheet(polygon, thickness, side, lid, lift = 0) {
    const P = polygon.map((p) => sitePoint(p, top(p) + lift, level))
    const B = polygon.map((p) => sitePoint(p, top(p) - thickness + lift, level))
    shade(lid)
    triangle(P[0], P[1], P[2])
    triangle(P[0], P[2], P[3])
    shade(side)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      triangle(P[i], P[j], B[j])
      triangle(B[j], B[i], P[i])
    }
    triangle(B[2], B[1], B[0])
    triangle(B[3], B[2], B[0])
  }
  sheet(roof, 1.84, FRAME, GOLD)
  sheet(roof, 1.3, BRONZE, GOLD, 0.04)
  for (let i = 1; i < 36; i++) {
    const ridge = box(0, i * 1.72, 25.29, 0.1, diag)
    sheet(ridge, 0.09, '#b67226', IVORY, 0.12)
  }
  band(diag(2, 45.5), diag(2, 3.87), 19, 23.62, 13)
  band(diag(4.84, 1.8), diag(19.72, 1.8), 0, 21.74, 6, GLASS, [7.3, 12.9])
  band(diag(19.72, 46.92), diag(4.84, 46.92), 0, 21.74, 6, GLASS, [7.3, 12.9])
  // Field-facing canopies and a selection of openings on each wing.
  slab(
    [
      [0, 39.3],
      [58, 39.3],
      [60.4, 49.36],
      [0, 49.36],
    ],
    10.18,
    10.8,
    FRAME,
    GOLD,
  )
  slab(
    [
      [58, 39.3],
      [74.3, 31.05],
      [78.8, 40.2],
      [60.4, 49.38],
    ],
    10.17,
    10.84,
    FRAME,
    GOLD,
  )
  for (let i = 1; i < 34; i++) {
    const x = i * 1.72
    slab(box(x, 39.32, 0.095, 10), 10.79, 10.87, WAX)
  }
  for (const x of [5, 25.6]) band([x, 49.26], [x + 12.75, 49.26], 0.18, 9.84, 2, GLASS, [3.44, 6.45])
  band([53, 49.25], [59.8, 49.25], 0.2, 9.84, 2)
  band([16, 90.68], [3, 90.68], 8.4, 12.8, 6, GLASS, [9.95])
  band([29, 90.68], [16, 90.68], 8.4, 12.8, 6, GLASS, [9.95])
  band([41.35, 90.98], [34.54, 90.98], 0, 7.85, 2)
  for (const x of [68.34, 49.3]) band([x + 10.92, 102.79], [x, 102.79], 8.22, 12.8, 5)
  for (const x of [51.4, 80.94]) band([0, x + 6.1], [0, x], 0.14, 9.66, 2)
  for (const x of [3.52, 21.3]) band([82.53, x + 14.2], [82.53, x], 2.14, 12.8, 3, GLASS, [8.25])
  wall([127.95, 40.58], [127.95, 71.2], -0.22, 16.64, BRONZE, 0.1)
  for (let j = 1; j < 4; j++) {
    const z = 40.58 + j * 7.65
    wall([127.95, z], [127.95, z + 0.12], -0.18, 16.6, FRAME, 0.21)
  }
  // Recessed bays on the south facade, without graphics or lettering.
  wall([84, 102.8], [81.4, 102.8], 0, 16.56, FRAME, 0.035)
  wall([44, 102.8], [44, 91], 0, 16.56, BRONZE, 0.2)
  for (const u of [49.3, 68.34]) {
    wall([u + 10.92, 102.79], [u, 102.79], -0.18, 8.21, BRONZE, 0.08)
    for (let i = 0; i < 10; i++)
      wall([u + 10.92, 102.79], [u, 102.79], i * 0.8, i * 0.8 + 0.075, FRAME, 0.16)
  }
  wall(diag(44.0, 58.25), diag(22.82, 58.25), -0.28, 12.65, '#e9bf80', 0.12)
  wall(diag(42.1, 58.25), diag(23.71, 58.25), 13.25, 13.68, FRAME, 0.18)
  band([127.95, 23.1], [127.95, 40.52], 7.96, 13.12, 8, GLASS, [9.6])
  band([86.45, 0], [102.35, 0], 1.7, 13.15, 5, GLASS, [8.32, 9.95])
  band([106, 0], [121.3, 0], 8.26, 13.15, 5, GLASS, [9.95])
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return g
}

export function createDesign(project) {
  const lot = project.code === 'little-pine'
  const scene = new T.Scene()
  const geometry = lot
    ? parkingGeometry()
    : project.code === 'woodshop'
      ? woodshopGeometry(project.y)
      : designGeometry(project.y)
  geometry.computeVertexNormals()
  const mesh = new T.Mesh(geometry, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }))
  mesh.castShadow = mesh.receiveShadow = true
  const lamp = new T.DirectionalLight(0xfff9ed, 1.91)
  lamp.target.position.set(project.x, project.y + (lot ? 0 : 2), project.z)
  lamp.position.copy(lamp.target.position).add(new T.Vector3(37, 56, -47))
  lamp.castShadow = true
  lamp.shadow.mapSize.setScalar(1024)
  Object.assign(lamp.shadow.camera, { left: -28, right: 28, bottom: -28, top: 28, near: 20, far: 132 })
  lamp.shadow.camera.updateProjectionMatrix()
  lamp.shadow.normalBias = 0.044
  lamp.shadow.bias = -0.00033
  scene.add(mesh, lamp, lamp.target, new T.HemisphereLight(0xfffbfa, 0xdce6ff, 1.83))
  let first = true
  return (renderer, camera) => {
    const auto = renderer.autoClear
    renderer.autoClear = false
    renderer.clearDepth()
    if (first) renderer.shadowMap.needsUpdate = true
    first = false
    renderer.render(scene, camera)
    renderer.autoClear = auto
  }
}
