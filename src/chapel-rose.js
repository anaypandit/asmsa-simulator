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
const rim = ['#2a2b35', '#212636', '#2b3036', '#2a3139', '#212738', '#232936']

export function chapelRose({ face, bar }) {
  const point = (x, y, d) => [0.07 + x, 15.454 + d, 213.42 + y]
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
    band([0.889, 0.024], [0.822, 0.028], '#17181b')
    band([0.822, 0.028], [0.634, 0.028], rim[Math.floor(i / 2) % 6])
    band([0.634, 0.028], [0.617, 0.037], '#6e7070')
    band([0.617, 0.037], [0.591, 0.028], '#5e5e57')
    const gold = Math.abs(Math.sin(a + step / 2)) < 0.44
    face(
      [point(0, 0, 0.028), radial(a, 0.591, 0.028), radial(b, 0.591, 0.028)],
      gold ? '#5b462c' : i % 3 ? '#23282a' : '#1f2529',
    )
    if (i % 3 === 0) {
      bar(radial(a, 0.619, 0.04), radial(a, 0.82, 0.04), i % 12 ? 0.012 : 0.024, '#717371')
    }
  }

  // Original, simplified leadwork with a shield and amber side panes.
  const edge = [
    [0, 0.537],
    [0.077, 0.459],
    [0.232, 0.387],
    [0.405, 0.346],
    [0.371, 0.103],
    [0.341, -0.035],
    [0.269, -0.179],
    [0.168, -0.301],
    [0, -0.405],
  ]
  for (const s of [-1, 1]) {
    const at = ([x, y], depth = 0.055) => point(s * x, y, depth)
    for (let i = 1; i < edge.length; i++) {
      const a = at(edge[i - 1])
      const b = at(edge[i])
      const facet = [point(0, 0, 0.038), at(edge[i - 1], 0.038), at(edge[i], 0.038)]
      face(s < 0 ? facet : facet.reverse(), i % 2 ? '#182923' : '#1b2825')
      bar(a, b, 0.032, '#88897b')
    }
    bar(at([0, 0.02]), at([0.279, -0.175]), 0.027, '#838174')
    bar(at([0.354, 0.016]), at([0.605, 0.016]), 0.017, '#8b8470')
    for (const d of [-1, 1]) bar(at([0.313, 0.298 * d]), at([0.406, 0.447 * d]), 0.014, '#766b50')
  }
  bar(point(0, 0.53, 0.055), point(0, 0.02, 0.055), 0.027, '#898775')
}
