// Local metres along the lawn wall. A plane fit to the original ASMSA
// November 2024 panorama and a check against the 2019 chapel view
// resolve nine upper openings and the tall, two-light east landing.
// The lowest row substitutes three smaller windows between the two
// western downpipes. One bay lights the narrow space behind the elevator.
export const landingGlass = 15.36
export const seligBays = [
  [],
  [-11.12, -9.265, -7.224, -4.313, -1.887, 2.534, 6.211, 9.434, 12.021],
  [-14.473, -11.067, -7.224, -4.313, -1.887, 2.534, 6.211, 9.434, 12.021],
]
seligBays.push(seligBays[2])
export function lawnWindow(level, x) {
  const small = (x > -5 && x < -3) || (x > 0 && x < 10)
  const base = [0, 207.08, 210.28, 213.44][level]
  const width = small ? 1.034 : 1.177
  const highSill =
    (level > 1 && (x === -4.313 || x === 2.534 || x === 6.211)) || (level === 1 && x === 9.434)
  return { x, width, base: base + (highSill ? 0.303 : 0), head: base + 1.57, rail: base + 1.12 }
}

// Rear openings on the 2024 first-floor drawing differ from the two
// repeated upper levels. Coordinates are estimated from their jambs,
// with the extreme corners of this elevation fixed at ±16.96 m.
const publicRow = [
  [-14.812, 2.48],
  [-11.332, 1.15],
  [-9.426, 0.97],
  [-7.504, 1.18],
  [-3.994, 1.18],
  [3.48, 1.18],
  [7.534, 2.088],
  [10.5, 1.18],
  [14.418, 2.058],
]
const upperRow = [-14.935, -11.451, -7.579, -4.035, 3.469, 7.579, 10.557, 14.518].map((x) => [x, 1.208])
export function rearWindows(level) {
  // The scan finds returns deeper than the brick at the bottom of
  // the openings. Bedroom sills project farther up on the inside.
  const sill = [0, 207.047, 210.275, 213.407][level]
  const head = [0, 208.639, 212.107, 215.206][level]
  return (level === 1 ? publicRow : upperRow).map(([x, width]) => ({
    x,
    width,
    base: level === 1 && x === 3.48 ? 206.54 + 1.35 : sill,
    head,
    columns: width > 2 ? 2 : 1,
  }))
}
export function endWindows(level, east) {
  const base = (east ? [0, 207.06, 210.34, 213.42] : [0, 207.067, 210.283, 213.408])[level]
  const row = east
    ? [
        [level === 1 ? -3.38 : -3.47, 1.19],
        [0, 1.24],
      ]
    : level === 1
      ? [
          [-2.77, 2.435],
          [2.89, 2.435],
        ]
      : [[-3.49, 1.178]]
  return row.map(([x, width]) => ({
    x,
    width,
    base,
    head: level > 1 && x < 0 ? [0, 0, 212.113, 215.209][level] : base + (east ? 1.6 : 1.578),
    rail: x === 0 ? base + 1.16 : null,
    columns: width > 2 ? 2 : 1,
  }))
}
