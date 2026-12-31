import { cabAxis, world } from '../layout.js'
import {
  courtInset,
  lawnFront,
  officeCourtBays,
  officeCourtRows,
  officeGlazing,
  pineLights,
  pineGlazing,
} from '../office-entry.js'

// The gallery and the entrance bay turn through 30 degrees. Reuse the
// outside elevations in their native frames, clipping the glass at the
// reveals of each room and around the two exterior thresholds.
const near = (a, b) => Math.abs(a - b) < 0.031

export function windows(level, datum) {
  return (e, start, end) => {
    const a = e.point(start),
      b = e.point(end)
    const p = world(cabAxis, ...a),
      q = world(cabAxis, ...b)
    const windows = []
    const size = end - start
    const add = (pos, span, base, top, n, dividers, frame = 'curtain', film) => {
      const lo = Math.max(0.079, pos - span / 2),
        hi = Math.min(size - 0.079, pos + span / 2)
      if (hi - lo < 0.256) return
      const baseY = Math.max(0.064, base - datum)
      const headY = Math.min(e.room.height - 0.084, top - datum)
      if (headY - baseY < 0.21) return
      windows.push({
        mid: (lo + hi) * 0.5,
        width: hi - lo,
        base: baseY,
        head: headY,
        columns: Math.max(1, Math.round((n * (hi - lo)) / span)),
        style: frame,
        film,
        rails: dividers.map((h) => h - datum),
      })
    }
    const street = near(p[1], 45.79) && near(q[1], 45.79)
    const court = near(p[1], lawnFront.z) && near(q[1], lawnFront.z)
    const joint = near(p[1], 39.281) && near(q[1], 39.281)
    if (court && level > 1) {
      const { mid, width, sill, head, rail } = lawnFront
      if (level === 2) add(mid - p[0], width, sill + 0.055, head, 5, [rail])
      else add(mid - p[0], width, 210.07, 212.875, 5, [211.373, 212.246])
    } else if (joint) {
      const [lo, hi] = [null, [201.52, 205.297], [205.762, 209.64], [210.037, 213.19]][level]
      add(p[0] - 9.422, 2.249, lo, hi, 3, [lo + (level === 3 ? 1.46 : 2.112), hi - 0.79])
    } else if (street || near(p[0], q[0])) {
      for (const { plane, from, to, columns, side } of officeGlazing) {
        if (street ? side !== 'z+' : side === 'z+' || !near(p[0], plane)) continue
        if (level === 1 && side === 'x-') {
          for (const light of pineLights)
            add(p[1] - light.center, light.width, light.base, light.top, 1, light.rails)
          continue
        }
        const center = (from + to) * 0.5
        const point = street ? p[0] - center : side === 'x+' ? center - p[1] : p[1] - center
        if (level === 1) add(point, to - from, 201.566, 205.126, columns, [204.177])
        if (level === 2) add(point, to - from, 205.719, 208.864, columns, [207.649])
        if (level === 3) add(point, to - from, 209.947, 212.918, columns, [211.312, 212.146])
      }
    } else if (level > 1) {
      const upper = level === 3
      const wide = (mid, width, n) => {
        if (upper) add(mid, width, 209.978, 213.16, n, [211.336, 212.389])
        else add(mid, width, 205.895, 209.255, n, [207.672, 208.823])
      }
      if (e.dx > 0.99 && near(e.z, -4.92)) {
        if (upper) add(9.97 - a[0], 4.951, 210.026, 213.029, 5, [211.335, 212.344])
        else add(9.97 - a[0], 4.951, 205.813, 209.18, 5, [207.671, 208.861])
        const [lo, bar, head] = officeCourtRows[level - 2]
        for (const { u, width, count } of officeCourtBays)
          add(u - a[0], width, lo, head, count, [bar], 'regular')
        if (!upper) {
          const { u, width, base, rail, head } = courtInset
          add(u - a[0], width, base, head, 1, [rail], 'black')
        }
      }
      for (const { v, small, large } of pineGlazing) {
        if (e.dx > -0.99 || !near(e.z, v)) continue
        if (large) {
          const before = windows.length
          wide(a[0] - large[0], large[1], large[2])
          // The external stair looks obliquely through this curtain wall.
          // Its narrow frames leave broad strips of the return visible.
          if (windows.length > before && v === pineGlazing.at(-1).v)
            Object.assign(windows.at(-1), { frame: 0.054, jamb: 0.077, railDepth: 0.081 })
        }
        for (const x of small) {
          const lo = upper ? 211.09 : 206.811,
            top = lo + (upper ? 1.961 : 1.811)
          add(a[0] - x, 1.233, lo, top, 2, [top - 0.492], 'regular')
        }
      }
      if (e.dz > 0.99 && near(e.x, -3.356)) wide(7.685 - a[1], 1.289, 2)
      if (e.dz > 0.99 && near(e.x, 12.46)) {
        // The elevated stair photograph shows clear low glass below
        // two pale transoms and a separate blue bay below the landing.
        const film = { bottom: (upper ? 211.428 : 207.838) - datum, color: '#c1d2d2', transmission: 0.769 }
        if (upper) add(-3.492 - a[1], 2.317, 210.039, 212.736, 2, [211.428, 212.313], 'curtain', film)
        else {
          add(-3.492 - a[1], 2.317, 205.71, 209.211, 2, [207.838, 208.654], 'curtain', film)
          add(2.908 - a[1], 1.774, 205.734, 208.659, 2, [207.873], 'curtain', {
            bottom: 0,
            color: '#8da7b4',
            transmission: 0.364,
          })
        }
      }
    }
    return windows
  }
}
