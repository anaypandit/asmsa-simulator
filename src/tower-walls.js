import { capHeight, stairCaps, firstCap, rear, end, turnLevel, lower, upper } from './terraces.js'

// Drawing axes are x, z and absolute elevation. The guard and side rails
// sit on the stair landings, not on the sloping faces of the planter.
export function towerWalls({ box, face, bar }, s, brick, base, band) {
  const stone = '#dfd7c6',
    top = '#e8e2d2',
    drip = '#ada48e',
    metal = '#888981',
    rail = '#626561'
  const z = (v) => s * v
  const span = (x1, x2, a, b, y1, y2, color, mat) =>
    box(x1, x2, ...(s > 0 ? [a, b] : [-b, -a]), y1, y2, color, mat)
  const course = [207.84, 208.91, 209.98, 211.05, 212.12]
  // A long face follows the actual pitch. The wider cap wraps around
  // both edges and has a narrow shadow groove under the projecting lip.
  function ramp(x1, x2, a, b, lo, hi, h, shade, mat) {
    for (const x of [x1, x2])
      face(
        [
          [x, z(a), lo],
          [x, z(b), hi],
          [x, z(b), hi + h],
          [x, z(a), lo + h],
        ],
        shade,
        mat,
      )
    for (const [k, v] of [
      [a, lo],
      [b, hi],
    ])
      face(
        [
          [x1, z(k), v],
          [x2, z(k), v],
          [x2, z(k), v + h],
          [x1, z(k), v + h],
        ],
        shade,
        mat,
      )
    face(
      [
        [x1, z(a), lo],
        [x2, z(a), lo],
        [x2, z(b), hi],
        [x1, z(b), hi],
      ],
      shade,
      mat,
    )
    face(
      [
        [x1, z(a), lo + h],
        [x2, z(a), lo + h],
        [x2, z(b), hi + h],
        [x1, z(b), hi + h],
      ],
      shade,
      mat,
    )
  }
  for (const [i, { x, half, width, start: a, stop: b, slope }] of stairCaps.entries()) {
    const c = capHeight(i, a),
      d = capHeight(i, b)
    const x1 = x - half,
      x2 = x + half
    const lo = i === 0 ? 209.98 : 205.47
    // Vertical returns at each corner close the end grain of the wall.
    for (const side of [x1, x2]) {
      face(
        [
          [side, z(a), lo],
          [side, z(b), lo],
          [side, z(b), d - 0.107],
          [side, z(a), c - 0.107],
        ],
        base,
        brick,
      )
    }
    for (const [v, h] of [
      [a, c],
      [b, d],
    ])
      face(
        [
          [x1, z(v), lo],
          [x2, z(v), lo],
          [x2, z(v), h - 0.101],
          [x1, z(v), h - 0.101],
        ],
        base,
        brick,
      )
    // Fill the stair divider below the start of the highest flight.
    if (!i) span(x1, x2, 5.439, b, 205.37, lo, base, brick)
    // A bonded horizontal course runs across each face and stops
    // where the inclined stone crosses that height.
    for (const h of course) {
      const cut = 8 + (h + 0.163 - stairCaps[i].height) / slope
      const u = slope > 0 ? Math.max(a, cut) : a,
        v = slope > 0 ? b : Math.min(cut, b)
      if (v > u + 0.02) span(x1 - 0.006, x2 + 0.006, u, v, h, h + 0.053, band)
    }
    ramp(x - width / 2 + 0.019, x + width / 2 - 0.019, a, b, c - 0.155, d - 0.155, 0.049, drip)
    ramp(x - width / 2, x + width / 2, a, b, c - 0.124, d - 0.124, 0.124, stone)
    for (let side = -1; side <= 1; side += 2) {
      const edge = x + side * (width / 2 - 0.021)
      bar([edge, z(a), c - 0.009], [edge, z(b), d - 0.009], 0.023, top)
    }
    if (i === 0) {
      // On the top landing the brick drops to floor level. The narrow
      // horizontal rails are visible in the original panorama.
      const level = 206 + upper
      span(x1, x2, 5.437, a, lo, level - 0.093, base, brick)
      span(x - width / 2, x + width / 2, 5.438, a + 0.008, level - 0.109, level + 0.024, top)
      for (const y of course) span(x1 - 0.006, x2 + 0.006, 5.441, a, y, y + 0.053, band)
      for (const v of [5.49, 6.77, a - 0.044])
        span(x - 0.024, x + 0.024, v - 0.028, v + 0.028, level, level + 1.09, rail)
      for (let j = 0; j < 9; j++) {
        const y = level + 0.114 + 0.121 * j
        span(x - 0.022, x + 0.022, 5.46, a, y, y + (j === 8 ? 0.052 : 0.018), metal)
      }
    } else {
      span(x1, x2, b, end + 0.065, 205.37, d - 0.1, base, brick)
      span(x1, x2, 7.582, a, 205.37, c - 0.102, base, brick)
      for (const h of course) {
        if (h + 0.16 < c) span(x1 - 0.006, x2 + 0.006, 7.593, a, h, h + 0.053, band)
        if (h + 0.16 < d) span(x1 - 0.006, x2 + 0.006, b, end + 0.065, h, h + 0.053, band)
      }
      span(x - width / 2, x + width / 2, b, end + 0.105, d - 0.123, d, top)
      span(x - width / 2, x + width / 2, 7.56, a, c - 0.126, c, top)
      // A fine expansion joint beside the far landing.
      span(x2 + 0.004, x2 + 0.013, b - 0.012, b + 0.018, 205.97, d - 0.12, stone)
    }
  }
  const plane = (p, t) => [p, z(t), firstCap(p)]
  for (const [u, v] of [
    [-4.75, -4.54],
    [-4.54, -3.214],
  ]) {
    for (const off of [7.63, 8.092]) {
      const low = 205.66
      face(
        [
          [u, z(off), low],
          [v, z(off), low],
          [v, z(off), firstCap(v) - 0.103],
          [u, z(off), firstCap(u) - 0.103],
        ],
        base,
        brick,
      )
    }
    const a = 7.586,
      b = 8.143
    face([plane(u, a), plane(v, a), plane(v, b), plane(u, b)], top)
    for (const side of [a, b])
      face(
        [
          plane(u, side),
          plane(v, side),
          [v, z(side), firstCap(v) - 0.126],
          [u, z(side), firstCap(u) - 0.126],
        ],
        stone,
      )
  }
  const toe = -3.214
  span(toe - 0.014, toe, 7.629, 8.093, 205.44, firstCap(toe) - 0.112, base, brick)
  span(toe - 0.066, toe + 0.025, 7.586, 8.143, firstCap(toe) - 0.127, firstCap(toe), stone)

  // Exposed turning decks. The photograph shows the open horizontal
  // guard on the administration side, with a short brick return at each end.
  const y0 = 206 + turnLevel
  span(rear, -4.764, end - 0.151, end + 0.056, y0 - 0.308, y0 - 0.008, '#555857')
  span(rear, -4.763, end - 0.129, end + 0.048, y0 - 0.061, y0 + 0.022, '#bdbbab')
  for (const [a, b] of [
    [rear, -8.89],
    [-5.46, -4.775],
  ]) {
    span(a, b, end - 0.33, end + 0.046, y0, y0 + 1.041, base, brick)
    span(a - 0.043, b + 0.046, end - 0.377, end + 0.091, y0 + 1.017, y0 + 1.14, stone)
  }
  for (let j = 0; j <= 4; j++) {
    const x = -8.84 + j * 0.834
    span(x - 0.028, x + 0.028, end - 0.072, end + 0.018, y0 - 0.13, y0 + 1.078, rail)
  }
  for (let i = 0; i < 9; i++) {
    const y = y0 + 0.124 + i * 0.12
    span(-8.921, -5.452, end - 0.052, end + 0.009, y, y + (i === 8 ? 0.056 : 0.025), metal)
  }
  // Wall-mounted grab rail opposite each central rail. The short
  // sections at either end return to the brick beyond the last tread.
  for (const [x, from, to] of [
    [rear + 0.136, upper + 0.924, turnLevel + 0.925],
    [-6.873, lower + 0.951, turnLevel + 0.95],
  ]) {
    const A = 206 + from,
      B = 206 + to
    const a = 8.195,
      b = 17.62
    bar([x, z(a), A], [x, z(b), B], 0.049, rail, 'cyl')
    bar([x, z(a - 0.395), A], [x, z(a), A], 0.049, rail, 'cyl')
    bar([x, z(b), B], [x, z(b + 0.33), B], 0.049, rail, 'cyl')
    for (let k = 0; k <= 7; k++) {
      const q = k / 7,
        t = z(a + q * (b - a)),
        y = A + q * (B - A)
      bar([x, t, y], [x, t, y - 0.086], 0.031, rail, 'cyl')
      bar([x, t, y - 0.086], [x - 0.166, t, y - 0.086], 0.027, rail, 'cyl')
    }
  }
}
