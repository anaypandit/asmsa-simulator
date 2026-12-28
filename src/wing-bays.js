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
const { west, stairEnd, loungeEnd, jog, seam } = wingPlan

// Horizontal measurements and floor heights are estimates in the
// campus elevation frame. The upper two rows of east-facing windows
// have a much shorter pitch than the first two. Compare the campus
// panorama and the independent west-end transoms in view-control.csv.
export const studentLevels = [0, 213.22, 217.222, 220.266]

// A small step in the laser returns at the inside edge of the low roof
// fits a recessed upper window in P0113. The glass line is inferred.
export const libraryClerestory = {
  x: -22.573,
  width: 8.515,
  base: 221.184,
  head: 222.65,
  // The end lights are narrower. Mirror the visible joints about midspan.
  bars: [-3.13, -1.602, 0, 1.602, 3.13],
  ledge: 220.72,
  end: 5.64,
}
export const entryBays = [9.63, 12.76, 15.89, 19.02]
export const cornerLight = -21.955
export const studyProjection = { x: -8.065, z: 22.31, width: 3.82 }
export function bedroomWindow(level, court = false) {
  const base = studentLevels[level]
  const high = level !== 3 ? 2.459 : court ? 2.843 : 2.35
  return {
    width: 1.224,
    low: base + 0.856,
    high: base + high,
    rails: level === 3 && !court ? [] : [base + (level === 3 ? 2.338 : 1.882)],
    columns: 1,
  }
}
// The windows toward town have narrower sashes and higher panels
// under the upper rows. The photo measurements are in the facade
// regression test, on the 973 px crop of ASMSA's November panorama.
export function entryWindow(level) {
  const opening = bedroomWindow(level)
  const shift = [0, 0.041, 0.092, 0.112][level]
  return { ...opening, width: level === 1 ? 1.113 : 1.172, low: opening.low + shift }
}
// The projecting reading nooks have a high transom on the two middle
// lights and a low crossbar around the two outer lights and returns.
export function studyWindow(level) {
  const base = studentLevels[level]
  return {
    low: base + (level === 2 ? 0.12 : 0.048),
    high: base + (level === 2 ? 2.784 : 2.79),
    outer: base + 0.798,
    inner: base + 2.185,
  }
}

// At the west end of each lounge the short pane is recessed behind
// the brick pier. Compare the notch on FA2–4 with the surface returns
// in docs/lounge-control.csv. Keep the notch common to both views.
export const loungePier = { west: -78.921, east: -78.402 }
export function nearPier(side) {
  return side < 0 ? 13.073 : 13.2
}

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

// Approximate centres from the lighter, single-stroke windows on
// FA2–4, relative to the western end of each span. See sill-control.csv.
// Take the median by bay across floors and both long sides of each
// bar. The shorter western span uses pooled north and south samples.
const westBays = [2.597, 6.845, 11.946, 16.264].map((dx) => stairEnd + dx)
const northBays = [2.529, 6.838, 11.912, 16.225, 21.302, 25.659].map((dx) => seam + dx)
const southBays = [2.629, 6.975, 12.053, 16.214, 21.419, 25.791].map((dx) => seam + dx)
const wideCentre = (loungeEnd + (stairEnd + jog) / 2) / 2 + 0.51
// The two upper-floor uses at the bend vary. Their window locations
// and the short curtain wall on the court side are estimates.
export function wingWindows(front, outward, level, side) {
  const upper = level === 3
  const regular = front
    ? side < 0
      ? northBays
      : southBays
    : outward
      ? [...westBays, jog + 2.18]
      : [wideCentre, ...westBays.slice(2), jog + 2.52]
  const base = studentLevels[level]
  // At the jog, the order of the narrow lights starts over. P0295
  // shows the paired sashes east of the south return, with the wide
  // panes together. P0170 shows the opposite side of the court.
  // Carry this order into the recessed bays behind the screen.
  const offset = front && !outward ? -0.226 : 0.226
  const windows = regular.map((x, i) => ({
    x,
    ...bedroomWindow(level, !outward),
    split: (i % 2 ? 1 : -1) * offset,
  }))
  // The last bay on FA2 has a wider room beside it. Its own
  // ground-floor sill is about 30 cm east of the upper storeys.
  if (front && outward && level === 1 && side < 0) windows[5].x = seam + 25.961
  if (!front && !outward) {
    const pane = (a, b, columns, narrow = false) => ({
      x: west + (a + b) / 2,
      width: b - a,
      low: base + 0.085,
      high: upper ? (narrow ? 223.025 : 223.326) : base + (level === 2 ? 2.77 : narrow ? 3.623 : 3.56),
      rails: !narrow && level === 1 ? [] : [[215.239], [217.32, 218.149], [221.243]][level - 1],
      // The middle crossbar is higher than its two neighbours in P0685.
      steps: !narrow && level === 1 ? [214.41, 215.239, 214.41] : undefined,
      recess: narrow ? westLights(side).inner : undefined,
      columns,
      lounge: true,
      narrow,
    })
    windows.unshift(
      pane(0.032, loungePier.west - west - 0.065, 1, true),
      pane(loungePier.east - west + 0.012, loungeEnd - west - 0.472, 3),
    )
  }
  return windows
}
