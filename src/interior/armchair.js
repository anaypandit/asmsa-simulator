import {
  BufferGeometry,
  Float32BufferAttribute,
  CatmullRomCurve3,
  ExtrudeGeometry,
  Shape,
  TubeGeometry,
  Vector3,
} from 'three'

// Side elevation of the lounge chairs. Metres in the seat's Z/Y plane.
// The welting follows the eased front corner and the same sloping top
// as the padded side. It runs a little inside the edge of the bevel.
const width = 0.175,
  height = 0.875,
  depth = 0.948,
  edge = 0.029
function contour() {
  const s = new Shape()
  s.moveTo(-0.445, -0.394)
  s.lineTo(-0.445, 0.341)
  s.quadraticCurveTo(-0.445, 0.408, -0.391, 0.408)
  s.bezierCurveTo(-0.298, 0.408, -0.272, 0.251, -0.123, 0.179)
  s.bezierCurveTo(0.064, 0.088, 0.271, 0.068, 0.386, 0.065)
  s.quadraticCurveTo(0.445, 0.064, 0.445, -0.017)
  s.lineTo(0.445, -0.394)
  return s
}

export function chairSide(seam, compact) {
  const outline = contour()
  if (seam) {
    const curve = new CatmullRomCurve3(
      outline.getPoints(compact ? 5 : 9).map(({ x, y }) => new Vector3(0, y, x)),
    )
    return new TubeGeometry(curve, compact ? 46 : 88, 0.0036, compact ? 4 : 6, false).scale(
      1 / 0.0072,
      1 / height,
      1 / depth,
    )
  }
  outline.lineTo(0.427, -0.408)
  outline.lineTo(-0.427, -0.408)
  outline.closePath()
  const geo = new ExtrudeGeometry(outline, {
    depth: width - 2 * edge,
    curveSegments: compact ? 4 : 7,
    bevelSegments: compact ? 2 : 4,
    bevelThickness: edge,
    bevelSize: edge,
  })
  // The front rises gently under the hand and curls around the back pad.
  geo.translate(0, 0, edge - width * 0.5)
  geo.rotateY(-Math.PI / 2)
  return geo.scale(1 / width, 1 / height, 1 / depth)
}

// Continuous upholstered back and arms of the lobby tub chairs.
// The horseshoe flares as it rises. Its rounded return wraps the
// end of each arm rather than leaving a flat cut across the fabric.
export function tubShell(compact) {
  const positions = [],
    indices = []
  const count = compact ? 30 : 50
  const profile = [
    [-0.69, 0.01],
    [-0.94, 0.046],
    [-1, 0.174],
    [-1, 0.659],
    [-0.95, 0.912],
    [-0.79, 0.971],
    [-0.43, 0.995],
    [0, 1],
    [0.52, 0.994],
    [0.842, 0.972],
    [1, 0.912],
    [1, 0.525],
    [0.969, 0.144],
    [0.86, 0.043],
    [0.61, 0.006],
    [0, 0],
  ]
  const n = profile.length
  const rows = []
  for (const t of [1.563, 1.441, 1.059, 0.552]) rows.push([-2.316, -Math.sin(t), Math.cos(t)])
  for (let k = 0; k <= count; k++) rows.push([2.316 * ((2 * k) / count - 1), 0, 1])
  for (const t of [0.552, 1.059, 1.441, 1.563]) rows.push([2.316, Math.sin(t), Math.cos(t)])
  for (const [i, [angle, tip, depth]] of rows.entries()) {
    const t = Math.abs(angle) / 2.316
    const height = 0.685 - 0.209 * t * t * (2 - t) - 0.021 * Math.abs(tip)
    const u = Math.sin(angle),
      v = -Math.cos(angle)
    for (const [j, [radial, rise]] of profile.entries()) {
      const r = 0.352 + 0.061 * rise + 0.047 * depth * radial
      const run = 0.049 * tip
      positions.push(u * r - v * run, 0.173 + height * rise, v * r + u * run)
      if (!i) continue
      const a = (i - 1) * n + j,
        b = (i - 1) * n + ((j + 1) % n)
      indices.push(a, a + n, b, b, a + n, b + n)
    }
  }
  const end = (rows.length - 1) * n
  for (let i = 1; i < n - 1; i++) indices.push(0, i + 1, i, end, end + i, end + i + 1)
  const shell = new BufferGeometry()
  shell.setAttribute('position', new Float32BufferAttribute(positions, 3))
  shell.setIndex(indices)
  shell.computeVertexNormals()
  shell.computeBoundingBox()
  const size = shell.boundingBox.getSize(new Vector3())
  shell.center()
  return shell.scale(1 / size.x, 1 / size.y, 1 / size.z)
}
