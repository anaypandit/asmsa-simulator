import * as T from 'three'

export function triangleIndices(vertices) {
  // Triangulate on the plane whose projection has the largest area,
  // including vertical walls and polygonal floor plates with re-entrant
  // corners. Three's helper uses the winding of the projected contour.
  const points = vertices.map((t) => new T.Vector3(...t))
  const n = new T.Vector3()
  for (let i = 1; i < points.length - 1; i++)
    n.add(
      new T.Vector3().crossVectors(points[i].clone().sub(points[0]), points[i + 1].clone().sub(points[0])),
    )
  const x = Math.abs(n.x),
    y = Math.abs(n.y),
    z = Math.abs(n.z)
  const xy = points.map((p) =>
    y >= x && y >= z ? new T.Vector2(p.z, p.x) : x >= z ? new T.Vector2(p.y, p.z) : new T.Vector2(p.x, p.y),
  )
  return T.ShapeUtils.triangulateShape(xy, [])
}
