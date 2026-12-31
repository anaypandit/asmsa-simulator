// The ends of the two staggered wings are clipped on A001. These
// outlines run clockwise, from one recessed jamb to the other. The
// interior ends overlap the backing wall, below the finished returns.
export const academicPosts = [
  [
    [23.611, -11.88],
    [23.611, -12.628],
    [24.075, -12.628],
    [25.286, -11.411],
    [25.286, -10.95],
    [24.54, -10.95],
  ],
  [
    [24.54, 6.426],
    [25.286, 6.426],
    [25.286, 6.835],
    [24.066, 8.067],
    [23.66, 8.067],
    [23.66, 7.33],
  ],
  [
    [-22.25, -6.111],
    [-22.996, -6.111],
    [-22.996, -6.517],
    [-21.778, -7.74],
    [-21.375, -7.74],
    [-21.375, -6.91],
  ],
  [
    [-21.375, 12.21],
    [-21.375, 12.958],
    [-21.778, 12.958],
    [-22.996, 11.734],
    [-22.996, 11.312],
    [-22.25, 11.312],
  ],
  // The inside step near the bridge returns into a plain side wall.
  [
    [0.84, -11.16],
    [0.84, -11.401],
    [0.892, -11.453],
    [2.109, -12.628],
    [2.563, -12.628],
    [2.563, -11.88],
    [1.615, -11.16],
  ],
]

// Keep the two measured deck heights. The coping follows the same
// diagonal cuts as the masonry. Its width and overhang are inferred
// from the high returns and the plaza photo. Inset both adjoining
// faces equally so the sloped joints meet at their mitres.
export function academicRoof(east, inset = 0) {
  const run = (Math.SQRT2 - 1) * inset
  return east
    ? [
        [0.62 + inset, -11.401 + run],
        [1.969 + run, -12.75 + inset],
        [24.088 - run, -12.75 + inset],
        [25.447 - inset, -11.391 + run],
        [25.447 - inset, 6.871 - run],
        [24.068 - run, 8.25 - inset],
        [0.69, 8.25 - inset],
      ]
    : [
        [1.69, -7.84 + inset],
        [-21.794 + run, -7.84 + inset],
        [-23.147 + inset, -6.487 + run],
        [-23.147 + inset, 11.757 - run],
        [-21.794 + run, 13.11 - inset],
        [1.69, 13.11 - inset],
      ]
}
