import { courtInset } from '../office-entry.js'
import { half } from './model.js'
import { cabinet, book, print, chair, planter, screen, stacks, navy, lineLight } from './furniture.js'
import { plan, black, pearl, linen, led, downlight, battens, cafe, brochures } from './admin-fixtures.js'
import { worktop } from './admin-meetings.js'

const pi = Math.PI
// Anonymous, original mathematical studies alternate with the landscape
// prints. The wall art and desk accessories are illustrative.
function officePrint(f, i) {
  if (i % 2 === 0) {
    print(f, 1.146, 0.839, i)
    return
  }
  f.box(0, 0, 0, 1.151, 0.859, 0.039, black)
  f.box(0, 0, 0.023, 1.119, 0.827, 0.014, '#efeade')
  f.panel(0, 0, 0.031, 1.044, 0.759, 'cab-study-' + i, (g, W, H) => {
    const muted = i % 3 === 0
    g.fillStyle = muted ? '#193449' : '#dcd9c5'
    g.fillRect(0, 0, W, H)
    const colors = muted ? ['#718e94', '#ded5ad', '#f2bc79'] : ['#993f2d', '#337277', '#1d3547']
    for (let j = 0; j < 3; j++) {
      g.strokeStyle = colors[j]
      for (let k = 0; k < 13; k++) {
        g.lineWidth = Math.max(0.82, H * 0.004)
        g.beginPath()
        for (let step = 0; step <= 156; step++) {
          const t = (step * pi) / 78,
            phase = k * 0.036
          g.lineTo(
            W * (0.5 + 0.36 * Math.sin(t * 2 + j + phase)),
            H * (0.5 + 0.382 * Math.cos(t * (2 + (i % 3)) + phase)),
          )
        }
        g.stroke()
      }
    }
  })
}

// Furniture sets distinguish shared, visitor and administrative offices.
// Offices are anonymous, with a mix of active and resting screens.
function cornerDesk(f, w, z, alt) {
  const s = alt ? -1 : 1
  const desk = f.at(-s * (w / 2 - 0.554), z, s * half)
  worktop(desk, alt)
  // Leave the glazed corner clear of wall-mounted shelves.
  if (f.room.id === 'director') return
  const rail = desk.at(0, -0.314)
  rail.box(0, 1.817, 0, 1.801, 0.092, 0.216, linen)
  rail.box(0, 1.763, 0.084, 1.534, 0.021, 0.046, led)
  for (const x of [-0.716, 0.716]) {
    rail.box(x, 1.648, -0.12, 0.025, 0.284, 0.079, black)
    rail.box(x, 1.748, -0.037, 0.024, 0.037, 0.238, black)
  }
  const shelf = rail.at(0, 0, 0, 1.863)
  for (let i = 0; i < 3; i++)
    book(
      shelf.at(-0.429, -0.002, 0.059 * i, 0.032 * i),
      0.213,
      [navy, '#77867c', '#a68b64'][i],
      0.032,
      0.205,
    )
  planter(shelf.at(0.469, 0), 0.411, 3)
}

export function office(f, w, d, H) {
  const i = f.room.variation
  const alt = i % 2 === 1
  const s = alt ? -1 : 1
  cornerDesk(f, w, -0.534, alt)
  const side = f.at(s * (w / 2 - 0.345), -0.623, -s * half)
  cabinet(side, 1.727, 0.416, 0.891, linen)
  officePrint(side.at(0, -0.218, 0, 1.783), i)
  const forward = side.at(0, 0, 0, 0.891)
  if (alt) brochures(forward.at(0.325, 0))
  else planter(forward.at(0.427, 0), 0.474, 3)
  book(forward.at(-0.467, 0.011, 0.154), 0.197, navy)
  // Keep the single visitor chair on the wall opposite the door leaf.
  chair(f.at(-w / 2 + 0.483, 0.831, 0.384 + pi * 0.67), '#45606a', 'soft')
  lineLight(f.at(0, -0.04, half), 2.061, H, 0.164)
  f.target(0.373, d / 2 - 0.573, pi + 0.264, 0.234)
}

// The small bay beyond the two court offices changes use between
// floors. Keep the slender glazed opening separate from the public entry.
export function recess(f, w, d, H) {
  const court = f.model.floor.label === '2'
  const rear = f.at(0, -d / 2 + 0.126)
  if (court) {
    const frame = plan(f, courtInset.u, -4.797)
    frame.box(0, 0.139, 0, 1.018, 0.235, 0.074, black)
    frame.box(0, 2.139, 0, 1.002, 0.068, 0.054, black)
    for (const x of [-0.445, 0.445]) frame.box(x, 1.112, 0, 0.049, 2.037, 0.073, black)
    frame.box(0, 1.032, 0.053, 0.853, 0.07, 0.083, black)
    for (const x of [-0.354, 0.354]) frame.box(x, 1.032, 0.022, 0.043, 0.109, 0.093, black)
    print(f.at(-w / 2 + 0.12, 0.076, half, 1.62), 1.369, 0.916, 9)
  } else {
    cabinet(rear.at(0, 0.297), w - 0.33, 0.527, 0.908, linen)
    const surface = rear.at(0, 0.293, 0, 0.908)
    planter(surface.at(0.481, 0), 0.627, 9)
    brochures(surface.at(-0.409, 0))
    print(rear.at(0, 0, 0, 1.843), 1.142, 0.853, 1)
    stacks(f.at(-w / 2 + 0.317, 0.004, half), 1.793, 1.894, 5)
  }
  lineLight(f.at(0, 0, half), 1.758, H, 0.192)
  f.target(0.143, d / 2 - 0.419, pi + 0.068, 0.181)
}

export function interview(f, w, d, H) {
  const side = f.at(-w / 2 + 0.128, -0.27, half)
  battens(side, 2.286, H)
  screen(side.at(0, 0.107, 0, 1.646), 1.283, 'ASMSA')
  cafe(f.at(-0.102, -0.157), { offset: 1.508, diameter: 0.832, color: '#32434c' })
  print(f.at(w / 2 - 0.115, -0.341, -half, 1.582), 1.335, 0.877, 2)
  planter(f.at(-w / 2 + 0.394, d / 2 - 0.534), 1.054)
  lineLight(f.at(0, -0.196), 1.648, H, 0.582)
  f.target(0.623, 1.336, pi + 0.477, 0.248)
}

export function suite(f, w, d, H, upper) {
  const i = f.room.variation || 4
  const alt = upper ? f.room.id === 'director' : i % 2 === 1
  const s = alt ? -1 : 1
  const deskZ = upper ? -1.062 : 0.491
  const cafeZ = upper ? 1.285 : -1.536
  cornerDesk(f, w, deskZ, alt)
  const back = f.at(s * (w / 2 - 0.406), deskZ, -s * half)
  cabinet(back, 1.868, 0.476, 0.841, linen)
  planter(back.at(0.553, 0, 0, 0.841), 0.539, 7)
  for (let j = 0; j < 2; j++)
    book(back.at(-0.632, 0, 0.117 * j, 0.841 + 0.044 * j), 0.164, j ? navy : '#a3754c', 0.044)
  print(back.at(0, -0.293, 0, 1.783), 1.296, 0.891, i + 2)
  if (upper) {
    cafe(f.at(0.266, cafeZ), { chairs: 2, offset: half + 0.127, diameter: 0.738, color: navy })
    const chairX = s * (w / 2 - 0.641)
    chair(f.at(chairX, -d / 2 + 0.668, -s * 0.453), '#45616c', 'soft')
  } else {
    cafe(f.at(0.592, cafeZ), {
      chairs: 2,
      offset: half + 0.094,
      diameter: 0.876,
      color: '#2f5060',
      plant: alt,
    })
    chair(f.at(-w / 2 + 0.655, -d / 2 + 0.669, 0.574), '#435963', 'soft')
    const low = f.at(-w / 2 + 0.273, 1.968, half)
    stacks(low, 0.997, 1.499, 4)
  }
  lineLight(f.at(0, deskZ), 1.914, H, 0.283)
  downlight(f.at(0.139, cafeZ), H)
  f.target(upper ? -0.663 : 0.639, d / 2 - 0.598, pi + (upper ? -0.361 : 0.293), 0.203)
}

export function upperLounge(f, H) {
  // Through the third-storey Pine glazing a small round table and dark
  // chairs are visible. Keep the short dog-leg to the two offices clear.
  cafe(plan(f, 10.033, 3.014), { diameter: 0.797, chairs: 2, color: '#29465a', offset: half - 0.153 })
  const wall = plan(f, 12.324, 2.979, -half)
  // Opaque framing around the dark inset at the exterior stair.
  for (const side of [-1, 1]) wall.box(side * 0.427, 1.056, 0, 0.153, 2.091, 0.081, black)
  wall.box(0, 0.137, 0, 0.731, 0.266, 0.067, black)
  wall.box(0, 1.984, 0, 0.713, 0.239, 0.067, black)
  wall.box(0, 1.007, 0, 0.728, 0.062, 0.066, black)
  planter(wall.at(-1.18, 0.479), 1.387, 11)
  const near = plan(f, 7.014, 3.639, pi)
  cabinet(near, 1.804, 0.443, 0.873, linen)
  planter(near.at(0.522, 0, 0, 0.873), 0.427, 13)
  brochures(near.at(-0.396, 0, 0, 0.873))
  const short = plan(f, 7.017, 3.906, pi)
  short.box(0, 1.617, 0, 1.834, 0.841, 0.062, pearl)
  print(short.at(0, 0.051, 0, 1.617), 1.369, 0.671, 6)
  for (const x of [7.296, 10.348]) downlight(plan(f, x, 2.438), H)
  plan(f, 8.162, 1.741).target(0, 0, 0.866, 0.182)
}
