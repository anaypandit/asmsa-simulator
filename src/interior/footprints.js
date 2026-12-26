import * as T from 'three'

// The distant-room pass has no screen-space shadow filter. A single
// byte per texel records the soft shadow under each seat, foot and
// cabinet. The grid is shared by all windows looking into this floor.
export function footprints(model, compact) {
  const { floor } = model
  const meters = Math.max(floor.w, floor.d) + 1
  const scale = Math.min(compact ? 6 : 10, (compact ? 448 : 800) / meters)
  const w = Math.ceil((floor.w + 1) * scale),
    d = Math.ceil((floor.d + 1) * scale)
  const x0 = floor.x0 - 0.5,
    z0 = floor.z0 - 0.5
  const data = new Uint8Array(w * d).fill(255)
  function shade(o, strength, radius) {
    const c = Math.cos(o.a),
      s = Math.sin(o.a)
    const hw = o.w * 0.5,
      hd = o.d * 0.5
    const rw = Math.abs(c) * hw + Math.abs(s) * hd + radius
    const rd = Math.abs(s) * hw + Math.abs(c) * hd + radius
    const i0 = Math.max(0, Math.floor((o.x - rw - x0) * scale)),
      i1 = Math.min(w, Math.ceil((o.x + rw - x0) * scale))
    const j0 = Math.max(0, Math.floor((o.z - rd - z0) * scale)),
      j1 = Math.min(d, Math.ceil((o.z + rd - z0) * scale))
    const inv = 1 / (radius * radius)
    for (let j = j0; j < j1; j++) {
      const z = z0 + (j + 0.5) / scale - o.z
      for (let i = i0; i < i1; i++) {
        const x = x0 + (i + 0.5) / scale - o.x
        const du = Math.max(0, Math.abs(x * c - z * s) - hw)
        const dv = Math.max(0, Math.abs(z * c + x * s) - hd)
        const q = (du * du + dv * dv) * inv
        if (q >= 1) continue
        const k = i + j * w
        data[k] = Math.round(data[k] * (1 - strength * (1 - q) ** 2))
      }
    }
  }
  for (const item of model.obstacles) {
    if (item.kind === 'exit' || item.bottom > 0.24 || item.kind === 'void') continue
    if (item.kind === 'wall') shade(item, 0.63, 0.39)
    else shade(item, 0.34, 0.304)
  }
  for (const item of model.shadows) shade(item, item.opacity * 0.74, 0.246)
  for (const p of model.pieces) {
    if (p.shell || p.y > 0.356 || p.y - p.h / 2 > 0.074 || p.w * p.d > 0.32 || p.w + p.d > 1.19) continue
    shade(p, 0.472, 0.138)
  }
  const map = new T.DataTexture(data, w, d, T.RedFormat)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return { footTex: { value: map }, footFrame: { value: new T.Vector4(x0, z0, scale / w, scale / d) } }
}
