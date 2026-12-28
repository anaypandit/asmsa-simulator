import { roseWindow } from './lancet.js'

// The dark opening in the two calibrated 2024 exterior views is
// about 1.8 m across. The older lawn photo shows the profile of the
// stonework more clearly. Each pair is radius and projection in metres.
const surround = [
  [1.281, -0.076],
  [1.267, 0.041, '#ad9f91'],
  [1.236, 0.142, '#b5afa5'],
  [1.212, 0.179, '#ccc8c2'],
  [1.162, 0.179, '#dedbd1'],
  [1.139, 0.152, '#d4d0ca'],
  [1.121, 0.096, '#aba59a'],
  [1.091, 0.084, '#aaa296'],
  [1.053, 0.102, '#cbc5bb'],
  [0.972, 0.137, '#d4cfc6'],
  [0.916, 0.137, '#cfccc3'],
  [0.903, 0.121, '#989184'],
  [0.901, 0.041, '#6d6860'],
  [0.878, 0.023, '#212225'],
]

export function chapelRose({ face, bar, part }, material) {
  const { x, center, diameter } = roseWindow
  const depth = 15.454
  const point = (u, y, d) => [x + u, depth + d, center + y]
  const radial = (angle, r, d) => point(r * Math.cos(angle), r * Math.sin(angle), d)
  const step = Math.PI / 24
  for (let i = 0; i < 48; i++) {
    const a = i * step
    const b = a + step
    const band = ([r1, v1], [r2, v2], tint, start = a, end = b) =>
      face([radial(start, r1, v1), radial(end, r1, v1), radial(end, r2, v2), radial(start, r2, v2)], tint)
    // The turned sections leave the glass recessed inside the opening.
    const seam = i % 4 === 0 ? a + 0.008 : a
    for (let j = 1; j < surround.length; j++) {
      const p = surround[j - 1]
      const q = surround[j]
      if (seam > a) band(p, q, '#968e82', a, seam)
      band(p, q, q[2], seam)
    }
    band([0.889, 0.024], [0.852, 0.036], '#17181b')
    band([0.852, 0.036], [0.851, 0.024], '#343631')
    if (i % 12 === 0) bar(radial(a, 0.657, 0.039), radial(a, 0.867, 0.039), 0.025, '#34332f', 'cyl')
  }
  // A stone reveal masks the outside edge of the same glazed disc.
  part(x, depth + 0.022, center, diameter, 0.001, diameter, '#fff', material, 0, 'disk')
}
