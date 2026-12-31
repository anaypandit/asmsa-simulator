import {
  steps,
  cornerPier,
  entranceV,
  halfFlight,
  returns,
  stoneWalls,
  posts,
  stairLandings,
} from './frontage.js'
import { treadFinish } from './pavement-finish.js'
import { legacyAxis } from './layout.js'
import { landingStone } from './pavers.js'
import { frame } from './construction.js'
import { random, PI } from './campus.js'
import { courtRadii, courtHeights, courtRun, plazaPoint, plazaSeat } from './landings.js'
import { plazaEntry } from './plaza-entry.js'

export function stairways(art) {
  const { poly, beam } = art
  const rnd = random(206)
  const stone = '#ded2bd',
    edge = '#a3927f',
    nosing = '#e7dcc7'
  const round = (r, a) => [r * Math.cos(a), r * Math.sin(a)]
  function point(sample, r, a, y) {
    const [x, z] = sample(r, a)
    return [x, y, z]
  }
  function tread(sample, inner, outer, start, end, y, shade = stone) {
    // Match chords on successive treads and face the top toward the sky.
    // Backwards normals send the shadow bias into the stone in low sun.
    const n = sample === round ? 108 : 1
    const p = (r, theta, top = y) => point(sample, r, theta, top)
    for (let j = 0; j < n; j++) {
      const a = start + ((end - start) * j) / n,
        b = start + ((end - start) * (j + 1)) / n
      const A = p(outer, a),
        B = p(outer, b),
        D = p(inner, a),
        E = p(inner, b)
      poly([D, E, B, A], shade, treadFinish)
      poly([A, B, p(outer, b, y - 0.57), p(outer, a, y - 0.57)], edge, treadFinish)
      if (inner < 7.33) poly([E, D, p(inner, a, y - 0.48), p(inner, b, y - 0.48)], edge)
      // A continuous shallow bullnose avoids the twists at beam joints.
      const rim = outer + 0.012
      const lip = y - 0.022
      poly([A, B, p(rim, b, lip), p(rim, a, lip)], nosing)
      poly([p(rim, a, lip), p(rim, b, lip), p(rim, b, lip - 0.023), p(rim, a, lip - 0.023)], nosing)
      poly(
        [
          p(rim, a, lip - 0.023),
          p(rim, b, lip - 0.023),
          p(outer, b, lip - 0.029),
          p(outer, a, lip - 0.029),
        ],
        edge,
      )
      if (n === 1 && start) poly([A, D, p(inner, a, y - 0.42), p(outer, a, y - 0.42)], edge)
      if (n === 1 && end) poly([B, E, p(inner, b, y - 0.42), p(outer, b, y - 0.42)], edge)
    }
  }
  // The Student Center has a shallow semicircular landing, with smaller
  // warm gray pavers on the inside of the three concentric nosings.
  const half = PI / 2
  for (let i = 0; i < 3; i++)
    tread(round, courtRadii[i + 1] ?? 7.84, courtRadii[i], -half, half, courtHeights[i])
  const pavers = landingStone()
  const y = courtHeights[2]
  const rim = Array.from({ length: 109 }, (_, i) => point(round, 7.84, half - (PI * i) / 108, y))
  poly(rim, '#ffffff', pavers)
  // The fan meets the tower at a straight joint. Keep the same paving
  // grid all the way under the door and bin.
  poly(
    [
      [-0.81, y, -7.74],
      [-0.81, y, 7.74],
      [0, y, 7.74],
      [0, y, -7.74],
    ],
    '#ffffff',
    pavers,
  )
  art.shape('box', -0.405, y - 0.248, 0, 0.81, 0.482, 15.48, '#c6bfae', 0, treadFinish)
  for (const s of [-1, 1]) {
    const straight = (r, w) => [-w, s * r]
    for (const [i, r] of courtRadii.entries()) {
      const a = courtRadii[i + 1] ?? 7.74
      const width = courtRun * (i + 1)
      tread(straight, a, r, s < 0 ? width : 0, s > 0 ? width : 0, courtHeights[i])
    }
  }
  // Low curved seat beside the planting pocket, with the coping
  // just above the observed line of returns at the inside radius.
  const seat = plazaSeat
  const at = (r, a, y) => point(plazaPoint, r, a, y)
  for (let i = 0; i < 33; i++) {
    const angle = (t) => seat.start + ((seat.end - seat.start) * t) / 33
    const a = angle(i),
      b = angle(i + 1)
    const strip = (ri, ro, h, c) => {
      poly([at(ri, a, h), at(ri, b, h), at(ro, b, h), at(ro, a, h)], c)
      for (const r of [ri, ro]) poly([at(r, a, h), at(r, b, h), at(r, b, -12.36), at(r, a, -12.36)], edge)
      if (i % 4 === 0) beam(at(ri, a, h), at(ro, a, h), 0.012, '#8f816d')
      for (const z of i === 0 ? [a] : i === 32 ? [b] : []) {
        poly([at(ri, z, h), at(ro, z, h), at(ro, z, -12.31), at(ri, z, -12.31)], edge)
      }
    }
    strip(seat.inside, seat.back, seat.cap, '#decfb8')
    // The sloping pavement at the return reaches 194.04 m. Keep the
    // soil above that grade and just beneath the narrow stone coping.
    strip(seat.back, seat.outside - 0.106, -11.953, '#745038')
    strip(seat.outside - 0.11, seat.outside, -11.938, stone)
    if (i === 0 || i === 32) strip(seat.back, seat.outside - 0.11, -11.931, stone)
    if (i % 4 === 2) {
      const p = at(3.691, a, -11.917)
      art.shape('crown', ...p, 0.527, 0.391, 0.556, i % 3 ? '#4d682a' : '#6b7c32', a, art.leaves)
    }
  }
  plazaEntry(art, rnd)
  art.flush()
  // The five short flights leading up from Whittington.
  const F = frame(art, legacyAxis)
  for (const { x0, x1, y } of steps) {
    const top = y + 206
    F.box(x0, x1, entranceV - halfFlight, entranceV + halfFlight, top - 0.48, top, '#ccbfaa', treadFinish)
    F.box(
      x1 - 0.045,
      x1 + 0.018,
      entranceV - halfFlight,
      entranceV + halfFlight,
      top - 0.04,
      top + 0.005,
      nosing,
    )
  }
  // Close the gaps between flights with subtly graded paving. These
  // landings follow the same planes used by the walking controller.
  for (const { x0, x1, y0, y1 } of stairLandings) {
    const a = entranceV - halfFlight,
      b = entranceV + halfFlight
    const low = y1 + 206,
      high = y0 + 206
    F.face(
      [
        [x0, a, high],
        [x0, b, high],
        [x1, b, low],
        [x1, a, low],
      ],
      '#cec4b3',
      treadFinish,
    )
    if (x1 - x0 > 2) {
      const x = (x0 + x1) / 2,
        y = (low + high) / 2 - 0.006
      F.bar([x, a, y], [x, b, y], 0.019, edge)
    }
  }
  // Two upper flights run parallel to Whittington, behind the pair
  // of short projecting walls. Separate slabs carry the three landings.
  for (const [a, b, y] of [
    [-8.577, -6.56, 195.155],
    [-4.36, 3.06, 193.971],
    [5.197, 7.249, 195.129],
  ]) {
    F.box(y < 194 ? 23.891 : 23.36, 25.433, a, b, 192.71, y, '#c8bba5', treadFinish)
  }
  for (const { a, b, y } of returns) {
    const edge = a < 0 ? b : a
    F.box(23.934, 25.484, a, b, 193.34, y, '#b4a588', treadFinish)
    F.box(23.925, 25.472, edge - 0.042, edge + 0.041, y - 0.04, y + 0.005, nosing)
  }
  for (const [a, b, c, d, low, high] of stoneWalls) {
    F.box(a, b, c, d, low, high - 0.11, '#baaba0', art.fieldstone)
    F.box(a - 0.018, b + 0.018, c - 0.021, d + 0.021, high - 0.143, high - 0.103, '#817565')
    F.box(a - 0.038, b + 0.038, c - 0.033, d + 0.033, high - 0.104, high, '#c8bda7')
  }
  // A paired dark handrail bisects the lower run. Its mounting points
  // are anchored to the observed landings, not the smoothed earth raster.
  const iron = '#373636'
  for (const sign of [-1, 1]) {
    const railV = entranceV + 0.113 * sign
    const lip = entranceV + sign * (halfFlight + 0.047)
    let last
    for (const [u, y] of [
      [39.452, 191.421],
      [37.729, 191.953],
      [36.09, 191.972],
      [34.52, 192.109],
      [33.65, 192.318],
      [32.26, 192.463],
      [31.39, 192.698],
      [29.87, 192.827],
      [28.38, 193.378],
      [26.89, 193.507],
      [25.4, 193.959],
    ]) {
      const p = [u, railV, y + 0.904]
      if (last) {
        F.bar(last, p, 0.051, iron, 'cyl')
        F.bar([last[0], lip, last[2] - 0.817], [u, lip, y + 0.087], 0.176, '#c9b9a1')
        F.face(
          [
            [last[0], lip, last[2] - 0.89],
            [u, lip, y],
            [u, lip, y - 0.58],
            [last[0], lip, last[2] - 1.5],
          ],
          '#aa987d',
        )
      }
      F.bar([u, railV, y - 0.202], p, 0.041, iron, 'cyl')
      F.part(u, railV, y + 0.012, 0.085, 0.085, 0.056, iron, art.simple, 0, 'cyl')
      if (sign > 0) F.bar([u, railV - 0.226, y + 0.653], [u, railV, y + 0.653], 0.028, iron)
      last = p
    }
  }
  // Street wall and capped stone piers. The connection to Pine is
  // visible in 2026. The extent towards Cedar remains uncertain.
  const [uCorner, vCorner, yCorner] = cornerPier
  F.part(uCorner, vCorner, yCorner - 1.423, 0.832, 0.92, 2.48, '#a99883', art.fieldstone)
  F.part(uCorner, vCorner, yCorner - 0.104, 1.028, 1.052, 0.203, '#c7bba6')
  for (const [v, y] of posts) {
    F.box(38.851, 39.698, v - 0.401, v + 0.401, 190.58, y - 0.19, '#b8a69a', art.fieldstone)
    F.part(39.275, v, y - 0.193, 0.902, 0.893, 0.107, '#a49785')
    F.part(39.275, v, y - 0.102, 0.956, 0.943, 0.111, '#d8d0bb')
    F.part(39.275, v, y - 0.027, 0.831, 0.82, 0.054, '#cac3b1')
    const dir = Math.sign(v)
    const end = dir === 1 ? vCorner : -38.66
    const n = Math.ceil(Math.abs(end - v) / 1.92)
    const high = (x) =>
      dir < 0
        ? 191.958 - 0.091 * Math.exp(-(((x + 19) / 6.8) ** 2))
        : 191.988 + 0.091 * Math.min(1, Math.max(0, (x - 14) / 9))
    for (let j = 0; j < n; j++) {
      const a = v + ((end - v) * j) / n,
        b = v + ((end - v) * (j + 1)) / n
      const h0 = high(a),
        h1 = high(b)
      for (const u of [39.54, 39.167]) {
        F.face(
          [
            [u, a, h0 - 1.36],
            [u, b, h1 - 1.36],
            [u, b, h1],
            [u, a, h0],
          ],
          '#baaea5',
          art.fieldstone,
        )
      }
      F.face(
        [
          [39.54, a, h0],
          [39.54, b, h1],
          [39.167, b, h1],
          [39.167, a, h0],
        ],
        '#bcb6ac',
      )
      F.bar([39.536, a, h0 - 0.041], [39.536, b, h1 - 0.041], 0.085, '#bcb6ac')
      if (j === n - 1)
        F.face(
          [
            [39.167, b, h1 - 1.36],
            [39.54, b, h1 - 1.36],
            [39.54, b, h1],
            [39.167, b, h1],
          ],
          '#baaea5',
          art.fieldstone,
        )
      if (dir < 0 && j >= 3) continue
      for (const rise of [0.138, 0.788, 0.91])
        F.bar([39.331, a, h0 + rise], [39.331, b, h1 + rise], 0.036, iron)
      F.part(39.331, b, h1 + 0.49, 0.069, 0.069, 1.006, iron)
      for (let k = 0; k < 12; k++) {
        const t = k / 12,
          at = a + (b - a) * t,
          H = h0 + (h1 - h0) * t
        if (Math.abs(at - v) < 0.46) continue
        F.part(39.331, at, H + 0.56, 0.019, 0.02, 0.894, iron)
        F.part(39.331, at, H + 1.02, 0.049, 0.056, 0.109, iron, art.simple, 0, 'cone')
      }
    }
  }
  art.flush()
}
