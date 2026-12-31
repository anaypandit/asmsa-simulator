// Academic Building local metres. Each pair spans the outside reveals of
// two narrow openings. A001 gives the first-floor grid. Its continuation
// above the bridge and covered drive is inferred from the visible bays.
export const academicBays = {
  eastNorth: [
    [2.563, 8.598],
    [9.308, 16.406],
    [17.118, 23.611],
  ],
  eastSouth: [
    [1.498, 8.597],
    [9.308, 16.408],
    [17.118, 23.66],
  ],
  eastEnd: [
    [-10.95, -3.863],
    [-0.704, 6.426],
  ],
  westNorth: [
    [-21.375, -14.783],
    [-14.174, -6.972],
    [-6.363, 0.19],
  ],
  westSouth: [
    [-21.375, -14.783],
    [-14.174, -6.972],
    [-6.363, 0.19],
  ],
  westEnd: [
    [-6.111, 1.021],
    [4.18, 11.312],
  ],
}

// The two Germain classroom views constrain the inside edges of the
// first two bands facing the plaza. Use the same jambs from both
// sides of the wall. The 150 mm inset elsewhere is an estimate.
export function academicBand(bays, index) {
  if (bays === academicBays.eastSouth) {
    if (index === 0) return [2.456, 8.429]
    if (index === 1) return [9.237, 16.365]
  }
  const [a, b] = bays[index]
  return [a + 0.15, b - 0.15]
}
