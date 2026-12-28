import { graphite, ink, steel } from './furniture.js'

// Find the slabs under this fixture, including a second finish layer
// where present. Work in each piece's own frame. The same counter can
// run in either direction or carry a row of adjacent basins.
export function pocket(f, w, d, depth, shape) {
  const pieces = f.model.pieces
  const oval = shape === 'oval'
  const margin = oval ? 0.48 : 0.495
  const dx = (shape ? margin : 0.439) * w,
    dz = (shape ? margin : 0.422) * d
  let top = -Infinity
  for (let i = pieces.length - 1; i >= 0; i--) {
    const p = pieces[i]
    if (
      p.room !== f.room.id ||
      p.shell ||
      p.kind !== 'box' ||
      p.pitch ||
      p.roll ||
      p.w < dx * 2 ||
      p.d < dz * 2
    )
      continue
    const bottom = p.y - p.h / 2,
      upper = bottom + p.h
    if (
      upper < f.y - depth - 0.026 ||
      upper > f.y + 0.008 ||
      bottom > f.y - 0.001 ||
      Math.abs(Math.sin(f.a - p.a)) > 0.001
    )
      continue
    const c = Math.cos(p.a),
      s = Math.sin(p.a)
    const x = (f.x - p.x) * c - (f.z - p.z) * s,
      z = (f.x - p.x) * s + (f.z - p.z) * c
    if (Math.abs(x) + dx > p.w / 2 || Math.abs(z) + dz > p.d / 2) continue
    top = Math.max(top, upper)
    const strips = []
    function strip(lo, hi, back, front, low = bottom, high = upper) {
      if (hi - lo < 0.0001 || front - back < 0.0001 || high - low < 0.0001) return
      const u = (lo + hi) / 2,
        v = (back + front) / 2
      strips.push({
        ...p,
        x: p.x + u * c + v * s,
        z: p.z - u * s + v * c,
        y: (high + low) / 2,
        w: hi - lo,
        d: front - back,
        h: high === upper && low === bottom ? p.h : high - low,
      })
    }
    strip(-p.w / 2, x - dx, -p.d / 2, p.d / 2)
    strip(x + dx, p.w / 2, -p.d / 2, p.d / 2)
    strip(x - dx, x + dx, -p.d / 2, z - dz)
    strip(x - dx, x + dx, z + dz, p.d / 2)
    strip(x - dx, x + dx, z - dz, z + dz, bottom, Math.min(upper, f.y - depth - 0.026))
    pieces.splice(i, 1, ...strips)
    // Refill the four corners of the opening in the matching stone or
    // cast material. Leave the cabinet beneath it open for the plumbing.
    if (oval && upper >= f.y - 0.008) f.cutout(0, p.y - f.y, 0, 2 * dx, p.h, 2 * dz, p.mat)
  }
  if (!Number.isFinite(top)) throw Error('No countertop for basin in ' + f.room.id)
  return f.at(0, 0, 0, top - f.y)
}

const polish = 'brushed #b8c4c8'
function tap(f, small) {
  const k = small ? 0.61 : 1
  const h = 0.29 * k,
    reach = 0.197 * k
  f.cyl(0, 0.008, 0, small ? 0.049 : 0.061, 0.016, polish)
  f.spout(0, 0.174 * k, 0.0985 * k, 0.0294 * k, 0.348 * k, 0.227 * k, polish)
  f.cyl(0, h - 0.02 * k, reach, 0.033 * k, 0.048 * k, polish)
  f.cyl(0, h - 0.044 * k, reach, 0.037 * k, 0.009 * k, steel)
  f.cyl(0, h - 0.049 * k, reach, 0.026 * k, 0.002 * k, graphite)
  for (const s of [-1, 1]) {
    const side = s * (small ? 0.079 : 0.116)
    f.cyl(side, 0.006, 0, 0.053, 0.012, polish)
    f.cyl(side, 0.038, 0, 0.033, 0.059, polish)
    f.cyl(side, 0.067, 0, 0.043, 0.022, steel)
    f.rod([side, 0.067, 0], [side + s * 0.067, 0.081, 0], 0.017, polish)
    f.ball(side + s * 0.067, 0.081, 0, 0.017, 0.017, 0.017, polish)
    f.cyl(side, 0.079, 0, 0.025, 0.005, s > 0 ? '#376a9c' : '#a34339')
  }
}
export function sink(at, width = 0.593) {
  const small = width < 0.52
  const d = small ? 0.319 : 0.449
  const depth = small ? 0.136 : 0.174
  const f = pocket(at.at(0, small ? 0.022 : 0), width, d, depth)
  // The underside of the rolled flange rests on the finished slab.
  const y = -0.431 * depth
  f.basin(0, y, 0, width, depth, d, polish)
  const floor = y - 0.452 * depth
  const z = -d * 0.151
  f.cyl(0, floor + 0.001, z, 0.078, 0.002, graphite)
  f.cyl(0, floor + 0.002, z, 0.073, 0.002, steel)
  f.cyl(0, floor + 0.003, z, 0.055, 0.002, ink)
  for (let j = 0; j < 3; j++) f.box(0, floor + 0.005, z, 0.052, 0.002, 0.003, steel, (j * Math.PI) / 3)
  tap(f.at(0, -d / 2 - 0.028), small)
}
