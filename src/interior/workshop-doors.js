import { frame } from './model.js'

// A handmade outside wall already has a continuous collision boundary.
// Keep the special door profiles in step with the map and exit prompts.
export function outsideDoor(f, id, h, wash = false) {
  const { model } = f
  const edge = model.floor.parts.find((e) => e.doors.some((d) => d.external && d.id === id))
  const d = edge.doors.find((d) => d.external && d.id === id)
  const face = frame(model, d.x, d.z, edge.a, 0, edge.room)
  model.openings.push({ ...d, a: edge.a, h })
  if (wash) model.windows.push({ x: d.x, z: d.z, a: edge.a, w: d.w, base: 0.13, head: h, room: d.from })
  face.action(0, 0.611, 'exit', 'Go outside', id, Math.PI)
  return { face, w: d.w }
}
