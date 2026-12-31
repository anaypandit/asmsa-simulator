import { inGrove, replacesRoof, nearLine, driveExit } from './upland.js'
import { woodlandBrush, farSlopes } from './woodland.js'
import * as T from 'three'
import { random } from './campus.js'
import { inflate, valley, valleyX as W, valleyZ as D } from './elevation.js'
import { districtFinish } from './district-finish.js'
import { localHouse, house } from './district-houses.js'
import { plates, roofEcho } from './district-returns.js'
import { outlines, woodland, centres } from './skyline-data.js'

// Background structures are approximate envelopes from coherent laser
// returns. Only the campus and immediate neighbors use authored details.
const wallColors = ['#b6ac99', '#b09d7f', '#b9b4a7', '#ac795b', '#a29989', '#95725b', '#905d49']
const roofs = [
  '#43434a',
  '#565a61',
  '#6a6d70',
  '#848380',
  '#9c9891',
  '#b0afaa',
  '#604138',
  '#744639',
  '#854f40',
  '#966250',
  '#aa7364',
  '#bd9181',
  '#414955',
  '#485663',
  '#5e6c72',
  '#687e81',
  '#7f8f8f',
  '#98a19e',
]
const mix = (p, q, a) => [p[0] * (1 - a) + q[0] * a, p[1] * (1 - a) + q[1] * a]

// Distances at the triangle's corners interpolate in metres. Only mark
// exterior edges, leaving triangulation diagonals and ridge cuts hidden.
function perimeter(a, b, c, foot) {
  const x = (a[0] + b[0]) * 0.5,
    z = (a[1] + b[1]) * 0.5
  for (let i = 0, j = foot.length - 1; i < foot.length; j = i++) {
    const [u, v] = foot[j]
    const dx = foot[i][0] - u,
      dz = foot[i][1] - v
    if (
      Math.abs(dx * (z - v) - dz * (x - u)) > 0.0001 ||
      Math.abs(dx * (a[1] - v) - dz * (a[0] - u)) > 0.0001
    )
      continue
    const along = dx * (x - u) + dz * (z - v)
    if (along < -0.0001 || along > dx * dx + dz * dz + 0.0001) continue
    return Math.abs(dx * (c[1] - v) - dz * (c[0] - u)) / Math.hypot(dx, dz)
  }
  return 0
}

function footprintShade(ctx, foot) {
  ctx.beginPath()
  for (const [x, z] of foot) ctx.lineTo(x, z)
  ctx.closePath()
  ctx.fillStyle = '#25263285'
  ctx.fill()
  ctx.lineJoin = 'round'
  for (const [width, color] of [
    [6.35, '#25273413'],
    [3.12, '#1b192427'],
    [1.12, '#14131945'],
  ]) {
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.stroke()
  }
}

export function districtBuildings(ctx) {
  const rnd = random(499),
    points = [],
    colors = [],
    uv = [],
    fabric = []
  function point(p, color, s, t, a, b, c, d) {
    points.push(...p)
    colors.push(color.r, color.g, color.b)
    uv.push(s, t)
    fabric.push(a, b, c, d)
  }
  function volume([eave, peak, angle, offset, half, refl, foot, detail], seed, pick) {
    const wall = new T.Color(detail?.wall ?? wallColors[Math.floor(seed * wallColors.length)])
    const roof = new T.Color(roofs[refl])
    const slope = peak - eave
    const ridge = ([x, z]) => x * Math.cos(angle) + z * Math.sin(angle) - offset
    const top = (p) => [p[0], eave + slope * Math.max(0, 1 - Math.abs(ridge(p)) / half), p[1]]
    const levels = foot.map(([x, z]) => valley(x, z)).sort((a, b) => a - b)
    const low = levels[0] - 1.81
    const height = eave - levels[detail?.floors ? 0 : levels.length >> 1]
    const floors = detail?.floors ?? Math.max(1, Math.round(height / (3.25 + 0.54 * seed)))
    const storey = detail?.floors ? height / floors : Math.min(4.12, Math.max(2.94, height / floors))
    const profile = (floors > 2 ? (detail || seed < 0.53 ? 2 : 1) : slope ? 0 : 1) + seed
    let direction = angle + Math.PI / 2,
      longest = 0
    if (!slope)
      for (let i = 0; i < foot.length; i++) {
        const a = foot[i],
          b = foot[(i + 1) % foot.length]
        const dx = b[0] - a[0],
          dz = b[1] - a[1],
          length = dx * dx + dz * dz
        if (length > longest) {
          longest = length
          direction = Math.atan2(dz, dx)
        }
      }
    const u = Math.cos(direction),
      v = Math.sin(direction)
    const cover = (p, a, b, c) =>
      point(
        top(p),
        roof,
        u * p[0] + v * p[1],
        slope ? ridge(p) : v * p[0] - u * p[1],
        a,
        b,
        c,
        -seed - (slope ? 1 : 0),
      )
    const clip = (vertices, sign) => {
      if (!slope) return vertices
      const out = []
      for (let i = 0; i < vertices.length; i++) {
        const p = vertices[i],
          q = vertices[(i + 1) % vertices.length]
        const a = sign * ridge(p),
          b = sign * ridge(q)
        if (a >= 0) out.push(p)
        if (a * b < 0) out.push(mix(p, q, a / (a - b)))
      }
      return out
    }
    // The 2D triangulation is counterclockwise. Lifting its second
    // coordinate into world Z reverses the winding. Keep the roof normals
    // up and the wall normals outside for shadow bias and face culling.
    const triangles = T.ShapeUtils.triangulateShape(
      foot.map((p) => new T.Vector2(...p)),
      [],
    )
    for (const tri of triangles) {
      for (const sign of slope ? [1, -1] : [1]) {
        const polygon = clip(
          tri.map((i) => foot[i]),
          sign,
        )
        for (let i = 2; i < polygon.length; i++) {
          const a = polygon[0],
            b = polygon[i],
            c = polygon[i - 1]
          const ab = perimeter(a, b, c, foot),
            bc = perimeter(b, c, a, foot),
            ca = perimeter(c, a, b, foot)
          cover(a, ab ? 0 : 64, bc || 64, ca ? 0 : 64)
          cover(b, ab ? 0 : 64, bc ? 0 : 64, ca || 64)
          cover(c, ab || 64, bc ? 0 : 64, ca ? 0 : 64)
        }
      }
    }
    for (let i = 0; i < foot.length; i++) {
      const p = foot[i],
        q = foot[(i + 1) % foot.length]
      const base = detail?.against[i] ?? low
      if (base >= eave) continue
      const a = ridge(p),
        b = ridge(q)
      const part = slope && a * b < 0 ? [p, mix(p, q, a / (a - b)), q] : [p, q]
      const width = Math.hypot(q[0] - p[0], q[1] - p[1])
      const repeats = Math.max(
        1,
        Math.min(Math.floor(width / 2.55), Math.round(width / (3.09 + pick(p) * 1.17))),
      )
      const facade = (t) => {
        const front = detail?.street(i, t)
        point(
          t,
          wall,
          front?.[0] ?? (Math.hypot(t[0] - p[0], t[2] - p[1]) * repeats) / width,
          front?.[1] ?? (eave - t[1]) / storey,
          t[1] - valley(t[0], t[2]),
          base > low ? 0 : width / repeats,
          storey,
          front?.[2] ?? profile,
        )
      }
      for (let k = 1; k < part.length; k++) {
        const c = top(part[k - 1]),
          d = top(part[k])
        const A = [c[0], base, c[2]],
          B = [d[0], base, d[2]]
        for (const t of [A, d, c, A, B, d]) facade(t)
      }
    }
  }
  for (const group of outlines) {
    const seed = rnd(),
      foot = group[6]
    if (replacesRoof(foot)) continue
    if (localHouse(group)) {
      house(group, point, (ring) => {
        if (ctx) footprintShade(ctx, ring)
      })
      for (let i = 0; i < foot.length; i++) rnd()
      continue
    }
    const parts = plates(group)
    // Reuse the original per-edge sequence, even for a divided block.
    const picks = parts.length > 1 ? new Map(foot.map((p) => [p, rnd()])) : null
    for (const piece of parts) volume(piece, seed, picks ? (p) => picks.get(p) ?? seed : rnd)
    if (ctx) footprintShade(ctx, foot)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('envelope', new T.Float32BufferAttribute(fabric, 4))
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, districtFinish())
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

// A four-metre square holds eight half-metre bins in each direction.
// Use its supported peaks for location as well as crown height.
export function nearbyCover() {
  const source = inflate(woodland)
  const positions = inflate(centres)
  if (source.length !== (W * D) / 4 || positions.length !== source.length)
    throw new Error('Incomplete valley canopy')
  function read(i) {
    if (!source[i]) return null
    const q = positions[i]
    const x = 4 * (i % (W / 2)) - W + (q & 7) * 0.5 + 0.25
    const z = 4 * Math.floor(i / (W / 2)) - D + ((q >> 3) & 7) * 0.5 + 0.25
    const h = source[i] * 0.5 + (q >> 6) * 0.25
    return { x, z, h }
  }
  return { source, read }
}
function woodedSlopes(scene, ctx, low) {
  const { source, read } = nearbyCover()
  const rnd = random(3701)
  const groups = new Map()
  const trunks = new Map()
  const shadeMask = document.createElement('canvas')
  shadeMask.width = W
  shadeMask.height = D
  const g = shadeMask.getContext('2d')
  g.translate(W / 2, D / 2)
  g.scale(0.5, 0.5)
  g.fillStyle = '#142319'
  const obj = new T.Object3D(),
    shade = new T.Color()
  for (let i = 0; i < source.length; i++) {
    const cell = read(i)
    if (!cell) continue
    const { x, z, h: v } = cell
    const y = valley(x, z)
    const r = Math.min(5.7, v * 0.21 + 1.45) * (0.81 + 0.31 * rnd())
    const key = Math.floor((x + W) / 136) + Math.floor((z + D) / 139) * 8
    if (!groups.has(key)) groups.set(key, [])
    const n = Math.min(0.391 + 0.08 * rnd(), ((1.02 + 0.156 * rnd()) * r) / v)
    const width = r * (low ? 1.29 : 1.11)
    obj.position.set(x, y + v * (1 - n), z)
    obj.scale.set(width, n * v, width * (0.8 + 0.39 * rnd()))
    obj.rotation.set(0, rnd() * Math.PI, 0)
    obj.updateMatrix()
    const green = Math.sin(0.077 * x + z * 0.031) * 0.022 + Math.cos(z * 0.054 - x * 0.017) * 0.015
    shade.setHSL(
      0.203 + green + 0.066 * (rnd() - 0.5),
      0.25 + 0.19 * rnd(),
      0.138 + green * 0.38 + rnd() * 0.171,
      T.SRGBColorSpace,
    )
    if (low && rnd() < 0.28 && v > 10) continue
    if (
      roofEcho(x, z) ||
      inGrove(x, z) ||
      (x < -210 && x > -281 && z < 0 && z > -108 && nearLine(driveExit, x, z, 3.21))
    )
      continue
    groups.get(key).push([obj.matrix.clone(), shade.clone()])
    const nearEdge = !(source[i - 1] && source[i + 1] && source[i - W / 2] && source[i + W / 2])
    if (nearEdge || (!low && i % 3 === 2)) {
      const trunk = v * (1 - 1.468 * n)
      obj.position.set(x, y + trunk * 0.5 - 0.67, z)
      obj.scale.set(0.32, trunk + 1.55, 0.32)
      obj.updateMatrix()
      if (!trunks.has(key)) trunks.set(key, [])
      trunks.get(key).push(obj.matrix.clone())
      if (nearEdge) {
        g.beginPath()
        g.arc(x, z, 0.57 * r, 0, Math.PI * 2)
        g.fill()
      }
    }
    g.beginPath()
    g.ellipse(x - v * 0.197, z - v * 0.116, r * 1.513, r * 1.071, 0.44, 0, Math.PI * 2)
    g.fill()
  }
  ctx.save()
  ctx.globalAlpha = 0.44
  ctx.drawImage(shadeMask, -W, -D, 2 * W, 2 * D)
  ctx.restore()
  const stem = new T.CylinderGeometry(0.32, 0.56, 1, 4, 1, true)
  const wood = new T.MeshLambertMaterial({ color: '#413529' })
  for (const parts of trunks.values()) {
    const bark = new T.InstancedMesh(stem, wood, parts.length)
    parts.forEach((m, i) => bark.setMatrixAt(i, m))
    scene.add(bark)
  }
  const tex = new T.PlaneGeometry(2.16, 2.25),
    material = woodlandBrush()
  for (const group of groups.values()) {
    const mesh = new T.InstancedMesh(tex, material, group.length)
    group.forEach(([m, c], i) => {
      mesh.setMatrixAt(i, m)
      mesh.setColorAt(i, c)
    })
    scene.add(mesh)
  }
}

export function skyline(scene, ctx, low) {
  ctx.save()
  ctx.translate(W, D)
  scene.add(districtBuildings(ctx))
  woodedSlopes(scene, ctx, low)
  farSlopes(scene)
  ctx.restore()
}
