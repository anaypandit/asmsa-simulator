// Original, illustrative class exercises. Reuse one texture for a lesson on
// the large display and on the smaller screens around the room.
function canvas(g, w, h) {
  g.scale(w / 640, h / 360)
  const rect = (x, y, width, height, color) => {
    g.fillStyle = color
    g.fillRect(x, y, width, height)
  }
  const text = (s, x, y, size = 18, color = '#253442', face = 'Arial, sans-serif') => {
    g.fillStyle = color
    g.font = size + 'px ' + face
    g.fillText(s, x, y)
  }
  const line = (c, width, ...points) => {
    g.beginPath()
    for (const p of points) g.lineTo(...p)
    g.strokeStyle = c
    g.lineWidth = width
    g.lineJoin = 'round'
    g.stroke()
  }
  return { rect, text, line }
}

export const writingExercise = {
  key: 'cic-narrator',
  paint(g, w, h) {
    const { rect, text, line } = canvas(g, w, h)
    const serif = 'Georgia, serif',
      dark = '#233f4c'
    rect(0, 0, 640, 360, '#f8f6ee')
    rect(0, 0, 640, 56, dark)
    text('Point of view', 28, 37, 27, '#fff', serif)
    text('WRITING WORKSHOP', 471, 34, 13, '#cce7de')
    text('01    FIRST PERSON', 30, 99, 16, '#31786d')
    text('From the gallery I could just see the mist', 30, 136, 26, dark, serif)
    text('rising over the rooftops.', 30, 169, 26, dark, serif)
    line('#ad5e39', 2, [203, 142], [215, 142])
    line('#ccd0c8', 1.5, [30, 196], [609, 196])
    text('02    THIRD PERSON', 30, 233, 16, '#31786d')
    text('She leaned over the rail to watch the mist', 30, 269, 26, dark, serif)
    text('rise over the rooftops.', 30, 302, 26, dark, serif)
    line('#ad5e39', 2, [31, 274], [70, 274])
  },
}

export function codingExercise(count = 6) {
  return {
    key: 'cic-loops-' + count,
    paint(g, w, h) {
      const { rect, text, line } = canvas(g, w, h)
      const paper = '#e3eaf5',
        mint = '#64d7b6',
        amber = '#ffbd77',
        blue = '#95cbf4'
      rect(0, 0, 640, 360, '#202732')
      rect(0, 0, 640, 42, '#323d4b')
      rect(13, 40, 133, 2, mint)
      text('figures.py', 34, 27, 17, paper, 'monospace')
      text('PREVIEW', 462, 26, 14, blue)
      const code = [
        ['from turtle import *', blue],
        [''],
        ['sides = ' + count, amber],
        ['angle = 360 / sides', paper],
        [''],
        ['for i in range(sides):', mint],
        ['    forward(80)', paper],
        ['    left(angle)', paper],
        [''],
        ['done()', blue],
      ]
      for (const [i, [row, color]] of code.entries()) {
        const y = 77 + i * 27
        text(String(i + 1), 17, y, 16, '#8b9aac', 'monospace')
        text(row, 54, y, 19, color, 'monospace')
      }
      rect(358, 43, 1, 317, '#435368')
      for (let i = 0; i < 10; i++) {
        rect(389 + i * 24, 75, 1, 241, '#2d3744')
        rect(379, 85 + i * 24, 240, 1, '#2d3744')
      }
      const path = Array.from({ length: count + 1 }, (_, i) => {
        const a = ((i - 0.5) * 2 * Math.PI) / count
        return [499 + 99 * Math.sin(a), 193 + 99 * Math.cos(a)]
      })
      line(mint, 4, ...path)
      const [x, y] = path[0]
      line(amber, 4, [x - 6, y - 7], [x + 8, y], [x - 6, y + 7], [x - 6, y - 7])
    },
  }
}

export const blueprint = {
  key: 'cic-truss',
  paint(g, w, h) {
    const { rect, text, line } = canvas(g, w, h)
    const ivory = '#e4e7de',
      rail = '#ece8d7'
    rect(0, 0, 640, 360, '#254356')
    for (let i = 0; i < 24; i++) {
      rect(i * 29, 0, 1, 360, '#355365')
      rect(0, i * 29, 640, 1, '#355365')
    }
    rect(0, 0, 640, 45, '#1c3042')
    text('Truss study', 22, 30, 20, ivory)
    text('MODEL   /   01', 509, 28, 13, ivory)
    const point = (i, s, h) => [59 + i * 46 + s * 61, 213 + i * 7 - s * 55 - h * 87]
    for (const s of [1, 0]) {
      for (let i = 0; i < 10; i++)
        line(s ? '#86adbd' : rail, 3, point(i, s, i % 2), point(i + 1, s, 1 - (i % 2)))
      line(ivory, 4, point(0, s, 0), point(10, s, 0))
      line(ivory, 4, point(1, s, 1), point(9, s, 1))
    }
    for (let i = 0; i <= 10; i++) line('#f1be74', 3, point(i, 0, i % 2), point(i, 1, i % 2))
    line(rail, 2, [29, 326], [29, 296], [53, 326], [29, 326], [56, 331])
  },
}
