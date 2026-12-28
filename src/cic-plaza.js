import { cicAxis, local, world, segmentBox } from './layout.js'

// The round pavement, side channel and street stair at Whittington.
// See docs/SURVEY.md. Distances in metres, heights relative to 206 m.
// Airborne ground returns soften the nosings. Use them to fit the two
// landings and flight direction, and the overhead view to estimate pitch.
export const centreU = 6.79,
  centreV = -17.69
export const circleOrigin = world(cicAxis, centreU, centreV)
export const plazaPoint = (r, a) => world(cicAxis, centreU + r * Math.cos(a), centreV + r * Math.sin(a))
export const stairAxis = { x: circleOrigin[0], z: circleOrigin[1], a: cicAxis.a + 0.887 }
export const stairPoint = (u, v) => world(stairAxis, u, v)

// The actual opening between the two tall planters is straight. The
// front wall continues unbroken across both stepped landscape features.
export const head = 7.432,
  toe = 9.784,
  count = 8
export const high = -12.166,
  low = -13.389
export const pitch = (toe - head) / (count - 1),
  rise = (high - low) / count
export const left = -1.906,
  right = 0.558,
  middle = (left + right) / 2
export const plazaSteps = Array.from({ length: count }, (_, i) => {
  const inner = head + (i - 1) * pitch,
    outer = head + i * pitch
  const [x, z] = stairPoint((inner + outer) / 2, middle)
  return { inner, outer, x, z, y: high - i * rise }
})
export const plazaPlanters = [
  [left, -2.565, -3.23, 7.073, 9.872],
  [right, 1.109, 1.791, 6.938, 9.891],
]
// Three pairs of recessed rectangular lights on the riser faces.
// Spacing estimated from the bright centres in the overhead photograph.
export const stepLights = [-1, 1].flatMap((side) =>
  [0, 3, 6].map((i) => ({
    u: plazaSteps[i].outer,
    v: -0.599 + side * (0.571 + i * 0.024),
    y: plazaSteps[i].y - 0.5 * rise,
  })),
)
export const plazaPath = [5.72, 7.12, 9.78, 10.85].map((u) => stairPoint(u, middle))
export const curveEnd = 0.398
export const curveStart = -0.714
export const curveIn = 7.288
export const curveOut = (a) => 9.777 - 0.336 * Math.sin(a + 0.353)
// Bright radial dividers in the city aerial. In the dusk photograph
// both recessed rows face across their bays from the sign side.
export const bayCuts = [curveStart, -0.45, -0.185, 0.081, curveEnd]
export const bayLightHousings = [2, 4].flatMap((i) =>
  [0, 1, 2].map((j) => {
    const a = bayCuts[i]
    const r = curveIn + (curveOut(a) - 0.197 - curveIn) * (0.25 * j + 0.154)
    const y = -12.389 - 0.308 * j + 0.102
    const side = (d) => {
      const [x, z] = plazaPoint(r, a - d / r)
      return [x, y, z]
    }
    return { back: side(0), rim: side(0.055), lamp: side(0.067) }
  }),
)
// Slightly tapered planter footprints, then short annular sections for
// the two closed bays and beds. The ramp remains open behind the north wall.
export const plazaBarriers = plazaPlanters.flatMap(([edge, back, front, start, end]) => {
  const out = []
  for (let j = 0; j < 4; j++) {
    const u = start + ((end - start) * j) / 4,
      w = start + ((end - start) * (j + 1)) / 4
    const outer = back + ((front - back) * (j + 0.75)) / 4
    const v = (edge + outer) / 2
    out.push({
      ...segmentBox(stairPoint(u, v), stairPoint(w, v), Math.abs(outer - edge), 1.633, -13.62),
      kind: 'wall',
    })
  }
  return out
})
for (let i = 0; i < 21; i++) {
  const theta = (j) => curveStart + ((curveEnd - curveStart) * j) / 21
  const centre = (t) => plazaPoint((curveIn + curveOut(t)) * 0.5, t)
  const a = theta(i),
    b = theta(i + 1)
  plazaBarriers.push({
    ...segmentBox(centre(a), centre(b), curveOut(a) - curveIn + 0.03, 1.618, -13.638),
    kind: 'bed',
  })
}

export function stairSurface(x, z) {
  const [u, v] = local(stairAxis, x, z)
  if (u < head - pitch || u >= toe || v < left || v > right) return null
  return plazaSteps[Math.max(0, Math.min(count - 1, 1 + Math.floor((u - head) / pitch)))].y
}
const unit = (t) => Math.min(1, Math.max(0, t))
export function entrySurface(x, z, base, deck) {
  const [u, v] = local(stairAxis, x, z)
  // Ease into the existing sloping apron a little beyond either end.
  const w = unit(
    1.0 - Math.max(0, (6.995 - u) / 0.93, (u - toe - 0.28) / 0.89, (left - v) / 0.6, (v - right) / 0.6),
  )
  if (w) {
    const blend = unit((u - head + pitch * 0.5) / (pitch * count))
    const level = u >= toe ? low : high + (low - high) * blend
    base += (level - base) * w
    if (!deck && u > head - 0.486 && u < toe + 0.071 && v > left - 0.24 && v < right + 0.24)
      base = Math.min(base, Math.max(low - 0.012, level - 0.149))
  }
  if (!deck && u > toe - 0.42 && u < toe + 0.61 && v > -3.248 && v < 2.055)
    base = Math.min(base, low - 0.012)
  if (u > 0 && v > 1.006) {
    const r = Math.hypot(u, v),
      a = Math.atan2(v, u) - 0.887
    if (a >= curveStart - 0.032 && a <= curveEnd + (deck ? 0.014 : 0.061) && r > curveIn - 0.56) {
      const edge = curveOut(a),
        f = unit((r - curveIn) / (edge - curveIn))
      const foot = -13.58 + Math.max(0, (-0.25 - a) * 0.364) + Math.max(0, (a - 0.107) * 0.776)
      if (r < edge + 0.99) {
        // A smooth strip of sidewalk meets a vertical curb. Lower only
        // the terrain cells hidden behind the closed front of the bed.
        const ramp = -12.074 + f * (foot + 12.074)
        const target =
          !deck && r > curveIn - 0.059 && r < edge - 0.49
            ? Math.max(foot, ramp - 0.558)
            : r >= edge - 0.49
              ? foot
              : ramp
        base += (target - base) * unit((edge + 0.95 - r) / 0.47) * unit((r - curveIn + 0.56) / 0.35)
      }
    }
  }
  return base
}

// The line of high returns (about 195.3 m) extends diagonally from
// the Whittington corner toward the last stair. Its inner end is
// obscured by the projecting gallery. Share the alignment between
// render, collision, ground and illumination.
export const signEdge = (u) => -9.79 + 0.535 * (u - 20.47)
export const signStart = centreU + curveOut(curveEnd) * Math.cos(curveEnd)
export const signReturn = centreV + (signStart - centreU) * Math.tan(curveEnd)
// Camera alignment with the Whittington photograph places the far
// end beneath the cantilever. The low planter return meets the wall
// before this end. The hidden extent remains an estimate.
export const signTip = 13.24
// Centers estimated on the front plane from ASMSA's dusk photograph.
export const wallSpots = [-2.246, -0.577, 1.129]
export const wallShrubs = [-3.494, -1.684, 0.175, 1.57]
// Keep the paving edge, low stone border and planting on one outline.
export const wallBed = [
  [-4.112, 0.06],
  [-4.02, 0.85],
  [-3.79, 1.08],
  [-2.77, 1.33],
  [-1.192, 1.577],
  [0.505, 1.536],
  [2.126, 1.385],
  [1.942, 0.76],
  [1.513, 0.064],
]
export const cicSign = segmentBox(
  world(cicAxis, 20.47, -9.79),
  world(cicAxis, signTip, signEdge(signTip)),
  0.51,
  3.16,
  -13.84,
)
export const cicReturn = segmentBox(
  world(cicAxis, signStart, signReturn),
  world(cicAxis, signStart, signEdge(signStart)),
  0.258,
  1.94,
  -13.84,
)
export const signHead = centreU + curveIn * Math.cos(curveEnd)
export const signRim = (u) => centreV + (u - centreU) * Math.tan(curveEnd)

// There is a narrow planted slope between the curved concrete seating
// and the name wall. Only the apron behind the masonry is level.
export const signLevel = 193.87
export const signSoil = (u) => signLevel - 0.951 * unit((u - signHead) / (signStart - signHead))
// Fit two changes of pitch across the street-side apron, using the 141
// classified ground returns in front of the lettering. Ease back into
// the original pavement beyond the observed area. Stop under the wall.
export function wallApproach(x, z, base) {
  const [s, d] = local(cicSign, x, z)
  const t = unit(
    Math.min(
      (d + 0.08) / 0.29,
      (4.35 - d) / 0.86,
      (s + 5.11) / 0.74,
      (2.49 - s) / 0.42,
      (1.513 + 0.535 * d - s) / 0.121,
    ),
  )
  if (!t) return base
  const height =
    -13.13351 +
    0.03906 * s -
    0.14178 * d +
    0.02907 * Math.min(0, s + 1.1) +
    0.03943 * Math.max(0, d - 2.24 - 0.33 * s)
  return base + (height - base) * t * t * (3 - 2 * t)
}
const bedAxis = (u) => world(cicAxis, u, (signRim(u) + signEdge(u)) / 2)
plazaBarriers.push({
  ...segmentBox(bedAxis(signHead), bedAxis(signStart), 1.273, 1.575, -13.637),
  kind: 'bed',
})
