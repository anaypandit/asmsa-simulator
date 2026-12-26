// The chapel windows share a pointed head inside and out. Modelled heights
// are metres above the auditorium's approximate finished floor. Bays use
// the local v coordinates of the existing exterior model. The first bay
// on the Selig Hall side opens into the connector instead of a window.
export const chapelFloor = 206.54
export const chapelBays = (side) => (side < 0 ? [-0.84, 3.57, 7.7] : [-5.18, -0.84, 3.57, 7.7])
export const sideLancet = {
  radius: 0.592,
  sill: 1.21,
  spring: 3.395,
  rise: 0.826,
  bar: 0.072,
  divisions: 2,
}
export const rearLancet = {
  radius: 1.55,
  sill: 3.46,
  spring: 6.18,
  rise: 1.958,
  bar: 0.125,
  divisions: 3,
}

// A pair of circular arcs, tangent to the vertical jambs, meeting at the
// crown. 't' measures angle from the spring point toward the tip.
export function archPoint(radius, rise, t) {
  const r = (radius * radius + rise * rise) / (2 * radius)
  const angle = t * Math.acos(1 - radius / r)
  return [radius - r * (1 - Math.cos(angle)), r * Math.sin(angle)]
}

// Draw the continuing curves of the stone mullions on both faces. In the
// larger gable the two inner arcs cross and finish on opposite sides.
export function tracery(spec, line) {
  const { radius, sill, spring, rise, bar, divisions: n } = spec
  const arm = (from, to) => {
    const r = (radius * radius + rise * rise) / (2 * radius)
    const dy = Math.sqrt(Math.max(0, r * r - (Math.abs(to) + r - radius) ** 2))
    const w = Math.abs(to - from)
    for (let i = 0; i < 9; i++) {
      const p = (t) => {
        const [x, y] = archPoint(w, dy, t)
        return [to + Math.sign(from - to) * x, spring + y]
      }
      line(p(i / 9), p((i + 1) / 9), bar)
    }
  }
  for (let i = 1; i < n; i++) {
    const x = radius * ((2 * i) / n - 1)
    line([x, sill], [x, spring + 0.012], bar)
    for (const s of [-1, 1]) arm(x, s * radius * (n === 2 ? 0.645 : Math.sign(x) === s ? 0.701 : 0.31))
  }
  // The thin transoms are set behind the stone tracery.
  for (let i = 1; i < n + 1; i++) {
    const h = sill + (spring - sill) * (i / (n + 1))
    line([-radius, h], [radius, h], n === 3 ? 0.021 : 0.024, true)
  }
  if (n === 3) line([-radius, spring], [radius, spring], 0.021, true)
}
