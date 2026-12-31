import { hallBench } from './office-shelves.js'
import { frame, half, seed, sequence } from './model.js'
import { steel, paper, print, planter, sofa } from './furniture.js'

const wood = 'oak #926648',
  dark = 'metal #343f46'
function bench(f, w, material = wood) {
  for (let i = 0; i < 6; i++) f.box(0, 0.447, (i - 2.5) * 0.081, w, 0.083, 0.076, material)
  for (const s of [-1, 1]) {
    const t = f.at(s * (w / 2 - 0.242), 0)
    for (const j of [-1, 1]) t.box(0, 0.211, 0.169 * j, 0.076, 0.412, 0.032, dark)
    t.box(0, 0.036, 0, 0.084, 0.046, 0.365, dark)
    t.box(0, 0.392, 0, 0.114, 0.045, 0.436, dark)
  }
  f.block(0, 0, w, 0.488, 0.491)
}
function hallSign(f, text) {
  const h = f.model.floor.height - 0.399
  const w = Math.max(1.28, Math.min(2.073, text.length * 0.076 + 0.232))
  f.box(0, h, 0, w, 0.306, 0.049, '#293b4a')
  for (const j of [-1, 1]) {
    f.cyl(j * w * 0.367, h + 0.275, 0, 0.014, 0.254, steel)
    f.label(0, h, 0.026 * j, w * 0.956, 0.289, text, null, paper, j === 1 ? 0 : Math.PI)
  }
}
function trim(f, w, d, deep) {
  const long = w > d
  const q = f.at(0, 0, long ? 0 : half)
  const len = long ? w : d,
    span = long ? d : w
  const rim = deep ? 'stone #626861' : 'stone #72675d'
  for (const s of [-1, 1]) {
    const z = s * (span / 2 - 0.261)
    q.box(0, 0.003, z, len, 0.005, deep ? 0.124 : 0.052, rim)
    q.box(0, 0.003, z - 0.091 * s, len, 0.005, 0.013, 'metal #bc9f64')
  }
}
function hallway(f, w, d, H) {
  const r = f.room
  const long = w > d
  const center = f.at(0, 0, long ? 0 : half)
  const len = long ? w : d,
    span = long ? d : w
  // Keep the seats in the two recessed returns above the Sugg
  // Library. The path around the glass stair is clear on both sides.
  if (r.gallerySeat) {
    const { x, z, side } = r.gallerySeat
    const sofaWall = frame(f.model, x, z, side > 0 ? Math.PI : 0, 0, r)
    sofa(sofaWall.at(0, 0.572), 2.357, 'fabric #516565')
    planter(sofaWall.at(-side * 1.873, 0.543), 1.516)
    print(sofaWall.at(0, 0.091, 0, 1.641), 1.825, 0.749, side > 0 ? 5 : 2)
  }
  const rng = seed(r.id)
  if (r.id === 's1way') hallBench(f.at(-21.68 - f.x, 8.54 - f.z, half))
  else if (!r.central && !r.wing) trim(f, w, d, r.selig)
  // Decorate only the solid area between openings. Each inward wall
  // normal also works on the staggered sides of the residential wings.
  for (const e of f.model.floor.parts) {
    if (e.room !== r && e.other !== r) continue
    if (e.counter) continue
    const other = e.room !== r
    const neighbor = other ? e.room : e.other
    if (!neighbor || Math.abs(e.dx) < 0.7 === long) continue
    const q = frame(f.model, e.x, e.z, e.a, 0, r)
    let start = 0
    for (const door of [...e.doors, { t: e.len, w: 0 }]) {
      const end = door.t - door.w / 2,
        length = end - start
      if (length > 1.281 && !e.doors.some((d) => d.style === 'glass')) {
        const wall = q.at((end + start) / 2, 0, other ? Math.PI : 0)
        if (r.selig) {
          wall.box(0, H / 2, 0.115, 0.242, H, 0.154, 'plaster #eeeae3')
          wall.box(0, 0.062, 0.119, 0.261, 0.126, 0.169, '#73726b')
          wall.box(0, H - 0.133, 0.137, 0.384, 0.266, 0.185, 'plaster #e5e3db')
        } else if (r.wing) {
          // P0295 shows a pale protective strip between doors. Stop
          // before each jamb and keep a single marker at the turn.
          wall.box(0, 0.863, 0.077, length - 0.302, 0.088, 0.036, '#867e72')
          wall.soft(0, 0.87, 0.099, length - 0.319, 0.108, 0.041, 'resin #b6afa2')
          if (neighbor.stair || (r.id.endsWith('walk') && wall.x > r.x1 - 1.65)) {
            const tone = r.id.startsWith('n') ? '#45616b' : '#606943'
            wall.box(0, 1.456, 0.077, 0.194, 0.247, 0.02, tone)
            wall.label(0, 1.456, 0.089, 0.171, 0.198, r.id[0].toUpperCase() + r.id[1], null, paper)
          }
        } else if (r.galleryWall === neighbor.id) {
          // A100 photo 4 continues the display around the west turn.
          const n = Math.floor(length / 0.985)
          for (const u of [-2.92, 0.128, 3.176]) {
            const q = wall.at(u, 0.978, 0, H)
            q.box(0, -0.019, 0, 1.203, 0.037, 0.609, 'metal #afa99c')
            q.box(0, -0.043, 0, 1.158, 0.014, 0.562, 'glow #f1eee7')
            q.light(0, -0.068, 0.019, 3.25, 0.536, '#f6e4d0')
          }
          sequence((0.985 - length) / 2, (length - 0.985) / 2, n, (x, i) => {
            print(wall.at(x, 0.091, 0, 1.581), 0.634, 0.853, i + 4)
            wall.box(x + 0.21, 1.047, 0.083, 0.204, 0.096, 0.025, '#574b43')
          })
        } else if (length > 1.655 && f.model.floor.id !== 'academic-basement') {
          const n = Math.max(1, Math.floor(length / 2.51))
          const at = (length - length / n) / 2
          sequence(-at, at, n, (x) => {
            const variation = Math.floor(rng() * 12)
            print(wall.at(x, 0.091, 0, 1.597), Math.min(length * 0.62, 1.215), 0.868, variation)
            wall.box(x + 0.271, 1.078, 0.084, 0.204, 0.097, 0.026, '#574b43')
          })
        }
      }
      start = door.t + door.w / 2
    }
  }
  if (r.central) {
    // Leave both diagonal lines of travel through the offset central
    // hall clear. A plinth divides the bench seats.
    const q = f.at(0.151, 0.426)
    q.box(0, 0.143, 0, 0.881, 0.286, 2.091, 'stone #80786e')
    q.box(0, 0.675, 0, 0.071, 1.311, 1.959, 'oak #b89163')
    q.block(0, 0, 0.889, 2.107, 1.36)
    for (const s of [-1, 1]) {
      const a = q.at(s * 0.31, 0, s * half)
      a.soft(0, 0.371, 0, 2.019, 0.187, 0.58, 'fabric #4d6766')
      a.soft(0, 0.641, -0.209, 1.968, 0.428, 0.114, 'fabric #5a7472')
      a.block(0, 0, 2.059, 0.596, 0.897)
    }
    for (const s of [-1, 1]) {
      const point = f.at(6.716 * s, -s * 2.224, half)
      hallSign(
        point,
        s < 0 ? 'West hall   ·   ' + f.model.floor.label : 'East hall   ·   ' + f.model.floor.label,
      )
    }
    f.target(-5.85, 1.791, half + 0.165, 0.123)
    return
  }
  if (r.wing && r.id.endsWith('walk')) hallSign(center.at(len / 2 - 2.367, 0, half), r.name)
  if (r.selig) hallSign(center.at(0, 0, half), 'Selig Hall    ·    ' + f.model.floor.label)
  if (span >= 4.6 && r.id !== 'common-hall') {
    for (const s of [-1, 1]) {
      const q = center.at(s * (len / 2 - 5), 0)
      bench(q, 2.86)
      planter(q.at(-s * 2.033, 0), 1.55)
    }
  }
  // Short perpendicular passages open on their long sides. Face the
  // connected hall instead of pointing at the solid end wall.
  if (r.id === 'ag-west-foyer') f.target(0.312, 0.214, -2.672, 0.123)
  else if (r.id === 'ag-west-turn') f.target(0.018, -0.532, 0.125, 0.123)
  else if (r.id.startsWith('studio-turn')) f.target(-0.128, 0.779, 1.023, 0.131)
  else if (r.id === 'service-hall') f.target(-0.754, 6.475, Math.PI - 0.053, 0.124)
  else center.target(-len / 2 + 1.705, 0, half, 0.113)
}
export function circulation(f, w, d, H) {
  if (f.room.kind !== 'corridor') return false
  hallway(f, w, d, H)
  return true
}
