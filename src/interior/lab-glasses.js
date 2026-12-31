// Wraparound eye protection for the visitor at the demonstration
// bench. The open centres preserve the eye and blink geometry.
export function goggles({ pipe }, { head }) {
  const rubber = '#393746',
    rim = '#a7b5ba',
    highlight = '#e0edf1'
  for (const s of [-1, 1]) {
    const path = [
      [0.001, 1.616, 0.131],
      [0.008, 1.615, 0.131],
      [0.015, 1.603, 0.128],
      [0.022, 1.599, 0.126],
      [0.048, 1.599, 0.121],
      [0.069, 1.604, 0.109],
      [0.079, 1.616, 0.095],
      [0.082, 1.634, 0.085],
      [0.077, 1.65, 0.089],
      [0.067, 1.656, 0.106],
      [0.04, 1.66, 0.119],
      [0, 1.662, 0.127],
    ].map(([x, y, z]) => [s * x, y, z])
    pipe(head, rubber, path, 0.0031, 0.0031, 0.95, 6)
    pipe(
      head,
      rim,
      path.map(([x, y, z]) => [x, y + 0.0005, z + 0.0032]),
      0.0017,
    )
    pipe(
      head,
      highlight,
      [
        [s * 0.022, 1.651, 0.132],
        [s * 0.044, 1.65, 0.124],
        [s * 0.057, 1.648, 0.116],
      ],
      0.001,
    )
    pipe(
      head,
      highlight,
      [
        [s * 0.026, 1.606, 0.13],
        [s * 0.049, 1.607, 0.125],
      ],
      0.0009,
    )
    pipe(
      head,
      rubber,
      [
        [s * 0.082, 1.635, 0.086],
        [s * 0.089, 1.634, 0.064],
        [s * 0.088, 1.636, 0.026],
        [s * 0.085, 1.631, -0.011],
      ],
      0.0045,
    )
    pipe(
      head,
      rim,
      [
        [s * 0.076, 1.612, 0.1],
        [s * 0.084, 1.614, 0.074],
        [s * 0.084, 1.627, 0.05],
      ],
      0.0021,
    )
  }
  pipe(
    head,
    rubber,
    [
      [-0.011, 1.625, 0.128],
      [0, 1.63, 0.131],
      [0.011, 1.625, 0.128],
    ],
    0.0023,
  )
}
