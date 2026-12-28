import { residentialHall } from './selig-upper.js'
import { frame, half, sequence } from './model.js'
import { lineLight, print } from './furniture.js'
import { cedarStair, eastStair } from './selig-stairs.js'
import { single, wash } from './selig-suites.js'
import { union, games } from './selig-union.js'
import { kitchen, lawn, dining, living, office, nook, reading, meeting, wellbeing } from './selig-public.js'
import { laundry, utility } from './selig-service.js'

const border = 'stone #696864',
  wall = 'plaster #e9e8e3'

// The center strip, narrow stone bands and recessed tile grid follow the
// restoration photos. Keep the light bays centered over the terrazzo.
function hall(f, w, d, H) {
  if (Number(f.model.floor.label) >= 2) return residentialHall(f)
  const ground = f.model.floor.id === 'common'
  const m = Math.ceil(w / 1.218),
    spacing = w / m
  for (const s of [-1, 1]) {
    const z = s * (d * 0.5 - 0.204)
    f.box(0, 0.003, z, w, 0.006, 0.241, border)
    f.box(0, 0.006, z - s * 0.128, w, 0.004, 0.011, 'metal #a19580')
    f.box(0, H - 0.011, 0.317 * s, w, 0.023, 0.014, '#c2c1ba')
  }
  f.box(0, 0.002, 0, w, 0.003, 0.004, '#9f988d')
  const landing = f.model.floor.rooms.find((r) => r.selig === 'lift')
  for (let j = 0; j < m; j++) {
    let x = spacing * (j + 0.5) - w * 0.5
    const over = f.x + x > landing.x0 && f.x + x < landing.x1
    const q = over ? frame(f.model, f.x, f.z, 0, 0, landing) : f
    if (over) x = Math.max(x, landing.x0 + 0.343 - f.x)
    f.box(x, 0.002, 0, 0.004, 0.003, d - 0.668, '#9b988e')
    if (j % 2 === 0) {
      q.box(x, H - 0.019, 0, 0.645, 0.036, 0.648, 'metal #a5a39f')
      q.box(x, H - 0.04, 0, 0.599, 0.017, 0.597, 'glow #f9fcff')
      q.light(x, H - 0.102, 0, 2.05, 0.718)
    } else if (j % 4 === 3) {
      f.box(x, H - 0.026, 0, 0.419, 0.052, 0.351, '#aaa7a2')
      for (let i = -4; i <= 4; i++) f.box(x + i * 0.042, H - 0.057, 0, 0.017, 0.012, 0.316, '#5e605d')
    }
  }
  for (const e of f.model.floor.parts) {
    const reverse = e.other === f.room
    if ((e.room !== f.room && !reverse) || Math.abs(e.dx) < 0.93) continue
    const g = frame(f.model, e.x, e.z, e.a, 0, f.room)
    const face = (x) => g.at(x, 0, reverse ? Math.PI : 0)
    let start = 0
    for (const opening of [...e.doors, { t: e.len, w: 0 }]) {
      const end = opening.t - opening.w * 0.5
      if (end - start > 0.707 && start === 0) {
        const q = face(start + 0.227)
        q.box(0, H * 0.5, 0.128, 0.232, H, 0.121, wall)
        q.box(0, 0.068, 0.129, 0.246, 0.136, 0.147, border)
        // The shallow returns must participate in the hinge sweep.
        // Otherwise a fully opened leaf can cut through the plaster.
        q.block(0, 0.129, 0.246, 0.147, H, 0, 0, 'wall')
      }
      if (opening.w > 0 && opening.style !== 'open' && end - start > 0.45) {
        const q = face(end - 0.216)
        q.box(0, 1.437, 0.086, 0.177, 0.214, 0.023, '#3d4041')
        q.box(0, 1.409, 0.099, 0.162, 0.122, 0.015, '#686864')
        q.box(-0.057, 1.509, 0.098, 0.029, 0.007, 0.008, '#d6d3c7')
      }
      start = opening.t + opening.w * 0.5
    }
  }
  const x = ground ? -0.302 : w / 2 - 1.99
  f.target(x, 0.049, ground ? half : -half, 0.066)
}
function lift(f, w, d, H) {
  // Standing by the call buttons is part of the corridor. The front
  // of the opening is slightly recessed under the floor indicator.
  const e = f.model.floor.rooms.find((r) => r.elevator).elevator
  const q = frame(f.model, e.x, e.z, 0, 0, f.room)
  if (f.model.floor.label === 'G') lineLight(q.at(0, -0.612), 1.359, H, 0.097)
  else if (Number(f.model.floor.label) >= 2) {
    const right = f.room.points.find(([x, z]) => z === e.z && x > e.x)[0]
    const inset = right - f.room.x0,
      center = f.room.x0 + inset / 2 - e.x
    q.box(center, H - 0.031, -0.21, inset, 0.062, 0.427, 'plaster #f1f0ec')
    q.box(center, (H + 2.327) / 2, -0.468, inset, H - 2.327, 0.07, wall)
  }
  q.target(0.047, -1.064, -0.096, 0.066)
}
function passage(f, w, d, H) {
  const upper = f.room.id === 'bridge'
  const door = f.model.openings.find((t) => t.external && t.from === f.room.id)
  // The common shell supplies the same oak leaves and brass hardware
  // at either end of a building link.
  const q = frame(f.model, door.x, door.z, door.a, 0, f.room)
  if (upper) print(q.at(1.079, 0.138, 0, 1.526), 0.744, 0.983, 11)
  // The passage flares on its lawn side. Use the exact wall segments
  // to keep the trim and small display frames on their respective sides.
  for (const edge of f.model.floor.parts) {
    if (edge.room !== f.room || Math.abs(edge.dx) < 0.66) continue
    const g = frame(f.model, edge.x, edge.z, edge.a, 0, f.room)
    g.box(edge.len / 2, 0.005, 0.249, edge.len, 0.009, 0.132, border)
    if (upper && edge.dx < -0.5) continue
    g.box(edge.len / 2, 1.068, 0.129, edge.len - 0.338, 0.049, 0.039, 'oak #998372')
    sequence(edge.len * 0.244, edge.len * 0.756, 3, (x, i) =>
      print(g.at(x, 0.127, 0, 1.692), 0.562, 0.709, i + (edge.dx < 0 ? 4 : 1)),
    )
  }
  for (const t of [1.247, 3.653]) lineLight(q.at(upper ? -0.054 : -0.94, t), 1.922, H, 0.153)
  // Keep the gallery door in view even on a narrow portrait screen.
  if (upper) q.target(-0.127, 3.835, Math.PI - 0.028, 0.104)
  else q.target(-0.686, 3.45, Math.PI - 0.162, 0.104)
}
const functions = {
  east: eastStair,
  center: cedarStair,
  single,
  wash,
  hall,
  lift,
  passage,
  union,
  games,
  kitchen,
  lawn,
  dining,
  living,
  laundry,
  utility,
  office,
  nook,
  reading,
  meeting,
  wellbeing,
}

export function seligRoom(f, w, d, H) {
  const name = f.room.selig
  if (!functions[name]) return false
  functions[name](f, w, d, H)
  return true
}
