// Harris A100 photo 8 and A200, S-1 / S-2. The materials follow
// the visible stair. The new paint and LVT selections are unknown.
export const stringer = 'enamel #555954'
export const tread = 'studs #b87055'
export const grip = 'enamel #839b93'
const lip = 'enamel #af6447'
const soffit = 'enamel #3c4541'
const baluster = 'enamel #526862'

// A closed riser, steel pan with a thin rubber insert and a smooth,
// rolled edge. The landing tread is a short nose over the turn only.
export function pan(g, x, y, z, span, depth, rise, side, metal, finish) {
  const edge = z - side * depth * 0.5
  const nose = edge - side * 0.009
  const last = depth < 0.07
  const ends = span * 0.5
  g.box(x, y - rise / 2 - 0.011, edge + side * 0.019, span, rise + 0.003, 0.034, 'riserPaint #797d76')
  if (!last) g.box(x, y - 0.063, z + side * 0.02, span, 0.079, depth - 0.039, metal)
  // Abut the rolled front and raised face. Even a thin overlap
  // of the top planes shimmers in a grazing view along the run.
  g.box(x, y - (last ? 0.012 : 0.013), z + side * 0.00725, span, 0.026, depth - 0.0145, finish)
  g.box(x, y - 0.0136, edge + side * 0.001, span, 0.028, 0.027, lip)
  g.rod([x - ends, y - 0.014, nose], [x + ends, y - 0.014, nose], 0.028, lip)
  g.box(x, y - 0.033, edge - side * 0.005, span, 0.016, 0.013, 'enamel #834832')
}

export function underside(g, x, width, a, b, low, high) {
  g.beam([x, low - 0.133, a], [x, high - 0.133, b], width - 0.003, soffit, 0.081)
}

// Section S-2 shows about 28 spaces over the 11 ten-inch treads,
// a paired top rail and short intermediate connections between them.
function draw(g, x, a, b, lo, hi, joined, side = 0) {
  if (side) x -= 0.017 * side
  const spaces = Math.max(1, Math.round(Math.abs(a - b) / 0.1))
  const point = (t, h) => [x, lo + (hi - lo) * t + h, a + (b - a) * t]
  for (let i = joined ? 1 : 0; i <= spaces; i++) {
    const t = i / spaces,
      end = i === 0 || i === spaces
    const size = end ? 0.035 : 0.0135
    const tall = end || !(i % 2)
    const h = tall ? 0.962 : 0.886
    g.box(...point(t, h * 0.5), size, h, size, baluster)
  }
  for (const y of [0.029, 0.866, 0.919]) g.beam(point(0, y), point(1, y), 0.028, baluster, 0.019)
  const toe = side && Math.abs(lo - hi) > 1 ? -0.147 / Math.abs(a - b) : 0
  if (toe < 0) {
    g.rod(point(toe, 0.965), point(toe, 0.746), 0.042, grip)
    g.rod(point(toe, 0.746), point(0, 0.746 + toe * (hi - lo)), 0.042, grip)
    g.ball(...point(toe, 0.746), 0.042, 0.042, 0.042, grip)
  }
  g.rod(point(toe, 0.965), point(1, 0.965), 0.043, grip)
  for (const t of joined ? [1] : [toe, 1]) g.ball(...point(t, 0.965), 0.044, 0.044, 0.044, grip)
  if (side && Math.abs(lo - hi) > 1) {
    // The second tube visible against the inside guard in A100
    // clears the pickets. Its ends turn back towards the newels.
    const post = (t) => point(t, 0.848)
    const handle = (t) => [x + 0.059 * side, ...post(t).slice(1)]
    g.rod(handle(toe), handle(1), 0.042, grip)
    for (const t of [toe, 1]) {
      g.rod(handle(t), post(t), 0.043, grip)
      g.ball(...handle(t), 0.043, 0.043, 0.043, grip)
    }
    for (const i of [0.25, 0.5, 0.75]) {
      const [u, y, z] = handle(i)
      g.rod([u, y, z], [x, y - 0.071, z], 0.021, baluster)
    }
  }
}
export const stairPanel = { draw, pan, underside }

// Wall return socket with a small, downward-braced steel saddle.
export function bracket(g, x, h, z, side, reach) {
  const screw = x + side * (reach - 0.006),
    y = h - 0.09
  g.cylinder(screw, y, z, 0.091, 0.013, 0.091, baluster, 0, 0, Math.PI / 2)
  g.rod([x, h, z], [x, y, z], 0.019, baluster)
  g.rod([x, y, z], [screw, y, z], 0.02, baluster)
  g.rod([x, h - 0.019, z], [screw, y, z], 0.014, baluster)
  for (const dz of [-0.028, 0.028])
    g.cylinder(screw - side * 0.007, y, z + dz, 0.008, 0.006, 0.008, 'metal #b6b4aa', 0, 0, Math.PI / 2)
}
