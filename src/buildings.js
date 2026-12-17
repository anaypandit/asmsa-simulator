import * as T from 'three'
import { buildings, PI, TAU, world, random, ground } from './campus.js'
import { paint, circle, stroke } from './art.js'

function clockFace() {
  return new T.MeshBasicMaterial({
    map: paint(384, 384, (g, w) => {
      g.translate(w / 2, w / 2)
      circle(g, 0, 0, 192, '#d4d5d1')
      circle(g, 0, 0, 188, '#fffefa')
      g.font = '40px Georgia'
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = '#102231'
      for (const roman of ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']) {
        g.fillText(roman, 0, -148)
        g.rotate(TAU / 12)
      }
      g.lineCap = 'round'
      stroke(
        g,
        [
          [-82, -45],
          [0, 0],
          [109, -67],
        ],
        '#182938',
        14,
      )
      circle(g, 0, 0, 14, '#b27334')
    }),
  })
}
export function architecture(art) {
  const { shape, flush, sign, glass, masonry, light } = art
  const rnd = random(32),
    clock = clockFace(),
    steel = '#43535b',
    trim = '#efe5cf',
    frame = '#253849'
  const names = {
    center: 'STUDENT CENTER',
    cab: 'CAMPUS ADMINISTRATION',
    academic: 'ACADEMIC BUILDING',
    selig: 'HELEN SELIG HALL',
    chapel: 'SELIG AUDITORIUM',
  }
  for (const b of buildings) {
    const { kind: k, w, d, h, y } = b
    const legacy = k === 'old',
      res = k === 'center' || k === 'wing',
      office = k.startsWith('cab'),
      cic = k === 'cic',
      tower = k === 'tower'
    const palette = legacy
      ? '#bbac98'
      : cic
        ? '#996647'
        : res || office || tower
          ? '#eddbb8'
          : k === 'academic'
            ? '#d7c19a'
            : '#e4d3b6'
    // All features are expressed in each facade's own coordinate frame.
    function draw(type, u, v, z, ww, hh, dd, color, a = 0, m, pitch = 0, roll = 0) {
      const [X, Z] = world(b, u, z)
      shape(type, X, y + v, Z, ww, hh, dd, color, b.a + a, m, pitch, roll)
    }
    const box = (...args) => draw('box', ...args)
    const base = Math.min(
      -1.1,
      ...[-1, 1].flatMap((i) =>
        [-1, 1].map((j) => ground(...world(b, (i * w) / 2, (j * d) / 2)) - y - 0.4),
      ),
    )
    box(0, (h + base) / 2, 0, w, h - base, d, palette, 0, masonry)
    box(0, 0.3, 0, w + 0.17, 0.6, d + 0.17, legacy ? '#a3917f' : '#bf996e')
    if (k === 'center') {
      box(0, 3.56, 0, w + 0.15, 7.12, d + 0.14, '#dfb170', 0, masonry)
      for (let j = 1; j < 8; j++) box(0, j * 0.94, 0, w + 0.21, 0.056, d + 0.24, '#bc9159')
      // The upper terrace is screened by a long retaining wall beside the tower.
      for (const side of [-1, 1]) {
        for (let j = 0; j < 21; j++) {
          const height = 1.32 + j * 0.268
          box(w / 2 + 0.3, height / 2, side * (5 + j * 1.04), 0.64, height, 1.07, '#edc584', 0, masonry)
          box(
            w / 2 + 0.3,
            height,
            side * (5 + j * 1.04),
            0.84,
            0.12,
            1.07,
            trim,
            0,
            undefined,
            -side * 0.252,
          )
        }
        for (let j = 0; j < 7; j++)
          box(w / 2 + 0.055, 3.6, side * (6 + j * 3.1), 0.14, 7.1, 0.063, '#cda369')
      }
    }
    if (tower) {
      box(0, 3.5, 0, w + 0.06, 6.8, d + 0.075, '#e3bb85', 0, masonry)
      for (let i = 1; i <= 6; i++) box(0, 1.08 * i, 0, w + 0.09, 0.067, d + 0.11, '#b99059')
      box(0, 0.61, 0, w + 0.14, 1.24, d + 0.15, '#d8cbb7')
      for (let j = 0; j < 3; j++)
        shape(
          'cyl',
          0,
          0.06 + 0.13 * j,
          0,
          16 - j * 0.9,
          0.14,
          16 - j * 0.9,
          ['#ccbfa8', '#ddcdb0', '#ecdecb'][j],
        )
    }
    if (k !== 'chapel' && !tower) {
      box(0, h - 0.18, 0, w + 0.65, 0.4, d + 0.65, steel)
      box(0, h + 0.07, 0, w + 1, 0.17, d + 1, '#a9b1b2')
      box(0, h + 0.18, 0, w + 0.55, 0.11, d + 0.55, '#717e89')
      if (!tower && !legacy) {
        for (let j = 0; j < w - 3; j += 5) box(j - w / 2 + 2, h + 0.25, 0, 0.06, 0.08, d + 0.52, '#879098')
      }
    }
    if (tower) {
      // Opposing pitched canopies form the Student Center's butterfly roof.
      for (let side of [-1, 1]) {
        box(0, h + 0.26, side * 3.2, 10, 0.26, 6.5, steel, 0, undefined, -side * 0.2)
        box(0, h + 0.08, side * 3.2, 9.91, 0.11, 6.48, '#b26b36', 0, undefined, -side * 0.2)
      }
    }
    if (k === 'selig') {
      box(1, h + 1, 0, 2.6, 4.5, 2.6, '#d9c5a7', 0, masonry)
      box(1, h + 3.4, 0, 2.95, 0.26, 2.95, steel)
      for (let j = -1; j <= 1; j++) box(j * 10, h + 0.76, 0, 0.77, 2.05, 1.02, steel)
      for (let s of [-1, 1]) box(0, h + 1, s * 2.86, w + 1, 0.28, 6.3, '#5d6064', 0, undefined, s * 0.355)
      for (let j = 0; j < 26; j++) box(0, h + j * 0.078, 0, w, 0.08, (d * (26 - j)) / 26, '#676965')
    }
    if (k === 'chapel') {
      for (let j = 0; j < 45; j++)
        box(0, h + j * 0.112, 0, ((45 - j) * w) / 45, 0.116, d, palette, 0, masonry)
      for (let s of [-1, 1])
        box(s * 3.15, h + 2.32, 0, 8.4, 0.3, d + 0.83, '#5b646c', 0, undefined, 0, -s * 0.691)
      for (let s of [-1, 1]) {
        box(s * 3.15, h + 2.28, d / 2 + 0.41, 8.46, 0.41, 0.25, trim, 0, undefined, 0, -s * 0.691)
        box(-w / 2 - 0.16, h / 2, s * 6, 0.55, h, 0.88, trim)
      }
      // Double gable and the narrow chimney behind the former chapel.
      for (let j = 0; j < 35; j++)
        box(0, 9 + j * 0.116, 13, (35 - j) * 0.257, 0.12, 3.9, palette, 0, masonry)
      box(0, 6.5, 13, 9, 5, 4, palette, 0, masonry)
      for (const side of [-1, 1]) {
        box(2.4 * side, 10.84, 13, 6.91, 0.25, 4.45, '#5b646c', 0, undefined, 0, -side * 0.728)
        box(2.4 * side, 10.84, 15.2, 6.95, 0.25, 0.23, trim, 0, undefined, 0, -side * 0.728)
      }
      box(4.4, 10, -4, 1.7, 16, 1.6, palette, 0, masonry)
      box(4.4, 18, -4, 1.91, 0.33, 1.86, trim)
      const rose = new T.MeshBasicMaterial({
        map: paint(384, 384, (g) => {
          g.translate(192, 192)
          for (const [r, c] of [
            [192, '#f8e9c7'],
            [160, steel],
            [147, '#395778'],
            [114, '#53697a'],
            [60, '#cf9c58'],
          ])
            circle(g, 0, 0, r, c)
          for (let i = 0; i < 12; i++) {
            g.rotate(TAU / 12)
            circle(g, 0, 94, 29, i % 2 ? '#244354' : '#816840')
            stroke(
              g,
              [
                [0, 0],
                [0, 158],
              ],
              '#273848',
              6,
            )
          }
          circle(g, 0, 0, 30, '#f7cb73')
        }),
      })
      draw('disk', 0, 8.05, 15.02, 3.26, 3.26, 1, 'white', 0, rose)
    }
    if (k === 'cab') {
      box(-4, h + 2.7, 0, 3.35, 5.9, 3.35, '#e4cca1', 0, masonry)
      box(-4, h + 5.67, 0, 3.85, 0.31, 4.2, steel)
      box(-4, h + 5.87, 0, 4.12, 0.14, 4.55, '#aeb4b2')
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2
        draw(
          'disk',
          -4 + Math.sin(a) * 1.72,
          h + 3.98,
          Math.cos(a) * 1.72,
          2.52,
          2.52,
          1,
          'white',
          a,
          clock,
        )
        box(-4 + Math.sin(a) * 1.69, h + 1.44, Math.cos(a) * 1.69, 0.22, 2.8, 0.05, '#b79972', a)
      }
      // External metal stair along the short downhill end.
      for (let j = 0; j <= 24; j++) {
        const z = -5 + j * 0.368,
          y = 0.14 + j * 0.176
        box(w / 2 + 0.83, y, z, 1.62, 0.156, 0.396, steel)
        if (j % 3 === 0) box(w / 2 + 1.58, y + 0.5, z, 0.07, 1.1, 0.07, frame)
      }
      box(w / 2 + 0.83, 4.37, 4.57, 1.64, 0.17, 1.7, steel)
      for (let i = 0; i < 3; i++) {
        box(w / 2 + 1.58, 2.66 + i * 0.316, -0.61, 0.083, 0.073, 9.98, frame, 0, undefined, -0.446)
      }
    }
    if (k === 'cic') {
      // Slate-gray upper volume, inset from the patina-green perimeter roof.
      box(0, h + 0.32, 0, w + 0.84, 0.19, d + 0.77, '#629487')
      for (let j = -16; j <= 16; j += 0.62) box(j, h + 0.45, 0, 0.046, 0.095, d + 0.73, '#83ada0')
      box(-0.5, h + 1.17, -2.6, w - 6.8, 2.06, d - 1.1, '#505760')
      box(-0.5, h + 2.26, -2.6, w - 6.2, 0.24, d - 0.78, '#696f80')
      for (let j = -14; j < 13; j += 0.58) box(j, h + 2.43, -2.6, 0.052, 0.1, d - 0.76, '#868fa0')
    }
    if (k === 'old' && d > 90) {
      for (let i = -2; i <= 2; i++) {
        box(w / 2 - 0.6, h + 0.38, 15 + i * 3.5, 2.5, 2.3 - Math.abs(i) * 0.53, 3.5, palette, 0, masonry)
        box(w / 2 + 0.63, h + 0.22, 15 + i * 3.5, 0.42, 3.3 - Math.abs(i) * 0.56, 0.63, trim)
      }
    }
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2,
        L = i % 2 ? d : w,
        D = (i % 2 ? w : d) / 2
      function face(u, v, r, ww, hh, dd, c, m, type = 'box') {
        draw(
          type,
          u * Math.cos(a) + (D + r) * Math.sin(a),
          v,
          (D + r) * Math.cos(a) - u * Math.sin(a),
          ww,
          hh,
          dd,
          c,
          a,
          m,
        )
      }
      function pane(u, v, ww, hh, r = 0.09, sections = 2, awning = false) {
        const tint = ['#668999', '#527786', '#82a4ad', '#385f71', '#779aa3'][Math.floor(rnd() * 5)]
        face(u, v, r, ww + 0.16, hh + 0.18, 0.16, frame)
        face(u, v, r + 0.091, ww, hh, 0.055, rnd() < 0.065 && !tower ? '#efcf91' : tint, glass)
        face(u, v + hh * 0.33, r + 0.125, ww, hh * 0.31, 0.035, '#a3c8d3', glass)
        for (let n = 1; n < sections; n++)
          face(u - ww / 2 + (n * ww) / sections, v, r + 0.15, 0.055, hh, 0.07, '#314858')
        face(u, v + hh * 0.16, r + 0.15, ww, 0.068, 0.095, steel)
        face(u, v - hh / 2 - 0.11, r + 0.12, ww + 0.32, 0.12, 0.34, trim)
        if (awning) {
          face(u, v + hh / 2 + 0.24, r + 0.4, ww + 0.57, 0.115, 0.96, steel)
          for (let j = 0; j < 3; j++)
            face(u, v + hh / 2 + 0.31, r + 0.54 + j * 0.18, ww + 0.57, 0.08, 0.07, '#a8b1ac')
        }
      }
      if (tower) {
        pane(0, 20.58, L - 0.6, 2.38, 0.11, 6)
        if (i === 1) {
          pane(0, 16.41, 2.53, 5.96, 0.15, 4)
          pane(0, 9.93, 3.12, 6.8, 1.05, 4)
          for (const side of [-1, 1]) {
            box(w / 2 + 0.59, 9.93, side * 1.6, 1.22, 6.85, 0.075, '#628594', 0, glass)
            box(w / 2 + 1.2, 9.93, side * 1.6, 0.097, 6.9, 0.13, steel)
          }
          for (let j = 0; j < 4; j++) face(0, 7.77 + j * 1.51, 1.27, 3.25, 0.08, 0.1, trim)
          face(0, 13.51, 0.79, 3.67, 0.18, 1.72, steel)
          face(0, 6.35, 0.69, 3.41, 0.32, 1.6, steel)
          pane(0, 5.17, 2.27, 1.84, 0.16, 3)
          face(0, 3.83, 0.16, 2.71, 0.83, 0.22, '#b08a56')
          for (let j = -5; j < 6; j++) face(j * 0.23, 3.83, 0.3, 0.066, 0.79, 0.08, trim)
          face(
            -2.85,
            2.23,
            0.18,
            2.64,
            0.35,
            1,
            'white',
            sign('STUDENT CENTER', '#00000000', '#ffffee', 7.5),
            'plane',
          )
        }
      } else if (k === 'cab' && i === 2) {
        face(0, h - 1.87, 0.08, L, 3.17, 0.23, '#625f59')
        face(0, 5.51, 0.067, L, 0.23, 0.22, '#b29771')
        for (const u of [-11.19, 11.19]) {
          face(u, 5.46, 0.17, 5.85, 10.56, 0.18, '#c3c4b8')
          for (const v of [2.48, 8.06]) pane(u, v, 5.46, 4.23, 0.36, 5, true)
        }
        for (let j = -2; j <= 2; j++) {
          const u = j * 3.52
          face(u, 5.49, 0.154, 1.32, 10.92, 0.18, '#667769')
          pane(u, 2.22, 1.07, 3.16, 0.26, 1)
          pane(u, 8.42, 1.07, 3.18, 0.26, 1)
          face(u - 1.43, 5.68, 0.18, 0.125, 11.18, 0.24, steel)
        }
        face(-0.7, 1.01, 0.98, 14.4, 1.94, 1.84, palette, masonry)
        face(-0.7, 2.04, 0.98, 14.66, 0.13, 1.99, trim)
      } else if (k === 'cab' && i === 1) {
        pane(3.6, 5, 2.51, 9, 0.16, 2, true)
        pane(-3.9, 5.95, 1.56, 2.92, 0.19, 1)
        pane(-3.9, 1.46, 1.56, 2.66, 0.19, 1)
        for (const y of [4.95, 8.47]) face(3.6, y, 0.54, 2.99, 0.1, 1.18, steel)
      } else if (k === 'academic') {
        const bays = i % 2 ? 2 : 5
        for (let j = 0; j < bays; j++) {
          const space = L / bays,
            u = (j + 0.5) * space - L / 2
          face(u, h - 2.31, 0.095, space - 1.12, 1.75, 0.21, frame)
          face(u, h - 2.31, 0.215, space - 1.42, 1.45, 0.12, '#536872', glass)
          for (let m = 1; m < 6; m++)
            face(u + ((m - 3) * (space - 1.1)) / 6, h - 2.31, 0.29, 0.055, 1.56, 0.08, frame)
          face(u, 6.42, 0.094, space - 1.18, h - 4.88, 0.21, '#493c31')
          face(u, 6.25, 0.22, space - 2.47, h - 4.97, 0.27, palette, masonry)
          for (const edge of [-1, 1])
            face(u + edge * (space / 2 - 0.84), 6.33, 0.23, 0.45, h - 5.34, 0.13, '#324854', glass)
        }
        face(0, h - 0.43, 0.09, L, 0.93, 0.22, palette, masonry)
      } else if (cic) {
        const patina = '#577b71',
          slate = '#4a505b'
        if (i === 2) {
          // Cantilever facing the academic plaza. The tall pane field is
          // surrounded by horizontal ribs, with recessed glazing below.
          face(0.5, 8.72, 1.27, 27.2, 8.83, 2.55, slate)
          for (let n = 0; n < 67; n++) face(0.5, 4.45 + n * 0.13, 2.555, 27.16, 0.035, 0.048, '#636871')
          face(0.5, 8.65, 2.61, 21.4, 6.45, 0.17, '#202e37')
          pane(0.5, 8.65, 20.99, 6.13, 2.76, 10)
          for (const side of [-1, 1]) {
            face(0.5 + side * 10.61, 8.65, 2.83, 0.23, 6.4, 0.29, patina)
            face(0.5 + side * 13.53, 8.73, 1.27, 0.13, 8.86, 2.53, '#434a52')
          }
          for (let n = -4; n <= 4; n += 2) face(0.5 + 2.1 * n, 7.48, 2.97, 2.05, 0.09, 0.1, frame)
          face(0.5, 4.29, 1.28, 27.27, 0.16, 2.59, slate)
          face(0.5, 4.19, 2.43, 27.15, 0.045, 0.09, '#ffe4a8', light)
          for (let n = -5; n <= 5; n++)
            face(0.5 + n * 2.51, 4.18, 1.39, 0.18, 0.038, 0.19, '#ffeeaf', light)
          for (let n = -2; n <= 2; n++) {
            pane(3.08 * n, 2.91, 2.01, 0.81, 0.08, 2)
            face(3.08 * n - 1.53, 1.82, 0.14, 0.14, 3.66, 0.21, trim)
          }
          for (const side of [-1, 1]) {
            pane(side * 11.46, 1.98, 6.18, 3.68, 0.16, 5)
            face(side * 15.61, 5.2, 0.29, 1.61, 10.63, 0.72, patina)
            face(side * 14.86, 5.17, 0.72, 0.1, 10.41, 0.13, '#ffe6a0', light)
            for (let n = 0; n < 7; n++)
              face(side * (15 + 0.208 * n), 5.25, 0.68, 0.046, 10.16, 0.12, '#78998c')
          }
        } else {
          if (i === 1) face(0, -1.9, 0.01, L, 4, 0.15, palette, masonry)
          face(0, 8.17, 0.11, L, 5.62, 0.31, patina)
          face(0, 10.91, 0.42, L + 0.36, 0.46, 1.09, patina)
          const bay = (L - 4) / 4
          for (let n = 0; n < 4; n++) {
            const u = (n - 1.5) * bay
            pane(u, 8.07, bay - 1.15, 4.52, 0.31, 3)
            face(u, 5.69, 0.71, bay - 1, 0.2, 1.44, patina)
            for (let bar = 0; bar < 4; bar++)
              face(u, 5.84 + 0.29 * bar, 1.33, bay - 0.76, 0.042, 0.059, frame)
            for (let post = -2; post <= 2; post++)
              face(u + (post * (bay - 0.88)) / 4, 6.18, 1.32, 0.052, 1.06, 0.07, steel)
            face(u, 4.42, 0.23, 3.37, 0.57, 0.52, '#cfba94')
            face(u, 10.49, 0.75, bay - 0.82, 0.075, 0.14, '#ffeeb9', light)
          }
          for (let n = -2; n <= 2; n++) {
            const u = n * bay
            face(u, 8.06, 0.57, 1.05, 5.34, 1.3, patina)
            for (let rib = -2; rib <= 2; rib++)
              face(u + rib * 0.21, 8.08, 1.24, 0.052, 5.35, 0.12, '#3a5b56')
            face(u, 3.07, 0.26, 0.41, 5.42, 0.54, patina)
            if (n !== -2) face(u - 0.94, 3.54, 0.31, 0.14, 2.53, 0.39, '#d7c39a')
          }
        }
      } else if (k === 'wing' && i === 3) {
        // Glazed end bays and folded metal caps on the high residential court.
        const side = b.z > 0 ? -1 : 1
        face(0, h - 0.71, 0.18, L + 0.84, 1.2, 0.61, '#566161')
        face(side * 2.97, 6.04, 0.28, 6.38, 12.1, 0.71, '#444e51')
        for (let n = 0; n < 3; n++) {
          pane(side * 2.97, 2.09 + n * 3.98, 5.57, 3.59, 0.76, 4)
          pane(-side * 4.06, 2.22 + n * 3.98, 1.51, 1.76, 0.16, 2)
        }
        for (const u of [-0.49, 6.39]) face(side * u, 6.1, 0.57, 0.47, 12.46, 1.34, palette, masonry)
        face(side * 2.97, 12.4, 0.74, 7.44, 0.27, 1.98, steel)
        for (let n = 0; n < 7; n++)
          face(-side * (5.8 + n * 0.28), 6.18, 0.14, 0.26, 11.95, 0.32, n % 2 ? '#5c6264' : '#51585d')
      } else if (k === 'old' && d > 90 && i === 1) {
        for (let j = -10; j <= 10; j++) {
          const u = j * 4.32
          face(u - 2.16, h / 2, 0.18, 0.48, h, 0.48, '#c7b697', masonry)
          if (j % 2 === 0) face(u - 2.16, h / 2, 0.41, 0.17, h + 0.84, 0.28, trim)
          for (let floor = 0; floor < 7; floor++) {
            const v = 1.8 + floor * 3.28
            if (j % 3 === 0) pane(u, v, 2.54, 1.7, 0.13, 2)
            else for (const dx of [-0.86, 0.86]) pane(u + dx, v, 0.97, 1.71, 0.12, 1)
          }
        }
      } else if (k === 'old' && w === 39 && i === 0) {
        for (let j = -2; j <= 2; j++)
          for (let f = 0; f < 6; f++) pane(j * 7.43, 2.43 + 3.22 * f, 6.07, 1.42, 0.15, 5)
      } else if (k === 'lounge' && i === 3) {
        pane(0, 3.43, L - 0.9, 6.53, 0.13, 14)
        for (let j = 0; j < 19; j++) face(0, 1 + j * 0.306, 0.43, L, 0.057, 0.55, steel)
      } else if (k === 'link') {
        if (i === 0) for (const s of [-1, 1]) for (const n of [4.5, 7, 9.5]) pane(n * s, 2.34, 1.45, 1.37)
      } else if (k === 'chapel') {
        if (i % 2)
          for (let j = -2; j <= 2; j++) {
            pane(j * 3.52, 6.1, 1.38, 4.88, 0.08, 2)
            face(j * 3.52, 8.57, 0.17, 1.51, 1.51, 1, frame, undefined, 'disk')
            face(j * 3.52, 8.57, 0.2, 1.32, 1.32, 1, '#48616a', glass, 'disk')
          }
      } else if (k !== 'link') {
        const count = Math.max(1, Math.round(L / (legacy ? 3.1 : office ? 4.5 : 3.8)))
        const space = L / count
        const floors = legacy
          ? Math.floor(h / 3)
          : office
            ? 3
            : k === 'lounge'
              ? 2
              : res
                ? 3
                : k === 'academic'
                  ? 4
                  : 3
        const start = k === 'center' ? 7.4 : 0,
          step = (h - start) / floors
        for (let j = 0; j < count; j++) {
          const u = (j + 0.5) * space - L / 2
          const tall = (res || office) && (j === 0 || j === count - 1)
          if (k === 'center' && i === 1 && Math.abs(u) < 5) continue
          if (res && !tall) {
            face(u, start + (h - start) * 0.5, 0.068, space * 0.48, h - start - 0.15, 0.16, '#bec4a6')
            face(
              u,
              h - 0.92,
              0.12,
              space * 0.74,
              1.51,
              0.19,
              k === 'wing' && j % 3 === 1 ? '#994a43' : '#6f7d79',
            )
            for (let v = 1; v < floors; v++)
              face(u, start + step * v + 0.08, 0.14, space * 0.49, 0.76, 0.12, '#8d9f90')
          }
          if (tall || office || k === 'lounge') {
            face(
              u,
              start + (h - start) * 0.5,
              0.045,
              space * 0.81,
              h - start - 0.12,
              0.11,
              office ? '#627069' : '#5b6666',
            )
          }
          for (let floor = 0; floor < floors; floor++) {
            if (office && floor === 0 && !tall) continue
            const v = start + step * (floor + 0.53)
            pane(
              u,
              v,
              space * (tall || office || k === 'lounge' ? 0.78 : legacy ? 0.59 : 0.48),
              step * (tall ? 0.86 : office ? 0.7 : 0.54),
              0.15,
              tall ? 3 : 2,
              office || tall,
            )
          }
        }
        if (res || office) face(0, h - 0.51, 0.19, L + 0.52, 0.47, 0.6, steel)
      }
      const entrance = { tower: 1, cab: 2, academic: 0, selig: 0, link: 0 }
      if (tower && i === 1) {
        pane(0, 1.88, 2.28, 3.08, 0.18, 2)
        face(0, 3.53, 0.5, 2.91, 0.15, 1.32, trim)
        for (const s of [-1, 1]) face(s * 0.13, 1.66, 0.48, 0.044, 0.64, 0.083, trim)
      } else if (k === 'cab' && i === 2) {
        pane(11.19, 1.62, 3.34, 3.13, 0.56, 4)
        face(11.19, 3.48, 1.12, 5.92, 0.15, 2.35, steel)
      } else if (cic && i === 2) {
        pane(11.46, 1.58, 3.04, 3.06, 0.38, 4)
        for (const side of [-1, 1]) face(11.46 + side * 0.16, 1.6, 0.56, 0.048, 0.78, 0.08, trim)
      } else if (i === entrance[k]) {
        const width = k === 'link' ? 3.2 : 4.8
        pane(0, 1.58, width, 3, 0.24, 4)
        for (const s of [-1, 1]) face(s * 0.18, 1.42, 0.49, 0.055, 0.67, 0.1, '#f5db8d')
        face(0, 3.46, 1.19, width + 1, 0.18, 2.6, steel)
        face(0, 3.32, 1.19, width + 0.92, 0.12, 2.48, '#be8f5a')
        face(
          0,
          3.52,
          2.53,
          width + 0.83,
          0.53,
          1,
          'white',
          sign(names[k === 'tower' ? 'center' : k === 'link' ? 'chapel' : k], '#233747', '#fffbe9', 10),
          'plane',
        )
        for (let s of [-1, 1]) face(s * (width / 2 + 0.2), 1.63, 2, 0.13, 3.38, 0.13, steel)
      }
    }
    flush()
  }
  // Exterior massing of the high connector across Pine shown on the visitor map.
  // It is scenery only and does not provide an interior route.
  for (const [y, height, width, c] of [
    [-2.8, 0.38, 4.4, steel],
    [-1.28, 2.85, 3.9, '#899c9f'],
    [0.27, 0.32, 4.45, trim],
  ]) {
    shape('box', 93, y, 30, width, height, 33, c, 0.11)
  }
  for (let i = 0; i < 17; i++)
    shape('box', 91.24 + i * 0.218, -1.36, 14 + i * 1.99, 4.02, 2.91, 0.11, steel, 0.11)
  flush()
}
