import { ground } from './elevation.js'
import { coping } from './plaza-walk.js'
import { treadFinish } from './pavement-finish.js'

// The intersections of the two offset lines at a station, in plan.
// A unit offset here is perpendicular to each adjacent wall. Keeping
// the y coordinate separate lets the sill rise without rolling over.
export function offsets(line) {
  const normals = line.slice(1).map(([u, v], i) => {
    const [x, z] = line[i]
    const d = Math.hypot(u - x, v - z)
    return [(v - z) / d, (x - u) / d]
  })
  return line.map(([x, z], i) => {
    const [a, b] = normals[i - 1] ?? normals[0]
    const [c, d] = normals[i] ?? normals.at(-1)
    const scale = 1 / (1 + a * c + b * d)
    return (y, s) => [x + (a + c) * s * scale, y, z + (b + d) * s * scale]
  })
}

// Cap stones run across the full wall width. Only the end faces and
// the exposed brick returns at drops in the coping need closing.
export function retainingWall({ poly, masonry }, line, stepped = false) {
  const sections = offsets(line)
  const color = stepped ? '#a5947b' : '#b89572'
  const cap = '#c2b7a0',
    thick = 0.076,
    rim = 0.121,
    body = 0.092
  const bottom = line.map(([x, z]) => ground(x, z) - 2.5)
  let previous
  for (let i = 1; i < line.length; i++) {
    const a = sections[i - 1],
      b = sections[i]
    const h = stepped && i >= 7 ? coping[i - 7] : null
    const left = h ?? line[i - 1][2]
    const right = h ?? (stepped && i === 6 ? coping[0] : line[i][2])
    const end = (edge, top, low, w, finish, mat) =>
      poly([edge(top, -w), edge(top, w), edge(low, w), edge(low, -w)], finish, mat)
    const slab = (drop) =>
      poly(
        [a(left - drop, rim), b(right - drop, rim), b(right - drop, -rim), a(left - drop, -rim)],
        cap,
        treadFinish,
      )
    slab(0)
    slab(thick)
    for (const s of [-1, 1]) {
      poly(
        [a(left, s * rim), b(right, s * rim), b(right - thick, s * rim), a(left - thick, s * rim)],
        cap,
        treadFinish,
      )
      poly(
        [
          a(left - thick, s * body),
          b(right - thick, s * body),
          b(bottom[i], s * body),
          a(bottom[i - 1], s * body),
        ],
        color,
        masonry,
      )
    }
    if (i === 1 || previous !== left) {
      end(a, left, left - thick, rim, cap, treadFinish)
      if (i === 1) end(a, left - thick, bottom[0], body, color, masonry)
      else {
        end(a, previous, previous - thick, rim, cap, treadFinish)
        end(a, previous - thick, left - thick, body, color, masonry)
      }
    }
    if (i === line.length - 1) {
      end(b, right, right - thick, rim, cap, treadFinish)
      end(b, right - thick, bottom[i], body, color, masonry)
    }
    previous = right
  }
}
