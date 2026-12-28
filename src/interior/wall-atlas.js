import { inflate } from '../elevation.js'
import { rings, labels, blob } from './atlas-data.js'
import { project } from './wall-projection.js'

// Print the atlas at the same time as the room's other illustrations.
// Decoding a separate image asynchronously can leave an empty frame
// when drawing the first view in the offline gallery.
export function atlas(g, w, h) {
  g.scale(w / 1152, h / 792)
  const paper = '#faf0d9',
    ink = '#53412a',
    ocean = '#e7e6d6'
  const palette = ['#cda770', '#e6d397', '#d29b85', '#bdd1b8', '#bac0ce', '#ebc6a3', '#cfcea2']
  g.fillStyle = paper
  g.fillRect(0, 0, 1152, 792)
  function line(points, colour = ink, width = 0.6, fill) {
    g.beginPath()
    for (const p of points) g.lineTo(...p)
    if (fill) {
      g.closePath()
      g.fillStyle = fill
      g.fill()
    }
    g.strokeStyle = colour
    g.lineWidth = width
    g.stroke()
  }
  function text(t, x, y, size, c = ink, variant = '') {
    g.fillStyle = c
    g.font = variant + ' ' + size + 'px Georgia,serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(t, x, y)
  }
  g.fillStyle = ocean
  g.fillRect(36, 63, 1080, 662)

  const pts = inflate(blob)
  const n = pts.length / 2
  let offset = 0
  const delta = () => {
    const diff = pts[offset] + (pts[offset + n] << 8)
    offset++
    return diff >= 32768 ? diff - 65536 : diff
  }
  for (const [color, size] of rings) {
    let x = 0,
      y = 0
    const screen = []
    for (let i = 0; i < size; i++) {
      x += delta()
      y += delta()
      screen.push([x, y])
    }
    line(screen, '#645339', 0.87, color < 0 ? ocean : palette[color])
  }
  for (const [a, b] of [
    [-180, 180],
    [-90, 90],
  ])
    for (let n = a; n <= b; n += 5) {
      const vertical = b === 180
      const p = project(vertical ? [n, 0] : [0, n])
      const length = n % 15 ? 3 : 7
      if (vertical) {
        line(
          [
            [p[0], 63 - length],
            [p[0], 725 + length],
          ],
          '#94663656',
          n ? 0.54 : 1.1,
        )
        if (length === 7) text(Math.abs(n) + '°', p[0], 741, 8.2)
      } else {
        line(
          [
            [36 - length, p[1]],
            [1116 + length, p[1]],
          ],
          '#94522d60',
          n ? 0.54 : 1.5,
        )
        if (length === 7) for (const x of [18, 1134]) text(Math.abs(n) + '°', x, p[1], 8.2)
      }
    }
  for (const label of labels) text(...label)
  for (const [label, lon, lat] of [
    ['PACIFIC', -145, -9],
    ['ATLANTIC', -24, 14],
    ['INDIAN', 79, -25],
    ['PACIFIC', 157, 29],
    ['ARCTIC', 63, 85],
    ['SOUTHERN', 15, -62],
  ]) {
    const [x, y] = project([lon, lat])
    text(label.split('').join(' '), x, y, 11, '#69817b', 'italic')
    text('O C E A N', x, y + 11, 8, '#69817b', 'italic')
  }
  for (const i of [0, 3, 9]) {
    g.strokeStyle = ink
    g.lineWidth = i === 3 ? 1.7 : 0.57
    g.strokeRect(36 - i, 63 - i, 1080 + 2 * i, 662 + 2 * i)
  }
  text('A T L A S    O F    T H E    W O R L D', 576, 32, 24)
  text('MILLER CYLINDRICAL     •     NATURAL EARTH     •     1 : 110M SOURCE', 576, 765, 11)
  for (const s of [-1, 1]) {
    line(
      [
        [576 + s * 232, 31],
        [576 + s * 520, 31],
      ],
      ink,
      1,
    )
    for (let i = 0; i < 11; i++)
      line(
        [
          [576 + s * (454 + i * 5), 29 - (i % 4)],
          [576 + s * (457 + i * 5), 33 + (i % 4)],
        ],
        ink,
        1,
      )
  }
}
atlas.pixels = 864
