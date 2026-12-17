// Resolve the cluster around Selig Hall as a group. Each button is
// attached to its own anchor by a weak spring. Shrinking the spring
// force at the end gives the separation and edge constraints priority.
function separate(a, b, gap, fixed = false) {
  let dx = a.x - b.x,
    dy = a.y - b.y
  const d = Math.hypot(dx, dy)
  if (d >= gap) return 0
  if (d < 0.0001) {
    dx = -1
    dy = 0
  }
  const force = ((gap - d) / (d < 0.0001 ? 1 : d)) * (fixed ? 1 : 0.5)
  dx *= force
  dy *= force
  a.x += dx
  a.y += dy
  if (!fixed) {
    b.x -= dx
    b.y -= dy
  }
  return gap - d
}
function avoid(q, l, t, r, b) {
  if (q.x <= l || q.x >= r || q.y <= t || q.y >= b) return
  const d = Math.min(q.x - l, q.y - t, r - q.x, b - q.y)
  if (q.x - l === d) q.x = l
  else if (q.y - t === d) q.y = t
  else if (r - q.x === d) q.x = r
  else q.y = b
}
export function arrangePins(anchors, w, h, radius, tools, walker, bar) {
  const items = anchors
    .filter(({ X, Y }) => X >= 0 && X <= w && Y >= 0 && Y <= h)
    .map((s) => ({ ...s, x: s.X, y: s.Y }))
  const gap = radius * 2 + 1.9
  const margin = radius + 1
  const fence = (a) => {
    avoid(a, -w, -h, bar + radius, 28 + radius)
    avoid(a, w - 37 - radius, -h, 2 * w, 36 + radius)
    avoid(a, -w, tools.y - radius, tools.x + radius, 2 * h)
    a.x = Math.max(margin, Math.min(w - margin, a.x))
    a.y = Math.max(margin, Math.min(h - margin, a.y))
  }
  const constrain = (a) => {
    const space = radius + 10
    if (walker) separate(a, walker, space, true)
    fence(a)
    // At a corner the nearest direction away from the walker can lead
    // off the canvas. Slide along the circle to the nearest clear point.
    if (!walker || Math.hypot(walker.x - a.x, walker.y - a.y) >= space - 0.3) return
    let score = Infinity,
      best
    for (let i = 0; i < 24; i++) {
      const t = (i * Math.PI) / 12
      const p = { x: walker.x + space * Math.cos(t), y: walker.y + space * Math.sin(t) }
      fence(p)
      if (Math.hypot(walker.x - p.x, walker.y - p.y) < space - 0.3) continue
      const d = Math.hypot(a.x - p.x, a.y - p.y)
      if (d < score) {
        best = p
        score = d
      }
    }
    if (best) Object.assign(a, best)
  }
  for (const a of items) constrain(a)
  for (let k = 0; k < 96; k++) {
    const spring = Math.max(0, 0.132 - 0.0044 * k)
    let error = 0
    for (let i = 0; i < items.length; i++) {
      const a = items[i]
      a.x += (a.X - a.x) * spring
      a.y += (a.Y - a.y) * spring
      for (let j = 0; j < i; j++) error = Math.max(error, separate(a, items[j], gap))
    }
    for (const a of items) constrain(a)
    if (error < 0.04 && !spring) break
  }
  // Remove crossing leaders when exchanging button positions reduces
  // total displacement. This also keeps east-west order for close pairs.
  for (let k = 0; k < items.length; k++) {
    let changed = false
    for (let i = 0; i < items.length; i++) {
      const a = items[i]
      for (let j = 0; j < i; j++) {
        const b = items[j]
        if ((a.X - b.X) * (a.x - b.x) + (a.Y - b.Y) * (a.y - b.y) >= -0.001) continue
        const { x, y } = a
        a.x = b.x
        a.y = b.y
        b.x = x
        b.y = y
        changed = true
      }
    }
    if (!changed) break
  }
  return items
}
