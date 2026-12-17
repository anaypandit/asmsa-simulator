// Project a transverse joint onto a walk at a distance along its
// centre line. Keep one phase through bends and leave junctions open.
function overlaps(x, z, segment) {
  const { a, b, dx, dz, len2, pad } = segment
  const u = x - a,
    v = z - b
  const t = Math.min(1, Math.max(0, (dx * u + dz * v) / len2))
  return (u - t * dx) ** 2 + (v - t * dz) ** 2 < pad * pad
}

export function slabJoints(lines) {
  const segments = []
  for (const [id, line] of lines.entries()) {
    if (!line.width) continue
    let distance = 0
    for (let j = 1; j < line.length; j++) {
      const [a, b] = line[j - 1]
      const dx = line[j][0] - a,
        dz = line[j][1] - b
      const len2 = dx * dx + dz * dz
      if (len2 < 1e-10) continue
      const length = Math.sqrt(len2)
      segments.push({ a, b, dx, dz, id, len2, length, distance, pad: line.width * 0.5 + 0.13 })
      distance += length
    }
  }

  const joints = []
  for (const { a, b, dx, dz, id, length, distance } of segments) {
    const width = lines[id].width
    // Slabs on the central walk average close to five feet in
    // ASMSA's panorama. Other spacings are estimates.
    const pitch = id === 2 ? 2.14 : id < 12 ? 1.524 : 2.66
    const start = id === 3 ? (31.39 - lines[3][0][0]) % pitch : pitch * 0.48
    for (let d = start + Math.ceil((distance - start) / pitch) * pitch - distance; d < length; d += pitch) {
      const x = a + (dx * d) / length,
        z = b + (dz * d) / length
      if (id !== 0 && x >= -1.1 && x * x + z * z < 10.24 ** 2) continue
      const ex = (dz * 0.44 * width) / length,
        ez = (-dx * 0.44 * width) / length
      if (
        segments.some(
          (s) =>
            s.id !== id &&
            (overlaps(x, z, s) || overlaps(x + ex, z + ez, s) || overlaps(x - ex, z - ez, s)),
        )
      )
        continue
      joints.push({ x, z, angle: -Math.atan2(dz, dx), width, id })
    }
  }
  return joints
}
