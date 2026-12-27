import { inGrove, replacesRoof, nearLine, driveExit } from './upland.js'
import { woodlandBrush, farSlopes } from './woodland.js'
import * as T from 'three'
import { random } from './campus.js'
import { inflate, valley, valleyX as W, valleyZ as D } from './elevation.js'
import { outlines, woodland, centres } from './skyline-data.js'

// Background structures are approximate envelopes from coherent laser
// returns. Only the campus and immediate neighbors use authored details.
const wallColors = ['#b0a492', '#bca980', '#bbb7a8', '#ae8164', '#a7a196', '#b79170', '#a56c58']
const roofs = [
  '#494348',
  '#646363',
  '#777875',
  '#868885',
  '#b8b2a4',
  '#c7c7bd',
  '#663d32',
  '#834530',
  '#a35e42',
  '#b37053',
  '#bd745d',
  '#cc9774',
  '#3e504a',
  '#465b59',
  '#527169',
  '#629891',
  '#789891',
  '#91ada5',
]
const mix = (p, q, a) => [p[0] * (1 - a) + q[0] * a, p[1] * (1 - a) + q[1] * a]

function neighborhood(scene, ctx) {
  const rnd = random(499),
    points = [],
    colors = [],
    uv = []
  function face(
    a,
    b,
    c,
    col,
    st = [
      [0, -1],
      [0, -1],
      [0, -1],
    ],
  ) {
    points.push(...a, ...b, ...c)
    for (let i = 0; i < 3; i++) {
      colors.push(col.r, col.g, col.b)
      uv.push(...st[i])
    }
  }
  for (const [eave, peak, angle, offset, half, refl, foot] of outlines) {
    const wall = new T.Color(wallColors[Math.floor(rnd() * wallColors.length)])
    if (replacesRoof(foot)) continue // Replaced by the measured greenhouse.
    const roof = new T.Color(roofs[refl])
    const slope = peak - eave
    const ridge = ([x, z]) => x * Math.cos(angle) + z * Math.sin(angle) - offset
    const top = (p) => [p[0], eave + slope * Math.max(0, 1 - Math.abs(ridge(p)) / half), p[1]]
    const low = Math.min(...foot.map(([x, z]) => valley(x, z))) - 1.81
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
    // Clip triangles at the fitted ridge. Even concave outlines retain
    // their courtyards and setbacks when a sloped roof crosses them.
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
        for (let i = 2; i < polygon.length; i++)
          face(top(polygon[0]), top(polygon[i - 1]), top(polygon[i]), roof)
      }
    }
    for (let i = 0; i < foot.length; i++) {
      const p = foot[i],
        q = foot[(i + 1) % foot.length]
      const a = ridge(p),
        b = ridge(q)
      const part = slope && a * b < 0 ? [p, mix(p, q, a / (a - b)), q] : [p, q]
      const width = Math.hypot(q[0] - p[0], q[1] - p[1])
      const u = Math.round(width / (3.3 + rnd() * 0.8))
      for (let k = 1; k < part.length; k++) {
        const c = top(part[k - 1]),
          d = top(part[k])
        const A = [c[0], low, c[2]],
          B = [d[0], low, d[2]]
        const map = (t) => [(Math.hypot(t[0] - p[0], t[2] - p[1]) * u) / width, (eave - t[1]) / 3.71]
        face(A, c, d, wall, [map(A), map(c), map(d)])
        face(A, d, B, wall, [map(A), map(d), map(B)])
      }
    }
    ctx.beginPath()
    for (const [x, z] of foot) ctx.lineTo(x, z)
    ctx.closePath()
    ctx.fillStyle = '#1f1a2690'
    ctx.fill()
    ctx.lineJoin = 'round'
    ctx.lineWidth = 4
    ctx.strokeStyle = '#1518243c'
    ctx.stroke()
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.computeVertexNormals()
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  // A subtle facade texture gives distant silhouettes a sense of scale.
  // It is not a record of actual doors or windows.
  material.onBeforeCompile = (s) => {
    const vary = 'varying vec2 storey;\n'
    s.vertexShader =
      vary +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    storey=uv;`,
      )
    s.fragmentShader =
      vary +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    vec2 edge=abs(fract(storey)-.5);
    vec2 blur=min(fwidth(storey)*.6+.03,vec2(.4));
    vec2 trim=1.-smoothstep(vec2(.21,.28)-blur,vec2(.21,.28)+blur,edge);
    float pane=step(0.,storey.y)*trim.x*trim.y;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.072,.106,.134),pane*.93);`,
      )
  }
  const mesh = new T.Mesh(geo, material)
  mesh.castShadow = mesh.receiveShadow = true
  scene.add(mesh)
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
    if (inGrove(x, z) || (x < -210 && x > -281 && z < 0 && z > -108 && nearLine(driveExit, x, z, 3.21)))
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
    }
    g.beginPath()
    g.ellipse(x - v * 0.26, z - v * 0.16, r * 1.5, r * 0.94, 0.44, 0, Math.PI * 2)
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
  neighborhood(scene, ctx)
  woodedSlopes(scene, ctx, low)
  farSlopes(scene)
  ctx.restore()
}
