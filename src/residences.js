import { northAxis, drawNorthStair } from './path-stairs.js'
import { treadFinish } from './pavement-finish.js'
import { studentTower } from './student-tower.js'
import { courtEnd } from './court-ends.js'
import { wingPlan, wingWindows } from './wing-bays.js'
import { diningPavilion } from './dining-pavilion.js'
import { switchbacks } from './terraces.js'
import { frame, colors as C } from './construction.js'
import { blocks } from './layout.js'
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
  const { simple, buffBrick, flush } = art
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
  // The school library photograph looks along this clerestory over
  // the dining pavilion. Its lower edge clears the sloping roof.
  rear.panel(0, 11.596, 220.385, 223.581, 0.071, '#555957')
  rear.pane(0, 8.515, 221.624, 223.331, {
    columns: 7,
    frame: 0.065,
    offset: 0.117,
    trim: '#898e8e',
    tint: '#496072',
    sill: false,
  })
  for (const h of [221.577, 223.345]) rear.panel(0, 8.678, h, h + 0.055, 0.186, '#858988')
  for (const s of [-1, 1]) {
    rear.panel(s * 8.98, 6.41, 220.93, 223.62, 0.077, '#596064')
    // The return visible behind the patio has a dark band at the
    // eave, interrupted by the two high lights on either side of
    // the rectangular downpipe.
    for (let k = 0; k < 16; k++)
      rear.panel(s * 8.98, 6.41, 220.92 + k * 0.162, 220.95 + k * 0.162, 0.132, '#48524f')
    for (const t of [6.62, 11.1]) {
      rear.panel(s * t, 1.485, 220.887, 223.5, 0.161, olive)
      rear.pane(s * t, 1.342, 220.945, 222.94, {
        offset: 0.186,
        tint: '#426377',
        trim,
        frame: 0.057,
        sill: false,
      })
    }
    rear.panel(s * 8.92, 0.953, 213.143, 220.961, 0.051, '#ad8054', buffBrick)
    for (const t of [6.62, 8.92, 11.1]) {
      for (const y of [213.91, 217.67]) {
        for (const base of [y - 0.169, y + 2.621]) {
          rear.panel(s * t, 0.872, base, base + 0.184, 0.089, '#9d7250')
          for (let k = -3; k <= 3; k++)
            rear.panel(s * t + k * 0.114, 0.107, base, base + 0.181, 0.096, k % 2 ? '#b48759' : '#ac7f55')
        }
        rear.pane(s * t, 0.82, y, y + 2.64, {
          rails: [y + 0.894],
          tint: blue,
          trim,
          frame: 0.049,
          offset: 0.072,
        })
      }
    }
    for (const turn of [-1, 1]) {
      const z = s * (8.92 + 0.519 * turn)
      const end = s * (turn < 0 ? 7.407 : 10.306)
      const silver = '#bcc4c1'
      bar([-23.869, z, 213.091], [-23.869, z, 221.241], 0.1, silver, 'cyl')
      bar([-23.869, z, 221.241], [-23.869, end, 223.343], 0.1, silver, 'cyl')
      bar([-23.869, end, 223.343], [-23.869, end, 223.556], 0.1, silver, 'cyl')
      for (const h of [213.419, 215.643, 217.864, 220.354])
        rear.panel(z, 0.135, h, h + 0.036, 0.268, '#959e97')
    }
  }
  flush(null, 'student-center')
  diningPavilion(art)
  flush(null, 'cafe-shades')
}
