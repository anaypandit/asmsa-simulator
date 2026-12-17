import {
  upperLot,
  courtTurn,
  courtAprons,
  courtIsland,
  yard,
  northAsphalt,
  landingApron,
  northLawn,
  northRock,
} from './parking.js'
import {
  forecourt,
  farStreet,
  eastWalk,
  median,
  upperMedian,
  walkEdge,
  lowerVerge,
  turnArrow,
  avenueCurb,
} from './junction.js'
import { serviceApron } from './auditorium.js'
import { formerPaving } from './frontage.js'
import { planted, soilStations } from './plaza-walk.js'
import { entryBeds } from './pine-entry.js'
import { bankGrass, verge, gutter } from './pine-walls.js'
import { district, border } from './valley.js'
import * as T from 'three'
import {
  TAU,
  random,
  trees,
  cars,
  curbCars,
  tables,
  paths,
  roads,
  crossings,
  lots,
  buildings,
} from './campus.js'
import { halfWidth, halfDepth } from './elevation.js'
import { bluffs } from './bluff.js'
import { exposedRock } from './outcrop.js'
import { laneCuts, seligPaving } from './alumni.js'
import {
  laneWalk,
  cedarCuts,
  cedarWalk,
  cedarSidewalk,
  cedarGrass,
  cedarEntries,
  cedarDecks,
} from './cedar-lots.js'
import { terraceWall, academicWell } from './pine-terrace.js'
import { plazaPoint, terrainBed, surface } from './landings.js'
import { cicAxis, world } from './layout.js'
import { landscape, ridges } from './relief.js'
import {
  drives,
  roadWidth,
  cedarLines,
  lowerPavement,
  terraceCurb,
  gravelEdge,
  medianIslands,
  lotApron,
  turnLine,
  channel,
  boulevardGrass,
  warningPads,
  apronEdge,
  lawnPanels,
  mulchBeds,
  hardscape,
  parkingRows,
  rings,
  plazaCentre,
} from './grounds.js'
import { paint, stroke, circle, plot, blur } from './paint.js'

function area(g, line, color) {
  g.beginPath()
  for (const [x, z] of line) g.lineTo(x, z)
  g.closePath()
  g.fillStyle = color
  g.fill()
}
function joints(g, line) {
  let next = 1.04
  for (let j = 1; j < line.length; j++) {
    const [x, z] = line[j - 1],
      [u, v] = line[j]
    const len = Math.hypot(u - x, v - z)
    for (; next < len; next += 2.66) {
      plot(
        g,
        x + ((u - x) * next) / len,
        z + ((v - z) * next) / len,
        -Math.atan2(v - z, u - x),
        0.051,
        line.width - 0.03,
        '#4b443973',
      )
    }
    next -= len
  }
}

// Stroke consecutive portions at the widths shared with the route grid.
function roadStripe(g, index, color, extra = 0, first = 0) {
  const line = roads[index]
  let start = first
  for (let end = first + 1; end < line.length; end++) {
    const w = roadWidth(index, end)
    if (end !== line.length - 1 && w === roadWidth(index, end + 1)) continue
    stroke(g, line.slice(start, end + 1), color, w + extra)
    start = end
  }
}
// Draw the access symbols and the striped aisle in the local parking frame.
function accessPaint(g, width, depth, pitch, count) {
  const ink = '#f6f5ec'
  for (let i = 0; i < count; i++) {
    g.save()
    g.translate(width / 2 - (i + 0.5) * pitch, pitch > 3.77 ? -1.389 : 1.026)
    if (pitch > 3.77) g.rotate(Math.PI)
    plot(g, 0, 0, 0, 1.898, 1.896, '#25659a')
    plot(g, 0, 0, 0, 1.749, 1.752, ink)
    plot(g, 0, 0, 0, 1.585, 1.587, '#27689e')
    circle(g, -0.173, -0.561, 0.13, ink)
    stroke(
      g,
      [
        [-0.187, -0.362],
        [-0.091, 0.107],
        [0.327, 0.107],
        [0.512, 0.5],
        [0.674, 0.44],
      ],
      ink,
      0.13,
    )
    stroke(
      g,
      [
        [-0.116, -0.148],
        [0.216, -0.148],
      ],
      ink,
      0.094,
    )
    g.beginPath()
    g.arc(-0.211, 0.24, 0.381, 0.334, Math.PI * 1.317)
    g.lineWidth = 0.124
    g.stroke()
    g.restore()
  }
  g.save()
  g.translate(width / 2, -depth / 2)
  const side = pitch > 3.77 ? 2.629 : 2.897
  g.beginPath()
  g.rect(0, 0, side, depth)
  g.clip()
  for (let j = -5; j < 6; j++)
    stroke(
      g,
      [
        [0, j * 1.044],
        [side, j * 1.044 + side],
      ],
      ink,
      0.142,
    )
  stroke(
    g,
    [
      [0, 0],
      [side, 0],
      [side, depth],
      [0, depth],
    ],
    ink,
    0.182,
  )
  g.restore()
}

// Both the overview and the perspective ground material use these polygons.
// Only the high-resolution material gets aggregate, joints and painted lines.
export function paving(g, diagram = false) {
  g.lineJoin = g.lineCap = 'round'
  const asphalt = diagram ? '#c3cabc' : '#6a6c6b'
  const stone = diagram ? '#fff9e8' : '#dad3c5'
  const concrete = diagram ? '#f6f0df' : '#d5cbbb'
  for (const [x, z, w, d, a] of lots) plot(g, x, z, a, w, d, diagram ? '#cdd1c2' : '#777774')
  for (const line of drives) stroke(g, line, asphalt, line.width)
  area(g, upperLot, asphalt)
  area(g, northAsphalt, asphalt)
  area(g, northLawn, diagram ? '#b5d395' : '#889a53')
  area(g, northRock, diagram ? '#c4bcae' : '#8a8379')
  if (!diagram) {
    const stone = random(1743)
    g.save()
    g.clip()
    for (let k = 0; k < 5588; k++) {
      const x = -64.513 + stone() * 50
      const z = -54.641 + stone() * 11.38
      const r = 0.048 + 0.158 * stone()
      circle(g, x, z, r, stone() > 0.48 ? '#453c3475' : '#e3dcc8ad')
    }
    g.restore()
  }
  area(g, landingApron, concrete)
  if (!diagram) {
    g.save()
    g.clip()
    for (let i = 1; i <= 5; i++) plot(g, -42.04 + 4.204 * i, -40, 0, 0.047, 16, '#473d3579')
    for (let j = 1; j <= 3; j++) plot(g, -30.08, -46.894 + j * 3.47, 0, 25, 0.048, '#473d3579')
    g.restore()
  }
  for (const deck of cedarDecks) area(g, deck, diagram ? '#cdd1c2' : '#908c87')
  for (const line of bluffs) {
    const toe = line.map((row) => [row[0], row[2]])
    stroke(g, toe, diagram ? '#cdd1c2' : '#908c87', 1.473)
    if (!diagram) {
      stroke(g, toe, '#49483960', 0.637)
      stroke(g, toe, '#352e2e77', 0.423)
    }
  }
  area(g, serviceApron, concrete)
  area(g, yard, diagram ? '#a7ada1' : '#ada594')
  area(g, formerPaving, asphalt)
  area(g, lowerPavement, diagram ? '#c3cabc' : '#626568')
  area(g, gravelEdge, diagram ? '#dad6c2' : '#b7ab98')
  const fill = [
    [-61.499, -5.929],
    [-57.48, -5.89],
    [-55.72, -5.431],
    [-54.966, -4.513],
    [-54.953, 28.247],
    [-60.667, 28.23],
    [-61.629, 21.371],
    [-61.487, 11.383],
    [-61.695, 0.32],
  ].map((p) => world(cicAxis, ...p))
  area(g, fill, diagram ? '#bcb6a3' : '#787068')
  if (!diagram) {
    const rock = random(938)
    g.save()
    g.clip()
    for (let i = 0; i < 2926; i++) {
      const [x, z] = world(cicAxis, -62 + rock() * 7.36, rock() * 35.47 - 6.836)
      circle(g, x, z, 0.083 + rock() * 0.131, rock() > 0.42 ? '#aea8959d' : '#473e348b')
    }
    g.restore()
  }
  stroke(g, terraceCurb, diagram ? stone : '#c2bfb3', 0.341)
  if (!diagram)
    for (const [
      x,
      z,
      count,
      a,
      pitch = 2.83,
      depth = 5.06,
      stop = 0,
      accessible = 0,
      bay = 0,
    ] of parkingRows) {
      g.save()
      g.translate(x, z)
      g.rotate(-a)
      if (accessible) accessPaint(g, pitch * count, depth, pitch, accessible)
      for (let j = 0; j <= count; j++) {
        const u = (j - count * 0.5) * pitch
        plot(g, u, 0, bay, 0.111, depth, stop ? '#d9d8cd' : '#e6e4d3')
        if (stop && j < count) {
          const end = stop * (depth * 0.5 - 0.56)
          const v = end * Math.cos(bay)
          const c = u + pitch * 0.5 + end * Math.sin(bay)
          plot(g, c, v + 0.12, bay, 1.78, 0.25, '#34343488')
          plot(g, c, v, bay, 1.77, 0.205, '#e0dbcc')
        }
      }
      g.restore()
    }
  for (const i of roads.keys()) {
    // Pine, Cedar and Whittington have curbs. Alumni Lane and the
    // entrance to Pine Terrace have different shoulders.
    if (i === 4) continue
    const edge = [2.68, 3.294, 3.16, 0.66][i]
    const first = i === 3 ? 23 : 0
    roadStripe(g, i, stone, edge, first)
    if (!diagram) roadStripe(g, i, '#a29e92', 0.41, first)
  }
  stroke(g, eastWalk, stone, 3.17)
  area(g, forecourt, concrete)
  area(g, farStreet, concrete)
  g.strokeStyle = concrete
  g.lineWidth = 4.47
  g.stroke()
  area(g, channel, stone)
  g.strokeStyle = stone
  g.lineWidth = 2.4
  g.stroke()
  stroke(g, walkEdge, stone, 5.1)
  stroke(g, avenueCurb, stone, 4.506)
  area(g, lowerVerge, diagram ? '#b5d395' : '#839954')
  area(
    g,
    [
      [157.61, -59.346],
      [169.198, -60.08],
      [169.411, -53.89],
      [160.655, -54.553],
    ],
    concrete,
  )
  area(
    g,
    [
      [164.251, -100.58],
      [170.598, -100.85],
      [171.989, -98.135],
      [162.744, -97.74],
    ],
    concrete,
  )
  const grassColor = diagram ? '#b5d395' : '#8d9c52'
  stroke(
    g,
    cedarWalk.map(([x, z]) => [x, z - 0.405]),
    grassColor,
    1.957,
  )
  stroke(g, cedarGrass.slice(0, 9), grassColor, 0.928)
  stroke(g, cedarSidewalk, stone, 1.441)
  if (!diagram) joints(g, Object.assign(cedarSidewalk.slice(), { width: 1.441 }))
  for (const path of seligPaving) area(g, path, concrete)
  for (const deck of laneWalk) area(g, deck, concrete)
  for (const entry of cedarEntries) area(g, entry, diagram ? '#cdd1c2' : '#979287')
  area(g, courtTurn, asphalt)
  area(g, courtIsland, diagram ? '#b5d395' : '#83974d')
  for (const line of courtAprons) area(g, line, concrete)
  for (const [j, line] of hardscape.entries()) {
    area(g, line, concrete)
    if (!diagram && j !== 9) {
      g.save()
      g.clip()
      g.translate(...line[0])
      g.rotate(j >= 7 ? -0.1165 : j === 5 ? -0.524 : 0)
      for (let k = -12; k <= 12; k++) {
        plot(g, k * 3.06, 0, 0, 0.045, 90, '#56483164')
        plot(g, 0, k * 3.06, 0, 90, 0.045, '#56483164')
      }
      g.restore()
    }
  }
  for (const line of [...medianIslands, ...entryBeds]) {
    area(g, line, diagram ? '#ede6d5' : entryBeds.includes(line) ? '#d7ceba' : '#bcb6af')
    g.strokeStyle = stone
    g.lineWidth = 0.263
    g.stroke()
    if (!diagram) {
      g.save()
      g.clip()
      const gravel = random(18)
      const xx = line.map((p) => p[0]),
        zz = line.map((p) => p[1])
      const x = Math.min(...xx),
        z = Math.min(...zz),
        w = Math.max(...xx) - x,
        h = Math.max(...zz) - z
      for (let j = 0; j < w * h * 12; j++)
        circle(
          g,
          x + gravel() * w,
          z + gravel() * h,
          0.073 + gravel() * 0.05,
          gravel() > 0.47 ? '#877b675e' : '#fff7e28c',
        )
      g.restore()
    }
  }
  for (const [x, z, a] of tables) if (x > 0) plot(g, x, z, a, 2.39, 2.327, concrete)
  for (const line of mulchBeds) area(g, line, diagram ? '#91ae70' : '#73543d')
  if (!diagram) {
    g.save()
    // Worn grass in the July aerial. Vary the edge, leaving the paths clear.
    const wear = random(271)
    g.translate(-61.1, 0.97)
    g.scale(1.97, 0.75)
    const patch = g.createRadialGradient(0, 0, 1, 0, 0, 6.1)
    patch.addColorStop(0, '#cfae80e0')
    patch.addColorStop(0.56, '#dbbc91d3')
    patch.addColorStop(0.77, '#d4b78dbb')
    patch.addColorStop(1, '#d0b47800')
    circle(g, 0, 0, 6.1, patch)
    for (let i = 0; i < 330; i++) {
      const t = wear() * TAU,
        r = 5.86 * Math.sqrt(wear())
      circle(
        g,
        Math.cos(t) * r,
        Math.sin(t) * r,
        0.08 + wear() * 0.6,
        wear() < 0.56 ? '#b89a7334' : '#f2d5ac3b',
      )
    }
    g.restore()
  }
  for (const [j, panel] of lawnPanels.entries()) {
    // The inner turf island has a rounded edge. Leave the wall-side
    // corners on the other panel square.
    if (j) {
      area(g, panel, diagram ? '#b5d395' : '#91a855')
      continue
    }
    const mid = ([a, b], [x, z]) => [(a + x) * 0.5, (b + z) * 0.5]
    g.beginPath()
    g.moveTo(...mid(panel[0], panel.at(-1)))
    for (const [k, p] of panel.entries()) g.quadraticCurveTo(...p, ...mid(p, panel[(k + 1) % panel.length]))
    g.fillStyle = diagram ? '#b5d395' : '#91a855'
    g.fill()
  }
  // Paint a shared border first so paths can meet without dark rings.
  const visible = paths.filter((l) => l.width > 0)
  if (!diagram) for (const l of visible) stroke(g, l, '#625c4266', l.width + 0.21)
  for (const l of visible) stroke(g, l, stone, l.width + (diagram ? 0.19 : 0))
  if (!diagram) for (const l of visible) joints(g, l)
  // Reconnect side streets over the curb stripes.
  for (const line of drives.slice(0, 6)) stroke(g, line, asphalt, line.width)
  for (const i of roads.keys()) roadStripe(g, i, asphalt)
  area(g, channel, asphalt)
  area(g, farStreet, asphalt)
  stroke(
    g,
    [
      [175.352, -18.812],
      [182.336, -3.698],
      [188.216, 14.263],
      [198.633, 68.673],
    ],
    asphalt,
    7.291,
  )
  if (!diagram) {
    for (let j = 0; j < 17; j++)
      plot(g, 186.896 + j * 0.616, 9.151 + j * 3.038, 0.667, 5.671, 0.115, '#e9e3d799')
    stroke(
      g,
      [
        [182.81, 10.447],
        [187.473, 30.79],
        [193.46, 59.16],
      ],
      '#dad9c7',
      0.128,
    )
    stroke(
      g,
      [
        [153.215, 10.86],
        [168.073, 7.497],
        [172.552, 8.064],
      ],
      '#d1a434',
      0.202,
    )
  }
  area(g, gutter, asphalt)
  // Fill the short concrete returns outside the painted crossings.
  area(
    g,
    [
      [138.661, 14.82],
      [140.758, 14.063],
      [141.336, 14.219],
      [141.709, 16.141],
      [139.512, 16.856],
    ],
    stone,
  )
  area(
    g,
    [
      [136.15, 3.703],
      [135.998, 2.082],
      [138.43, 1.973],
      [138.733, 3.551],
      [137.273, 4.244],
    ],
    stone,
  )
  area(g, lotApron, stone)
  for (const lawn of [bankGrass, verge, ...boulevardGrass]) area(g, lawn, diagram ? '#b5d395' : '#859c51')
  if (!diagram) {
    for (const [i, line] of roads.entries()) {
      g.save()
      roadStripe(g, i, '#292d3115', -0.5)
      roadStripe(g, i, '#a9a49d22', -0.98)
      if (i === 1) {
        for (const shoulder of cedarLines) stroke(g, shoulder, '#e1dfd2', 0.134)
        const lanes = line.slice(0, -2)
        stroke(g, lanes, '#dcb257', 0.322)
        stroke(g, lanes, '#656665', 0.119)
      }
      if (i === 4) {
        const stripe = [[52.992, 61.233], ...line.slice(1)]
        stroke(g, stripe, '#d2ae5dd3', 0.306)
        stroke(g, stripe, '#6a6965', 0.119)
      }
      if (i === 2 || i === 0) {
        const stripe =
          i === 2 ? [...turnLine, ...line.slice(7)] : line.slice(0, -1).concat([[135.783, 9.98]])
        stroke(g, stripe, '#dbb759', 0.34)
        stroke(g, stripe, '#676565', 0.128)
      }
      g.restore()
    }
  }
  // Raised splitters, street parking and the short left-turn lane
  // approaching Cedar. March point clusters locate the arrow and lettering.
  for (const island of [median, upperMedian]) {
    area(g, island, diagram ? '#efe3cd' : '#c7bdb0')
    stroke(g, island, stone, 0.403)
  }
  if (!diagram) {
    circle(g, 159.85, -134.36, 3.646, '#919855')
    const gravel = random(14612)
    g.save()
    area(g, median, '#ae9f90')
    g.clip()
    for (let j = 0; j < 1600; j++) {
      const x = 146.1 + gravel() * 8.02,
        z = -114.96 + gravel() * 11.772
      plot(g, x, z, gravel() * 3, 0.074 + gravel() * 0.14, 0.13, gravel() < 0.5 ? '#dacbb862' : '#756e6573')
    }
    g.restore()
    stroke(g, median, '#e7deca', 0.258)
    stroke(
      g,
      [
        [143.633, -81.88],
        [143.011, -76.382],
        [142.45, -70.34],
        [142.19, -65.911],
        [142.297, -60.19],
      ],
      '#deded1b7',
      0.121,
    )
    area(g, turnArrow, '#eae6da')
    g.save()
    g.translate(140.62, -67.07)
    g.rotate(0.076)
    g.scale(0.301, 1.414)
    g.fillStyle = '#e7e3d9'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'bold 2.27px sans-serif'
    g.fillText('ONLY', 0, 0)
    g.restore()
    // Curbside bay angles change around the church bend.
    for (let j = 0; j <= 5; j++)
      plot(g, 153.035 + 0.298 * j, -75.958 + 3.169 * j, 0.42, 5.097, 0.116, '#d8cebd9e')
    for (let j = 0; j <= 3; j++)
      plot(g, 155.778 + j * 0.932, -88.034 - j * 3.398, 0.13, 4.706, 0.115, '#d8cebdab')
    for (let j = 0; j <= 3; j++)
      plot(g, 160.621 + j * 1.804, -101.513 - j * 3.19, -0.026, 4.75, 0.112, '#d8cebdab')
    plot(g, 131.875, -83.348, 1.603, 1.92, 0.722, '#e5b548')
    plot(g, 157.298, -83.99, 1.603, 1.926, 0.699, '#e5b548')
  }
  // The Pine stop line and yellow warning surface at the Whittington corner.
  if (!diagram) {
    plot(g, 136.101, 12.08, 1.718, 4.39, 0.52, '#e9e5d8')
    plot(g, 137.43, 3.535, 0.147, 2.19, 0.607, '#e8b444')
  }
  for (const [x, z, a, span, width, count, bar, paintSpan, side] of crossings) {
    g.save()
    g.translate(x, z)
    g.rotate(-a)
    const n = count ?? Math.floor(span / 0.92)
    if (side) {
      for (const sign of [-1, 1])
        plot(g, sign * (width - side) * 0.5, 0, 0, side, paintSpan, diagram ? '#fdfcf5' : '#eeeadd')
    }
    for (let j = 0; j < n; j++)
      plot(
        g,
        0,
        ((j + 0.5 - n * 0.5) * (paintSpan ?? span)) / n,
        0,
        width,
        bar ?? 0.47,
        diagram ? '#fdfcf5' : '#eeeadd',
      )
    g.restore()
  }
  if (!diagram) {
    stroke(g, apronEdge, '#d19a39', 0.163)
    for (const pad of [...warningPads, [152.426, 13.047, 1.7888, 1.72, 0.64]]) {
      plot(g, ...pad, '#e9b955')
    }
  }
  circle(g, 0, 0, 9.91, concrete)
  circle(g, 0, 0, 9.65, stone)
  for (const l of rings) stroke(g, l, diagram ? '#bfae97' : '#af9981', 0.47)
  circle(g, ...plazaCentre, 4.44, diagram ? stone : '#b0a18f')
  circle(g, ...plazaCentre, 4.01, concrete)
  if (!diagram) {
    // A second arc of square pavers marks the head of the stairs.
    for (let i = 0; i <= 13; i++) {
      const a = -1.17 + i * 0.139
      plot(g, ...plazaPoint(6.409, a), cicAxis.a - a, 0.569, 0.587, '#a3988d')
    }
    for (let i = 0; i < 22; i++) {
      const theta = (i * TAU) / 22
      plot(
        g,
        plazaCentre[0] + Math.cos(theta) * 4.32,
        plazaCentre[1] + Math.sin(theta) * 4.32,
        -theta,
        0.56,
        0.27,
        '#786d62',
      )
    }
    for (let i = -8; i <= 8; i++) {
      const theta = (i * TAU) / 32
      plot(g, Math.cos(theta) * 9.37, Math.sin(theta) * 9.37, -theta, 1.01, 0.047, '#675e50a8')
    }
    for (const [x, z, h, r, crown] of trees) {
      blur(g, crown?.cx ?? x, crown?.cz ?? z, r * 1.29, '#142619a6')
      circle(g, x, z, h > 8 ? 0.71 : 0.67, '#6a503c')
      blur(g, x, z, 0.92, '#362827de')
    }
    for (const { x, z, w, d, a } of buildings) {
      for (let n = 20; n > 0; n--) plot(g, x, z, a, w + 0.012 * n * n, d + 0.012 * n * n, '#1f211d0c')
    }
    for (const { x, z, w, d, a } of [...cars, ...curbCars]) {
      for (let n = 9; n > 0; n--) plot(g, x, z, a, w + n * 0.11, d + n * 0.11, '#11111718')
    }
  }
}

export function terrain(scene, low) {
  const city = district(scene, low)
  const rnd = random(498)
  const map = paint(low ? 2048 : 4096, low ? 1472 : 2944, (g, w, h) => {
    g.scale(w / (2 * halfWidth), h / (2 * halfDepth))
    g.translate(halfWidth, halfDepth)
    g.fillStyle = '#829950'
    g.fillRect(-halfWidth, -halfDepth, halfWidth * 2, halfDepth * 2)
    for (let i = 0; i < 2600; i++) {
      const x = (rnd() - 0.5) * halfWidth * 2,
        z = (rnd() - 0.5) * halfDepth * 2
      blur(g, x, z, 2 + rnd() * 12, rnd() < 0.49 ? '#eddf872b' : '#28553333')
    }
    g.save()
    g.rotate(0.09)
    for (let i = -99; i < 166; i += 4.9) {
      g.fillStyle = '#4451280d'
      g.fillRect(i, -47, 2.45, 107)
    }
    g.restore()
    paving(g)
    border(g, city)
  })
  const noise = paint(512, 512, (g, w) => {
    const data = g.createImageData(w, w)
    // Different scales of gravel, smaller grass and leaves. Mipmapping
    // keeps surface texture from shimmering at shallow viewing angles.
    for (let j = 0; j < data.data.length; j += 4) {
      const n = rnd(),
        f = rnd()
      const value = 191 + n * 64
      data.data[j] = value
      data.data[j + 1] = f * 255
      data.data[j + 2] = rnd() < 0.035 ? rnd() * 255 : 128
      data.data[j + 3] = 255
    }
    g.putImageData(data, 0, 0)
  })
  noise.colorSpace = T.NoColorSpace
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  const mat = new T.MeshLambertMaterial({ map })
  mat.onBeforeCompile = (s) => {
    s.uniforms.grit = { value: noise }
    s.fragmentShader =
      'uniform sampler2D grit;\n' +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        vec2 metre = vMapUv * vec2(416.,288.);
        vec3 speck = texture2D(grit,metre*.226).rgb;
        vec3 dirt = texture2D(grit,metre*.037).rgb;
        float lawn = smoothstep(.02,.084,diffuseColor.g - diffuseColor.r);
        float tone = 1. + (speck.r-.875)*1.18 + (dirt.r-.875)*.5;
        tone += (speck.b-.5)*.5;
        tone += lawn*((dirt.g-.5)*.27+(speck.g-.5)*.54);
        diffuseColor.rgb *= tone;`,
      )
  }
  landscape(scene, mat, terrainBed, low)
  plantingBank(scene, mat)
  exposedRock(scene, low)
  ridges(scene)
  return map.image
}

// Carry the exact same albedo and granular surface over the top of the
// retaining wall. The other side of the wall is the lower, paved turn.
function plantingBank(scene, mat) {
  const attrs = [],
    uv = []
  function tri(vertices) {
    for (const [x, y, z] of vertices) {
      attrs.push(x, y, z)
      uv.push(0.5 + x / (2 * halfWidth), 0.5 - z / (2 * halfDepth))
    }
  }
  for (const { vertices } of planted) tri(vertices)
  // Give narrow shoulders the same grain, joints and ambient shading
  // as their adjacent paths. Tuck the inland edge under the DEM.
  for (const cut of [terraceWall, academicWell, ...cedarCuts, ...laneCuts]) {
    function lip(p, back) {
      const offset = back ? 1.334 : 0.328
      const x = p.x + p.nx * offset,
        z = p.z + p.nz * offset
      const y = back ? Math.min(p.high + 0.292, surface(x, z)) - 0.069 : p.high + cut.coping - 0.023
      return [x, y, z]
    }
    for (const { a, b } of cut.spans) {
      const A = lip(a, false),
        B = lip(b, false),
        C = lip(b, true),
        D = lip(a, true)
      tri([A, C, B])
      tri([C, A, D])
    }
  }
  function skirt(a, b) {
    const c = [a[0], a[1] - 1.498, a[2]],
      d = [b[0], b[1] - 1.498, b[2]]
    tri([a, b, c])
    tri([c, b, d])
    tri([b, a, c])
    tri([b, c, d])
  }
  for (let i = 1; i < soilStations.length; i++) skirt(soilStations[i - 1][1], soilStations[i][1])
  skirt(...soilStations[0])
  skirt(...soilStations.at(-1))
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(attrs, 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geometry.computeVertexNormals()
  const mesh = new T.Mesh(geometry, mat)
  mesh.receiveShadow = true
  scene.add(mesh)
}
