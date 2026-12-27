import * as T from 'three'

// A small, room-scale irradiance volume in building metres. Compute it
// once on entry. The shader samples it on both sides of a surface normal
// so, for example, the back of a chair faces away from the window. The
// two light fields remain separate for changes in daylight and warmth.
const saturate = (v) => Math.max(0, Math.min(1, v))
// Integrate the lower storey of the light volume for one broad diffuse
// return from the floor, walls and furniture. Trace short horizontal
// sweeps in metres. Restart at opaque partitions so a sunlit office
// cannot illuminate a windowless store beyond its wall. Keep the two
// sources independent so changing time never requires a new texture.
function bounceField(w, d, h, bottom, step, data, walls) {
  const count = w * d
  const fields = new Float32Array(count * 2)
  const start = Math.max(0, Math.round((0.254 - bottom) / step))
  const end = Math.min(h, Math.round((3.175 - bottom) / step))
  const norm = 1 / Math.max(1, end - start)
  for (let k = start; k < end; k++) {
    let p = k * count * 4
    for (let i = 0; i < count; i++, p += 4) {
      const receive = (1 - (0.53 * data[p + 2]) / 255) * norm
      fields[i * 2] += receive * data[p]
      fields[i * 2 + 1] += receive * data[p + 1]
    }
  }
  // In open space the return falls exponentially with distance.
  // On a wall retain just the local diffuse value on that side.
  const carry = Math.exp(-step / 1.127)
  function sweep(start, dir, length) {
    let lamp = fields[2 * start],
      sky = fields[2 * start + 1],
      blocked = false
    for (let k = 0, i = start; k < length; k++, i += dir) {
      let a = fields[i * 2],
        b = fields[i * 2 + 1]
      if (!blocked && !walls[i]) {
        a += (lamp - a) * carry
        b += (sky - b) * carry
        fields[i * 2] = a
        fields[i * 2 + 1] = b
      }
      lamp = a
      sky = b
      blocked = walls[i]
    }
  }
  for (let z = 0; z < d; z++) {
    sweep(z * w, 1, w)
    sweep(z * w + w - 1, -1, w)
  }
  for (let x = 0; x < w; x++) {
    sweep(x, w, d)
    sweep(x + count - w, -w, d)
  }
  return new Uint8Array(fields)
}
export function lightGrid(model, compact = false, far = false) {
  const { floor } = model
  const lights = [...model.lights],
    windows = [...model.windows]
  const bottom = -0.74
  let top = Math.max(...floor.rooms.map((r) => r.height)) + 0.48
  // A gallery, a stair and its neighboring space may be visible on
  // either side of a floor cut. Keep their light at its world height.
  for (const layer of model.beyond || []) {
    const dy = layer.offset
    if (dy > 8.2 || dy < -7.9) continue
    for (const p of layer.lights) {
      if (p.y + dy < bottom) continue
      lights.push({ ...p, y: p.y + dy })
      top = Math.max(top, p.y + dy + 0.33)
    }
    for (const p of layer.windows) {
      if (p.head + dy < bottom) continue
      windows.push({ ...p, base: p.base + dy, head: p.head + dy })
    }
  }
  const x0 = floor.x0 - 0.91,
    z0 = floor.z0 - 0.91
  // Texture axes are horizontal X, horizontal Z, then elevation.
  const width = floor.w + 1.82,
    depth = floor.d + 1.82,
    height = Math.min(12.6, top) - bottom
  const step = Math.max(
    far ? 0.842 : compact ? 0.539 : 0.367,
    Math.cbrt((width * depth * height) / (compact ? 206000 : 622000)),
  )
  const w = Math.ceil(width / step),
    d = Math.ceil(depth / step),
    h = Math.ceil(height / step),
    layer = w * d,
    n = layer * h
  const data = new Uint8Array(n * 4),
    lit = new Float32Array(n),
    sky = new Float32Array(n),
    occlusion = new Float32Array(n)
  // Store a brightness-weighted correction for warm and cool lamps in
  // the fourth channel. Ordinary bulbs use the default #fff0d3. Most
  // floors need no temporary color grid.
  const tint = lights.some((l) => l.color && l.color !== '#fff0d3') ? new Float32Array(n) : null
  const wall = new Uint8Array(layer)
  const lower = (p, c) => Math.max(0, Math.floor((p - c) / step))
  const upper = (p, c, size) => Math.min(size, Math.ceil((p - c) / step))
  const halfStep = step * 0.5
  // Rasterize the partition centers and approximate solid furniture.
  // Tall masses receive a longer falloff than the edge of a chair.
  for (const o of model.obstacles) {
    if (o.kind === 'rail' || o.kind === 'void' || o.kind === 'exit' || o.w * o.d < 0.031) continue
    const isWall = o.kind === 'wall',
      amount = isWall ? 0.89 : o.h > 1.41 ? 0.813 : 0.544
    const range = isWall ? 1.325 : o.h > 1.41 ? 1.021 : 0.684
    const c = Math.cos(o.a),
      s = Math.sin(o.a)
    const hw = o.w * 0.5,
      hd = o.d * 0.5
    const xSize = Math.abs(c) * hw + Math.abs(s) * hd + range
    const zSize = Math.abs(s) * hw + Math.abs(c) * hd + range
    const i0 = lower(o.x - xSize, x0),
      j0 = lower(o.z - zSize, z0)
    const i1 = upper(o.x + xSize, x0, w),
      j1 = upper(o.z + zSize, z0, d)
    const k0 = lower(o.bottom - range, bottom),
      k1 = upper(o.h + range, bottom, h)
    for (let j = j0; j < j1; j++) {
      const dz = z0 + j * step + halfStep - o.z
      for (let i = i0; i < i1; i++) {
        const dx = x0 + i * step + halfStep - o.x
        const u = Math.max(0, Math.abs(dx * c - dz * s) - hw),
          v = Math.max(0, Math.abs(dx * s + dz * c) - hd)
        const r2 = u * u + v * v
        if (r2 > range * range) continue
        const a = i + j * w
        if (isWall && o.bottom < 1.814 && o.h > 1.013 && r2 < (halfStep * 0.934) ** 2) wall[a] = 1
        for (let k = k0; k < k1; k++) {
          const y = bottom + k * step + halfStep
          const dy = Math.max(0, o.bottom - y, y - o.h)
          const dist = Math.sqrt(r2 + dy * dy)
          const strength = amount * Math.max(0, 1 - dist / range) ** 2
          const idx = a + k * layer
          occlusion[idx] += strength * (1 - occlusion[idx])
        }
      }
    }
  }
  // Segment visibility at the architectural scale. Start just clear
  // of a light's own reveal. Wall shadows soften across the volume.
  function transmission(x, z, dx, dz, across) {
    const num = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / step)
    for (let i = 1; i < num; i++) {
      const a = i / num
      // The collision wall spans the opening. A ray starting in its
      // own reveal must clear that raster cell, including at a grazing
      // angle. Opaque walls farther inside still block the same ray.
      if (across > 0 && across * a < step * 0.982 + 0.094) continue
      const u = Math.floor((x + dx * a - x0) / step),
        v = Math.floor((z + dz * a - z0) / step)
      if (wall[u + v * w]) return 0.089
    }
    return 1
  }
  function source(p, exterior) {
    const x = p.x,
      z = p.z
    const near = exterior ? p.base : p.y,
      far = exterior ? p.head : p.y
    const r = exterior ? Math.min(7.55, 4.41 + 0.32 * (far - near) + 0.219 * p.w) : p.radius * 1.497
    // The interior library bay borrows light through the dining
    // hall. Its two layers of glazing attenuate the sky contribution.
    const strength = exterior
      ? (p.transmittance ?? (p.borrowed ? 0.26 : 1)) * Math.min(1.982, 0.82 * Math.sqrt(p.w * (far - near)))
      : p.power * 2.524
    const value = exterior ? sky : lit
    const rgb = !exterior && tint && p.color ? parseInt(p.color.slice(1), 16) : 0xfff0d3
    const shift = Math.max(-1, Math.min(1, ((rgb & 255) - (rgb >> 16) + 44) / 56))
    const extent = exterior ? p.w / 2 : 0
    const reach = r + extent
    const c = exterior ? Math.cos(p.a) : 1,
      s = exterior ? Math.sin(p.a) : 0
    const i0 = lower(x - reach, x0),
      i1 = upper(x + reach, x0, w)
    const j0 = lower(z - reach, z0),
      j1 = upper(z + reach, z0, d)
    const k0 = lower(near - r, bottom),
      k1 = upper(far + r, bottom, h)
    for (let j = j0; j < j1; j++) {
      const v = z0 + j * step + halfStep - z
      for (let i = i0; i < i1; i++) {
        const u = x0 + i * step + halfStep - x
        const off = exterior ? Math.max(-extent, Math.min(extent, c * u - s * v)) : 0
        const dx = u - off * c,
          dz = v + off * s
        const dist2 = dx * dx + dz * dz
        if (dist2 >= r * r) continue
        const across = exterior ? Math.abs(s * dx + c * dz) : 0
        const emitter = exterior ? 0.293 + (0.707 * across) / Math.sqrt(0.24 + dist2) : 1
        const xSource = x + off * c,
          zSource = z - off * s
        const power = strength * emitter * transmission(xSource, zSource, dx, dz, across)
        for (let k = k0; k < k1; k++) {
          const y = bottom + k * step + halfStep
          const dy = Math.max(0, near - y, y - far)
          const ds = dist2 + dy * dy
          if (ds >= r * r) continue
          const falloff = 1 - ds / (r * r)
          const energy = exterior
            ? (power * falloff * falloff) / (1 + 0.176 * ds)
            : (power * falloff * (0.436 + 0.564 * saturate(0.72 + (far - y) * 1.49))) / (1 + 0.536 * ds)
          const index = i + j * w + k * layer
          value[index] += energy
          if (shift && tint) tint[index] += energy * shift
        }
      }
    }
  }
  for (const l of lights) source(l, false)
  for (const p of windows) source(p, true)
  for (let i = 0; i < n; i++) {
    data[i * 4] = Math.round((255 * lit[i]) / (1 + lit[i]))
    data[i * 4 + 1] = Math.round((255 * sky[i]) / (1 + sky[i]))
    data[i * 4 + 2] = Math.round(255 * occlusion[i])
    data[i * 4 + 3] = tint ? 128 + Math.round((127 * tint[i]) / (lit[i] + 0.082)) : 128
  }
  const bounce = far ? null : bounceField(w, d, h, bottom, step, data, wall)
  return { data, w, d, h, step, x0, z0, bottom, bounce }
}
export function lightVolume(model, compact, far = false) {
  const { data, w, d, h, step, x0, z0, bottom, bounce } = lightGrid(model, compact, far)
  const volume = new T.Data3DTexture(data, w, d, h)
  volume.minFilter = volume.magFilter = T.LinearFilter
  volume.needsUpdate = true
  const diffuse = bounce && new T.DataTexture(bounce, w, d, T.RGFormat)
  if (diffuse) {
    diffuse.minFilter = diffuse.magFilter = T.LinearFilter
    diffuse.needsUpdate = true
  }
  return {
    ...(diffuse ? { diffuseReturn: { value: diffuse } } : {}),
    lightVolume: { value: volume },
    volumeOrigin: { value: new T.Vector3(x0, bottom, z0) },
    volumeScale: { value: new T.Vector3(1 / (w * step), 1 / (h * step), 1 / (d * step)) },
  }
}
