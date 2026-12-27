// Check for abrupt changes on the walkable terrain. Each edge is
// shorter than one 13 cm movement substep, including the diagonals.
// Interior stairs and the stacked Selig flights have separate tests.
import { bounds, blocked, surface, footing, move } from '../src/campus.js'

const args = process.argv.slice(2).map(Number)
const [left, top, right, bottom, step = 0.0906] = args.length ? args : bounds
if (!(left < right && top < bottom && step >= 0.01 && step <= 0.0919))
  throw Error('Expected left top right bottom [spacing in metres from 0.01 to 0.0919]')
const stride = 0.225
const columns = Math.ceil((right - left) / step),
  rows = Math.ceil((bottom - top) / step)
let previous = new Float64Array(columns).fill(NaN),
  current = new Float64Array(columns)
let count = 0,
  edges = 0,
  large = 0,
  peak = 0
const position = (x, z) => [x, z, surface(x, z)].map((x) => +x.toFixed(4))
for (let row = 0; row < rows; row++) {
  const z = top + (row + 0.303) * step
  current.fill(NaN)
  for (let column = 0; column < columns; column++) {
    const x = left + (column + 0.179) * step
    if (blocked(x, z)) continue
    count++
    const height = (current[column] = surface(x, z))
    if (!Number.isFinite(height)) throw Error('Missing grade at ' + [x, z])
    for (let dir = 0; dir < 4; dir++) {
      const idx = dir === 0 ? column - 1 : column + dir - 2
      const other = dir === 0 ? current[idx] : previous[idx]
      if (!Number.isFinite(other)) continue
      edges++
      const change = Math.abs(height - other)
      if (change <= stride) continue
      const dx = (idx - column) * step,
        dz = dir === 0 ? 0 : -step
      for (const sign of [-1, 1]) {
        const p = sign === 1 ? { x, z } : { x: x + dx, z: z + dz }
        const start = footing(p)
        move(p, sign * dx, sign * dz)
        const jump = Math.abs(footing(p) - start)
        if (jump <= stride) continue
        if (large++ < 16) console.log('Step', jump.toFixed(4), position(x, z), position(x + dx, z + dz))
        peak = Math.max(peak, jump)
        break
      }
    }
  }
  const swap = previous
  previous = current
  current = swap
}
console.log({ step, count, edges, large, peak })
if (large || !count) process.exitCode = 1
