import * as T from 'three'

// One coplanar group per room. The nine separate panels and door
// leaves of the café gable, for example, share one continuous image.
export function groupedPanes(model) {
  const groups = new Map()
  for (const p of model.pieces) {
    if (p.kind !== 'box' || p.pitch || p.roll || p.d > 0.12 || !p.room) continue
    const bay = p.mat?.endsWith(' bay')
    if (!bay && !p.mat?.startsWith('view ')) continue
    // The projecting library window is seen from opposite faces on
    // the two levels. Keep its plane in the current floor's frame.
    const room = bay && p.layer ? model.floor.rooms.find((r) => r.stair && r.stack === p.owner)?.id : p.room
    if (!room) continue
    const a = (p.a || 0) + (bay && !p.layer ? Math.PI : 0),
      c = Math.cos(a),
      s = Math.sin(a)
    const u = c * p.x - s * p.z,
      v = s * p.x + c * p.z
    const key = [room, Math.round(1000 * c), Math.round(1000 * s), Math.round(100 * v)].join(':')
    if (!groups.has(key))
      groups.set(key, {
        room,
        bay,
        a,
        c,
        s,
        v,
        min: Infinity,
        max: -Infinity,
        base: Infinity,
        head: -Infinity,
        area: 0,
        count: 0,
      })
    const g = groups.get(key)
    g.min = Math.min(g.min, u - p.w / 2)
    g.max = Math.max(g.max, u + p.w / 2)
    g.base = Math.min(g.base, p.y - p.h / 2)
    g.head = Math.max(g.head, p.y + p.h / 2)
    g.area += p.w * p.h
    g.count++
  }
  const planes = []
  for (const p of groups.values()) {
    if (p.area < 0.36) continue
    const { min, max, base, head, c, s, v } = p
    p.u = (min + max) * 0.5
    p.x = p.u * c + v * s
    p.z = v * c - p.u * s
    p.y = (base + head) * 0.5
    p.w = max - min + 0.036
    p.h = head - base + 0.036
    const extent = new T.Vector3(Math.abs(c) * p.w + 0.032, p.h, Math.abs(s) * p.w + 0.032)
    p.bounds = new T.Box3().setFromCenterAndSize(new T.Vector3(p.x, p.y, p.z), extent)
    planes.push(p)
  }
  return planes
}

// Select at most one window wall. Reflections grow fainter when two
// walls occupy similar areas of the field of view. True mirrors take
// priority. There is no nested reflection of the campus or another pane.
export function reflectedRoom(scene, model, outdoor, reflectCamera) {
  if (!outdoor?.glazing) return
  const planes = groupedPanes(model)
  if (!planes.length) return
  const { wall, frame, pane } = outdoor.glazing
  const eye = new T.PerspectiveCamera(),
    direction = new T.Vector3()
  const previousEye = new T.Vector3()
  let chosen,
    buffer,
    weight = 0,
    previous,
    lastTime = -Infinity,
    facingPhoto,
    brightness,
    sun
  function collect(camera, rooms, frustum, blocked) {
    chosen = null
    pane.value = null
    wall.value.w = 0
    if (blocked) return
    const e = camera.position
    camera.getWorldDirection(direction)
    let best = 0,
      second = 0
    for (const p of planes) {
      if (!rooms.has(p.room) || !frustum.intersectsBox(p.bounds)) continue
      const d = e.x * p.s + e.z * p.c - p.v
      if (d < 0.089 || d > 17.2) continue
      const range = p.bounds.distanceToPoint(e)
      if (range > 18) continue
      const facing = -(direction.x * p.s + direction.z * p.c)
      if (facing < -0.05) continue
      const score =
        ((p.area * (0.18 + 0.82 * Math.max(0, facing)) * d) / Math.pow(0.88 + range, 3)) *
        (1 - T.MathUtils.smoothstep(range, 12, 17)) *
        // The bay has rooms on both sides. It reflects more of the room
        // into the lens than a pane backed by full outdoor daylight.
        (p.bay ? 4.7 : 1)
      if (score > best) {
        second = best
        best = score
        chosen = p
      } else if (score > second) second = score
    }
    if (!chosen) return
    weight =
      T.MathUtils.smoothstep(best, 0.038, 0.146) * (1 - T.MathUtils.smoothstep(second / best, 0.573, 1))
    if (weight < 0.012) chosen = null
  }
  function draw(renderer, camera) {
    const p = chosen
    if (!p) return
    // A reflection mapped in wall space is independent of the angle
    // of the lens. Reuse near-identical projections for short turns
    // without re-rendering the room and its occupants on every frame.
    const { time, photograph } = outdoor.glazing
    const day = outdoor.day
    const elapsed = time - lastTime
    const drift = previousEye.distanceToSquared(camera.position)
    const allowance = Math.min(0.083, 0.028 * p.bounds.distanceToPoint(camera.position))
    if (
      p === previous &&
      photograph === facingPhoto &&
      elapsed >= 0 &&
      elapsed < (drift < 0.00001 ? 0.078 : 0.038) &&
      drift < allowance * allowance &&
      Math.abs(brightness - day.x) + Math.abs(sun - day.y) < 0.004
    ) {
      pane.value = buffer.texture
      wall.value.w = weight
      return
    }
    if (!reflectCamera(eye, camera.position, p)) return
    // Move the clip plane just inside the glass, leaving its UV frame
    // and apparent eye point fixed. This also clips its back face.
    const near = eye.near + 0.021
    const m = eye.projectionMatrix.elements
    m[10] = -(eye.far + near) / (eye.far - near)
    m[14] = (-2 * eye.far * near) / (eye.far - near)
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
    buffer ??= new T.WebGLRenderTarget(432, 288, { colorSpace: T.SRGBColorSpace })
    const old = renderer.getRenderTarget()
    wall.value.w = -1
    try {
      renderer.setRenderTarget(buffer)
      renderer.render(scene, eye)
    } finally {
      renderer.setRenderTarget(old)
      wall.value.w = 0
    }
    previousEye.copy(camera.position)
    previous = p
    lastTime = time
    facingPhoto = photograph
    brightness = day.x
    sun = day.y
    pane.value = buffer.texture
    wall.value.set(p.s, p.c, p.v, weight)
    frame.value.set(p.u, p.y, 1 / p.w, 1 / p.h)
  }
  function dispose() {
    pane.value = null
    wall.value.w = 0
    buffer?.dispose()
  }
  return { collect, draw, dispose, visible: () => !!chosen }
}
