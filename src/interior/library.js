import { libraryClerestory, studentLevels } from '../wing-bays.js'
import { readingTables } from './reading-tables.js'
import { readingStack } from './library-display.js'
import { libraryOverhang } from './reading-bay.js'
import { referenceDesk, studyArea } from './library-service.js'
import { half, seed, sequence } from './model.js'
import { riverBed } from './stairs.js'
import { clubSeat, endTable, loungeCorner, lobbyDisplays, inscription } from './lobby-seating.js'
import {
  east,
  west,
  clerestoryWest,
  north,
  south,
  shaftX,
  turnX,
  hubStair,
  insideWell,
} from './library-well.js'
import { table, planter, book, pendants, lineLight, paper, navy, print, steel, ink } from './furniture.js'

const bay = west - libraryOverhang
const metal = 'metal #44484c'
const pale = 'plaster #f6f5ee'
const warm = 'glow #fff2ca'
const pier = 'metal #626569'
const coveCenter = turnX - 0.046
function spot(f, x, z, H, power = 0.66) {
  f.cyl(x, H - 0.016, z, 0.186, 0.045, 'metal #98988f')
  f.cyl(x, H - 0.044, z, 0.139, 0.023, warm)
  f.light(x, H - 0.073, z, 2.287, power)
}
// Projecting the rim in P0496 onto a horizontal plane places the lip
// near 2.74 m. The west end is close to a half ellipse. The short
// return above the stair eases in toward the two flights. Keep that
// lower rim outside the smaller opening in the floor above.
function cove(f, H) {
  const cx = coveCenter,
    rx = 5.148,
    rz = 3.46,
    n = 48
  const lip = 2.743,
    inner = 3.082,
    diffuser = lip + 0.044
  const p = (i) => [cx - rx * Math.sin((i * Math.PI) / n), rz * Math.cos((i * Math.PI) / n)]
  const panel = (x, z) => [x, lip, z]
  const outer = (a, b, c, d) => {
    if (c - a < 0.001 || d - b < 0.001) return
    f.box((a + c) / 2, (lip + H) / 2, (b + d) / 2, c - a, H - lip, d - b, pale)
    f.block((a + c) / 2, (b + d) / 2, c - a, d - b, H, 0, lip, 'soffit')
  }
  function rim(a, b, c, d, lit) {
    const q = f.at((a + c) / 2, (b + d) / 2, Math.atan2(b - d, c - a))
    const l = Math.hypot(c - a, d - b)
    q.box(0, (inner + lip + 0.008) / 2, 0, l + 0.011, inner - lip - 0.008, 0.089, 'plaster #eadfc5')
    q.box(0, lip + 0.024, 0.026, l + 0.012, 0.032, 0.091, 'plaster #f4f1eb')
    if (lit) {
      q.box(0, diffuser, 0.051, l + 0.014, 0.042, 0.045, 'glow #fff7d4')
      q.box(0, diffuser + 0.036, 0.014, l + 0.021, 0.048, 0.083, 'glow #fbdfa9')
    }
  }
  for (let i = 0; i < n; i++) {
    const [a, b] = p(i),
      [c, d] = p(i + 1)
    rim(a, b, c, d, true)
    if (i % 6 === 2) f.light(a, diffuser + 0.054, b, 2.151, 0.771, '#ffe6aa')
    f.poly([panel(a, b), panel(c, d), panel(west, d), panel(west, b)], pale)
    f.block((a + c + 2 * west) / 4, (b + d) / 2, (a + c) / 2 - west, b - d, H, 0, lip, 'soffit')
  }
  f.poly(
    Array.from({ length: n + 1 }, (_, i) => {
      const [x, z] = p(i)
      return [x, inner, z]
    }),
    'plaster #9a906e',
  )
  f.block(cx - rx / 2, 0, rx, rz * 2, H, 0, inner, 'soffit')
  for (const z of [-1.696, 0, 1.696]) {
    const x = cx - rx * Math.sqrt(1 - (z / rz) ** 2) + 0.061
    f.box((x + cx) / 2, inner - 0.004, z, cx - x, 0.007, 0.008, '#615d50')
  }
  // The quarter curves end at the east side of the well. Only the
  // underside of the outer band is dropped, keeping the steps clear.
  const nose = shaftX + 0.005
  const end = 2.278
  const turn = (t) => [cx + (nose - cx) * t, rz - (rz - end) * t * t * (0.842 + 0.158 * t)]
  for (const s of [-1, 1]) {
    for (let i = 0; i < 20; i++) {
      const [a, b] = turn(i / 20),
        [c, d] = turn((i + 1) / 20)
      if (s > 0) rim(c, d, a, b, false)
      else rim(a, -b, c, -d, false)
      const row = [panel(a, s * b), panel(c, s * d), panel(c, s * rz)]
      if (i) row.push(panel(a, s * rz))
      f.poly(s < 0 ? row.reverse() : row, pale)
      const t = (b + d) / 2
      f.block((a + c) / 2, (s * (rz + t)) / 2, c - a, rz - t, H, 0, lip, 'soffit')
      f.poly(
        [
          [a, inner, s * b],
          [a, H, s * b],
          [c, H, s * d],
          [c, inner, s * d],
        ],
        pale,
      )
    }
    outer(west, s < 0 ? -5.64 : rz, 7.045, s < 0 ? -rz : 5.64)
    outer(nose, s < 0 ? -rz : end, 7.045, s < 0 ? -end : rz)
    f.box(cx, 0.5 * (inner + H), (s * (rz + 3.193)) / 2, 0.075, H - inner, rz - 3.193, pale)
    for (const x of [-1.946, 4.392]) {
      const q = f.at(x, s * 3.642, 0, lip)
      q.box(0, -0.003, 0, 2.53, 0.009, 0.162, '#353535')
      for (let j = -4; j <= 4; j++) q.box(0, -0.01, j * 0.019, 2.54, 0.012, 0.008, steel)
      for (const k of [-1, 1]) q.box(1.269 * k, -0.013, 0, 0.013, 0.01, 0.172, steel)
    }
    for (const x of [-6.492, -5.214]) for (const z of [0.721, 2.131, 3.608]) spot(f, x, s * z, lip, 0.509)
    for (const x of [-3.822, -0.348, 2.437, 4.202]) spot(f, x, s * 4.216, lip, 0.724)
    spot(f, 6.241, s * 2.601, lip, 0.64)
    f.light(-1.22, inner - 0.067, s * 2.131, 2.896, 0.691, '#fff2c4')
  }
  // Light from the upper glazing washes down the stair opening.
  for (const s of [-1, 1]) f.light(0.93, 3.798, s * 1.271, 4.995, 1.13, '#e4f4ff')
  // Terminate the return just beyond the last step.
  outer(nose, -end, 7.045, end)
}

function lobbyFinishes(f, H) {
  // A broad olive inset returns around the seating and the stone bed.
  // The photograph shows the curved join, not its full plan dimensions.
  const ring = (y, inset) =>
    Array.from({ length: 72 }, (_, i) => {
      const a = (i * Math.PI) / 36
      return [coveCenter - 0.087 + (5.89 - inset) * Math.cos(a), y, (3.744 - inset) * Math.sin(a)]
    })
  f.poly(ring(0.002, 0), '#8e8263')
  f.poly(ring(0.004, 0.018), 'sealed #817b5a')

  // Low returns beyond the dining beam face each other across the
  // passage. Set the light into the vertical lip, clear of the header.
  for (const s of [-1, 1]) {
    const angle = s < 0 ? 0 : 0.038
    const q = f.at(s < 0 ? -1.992 : 0, s < 0 ? -5.278 : 5.18, angle)
    const span = s < 0 ? 7.522 : 12.192
    const bottom = 2.511
    q.box(0, (H + bottom) / 2, 0, span, H - bottom, 0.508, pale)
    q.box(0, bottom + 0.035, -s * 0.086, span + 0.012, 0.07, 0.687, 'plaster #eee9d9')
    q.box(0, bottom + 0.132, -s * 0.257, span - 0.136, 0.109, 0.027, 'glow #fff2cb')
    q.box(0, bottom + 0.151, -s * 0.41, span - 0.061, 0.127, 0.041, 'glow #fff9d7')
    q.box(0, bottom + 0.217, -s * 0.428, span, 0.022, 0.055, metal)
    q.block(0, -s * 0.086, span, 0.687, H, 0, bottom, 'soffit')
    for (let j = -1; j <= 1; j++) {
      q.light(j * span * 0.341, bottom + 0.177, -s * 0.448, 3.098, 1.068, '#fff2c7', true)
      spot(q, j * span * 0.341, -s * 0.021, bottom, 0.493)
    }
  }
  // Buff masonry and a framed picture flank the opening to the tower.
  const wall = f.at(6.912, 3.49, -half)
  wall.box(0, 1.631, 0, 3.846, 3.021, 0.059, 'brick #e2be8d')
  print(wall.at(-0.412, 0.05, 0, 1.578), 1.146, 0.826, 1, 'brick')
}
// The low stone trough terminates beneath the landing. Its end meets
// the glazing just before the first mahogany table in the lobby photo.
function stairGarden(f) {
  const stone = 'stone #d8d1bf'
  const coping = 'stone #c3bda9'
  const p = f.at(3.69, -1.955)
  p.box(0, 0.082, 0, 3.218, 0.164, 0.871, stone)
  p.box(0, 0.159, 0.106, 2.781, 0.028, 0.667, '#46443f')
  for (const s of [-1, 1]) {
    p.box(1.495 * s, 0.182, 0.105, 0.228, 0.042, 0.661, coping)
    p.box(1.607 * s, 0.162, 0.105, 0.009, 0.014, 0.664, pier)
  }
  p.box(0, 0.182, -0.331, 3.218, 0.042, 0.209, coping)
  p.box(0, 0.162, -0.435, 3.221, 0.014, 0.009, pier)
  for (const x of [-1.38, 0, 1.38]) p.box(x, 0.203, -0.331, 0.003, 0.002, 0.207, '#867766')
  p.block(0, 0, 3.218, 0.871, 0.204)
  riverBed(p.at(0, 0.106), 2.747, 0.655, 0.177, 'atrial stones')
  // Continue the stone bed under the first run. The upper run has its
  // own insert. Keep the glass channel clear of both beds.
  const bed = f.at(3.661, -0.774)
  bed.box(0, 0.071, 0, 3.158, 0.142, 1.494, stone)
  bed.box(0.013, 0.147, 0, 3.094, 0.027, 1.505, '#383833')
  riverBed(bed.at(0.013, 0), 3.083, 1.497, 0.168, 'below the stair')
  const pane = f.at(2.041, -0.163, half)
  const height = f.room.up.rise / 2 - 0.188
  const width = 3.318
  pane.box(0, height / 2, 0, width, height, 0.017, 'glass #b5cecf')
  inscription(pane)
  pane.box(0, 0.093, 0, width + 0.009, 0.186, 0.079, steel)
  pane.box(0, 0.168, 0.04, width + 0.01, 0.009, 0.009, pier)
  pane.box(0, height - 0.016, 0, width, 0.055, 0.045, metal)
  for (const x of [-width / 2 + 0.006, -0.614, 0.503, width / 2 - 0.006])
    pane.box(x, height / 2, 0, 0.011, height, 0.019, 'metal #889494')
  // Only this end of the glass projects beyond the landing footprint.
  pane.block(width / 2 - 0.188, 0, 0.376, 0.079, height, 0, 0, 'rail')
  loungeCorner(f)
}
export function atrium(f, w, d, H) {
  hubStair(f)
  stairGarden(f)
  cove(f, H)
  lobbyFinishes(f, H)
  lobbyDisplays(f)
  const turn = f.at(east, 0, half)
  const landing = f.room.up.rise / 2
  glass(turn.at(0, 0, 0, landing), 3.012, H - landing)
  turn.box(0, H - 0.153, 0.186, 3.182, 0.288, 0.183, metal)
  turn.box(0, H + 0.151, 0.136, 6.425, 0.349, 0.111, 'metal #75808a')
  turn.box(0, H + 0.137, 0.209, 2.862, 0.283, 0.042, 'metal #8793a0')
  turn.box(0, H + 0.315, 0.128, 6.443, 0.027, 0.197, pier)
  // The continuous header runs over the landing posts.
  for (const i of [-1, 1]) {
    turn.box(i * 2.382, H - 0.057, 0.117, 1.658, 0.349, 0.134, 'plaster #e9e5da')
    turn.box(i * 1.491, H + 0.047, 0.204, 0.173, 0.593, 0.089, metal)
  }
  turn.box(0, H - 0.027, 0.193, 3.234, 0.059, 0.301, pier)
  // The lower posts stand just inside the glazing, clear of the chairs.
  // The upper span stays on the library side of the landing.
  for (const s of [-1, 1]) {
    turn.box(1.467 * s, (H + landing) / 2, 0.062, 0.132, H - landing, 0.174, metal)
    const q = f.at(2.132, 1.436 * s)
    q.box(0, 0.928, 0, 0.052, 1.855, 0.05, 'metal #818589')
    q.box(0, 0.043, 0, 0.092, 0.086, 0.086, pier)
    // The west end opens into Residential Life. A matching pier
    // there would stand between the camera and the service counter.
    {
      const surround = f.at(5.154, s * (d / 2 - 0.311))
      const height = H - 0.259
      surround.box(0, height / 2, 0, 0.649, height, 0.448, 'brick #dbb577')
      surround.box(0, 0.061, 0, 0.67, 0.122, 0.472, 'stone #726e61')
      surround.block(0, 0, 0.657, 0.465, height)
    }
    // Keep the approach from the north passage clear. The long
    // group of patterned seats looks back toward the café.
    if (s > 0) {
      const lounge = f.at(3.007, 2.067)
      for (const i of [-1, 1]) {
        clubSeat(lounge.at(i * 1.23, 0), 1.75)
        table(lounge.at(i * 1.23, 0.969), 1.123, 0.461, 0.406, 'oak #82543a')
        book(lounge.at(i * 1.23, 1.019, 0.067, 0.407), 0.192, i === 1 ? navy : paper)
      }
      endTable(lounge.at(0, -0.003), 0.644, 0.77)
    }
    planter(f.at(s < 0 ? 3.901 : 5.166, s * 4.728), 1.392, 3 + s)
  }
  f.target(5.286, -3.118, -1.097, -0.104)
}
// Tiles run through both reading bays and stop at the stair cutout.
function squares(f, w, d, well = false) {
  const rnd = seed(f.room.id)
  const palette = [
    '#9e9c93',
    '#acadab',
    '#44413c',
    '#827f75',
    '#6e716d',
    '#a2aa77',
    '#c2c4b6',
    '#a9b02e',
    '#8d8e89',
    '#aca99b',
    '#413e39',
  ]
  // The two edges of the dark square at the aisle mouth fall about
  // 45 cm apart in P0113. Group adjacent tiles of similar tone into
  // longer strips away from the books, trimming them at the stair.
  const nx = Math.round(w / (well ? 0.45 : 0.597)),
    nz = Math.round(d / (well ? 0.45 : 1.157))
  const rows = well
    ? [0, 3, 6, 8, 10, 11, 13, 14, 15, 16, 17, 18, 21, nz]
    : Array.from({ length: nz + 1 }, (_, i) => i)
  const tile = w / nx
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < rows.length - 1; j++) {
      const a = i * tile - w / 2,
        b = (rows[j] * d) / nz - d / 2,
        len = ((rows[j + 1] - rows[j]) * d) / nz
      const left = a - libraryOverhang / 2
      if (
        well &&
        left < shaftX + 0.005 &&
        left + tile > turnX - 0.046 &&
        insideWell(Math.max(left, turnX - 0.046), Math.max(b, Math.min(0, b + len)))
      )
        continue
      let color = palette[Math.floor(rnd() * palette.length)]
      if (well) {
        const u = i - nx / 2,
          v = rows[j]
        if (u < 4) {
          if ((v === 17 && (u === -4 || u === -3)) || (v >= 17 && u === 1)) color = palette[2]
          else if (
            (v >= 17 && u === -1) ||
            (v === 17 && u <= -9 && u >= -12) ||
            (v >= 18 && (u === -7 || u === -10 || u === -11))
          )
            color = v === 17 ? '#a6ac4b' : palette[5]
          else if (v >= 16 || color === palette[10] || color === palette[2])
            color = palette[[0, 1, 3, 8, 9][(i * 7 + j * 3) % 5]]
        }
      }
      f.box(a + tile / 2, 0.003, b + len / 2, tile - 0.002, 0.006, len - 0.002, 'weave ' + color)
    }
}
function glass(q, w, h) {
  q.box(0, h / 2, 0, w, h, 0.017, 'glass #b7cad6')
  q.box(0, -0.154, 0, w, 0.332, 0.158, metal)
  for (const y of [0.065, h - 0.562, h - 0.052]) q.box(0, y, 0, w, 0.064, 0.098, metal)
  const count = Math.ceil(w / 1.263)
  sequence(-w / 2, w / 2, count + 1, (x) => {
    q.box(x, h / 2, 0, 0.047, h, 0.102, metal)
    for (const side of [-1, 1]) q.box(x, h / 2, side * 0.052, 0.034, h, 0.027, 'metal #8f9495')
  })
  if (w > 8) {
    // Paired exposed columns with light grey fascia panels between.
    // The rails on the landing behind these windows remain visible.
    for (const s of [-1, 1]) {
      const col = (s * w) / 6
      q.box(col, h / 2 - 0.147, 0, 0.144, h + 0.32, 0.161, metal)
      for (const face of [-1, 1]) q.box(col, h / 2 - 0.147, face * 0.091, 0.088, h + 0.32, 0.024, pier)
    }
    for (const face of [-1, 1]) q.box(0, -0.159, face * 0.084, w, 0.253, 0.01, 'metal #989da0')
    for (const s of [-1, 1]) {
      const seg = w / 8
      for (const u of [2.5, 3.5]) q.box(s * u * seg, h / 2, 0, 0.037, h, 0.102, 'metal #828784')
    }
  }
  q.block(0, 0, w, 0.115, h, 0, -0.31, 'rail')
}
// Two pairs of wood panels bookend the study tables. Use a solid
// return behind each pair since the photographs do not show the inside.
function storage(q, depth, width, h, screen) {
  const wood = 'oak #a3623b'
  const frame = 'metal #484747'
  const w = 2.312
  const cx = 1.341
  q.box(width / 2, h / 2, -depth / 2, width, h, depth, 'plaster #e6e3d7')
  q.block(width / 2, -depth / 2 + 0.019, width, depth + 0.038, h)
  q.box(width / 2, 0.05, 0.006, width, 0.1, 0.012, pier)
  q.box(cx, 1.083, 0.016, w + 0.069, 2.166, 0.033, frame)
  for (const side of [-1, 1]) {
    q.box(cx + (side * w) / 4, 1.087, 0.031, w / 2 - 0.004, 2.097, 0.034, wood)
    for (const y of [0.234, 1.124, 1.96]) {
      q.cyl(cx + (side * w) / 2, y, 0.048, 0.019, 0.109, steel)
      q.box(cx + side * (w / 2 - 0.019), y, 0.05, 0.026, 0.098, 0.004, steel)
    }
  }
  q.cylinder(cx + 0.094, 1.032, 0.065, 0.076, 0.039, 0.076, steel, 0, half)
  q.rod([cx + 0.094, 1.032, 0.085], [cx + 0.21, 1.032, 0.085], 0.024, steel)
  if (screen) {
    q.box(cx, 1.588, 0.086, 1.593, 0.919, 0.029, '#4a494a')
    q.box(cx, 1.59, 0.102, 1.556, 0.884, 0.007, '#deded8')
    q.cylinder(cx, 2.072, 0.087, 0.067, 1.681, 0.067, ink, half, half)
  }
}

function studySoffit(f) {
  // The reverse panorama and the café view both show the desk
  // and the wood doors beneath a continuous pale soffit.
  // End the return just beyond the doors, below the clerestory.
  const bottom = 2.561,
    depth = 3.319,
    top = f.room.up.rise
  const s = f.at(bay, 0, half)
  const w = 2 * south
  s.box(0, (top + bottom) / 2, depth / 2, w, top - bottom, depth, pale)
  s.block(0, depth / 2, w, depth, top, 0, bottom, 'soffit')

  storage(f.at(bay, -3.541), 2.098, depth, bottom, false)
  storage(f.at(bay + depth, 4.146, Math.PI), 1.493, depth, bottom, true)
  for (const z of [0.462, depth - 0.391])
    for (const x of [-3.234, -1.161, 1.161, 3.234]) {
      s.cyl(x, bottom - 0.003, z, 0.147, 0.012, metal)
      s.cyl(x, bottom - 0.012, z, 0.128, 0.015, warm)
      s.light(x, bottom - 0.044, z, 1.807, 0.403)
    }
  // The louver frames and the light trough end at the gallery deck.
  // Place their extremities relative to the slab so a change in the
  // fitted rise cannot push them through the upper landing.
  const rail = top - 0.166
  s.box(0, rail - 0.093, depth + 0.026, w, 0.186, 0.076, metal)
  for (const h of [rail - 0.18, rail]) s.box(0, h, depth + 0.005, w, 0.027, 0.203, pier)
  // The light brackets above this steel return are on the gallery side.
  s.box(0, rail + 0.084, depth + 0.027, w, 0.167, 0.081, 'plaster #e7dfce')
  // Each fascia below the short sides of the gallery is continuous
  // with the boxed edge above, with inset grilles over the aisles.
  const left = bay + depth
  const vent = top - 0.33
  const edge = vent - 0.131
  for (const side of [-1, 1]) {
    const beam = f.at((left + east) / 2, side * (south - 0.033))
    const span = east - left
    beam.box(0, (top + edge) / 2, 0, span, top - edge, 0.242, pale)
    beam.block(0, 0, span, 0.242, top, 0, edge, 'soffit')
    beam.box(0, top - 0.106, 0, span, 0.205, 0.282, metal)
    for (const h of [top - 0.201, top - 0.015]) beam.box(0, h, 0, span, 0.027, 0.367, pier)
    beam.box(0, vent, 0, 1.611, 0.243, 0.289, pale)
    for (const k of [-1, 1]) {
      const u = k * (span / 4 + 0.394)
      beam.box(u, vent, 0, span / 2 - 0.868, 0.217, 0.261, '#545450')
      for (let j = -2; j <= 2; j++) beam.box(u, vent + j * 0.038, 0, span / 2 - 0.891, 0.012, 0.277, metal)
    }
  }
}
export function library(f, w, d, H) {
  hubStair(f)
  squares(f.at(-libraryOverhang / 2, 0), w + libraryOverhang, d, true)
  // Glazed bay overlooking the dining pavilion. The long reading
  // aisle and the opposite glazed stair enclosure are parallel.
  readingTables(f.at(bay + 1.277, 0))
  studySoffit(f)
  for (let i = 0; i < 4; i++)
    for (const sign of [-1, 1]) {
      // Four transverse pairs. Behind the fourth row the taller
      // surface in P0113 is the angled return of the desk.
      const z = 2.085 + (i - 3) * 1.495
      const width = 2.743
      readingStack(f.at(-2.714 + sign * (0.51 + width * 0.5), z), i, sign, width)
    }
  glass(f.at(east, 0, -half), south - north, f.room.up.rise)
  for (const s of [-1, 1]) {
    for (const x of [-5.741, -3.758, -1.722, 0.215, 2.194, 4.19, 6.199]) spot(f, x, s * 5.037, H, 0.763)
    for (const x of [1.759, 3.583, 5.976]) spot(f, x, s * 3.604, H)
    f.light(-4.554, f.room.up.rise - 0.106, s * 1.99, 3.664, 1.044)
  }
  f.target(-2.658, 5.404, Math.PI - 0.005, 0.049)
}
export function gallery(f, w, d, H) {
  const west = clerestoryWest
  hubStair(f)
  f.block((west + east) / 2, 0, east - west, south - north, 1.161, 0, 0, 'void')
  const wallFace = west + 0.103
  const overlook = 1.516
  const span = east - wallFace - overlook,
    cx = (wallFace + east - overlook) / 2
  glass(f.at(east, 0, -half), south - north, H)
  for (const s of [-1, 1]) {
    // Plaster spandrels on the short sides, with a wash of indirect
    // light along the shelf on the library side.
    const g = f.at(cx, s * south, s > 0 ? Math.PI : 0)
    // At the end of the short wall the photograph looks between the
    // glazing and the ceiling beam into the perpendicular passage.
    const guard = f.at(east - overlook / 2, s * south)
    guard.box(0, -0.167, 0, overlook, 0.318, 0.213, metal)
    guard.box(0, 0.499, 0, overlook, 0.998, 0.016, 'glass #c9e0df')
    guard.box(0, 1.022, 0, overlook, 0.051, 0.053, 'metal #afb4ad')
    guard.box(0, 0.038, 0, overlook, 0.076, 0.097, pier)
    guard.box(0, H - 0.167, 0, overlook, 0.334, 0.179, metal)
    for (const k of [-1, 1]) guard.box(k * (overlook / 2 - 0.021), 0.514, 0, 0.039, 1.025, 0.046, steel)
    guard.block(0, 0, overlook, 0.164, 1.055, 0, -0.314, 'rail')
    g.box(0, (H - 0.031) / 2, 0, span, H + 0.031, 0.158, 'plaster #f0ede2')
    g.box(0, -0.163, 0, span, 0.336, 0.221, metal)
    g.box(0, -0.341, 0.018, span, 0.039, 0.309, pier)
    g.box(0, 0.092, 0.138, span, 0.105, 0.19, 'plaster #e6dfce')
    g.box(0, 0.067, 0.259, span, 0.04, 0.084, steel)
    g.box(0, 0.04, 0.27, span, 0.018, 0.057, warm)
    g.block(0, 0, span, 0.172, H, 0, -0.294, 'rail')
    for (const x of [-1.835, 1.835]) {
      for (let j = -5; j <= 5; j++) g.box(x + 0.094 * j, -0.199, 0.114, 0.042, 0.118, 0.033, '#1e272c')
      g.light(x, 0.015, 0.277, 3.439, 0.816)
    }
    lineLight(f.at((west + 5.46) / 2, s * 4.992), 5.46 - west - 0.86, H, 0.151)
    for (const x of [1.726, 3.757, 5.878]) spot(f, x, s * 2.941, H)
  }
  // The dark paired beams along the high ceiling turn at the ends.
  for (const [x, s] of [
    [west + 0.328, 1],
    [east - 1.755, -1],
  ]) {
    f.box(x, H - 0.197, 0, 0.085, 0.387, 2 * south, metal)
    for (const drop of [0.043, 0.367]) f.box(x, H - drop, 0, 0.222, 0.042, 2 * south, pier)
    f.box(x + s * 0.112, H - 0.082, 0, 0.125, 0.093, 2 * south, 'plaster #e4e4db')
  }
  for (const s of [-1, 1]) f.box(east - 0.852, H - 0.277, s * (south - 0.046), 1.72, 0.22, 0.135, metal)
  const side = f.at(west, 0, half)
  const { base, head, bars } = libraryClerestory
  const y = (base + head) / 2 - studentLevels[3]
  for (const x of bars) {
    const broad = Math.abs(x) < 0.01 || Math.abs(x) > 2
    side.box(x, y, 0, broad ? 0.106 : 0.056, head - base, 0.209, 'metal #c6c7bf')
    side.box(x, y, -0.067, 0.015, head - base, 0.083, 'metal #838a8e')
    if (broad) side.box(x, y, 0.091, 0.096, head - base, 0.135, 'metal #d2d4cb')
  }
  // Above the shelf, short standoffs support a slender continuous
  // light. The dark channel underneath belongs to the lower soffit.
  side.box(0, 0.375, 0.137, 8.722, 0.799, 0.078, 'plaster #f3f0e6')
  for (let j = -3; j <= 3; j++) {
    const x = j * 1.337
    side.box(x, 0.361, 0.186, 0.105, 0.169, 0.037, 'metal #b5b7ac')
    side.box(x, 0.363, 0.321, 0.016, 0.02, 0.262, 'metal #a0a398')
    side.box(x, 0.363, 0.457, 1.243, 0.033, 0.045, pier)
    side.box(x, 0.361, 0.468, 1.222, 0.032, 0.051, 'glow #fffde5')
    side.light(x, 0.339, 0.493, 1.85, 0.828, '#ffe7ae')
  }
  // Both rows sit between the flanges of the high steel beams.
  for (const x of [-5.237, -1.43]) for (const z of [-3.548, -1.186, 1.186, 3.548]) spot(f, x, z, H)
  // The two globes line up just off the centre of the stack aisle.
  // Both are seen from below in P0113, in front of the upper spandrel.
  pendants(f.at(-3.223, -0.8135, half), H, 0.756, 5.507, 2)
  f.target(1.584, 3.778, -half - 0.734, 0.284)
}
export function libraryAnnex(f, w, d, H) {
  const n = f.room.id.startsWith('n')
  squares(f, w, d)
  const q = f.at(0, 0, n ? 0 : Math.PI)
  // The library photographs show rectangular recessed panels between
  // T-bars over the outer ends, with a different ceiling by the stair.
  const sx = w / 10,
    sz = d / 8
  for (let i = 1; i < 10; i++) q.box((i - 5) * sx, H - 0.007, 0, 0.019, 0.014, d, 'metal #c8c7c0')
  for (let j = 1; j < 8; j++) q.box(0, H - 0.009, (j - 4) * sz, w, 0.012, 0.019, 'metal #c8c7c0')
  for (const i of [1, 4, 8])
    for (const j of [0, 2, 4, 6]) {
      const p = q.at((i - 4.5) * sx, (j - 3.5) * sz)
      p.box(0, H - 0.015, 0, sx - 0.014, 0.032, sz - 0.014, 'metal #bdc1bf')
      p.box(0, H - 0.035, 0, sx - 0.069, 0.013, sz - 0.07, 'glow #fff9e6')
      p.light(0, H - 0.064, 0, 2.631, 0.789)
    }
  if (n) referenceDesk(q, w, d)
  else studyArea(q, w, d)
}
