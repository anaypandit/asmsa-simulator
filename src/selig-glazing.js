// Local metres along the lawn wall. A plane fit to the original ASMSA
// November 2024 panorama and a check against the 2019 chapel view
// resolve nine upper openings and the tall, two-light east landing.
// The lowest row substitutes three smaller windows between the two
// western downpipes. The lift backing masks one bay from indoors.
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
