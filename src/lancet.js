// The chapel windows share a pointed head inside and out. Modelled heights
// are metres above the auditorium's approximate finished floor. Bays use
// the local v coordinates of the existing exterior model. The first bay
// on the Selig Hall side contains the garden doors.
export const chapelFloor = 206.54
// A joint estimate from three gallery angles and two distant views
// of the gable. The nave and both faces share one local centreline.
export const roseWindow = { x: 0.125, center: 213.525, diameter: 1.848 }
// Estimated doorway positions and window stations, shared
// with the two covered entrances on the Selig Hall side.
export const courtDoor = { x: -6.28, z: -3.095, span: 2.86, w: 1.994, h: 2.238 }
export const courtPosts = { u: -8.064, vs: [-4.22, -1.97] }
// The west walk is about 0.3 m below the covered landing. Interpret
// the intervening narrow band as a single intermediate tread.
export const wingSteps = [
  [-9.546, -9.177, 9.362, 11.475, 0.381],
  [-9.177, -5.211, 9.362, 11.475, 0.527],
]
export const wingDoor = -7.024
export const wingLights = [-7.614, -5.415, 5.225, 7.416]
export const dressingLight = 7.345
// Sheet 24 shows five regular bays. The projected masonry piers in
// the March 2025 point cloud are about 3.35 m apart. Use their centres
// for the exterior buttresses and the ribs inside the vault.
export const chapelRibs = [-5.121, -1.768, 1.585, 4.938, 8.291]
export const chapelPiers = [-1, 1].flatMap((s) =>
  chapelRibs.map((v, i) => {
    const side = s < 0 ? -5.23 : 5.48
    const depth = s < 0 ? 0.534 : 0.429
    const upper = s < 0 && i === 0
    const base = upper ? 212.47 : s < 0 ? 205.63 : 201.57
    return { s, v, upper, side, depth, outer: side + s * (depth + 0.053), base, width: 0.527 }
  }),
)
const stations = chapelRibs.map((v) => v + 1.6765)
export const chapelBays = (side) => (side < 0 ? stations.slice(1) : stations)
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
