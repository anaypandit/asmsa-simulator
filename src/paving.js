import { yellowRuns, pullOff } from './cic-curb.js'
import { uplandFloor } from './understory.js'
import { courtFinish } from './court-landscape.js'
import {
  pineLine,
  pinePavement,
  pineRow,
  pineApron,
  pineStripes,
  uphillMouth,
  downhillMouth,
  pineApronPatch,
  pineInlet,
} from './pine-street.js'
import { tintGrass } from './turf.js'
import { bedEdge } from './office-stair.js'
import { forestFloor } from './brush.js'
import { shopAprons, shopHardstand } from './shops.js'
import {
  upperLot,
  courtTurn,
  courtAprons,
  yard,
  northAsphalt,
  landingApron,
  northLawn,
  northRock,
} from './parking.js'
import {
  forecourt,
  placeFront,
  placeBack,
  placeFar,
  islandWalk,
  farStreet,
  eastWalk,
  median,
  upperMedian,
  walkEdge,
  lowerVerge,
  turnArrow,
  avenueCurb,
} from './junction.js'
import { serviceApron, stairBank } from './auditorium.js'
import { formerPaving } from './frontage.js'
import { planted, soilStations } from './plaza-walk.js'
import { lotClearing } from './little-pine.js'
import { northAxis } from './path-stairs.js'
import { southAxis, southHalf } from './residence-court.js'
import { entryBeds, entryEdge } from './pine-entry.js'
import { apronCover } from './pine-landing.js'
import { officeApron, rockBand, servicePave, driveCover } from './office-drive.js'
import { bankGrass, verge, gutter } from './pine-walls.js'
import { district, border } from './valley.js'
import { cedarYard } from './district-yard.js'
import * as T from 'three'
import {
  TAU,
  random,
  trees,
  cars,
  curbCars,
  flagpoles,
  tables,
  roads,
  widths,
  crossings,
  lots,
  buildings,
} from './campus.js'
import { clearingPaving, clearingTints } from './meadow.js'
import { halfWidth, halfDepth, hillLeft, hillTop } from './elevation.js'
import { bluffs } from './bluff.js'
import { exposedRock } from './outcrop.js'
import { displayBeds, checkerPath } from './garden-beds.js'
import { laneCuts, seligPaving, lipOffset } from './alumni.js'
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
import { terrainBed, surface } from './landings.js'
import { academicAxis, cicAxis, world, cabAxis as administrationAxis } from './layout.js'
import { landscape, ridges } from './relief.js'
import {
  drives,
  curbReturns,
  entrancePads,
  stairApron,
  tablePads,
  officeStones,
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
  lawnPanels,
  mulchBeds,
  pavingPaths as paths,
  hardscape,
  cafePatio,
  seligFork,
  parkingRows,
  rings,
  plazaCentre,
  plazaInlays,
} from './grounds.js'
import { paint, stroke, circle, plot, blur } from './paint.js'
import { slabJoints } from './joints.js'
import { pavementFinish } from './pavement-finish.js'
import { span, fadeStart, fadeEnd, windowOrigin, windowSize } from './ground-window.js'

function area(g, line, color) {
  g.beginPath()
  for (const [x, z] of line) g.lineTo(x, z)
  g.closePath()
  g.fillStyle = color
  g.fill()
}

// Blend the contact shadow out from all four walls, continuing with
// the same falloff around the corners. Stacked rectangles left visible
// dark bands across the entrance walks, especially on cloudy days.
const shadows = [
  [0, '9d'],
  [0.066, '80'],
  [0.224, '58'],
  [0.52, '2c'],
  [0.8, '0d'],
  [1, '00'],
]
function contact(g, x, z, angle, w, d, reach, color) {
  function shade(gradient) {
    for (const [fraction, opacity] of shadows) gradient.addColorStop(fraction, color + opacity)
    g.fillStyle = gradient
  }
  g.save()
  g.translate(x, z)
  g.rotate(-angle)
  g.fillStyle = color + '9d'
  g.fillRect(-w / 2, -d / 2, w, d)
  for (let i = 0; i < 4; i++) {
    const u = (i % 2 ? d : w) / 2
    const v = (i % 2 ? w : d) / 2
    shade(g.createLinearGradient(0, v, 0, v + reach))
    g.fillRect(-u, v, 2 * u, reach)
    shade(g.createRadialGradient(u, v, 0, u, v, reach))
    g.fillRect(u, v, reach, reach)
    g.rotate(Math.PI / 2)
  }
  g.restore()
}
const visible = paths.filter((l) => l.width > 0)
const cedarJoints = slabJoints([Object.assign(cedarSidewalk.slice(), { width: 1.441 })])
// The split by Selig follows visible angled cuts instead of a grid.
const slabs = slabJoints(paths).filter((s) => {
  if (s.id === 4 && s.x >= 16.3 && s.x <= 25) return false
  if (s.id === 1 && s.x > 21.1 && s.x < 23.5 && s.z < -15) return false
  return true
})
const walkwayJoints = slabs.filter((s) => s.id !== 0)
const ringJoints = slabs.filter((s) => s.id === 0)
function joints(g, joints, near) {
  for (const { x, z, angle, width } of joints) {
    if (!near(x, z, width / 2)) continue
    g.save()
    g.translate(x, z)
    g.rotate(-angle)
    g.fillStyle = '#493c3151'
    g.fillRect(-0.012, -width / 2 + 0.016, 0.023, width - 0.032)
    g.fillStyle = '#fffbe845'
    g.fillRect(0.012, -width / 2 + 0.016, 0.014, width - 0.032)
    g.restore()
  }
}

// A lighter triangular pour meets two older walks near Selig Hall.
// Estimated from the school's 2025 Student Center photograph using
// the courtyard camera. Clip both the tone and cuts to the apron.
function seligJunction(g) {
  g.save()
  const worn = g.createLinearGradient(15, -9, 24.32, -16.32)
  worn.addColorStop(0, '#63483200')
  worn.addColorStop(0.34, '#6348323d')
  worn.addColorStop(0.7, '#63483234')
  worn.addColorStop(0.94, '#63483200')
  area(g, seligFork, worn)
  g.clip()
  const left = [
    [19.13, -13.2],
    [20.9, -13.65],
    [22.84, -13.98],
    [24.39, -14.18],
    [26.1, -14.24],
  ]
  const right = [
    [19.13, -13.2],
    [20.15, -14.51],
    [20.81, -15.38],
    [21.4, -16.39],
    [22.27, -18.1],
  ]
  const fresh = g.createLinearGradient(15, -9, 24.32, -16.32)
  fresh.addColorStop(0.64, '#d4cfc5')
  fresh.addColorStop(0.96, '#d4cfc500')
  area(g, [...right, [24.32, -16.32], ...left.slice().reverse()], fresh)
  stroke(g, left, '#63544aaa', 0.016)
  stroke(g, right, '#3d3021be', 0.023)
  stroke(g, [right.at(-1), [24.32, -16.32], left.at(-1)], '#58433786', 0.016)
  for (const line of [
    [
      [17.62, -13.48],
      [20.24, -11.29],
    ],
    [
      [18.46, -14.63],
      [20.15, -14.51],
    ],
    [
      [19.19, -15.78],
      [21.02, -15.74],
    ],
    [
      [19.94, -16.9],
      [21.68, -16.96],
    ],
    [
      [20.39, -18.1],
      [22.27, -18.1],
    ],
    [
      [21.46, -13.75],
      [21.99, -11.72],
    ],
    [
      [22.84, -13.98],
      [23.38, -12.01],
    ],
    [
      [24.39, -14.18],
      [24.68, -12.08],
    ],
    [
      [20.9, -13.65],
      [22.68, -17.744],
    ],
    [
      [22.84, -13.98],
      [21.4, -16.39],
    ],
  ])
    stroke(g, line, '#584337ab', 0.017)
  g.restore()
}

// Stroke consecutive portions at the widths shared with the route grid.
function roadStripe(g, index, color, extra = 0, first = 0) {
  const line = roads[index]
  if (index === 0) {
    // Pine widens on one side of the double yellow line. Follow the two
    // measured edges, including the sharpest bend below Administration.
    stroke(g, line.slice(0, line.indexOf(pineLine[0]) + 1), color, widths[0] + extra)
    stroke(g, line.slice(line.indexOf(pineLine.at(-1))), color, widths[0] + extra)
    area(g, pinePavement, color)
    if (extra > 0) {
      g.lineWidth = extra
      g.strokeStyle = color
      g.stroke()
    }
    return
  }
  let start = first
  for (let end = first + 1; end < line.length; end++) {
    const w = roadWidth(index, end)
    if (end !== line.length - 1 && w === roadWidth(index, end + 1)) continue
    let ink = color
    if (index === 3 && extra < 0 && (end === 15 || start === 15)) {
      // The two lanes merge into one open parking apron. Fade their
      // wear here so the round stroke caps don't leave rings in the lot.
      ink = g.createLinearGradient(...line[15], ...line[end === 15 ? 11 : 17])
      ink.addColorStop(0.34, 'transparent')
      ink.addColorStop(1, color)
    }
    stroke(g, line.slice(start, end + 1), ink, w + extra)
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
export function paving(g, diagram = false, near = () => true) {
  g.lineJoin = g.lineCap = 'round'
  const asphalt = diagram ? '#c3cabc' : '#6a6c6b'
  const stone = diagram ? '#fff9e8' : '#dad3c5'
  const concrete = diagram ? '#f6f0df' : '#d5cbbb'
  for (const [x, z, w, d, a] of lots) plot(g, x, z, a, w, d, diagram ? '#cdd1c2' : '#777774')
  for (const line of drives) stroke(g, line, asphalt, line.width)
  area(g, upperLot, asphalt)
  clearingPaving(g, diagram, area, near)
  area(g, shopHardstand, asphalt)
  for (const p of shopAprons) area(g, p, concrete)
  area(g, northAsphalt, asphalt)
  area(g, northLawn, diagram ? '#b5d395' : '#889a53')
  area(g, northRock, diagram ? '#c4bcae' : '#8a8379')
  if (!diagram && near(-39.51, -48.96, 25.31)) {
    const stone = random(1743)
    g.save()
    g.clip()
    for (let k = 0; k < 5588; k++) {
      const x = -64.513 + stone() * 50
      const z = -54.641 + stone() * 11.38
      const r = 0.048 + 0.158 * stone()
      const tint = stone() > 0.48 ? '#453c3475' : '#e3dcc8ad'
      if (near(x, z, r)) circle(g, x, z, r, tint)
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
  if (!diagram && near(...world(cicAxis, -58.32, 10.89), 18.96)) {
    const rock = random(938)
    g.save()
    g.clip()
    for (let i = 0; i < 2926; i++) {
      const [x, z] = world(cicAxis, -62 + rock() * 7.36, rock() * 35.47 - 6.836)
      const r = 0.083 + rock() * 0.131,
        tint = rock() > 0.42 ? '#aea8959d' : '#473e348b'
      if (near(x, z, r)) circle(g, x, z, r, tint)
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
      if (!near(x, z, count * pitch * 0.5 + depth)) continue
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
  area(
    g,
    [
      [157.924, -59.071],
      [170.96, -58.85],
      [173.404, -54.771],
      [179.541, -53.953],
      [182.162, -42.698],
      [191.24, -25.256],
      [190.462, -9.318],
      [180.113, -7.62],
      [162.413, -44.61],
    ],
    concrete,
  )
  area(
    g,
    [
      [162.082, -53.221],
      [171.181, -53.932],
      [173.445, -39.86],
      [166.151, -36.47],
      [163.646, -42.962],
    ],
    diagram ? '#b5d395' : '#839954',
  )
  stroke(
    g,
    [
      [161.25, -42.469],
      [172.797, -46.915],
      [179.845, -49.737],
    ],
    stone,
    1.684,
  )
  stroke(
    g,
    [
      [161.943, -52.861],
      [169.124, -53.641],
    ],
    stone,
    4.62,
  )
  area(
    g,
    [
      [166.985, -38.081],
      [173.892, -41.7],
      [182.33, -22.614],
      [186.035, -10.46],
      [179.193, -8.532],
    ],
    concrete,
  )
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
  area(g, [...placeFront, ...placeBack.slice().reverse()], diagram ? '#b5d395' : '#899e54')
  stroke(g, islandWalk, stone, 1.587)
  area(
    g,
    [
      [151.256, -55.593],
      [152.082, -52.841],
      [152.491, -48.003],
      [152.619, -43.093],
      [155.383, -42.024],
      [154.302, -47.899],
      [153.181, -52.069],
    ],
    diagram ? '#aabf7e' : '#725239',
  )
  if (!diagram) {
    stroke(
      g,
      [
        [150.095, -46.439],
        [152.295, -46.732],
      ],
      concrete,
      1.288,
    )
    circle(g, 150.94, -48.226, 0.383, '#454542')
    stroke(
      g,
      [
        [152.108, -29.267],
        [154.721, -29.383],
      ],
      stone,
      1.411,
    )
    circle(g, 154.972, -36.646, 0.967, '#806044')
  }
  stroke(g, placeFar, concrete, 3.832)
  if (!diagram) {
    stroke(g, placeFront, '#adab99', 0.303)
    stroke(g, placeBack, '#b2ad98', 0.238)
    for (let i = 0; i < 37; i++)
      plot(
        g,
        151.207 + Math.max(0, i - 7) * 0.067,
        -54.97 + 1.518 * i,
        i > 7 ? 0.051 : 0,
        1.454,
        0.021,
        '#766f5e64',
      )
  }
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
  if (!diagram) joints(g, cedarJoints, near)
  for (const path of seligPaving) area(g, path, concrete)
  area(g, checkerPath, concrete)
  for (const deck of laneWalk) area(g, deck, concrete)
  for (const entry of cedarEntries) area(g, entry, diagram ? '#cdd1c2' : '#979287')
  area(g, courtTurn, asphalt)
  for (const line of courtAprons) area(g, line, concrete)
  // Paint path margins under all connecting aprons, never across them.
  if (!diagram) for (const l of visible) stroke(g, l, '#51422f4a', l.width + 0.108)
  for (const { line, cuts, origin, angle } of hardscape) {
    area(g, line, concrete)
    if (!diagram && cuts) {
      g.save()
      g.clip()
      g.translate(...origin)
      g.rotate(-angle)
      for (let k = -12; k <= 12; k++) {
        plot(g, k * 3.06, 0, 0, 0.017, 90, '#56483184')
        plot(g, 0, k * 3.06, 0, 90, 0.017, '#56483184')
      }
      g.restore()
    }
  }
  // Square up the entrance aprons. Separate strokes at these places
  // left narrow grass wedges between adjoining slabs.
  for (const slab of entrancePads) area(g, slab, concrete)
  area(g, stairApron, concrete)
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
      if (near(x + w / 2, z + h / 2, Math.max(w, h) * 0.5 + 0.125))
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
  for (const pad of tablePads) area(g, pad, concrete)
  for (const line of mulchBeds) area(g, line, diagram ? '#91ae70' : '#73543d')
  courtFinish(g, diagram, near, area)
  for (const line of displayBeds) area(g, line, diagram ? '#94ad71' : '#574032')
  area(
    g,
    [
      [28.911, -12.004],
      [30.387, -12.073],
      [30.55, -8.09],
      [29.63, -8.04],
      [28.965, -8.86],
    ],
    diagram ? '#91ae70' : '#78604a',
  )
  for (const panel of lawnPanels) area(g, panel, diagram ? '#b5d395' : '#91a855')
  // Join the sidewalk to the curb continuously. Two offset strokes
  // used to leave a thin triangular island in the paving.
  area(g, [...paths[47].slice(0, 3), ...avenueCurb.slice(0, 11).reverse()], stone)
  for (const l of visible) stroke(g, l, stone, l.width + (diagram ? 0.19 : 0))
  if (!diagram && near(21, -14, 9)) seligJunction(g)
  if (!diagram) joints(g, walkwayJoints, near)
  if (near(-42.58, 0, 9.2)) {
    // A darker, continuous slab runs under the plaza furniture. The
    // finish and shallow saw cuts are interpreted from the two photos.
    area(g, cafePatio, diagram ? concrete : '#88827a')
    if (!diagram) {
      g.save()
      g.clip()
      for (const x of [-43.779, -41.373]) plot(g, x, 0.04, 0, 0.015, 16.1, '#4439348a')
      for (let i = -2; i <= 2; i++) plot(g, -42.55, 0.054 + 2.62 * i, 0, 7.48, 0.015, '#493d368a')
      g.restore()
    }
  }
  // Reconnect side streets over the curb stripes.
  for (const line of drives.slice(0, 6)) stroke(g, line, asphalt, line.width)
  for (const i of roads.keys()) roadStripe(g, i, asphalt)
  // Shaded pull-in parking directly off the uphill lane.
  area(g, pineApron, diagram ? '#cdd1c2' : '#575757')
  if (!diagram) {
    if (near(-36, 46, 40)) {
      g.save()
      g.clip()
      for (const stripe of pineStripes) plot(g, ...stripe, '#d5d3bfa8')
      stroke(g, pineRow, '#473e35', 0.426)
      const litter = random(5581)
      for (let j = 0; j < 2009; j++) {
        const x = litter() * 49 - 59
        const z = 42.17 + Math.max(0, x + 40) * 0.115 + litter() ** 2 * 5.45
        const size = 0.012 + 0.039 * litter()
        if (near(x, z, size)) circle(g, x, z, size, j % 2 ? '#b5a07680' : '#46302080')
      }
      g.restore()
    }
  }
  area(g, channel, asphalt)
  area(g, farStreet, asphalt)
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
  if (!diagram) {
    const slot = [
      [12.749, -5.948],
      [15.552, -5.957],
      [16.278, -4.77],
      [16.594, 0.64],
      [16.69, 3.177],
    ].map((p) => world(administrationAxis, ...p))
    stroke(g, slot, '#665f59', 0.119)
    stroke(g, slot, '#3f4040', 0.083)
  }
  area(g, bedEdge, diagram ? '#b1ae9d' : '#68615c')
  area(g, uphillMouth, diagram ? asphalt : '#5e605f')
  area(g, downhillMouth, diagram ? asphalt : '#79766e')
  area(g, pineApronPatch, diagram ? concrete : '#c2b7a8')
  area(g, gutter, asphalt)
  area(
    g,
    [
      [28.683, 51.468],
      [29.676, 51.327],
      [32.41, 51.22],
      [32.17, 53.389],
      [28.724, 53.761],
    ],
    diagram ? asphalt : '#898684',
  )
  if (!diagram) {
    const { x, z, a, w, d } = pineInlet
    plot(g, x, z + 0.036, a, 1.489, 1.084, '#999184')
    plot(g, x, z, a, w + 0.113, d + 0.124, '#514842')
    plot(g, x, z, a, w, d, '#292522')
    for (let i = -4; i <= 4; i++)
      plot(g, x + Math.cos(a) * 0.065 * i, z - Math.sin(a) * 0.065 * i, a, 0.028, d, '#777264')
  }
  // Fill the short concrete returns outside the painted crossings.
  for (const turn of curbReturns) area(g, turn, stone)
  area(g, lotApron, stone)
  area(g, officeApron, concrete)
  area(g, servicePave, asphalt)
  area(g, rockBand, diagram ? '#b1ae9d' : '#68615c')
  for (const lawn of [bankGrass, verge, ...boulevardGrass])
    area(g, lawn, diagram ? '#b5d395' : lawn === bankGrass || lawn === verge ? '#758342' : '#859c51')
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
        g.lineCap = 'butt'
        const doubleYellow = (stripe) => {
          stroke(g, stripe, '#dbb759', 0.34)
          stroke(g, stripe, '#676565', 0.128)
        }
        if (i === 0) doubleYellow(line.slice(0, -1).concat([[135.783, 9.98]]))
        else {
          // The 2026 markings leave a break through the intersection.
          // Taper the parking edges beside the former hospital toward Cedar.
          doubleYellow(turnLine.slice(0, -1).concat([[145.26, 2.97]]))
          doubleYellow([[146.892, 15.774], ...line.slice(7)])
          const edge = '#dcdacde8'
          for (const side of [-1, 1]) {
            const head = 15.772 - side * 0.718
            const offset = 3.443 * side
            stroke(
              g,
              [
                [146.824 + offset, head],
                [149.07 + offset, 35],
                [151.65 + offset, 57],
                [154.37 + offset, 80],
                [158.17 + offset, 112],
                [162.75 + offset, 151],
              ],
              edge,
              0.109,
            )
            stroke(
              g,
              [
                [142.51 + offset, -34.9],
                [142.91 + offset, -23.41],
                [143.293 + offset, -17.786],
                [144.33 + offset, -8.876],
                [145.41 + offset, 2.94 - side * 0.26],
              ],
              edge,
              0.114,
            )
          }
          stroke(
            g,
            [
              [139.074, -34.87],
              [138.928, -39.48],
              [138.616, -42.02],
              [138.061, -44.28],
              [137.257, -46.85],
              [136.287, -49.32],
              [135.723, -51.58],
              [135.352, -53.78],
              [135.066, -58.08],
              [134.774, -63.32],
              [134.573, -69.85],
              [134.695, -74.33],
              [135.11, -80.49],
            ],
            edge,
            0.119,
          )
          stroke(
            g,
            [
              [145.951, -34.892],
              [145.637, -43.287],
              [145.681, -55.247],
              [145.617, -60.09],
              [145.381, -65.468],
              [145.541, -73.63],
              [146.202, -81.393],
            ],
            edge,
            0.111,
          )
        }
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
    if (near(150, -109, 6.46))
      for (let j = 0; j < 1600; j++) {
        const x = 146.1 + gravel() * 8.02,
          z = -114.96 + gravel() * 11.772
        plot(
          g,
          x,
          z,
          gravel() * 3,
          0.074 + gravel() * 0.14,
          0.13,
          gravel() < 0.5 ? '#dacbb862' : '#756e6573',
        )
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
        ((j + 0.5 - n * 0.5) * (paintSpan ?? span)) / (side ? n + 1 : n),
        0,
        width,
        bar ?? 0.47,
        diagram ? '#fdfcf5' : '#eeeadd',
      )
    g.restore()
  }
  if (!diagram) {
    area(g, pullOff, '#c6beb0')
    for (const run of yellowRuns) stroke(g, run, '#d19a39', 0.141)
    for (const pad of [...warningPads, [152.426, 13.047, 1.7888, 1.72, 0.64]]) {
      plot(g, ...pad, '#e9b955')
    }
  }
  // Carry the radius around the steps only. The planting pocket
  // behind the lamp runs right up to the return wall.
  g.save()
  g.beginPath()
  g.rect(-2.368, -10, 12.4, 20)
  g.clip()
  circle(g, 0, 0, 9.91, concrete)
  circle(g, 0, 0, 9.65, stone)
  g.restore()
  g.save()
  g.lineCap = 'butt'
  for (const l of rings) stroke(g, l, diagram ? '#ded1ba' : '#cec3b2', 1.416)
  g.restore()
  circle(g, ...plazaCentre, 3.231, diagram ? stone : '#bfb5a2')
  circle(g, ...plazaCentre, 3.205, concrete)
  if (!diagram) {
    for (const [x, z, a] of plazaInlays) {
      plot(g, x, z, a, 0.626, 0.626, '#9c9080')
      plot(g, x, z, a, 0.594, 0.594, '#b19f8a')
    }
    // The square drain is visible in the lawn in both overhead views.
    g.save()
    g.translate(123.75, 66.4)
    g.rotate(-0.093)
    plot(g, 0, 0, 0, 0.768, 0.774, '#ada593')
    plot(g, 0, 0, 0, 0.639, 0.645, '#494645')
    for (let i = -3; i <= 3; i++) plot(g, 0, i * 0.082, 0, 0.612, 0.035, '#817867')
    plot(g, 0, 0, 0, 0.064, 0.645, '#928877')
    g.restore()
    joints(g, ringJoints, near)
    for (const [x, z] of flagpoles) {
      if (!near(x, z, 0.59)) continue
      blur(g, x, z, 0.505, '#251e1c98')
      blur(g, x, z, 0.244, '#171417e7')
    }
    for (const { x, z, w } of officeStones) if (near(x, z, w)) blur(g, x, z, w * 0.72, '#281e17e0')
    for (const [x, z, h, r, crown] of trees) {
      const cx = crown?.cx ?? x,
        cz = crown?.cz ?? z
      // The five court trees already cast moving directional shadows.
      // Only a little ambient light is lost under their open crowns.
      if (near(cx, cz, r * 1.29))
        blur(g, cx, cz, r * 1.29, crown?.name.startsWith('court') ? '#20271236' : '#142619a6')
      if (!near(x, z, 0.928) || lotClearing(x, z)) continue
      // The isolated ornamental trees have mulch rings. The woodland
      // floor is continuous across the roots on the steep banks.
      if (crown?.name.startsWith('court')) {
        // The irregular, raised ring has its own wood chips and edge
        // growth. Under it only darken the turf close to the roots.
        blur(g, x, z, 0.85, '#433021cc')
      } else {
        if (crown) circle(g, x, z, h > 8 ? 0.71 : 0.67, '#6a503c')
        blur(g, x, z, 0.92, '#362827de')
      }
    }
    for (const { x, z, w, d, a } of buildings) {
      if (!near(x, z, Math.hypot(w + 5, d + 5) / 2)) continue
      contact(g, x, z, a, w, d, 2.4, '#1f211d')
    }
    for (const [x, z, a] of tables) {
      if (!near(x, z, 1.46)) continue
      blur(g, x, z, 1.35, '#202420a8')
      for (let j = 0; j < 4; j++) {
        const axis = { x, z, a: a + (j * TAU) / 4 }
        for (const side of [-1, 1]) blur(g, ...world(axis, 0.31 * side, 0.609), 0.186, '#191f1bc7')
      }
    }
    for (const { x, z, w, d, a } of [...cars, ...curbCars]) {
      if (!near(x, z, Math.hypot(w + 1, d + 1) / 2)) continue
      contact(g, x, z, a, w, d, 0.49, '#111117')
    }
  }
}

// Keep one reusable texture, sized for a short walk. This also avoids
// allocating an 18,000-pixel-wide surface for the whole campus.
function detailMap(low, draw, edge) {
  const offset = new T.Vector4(8192, 8192, 8192, 8192)
  const tex = { value: null }
  const size = windowSize(low),
    scale = size / span
  function focus(point) {
    if (!point) {
      offset.z = offset.w = 8192
      return
    }
    const { x, z } = point
    offset.z = x
    offset.w = z
    const center = windowOrigin(x, z, offset.x, offset.y)
    if (!center) return
    const [cx, cz] = center
    offset.x = cx
    offset.y = cz
    tex.value ??= paint(size, size, () => {})
    const g = tex.value.image.getContext('2d')
    g.save()
    g.setTransform(scale, 0, 0, scale, size / 2 - cx * scale, size / 2 - cz * scale)
    const near = (a, b, r) =>
      Math.abs(a - cx) < span / 2 + r + 0.18 && Math.abs(b - cz) < span / 2 + r + 0.18
    draw(g, near)
    if (cx + span / 2 > 155 || cx - span / 2 < -181 || cz - span / 2 < -93 || cz + span / 2 > 115)
      g.drawImage(edge, hillLeft, -halfDepth, halfWidth - hillLeft, halfDepth * 2)
    if (near(-73, -104, 15)) cedarYard(g)
    g.restore()
    tex.value.needsUpdate = true
  }
  return { offset, tex, focus }
}

export function terrain(scene, low) {
  const city = district(scene, low)
  const rnd = random(498)
  // Draw the full map once. A much smaller, more detailed window follows
  // the walker. Use exactly the same paths, joints, slopes and grass colors.
  const stains = Array.from({ length: 2600 }, () => [
    (rnd() - 0.5) * halfWidth * 2,
    (rnd() - 0.5) * halfDepth * 2,
    2 + rnd() * 12,
    rnd() < 0.49 ? '#eddf872b' : '#28553333',
  ])
  function paintArea(g, near) {
    g.fillStyle = '#728a43'
    g.fillRect(hillLeft, -halfDepth, halfWidth - hillLeft, halfDepth * 2)
    // A deeper green in the well-established turf below the Student
    // Center. Draw under all the paths, wall outlines and worn patches.
    if (!near || near(18, 0, 38)) {
      const lawn = g.createRadialGradient(18, 0, 15, 18, 0, 38)
      lawn.addColorStop(0, '#485f2b')
      lawn.addColorStop(1, '#52682500')
      circle(g, 18, 0, 38, lawn)
    }
    if (!near || near(-13, 66, 58)) forestFloor(g, near)
    if (!near || near(-310, 0, 112)) {
      clearingTints(g)
      uplandFloor(g, near)
    }
    for (const [x, z, r, tint] of stains) if (!near || near(x, z, r)) blur(g, x, z, r, tint)
    g.save()
    g.rotate(0.09)
    for (let i = -99; i < 166; i += 4.9) {
      g.fillStyle = '#4451280d'
      g.fillRect(i, -47, 2.45, 107)
    }
    g.restore()
    tintGrass(g, near || (() => true))
    paving(g, false, near)
  }
  let edge
  const map = paint(low ? 2048 : 4096, low ? 1472 : 2944, (g, w, h) => {
    g.scale(w / (2 * halfWidth), h / (2 * halfDepth))
    g.translate(halfWidth, halfDepth)
    paintArea(g)
    edge = border(g, city)
    cedarYard(g)
  })
  // Keep the core campus texel density unchanged. The companion material
  // uses the same world-space detail window across the -208 m seam.
  const west = -hillLeft - halfWidth
  const upper = paint(low ? 672 : 1344, low ? 480 : 960, (g, w, h) => {
    g.scale(w / west, h / (-hillTop * 2))
    g.translate(-hillLeft, -hillTop)
    paintArea(g, (x, z, r) => x - r <= -halfWidth + 0.5)
    g.drawImage(edge, hillLeft, -halfDepth, halfWidth - hillLeft, 2 * halfDepth)
  })
  const windowMap = detailMap(low, paintArea, edge)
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
  const finish = pavementFinish(low, [...slabs, ...cedarJoints])
  function groundMaterial(map, bounds) {
    const mat = new T.MeshLambertMaterial({ map })
    mat.userData.paving = true
    mat.onBeforeCompile = (s) => {
      s.uniforms.groundBounds = { value: bounds }
      s.uniforms.grit = { value: noise }
      s.uniforms.nearPaving = windowMap.tex
      s.uniforms.patchCenter = { value: windowMap.offset }
      s.fragmentShader =
        'uniform sampler2D grit,nearPaving; uniform vec4 patchCenter,groundBounds;\n' +
        s.fragmentShader.replace(
          '#include <map_fragment>',
          `#include <map_fragment>
        vec2 site = (vMapUv * groundBounds.xy + groundBounds.zw)*vec2(1.,-1.);
        vec2 metre = site*vec2(1.,-1.)+vec2(208.,144.);
        vec2 patchUV = .5+(site-patchCenter.xy)*vec2(1.,-1.)/${span}.;
        float closeUp = 1. - smoothstep(${fadeStart}.,${fadeEnd}.,length(site-patchCenter.zw));
        vec2 du = dFdx(patchUV), dv = dFdy(patchUV);
        if(closeUp>0.) {
          vec3 detail = textureGrad(nearPaving,patchUV,du,dv).rgb;
          diffuseColor.rgb = mix(diffuseColor.rgb, detail,closeUp);
        }
        vec3 speck = texture2D(grit,metre*.226).rgb;
        vec3 dirt = texture2D(grit,metre*.037).rgb;
        float lawn = smoothstep(.02,.084,diffuseColor.g - diffuseColor.r);
        float tone = 1. + (speck.r-.875)*.68 + (dirt.r-.875)*.31;
        tone += (speck.b-.5)*.31;
        float clearing=1.-smoothstep(-261.,-246.,site.x);
        tone += clearing*((speck.r-.875)*.83+(dirt.g-.5)*.176);
        tone += lawn*((dirt.g-.5)*.17+(speck.g-.5)*.28);
        diffuseColor.rgb *= tone;`,
        )
      finish(s)
    }
    return mat
  }
  const mat = groundMaterial(map, new T.Vector4(halfWidth * 2, halfDepth * 2, -halfWidth, -halfDepth))
  const hill = groundMaterial(upper, new T.Vector4(west, -hillTop * 2, hillLeft, hillTop))
  landscape(scene, mat, terrainBed, low, hill)
  scene.add(plantingBank(mat))
  exposedRock(scene, low)
  ridges(scene)
  return { image: map.image, focus: windowMap.focus }
}

// Carry the exact same albedo and granular surface over the top of the
// retaining wall. The other side of the wall is the lower, paved turn.
export function plantingBank(mat) {
  const attrs = [],
    uv = []
  function tri(vertices) {
    for (const [x, y, z] of vertices) {
      attrs.push(x, y, z)
      uv.push(0.5 + x / (2 * halfWidth), 0.5 - z / (2 * halfDepth))
    }
  }
  for (const { vertices } of planted) tri(vertices)
  driveCover(tri)
  apronCover(tri)
  // Give narrow shoulders the same grain, joints and ambient shading
  // as their adjacent paths. Tuck the inland edge under the DEM.
  for (const cut of [terraceWall, stairBank, ...cedarCuts, ...laneCuts]) {
    function lip(p, back) {
      const offset = back ? 1.334 : 0.328
      const [x, z] = lipOffset(p, offset)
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
  // The half-metre ground cells are cut back for the walls and risers.
  // Carry the adjoining surface to their exact edges and bury the seam
  // inland. Trace each strip with the high side to the left.
  function shoulder(stations) {
    let previous
    for (const at of stations) {
      const row = [0, 0.44, 0.82, 1.27].map((d, k) => {
        const [x, z] = at(d)
        return [x, surface(...at(d || 0.002)) - (k === 3 ? 0.065 : 0.012), z]
      })
      if (previous)
        for (let k = 1; k < row.length; k++) {
          tri([previous[k - 1], row[k], row[k - 1]])
          tri([row[k], previous[k - 1], previous[k]])
        }
      previous = row
    }
  }
  // The coping above the window well can stand higher than the
  // sidewalk. Carry the slab into its back face at pavement height.
  const well = []
  for (const { a, b, len } of academicWell.spans) {
    const n = Math.ceil(len / 0.29)
    for (let i = well.length ? 1 : 0; i <= n; i++) {
      well.push((d) => {
        const [ax, az] = lipOffset(a, d + 0.301),
          [bx, bz] = lipOffset(b, d + 0.301)
        return [ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n]
      })
    }
  }
  shoulder(well)
  const stone = []
  for (let i = 1; i < entryEdge.length; i++) {
    const [u, v] = entryEdge[i - 1],
      [end, back] = entryEdge[i]
    const n = Math.ceil((end - u) / 0.42)
    for (let j = i === 1 ? 0 : 1; j <= n; j++)
      stone.push((d) => world(academicAxis, u + ((end - u) * j) / n, v + ((back - v) * j) / n + 0.12 + d))
  }
  shoulder(stone)
  for (const [axis, half] of [
    [northAxis, 0.964],
    [southAxis, southHalf],
  ])
    for (const sign of [-1, 1])
      shoulder(
        Array.from({ length: 21 }, (_, i) => (d) => world(axis, sign * (i - 10) * 0.24, sign * (half + d))),
      )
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
  geometry.setAttribute('seam', new T.BufferAttribute(new Float32Array(uv.length), 2))
  geometry.computeVertexNormals()
  const mesh = new T.Mesh(geometry, mat)
  mesh.receiveShadow = true
  return mesh
}
