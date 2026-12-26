import { frame, half, sequence } from './model.js'
import { elevator, lineLight, print, steel } from './furniture.js'
import { cedarStair, eastStair } from './selig-stairs.js'
import { single, wash } from './selig-suites.js'
import { union, games } from './selig-union.js'
import { kitchen, lawn, dining, office, nook, reading, meeting, wellbeing } from './selig-public.js'

const border = 'stone #696864',
  wall = 'plaster #e9e8e3'

function hallFrame(q, w) {
  const enamel = 'metal #dadad7'
  for (const side of [-1, 1]) {
    q.box((side * w) / 2, 1.139, 0.109, 0.094, 2.267, 0.017, enamel)
    q.box(side * (w / 2 - 0.047), 1.124, 0.086, 0.012, 2.248, 0.048, 'metal #a4a5a3')
  }
  q.box(0, 2.278, 0.109, w + 0.096, 0.073, 0.017, enamel)
  q.box(0, 2.235, 0.079, w - 0.086, 0.014, 0.068, steel)
  // Keep the closer on the fixed head, clear of the moving leaf.
  q.box(0.291, 2.214, 0.077, 0.277, 0.036, 0.058, 'metal #8d8d8c')
  q.rod([0.328, 2.217, 0.109], [0.101, 2.23, 0.135], 0.016, steel)
}

function levelMarker(f, x, wallX, h) {
  const g = f.at(x, 0, half)
  const level = f.model.floor.label
  g.box(0, h - 0.126, 0, 0.397, 0.249, 0.087, 'metal #bdbfbd')
  for (const s of [-1, 1]) {
    const side = g.at(0, s * 0.047, s > 0 ? 0 : Math.PI)
    side.box(0, h - 0.126, 0, 0.386, 0.234, 0.013, 'glow #f4f7f2')
    side.label(0, h - 0.126, 0.009, 0.369, 0.229, 'Level ' + level, null, '#00755b', 0, true)
  }
  const q = f.at(wallX, f.room.d / 2 - 0.084, Math.PI)
  q.box(0, 1.537, 0, 0.173, 0.205, 0.022, '#333536')
  q.label(0, 1.564, 0.013, 0.166, 0.143, level, null, '#ffffff')
  q.label(0, 1.476, 0.013, 0.148, 0.059, 'LEVEL ' + level, null, '#ffffff')
}

// The center strip, narrow stone bands and recessed tile grid follow the
// restoration photos. Keep the light bays centered over the terrazzo.
function hall(f, w, d, H) {
  const ground = f.model.floor.id === 'common',
    upper = Number(f.model.floor.label) >= 2
  const m = Math.ceil(w / 1.218),
    spacing = w / m
  for (const s of [-1, 1]) {
    const z = s * (d * 0.5 - 0.204)
    f.box(0, 0.003, z, w, 0.006, 0.241, border)
    f.box(0, 0.006, z - s * 0.128, w, 0.004, 0.011, 'metal #a19580')
    f.box(0, H - 0.011, 0.317 * s, w, 0.023, 0.014, '#c2c1ba')
  }
  f.box(0, 0.002, 0, w, 0.003, 0.004, '#9f988d')
  for (let j = 0; j < m; j++) {
    const x = spacing * (j + 0.5) - w * 0.5
    f.box(x, 0.002, 0, 0.004, 0.003, d - 0.668, '#9b988e')
    if (upper)
      for (const side of [-1, 1])
        f.box(x + side * spacing * 0.25, H - 0.008, 0, 0.014, 0.014, d - 0.134, '#babbb6')
    if (j % 2 === 0) {
      f.box(x, H - 0.019, 0, 0.645, 0.036, 0.648, 'metal #a5a39f')
      f.box(x, H - 0.04, 0, 0.599, 0.017, 0.597, 'glow #fffbee')
      if (upper) f.light(x, H - 0.102, 0, 2.284, 0.947, '#f7f9ff')
      else f.light(x, H - 0.102, 0, 2.05, 0.718)
    } else if (j % 4 === 3 && (!upper || j < m - 2)) {
      f.box(x, H - 0.033, 0, 0.419, 0.037, 0.351, '#aaa7a2')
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
        const q = face(start + 0.18)
        q.box(0, H * 0.5, 0.128, 0.232, H, 0.121, wall)
        q.box(0, 0.068, 0.129, 0.246, 0.136, 0.147, border)
      }
      if (opening.w > 0 && opening.style !== 'open' && end - start > 0.45) {
        const q = face(end - 0.216)
        q.box(0, 1.437, 0.086, 0.177, 0.214, 0.023, '#3d4041')
        q.box(0, 1.409, 0.099, 0.162, 0.122, 0.015, '#686864')
        if (!upper) q.box(-0.057, 1.509, 0.098, 0.029, 0.007, 0.008, '#d6d3c7')
        if (upper) {
          hallFrame(face(opening.t), opening.w)
          const label = (reverse ? e.room : e.other).name
          q.label(0, 1.498, 0.111, 0.151, 0.079, label, null, '#ffffff')
        }
      }
      start = opening.t + opening.w * 0.5
    }
  }
  if (upper) {
    levelMarker(f, w / 2 - 2.026, w / 2 - 0.419, H)
    levelMarker(f, -w / 2 + 2.505, -w / 2 + 3.268, H)
    // A shallow end panel corresponds to the west exterior stair bay.
    const q = f.at(-w / 2 + 0.121, 0, half)
    q.box(0, 1.17, 0, 1.297, 2.34, 0.081, '#767571')
    q.box(0, 1.131, 0.036, 1.186, 2.25, 0.057, 'metal #555b5f')
    q.box(0, 1.891, 0.067, 0.923, 0.393, 0.009, '#a5aeae')
    q.box(0, 0.957, 0.077, 0.996, 0.078, 0.139, 'metal #96958e')
    q.box(0, 0.151, 0.071, 1.135, 0.272, 0.018, steel)
  }
  const x = ground ? -1.756 : w / 2 - 1.99
  f.target(x, 0.049, ground ? half : -half, 0.066)
}
function lift(f, w, d) {
  const level = f.model.floor.label
  elevator(f.at(0, d / 2 - 0.247, Math.PI), 'Level', level)
  for (const s of [-1, 1]) {
    f.box(s * (w * 0.5 - 0.232), 1.32, d / 2 - 0.247, 0.417, 2.639, 0.269, 'plaster #b8b5ac')
    print(f.at(s * (w / 2 - 0.12), -0.336, -s * half, 1.538), 0.771, 1.104, s + 3)
  }
  f.target(-0.178, -d / 2 + 0.371, 0.04, 0.081)
}
function oakPortal(q, width) {
  const count = width > 1.45 ? 2 : 1,
    span = (width - 0.126) / count
  for (let i = 0; i < count; i++) {
    const leaf = q.at(span * (i - (count - 1) * 0.5), 0.092)
    leaf.box(0, 1.106, 0, span - 0.012, 2.172, 0.048, 'oak #745336')
    for (const s of [-1, 1])
      for (const [y, h] of [
        [0.423, 0.625],
        [1.241, 0.797],
        [1.919, 0.376],
      ]) {
        leaf.box(s * span * 0.235, y, 0.026, span * 0.396, h, 0.019, 'oak #5a3925')
        leaf.box(s * span * 0.235, y, 0.043, span * 0.342, h - 0.061, 0.021, 'oak #916549')
        leaf.box(s * span * 0.235, y, 0.056, span * 0.303, h - 0.096, 0.013, 'oak #734f33')
      }
  }
}
function passage(f, w, d, H) {
  const upper = f.room.id === 'bridge'
  const door = f.model.openings.find((t) => t.external && t.from === f.room.id)
  const q = frame(f.model, door.x, door.z, door.a, 0, f.room)
  oakPortal(q, door.w)
  if (upper) print(q.at(1.418, 0.138, 0, 1.526), 0.744, 0.983, 11)
  // The passage flares on its lawn side. Use the exact wall segments
  // to keep the trim and small display frames on their respective sides.
  for (const edge of f.model.floor.parts) {
    if (edge.room !== f.room || Math.abs(edge.dx) < 0.66) continue
    const g = frame(f.model, edge.x, edge.z, edge.a, 0, f.room)
    g.box(edge.len / 2, 0.005, 0.249, edge.len, 0.009, 0.132, border)
    if (upper && edge.dx < -0.5) continue
    g.box(edge.len / 2, 1.068, 0.129, edge.len, 0.049, 0.039, 'oak #998372')
    sequence(edge.len * 0.244, edge.len * 0.756, 3, (x, i) =>
      print(g.at(x, 0.127, 0, 1.692), 0.562, 0.709, i + (edge.dx < 0 ? 4 : 1)),
    )
  }
  for (const t of [1.247, 3.653]) lineLight(q.at(upper ? 0.854 : 0, t), 1.922, H, 0.153)
  q.target(upper ? 0.323 : 0.104, 3.45, Math.PI + (upper ? -0.296 : 0.053), 0.104)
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
