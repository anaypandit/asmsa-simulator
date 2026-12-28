// Frames face +z. Measure back to a parallel finished wall so a
// shallow object can sit flush on either an exterior wall or a thinner
// internal partition. Shell walls are split at actual openings. Stay
// in a small search range to avoid snapping across gaps or into
// unrelated rooms. Freestanding displays keep their own supports.
export function wallGap(f, limit = 0.38, width = 0) {
  const c = Math.cos(f.a),
    s = Math.sin(f.a)
  let found
  for (const wall of f.model.walls) {
    const dx = f.x - wall.x,
      dz = f.z - wall.z
    const dist = dx * s + dz * c - wall.d / 2
    if (dist < 0 || dist > limit || (found !== undefined && dist >= found)) continue
    if (Math.abs(dx * c - dz * s) > (wall.w + width) / 2 || Math.abs(Math.sin(wall.a - f.a)) > 0.001)
      continue
    if (f.y > wall.h) continue
    found = dist
  }
  return found
}

export function mounted(f, back, reach = 0.138, width = 0) {
  const d = wallGap(f, back + reach, width)
  return d > back + 0.002 ? f.at(0, back - d) : f
}
