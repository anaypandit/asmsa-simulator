import { automaticLeaf, automaticOpening } from '../automatic-door.js'
import { clamp } from './model.js'

// The Academic lifts have both leaves sliding to the side with the
// wider return. The other fronts open at the centre. Pack their parts
// into the same instance buffers as the swinging doors.
export function sliders(model) {
  const result = model.floor.rooms
    .filter((r) => r.elevator)
    .map((r) => {
      const e = r.elevator
      return {
        d: { ...e, w: e.width, id: r.id },
        c: Math.cos(e.yaw),
        s: Math.sin(e.yaw),
        leaves: [-1, 1],
        sliding: true,
      }
    })
  for (const d of model.openings) {
    if (!d.automatic) continue
    result.push({ d, c: Math.cos(d.a), s: Math.sin(d.a), leaves: [-1, 1], sliding: true })
  }
  return result
}
export function sliderLeaf({ d }, side, box) {
  if (d.automatic) return automaticLeaf(d.automatic, side, box)
  const width = d.w / 2
  const center = side * width * 0.5
  const plane = d.line ? side * 0.037 : 0
  box(center, d.head / 2, plane, width - 0.004, d.head - 0.028, 0.068, 'metal #a9aaa6')
  for (const k of [-1, 1]) {
    box(
      center + side * (width / 2 - 0.009),
      d.head / 2,
      plane + k * 0.035,
      0.019,
      d.head - 0.047,
      0.009,
      'metal #d7d7cd',
    )
    box(
      center - side * (width / 2 - 0.008),
      d.head / 2,
      plane + k * 0.034,
      0.015,
      d.head - 0.026,
      0.009,
      'metal #6c706e',
    )
    box(center, 0.128, plane + k * 0.035, width - 0.017, 0.207, 0.006, 'metal #91938e')
    box(center, 0.234, plane + k * 0.036, width - 0.017, 0.014, 0.008, 'metal #c8c7c0')
  }
}
export function sliderPosition({ d, c, s }, side, amount, out) {
  const travel = d.automatic?.travel ?? d.w * 0.5 + 0.012
  const t = travel * amount * (d.line ? (side === 1 ? -2 : -1) : side)
  out.x = d.x + c * t
  out.z = d.z - s * t
  out.a = d.yaw ?? d.a
}
export function sliderOpening(door, p, ride, reduced, dt = 0) {
  const { d, c, s } = door
  if (ride && !d.automatic) return ride.id === d.id ? ride.open : 0
  const dx = p.x - d.x,
    dz = p.z - d.z
  const x = Math.abs(dx * c - dz * s),
    z = dx * s + dz * c
  if (d.automatic) return automaticOpening(door, x, z, dt, reduced)
  const t = clamp(
    Math.min((2.884 - Math.max(0, z)) / 1.492, (1.723 - x) / 0.854, (z + 3.374) / 0.541),
    0,
    1,
  )
  return reduced ? Number(t > 0.12) : t * t * (3 - 2 * t)
}
