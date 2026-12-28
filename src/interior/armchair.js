import { CatmullRomCurve3, ExtrudeGeometry, Shape, TubeGeometry, Vector3 } from 'three'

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
