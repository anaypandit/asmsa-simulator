import * as T from 'three'
import { reflectedRoom } from './pane.js'
import { screened } from './sight.js'

// Reflect the eye across a vertical plane. An asymmetric frustum whose
// near plane is the actual glass clips away everything behind the mirror.
// Its four edges project exactly to the edges of a flat reflection.
// The convex glass in the academic lobby has its own wider projection.
export function reflectedCamera(camera, e, plane, far = 184) {
  const { x, y, z, a, w, h } = plane
  const c = Math.cos(a),
    s = Math.sin(a)
  const along = (e.x - x) * c - (e.z - z) * s
  const dist = (e.x - x) * s + (e.z - z) * c
  if (dist < 0.021) return false
  // For a small convex mirror, match the reflected ray at the rim.
  // A virtual eye just behind the glass gives the wider field without
  // adding a second render pass. This approximates off-axis aberration.
  const scale = plane.curvature
    ? 1 / (1 + (2 * dist * Math.tan(2 * Math.asin((0.5 * w) / plane.curvature))) / w)
    : 1
  camera.position.set(
    x + (e.x - x - 2 * s * dist) * scale,
    y + (e.y - y) * scale,
    z + (e.z - z - 2 * c * dist) * scale,
  )
  camera.rotation.set(0, a + Math.PI, 0, 'YXZ')
  camera.near = dist * scale
  camera.far = far
  camera.projectionMatrix.makePerspective(
    along * scale - w * 0.5,
    along * scale + w * 0.5,
    (y - e.y) * scale + h * 0.5,
    (y - e.y) * scale - h * 0.5,
    camera.near,
    far,
  )
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  camera.updateMatrixWorld()
  return true
}

function convexGlass(radius, R) {
  const geo = new T.RingGeometry(0, radius, 48, 12)
  const pos = geo.attributes.position,
    uv = geo.attributes.uv
  const base = Math.sqrt(R * R - radius * radius)
  const extent = Math.tan(2 * Math.asin(radius / R))
  for (let k = 0; k < pos.count; k++) {
    const x = pos.getX(k),
      y = pos.getY(k),
      r = Math.hypot(x, y)
    pos.setZ(k, Math.sqrt(R * R - r * r) - base)
    // A reflected ray turns through twice the local surface angle.
    const scale = r ? (0.5 * Math.tan(2 * Math.asin(r / R))) / (extent * r) : 0
    uv.setXY(k, 0.5 + scale * x, 0.5 + scale * y)
  }
  geo.computeVertexNormals()
  return geo
}

function panels(scene, plane, fallback) {
  const { w, h, x, y, z, a, count, gap } = plane
  const width = (w - gap * (count - 1)) / count
  const group = new T.Group()
  group.position.set(x, y, z)
  group.rotation.y = a
  const material = new T.MeshBasicMaterial({ color: '#ecf3f1' })
  for (let i = 0; i < count; i++) {
    // The small dresser mirror keeps the same bounding rectangle for
    // the camera. Only the visible glass is circular.
    const geo = plane.curvature
      ? convexGlass(width / 2, plane.curvature)
      : plane.round
        ? new T.CircleGeometry(width / 2, 40)
        : new T.PlaneGeometry(width, h)
    const uv = geo.getAttribute('uv')
    for (let k = 0; k < uv.count; k++) uv.setX(k, 1 - (i * (width + gap) + uv.getX(k) * width) / w)
    const panel = new T.Mesh(geo, fallback)
    panel.position.x = (i - (count - 1) / 2) * (width + gap)
    group.add(panel)
  }
  scene.add(group)
  const bounds = new T.Box3().setFromObject(group)
  function use(texture) {
    if (texture) material.map = texture
    for (const mesh of group.children) mesh.material = texture ? material : fallback
  }
  function dispose() {
    for (const mesh of group.children) mesh.geometry.dispose()
    material.dispose()
  }
  return { plane, group, bounds, use, dispose }
}

export function mirrors(scene, model, compact, outdoor) {
  const glazing = reflectedRoom(scene, model, outdoor, reflectedCamera)
  if (!model.mirrors.length && !glazing) return
  const fallback = new T.MeshStandardMaterial({ color: '#c8d5cf', roughness: 0.246, metalness: 0.861 })
  const walls = model.mirrors.map((m) => panels(scene, m, fallback))
  const clip = new T.Frustum(),
    view = new T.Matrix4(),
    eye = new T.PerspectiveCamera()
  const slots = []
  let selected = []
  // A single texture serves all contiguous panes in a wall. Limit the
  // pass count in long sight lines, and allocate buffers only on demand.
  function collect(camera, rooms, inspect) {
    camera.updateMatrixWorld()
    clip.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const e = camera.position
    selected = []
    for (const wall of walls) {
      wall.use(null)
      const p = wall.plane
      wall.visible = wall.group.visible = rooms.has(p.room) && clip.intersectsBox(wall.bounds)
      if (!wall.visible) continue
      const distance = (e.x - p.x) * Math.sin(p.a) + (e.z - p.z) * Math.cos(p.a)
      const length = wall.bounds.distanceToPoint(e) + 0.183
      if (distance <= 0.023 || length > Math.min(29, p.w * (p.curvature ? 19 : 11))) continue
      if (screened(model.partitions, e, p)) continue
      wall.score = (p.w * p.h * distance) / length ** 3
      selected.push(wall)
    }
    selected.sort((a, b) => b.score - a.score)
    selected.length = Math.min(selected.length, compact ? 1 : 2)
    glazing?.collect(camera, rooms, clip, selected.length > 0)
    for (const wall of selected) {
      const p = wall.plane
      const seen = inspect(
        p.x + 0.166 * Math.sin(p.a),
        p.z + 0.166 * Math.cos(p.a),
        p.a,
        Math.PI / 2 + 0.06,
      )
      for (const id of seen.rooms) rooms.add(id)
      wall.sky = seen.exterior
    }
  }
  const savedSize = new T.Vector2()
  const target = (w, h) => new T.WebGLRenderTarget(w, h, { colorSpace: T.SRGBColorSpace })
  function draw(renderer, camera, backdrop) {
    if (!selected.length) return glazing?.draw(renderer, camera)
    const old = renderer.getRenderTarget(),
      texture = outdoor.sample.value
    savedSize.copy(outdoor.size)
    for (const wall of walls) wall.group.visible = false
    try {
      for (let i = 0; i < selected.length; i++) {
        const wall = selected[i],
          p = wall.plane
        if (!reflectedCamera(eye, camera.position, p)) continue
        const w = Math.min(
          compact ? 512 : 1024,
          Math.max(256, Math.round((p.w * (compact ? 123 : 222)) / 32) * 32),
        )
        const h = Math.max(128, Math.round((w * p.h) / p.w))
        const slot = (slots[i] ??= { reflection: target(w, h) })
        slot.reflection.setSize(w, h)
        if (wall.sky) {
          slot.campus ??= target(w, h)
          slot.campus.setSize(w, h)
          renderer.setRenderTarget(slot.campus)
          backdrop(eye)
          outdoor.size.set(w, h)
          outdoor.sample.value = slot.campus.texture
        }
        renderer.setRenderTarget(slot.reflection)
        renderer.render(scene, eye)
        wall.use(slot.reflection.texture)
      }
    } finally {
      for (const wall of walls) wall.group.visible = wall.visible
      outdoor.sample.value = texture
      outdoor.size.copy(savedSize)
      renderer.setRenderTarget(old)
    }
  }
  function dispose() {
    for (const wall of walls) wall.dispose()
    glazing?.dispose()
    fallback.dispose()
    for (const slot of slots) {
      slot.campus?.dispose()
      slot.reflection.dispose()
    }
  }
  return { collect, draw, dispose, visible: () => selected.length > 0 || glazing?.visible() }
}
