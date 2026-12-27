// These fittings follow the existing surveyed planes in roofs.js.
// Positions of the small rooftop projections come from the March
// returns. The metal folds, louvers and sections are interpretations.
const slate = '#424753'
const fold = '#29303b'
const coping = '#e4e0d5'
const gutter = '#694e3a'

function vent({ face, bar, box }, hand, v) {
  const u = 0.03 + hand * 4.008
  const y = 220.29 - 1.26 * 4.008
  const at = (a, b, inset = 0) => [u - hand * inset, v + a, y + b]
  // A shallow, triangular louver. The two planes meet the steep
  // slope at the high end of the little dormer.
  const peak = at(0, 0.877, -0.049)
  const ridge = at(0, 0.877, 0.707)
  const left = at(-0.856, 0.036)
  const right = at(0.856, 0.036)
  face([left, right, at(0, 0.831)], '#171b21')
  for (let i = 0; i < 5; i++) {
    const h = 0.126 + 0.118 * i
    const w = (0.811 - h) * 1.042
    face([at(-w, h, -0.052), at(w, h, -0.052), at(w, h + 0.064), at(-w, h + 0.064)], '#525056')
  }
  for (const s of [-1, 1]) {
    const p = at(s * 0.932, 0.04, -0.049)
    const base = at(s * 0.932, 0.04, 0.042)
    const sheet = [p, base, ridge, peak]
    face(s === hand ? sheet.reverse() : sheet, '#898987')
    bar(p, peak, 0.061, fold)
    bar(base, ridge, 0.072, '#313542')
  }
  bar(ridge, peak, 0.057, slate)
  box(u - 0.055, u + 0.055, v - 0.93, v + 0.93, y - 0.06, y + 0.075, fold)
}

function hatch({ face, bar }) {
  // A separate light rectangle near the foot of the west slope.
  // The photograph does not resolve the type of covering.
  const top = (u, v) => [u, v, 214.452 + (u + 4.78) * 0.868]
  const rim = [top(-5.13, -6.526), top(-5.13, -5.493), top(-4.37, -5.493), top(-4.37, -6.526)]
  const under = ([u, v]) => [u, v, 220.219 + 1.26 * u]
  face(rim, '#93979a')
  for (let i = 0; i < 4; i++) {
    const a = rim[i]
    const b = rim[(i + 1) % 4]
    face([a, b, under(b), under(a)], '#65594d')
    bar(a, b, 0.067, '#b7b5ad')
    bar(under(a), under(b), 0.104, fold)
  }
  const p = top(-5.096, -5.951)
  bar([p[0], p[1] - 0.113, p[2]], [p[0], p[1] + 0.113, p[2]], 0.056, fold)
}

// The ridge is a folded cap with a turned-down edge over the standing
// seams. Square-cut gutters continue to the projecting end stones.
function metal({ box, face, bar }, x, peak, w, a, b, pitch) {
  for (const s of [-1, 1]) {
    const point = (t, v, rise) => [x + s * t, v, peak - pitch * t + rise]
    const strip = (r, y, t, h, paint) => {
      const points = [point(r, a, y), point(r, b, y), point(t, b, h), point(t, a, h)]
      face(s > 0 ? points : points.reverse(), paint)
    }
    strip(0, 0.08, 0.171, 0.103, '#353c49')
    strip(0.171, 0.103, 0.171, 0.014, fold)
    strip(w - 0.046, 0.059, w, 0.06, '#52463f')
    const u = x + s * w,
      y = peak - pitch * w
    const from = a < 0 ? -9.12 : a
    const to = a < 0 ? 11.598 : 15.278
    box(u - 0.113, u + 0.113, from, to, y - 0.17, y + 0.05, gutter)
    box(u - 0.132, u + 0.132, from, to, y + 0.014, y + 0.059, '#745742')
    box(u - 0.106, u + 0.106, from, to, y - 0.203, y - 0.161, '#483428')
  }
  bar([x, a, peak + 0.08], [x, b, peak + 0.08], 0.054, fold)
}

// The two external gables and the taller gable behind the rose have
// a projecting stone coping. Cover the edges of the solid roof facets
// with brick below the slim pale cap and turn it out over the corners.
function end(G, art, brick, v, wall) {
  const { box, face, bar } = G
  const small = v > 13
  const x = small ? 0.07 : 0.03
  const w = small ? 3.78 : 5.49
  const top = small ? 219.25 : 221.11
  const inner = small ? 14.96 : v < 0 ? -8.58 : 11.22
  const eave = small ? 213.649 : 213.36
  const p = (t, z, drop = 0) => [x + t, z, top - 1.26 * Math.abs(t) - drop]
  const outer = Math.sign(v)
  // Keep the brick face on its original stations. The tall gables
  // have a deeper masonry edge around the ends of the metal sheets.
  const lining = 1.061
  const lip = v + outer * 0.013
  const plumb = (t) => [x + t, wall, eave]
  for (const s of [-1, 1]) {
    const d = s * w
    const edge = x + d
    const y = top - w * 1.26
    const a = Math.min(v, inner)
    const b = Math.max(v, inner)
    const left = Math.min(edge + s * 0.128, edge - s * 0.311)
    const right = Math.max(edge + s * 0.128, edge - s * 0.311)
    const panel = [plumb(0), plumb(d), p(d, wall, 0.18), p(0, wall, 0.18)]
    face(s === outer ? panel : panel.reverse(), brick, art.masonry)
    const back = inner - outer * 0.009
    const returnSide = [p(0, back, 0.196), p(d, back, 0.196), p(d, back, 0.887), p(0, back, 0.887)]
    face(s === outer ? returnSide : returnSide.reverse(), brick, art.masonry)
    face([p(d, inner, 0.18), p(d, wall, 0.18), plumb(d), [edge, inner, eave]], brick, art.masonry)
    if (!small) {
      // Cover the cut sheet-metal ends that sit inside the masonry.
      const edgeFace = [p(0, lip, 0.194), p(d, lip, 0.194), p(d, lip, lining), p(0, lip, lining)]
      face(s === outer ? edgeFace.reverse() : edgeFace, brick, art.masonry)
      face([p(0, lip, lining), p(d, lip, lining), p(d, wall, 1.117), p(0, wall, 1.117)], '#cabda7')
    }
    for (const [z, outward] of [
      [a, -1],
      [b, 1],
    ]) {
      const r = z + outward * 0.017
      face([p(0, r), p(d, r), p(d, r, 0.191), p(0, r, 0.191)], coping)
      bar(p(0, r, 0.198), p(d, r, 0.198), 0.041, '#b8ae9d')
    }
    if (!small)
      box(left + 0.046, right - 0.046, a + 0.016, b - 0.016, y - 1.062, y + 0.066, brick, art.masonry)
    box(left, right, a - 0.031, b + 0.031, y + 0.025, y + 0.249, coping)
    box(left + 0.023, right - 0.023, a - 0.024, b + 0.024, y - 0.047, y + 0.049, '#b6aa97')
    // Dark apron flashing against the back of each raised gable.
    const far = inner + (inner < v ? -0.141 : 0.141)
    const drop = 0.749
    face([p(0, inner, drop), p(d, inner, drop), p(d, far, drop), p(0, far, drop)], fold)
    const z = inner + (inner < v ? -0.029 : 0.029)
    face([p(0, z, 0.62), p(d, z, 0.62), p(d, z, drop), p(0, z, drop)], slate)
  }
}

export function chapelRoof(G, art, brick) {
  const { box, bar, face } = G
  end(G, art, brick, -9.36, -9.08)
  end(G, art, brick, 11.92, 11.48)
  end(G, art, brick, 15.68, 15.39)
  metal(G, 0.03, 220.29, 5.61, -8.592, 11.239, 1.26)
  metal(G, 0.07, 218.47, 3.78, 11.494, 14.969, 1.265)
  // Counterflashing runs up the smaller roof in short overlapping
  // steps, visible to the left of the rose in the October 2024 view.
  for (const side of [-1, 1]) {
    const p = (r, z, dy) => [0.07 + side * r, z, 218.47 - 1.265 * r + dy]
    face([p(0, 11.465, 0.089), p(0, 11.798, 0.089), p(3.773, 11.798, 0.089), p(3.773, 11.465, 0.089)], fold)
    for (let i = 0; i < 18; i++) {
      const start = i * 0.21
      const a = p(start, 11.499, 0.184)
      const b = p(start + 0.21, 11.499, 0.048)
      face([a, [b[0], a[1], a[2]], b, p(start, 11.499, 0.048)], '#625b52')
    }
    for (const center of [-2.16, 4.65]) vent(G, side, center)
  }
  hatch(G)
  // The cross sits on the rear ridge. The near one has a short cap.
  box(-0.213, 0.275, -9.214, -8.796, 221.02, 221.438, coping)
  box(-0.065, 0.127, -9.117, -8.912, 221.328, 222.553, coping)
  box(-0.45, 0.51, -9.127, -8.903, 222.17, 222.344, coping)
  box(-0.157, 0.221, 11.225, 11.921, 221.005, 221.391, coping)
  // The west downspouts run beside the masonry ribs. End them on
  // the short canopy or above grade, keeping the walkway clear.
  for (const [v, base] of [
    [-2.093, 209.698],
    [8.631, 206.561],
  ]) {
    bar([-5.593, v, 213.111], [-5.312, v, 212.748], 0.098, '#493a32')
    box(-5.365, -5.257, v - 0.061, v + 0.061, base, 212.781, '#493a32')
    for (let y = base + 0.323; y < 212.76; y += 1.96)
      box(-5.377, -5.229, v - 0.069, v + 0.069, y, y + 0.044, '#6a5744')
  }
}

// The white membrane turns up the sides of the low wing. A narrow
// gutter and downpipes continue along the lawn elevation.
export function wingRoof({ box, face, bar }) {
  const height = (v) => 210.1148 - 0.01884 * v
  const edge = (u, v, d = 0.016) => [u, v, height(v) + d]
  const metal = '#dcd9ce'
  const slope = (a, b, c, d, color) => face([edge(a, c), edge(a, d), edge(b, d), edge(b, c)], color)
  const north = 11.28
  const south = 16.92
  const l = -9.48
  const r = 9.57
  slope(l, -3.561, north, south, '#eeeae4')
  slope(3.709, r, north, south, '#eae4dc')
  slope(-3.561, 3.709, 15.388, south, '#edebe6')
  for (const [u, sign] of [
    [-9.18, 1],
    [9.24, -1],
  ]) {
    const inner = u + sign * 0.088
    const end = u - sign * 0.147
    face(
      [
        edge(inner, north, 0.198),
        edge(inner, 16.69, 0.198),
        edge(end, 16.69, 0.198),
        edge(end, north, 0.198),
      ],
      metal,
    )
    for (const x of [inner, end])
      face([edge(x, north), edge(x, 16.69), edge(x, 16.69, 0.198), edge(x, north, 0.198)], '#c7bfb5')
    face([edge(inner, 16.69), edge(inner, 16.69, 0.198), edge(end, 16.69, 0.198), edge(end, 16.69)], metal)
    // The apron runs all the way round the projecting brickwork.
    const side = sign < 0 ? 3.738 : -3.588
    face(
      [edge(side, 11.41), edge(side, 11.41, 0.178), edge(side, 15.39, 0.178), edge(side, 15.39)],
      '#e1ddd5',
    )
    bar(edge(inner, 16.613, 0.167), edge(inner + sign * 0.214, 16.864, 0.026), 0.051, '#ded9cb')
    for (let v = 12.27; v < 15.9; v += 0.991)
      bar(edge(inner, v, 0.019), edge(side, v, 0.019), 0.012, '#d9d3c5')
    const n = sign < 0 ? 5.47 : -5.22
    box(Math.min(inner, n), Math.max(inner, n), 11.313, 11.52, 209.902, 210.092, '#d3ccc0')
  }
  box(-3.591, 3.739, 15.385, 15.416, 209.825, 210.003, '#ece7d8')
  box(l, r, 16.837, 16.936, 209.567, 209.824, '#59483f')
  box(l, r, 16.859, 16.949, 209.768, 209.807, '#75604d')
  box(l, r, 16.862, 16.944, 209.628, 209.658, '#785c49')
  for (let u = -9.122; u < 9.275; u += 0.6096) {
    box(u - 0.012, u + 0.012, 16.923, 16.96, 209.603, 209.78, '#655246')
  }
  for (const u of [-8.893, 8.97]) {
    box(u - 0.052, u + 0.052, 16.654, 16.759, 206.243, 209.517, '#5a483a')
    bar([u, 16.708, 209.47], [u, 16.872, 209.604], 0.105, '#5a483a')
    for (const y of [206.663, 208.385, 209.383])
      box(u - 0.062, u + 0.062, 16.588, 16.771, y, y + 0.046, '#726252')
  }
}
