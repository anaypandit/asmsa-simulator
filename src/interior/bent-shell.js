import { BufferGeometry, Float32BufferAttribute } from 'three'

// In section the writing surface continues around the nose and down
// the front of the desk. Sweep a stack of sections from left to right.
// Each sample is [height, depth, direction of outward normal in YZ].
// Keep the two sides of the thin shell separate at the cut edges.
export function bentShell(kind, compact) {
  const points = [],
    indices = []
  const across = compact ? 8 : 14
  const turns = compact ? 5 : 10
  function strip(width, thickness, section) {
    const rows = []
    for (let j = 0; j <= across; j++) {
      // Denser stations near the turned corners.
      const u = -Math.cos((Math.PI * j) / across)
      const x = (u * width) / 2
      const inset = width / 2 - Math.abs(x)
      const corner = 0.017 - Math.sqrt(0.017 ** 2 - Math.max(0, 0.017 - inset) ** 2)
      rows.push(
        section(u, corner).map(([y, z, a]) => (s) => [
          x,
          y + ((s * thickness) / 2) * Math.cos(a),
          z + ((s * thickness) / 2) * Math.sin(a),
        ]),
      )
    }
    function patch(n, m, sample) {
      const start = points.length / 3
      for (let i = 0; i <= n; i++)
        for (let j = 0; j <= m; j++) {
          points.push(...sample(i, j))
          if (i && j) {
            const d = start + i * (m + 1) + j,
              a = d - m - 2
            indices.push(a, d - 1, d, a, d, a + 1)
          }
        }
    }
    const last = rows[0].length - 1
    patch(across, last, (i, j) => rows[i][j](1))
    patch(across, last, (i, j) => rows[i][last - j](-1))
    patch(across, 1, (i, j) => rows[i][0](2 * j - 1))
    patch(across, 1, (i, j) => rows[i][last](1 - 2 * j))
    patch(last, 1, (i, j) => rows[0][i](1 - 2 * j))
    patch(last, 1, (i, j) => rows[across][i](2 * j - 1))
  }
  const desk = kind === 'deskTop'
  if (desk) {
    strip(0.66, 0.013, (u, corner) => {
      const row = [
        [0.7045, 0.229 - 0.023 * (1 - u * u) - corner, 0],
        [0.7045, 0.169, 0],
        [0.7045, -0.141, 0],
      ]
      const sweep = Math.PI / 2 - 0.124
      for (let j = 0; j <= turns; j++) {
        const a = (-j / turns) * sweep
        row.push([0.6645 + 0.04 * Math.cos(a), -0.19 + 0.04 * Math.sin(a), a])
      }
      row.push(
        [0.501, -0.2503, -sweep],
        [0.46381 + 0.014 * u * u + corner, -0.255 + 0.124 * (0.014 * u * u + corner), -sweep],
      )
      return row
    })
  } else {
    // A dished seat with an eased front edge. The back cups the
    // shoulders and has a low opening above the two metal uprights.
    strip(0.457, 0.011, (u, corner) => {
      const lip = 0.016 * u * u,
        front = 0.218 - 0.02 * u * u - corner
      return [
        [0.38 + lip, front, 1.528],
        [0.397 + lip, front - 0.003, 1.13],
        [0.409 + lip, front - 0.012, 0.561],
        [0.414 + lip, front - 0.029, 0.099],
        [0.415 + lip, 0.085, 0],
        [0.4135 + lip, 0, 0],
        [0.414 + lip, -0.115, -0.028],
        [0.426 + lip, -0.188, -0.224],
        [0.434 + lip, -0.216 + corner, -0.31],
      ]
    })
    strip(0.45, 0.012, (u, corner) => {
      const bow = 0.05 * u * u
      return [
        [0.514 + corner, -0.225 + bow, 1.52],
        [0.579, -0.223 + bow, 1.626],
        [0.665, -0.234 + bow, 1.761],
        [0.784, -0.264 + bow, 1.853],
        [0.843 - 0.014 * (1 - u * u) - corner, -0.282 + bow, 1.862],
      ]
    })
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(points, 3))
  g.setIndex(indices)
  // Instance transforms use the bounds of the desk or the seat.
  if (desk) g.translate(0, -0.587, 0.0165).scale(1 / 0.66, 1 / 0.248, 1 / 0.491)
  else g.translate(0, -0.6125, 0.0325).scale(1 / 0.457, 1 / 0.465, 1 / 0.513)
  g.computeVertexNormals()
  return g
}

// Continuous chrome runners. Use a short quadratic bend at each corner,
// then sweep a circular section round the loop in the side elevation.
export function sled(kind, compact) {
  const desk = kind === 'deskRail'
  const path = desk
    ? [
        [0.69, 0.183],
        [0.69, -0.2],
        [0.011, -0.3155],
        [0.011, 0.3155],
      ]
    : [
        [0.398, 0.189],
        [0.398, -0.186],
        [0.011, -0.29],
        [0.011, 0.245],
      ]
  const corner = desk ? 0.033 : 0.027
  const sections = []
  const subdivisions = compact ? 3 : 5
  const sides = compact ? 6 : 10
  for (let i = 0; i < path.length; i++) {
    const [y, z] = path[i]
    const blend = ([v, w]) => {
      const t = corner / Math.hypot(v - y, w - z)
      return [y + (v - y) * t, z + (w - z) * t]
    }
    const [a, b] = blend(path[(i + 3) % 4])
    const [c, d] = blend(path[(i + 1) % 4])
    for (let j = 0; j <= subdivisions; j++) {
      const u = j / subdivisions,
        v = 1 - u
      const angle = Math.atan2((y - a) * v + (c - y) * u, (b - z) * v + (z - d) * u)
      sections.push([a * v * v + 2 * y * v * u + c * u * u, b * v * v + 2 * z * v * u + d * u * u, angle])
    }
  }
  const points = [],
    indices = []
  sections.forEach(([y, z, a], i) => {
    for (let j = 0; j < sides; j++) {
      const t = (2 * Math.PI * j) / sides
      const r = 0.0065 * Math.sin(t)
      points.push(0.0065 * Math.cos(t), y + r * Math.cos(a), z + r * Math.sin(a))
      const next = (i + 1) % sections.length,
        end = (j + 1) % sides
      const l = i * sides + j,
        p = i * sides + end,
        q = next * sides + end,
        h = next * sides + j
      indices.push(l, h, q, l, q, p)
    }
  })
  const g = new BufferGeometry()
  g.setAttribute('position', new Float32BufferAttribute(points, 3))
  g.setIndex(indices)
  if (desk) g.translate(0, -0.35, 0).scale(1 / 0.013, 1 / 0.696, 1 / 0.635)
  else g.translate(0, -0.205, 0.0225).scale(1 / 0.013, 1 / 0.403, 1 / 0.54)
  g.computeVertexNormals()
  return g
}
