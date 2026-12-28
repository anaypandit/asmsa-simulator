import { curbOffset } from './cic-curb.js'
import { foundation } from './landings.js'
import { walkDistance, exposedEdge, vergeDrop, reveal } from './walk-edges.js'
import { halfWidth, halfDepth } from './elevation.js'

// A half-metre cell can span both sides of a sharp turn. Bisect only
// those edges where a straight interpolation loses the corner. Both
// incident triangles use the same decision, even across patch borders.
function refine(coords, normals, uv, triangles, distances) {
  const splits = new Map()
  function midpoint(i, j) {
    const di = distances[i],
      dj = distances[j]
    const near = Math.abs(di) + Math.abs(dj)
    const a = i * 3,
      b = j * 3
    const x = (coords[a] + coords[b]) * 0.5,
      z = (coords[a + 2] + coords[b + 2]) * 0.5
    const bay = x > 141.8 && x < 149.8 && z > 55 && z < 80.4
    if (!bay && near > 0.708) return 0
    const d2 = (coords[a] - coords[b]) ** 2 + (coords[a + 2] - coords[b + 2]) ** 2
    // The ordinary 50 cm mesh can jump the entire painted face and
    // push the gutter through it. Both adjacent triangles choose the
    // same finer spacing, including where the curb crosses patch borders.
    const resample =
      bay && d2 > (z < 57.36 ? 0.044 : 0.079) ** 2 && curbOffset(x, z) < 0.026 + Math.sqrt(d2) * 0.916
    if (!resample && (d2 < 0.012 ** 2 || near * near > d2 + 0.0004)) return 0
    const key = Math.min(i, j) * 65536 + Math.max(i, j)
    const cached = splits.get(key)
    if (cached !== undefined) return cached
    const d = walkDistance(x, z)
    if (!resample && Math.abs(d - 0.5 * (di + dj)) < 0.005) {
      splits.set(key, 0)
      return 0
    }
    const k = distances.length
    coords.push(x, resample ? foundation(x, z) : (coords[a + 1] + coords[b + 1]) * 0.5, z)
    for (let m = 0; m < 3; m++) normals.push((normals[a + m] + normals[b + m]) * 0.5)
    uv.push(0.5 + x / (2 * halfWidth), 0.5 - z / (2 * halfDepth))
    distances.push(Math.abs(d) < 0.0001 ? 0.0001 : d)
    splits.set(key, k)
    return k
  }
  const output = []
  function divide(a, b, c, level = 0) {
    if (level === 6) {
      output.push(a, b, c)
      return
    }
    const p = midpoint(a, b),
      q = midpoint(b, c),
      r = midpoint(c, a)
    const next = level + 1
    if (p && q && r) {
      divide(a, p, r, next)
      divide(p, b, q, next)
      divide(q, c, r, next)
      divide(r, p, q, next)
    } else if (p || q || r) {
      // Orient so the first edge is split, the third is intact.
      if (q && !p) [a, b, c] = [b, c, a]
      else if (r && !q) [a, b, c] = [c, a, b]
      const u = midpoint(a, b),
        v = midpoint(b, c)
      divide(a, u, c, next)
      if (v) {
        divide(u, b, v, next)
        divide(u, v, c, next)
      } else divide(u, b, c, next)
    } else output.push(a, b, c)
  }
  for (let k = 0; k < triangles.length; k += 3) divide(triangles[k], triangles[k + 1], triangles[k + 2])
  return output
}

// Clip the terrain triangles themselves. Every exposed concrete edge has
// two coincident plan coordinates, one on the slab and one on the soil,
// and a narrow vertical face between them. There are no overlapping top
// surfaces, floating strips, or hidden raised thresholds at intersections.
export function walkFaces(coords, normals, uv, triangles, distances) {
  triangles = refine(coords, normals, uv, triangles, distances)
  const count = distances.length
  const seam = []
  const indices = []
  const cuts = new Map()
  function add(x, y, z, nx, ny, nz, dx, dz, d, weight) {
    const i = coords.length / 3
    coords.push(x, y, z)
    normals.push(nx, ny, nz)
    uv.push(0.5 + (x + dx) / (2 * halfWidth), 0.5 - (z + dz) / (2 * halfDepth))
    seam.push(d, weight)
    return i
  }
  for (const d of distances) seam.push(d, 0)

  function cut(i, j) {
    // Always evaluate from the inside. Adjacent patches independently
    // reproduce exactly the same split, including its rounded height.
    if (distances[i] > 0) [i, j] = [j, i]
    const id = i * count + j
    if (cuts.has(id)) return cuts.get(id)
    const a = i * 3,
      b = j * 3
    const dx = coords[b] - coords[a],
      dz = coords[b + 2] - coords[a + 2]
    let lo = 0,
      hi = 1,
      d0 = distances[i],
      d1 = distances[j]
    // Most segments are straight. Tight bends and converging walks
    // occasionally need a second interpolation to stay on the edge.
    for (let k = 0; k < 14; k++) {
      const t = k < 4 ? lo + ((hi - lo) * d0) / (d0 - d1) : (lo + hi) * 0.5
      const d = walkDistance(coords[a] + dx * t, coords[a + 2] + dz * t)
      if (Math.abs(d) < 0.0001) {
        lo = hi = t
        break
      }
      if (d < 0) {
        lo = t
        d0 = d
      } else {
        hi = t
        d1 = d
      }
    }
    const t = Math.max(0.0005, Math.min(0.9995, lo + ((hi - lo) * d0) / (d0 - d1)))
    const x = coords[a] + dx * t,
      y = coords[a + 1] + (coords[b + 1] - coords[a + 1]) * t,
      z = coords[a + 2] + dz * t
    const channel = (n) => normals[a + n] + (normals[b + n] - normals[a + n]) * t
    const pair = rim(x, y, z, channel(0), channel(1), channel(2))
    cuts.set(id, pair)
    return pair
  }
  function rim(x, y, z, nx, ny, nz) {
    const amount = exposedEdge(x, z)
    const lip = amount < 0.002 ? 0 : amount * reveal
    // Keep the last few texture samples on their own side of the cut.
    // Without this inset, a half-texel fringe of grass colors the slab.
    const gx = walkDistance(x + 0.002, z) - walkDistance(x - 0.002, z)
    const gz = walkDistance(x, z + 0.002) - walkDistance(x, z - 0.002)
    const scale = (0.062 * amount) / Math.max(0.002, Math.hypot(gx, gz))
    const top = add(x, y, z, nx, ny, nz, -gx * scale, -gz * scale, -0.0001, amount)
    const bottom = lip ? add(x, y - lip, z, nx, ny, nz, gx * scale, gz * scale, 0.0001, amount) : top
    return { top, bottom, x, z, y, lip, gx, gz }
  }
  // A pair of straight sides can meet inside a cell. Intersect their
  // tangents so a squared-off planter or table pad keeps its corner.
  // Reject the intersection unless it lies on the true boundary and
  // inside this triangle. Barycentric weights retain the original grade.
  function corner(p, q, a, b, c) {
    const det = p.gx * q.gz - p.gz * q.gx
    if (Math.abs(det) < 0.0000016 || Math.abs(walkDistance((p.x + q.x) * 0.5, (p.z + q.z) * 0.5)) < 0.0015)
      return
    const t = ((q.x - p.x) * q.gx + (q.z - p.z) * q.gz) / det
    const x = p.x - p.gz * t,
      z = p.z + p.gx * t
    if (
      Math.abs(walkDistance(x, z)) > 0.001 ||
      Math.abs(walkDistance((x + p.x) * 0.5, (z + p.z) * 0.5)) > 0.001 ||
      Math.abs(walkDistance((x + q.x) * 0.5, (z + q.z) * 0.5)) > 0.001
    )
      return
    const dx = x - coords[a],
      dz = z - coords[a + 2]
    const bx = coords[b] - coords[a],
      bz = coords[b + 2] - coords[a + 2]
    const cx = coords[c] - coords[a],
      cz = coords[c + 2] - coords[a + 2]
    const inv = 1 / (bx * cz - bz * cx)
    const u = (dx * cz - dz * cx) * inv,
      v = (bx * dz - bz * dx) * inv,
      w = 1 - u - v
    if (Math.min(u, v, w) < 0.003) return
    const value = (list, k) => list[a + k] * w + list[b + k] * u + list[c + k] * v
    return rim(x, value(coords, 1), z, value(normals, 0), value(normals, 1), value(normals, 2))
  }
  function side(p, q) {
    if (!(p.lip || q.lip)) return
    const dx = q.x - p.x,
      dz = q.z - p.z,
      len = Math.hypot(dx, dz)
    const face = (a, h) => add(a.x, a.y - h * a.lip, a.z, -dz / len, 0, dx / len, 0, 0, 0, h ? -1 : -0.1)
    const pt = face(p, 0),
      qt = face(q, 0)
    const pb = p.lip ? face(p, 1) : pt
    if (p.lip) indices.push(qt, pt, pb)
    if (q.lip) indices.push(qt, pb, face(q, 1))
  }
  function split(a, b, c, inside) {
    const p = cut(a, b),
      q = cut(a, c)
    const m = corner(p, q, a * 3, b * 3, c * 3)
    const top = inside ? 'top' : 'bottom',
      bottom = inside ? 'bottom' : 'top'
    if (m) {
      indices.push(
        a,
        p[top],
        m[top],
        a,
        m[top],
        q[top],
        p[bottom],
        b,
        m[bottom],
        m[bottom],
        b,
        c,
        m[bottom],
        c,
        q[bottom],
      )
      side(inside ? p : q, m)
      side(m, inside ? q : p)
    } else {
      indices.push(a, p[top], q[top], p[bottom], b, c, p[bottom], c, q[bottom])
      side(inside ? p : q, inside ? q : p)
    }
  }
  for (let i = 0; i < triangles.length; i += 3) {
    const a = triangles[i],
      b = triangles[i + 1],
      c = triangles[i + 2]
    const A = distances[a] <= 0,
      B = distances[b] <= 0,
      C = distances[c] <= 0
    if (A === B && B === C) indices.push(a, b, c)
    else if (B === C) split(a, b, c, A)
    else if (C === A) split(b, c, a, B)
    else split(c, a, b, C)
  }
  for (let i = 0; i < count; i++)
    coords[3 * i + 1] -= vergeDrop(coords[3 * i], coords[3 * i + 2], distances[i])
  return { indices, seam }
}
