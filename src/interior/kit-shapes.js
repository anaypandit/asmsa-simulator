import { ExtrudeGeometry, Path, Shape } from 'three'

// Small parts are instanced only where they occur. Cut the handhold
// and perforations through the shell so light can pass through them.
function extrude(shape, depth, segments = 3) {
  const geo = new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: segments })
  geo.center()
  return geo
}

function bore(shape, x, y, r) {
  const hole = new Path()
  hole.absarc(x, y, r, 0, Math.PI * 2, true)
  shape.holes.push(hole)
}

export function chairShell(compact, solid = false) {
  const shell = new Shape()
  shell.moveTo(-0.161, -0.187)
  shell.bezierCurveTo(-0.201, -0.175, -0.202, -0.058, -0.218, 0.031)
  shell.bezierCurveTo(-0.236, 0.167, -0.129, 0.19, 0, 0.19)
  shell.bezierCurveTo(0.129, 0.19, 0.236, 0.167, 0.218, 0.031)
  shell.bezierCurveTo(0.202, -0.058, 0.201, -0.175, 0.161, -0.187)
  shell.quadraticCurveTo(0, -0.178, -0.161, -0.187)
  const grip = new Path()
  grip.moveTo(-0.047, 0.113)
  grip.bezierCurveTo(-0.067, 0.114, -0.067, 0.147, -0.047, 0.148)
  grip.lineTo(0.047, 0.148)
  grip.bezierCurveTo(0.067, 0.147, 0.067, 0.114, 0.047, 0.113)
  grip.closePath()
  shell.holes.push(grip)
  if (!solid)
    for (let row = 0; row < 5; row++)
      for (let i = -3; i <= 3; i++) bore(shell, i * 0.025, 0.011 - row * 0.025, 0.0046)
  const geo = extrude(shell, 0.017, compact ? 3 : 5)
  const p = geo.attributes.position
  const face = geo.attributes.normal.clone()
  // The shoulders roll toward the sitter, the shell leans back and
  // the wide top sits just above the two curved supports.
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      v = p.getZ(i)
    p.setXYZ(i, x / 0.44, y / 0.377, (v + 1.047 * x * x - 0.12 * y - 0.014) / 0.106)
  }
  geo.computeVertexNormals()
  // Keep a continuous highlight across the shaped surface. The cap
  // triangulation has long edges between the small ventilation holes.
  const normals = geo.attributes.normal
  for (let i = 0; i < p.count; i++) {
    const side = face.getZ(i)
    if (Math.abs(side) < 0.999) continue
    const u = (-2 * 1.047 * 0.44 * 0.44 * p.getX(i)) / 0.106
    const v = (0.12 * 0.377) / 0.106
    const k = side / Math.hypot(u, v, 1)
    normals.setXYZ(i, k * u, k * v, k)
  }
  geo.computeBoundingBox()
  geo.computeBoundingSphere()
  return geo
}

export function gearBlank(compact) {
  const g = new Shape()
  const teeth = 28
  for (let i = 0; i < teeth; i++) {
    for (const [t, r] of [
      [0, 0.454],
      [0.201, 0.499],
      [0.546, 0.499],
      [0.725, 0.454],
    ]) {
      const a = ((i + t) * 2 * Math.PI) / teeth
      const x = r * Math.cos(a),
        y = r * Math.sin(a)
      if (!i && !t) g.moveTo(x, y)
      else g.lineTo(x, y)
    }
  }
  g.closePath()
  bore(g, 0, 0, 0.082)
  for (let j = 0; j < 8; j++) {
    // Phase the bores between teeth and keep opposite cutout edges
    // out of a straight line during triangulation.
    const a = j * Math.PI * 0.25 + 0.068
    bore(g, 0.227 * Math.cos(a), 0.227 * Math.sin(a), 0.044)
  }
  return extrude(g, 1, compact ? 3 : 5)
}

// A reusable web of a flanged metal channel. Keep the holes on the
// same pitch as the fastening points for each small display vehicle.
export function railWeb(compact) {
  const g = new Shape()
  g.moveTo(-0.5, -0.5)
  g.lineTo(0.5, -0.5)
  g.lineTo(0.5, 0.5)
  g.lineTo(-0.5, 0.5)
  g.closePath()
  for (let i = 0; i < 12; i++)
    for (let j = 0; j < 3; j++) {
      const x = (i - 5.5) / 12,
        y = (j - 1) / 3
      const slot = new Path()
      slot.moveTo(x - 0.019, y - 0.076)
      slot.lineTo(x + 0.019, y - 0.076)
      slot.lineTo(x + 0.019, y + 0.076)
      slot.lineTo(x - 0.019, y + 0.076)
      slot.closePath()
      g.holes.push(slot)
    }
  return extrude(g, 1, compact ? 2 : 3)
}
