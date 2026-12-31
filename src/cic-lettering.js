import { ExtrudeGeometry, Shape, Path } from 'three'

// Original block lettering for the Whittington wall. Each contour
// uses a 100-unit cap height. Four numbers denote a quadratic arc.
// The small flame and triangle are a simplified interpretation of
// the emblem visible on the masonry. No school artwork is embedded.
const letters = {
  ' ': [36],
  W: [
    124,
    [
      [0, 100],
      [21, 100],
      [34, 28],
      [52, 100],
      [72, 100],
      [90, 28],
      [103, 100],
      [124, 100],
      [101, 0],
      [80, 0],
      [62, 70],
      [44, 0],
      [23, 0],
    ],
  ],
  Y: [
    88,
    [
      [0, 100],
      [22, 100],
      [44, 60],
      [66, 100],
      [88, 100],
      [54, 42],
      [54, 0],
      [34, 0],
      [34, 42],
    ],
  ],
  D: [
    88,
    [
      [0, 0],
      [0, 100],
      [37, 100],
      [87, 100, 87, 50],
      [87, 0, 37, 0],
    ],
    [
      [20, 18],
      [36, 18],
      [66, 18, 66, 50],
      [66, 82, 36, 82],
      [20, 82],
    ],
  ],
  U: [
    85,
    [
      [0, 100],
      [20, 100],
      [20, 41],
      [20, 17, 42.5, 17],
      [65, 17, 65, 41],
      [65, 100],
      [85, 100],
      [85, 41],
      [85, 0, 42.5, 0],
      [0, 0, 0, 41],
    ],
  ],

  A: [
    94,
    [
      [0, 0],
      [39, 100],
      [55, 100],
      [94, 0],
      [73, 0],
      [65, 22],
      [29, 22],
      [21, 0],
    ],
    [
      [35, 39],
      [59, 39],
      [47, 71],
    ],
  ],
  R: [
    79,
    [
      [0, 0],
      [0, 100],
      [43, 100],
      [76, 100, 76, 68],
      [76, 44, 55, 38],
      [79, 0],
      [56, 0],
      [34, 35],
      [20, 35],
      [20, 0],
    ],
    [
      [20, 52],
      [40, 52],
      [56, 52, 56, 68],
      [56, 82, 40, 82],
      [20, 82],
    ],
  ],
  K: [
    84,
    [
      [0, 0],
      [0, 100],
      [21, 100],
      [21, 57],
      [59, 100],
      [84, 100],
      [46, 57],
      [85, 0],
      [60, 0],
      [32, 42],
      [21, 30],
      [21, 0],
    ],
  ],
  N: [
    85,
    [
      [0, 0],
      [0, 100],
      [18, 100],
      [65, 36],
      [65, 100],
      [85, 100],
      [85, 0],
      [68, 0],
      [20, 65],
      [20, 0],
    ],
  ],
  S: [
    76,
    [
      [1, 13],
      [12, 29],
      [25, 17, 41, 17],
      [55, 17, 55, 28],
      [55, 36, 32, 42],
      [3, 48, 3, 72],
      [3, 102, 38, 102],
      [59, 102, 74, 89],
      [63, 74],
      [49, 84, 37, 84],
      [23, 84, 23, 74],
      [23, 65, 45, 60],
      [76, 53, 76, 30],
      [76, -2, 40, -2],
      [17, -2, 1, 13],
    ],
  ],
  B: [
    81,
    [
      [0, 0],
      [0, 100],
      [42, 100],
      [78, 100, 78, 74],
      [78, 57, 64, 53],
      [81, 48, 81, 29],
      [81, 0, 45, 0],
    ],
    [
      [20, 18],
      [44, 18],
      [60, 18, 60, 31],
      [60, 44, 43, 44],
      [20, 44],
    ],
    [
      [20, 61],
      [41, 61],
      [57, 61, 57, 72],
      [57, 82, 41, 82],
      [20, 82],
    ],
  ],
  G: [
    91,
    [
      [90, 13],
      [75, -2, 49, -2],
      [1, -2, 1, 50],
      [1, 102, 50, 102],
      [74, 102, 89, 87],
      [76, 72],
      [65, 83, 51, 83],
      [22, 83, 22, 50],
      [22, 17, 51, 17],
      [63, 17, 70, 23],
      [70, 39],
      [48, 39],
      [48, 56],
      [90, 56],
    ],
  ],
  C: [
    89,
    [
      [89, 15],
      [72, -2, 49, -2],
      [1, -2, 1, 50],
      [1, 102, 50, 102],
      [75, 102, 89, 87],
      [76, 72],
      [65, 83, 51, 83],
      [22, 83, 22, 50],
      [22, 17, 51, 17],
      [66, 17, 77, 29],
    ],
  ],
  H: [
    83,
    [
      [0, 0],
      [0, 100],
      [21, 100],
      [21, 61],
      [62, 61],
      [62, 100],
      [83, 100],
      [83, 0],
      [62, 0],
      [62, 42],
      [21, 42],
      [21, 0],
    ],
  ],
  O: [
    99,
    [
      [50, -2],
      [1, -2, 1, 50],
      [1, 102, 50, 102],
      [99, 102, 99, 50],
      [99, -2, 50, -2],
    ],
    [
      [50, 17],
      [78, 17, 78, 50],
      [78, 83, 50, 83],
      [22, 83, 22, 50],
      [22, 17, 50, 17],
    ],
  ],
  L: [
    68,
    [
      [0, 100],
      [21, 100],
      [21, 19],
      [68, 19],
      [68, 0],
      [0, 0],
    ],
  ],
  F: [
    70,
    [
      [0, 0],
      [0, 100],
      [70, 100],
      [70, 81],
      [20, 81],
      [20, 59],
      [65, 59],
      [65, 40],
      [20, 40],
      [20, 0],
    ],
  ],
  M: [
    102,
    [
      [0, 0],
      [0, 100],
      [21, 100],
      [51, 55],
      [81, 100],
      [102, 100],
      [102, 0],
      [82, 0],
      [82, 67],
      [52, 24],
      [50, 24],
      [20, 67],
      [20, 0],
    ],
  ],
  T: [
    79,
    [
      [0, 100],
      [79, 100],
      [79, 81],
      [50, 81],
      [50, 0],
      [29, 0],
      [29, 81],
      [0, 81],
    ],
  ],
  I: [
    20,
    [
      [0, 0],
      [0, 100],
      [20, 100],
      [20, 0],
    ],
  ],
  E: [
    71,
    [
      [0, 0],
      [0, 100],
      [71, 100],
      [71, 82],
      [20, 82],
      [20, 60],
      [64, 60],
      [64, 42],
      [20, 42],
      [20, 18],
      [71, 18],
      [71, 0],
    ],
  ],
  ',': [
    19,
    [
      [0, 0],
      [0, 20],
      [19, 20],
      [19, 0],
      [10, -19],
      [-1, -19],
      [6, 0],
    ],
  ],
  '+': [
    66,
    [
      [0, 42],
      [25, 42],
      [25, 68],
      [41, 68],
      [41, 42],
      [66, 42],
      [66, 26],
      [41, 26],
      [41, 0],
      [25, 0],
      [25, 26],
      [0, 26],
    ],
  ],
}

function outline(shapes, x, y, w, h, data) {
  const shape = new Shape()
  for (const [i, path] of data.entries()) {
    const pen = i ? new Path() : shape
    for (const [j, p] of path.entries()) {
      const [a, b, c, d] = p.map((v, k) => (k % 2 ? y + (v * h) / 100 : x + (v * w) / 100))
      if (!j) pen.moveTo(a, b)
      else if (p.length === 2) pen.lineTo(a, b)
      else pen.quadraticCurveTo(a, b, c, d)
    }
    pen.closePath()
    if (i) shape.holes.push(pen)
  }
  shapes.push(shape)
}

// Each line of raised lettering forms one mesh. A slightly larger
// inset gives the Academic Building its slimmer metal strokes.
export function mountedLetters(text, tracking = 10, inset = 4.1) {
  const glyphs = [...text].map((c) => letters[c])
  const width = glyphs.reduce((n, [w]) => n + w + tracking, -tracking)
  const shapes = []
  let x = 0
  for (const [w, ...rings] of glyphs) {
    if (rings.length) outline(shapes, x, 0, 100, 100, rings)
    x += w + tracking
  }
  const mesh = new ExtrudeGeometry(shapes, {
    depth: 12,
    curveSegments: 6,
    bevelSize: 1,
    bevelThickness: 1,
    bevelSegments: 1,
    bevelOffset: -inset,
  })
  return mesh.translate(-width * 0.5, -50, -6).scale(1 / width, 0.01, 1 / 14)
}

export function wallLetters() {
  const shapes = []
  function line(label, y, height, spacing) {
    const glyphs = [...label].map((c) => letters[c])
    const units = glyphs.reduce((n, [w]) => n + w + spacing, -spacing)
    const w = (5.411 * 100) / units
    let x = -2.398
    for (const [width, ...contours] of glyphs) {
      if (contours.length) outline(shapes, x, y, w, height, contours)
      x += ((width + spacing) * w) / 100
    }
  }
  line('ARKANSAS SCHOOL', 0.523, 0.356, 11)
  line('FOR MATH, SCIENCES, + THE ARTS', 0.167, 0.215, 10)
  const emblem = (path) => outline(shapes, -3.813, 0, 1.213, 1.074, [path])
  emblem([
    [0, 0],
    [50, 100],
    [100, 0],
    [60, 0],
    [60, 3.6],
    [94, 3.6],
    [50, 92],
    [6, 3.6],
    [40, 3.6],
    [40, 0],
  ])
  emblem([
    [42, 0],
    [21, 27, 43, 52],
    [52, 63, 47, 75],
    [66, 59, 61, 38],
    [65, 39, 67, 48],
    [77, 22, 57, 0],
    [67, 19, 52, 38],
    [51, 26, 43, 22],
    [38, 12, 42, 0],
  ])
  return new ExtrudeGeometry(shapes, {
    depth: 0.044,
    curveSegments: 5,
    bevelEnabled: true,
    bevelSegments: 1,
    bevelSize: 0.003,
    bevelOffset: -0.006,
    bevelThickness: 0.003,
  })
}
