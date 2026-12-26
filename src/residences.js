import { northAxis, drawNorthStair } from './path-stairs.js'
import { treadFinish } from './pavement-finish.js'
import { studentTower } from './student-tower.js'
import { courtEnd } from './court-ends.js'
import { wingPlan, wingWindows } from './wing-bays.js'
import { loungeProfile, loungeHeight } from './roofs.js'
import { switchbacks } from './terraces.js'
import { frame, colors as C, range, span } from './construction.js'
import { blocks, loungeSides, diningFront, diningLights } from './layout.js'
import { random } from './campus.js'

const pale = '#ebdfc6',
  base = '#d9b983',
  band = '#996e49',
  trim = '#c7c6b7'
const metal = '#687372',
  blue = '#536e79',
  olive = '#889574'
export function residences(art) {
  const { wall, box, bar, face, part, shed, grade } = frame(art)
  const { glass, simple, buffBrick, flush } = art
  drawNorthStair(frame(art, northAxis))
  const rnd = random(220)
  const tint = () => ['#4f7680', '#799198', '#485e62', '#526f79', '#3e5762'][Math.floor(rnd() * 5)]

  // The two occupied wings are on the high terrace. A curtain wall at the
  // head of that court connects to the tower on the much lower lawn.
  const front = blocks.student.x + blocks.student.w / 2
  const top = (x, z) => Math.max(225.72 + 0.08591 * x, 222.73 + 0.0848 * Math.abs(z))
  shed(-23.65, front, -25.52, 25.58, 204.98, top, pale)
  box(-23.65, front + 0.026, -25.55, 25.61, 205.27, 213.28, base, buffBrick)
  const east = wall('x+', front)
  for (const s of [-1, 1]) {
    const end = 22.31 * s
    east.panel(s * 15.52, 20.06, 224.04, 224.92, 0.21, C.zinc)
    east.panel(s * 15.52, 20.1, 216.88, 217.01, 0.094, '#cfbb98')
    east.panel(s * 15.52, 20.1, 213.12, 213.32, 0.119, '#c8ad8a')
    for (const y of [207.84, 208.91, 209.98, 211.05, 212.12])
      east.panel(s * 15.55, 20.1, y, y + 0.057, 0.066, band)
    // Four regular bays, then the projecting double-height study window.
    east.pane(s * 6.48, 1.74, 213.49, 224.22, {
      columns: 2,
      rows: 6,
      trim: metal,
      frame: 0.052,
      tint: blue,
    })
    for (const offset of [9.13, 12.51, 15.88, 19.25]) {
      const t = offset * s
      east.panel(t, 1.59, 217.17, 224.19, 0.081, olive)
      ;[214.13, 217.93, 221.74].forEach((y, i) => {
        east.pane(t, i ? 1.35 : 1.12, y, y + (i ? 1.94 : 1.89), {
          tint: tint(),
          trim,
          offset: i ? 0.08 : 0,
          rails: [y + 1.41],
          frame: 0.068,
        })
        if (i) {
          east.panel(t, 1.48, y - 0.3, y - 0.15, 0.118, '#71876d', simple, 0.066)
          east.panel(t, 1.45, y + 2.02, y + 2.13, 0.14, C.cap, simple, 0.056)
        }
      })
    }
    east.pane(end, 3.22, 213.52, 216.58, { columns: 4, trim: C.graphite, tint: '#6b8889', rails: [215.56] })
    east.panel(end, 3.82, 216.96, 224.15, 1.48, metal)
    east.pane(end, 3.69, 217.09, 224.04, {
      columns: 4,
      rails: [218.02, 220.29, 220.75, 222.98, 223.56],
      tint: blue,
      trim,
      offset: 1.495,
    })
    for (const dir of [-1, 1]) {
      const out = wall(dir > 0 ? 'z+' : 'z-', end + 1.91 * dir)
      out.pane(front + 0.774, 1.38, 217.04, 224.1, {
        columns: 2,
        rows: 2,
        sill: false,
        trim,
        rails: [218.02, 220.3, 222.98],
      })
    }
    for (const y of [216.88, 220.54, 224.09]) {
      east.panel(end, 3.94, y - 0.115, y + 0.098, 1.62, y === 220.54 ? metal : trim)
    }
    east.shade(end, 4.18, 224.16, 2.27, metal)
    east.panel(end, 4.04, 216.89, 217.02, 1.79, '#777e77')
    for (const j of [-1, 1]) east.panel(end + j * 1.83, 0.139, 216.89, 224.35, 0.22, '#dadcd6', simple, 1.6)
    bar([front + 0.13, s * 24.95, 211.62], [front + 0.13, s * 24.95, 224.74], 0.122, metal, 'cyl')
  }
  flush(null, 'student-center')

  studentTower(art, { pale, base, band })
  flush(null, 'student-tower')

  switchbacks(frame(art), treadFinish)
  // Folded retaining walls frame the two inclined exterior runs. Heights
  // come from transverse point-cloud sections at the ends and the turn.
  for (const s of [-1, 1]) {
    for (const [x, z0, level, stop] of [
      [-7.21, 8.16 * s, 214.31, 211.24],
      [-5.05, 7.79 * s, 208.16, 211.19],
    ]) {
      const z1 = 17.61 * s,
        z2 = 20.83 * s
      if (x < -6) {
        box(
          x - 0.175,
          x + 0.175,
          Math.min(5.43 * s, z0),
          Math.max(5.43 * s, z0),
          205.37,
          214.31,
          base,
          buffBrick,
        )
        bar([x, 5.43 * s, 214.31], [x, z0, 214.31], 0.36, C.trim)
      } else {
        box(x - 0.175, -2.94, 7.86 * s - 0.142, 7.86 * s + 0.142, 205.34, 207.21, base, buffBrick)
        box(x - 0.175, -2.93, 7.86 * s - 0.152, 7.86 * s + 0.152, 207.21, 207.32, C.trim)
      }
      for (const delta of [-0.175, 0.175]) {
        const k = x + delta
        face(
          [
            [k, z0, 205.47],
            [k, z1, 205.47],
            [k, z1, stop],
            [k, z0, level],
          ],
          base,
          buffBrick,
        )
      }
      if (x > -6)
        box(x - 0.175, x + 0.175, Math.min(z1, z2), Math.max(z1, z2), 205.37, stop, base, buffBrick)
      for (const off of [-0.149, 0, 0.149])
        bar([x + off, z0, level], [x + off, z1, stop], 0.152, C.limestone)
      if (x > -6) bar([x, z1, stop], [x, z2, stop], 0.36, C.trim)
      else
        face(
          [
            [x - 0.175, z1, 209.98],
            [x + 0.175, z1, 209.98],
            [x + 0.175, z1, stop],
            [x - 0.175, z1, stop],
          ],
          base,
          buffBrick,
        )
    }
    if (s < 0) {
      // Through the Shrub Slope the horizontal guard is visible above a
      // dark steel band at the end of the 210.13 m turning platform.
      const iron = '#4c504f'
      box(-9.58, -4.88, -20.91, -20.812, 209.819, 210.13, iron)
      for (let i = 0; i <= 5; i++) {
        const x = -9.52 + 0.89 * i
        box(x - 0.034, x + 0.034, -20.883, -20.802, 210.08, 211.19, iron)
      }
      for (let i = 0; i <= 8; i++) {
        const h = 210.216 + i * 0.122
        box(-9.56, -5.04, -20.882, -20.846, h, h + (i === 8 ? 0.049 : 0.023), iron)
      }
    } else {
      box(-9.58, -4.88, 20.85 * s - 0.15, 20.85 * s + 0.15, 205.5, 211.27, base, buffBrick)
      box(-9.62, -4.74, 20.85 * s - 0.23, 20.85 * s + 0.23, 211.23, 211.36, C.trim)
    }
    // Low coping just inside the planted border.
    const a = Math.min(7.82 * s, 20.82 * s),
      b = Math.max(7.82 * s, 20.82 * s)
    for (let z = a; z < b - 0.25; z += 0.59) {
      const y = grade(-2.96, z)
      // Keep the top on the planted bank and carry the face down to
      // the paved return. The two grades separate at the stair head.
      part(-2.96, z + 0.295, y - 0.522, 0.36, 0.59, 1.2, '#bea98c', treadFinish)
      part(-2.96, z + 0.295, y + 0.118, 0.386, 0.584, 0.08, '#cfbfaa', treadFinish)
    }
  }
  flush()

  for (const sign of [-1, 1]) {
    const pair = sign === 1 ? [blocks.south, blocks.southFront] : [blocks.north, blocks.northFront]
    courtEnd(art, sign)
    for (const [index, block] of pair.entries()) {
      const zMin = block.z - block.d / 2,
        zMax = block.z + block.d / 2
      const a = block.x - block.w / 2,
        b = block.x + block.w / 2
      shed(a, b, zMin, zMax, 205.12, (_, z) => 222.697 + 0.0848 * Math.abs(z), pale)
      box(a - 0.025, b, zMin - 0.018, zMax + 0.018, 204.24, 213.36, base, buffBrick)
      for (const outward of [true, false]) {
        const high = sign > 0 === outward
        const side = wall(high ? 'z+' : 'z-', high ? zMax : zMin)
        side.panel(block.x, block.w, 213.22, 213.47, 0.118, trim)
        side.panel(block.x, block.w, 216.83, 216.96, 0.086, '#c6ae86')
        // Carry the bedroom bays and end lounge glazing around the
        // staggered bars. The short pane on the western return sits
        // forward of the brick face, on the pier drawn in court-ends.
        const line = high ? zMax : zMin
        const eave = sign < 0 ? (outward ? 27.18 : 11.17) : outward ? 27.34 : 11.33
        const projection = Math.abs(Math.abs(line) - eave) - 0.1
        const topBand = 222.697 + Math.abs(line) * 0.0848 - 0.048
        const bays = [1, 2, 3].map((level) => wingWindows(index === 1, outward, level))
        side.panel(block.x, block.w, 213.47, topBand - 1.51, 0.017, pale, buffBrick)
        side.panel(block.x, block.w, topBand - 1.51, topBand, 0.086, outward ? '#727b7b' : '#8b4a38')
        if (!outward) {
          const start = index ? a : wingPlan.loungeEnd
          for (let x = start + 0.12; x < b; x += 0.336)
            side.panel(x, 0.029, topBand - 1.49, topBand, 0.098, '#753e34')
        }
        const corner = sign < 0 ? 13.073 : 13.2
        const setback = Math.abs(line) - corner
        for (const [n, bay] of bays[0].entries()) {
          const { x, lounge, narrow } = bay
          const width = bays[1][n].width
          const face = narrow ? setback + 0.031 : 0.143
          if (lounge) {
            const head = narrow ? 223.127 : 223.421
            side.panel(x, width + 0.072, 213.171, head, face - 0.014, metal)
            if (narrow)
              side.panel(wingPlan.west + 1.241, 0.638, 213.164, 223.216, setback + 0.025, base, buffBrick)
          } else {
            side.panel(x, width + 0.188, 217.156, topBand - 0.047, 0.116, olive)
            if (!outward || n % 2 === 1) {
              const prev = bays[1][n - 1]
              const rib = prev ? (prev.x + prev.width / 2 + x - width / 2) / 2 : x - 1.783
              side.panel(rib, 0.079, 213.28, topBand, 0.2, C.zinc)
              const k = 222.843 + 0.08484 * eave - 0.212
              bar([...side.uv(rib, 0.096), k - 1.9], [...side.uv(rib, projection), k], 0.07, metal)
            }
          }
          for (const row of bays) {
            const pane = row[n]
            side.pane(pane.x, pane.width, pane.low, pane.high, {
              offset: lounge || row !== bays[0] ? face : 0.036,
              rails: pane.rails,
              columns: pane.columns,
              tint: lounge ? '#567278' : tint(),
              trim: lounge ? '#82908f' : trim,
              frame: lounge ? 0.074 : 0.06,
              sill: !lounge,
            })
          }
        }
      }
    }
    flush(null, sign < 0 ? 'north-wing' : 'south-wing')
  }
  // Narrow windows and a dark band where each wing meets the lounge.
  const rear = wall('x-', -23.65)
  for (const s of [-1, 1]) {
    rear.panel(s * 8.98, 6.41, 220.93, 223.57, 0.077, '#596064')
    for (const t of [6.62, 8.92, 11.1]) {
      for (const y of [213.91, 217.67])
        rear.pane(s * t, 0.82, y, y + 2.64, { rows: 2, tint: blue, trim, frame: 0.053 })
    }
    for (const u of [6.86, 11.02]) bar([-23.79, s * 8.92, 220.87], [-23.79, s * u, 223.46], 0.078, C.zinc)
    rear.panel(s * 8.92, 0.082, 213.12, 221.07, 0.19, trim)
  }
  const lounge = wall('x-', diningFront.x)
  lounge.panel(diningFront.center, diningFront.width, 212.44, 221.92, 0.025, '#5b6869', glass)
  lounge.pane(diningFront.center, diningFront.width - 0.08, 213.15, 221.61, {
    columns: diningLights.length,
    rails: [215.77, 216.32],
    tint: '#516e71',
    trim: metal,
    sill: false,
    offset: 0.036,
  })
  for (const { z, rails } of diningLights)
    for (const rail of rails)
      lounge.panel(z, diningFront.width / 12, 213.2 + rail, 213.24 + rail, 0.086, metal, simple, 0.069)
  lounge.panel(diningFront.center, 15.78, 212.89, 213.16, 0.25, '#aea38c')
  for (const z of diningFront.doors) {
    lounge.door(z, diningFront.clear, 213.15, 3.1, 0.19)
    lounge.panel(z, diningFront.clear + 0.17, 212.99, 213.15, 0.47, C.cap)
  }
  for (const axis of loungeSides) {
    const F = frame(art, axis)
    const side = F.wall(axis.sign === 1 ? 'z+' : 'z-', 0)
    const a = -axis.w / 2,
      b = axis.w / 2
    const height = (t) => loungeHeight(axis.x + t * Math.cos(axis.a)) - 0.118
    const cuts = [
      a,
      ...loungeProfile.map(([x]) => (x - axis.x) / Math.cos(axis.a)).filter((t) => t > a && t < b),
      b,
    ]
    for (let j = 1; j < cuts.length; j++) {
      const u = cuts[j - 1],
        v = cuts[j]
      F.face(
        [
          [u, 0, 212.44],
          [v, 0, 212.44],
          [v, 0, height(v)],
          [u, 0, height(u)],
        ],
        '#5b6869',
        glass,
      )
    }
    range(a, b, 9, (t) =>
      side.pane(t, 1.92, 213.3, Math.min(height(t - 0.953), height(t + 0.953)) - 0.126, {
        columns: 2,
        rows: 3,
        trim: metal,
        sill: false,
      }),
    )
    for (const t of [a + 0.28, -2.3, 3.67]) side.panel(t, 0.22, 213.22, height(t), 0.204, '#cfbf9f')
  }
  // The window wall disappears for the indoor camera. The canopy and
  // solar fins are freestanding and remain visible beyond the glazing.
  flush(null, 'cafe')
  for (let j = 0; j <= 9; j++) {
    const y = 216.38 + j * 0.515
    lounge.panel(0.045, 15.94, y, y + 0.061, 0.43, j === 0 || j === 9 ? metal : '#797c72')
  }
  // Shallow shade above the horizontal blades, with slender outriggers.
  lounge.panel(0.045, 16.32, 221.54, 221.68, 1.36, '#4f5150')
  span(-7.83, 7.91, 6, (z) => {
    bar([-41.66, z, 220.35], [-42.71, z, 221.56], 0.064, metal)
    lounge.panel(z, 0.097, 221.46, 221.67, 1.34, metal)
  })
  for (const z of diningFront.posts) lounge.panel(z, 0.143, 213.32, 221.86, 0.25, metal)
  flush(null, 'cafe-shades')
}
