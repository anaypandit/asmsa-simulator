import { Box3, Euler, Matrix4, Ray, Vector3 } from 'three'

// Walkable areas use simple floor footprints. The camera can be metres
// above the walker, where it can cross a lintel, a duct or another
// flight of stairs. Index the larger pieces in their rendered orientation,
// including the adjoining levels visible through the stair openings.
export function cameraSolids(pieces) {
  const cells = new Map()
  const cell = (x) => Math.floor(x / 3)
  const key = (i, j) => i + j * 512
  const pad = 0.089
  const e = new Euler(),
    pose = new Matrix4(),
    outer = new Box3()
  for (const p of pieces) {
    const { x, y, z, w, h, d } = p
    if (Math.max(w * h, h * d, w * d) < 0.075 || Math.max(w, h, d) < 0.32) continue
    if (p.kind !== 'box' && p.kind !== 'cylinder' && p.kind !== 'soft') continue
    const size = new Vector3(w / 2 + pad, h / 2 + pad, d / 2 + pad)
    const box = new Box3(size.clone().negate(), size)
    pose.makeRotationFromEuler(e.set(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ')).setPosition(x, y, z)
    outer.copy(box).applyMatrix4(pose)
    const shape = { box, inverse: pose.clone().invert(), bottom: outer.min.y, top: outer.max.y, visited: 0 }
    for (let i = cell(outer.min.x); i <= cell(outer.max.x); i++) {
      for (let j = cell(outer.min.z); j <= cell(outer.max.z); j++) {
        const k = key(i, j)
        if (!cells.has(k)) cells.set(k, [])
        cells.get(k).push(shape)
      }
    }
  }
  let serial = 0
  const ray = new Ray(),
    point = new Vector3()
  return (start, dir, length) => {
    serial++
    const x = start.x + dir.x * length,
      z = start.z + dir.z * length,
      y = start.y + dir.y * length
    const x0 = cell(Math.min(x, start.x)),
      x1 = cell(Math.max(x, start.x))
    const z0 = cell(Math.min(z, start.z)),
      z1 = cell(Math.max(z, start.z))
    const low = Math.min(start.y, y),
      high = Math.max(start.y, y)
    for (let i = x0; i <= x1; i++) {
      for (let j = z0; j <= z1; j++) {
        const list = cells.get(key(i, j))
        if (!list) continue
        for (const shape of list) {
          if (shape.visited === serial || shape.top < low || shape.bottom > high) continue
          shape.visited = serial
          const { box, inverse } = shape
          ray.origin.copy(start).applyMatrix4(inverse)
          ray.direction.copy(dir).transformDirection(inverse)
          if (box.containsPoint(ray.origin)) return 0.025
          if (ray.intersectBox(box, point)) length = Math.min(length, ray.origin.distanceTo(point))
        }
      }
    }
    return Math.max(0.025, length)
  }
}
