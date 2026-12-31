// Wraparound eye protection for the visitor at the demonstration
// bench. The open centres preserve the eye and blink geometry.
export function goggles({ pipe, oval }, { head }, lab = false) {
  const rubber = lab ? '#8e8e95' : '#393746',
    rim = lab ? '#c3c5d0' : '#a7b5ba',
    highlight = lab ? '#d0cfda' : '#e0edf1'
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
    pipe(head, rubber, path, lab ? 0.004 : 0.0031, 0.0031, 0.95, 6)
    if (lab) {
      // A clear, rolled flange around the eye, straps and small
      // pressure vents on the temples. Keep the eye opening clear.
      const seal = path.map(([x, y, z]) => [x * 1.011, y - 0.002, z - 0.014])
      pipe(head, '#818697', seal, 0.0032)
      pipe(
        head,
        rim,
        [
          [s * 0.076, 1.652, 0.101],
          [s * 0.084, 1.642, 0.079],
          [s * 0.09, 1.636, 0.052],
        ],
        0.0061,
      )
      pipe(
        head,
        '#6a6d79',
        [
          [s * 0.088, 1.636, 0.06],
          [s * 0.093, 1.634, 0.016],
          [s * 0.081, 1.639, -0.031],
          [s * 0.063, 1.646, -0.067],
          [0, 1.651, -0.085],
        ],
        0.007,
        0.0041,
      )
      oval(head, rim, s * 0.087, 1.622, 0.078, 0.005, 0.011, 0.011, 1, 10)
      oval(head, '#a3a2a0', s * 0.091, 1.622, 0.078, 0.003, 0.008, 0.008, 1, 10)
    }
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
        [s * 0.022, lab ? 1.656 : 1.651, 0.132],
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
