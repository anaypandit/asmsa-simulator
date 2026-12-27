// Metres in the Student Center frame. The shell is surveyed. The bay
// divisions are proportional readings of the public June 2024 plans.
// Keep the offset, bedroom windows and lounge glazing common to the two
// views. The seam bisects the 10 mm overlap of the two roof volumes.
export const wingPlan = {
  west: -79.94,
  stair: -80.311,
  stairEnd: -76.951,
  loungeEnd: -73.94,
  jog: -58.205,
  seam: -51.835,
  east: -23.65,
}
const { west, stairEnd, loungeEnd, jog, seam, east } = wingPlan

// West returns. Bay divisions follow the floor drawings while the
// end piers and stair lights remain fixed to the scanned projections.
// Use the same jambs for the indoor glass, exterior faces and exits.
export function westLights(side) {
  return side < 0
    ? {
        inner: 14.73,
        rib: 16.421,
        centre: 18.003,
        end: 19.422,
        outer: 20.889,
        entry: 20.177,
        steps: 22.344,
      }
    : {
        inner: 14.837,
        rib: 16.467,
        centre: 18.091,
        end: 19.51,
        outer: 20.937,
        entry: 20.258,
        steps: 22.239,
      }
}

// x positions run from the far end of the court toward the centre.
function run(x1, x2, count) {
  return Array.from({ length: count }, (_, i) => x1 + ((i + 0.5) * (x2 - x1)) / count)
}
const westBays = run(stairEnd, jog, 4)
const eastBays = run(seam, east, 6)
const wideCentre = (loungeEnd + (stairEnd + jog) / 2) / 2 + 0.51
// The two upper-floor uses at the bend vary. Their window locations
// and the short curtain wall on the court side are estimates.
export function wingWindows(front, outward, level) {
  const upper = level === 3
  const regular = front
    ? eastBays
    : outward
      ? [...westBays, jog + 2.18]
      : [wideCentre, ...westBays.slice(2), jog + 2.52]
  const base = [0, 213.22, 216.97, 220.74][level]
  const high = upper && !outward ? 223.312 : base + 2.83
  const windows = regular.map((x) => ({
    x,
    width: level === 1 ? 1.12 : 1.35,
    low: base + 0.87,
    high,
    rails: [high - 0.52],
    columns: 1,
  }))
  if (!front && !outward) {
    const pane = (a, b, columns, narrow = false) => ({
      x: west + (a + b) / 2,
      width: b - a,
      low: base + 0.085,
      high: upper ? (narrow ? 223.025 : 223.326) : base + 3.31,
      rails: [[215.239], [217.32, 218.149], [221.243]][level - 1],
      columns,
      lounge: true,
      narrow,
    })
    windows.unshift(pane(0.103, 0.922, 1, true), pane(1.56, loungeEnd - west - 0.56, 3))
  }
  return windows
}
