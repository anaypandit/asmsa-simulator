import * as T from 'three'

// A rolled rim above the worktop and a dished interior below. The
// outside is visible under an open laundry bench. The bottom closes
// both rings, even when seen from floor level.
export function basinGeometry() {
  const positions = [],
    indices = [],
    tex = []
  const segments = 5,
    each = 4 * (segments + 1)
  function ring(y, x, z, r) {
    const row = positions.length / 3
    for (let quadrant = 0; quadrant < 4; quadrant++) {
      const cx = (quadrant === 1 || quadrant === 2 ? -1 : 1) * (x - r)
      const cz = (quadrant < 2 ? 1 : -1) * (z - 1.29 * r)
      for (let j = 0; j <= segments; j++) {
        const theta = ((quadrant + j / segments) * Math.PI) / 2
        const a = cx + r * Math.cos(theta),
          b = cz + 1.29 * r * Math.sin(theta)
        positions.push(a, y, b)
        tex.push(a + 0.5, b + 0.5)
      }
    }
    if (!row) return
    for (let j = 0; j < each; j++) {
      const a = row + j,
        b = row + ((j + 1) % each)
      indices.push(a - each, a, b - each, b - each, a, b)
    }
  }
  ring(-0.5, 0.316, 0.284, 0.072)
  ring(-0.479, 0.361, 0.329, 0.082)
  ring(-0.398, 0.392, 0.364, 0.088)
  ring(-0.305, 0.399, 0.375, 0.087)
  ring(0.395, 0.429, 0.406, 0.069)
  ring(0.425, 0.435, 0.415, 0.069)
  ring(0.431, 0.482, 0.482, 0.057)
  ring(0.447, 0.499, 0.499, 0.056)
  ring(0.47, 0.5, 0.5, 0.056)
  ring(0.491, 0.491, 0.49, 0.054)
  ring(0.5, 0.479, 0.474, 0.052)
  ring(0.494, 0.441, 0.431, 0.068)
  ring(0.473, 0.424, 0.405, 0.069)
  ring(0.432, 0.417, 0.391, 0.069)
  ring(-0.309, 0.383, 0.353, 0.086)
  ring(-0.37, 0.374, 0.343, 0.087)
  ring(-0.429, 0.35, 0.314, 0.077)
  ring(-0.452, 0.298, 0.271, 0.068)
  const last = positions.length / 3
  positions.push(0, -0.5, 0, 0, -0.452, 0)
  tex.push(0.5, 0.5, 0.5, 0.5)
  for (let j = 0; j < each; j++) {
    const next = (j + 1) % each
    indices.push(last, j, next, last + 1, last - each + next, last - each + j)
  }
  const shape = new T.BufferGeometry()
  shape.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  shape.setAttribute('uv', new T.Float32BufferAttribute(tex, 2))
  shape.setIndex(indices)
  shape.computeVertexNormals()
  return shape
}
// One continuous tube. The straight shank and two curved elbows share
// vertices, so looking closely never reveals overlapping cylinder caps.
export function tapGeometry() {
  const path = new T.CurvePath()
  const p = (y, z) => new T.Vector3(0, y, z)
  const r = 0.0147
  path.add(new T.LineCurve3(p(0.006, 0), p(0.29, 0)))
  path.add(new T.QuadraticBezierCurve3(p(0.29, 0), p(0.333, 0), p(0.333, 0.043)))
  path.add(new T.LineCurve3(p(0.333, 0.043), p(0.333, 0.154)))
  path.add(new T.QuadraticBezierCurve3(p(0.333, 0.154), p(0.333, 0.197), p(0.29, 0.197)))
  path.add(new T.LineCurve3(p(0.29, 0.197), p(0.271, 0.197)))
  const pipe = new T.TubeGeometry(path, 32, r, 12, false)
  return pipe.translate(0, -0.174, -0.0985).scale(1 / 0.0294, 1 / 0.348, 1 / 0.227)
}
