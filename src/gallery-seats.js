// Moveable pieces in the supplier's elevated Whittington photograph.
// Use one layout for the indoor view and the view from the avenue.
// Positions come from assumed dining heights. Keep the passage against
// the hall open and pull the last chair slightly back from the guard.
export const galleryTables = [
  [19.472, 5.101, -0.139],
  [18.831, 2.299, 0.24],
]
export const galleryChairs = [
  [19.614, 16.166, -1.982],
  [18.767, 3.14, -2.852],
  [19.357, 0.973, -0.29],
  [19.587, -0.097, -0.31],
  [18.825, -4.808, 1.493],
]

export function galleryFurniture(piece, block) {
  const frame = '#494b47',
    weave = '#827864',
    edge = '#636259'
  function at([x, z, a]) {
    const c = Math.cos(a),
      s = Math.sin(a)
    return (u, y, v, w, h, d, color, cyl = false, turn = 0) => {
      piece(x + c * u + s * v, y, z + c * v - s * u, w, h, d, color, a + turn, cyl)
    }
  }
  for (const p of galleryTables) {
    const add = at(p)
    block?.(p[0], p[1], 0.879, 0.879, 0.75, p[2])
    const radius = 0.438
    add(0, 0.38, 0, 0.073, 0.682, 0.073, frame, true)
    for (const angle of [0, Math.PI / 2]) add(0, 0.047, 0, 0.699, 0.053, 0.052, frame, false, angle)
    add(0, 0.688, 0, 0.454, 0.042, 0.058, frame)
    for (const sign of [-1, 1]) {
      add(sign * 0.218, 0.702, 0, 0.042, 0.038, 0.676, frame)
      add(0.321 * sign, 0.012, 0, 0.047, 0.024, 0.044, frame)
      add(0, 0.012, 0.321 * sign, 0.041, 0.024, 0.047, frame)
    }
    for (let i = -6; i <= 6; i++) {
      const v = i * 0.067
      const w = 2 * Math.sqrt(radius * radius - (Math.abs(v) + 0.018) ** 2)
      add(0, 0.732, v, w, 0.028, 0.055, edge)
    }
    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * i) / 14
      add(
        Math.sin(angle) * radius,
        0.723,
        Math.cos(angle) * radius,
        0.103,
        0.032,
        0.016,
        frame,
        false,
        angle,
      )
    }
  }
  for (const p of galleryChairs) {
    const add = at(p)
    block?.(p[0], p[1], 0.536, 0.504, 0.864, p[2])
    for (const s of [-1, 1]) {
      add(0.248 * s, 0.437, -0.228, 0.029, 0.861, 0.031, frame)
      add(0.248 * s, 0.312, 0.199, 0.029, 0.601, 0.031, frame)
      add(0.248 * s, 0.602, 0, 0.045, 0.028, 0.501, edge)
      add(0.248 * s, 0.408, 0, 0.033, 0.046, 0.47, frame)
      add(0.248 * s, 0.014, -0.016, 0.031, 0.026, 0.464, frame)
      add(0, 0.409, 0.195 * s, 0.498, 0.033, 0.036, frame)
    }
    for (let i = 0; i < 6; i++) add(0, 0.444, -0.182 + i * 0.074, 0.482, 0.023, 0.069, weave)
    for (let i = 0; i < 4; i++) add(0, 0.635 + i * 0.064, -0.227, 0.482, 0.055, 0.021, weave)
    add(0, 0.866, -0.227, 0.522, 0.028, 0.036, frame)
  }
}
