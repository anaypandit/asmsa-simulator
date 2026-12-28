import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape } from 'three'

// A curved writing leaf with a shallow cut-in on the student's side,
// a wider front arc and radiused corners. The laminate and edge strip
// share the same outline. Local +z points toward the teaching wall.
export function writingLeaf(compact) {
  const path = new Shape()
  path.moveTo(-0.465, 0.344)
  path.quadraticCurveTo(-0.513, 0.511, -0.406, 0.479)
  path.quadraticCurveTo(0, 0.398, 0.406, 0.479)
  path.quadraticCurveTo(0.513, 0.511, 0.465, 0.344)
  path.lineTo(0.414, -0.139)
  path.bezierCurveTo(0.39, -0.579, -0.39, -0.579, -0.414, -0.139)
  path.closePath()
  const geometry = new ExtrudeGeometry(path, {
    depth: 0.974,
    steps: 1,
    bevelSegments: 1,
    bevelThickness: 0.013,
    bevelSize: 0.008,
    curveSegments: compact ? 5 : 10,
  })
  geometry.rotateX(-Math.PI / 2)
  geometry.center()
  geometry.computeBoundingBox()
  const size = geometry.boundingBox.max
  geometry.scale(0.5 / size.x, 0.5 / size.y, 0.5 / size.z)
  return geometry
}

// Fold the two wings around a central kite. Each crease has its own
// normal, with a reverse face so the underside reads from below.
export function foldedBird() {
  const points = []
  function fold(a, b, c) {
    points.push(...a, ...b, ...c, ...c, ...b, ...a)
  }
  const crown = [0, 0.127, 0],
    belly = [0, -0.5, 0.009]
  const neck = [0, -0.218, 0.143],
    tail = [0, -0.184, -0.156]
  const head = [0, 0.477, 0.359],
    beak = [0, 0.24, 0.5]
  const tip = [0, 0.397, -0.5]
  for (const s of [-1, 1]) {
    const seam = [s * 0.102, -0.063, 0]
    const point = [s * 0.5, 0.485, 0.041]
    const ridge = [s * 0.193, 0.009, -0.015]
    const cheek = [s * 0.027, 0.403, 0.361]
    fold(crown, neck, seam)
    fold(crown, seam, tail)
    fold(neck, belly, seam)
    fold(tail, seam, belly)
    fold(tail, ridge, seam)
    fold(neck, seam, ridge)
    fold(tail, ridge, point)
    fold(neck, point, ridge)
    const root = [s * 0.031, -0.26, -0.126]
    fold(tip, belly, root)
    fold(tip, root, tail)
    fold(tail, root, belly)
    fold(neck, cheek, head)
    fold(belly, cheek, neck)
    fold(cheek, beak, head)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  geometry.computeVertexNormals()
  return geometry
}
