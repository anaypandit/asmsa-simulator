import { frame, half, sequence } from './model.js'
import { elevator, lineLight, print, steel } from './furniture.js'
import { cedarStair, eastStair } from './selig-stairs.js'
import { single, wash } from './selig-suites.js'
import { union, games } from './selig-union.js'
import { kitchen, lawn, dining, living, office, nook, reading, meeting, wellbeing } from './selig-public.js'
import { laundry, utility } from './selig-service.js'

const border = 'stone #696864',
  wall = 'plaster #e9e8e3'

function hallFrame(q, w) {
  const enamel = 'plaster #e0e2e0'
  for (const side of [-1, 1]) {
    q.box((side * w) / 2, 1.139, 0.109, 0.094, 2.267, 0.017, enamel)
    q.box(side * (w / 2 - 0.047), 1.124, 0.086, 0.012, 2.248, 0.048, 'metal #a4a5a3')
  }
  q.box(0, 2.278, 0.109, w + 0.096, 0.073, 0.017, enamel)
  q.box(0, 2.235, 0.079, w - 0.086, 0.014, 0.068, steel)
  // Keep the closer on the fixed head, clear of the moving leaf.
  q.box(0.291, 2.214, 0.077, 0.277, 0.036, 0.058, 'metal #8d8d8c')
  const elbow = [0.225, 2.233, 0.156]
  q.rod([0.328, 2.228, 0.109], elbow, 0.016, steel)
  q.rod(elbow, [0.118, 2.231, 0.102], 0.016, steel)
}

function levelMarker(f, x, wallX, h) {
  const g = f.at(x, 0, half)
  const level = f.model.floor.label
  g.box(0, h - 0.126, 0, 0.397, 0.249, 0.087, 'metal #bdbfbd')
  for (const s of [-1, 1]) {
    const side = g.at(0, s * 0.047, s > 0 ? 0 : Math.PI)
    side.box(0, h - 0.126, 0, 0.386, 0.234, 0.013, 'glow #f4f7f2')
    side.panel(
      0,
      h - 0.126,
      0.01,
      0.369,
      0.222,
      'selig-lit-exit',
      (ctx, w, h) => {
        ctx.fillStyle = '#10ae7a'
        ctx.font = 'bold ' + Math.round(h * 1.05) + 'px Arial, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.save()
        ctx.translate(w * 0.5, h * 0.52)
        ctx.scale(0.61, 1)
        ctx.fillText('EXIT', 0, 0, w * 1.41)
        ctx.restore()
      },
      0,
      0,
      true,
    )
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
      f.box(x, H - 0.04, 0, 0.599, 0.017, 0.597, 'glow #f9fcff')
      if (upper) f.light(x, H - 0.064, 0, 3.474, 1.707, '#f3f7ff', 'panel')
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
function lift(f, w, d, H) {
  const level = f.model.floor.label
  // Leave space behind the doors for a continuous shaft. The same
  // face and call button line up on the four levels.
  const depth = 1.52
  const doors = d / 2 - depth
  const rear = doors + depth / 2
  f.box(0, H / 2, rear, w - 0.144, H, depth - 0.204, wall)
  f.block(0, rear, w - 0.144, depth - 0.204, H, 0, 0, 'wall')
  elevator(f.at(0, doors, Math.PI), 'Level', level)
  lineLight(f.at(0, -depth / 2), 1.359, H, 0.109)
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.272)
    f.box(x, H / 2, doors, 0.398, H, 0.256, 'plaster #dedbd2')
    f.box(x, 0.071, doors - 0.104, 0.399, 0.142, 0.068, border)
    f.block(x, doors, 0.399, 0.269, H, 0, 0, 'wall')
    print(f.at(s * (w / 2 - 0.12), -0.841, -s * half, 1.538), 0.771, 1.104, s + 3)
  }
  f.target(-0.178, -d / 2 + 0.371, 0.04, 0.081)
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
