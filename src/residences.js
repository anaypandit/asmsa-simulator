import { northAxis, drawNorthStair } from './path-stairs.js'
import { treadFinish } from './pavement-finish.js'
import { studentTower } from './student-tower.js'
import { courtEnd } from './court-ends.js'
import {
  libraryClerestory,
  bedroomWindow,
  entryWindow,
  entryBays,
  studyProjection,
  studyWindow,
  cornerLight,
  wingPlan,
  wingWindows,
} from './wing-bays.js'
import { diningPavilion } from './dining-pavilion.js'
import { switchbacks } from './terraces.js'
import { frame, colors as C } from './construction.js'
import { blocks, wingFootprint } from './layout.js'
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

  function suiteGlass(side, t, opening, split, offset, front = false) {
    const { width, low, high, rails } = opening
    const end = rails.length === 0 || high - low < 1.79
    side.pane(t, width, low, high, {
      tint: tint(),
      trim,
      offset,
      rails: end ? [] : rails,
      frame: 0.051,
      sill: !front,
    })
    if (front) side.panel(t, width + 0.053, low - 0.044, low, 0.106, trim, simple, offset + 0.01)
    // Most windows have a narrow, uninterrupted vertical light next
    // to an operable sash. Only the high return crosses both lights.
    const top = !end ? rails[0] - 0.021 : high - 0.022
    side.panel(t + split, 0.042, low + 0.024, top, 0.072, trim, simple, offset + 0.041)
    if (end && rails.length) {
      const run = width / 2 + Math.abs(split)
      side.panel(
        t - (Math.sign(split) * (width - run)) / 2,
        run,
        rails[0] - 0.023,
        rails[0] + 0.023,
        0.069,
        trim,
        simple,
        offset + 0.04,
      )
    }
  }

  // The two occupied wings are on the high terrace. A curtain wall at the
  // head of that court connects to the tower on the much lower lawn.
  const front = blocks.student.x + blocks.student.w / 2
  const top = (x, z) => Math.max(225.72 + 0.08591 * x, 222.73 + 0.0848 * Math.abs(z))
  const high = libraryClerestory
  const { end, ledge } = high
  shed(wingPlan.east, front, -25.52, -end, 204.98, top, pale)
  shed(high.x, front, -end, end, 204.98, top, pale)
  shed(wingPlan.east, front, end, 25.58, 204.98, top, pale)
  box(wingPlan.east, high.x, -end, end, 204.98, ledge - 0.094, pale)
  // Close the gap between the end of the shallow roof and the flashing.
  box(-23.88, wingPlan.east + 0.014, -6.086, 6.317, 220.294, 220.521, '#535756')
  box(wingPlan.east - 0.02, high.x + 0.02, -end, end, ledge - 0.24, ledge, '#656c70')
  box(-23.65, front + 0.026, -25.55, 25.61, 205.27, 213.28, base, buffBrick)
  const east = wall('x+', front)
  for (const s of [-1, 1]) {
    const end = studyProjection.z * s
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
    // The panorama shows four narrow window strips separated by fine,
    // horizontal ribs on the top floor. The lowest lites have green
    // infill below the sill. The upper pair share a recessed back panel.
    for (const [j, offset] of entryBays.entries()) {
      const t = offset * s
      east.panel(t, 1.32, 217.365, 223.272, 0.074, olive)
      east.panel(t, 1.28, 213.375, 214.191, 0.072, olive)
      for (const [n, lo, hi] of [
        [1, 213.367, 215.706],
        [2, 217.368, 223.282],
      ]) {
        for (const dir of [-1, 1]) east.panel(t + dir * 0.65, 0.038, lo, hi, 0.081, trim, simple, 0.093)
        east.panel(t, 1.328, lo - 0.035, lo + 0.036, 0.129, C.cap, simple, 0.098)
        east.panel(t, 1.328, hi - 0.031, hi + 0.031, 0.099, trim, simple, 0.067)
        if (n === 2)
          for (const y of [220.345, 220.481])
            east.panel(t, 1.297, y - 0.022, y + 0.022, 0.08, '#8e9980', simple, 0.074)
      }
      for (let L = 1; L <= 3; L++) suiteGlass(east, t, entryWindow(L), s * 0.226, 0.083, true)
      const right = j < entryBays.length - 1 ? entryBays[j + 1] - 0.644 : 20.413
      const left = offset + 0.644
      const cx = (s * (right + left)) / 2
      east.panel(cx, right - left, 221.055, 223.366, 0.071, '#696d71')
      for (let h = 221.098; h < 223.35; h += 0.124)
        east.panel(cx, right - left, h, h + 0.033, 0.027, '#85898b', simple, 0.072)
    }
    east.pane(end, 3.22, 213.41, 216.38, {
      columns: 4,
      trim: C.graphite,
      tint: '#6b8889',
      rails: [214.17, 215.841],
    })
    // Stacked glazed study nooks share the same dimensions and lights
    // with the plan. The centre pair have high fanlights. The side
    // rails wrap around the returns below them.
    const depth = studyProjection.x - front
    const span = studyProjection.width
    const light = span - 0.094
    east.panel(end, span, 216.98, 223.229, depth - 0.019, metal)
    for (const level of [2, 3]) {
      const { low, high, outer, inner } = studyWindow(level)
      east.pane(end, light, low, high, {
        columns: 4,
        tint: blue,
        trim,
        offset: depth,
        sill: false,
        frame: 0.054,
      })
      east.panel(end, light / 2, inner - 0.025, inner + 0.025, 0.077, trim, simple, depth + 0.043)
      for (const side of [-1, 1]) {
        east.panel(
          end + side * light * 0.375,
          light * 0.25,
          outer - 0.025,
          outer + 0.025,
          0.077,
          trim,
          simple,
          depth + 0.043,
        )
        const out = wall(side > 0 ? 'z+' : 'z-', end + (side * span) / 2)
        out.pane(front + depth / 2, depth - 0.072, low, high, {
          columns: 2,
          sill: false,
          trim,
          tint: blue,
          rails: [outer],
        })
      }
    }
    for (const [low, high] of [
      [216.96, 217.343],
      [220.003, 220.316],
      [223.051, 223.227],
    ]) {
      east.panel(end, span + 0.054, low, high, depth + 0.107, '#a8aeab')
      east.panel(end, span + 0.089, low - 0.022, low + 0.009, depth + 0.122, metal)
    }
    east.shade(end, 4.07, 223.234, 1.89, metal)
    east.panel(end, 4.04, 216.911, 217.03, 1.72, '#777e77')
    for (const j of [-1, 1])
      east.panel(end + j * 0.061, 0.056, 217.043, 223.223, 0.121, '#dadcd6', simple, depth + 0.106)

    // The short return beside the long wing is part of the central
    // volume and has one more window on each of the upper levels.
    const corner = wall(s > 0 ? 'z+' : 'z-', s > 0 ? 25.58 : -25.52)
    corner.panel(cornerLight, 1.311, 217.154, 223.31, 0.104, olive)
    for (const L of [2, 3]) suiteGlass(corner, cornerLight, bedroomWindow(L), 0.226, 0.128)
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
      // The return is a real notch in the wall below the continuous
      // roof. Leaving the rectangular backing here blocks the glass.
      const footprint = wingFootprint(block)
      const corner = footprint[0].x - footprint[0].w / 2
      for (const { x, z, w, d } of footprint) {
        const x0 = x - w / 2,
          x1 = x + w / 2,
          z0 = z - d / 2,
          z1 = z + d / 2
        shed(x0, x1, z0, z1, 205.12, (_, z) => 222.697 + 0.0848 * Math.abs(z), pale)
        box(x0 - 0.025, x1, z0 - 0.018, z1 + 0.018, 204.24, 213.36, base, buffBrick)
      }
      for (const outward of [true, false]) {
        const high = sign > 0 === outward
        const side = wall(high ? 'z+' : 'z-', high ? zMax : zMin)
        const begin = outward ? a : corner
        const center = (begin + b) / 2,
          span = b - begin
        side.panel(center, span, 213.22, 213.47, 0.118, trim)
        side.panel(center, span, 216.83, 216.96, 0.086, '#c6ae86')
        const line = high ? zMax : zMin
        const eave = sign < 0 ? (outward ? 27.18 : 11.17) : outward ? 27.34 : 11.33
        const projection = Math.abs(Math.abs(line) - eave) - 0.1
        const topBand = 222.697 + Math.abs(line) * 0.0848 - 0.048
        const bays = [1, 2, 3].map((level) => wingWindows(index === 1, outward, level, sign))
        side.panel(center, span, 213.47, topBand - 1.51, 0.017, pale, buffBrick)
        side.panel(center, span, topBand - 1.51, topBand, 0.086, outward ? '#727b7b' : '#8b4a38')
        if (!outward) {
          const start = index ? a : wingPlan.loungeEnd
          for (let x = start + 0.12; x < b; x += 0.336)
            side.panel(x, 0.029, topBand - 1.49, topBand, 0.098, '#753e34')
        }
        for (const [n, bay] of bays[1].entries()) {
          const { x, lounge, narrow } = bay
          const width = bays[1][n].width
          const paneWall = narrow ? wall(high ? 'z+' : 'z-', sign * bay.recess) : side
          const face = narrow ? 0.038 : 0.143
          if (lounge) {
            const head = narrow ? 223.127 : 223.421
            paneWall.panel(x, width + 0.072, 213.171, head, face - 0.014, metal)
          } else {
            side.panel(x, width + 0.098, 217.156, topBand - 0.047, 0.116, olive)
            side.panel(bays[0][n].x, bays[0][n].width + 0.052, 213.419, 214.087, 0.081, olive)
            for (const j of [-1, 1])
              side.panel(
                x + j * (width / 2 + 0.039),
                0.043,
                217.159,
                topBand - 0.044,
                0.074,
                trim,
                simple,
                0.122,
              )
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
            if (!lounge) {
              suiteGlass(side, pane.x, pane, pane.split, row === bays[0] ? 0.084 : face)
              continue
            }
            paneWall.pane(pane.x, pane.width, pane.low, pane.high, {
              offset: face,
              rails: pane.rails,
              columns: pane.columns,
              tint: '#567278',
              trim: '#82908f',
              frame: 0.074,
              sill: false,
            })
            if (pane.steps) {
              const step = pane.width / pane.columns
              pane.steps.forEach((y, i) =>
                paneWall.panel(
                  pane.x + (i - 1) * step,
                  step,
                  y - 0.029,
                  y + 0.029,
                  0.081,
                  '#82908f',
                  simple,
                  face + 0.039,
                ),
              )
            }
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
  const upper = wall('x-', high.x)
  upper.panel(0, 2 * end, ledge - 0.014, 223.581, 0.071, '#555957')
  upper.pane(0, high.width, high.base, high.head, {
    columns: 1,
    frame: 0.065,
    offset: 0.117,
    trim: '#898e8e',
    tint: '#496072',
    sill: false,
  })
  for (const z of high.bars)
    upper.panel(
      z,
      Math.abs(z) < 0.01 || Math.abs(z) > 2 ? 0.094 : 0.056,
      high.base,
      high.head,
      0.094,
      '#898e8e',
      simple,
      0.156,
    )
  for (const h of [high.base - 0.047, high.head + 0.014])
    upper.panel(0, high.width + 0.163, h, h + 0.055, 0.186, '#858988')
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
        const h = y < 217 ? 2.64 : 2.316
        for (const base of [y - 0.169, y + h - 0.019]) {
          rear.panel(s * t, 0.872, base, base + 0.184, 0.089, '#9d7250')
          for (let k = -3; k <= 3; k++)
            rear.panel(s * t + k * 0.114, 0.107, base, base + 0.181, 0.096, k % 2 ? '#b48759' : '#ac7f55')
        }
        rear.pane(s * t, 0.82, y, y + h, {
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
