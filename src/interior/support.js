import { half } from './model.js'
import { chair, table, cabinet, steel, paper, ink, maple } from './furniture.js'

// Neutral fittings for support spaces whose real equipment and
// individual assignments are unknown.
function rack(q, width, linen, variation) {
  for (const x of [-1, 1])
    for (const z of [-1, 1]) q.box(x * (width / 2 - 0.024), 1.049, z * 0.262, 0.037, 2.095, 0.044, steel)
  const cells = Math.max(2, Math.floor(width / 0.549))
  for (let i = 0; i < 5; i++) {
    const y = 0.164 + i * 0.456
    q.box(0, y, 0, width, 0.049, 0.597, steel)
    if (i === 4) continue
    for (let j = 0; j < cells; j++) {
      const u = q.at(width * ((j + 0.5) / cells - 0.5), 0, 0, y + 0.023)
      const r = i * 3 + j + variation
      if (r % 9 === 0) continue
      if (linen) {
        const color = [paper, 'fabric #c2cdca', 'fabric #7f9197'][r % 3]
        for (let k = 0; k < 2 + (r % 4); k++)
          u.soft(0, 0.038 + k * 0.071, 0, 0.493, 0.073, 0.441, color, 0.031 * (k % 3))
      } else {
        u.box(0, 0.155, 0, 0.493, 0.311, 0.511, r % 4 ? '#b79a74' : '#939389')
        u.box(0, 0.32, 0, 0.51, 0.036, 0.524, '#c8af87')
        u.box(0, 0.153, 0.258, 0.218, 0.097, 0.011, paper)
        u.box(0, 0.24, 0.258, 0.144, 0.038, 0.012, ink)
      }
    }
  }
  q.block(0, 0, width, 0.594, 2.11)
}
export function supportRoom(f, w, d) {
  const linen = f.room.kind === 'linen'
  for (const s of [-1, 1]) {
    const q = f.at(s * (w / 2 - 0.495), -0.049, -s * half)
    rack(q.at(0.203, 0), Math.min(4.106, d - 1.17), linen, 4 + s)
  }
  const q = f.at(0, -d / 2 + 0.489)
  cabinet(q, Math.min(w - 2.72, 3.283), 0.598, 0.939, linen ? paper : maple)
  if (w > 5.779) {
    table(f.at(0, 0.318), 2.963, 1.237, 0.901, maple)
    chair(f.at(0.84, 1.198, Math.PI + 0.15), '#627882', 'stool')
    for (let i = 0; i < 3; i++)
      f.box(-0.86, 0.951 + i * 0.086, 0.428, 0.566, 0.079, 0.353, i % 2 ? paper : '#aaa78e', i * 0.067)
  } else {
    table(f.at(0, 0.264), 1.338, 1.037, 0.869, steel)
    for (let i = 0; i < 4; i++)
      f.soft(0.119, 0.907 + i * 0.069, 0.266, 0.543, 0.079, 0.354, 'fabric #d9d6c5', 0.041 * i)
  }
  f.target(0.053, d / 2 - 0.71, Math.PI + 0.24, 0.217)
}
