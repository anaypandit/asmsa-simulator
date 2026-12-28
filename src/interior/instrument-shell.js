import * as T from 'three'

// Original side profiles of the curved stand and binocular head.
// A beveled extrusion keeps a continuous highlight along the painted
// frame. Dimensions are in the unit box used by the instance matrix.
export function instrumentShell(head) {
  const path = new T.Shape()
  if (head) {
    path.moveTo(-0.475, -0.475)
    path.lineTo(-0.475, -0.122)
    path.lineTo(-0.327, 0.205)
    path.lineTo(-0.302, 0.474)
    path.lineTo(0.295, 0.474)
    path.lineTo(0.473, -0.083)
    path.lineTo(0.39, -0.475)
  } else {
    path.moveTo(-0.486, -0.489)
    path.lineTo(-0.486, 0.302)
    path.quadraticCurveTo(-0.486, 0.345, -0.408, 0.361)
    path.lineTo(0.216, 0.482)
    path.lineTo(0.462, 0.482)
    path.lineTo(0.462, 0.365)
    path.lineTo(0.236, 0.365)
    path.lineTo(-0.079, 0.255)
    path.quadraticCurveTo(-0.144, 0.231, -0.144, 0.165)
    path.lineTo(-0.144, -0.489)
  }
  path.closePath()
  const shell = new T.ExtrudeGeometry(path, {
    depth: 0.91,
    curveSegments: 6,
    bevelSize: head ? 0.018 : 0.01,
    bevelThickness: 0.045,
    bevelSegments: 2,
  })
  return shell.translate(0, 0, -0.455).rotateY(-Math.PI / 2)
}
