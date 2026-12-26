import { courtIsland, lotMulch } from './parking.js'
import {
  southAxis,
  southHalf,
  southTreads,
  riprap,
  courtStone,
  islandBed,
  upperDrain,
  bankDividers,
} from './residence-court.js'
import { frame } from './construction.js'
import { datum } from './elevation.js'
import { walkDistance } from './walk-edges.js'
import { stoneFinish, treadFinish } from './pavement-finish.js'
import { circle, stroke } from './paint.js'
import { random, surface } from './campus.js'

// Bright rough strips between each walk and the residence facade, and
// the deeper pockets behind the end bays. Leave the doorway cuts clear.
const beds = [-1, 1].map((s) =>
  [
    [-85.93, 12.977],
    [-84.815, 12.886],
    [-80.964, 12.567],
    [-51.544, 9.194],
    [-44.92, 8.472],
    [-42.143, 8.056],
    [-42.149, 11.12],
    [-51.631, 11.12],
    [-51.811, 12.25],
    [-79.62, 12.25],
    [-79.62, 19.401],
    [-84.53, 19.401],
    [-85.071, 16.619],
    [-85.592, 14.327],
  ].map(([x, z]) => [s < 0 && x < -82 ? x + 0.018 : x, s * z]),
)

// A small world-space tile gives the broad drainage bed a fine broken
// surface without drawing tens of thousands of individual pebbles every
// time the detailed ground window moves.
let crushed
function chips(g) {
  if (!crushed) {
    crushed = document.createElement('canvas')
    crushed.width = crushed.height = 192
    const q = crushed.getContext('2d')
    const rnd = random(7825)
    for (let i = 0; i < 10240; i++) {
      const x = 192 * rnd(),
        y = 192 * rnd(),
        w = 0.57 + 2.77 * rnd(),
        h = w * (0.46 + 0.36 * rnd())
      q.beginPath()
      q.moveTo(x - w * 0.5, y)
      q.lineTo(x - w * 0.21, y - h)
      q.lineTo(x + w * 0.47, y - h * 0.16)
      q.lineTo(x + w * 0.24, y + h * 0.51)
      q.lineTo(x - w * 0.36, y + h * 0.31)
      q.closePath()
      q.fillStyle = rnd() < 0.43 ? '#fcf6ea82' : '#26221d70'
      q.fill()
    }
  }
  g.save()
  g.clip()
  const pitch = 0.021
  g.scale(pitch, pitch)
  g.fillStyle = g.createPattern(crushed, 'repeat')
  g.fillRect(-112 / pitch, -35 / pitch, 72 / pitch, 60 / pitch)
  g.restore()
}

export function courtFinish(g, diagram, near, area) {
  if (!near(-77, 0, 35)) return
  function gravel(line, tint) {
    area(g, line, diagram ? '#c5bfb3' : tint)
    if (!diagram) chips(g)
  }
  gravel(courtStone, '#777573')
  gravel(courtIsland, '#a49d90')
  area(g, upperDrain, '#d4cbbb')
  area(g, islandBed, diagram ? '#bdad92' : '#77543c')
  stroke(g, [...islandBed, islandBed[0]], '#c5bcaa', 0.15)
  area(g, lotMulch, diagram ? '#bdad92' : '#876949')
  for (const bed of beds) gravel(bed, '#aea391')
  // Narrow planting cut below the masonry blade between the north doors.
  area(
    g,
    [
      [-83.65, -21.58],
      [-79.94, -21.58],
      [-79.94, -20.808],
      [-83.65, -20.808],
    ],
    diagram ? '#a9b79a' : '#69523d',
  )
  if (!diagram) {
    stroke(g, riprap, '#544e46a8', 0.745)
    circle(g, -89.18, -26.615, 0.335, '#716958')
    circle(g, -89.18, -26.615, 0.26, '#5c5951')
  }
}

function southStair(art) {
  const { face, bar } = frame(art, southAxis)
  const w = southHalf
  for (const [i, [a, b, y0, y1]] of southTreads.entries()) {
    const h0 = y0 + datum,
      h1 = y1 + datum
    const quad = (corners, tint) => face(corners, tint, treadFinish)
    quad(
      [
        [a, -w, h0],
        [a, w, h0],
        [b, w, h1],
        [b, -w, h1],
      ],
      '#d8cdbb',
    )
    quad(
      [
        [b, -w, h1],
        [b, w, h1],
        [b, w, h1 - 0.46],
        [b, -w, h1 - 0.46],
      ],
      '#ae9d89',
    )
    if (!i)
      quad(
        [
          [a, w, h0],
          [a, -w, h0],
          [a, -w, h0 - 0.46],
          [a, w, h0 - 0.46],
        ],
        '#ae9d89',
      )
    for (const v of [-w, w]) {
      const points = [
        [a, v, h0],
        [a, v, h0 - 0.46],
        [b, v, h1 - 0.46],
        [b, v, h1],
      ]
      quad(v > 0 ? points : points.reverse(), '#ae9d89')
    }
    if (i < southTreads.length - 1) {
      bar([b, -w, h1 - 0.012], [b, w, h1 - 0.012], 0.027, '#e8dbc4')
      const top = h1 + 0.002 + ((h0 - h1) * 0.05) / (b - a)
      quad(
        [
          [b - 0.071, -w, top],
          [b - 0.071, w, top],
          [b - 0.028, w, top],
          [b - 0.028, -w, top],
        ],
        '#a7967e',
      )
    }
  }
}

// The stone rim and both beds are visible from above. Sizes and individual
// pieces are illustrative. Sink each rock into its own point on the grade.
export function courtLandscape(art, low, bush, tuft) {
  southStair(art)
  const rng = random(2508)
  const colors = ['#847866', '#a39481', '#97897b', '#b2aa9a', '#c0b5a4', '#908573']
  function rock(x, z, w) {
    const h = w * (0.482 + 0.33 * rng())
    const tint = colors[Math.floor(colors.length * rng())]
    art.shape(
      'stone' + Math.floor(rng() * 3),
      x,
      surface(x, z) + 0.16 * h,
      z,
      w,
      h,
      w * (0.68 + 0.27 * rng()),
      tint,
      6.28 * rng(),
      stoneFinish,
      (rng() - 0.5) * 0.31,
      (rng() - 0.5) * 0.35,
    )
  }
  for (let i = 1; i < riprap.length; i++) {
    const [x, z] = riprap[i - 1],
      [a, b] = riprap[i]
    const n = Math.ceil(Math.hypot(x - a, z - b) / 0.394)
    for (let j = 0; j < n; j++) {
      const t = (j + 0.33) / n
      const u = x + (a - x) * t,
        v = z + (b - z) * t
      rock(u + 0.19 * rng(), v, 0.337 + 0.22 * rng())
      if (!low) rock(u - 0.24, v + 0.15, 0.223 + 0.179 * rng())
    }
  }
  for (let i = 0; i < (low ? 99 : 220); i++) {
    const z = -29.83 + 4.11 * rng()
    const x = -88.36 + 3.62 * rng()
    if (x > -85.42 - 0.31 * (z + 26) || z > -25.8 + 0.39 * (x + 88)) continue
    rock(x, z, 0.165 + 0.267 * rng())
  }
  for (const s of [-1, 1])
    for (let i = 0; i < (low ? 72 : 164); i++) {
      const z = 13.44 + 5.68 * rng()
      const x = -84.791 + 0.191 * (z - 13.44) + 2.93 * rng()
      if (x < -84.75 + 0.21 * (z - 13.44) || x > -81.01) continue
      const diameter = s < 0 ? 0.092 + 0.144 * rng() : 0.151 + 0.259 * rng()
      if (walkDistance(x, s * z) > diameter * 0.54) rock(x, s * z, diameter)
    }
  for (const [k, run] of bankDividers.entries()) {
    for (let i = 1; i < run.length; i++) {
      const [x, z] = run[i - 1],
        [a, b] = run[i]
      const n = Math.ceil(Math.hypot(a - x, b - z) / 0.44)
      const edge = (t) => {
        const u = x + (a - x) * t,
          v = z + (b - z) * t
        return [u, surface(u, v) + 0.047, v]
      }
      for (let j = 0; j < n; j++) {
        art.beam(
          edge(j / n),
          edge((j + 0.979) / n),
          0.168 + 0.041 * k,
          rng() < 0.47 ? '#bdad95' : '#c7bca8',
          'box',
          stoneFinish,
        )
      }
    }
  }
  bush(-98.681, -3.035, 0.681, 0.756)
  bush(-109.216, 3.183, 0.597, 0.741)
  for (let i = 0; i < 8; i++) rock(-109.573 + 1.818 * rng(), 2.324 + 0.48 * rng(), 0.246 + 0.225 * rng())
  // Bunchgrasses flank the two sides of the gravel cut in the photo
  // of the north wing. Leave a gap alongside the concrete and doors.
  for (const [a, b, count] of [
    [-83.861, -18.902, 6],
    [-81.887, -17.389, 5],
    [-84.442, -14.836, 4],
  ]) {
    for (let j = 0; j < count; j++) {
      const x = a - 0.066 * j,
        z = b + 0.301 * j
      for (let k = 0; k < (low ? 2 : 4); k++) {
        const u = x + (rng() - 0.5) * 0.577,
          v = z + (rng() - 0.5) * 0.295
        if (walkDistance(u, v) < 0.38) continue
        tuft(
          u,
          v,
          0.623 + 0.408 * rng(),
          0.858 + 0.259 * rng(),
          surface(u, v) - 0.048,
          rng() < 0.57 ? '#93845d' : '#706942',
        )
      }
    }
  }
}
