// A tour marker identifies an area, not a precise plant location. These
// views put the walker on pavement facing the bed described by ASMSA.
export const gardenStops = [
  [
    'shrub-slope',
    'Shrub Slope',
    0.03,
    -25.51,
    -5.56,
    -24.78,
    0.063,
    'Look for terraces of rock, shrubs and native perennials between the Student Center steps and the spiral.',
  ],
  [
    'perennial-spiral',
    'Perennial Spiral',
    0.19,
    -32.4,
    -3.988,
    -33.13,
    0.32,
    'The low stone spiral makes a raised bed for native perennial flowers. Look for a shallow water bowl at its edge.',
  ],
  [
    'tall-perennial-bed',
    'Tall Perennial Bed',
    -0.328,
    -35.481,
    -4.25,
    -35.596,
    0.213,
    'The school’s prairie planting combines tall wildflowers and native grasses, just beyond the spiral.',
  ],
  [
    'hummingbird-garden',
    'Hummingbird Garden',
    -0.881,
    -30.638,
    -5.69,
    -31.131,
    0.18,
    'The red flowers along the wall are a source of nectar for hummingbirds.',
  ],
  [
    'zen-garden',
    'Zen Garden',
    -1.69,
    -36.535,
    -6.33,
    -37.49,
    0.19,
    'A small planting at the end of the wall uses native species and space between plants.',
  ],
  [
    'monarch-garden',
    'Monarch Garden',
    3.662,
    -49.758,
    6.27,
    -46.905,
    0.182,
    'The planting below the Selig Hall windows includes milkweed for caterpillars and nectar for adult monarchs.',
  ],
  [
    'diana-patch',
    'Diana Patch',
    7.095,
    -48.248,
    10.006,
    -50.113,
    0.174,
    'Across the walk from the Monarch Garden, this bed honors the Diana fritillary, the state butterfly of Arkansas.',
  ],
  [
    'checkerboard-garden',
    'Checkerboard Garden',
    23.35,
    -42.155,
    26.75,
    -37.729,
    0.241,
    'The checkerboard leaves patches of open soil between the pavers for ground-nesting bees.',
  ],
].map(([bed, name, x, z, tx, tz, pitch, info], index) => ({
  bed,
  name,
  x,
  z,
  tx,
  tz,
  pitch,
  info,
  index,
  id: -1,
  area: 'Pollinator Garden',
  zoom: 3.56,
  yaw: Math.atan2(tx - x, tz - z),
  framed: true,
}))

export function gardenAt(x, z) {
  if (z > -21.04 || z < -51.45 || x < -8 || x > 30) return null
  let best = null,
    dist = 3.16
  for (const g of gardenStops) {
    const d = Math.min(Math.hypot(g.x - x, g.z - z), Math.hypot(g.tx - x, g.tz - z))
    if (d < dist) {
      best = g
      dist = d
    }
  }
  return best
}
