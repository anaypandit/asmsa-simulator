import { writingLeaf, foldedBird } from './paper-shapes.js'
import { bentShell, sled } from './bent-shell.js'
import { cushionShape, paddedSurface } from './cushions.js'
import { chairSide, tubShell } from './armchair.js'
import { moveLab } from './cart-motion.js'
import { benchShape } from './bench-shapes.js'
import { chairShell, gearBlank, railWeb } from './kit-shapes.js'
import {
  basinGeometry,
  tapGeometry,
  lavatoryGeometry,
  trapGeometry,
  pedestalGeometry,
  lidGeometry,
  cutoutGeometry,
} from './basin.js'
import { instrumentShell } from './instrument-shell.js'
import { supportField } from './supports.js'
import { shadowBothSides } from '../shadow-offset.js'
import { textileGeometry } from './textiles.js'
import { mirrors } from './mirrors.js'
import { triangleIndices } from './triangulate.js'
import * as T from 'three'
import { previewImage } from '../media.js'
import { mountedLetters } from '../cic-lettering.js'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { paint } from '../paint.js'
import { finishes } from './finishes.js'
import { liveDoors } from './doors.js'
import { sightLines, viewCone } from './sight.js'
import { clamp } from './model.js'

// The two bouts of the acoustic guitar share a curved outline. Scale
// a beveled shell for the back, binding and spruce soundboard.
function soundBox() {
  const profile = new T.Shape()
  profile.moveTo(0, -0.48)
  for (const side of [1, -1]) {
    const path = [
      [0, -0.48, 0.431, -0.48, 0.481, -0.28],
      [0.481, -0.28, 0.531, -0.047, 0.289, -0.044],
      [0.289, -0.044, 0.211, 0.088, 0.418, 0.179],
      [0.418, 0.179, 0.432, 0.477, 0, 0.477],
    ]
    if (side === 1) {
      for (const k of path) profile.quadraticCurveTo(k[2], k[3], k[4], k[5])
    } else {
      for (const k of path.reverse()) profile.quadraticCurveTo(-k[2], k[3], -k[0], k[1])
    }
  }
  const body = new T.ExtrudeGeometry(profile, {
    depth: 0.918,
    curveSegments: 9,
    bevelSize: 0.009,
    bevelThickness: 0.041,
    bevelSegments: 2,
  })
  return body.translate(0, 0, -0.459)
}

// Side profile of a roll dispenser. The crown arcs toward the
// take-up roller and the lower cover retreats above the paper slot.
function coverGeometry() {
  const shape = new T.Shape()
  shape.moveTo(-0.473, -0.411)
  shape.lineTo(-0.473, 0.427)
  shape.quadraticCurveTo(-0.469, 0.481, -0.39, 0.481)
  shape.lineTo(-0.135, 0.481)
  shape.bezierCurveTo(0.383, 0.479, 0.482, 0.36, 0.482, 0.087)
  shape.bezierCurveTo(0.482, -0.145, 0.354, -0.359, 0.212, -0.441)
  shape.quadraticCurveTo(0.141, -0.48, 0.014, -0.48)
  shape.lineTo(-0.354, -0.48)
  shape.quadraticCurveTo(-0.473, -0.48, -0.473, -0.411)
  const body = new T.ExtrudeGeometry(shape, {
    depth: 0.936,
    curveSegments: 13,
    bevelSize: 0.018,
    bevelThickness: 0.032,
    bevelSegments: 3,
  })
  return toCreasedNormals(body.translate(0, 0, -0.468).rotateY(-Math.PI / 2), 0.72)
}

// The interior material set is tiny compared to the number of objects.
// Use a single instance buffer for all colors of one finish and shape.
function buildMeshes(scene, model, materials, compact) {
  const shapes = {
    box: new T.BoxGeometry(),
    soft: new RoundedBoxGeometry(1, 1, 1, 1, 0.086),
    cylinder: new T.CylinderGeometry(0.5, 0.5, 1, 16),
    ball: new T.SphereGeometry(0.5, 12, 8),
    panel: new T.PlaneGeometry(),
  }
  if (model.pieces.some((p) => p.kind === 'reflector')) {
    // The shades have rows of small curved, flared metal plates.
    // All of the plates share this folded surface and thin rim.
    const shade = new T.BoxGeometry(1, 1, 1, 5, 2, 1)
    const v = shade.attributes.position
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i),
        y = v.getY(i),
        z = v.getZ(i)
      const r = 1 - 4 * x * x
      v.setXYZ(i, x * (0.957 - 0.136 * y), y - 0.019 * r, 0.07 * z + r * 0.486 + 0.13 * y * y - 0.247)
    }
    shade.computeVertexNormals()
    shapes.reflector = shade
  }
  if (model.pieces.some((p) => p.kind === 'pebble')) {
    // A light, asymmetric stone takes 32 triangles, keeping the entire
    // pebble bed cheaper to draw than the original large spheres.
    const pebble = new T.OctahedronGeometry(0.5, 1)
    const v = pebble.attributes.position
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i),
        y = v.getY(i),
        z = v.getZ(i)
      const scale = 0.978 + 0.102 * Math.sin(8 * x + 5 * y + 6 * z)
      v.setXYZ(i, x * scale + 0.081 * y, (y - 0.232 * x * z) * scale, z * scale + 0.147 * x * y)
    }
    shapes.pebble = pebble
  }
  if (model.pieces.some((p) => p.kind === 'bowl')) {
    // Closed section through a foot, a round lip and a concave well.
    const profile = [
      [0, -0.5],
      [0.213, -0.5],
      [0.221, -0.481],
      [0.227, -0.406],
      [0.302, -0.341],
      [0.372, -0.197],
      [0.425, 0.026],
      [0.452, 0.264],
      [0.469, 0.408],
      [0.482, 0.421],
      [0.496, 0.418],
      [0.5, 0.452],
      [0.495, 0.486],
      [0.484, 0.5],
      [0.467, 0.493],
      [0.459, 0.467],
      [0.453, 0.405],
      [0.436, 0.265],
      [0.409, 0.031],
      [0.353, -0.182],
      [0.287, -0.32],
      [0.213, -0.387],
      [0.165, -0.394],
      [0, -0.394],
    ]
    shapes.bowl = new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      24,
    )
  }
  const grouped = new Map(),
    meshes = [],
    extra = new Set(),
    bitmaps = new Map(),
    loose = []
  const place = new T.Object3D(),
    white = new T.Color()
  const dynamic = [],
    experiment = []
  const inspect = sightLines(model)
  const stackOwners = new Map(model.floor.rooms.filter((r) => r.stair).map((r) => [r.stack, r.id]))
  const owner = (item) => (item.layer ? stackOwners.get(item.owner) : item.shell ? null : item.room)
  function add(key, geo, mat, p, color) {
    if (!grouped.has(key)) grouped.set(key, { geo, mat, items: [] })
    grouped.get(key).items.push([p, color])
  }
  const supports = supportField()
  for (const p of model.pieces) {
    supports.insert(p, owner(p))
    const { mat, color } = materials.find(p.mat)
    // Large tables and ceiling disks need a round silhouette up close.
    // Keep the much more numerous rails, legs and fittings inexpensive.
    const large = Math.max(p.w, p.d) > 0.69
    const wallDial = Math.abs(p.pitch) === Math.PI / 2 && p.w > 0.322 && p.h < 0.082
    const form = p.kind === 'soft' && cushionShape(p)
    const kind = form || (p.kind === 'cylinder' && (large || wallDial) ? 'disk' : p.kind)
    if (form && !shapes[form]) shapes[form] = paddedSurface(form, compact)
    if (kind === 'disk' && !shapes.disk) shapes.disk = new T.CylinderGeometry(0.5, 0.5, 1, 64)
    if (kind === 'dispenser' && !shapes.dispenser) shapes.dispenser = coverGeometry()
    if (kind === 'cutout' && !shapes.cutout) shapes.cutout = cutoutGeometry()
    if (kind === 'pedestal' && !shapes.pedestal) shapes.pedestal = pedestalGeometry()
    if (kind === 'lid' && !shapes.lid) shapes.lid = lidGeometry()
    if (kind === 'rounded' && !shapes.rounded) shapes.rounded = new RoundedBoxGeometry(1, 1, 1, 3, 0.229)
    if (kind === 'shadeCone' && !shapes.shadeCone)
      shapes.shadeCone = new T.CylinderGeometry(0.169, 0.5, 1, 28)
    if (kind === 'spout' && !shapes.spout) shapes.spout = tapGeometry()
    if (kind === 'trap' && !shapes.trap) shapes.trap = trapGeometry()
    if (kind === 'basin' && !shapes.basin) shapes.basin = basinGeometry()
    if ((kind === 'vanity' || kind === 'oval') && !shapes[kind])
      shapes[kind] = lavatoryGeometry(kind === 'oval')
    if (kind === 'scopeFrame' && !shapes.scopeFrame) shapes.scopeFrame = instrumentShell(false)
    if (kind === 'scopeHead' && !shapes.scopeHead) shapes.scopeHead = instrumentShell(true)
    if (kind === 'soundBox' && !shapes.soundBox) shapes.soundBox = soundBox()
    if ((kind === 'labBack' || kind === 'schoolBack') && !shapes[kind])
      shapes[kind] = chairShell(compact, kind === 'schoolBack')
    if (kind === 'fieldDesk' && !shapes.fieldDesk) shapes.fieldDesk = writingLeaf(compact)
    if (kind === 'foldedBird' && !shapes.foldedBird) shapes.foldedBird = foldedBird()
    if ((kind === 'deskTop' || kind === 'deskChair') && !shapes[kind])
      shapes[kind] = bentShell(kind, compact)
    if ((kind === 'deskRail' || kind === 'chairRail') && !shapes[kind]) shapes[kind] = sled(kind, compact)
    if (kind === 'gear' && !shapes.gear) shapes.gear = gearBlank(compact)
    if (kind === 'channel' && !shapes.channel) shapes.channel = railWeb(compact)
    if (kind === 'tubShell' && !shapes.tubShell) shapes.tubShell = tubShell(compact)
    if ((kind === 'armrest' || kind === 'welt') && !shapes[kind])
      shapes[kind] = chairSide(kind === 'welt', compact)
    if (kind === 'pillow' && !shapes.pillow) shapes.pillow = textileGeometry(kind)
    if (!shapes[kind]) shapes[kind] = benchShape(kind, compact)
    const e = p.experiment
    const suffix = e ? ':' + e.kind + (e.side || '') : ''
    add(kind + mat.id + suffix, shapes[kind], mat, p, color)
  }
  const clocks = []
  let paintedMinute
  for (const p of model.panels) {
    if (p.surface === 'letters') {
      const key = 'letters:' + p.key
      const { mat, color } = materials.find(p.finish)
      shapes[key] ??= mountedLetters(p.key)
      add(key + mat.id, shapes[key], mat, p, color)
      continue
    }
    if (!bitmaps.has(p.key)) {
      // Match the aspect ratio of the actual placard. Portrait artwork,
      // book spines and narrow direction signs all share this path.
      const ratio = p.w / p.h
      // A few drawings have fine print, even at arm’s length.
      const px = p.paint.pixels
        ? clamp(p.paint.pixels, 256, compact ? 1024 : 2048)
        : clamp(Math.round((p.surface ? 370 : 215) * Math.max(p.w, p.h)), 256, 896)
      const w = Math.max(24, Math.round(px * Math.min(1, ratio)))
      const h = Math.max(24, Math.round(px * Math.min(1, 1 / ratio)))
      // The project studio mounts prints of views generated by this
      // simulator. Keep the same offline texture cache as the drawings.
      const tex = typeof p.paint === 'string' ? new T.Texture() : paint(w, h, p.paint)
      if (typeof p.paint === 'string') {
        const image = new Image()
        image.onload = () => {
          tex.image = image
          tex.needsUpdate = true
        }
        previewImage(image, p.paint)
      }
      // At the corner of the chemistry room the chart appears in the
      // cabinet glass. Use the very same print, including zoomed views.
      if (p.key === 'chem-elements' && materials.uniforms.labMap) {
        const { uniforms } = materials
        uniforms.chartMap = { value: tex }
        uniforms.chartPlane = { value: new T.Vector3(p.x, p.y, p.z) }
        uniforms.chartSize = { value: new T.Vector2(p.w, p.h) }
      }
      if (p.key === 'cafe-clock' || p.key === 'math-clock') {
        const g = tex.image.getContext('2d')
        clocks.push((minute) => {
          p.paint(g, w, h, minute * 60000)
          tex.needsUpdate = true
        })
      }
      tex.colorSpace = T.SRGBColorSpace
      tex.anisotropy = 8
      const opts = {
        map: tex,
        side: p.surface ? T.DoubleSide : T.FrontSide,
        alphaTest: 0.3,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }
      const mat = p.lit ? new T.MeshBasicMaterial(opts) : new T.MeshLambertMaterial(opts)
      if (!p.lit) materials.surface(mat)
      bitmaps.set(p.key, mat)
    }
    const mat = bitmaps.get(p.key)
    const surface = p.surface || 'panel'
    if (!shapes[surface]) shapes[surface] = textileGeometry(surface)
    add(surface + mat.id, shapes[surface], mat, p, white)
  }
  for (const { geo, mat, items } of grouped.values()) {
    const mesh = new T.InstancedMesh(geo, mat, items.length)
    const ranges = []
    if (items[0][0].experiment) experiment.push([mesh, items[0][0].experiment])
    items.forEach(([p, tint], i) => {
      const key = owner(p)
      if (!ranges.length || ranges.at(-1).id !== key) ranges.push({ id: key, first: i, last: i + 1 })
      else ranges.at(-1).last++
      place.position.set(p.x, p.y, p.z)
      place.rotation.set(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ')
      place.scale.set(p.w, p.h, p.d || 1)
      place.updateMatrix()
      mesh.setMatrixAt(i, place.matrix)
      mesh.setColorAt(i, tint)
    })
    if (ranges.some((r) => r.id)) {
      const matrix = mesh.instanceMatrix,
        color = mesh.instanceColor
      const positions = matrix.array.slice(),
        tints = color.array.slice()
      matrix.setUsage(T.DynamicDrawUsage)
      color.setUsage(T.DynamicDrawUsage)
      dynamic.push((visible) => {
        let n = 0,
          changed = false
        for (const r of ranges) {
          const show = !r.id || visible.has(r.id)
          if (!show) continue
          if (r.current !== n || changed) {
            r.current = n
            matrix.array.set(positions.subarray(16 * r.first, 16 * r.last), 16 * n)
            color.array.set(tints.subarray(3 * r.first, 3 * r.last), 3 * n)
            changed = true
          }
          n += r.last - r.first
        }
        // A range omitted from the packed buffer must be recopied if
        // it becomes visible again at its original offset.
        for (const r of ranges) if (r.id && !visible.has(r.id)) r.current = -1
        mesh.count = n
        mesh.visible = n > 0
        if (changed) {
          matrix.needsUpdate = true
          color.needsUpdate = true
        }
      })
    }
    mesh.castShadow =
      !mat.isShaderMaterial && !mat.transparent && !mat.isMeshBasicMaterial && geo !== shapes.panel
    mesh.receiveShadow = !mat.isMeshBasicMaterial
    mesh.computeBoundingSphere()
    scene.add(mesh)
    meshes.push(mesh)
  }
  const batches = new Map()
  for (const p of model.polygons) {
    const { mat, color } = materials.find(p.mat)
    if (!batches.has(mat.id)) batches.set(mat.id, { mat, vertices: [], colors: [], origins: [] })
    const b = batches.get(mat.id)
    const triangles = triangleIndices(p.vertices)
    for (const [a, j, k] of triangles) {
      for (const i of [a, j, k]) {
        b.vertices.push(...p.vertices[i])
        b.origins.push(p.origin?.[0] || 0, p.origin?.[1] || 0)
        b.colors.push(color.r, color.g, color.b)
      }
    }
  }
  for (const { mat, vertices, colors, origins } of batches.values()) {
    const geo = new T.BufferGeometry()
    loose.push(geo)
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(origins, 2))
    geo.computeVertexNormals()
    // The live exterior sampler must retain its render-target texture.
    const material = mat.isShaderMaterial ? mat : mat.clone()
    if (material !== mat) {
      material.vertexColors = true
      material.side = T.DoubleSide
      material.onBeforeCompile = mat.onBeforeCompile
      material.customProgramCacheKey = mat.customProgramCacheKey
      shadowBothSides(material)
      extra.add(material)
    }
    const mesh = new T.Mesh(geo, material)
    mesh.castShadow = !mat.isShaderMaterial && !mat.transparent && !mat.isMeshBasicMaterial
    mesh.receiveShadow = !mat.isMeshBasicMaterial
    scene.add(mesh)
  }
  let previous
  function update(eye, reflectors, minute, time = 4) {
    if (clocks.length && paintedMinute !== minute) {
      for (const paintClock of clocks) paintClock(minute)
      paintedMinute = minute
    }
    const { rooms, exterior } = inspect(...viewCone(eye))
    reflectors?.collect(eye, rooms, inspect)
    let same = previous && rooms.size === previous.size
    if (same)
      for (const id of rooms)
        if (!previous.has(id)) {
          same = false
          break
        }
    if (!same) {
      previous = rooms
      supports.select(rooms)
      for (const pack of dynamic) pack(rooms)
    }
    if (experiment.length && rooms.has(model.instrument.room)) moveLab(experiment, time)
    return exterior
  }
  function drop() {
    for (const mesh of meshes) mesh.dispose()
    for (const g of [...loose, ...Object.values(shapes)]) g.dispose()
    for (const mat of bitmaps.values()) {
      mat.map.dispose()
      mat.dispose()
    }
    for (const m of extra) m.dispose()
  }
  return { update, drop, supports, stainedGlass: bitmaps.get('selig-rosette') }
}

export function roomEnvironment(renderer) {
  const studio = new RoomEnvironment()
  const gen = new T.PMREMGenerator(renderer)
  const target = gen.fromScene(studio, 0.023)
  gen.dispose()
  studio.dispose()
  return target
}
export function assembly(model, compact, environment, outdoor, nav) {
  const scene = new T.Scene(),
    materials = finishes(model, compact, environment, outdoor)
  const { update, drop, supports, stainedGlass } = buildMeshes(scene, model, materials, compact)
  const reflectors = mirrors(scene, model, compact, outdoor)
  const doors = liveDoors(scene, materials, model, nav)
  if (environment) scene.environment = environment.texture
  const ambient = new T.HemisphereLight('#fffcf6', '#e6ded4', 2.11)
  const sun = new T.DirectionalLight('#fff2db', 2.43)
  sun.castShadow = true
  const radius = compact ? 16 : 23
  Object.assign(sun.shadow.camera, {
    left: -radius,
    right: radius,
    top: radius,
    bottom: -radius,
    near: 0.05,
    far: 106,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.setScalar(compact ? 1024 : 2048)
  sun.shadow.bias = -0.000078
  sun.shadow.normalBias = 0.011
  // The main campus and this level have independent shadow maps.
  sun.shadow.autoUpdate = false
  scene.add(sun, sun.target, ambient)
  let lastX = Infinity,
    lastZ = Infinity,
    prev
  function relight(renderer, axis, env, p, shot) {
    const exposure = 2 ** (shot?.roomStops ?? 0)
    sun.intensity = env.power * 1.19 * (env.roomSun ?? shot?.sunlight ?? 1) * exposure
    ambient.intensity = (1.62 + 0.26 * env.sun) * exposure
    // Daylight passes through the coloured window. After sunset the
    // chandeliers leave a little reflected light on the face of the glass.
    if (stainedGlass) {
      const daylight = 1 - env.glow
      stainedGlass.color
        .setRGB(1, 1, 1)
        .lerp(env.colors[2], 0.27 + 0.22 * env.glow)
        .multiplyScalar((0.088 + daylight * (0.984 + env.sun * 0.271)) * exposure)
    }
    if (prev === env && Math.hypot(p.x - lastX, p.z - lastZ) < radius * 0.42) return
    prev = env
    lastX = p.x
    lastZ = p.z
    const dir = env.direction.clone().applyAxisAngle(new T.Vector3(0, 1, 0), -axis.a)
    sun.target.position.set(lastX, 1.3, lastZ)
    sun.position.copy(sun.target.position).add(dir.setLength(51))
    sun.color.copy(env.colors[2])
    materials.uniforms.interiorDay.value = 1 - env.glow
    materials.uniforms.windowTint.value.copy(env.colors[2])
    sun.shadow.needsUpdate = true
    renderer.shadowMap.needsUpdate = true
  }
  function dispose() {
    drop()
    reflectors?.dispose()
    doors.dispose()
    materials.dispose()
    sun.shadow.dispose()
    scene.clear()
  }
  return { scene, relight, dispose, sun, update, doors, reflectors, supports, uniforms: materials.uniforms }
}
