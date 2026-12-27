import { Plane, Vector3 } from 'three'

// Keep measured panels separate for the survey. Their shared cuts in
// a continuous slope are invisible. At a setback, retain only the
// projecting part of the cut so the fascia follows the building.
export function roofCuts(panels) {
  const vec = (p) => new Vector3().fromArray(p)
  const planes = panels.map((panel) => {
    const points = panel.vertices.map(vec)
    return { panel, points, plane: new Plane().setFromCoplanarPoints(...points.slice(0, 3)) }
  })
  const neighbours = new Map()
  for (const { panel, plane } of planes) {
    const list = planes.filter(
      ({ panel: q, points }) =>
        q !== panel &&
        panel.group === q.group &&
        panel.finish === q.finish &&
        points.every((p) => Math.abs(plane.distanceToPoint(p)) < 0.002),
    )
    if (list.length) neighbours.set(panel, list)
  }
  return function outside(panel, start, end, datum) {
    const rest = neighbours.get(panel)
    if (!rest) return [[start, end]]
    const a = vec(start),
      b = vec(end)
    a.y += datum
    b.y += datum
    const step = b.clone().sub(a)
    const length = step.lengthSq()
    let segments = [[0, 1]]
    for (const { points } of rest) {
      const axis = points.map((p) => {
        const t = step.dot(p.clone().sub(a)) / length
        return p.distanceToSquared(a.clone().addScaledVector(step, t)) < 0.000004 ? t : null
      })
      for (let i = 0; i < axis.length; i++) {
        const t = axis[i],
          u = axis[(i + 1) % axis.length]
        if (t === null || u === null) continue
        const lo = Math.min(t, u),
          hi = Math.max(t, u)
        segments = segments.flatMap(([l, r]) => {
          if (hi <= l || lo >= r) return [[l, r]]
          const parts = []
          if (lo > l + 0.00001) parts.push([l, lo])
          if (hi < r - 0.00001) parts.push([hi, r])
          return parts
        })
      }
    }
    const interpolate = (t) => start.map((p, j) => p + t * (end[j] - p))
    return segments.map(([l, r]) => [interpolate(l), interpolate(r)])
  }
}
