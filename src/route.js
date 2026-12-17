import { bounds, blocked, paths, dist } from './campus.js'

// Fine-grid distance field. A goal is fixed until a new landmark is chosen,
// so walking off-route needs only a fresh downhill trace, not a new search.
const [left, top, right, bottom] = bounds,
  W = right - left + 1,
  N = W * (bottom - top + 1)
const index = (x, z) => Math.round(x) - left + (Math.round(z) - top) * W
const point = (i) => ({ x: (i % W) + left, z: Math.floor(i / W) + top })
let walk
function init() {
  walk = new Uint8Array(N)
  for (let i = 0; i < N; i++) {
    const { x, z } = point(i)
    walk[i] = blocked(x, z, 0.73) ? 0 : 3
  }
  for (const line of paths)
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [a, b] = line[i]
      const n = Math.ceil(2 * Math.hypot(a - x, b - z))
      for (let t = 0; t <= n; t++) {
        const k = index(x + ((a - x) * t) / n, z + ((b - z) * t) / n)
        if (walk[k]) walk[k] = 2
      }
    }
}
export function clear(a, b, pad = 0.36) {
  const n = Math.ceil(dist(a, b) * 5)
  for (let i = 1; i <= n; i++)
    if (blocked(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n, pad)) return false
  return true
}
function nearest(p) {
  for (let r = 0; r < 8; r++) {
    let best = -1,
      d = Infinity
    for (let x = -r; x <= r; x++)
      for (let z = -r; z <= r; z++) {
        const k = index(p.x + x, p.z + z),
          q = point(k)
        if (walk[k] && dist(q, p) < d && clear(p, q)) {
          best = k
          d = dist(q, p)
        }
      }
    if (best >= 0) return best
  }
  return -1
}
export function navigatorTo(goal) {
  if (!walk) init()
  const start = nearest(goal),
    cost = new Int32Array(N).fill(1e8),
    next = new Int32Array(N).fill(-1)
  if (start < 0) return () => []
  const q = [[start]]
  cost[start] = 0
  for (let t = 0; t < q.length; t++) {
    if (!q[t]) continue
    for (const i of q[t]) {
      if (cost[i] !== t) continue
      for (const x of [-1, 0, 1])
        for (const z of [-W, 0, W]) {
          const j = i + x + z
          if (!walk[j] || !walk[i + x] || !walk[i + z] || Math.abs((j % W) - (i % W)) > 1) continue
          const d = t + walk[j] * (x && z ? 7 : 5)
          if (d >= cost[j]) continue
          cost[j] = d
          next[j] = i
          ;(q[d] ??= []).push(j)
        }
    }
  }
  return (p) => {
    let i = nearest(p)
    if (i < 0 || cost[i] === 1e8) return []
    const raw = [{ x: p.x, z: p.z }]
    while (i !== -1) {
      raw.push(point(i))
      i = next[i]
    }
    raw.push(goal)
    const route = [raw[0]]
    for (let a = 0; a < raw.length - 1; ) {
      let b = Math.min(a + 9, raw.length - 1)
      while (b > a + 1 && !clear(raw[a], raw[b], 0.61)) b--
      route.push(raw[b])
      a = b
    }
    return route
  }
}
