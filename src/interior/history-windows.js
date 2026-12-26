import { pinePiers } from '../layout.js'
import { cedarFlanks, cedarFront } from '../roofs.js'

// Match the exterior artists' bays in legacy.js, pine.js and cedar.js.
// As a window band crosses an interior partition, cut it into shorter
// lengths on either side of the wall. Local edges can run either way.
function along(edge, start, end, draw) {
  const horizontal = Math.abs(edge.dx) > 0.99
  const step = horizontal ? edge.dx : edge.dz
  const first = (horizontal ? edge.x : edge.z) + start * step
  const list = []
  draw((center, width, base, head, rail, columns = 1, style = 'warm') => {
    const pos = (center - first) * step,
      lo = Math.max(0.091, pos - width / 2),
      hi = Math.min(end - start - 0.091, pos + width / 2)
    if (hi - lo < 0.35) return
    list.push({
      mid: (lo + hi) / 2,
      width: hi - lo,
      columns: Math.max(1, Math.round((columns * (hi - lo)) / width)),
      style,
      base,
      head,
      rails: rail === null ? [] : [rail],
    })
  })
  return list
}
function row(a, b, n, draw) {
  const d = (b - a) / n
  for (let i = 0; i < n; i++) draw(a + (i + 0.5) * d, d)
}

export function frontWindows(L) {
  const h = L === 1 ? 1.78 : 1.067
  return (e, start, end) => {
    if (e.dz < 0.99) return false
    if (Math.abs(e.x - 8.71) < 0.01)
      return along(e, start, end, (add) => {
        for (const side of [-1, 1]) add(-0.604 + side * 1.927, 1.836, 0.078, 2.72, 2.08, 2, 'curtain')
      })
    // Central panes have two narrower lights set into the flanking masonry.
    return along(e, start, end, (add) => {
      for (const [lo, hi, n] of [
        [-46.75, -34.39, 2],
        [-34.39, -23.86, 2],
        [-23.86, -8.03, 3],
        [-8.03, 6.95, 3],
        [6.95, 23, 3],
        [23, 33.07, 2],
        [33.07, 45.84, 2],
      ]) {
        if (L === 1 && lo === -8.03) continue
        row(lo, hi, n, (z, d) => {
          add(z, 1.82, h, h + 1.69, h + 0.94, 2)
          for (const s of [-1, 1]) add(z + d * 0.326 * s, 0.64, h + 0.15, h + 1.57, h + 0.983)
        })
      }
    })
  }
}
export function galleryWindows(L) {
  const base = L === 3 ? 0.533 : 0.356
  return (e, start, end) =>
    L > 2 &&
    e.dz < -0.99 &&
    along(e, start, end, (add) =>
      row(6.33, 33.69, 7, (z) => add(z, 2.5, base, base + 1.71, base + 1.234, 3)),
    )
}
export function pineWindows(L) {
  return (e, start, end) => {
    if (Math.abs(e.dx) < 0.99) return false
    const street = e.dx < 0,
      split = L === 5 || L === 6
    return along(e, start, end, (add) => {
      for (let i = 0; i < 5; i++) {
        const x = (pinePiers[i] + pinePiers[i + 1]) / 2
        if (L === 2) {
          if (street && (i === 2 || i === 4)) add(x, i === 2 ? 6.55 : 6.342, 0.074, 2.887, 2.199, 5)
        } else if (L === 3) {
          if (street) add(x, 6.59, 0.318, 2.771, 2.045, 6)
          else add(x, 6.087, 0.267, 2.423, null, 5)
        } else {
          const h = [0, 0, 0, 0, 2.723, 2.709, 2.692, 2.748][L]
          if (split) for (const s of [-1, 1]) add(x + s * 2.253, 2.267, 1.096, h, 1.473, 2)
          else add(x, 6.755, 1.096, h, 1.473, 6)
        }
      }
    })
  }
}
export function pineBridge(e, start, end) {
  return (
    e.dx < -0.99 &&
    along(e, start, end, (add) => add(26.864, 8.811, 0.081, e.room.height - 0.092, null, 8, 'curtain'))
  )
}

export function cedarWindows(L, level) {
  return (e, start, end) =>
    along(e, start, end, (add) => {
      if (e.dx > 0.99) {
        if (L === 1) {
          add(-2.716, 5.838, 0.143, 2.835, 1.131, 5)
          return
        }
        if (L > 4) return
        const base = [0, 0, 199.384, 202.212, 206.325][L] - level
        const top = [0, 0, 200.87, 205.374, 209.363][L] - level
        for (const [i, [a, b]] of cedarFront.entries()) {
          const side = i === 0 || i === 3
          if (side && L === 4) continue
          const left = a + 0.211,
            right = b - 0.211
          for (const x of side ? [left, right] : [left, (a + b) / 2, right])
            add(x, 0.674, Math.max(0.16, base), top, top - 0.57)
        }
      } else if (e.dx < -0.99) {
        row(-11.21, 12.69, 4, (x) => add(x, 4.29, 1.496, 3.018, 2.512, 4))
      } else if (Math.abs(e.dz) > 0.99 && L <= 4) {
        const sill = 195.309 + 3.812 * (L - 1) - level
        for (const [i, [a, b]] of cedarFlanks.entries()) {
          if (e.dz < 0 && i === 1) continue
          for (const z of [a + 0.247, (a + b) / 2, b - 0.247])
            add(z, 0.679, Math.max(0.156, sill), Math.min(3.029, sill + 2.459), sill + 1.761)
        }
      }
    })
}
