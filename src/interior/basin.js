import * as T from 'three'

// A rolled rim above the worktop and a dished interior below. The
// outside is visible under an open laundry bench. The bottom closes
// both rings, even when seen from floor level.
export function basinGeometry() {
  return shell(
    5,
    (ring) => {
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
    },
    -0.452,
  )
}
// A through hole with the same rounded outline as the underside of
// the oval bowl. The surrounding slab fills the rest of the rectangle.
export function cutoutGeometry() {
  const plate = new T.Shape()
  plate.moveTo(-0.5, -0.5)
  plate.lineTo(0.5, -0.5)
  plate.lineTo(0.5, 0.5)
  plate.lineTo(-0.5, 0.5)
  plate.closePath()
  const bore = new T.Path()
  bore.absarc(0, 0, 0.494, 0, Math.PI * 2, true)
  plate.holes.push(bore)
  return new T.ExtrudeGeometry(plate, { depth: 1, bevelEnabled: false, curveSegments: 24 })
    .translate(0, 0, -0.5)
    .rotateX(-Math.PI / 2)
}
// The curved well narrows toward the drain at the bottom. The two
// rims rest on the counter at the same height above the drain.
export function lavatoryGeometry(oval = false) {
  return shell(
    oval ? 10 : 4,
    (ring) => {
      function well(y, side, end, r) {
        const k = oval ? 0.963 : r
        ring(y, side, end, k * side, k * end)
      }
      well(-0.5, 0.169, 0.164, 0.45)
      well(-0.445, 0.264, 0.245, 0.39)
      well(-0.271, 0.359, 0.334, 0.32)
      well(0.173, 0.438, 0.429, 0.211)
      well(0.297, 0.467, 0.46, 0.2)
      if (oval) {
        well(0.452, 0.47, 0.47)
        well(0.477, 0.497, 0.497)
        well(0.49, 0.5, 0.5)
        well(0.5, 0.486, 0.486)
      } else {
        ring(0.297, 0.493, 0.493, 0.012, 0.013)
        ring(0.309, 0.499, 0.499, 0.007, 0.007)
        ring(0.477, 0.5, 0.5, 0.004, 0.004)
        ring(0.494, 0.497, 0.497, 0.005, 0.005)
        ring(0.5, 0.489, 0.489, 0.009, 0.012)
      }
      well(0.5, 0.463, 0.451, 0.19)
      well(0.491, 0.45, 0.431, 0.19)
      well(0.456, 0.44, 0.419, 0.186)
      well(0.285, 0.419, 0.389, 0.215)
      well(-0.106, 0.337, 0.308, 0.277)
      well(-0.298, 0.248, 0.224, 0.407)
      well(-0.376, 0.171, 0.159, 0.591)
      well(-0.418, 0.092, 0.091, 0.938)
    },
    -0.418,
  )
}

// Profile of a cast fixture in plan, from the floor flange up to
// the seat. The narrower foot is offset toward the supply side.
export function pedestalGeometry() {
  return shell(
    6,
    (ring) => {
      ring(-0.5, 0.391, 0.377, 0.234, 0.189, -0.111)
      ring(-0.485, 0.397, 0.38, 0.239, 0.181, -0.109)
      ring(-0.443, 0.396, 0.378, 0.236, 0.181, -0.109)
      ring(-0.427, 0.366, 0.362, 0.235, 0.173, -0.101)
      ring(-0.369, 0.31, 0.325, 0.238, 0.197, -0.094)
      ring(-0.196, 0.267, 0.26, 0.228, 0.191, -0.096)
      ring(-0.13, 0.287, 0.268, 0.254, 0.221, -0.067)
      ring(-0.057, 0.327, 0.313, 0.317, 0.303, -0.015)
      ring(-0.008, 0.371, 0.373, 0.357, 0.362, 0.014)
      ring(0.078, 0.419, 0.434, 0.399, 0.422, 0.017)
      ring(0.197, 0.464, 0.477, 0.452, 0.451, 0.008)
      ring(0.314, 0.481, 0.486, 0.46, 0.462, 0.003)
      ring(0.348, 0.498, 0.499, 0.477, 0.474, 0)
      ring(0.452, 0.5, 0.5, 0.478, 0.479, 0)
      ring(0.49, 0.48, 0.484, 0.469, 0.475, 0)
      ring(0.5, 0.443, 0.452, 0.436, 0.436, 0)
    },
    0.5,
  )
}

export function lidGeometry() {
  return shell(
    7,
    (ring) => {
      ring(-0.5, 0.399, 0.401, 0.358, 0.379)
      ring(-0.4, 0.468, 0.474, 0.43, 0.448)
      ring(-0.181, 0.495, 0.494, 0.464, 0.469)
      ring(0.046, 0.5, 0.5, 0.459, 0.484)
      ring(0.26, 0.489, 0.486, 0.454, 0.469)
      ring(0.371, 0.456, 0.453, 0.421, 0.435)
      ring(0.475, 0.334, 0.33, 0.31, 0.314)
    },
    0.5,
  )
}

function shell(segments, profile, bottom) {
  const positions = [],
    indices = [],
    tex = []
  const each = 4 * (segments + 1)
  function ring(y, x, z, r, rz = 1.29 * r, offset = 0) {
    const row = positions.length / 3
    for (let quadrant = 0; quadrant < 4; quadrant++) {
      const cx = (quadrant === 1 || quadrant === 2 ? -1 : 1) * (x - r)
      const cz = (quadrant < 2 ? 1 : -1) * (z - rz)
      for (let j = 0; j <= segments; j++) {
        const theta = ((quadrant + j / segments) * Math.PI) / 2
        const a = cx + r * Math.cos(theta),
          b = offset + cz + rz * Math.sin(theta)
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
  profile(ring)
  const last = positions.length / 3
  positions.push(0, -0.5, 0, 0, bottom, 0)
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

// A sanitary trap with two tangent circular bends and a straight
// tailpiece. Keep a single smooth cross-section through both turns.
export function trapGeometry() {
  const v = (y, z) => new T.Vector3(0, y, z)
  const path = new T.CurvePath()
  path.add(new T.LineCurve3(v(0, 0), v(-0.149, 0)))
  const turn = (centerY, centerZ, r, start, sign) => {
    const curve = new T.Curve()
    curve.getPoint = (t, out = new T.Vector3()) => {
      const a = start + (sign * t * Math.PI) / 2
      return out.set(0, centerY + r * Math.sin(a), centerZ + r * Math.cos(a))
    }
    path.add(curve)
  }
  turn(-0.149, -0.049, 0.049, 0, -1)
  turn(-0.149, -0.049, 0.049, -Math.PI / 2, -1)
  path.add(new T.LineCurve3(v(-0.149, -0.098), v(-0.137, -0.098)))
  turn(-0.137, -0.129, 0.031, 0, 1)
  path.add(new T.LineCurve3(v(-0.106, -0.129), v(-0.106, -0.158)))
  return new T.TubeGeometry(path, 34, 0.02, 10, false)
    .translate(0, 0.109, 0.069)
    .scale(1 / 0.04, 1 / 0.218, 1 / 0.178)
}
