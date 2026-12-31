// Original exercise in colour, shape and timing. The same designs can
// appear on the digital arts workstations, proof sheets and studio wall.
// No device marks, operating system artwork or student work is copied.
const color = ['#315f6b', '#5496a6', '#e1b568', '#c85740', '#f1dfbf', '#26343e', '#8f9c78']
function bar(g, tone, x, y, w, h) {
  g.fillStyle = tone
  g.fillRect(x, y, w, h)
}
function dot(g, tone, x, y, r) {
  g.fillStyle = tone
  g.beginPath()
  g.arc(x, y, r, 0, Math.PI * 2)
  g.fill()
}
function text(g, value, x, y, size, fill = '#ccd0d1') {
  g.fillStyle = fill
  g.font = size + 'px Arial, sans-serif'
  g.fillText(value, x, y)
}

// These prints use a 3 by 4 page independent of the display ratio.
function print(g, x, y, w, h, id) {
  g.save()
  g.translate(x, y)
  g.scale(w / 300, h / 400)
  g.beginPath()
  g.rect(0, 0, 300, 400)
  g.clip()
  const [pine, lake, gold, rust, sand, ink, sage] = color
  if (id === 0) {
    bar(g, sand, 0, 0, 300, 400)
    dot(g, rust, 150, 175, 114)
    dot(g, gold, 175, 148, 64)
    for (const [i, c] of [pine, lake, ink].entries()) {
      const a = 198 + i * 51
      g.fillStyle = c
      g.beginPath()
      g.moveTo(0, a - 61)
      g.bezierCurveTo(104, a - 24, 113, a + 119, 300, a - 73 + i * 17)
      g.lineTo(300, 418)
      g.lineTo(0, 418)
      g.fill()
    }
    text(g, 'HOT SPRINGS', 23, 362, 21, sand)
    bar(g, gold, 23, 373, 115, 2)
  } else if (id === 1) {
    bar(g, '#e4dcca', 0, 0, 300, 400)
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 3; i++) {
        const c = (3 * j + i) % 6
        g.save()
        g.translate(i * 98 + 52, j * 98 + 53)
        g.rotate((((i + j) % 4) * Math.PI) / 2)
        bar(g, [pine, sage, rust][c % 3], -49, -49, 98, 98)
        g.fillStyle = [gold, ink, sand, lake, pine, sage][c]
        g.beginPath()
        g.moveTo(-49, -49)
        g.arc(-49, -49, 98, 0, Math.PI / 2)
        g.fill()
        dot(g, c % 2 ? rust : sand, -14, -14, 22)
        g.restore()
      }
  } else {
    bar(g, ink, 0, 0, 300, 400)
    for (let i = 0; i < 7; i++) {
      g.strokeStyle = color[(i + 2) % 7]
      g.lineWidth = 9
      g.beginPath()
      g.moveTo(-5, 99 + i * 23)
      g.bezierCurveTo(150, 5 + i * 20, 175, 367 + i * 17, 310, 141 + i * 19)
      g.stroke()
    }
    dot(g, gold, 227, 96, 37)
    text(g, 'A study in timing', 27, 354, 23, sand)
  }
  g.restore()
}
export function proof(id) {
  const paint = (g, w, h) => {
    g.scale(w / 336, h / 438)
    bar(g, '#faf9ef', 0, 0, 336, 438)
    print(g, 18, 14, 300, 400, id)
    color.forEach((c, i) => bar(g, c, 18 + 13 * i, 421, 12, 7))
    text(g, 'CIC   /   proof 0' + (id + 1), 223, 428, 10, '#4e575d')
  }
  paint.pixels = 316
  return paint
}

export function edit(id) {
  const paint = (g, w, h) => {
    g.scale(w / 992, h / 558)
    const titles = ['Poster study', 'Pattern study', 'Easing study']
    bar(g, '#2e3338', 0, 0, 992, 558)
    bar(g, '#22272a', 0, 0, 992, 44)
    bar(g, '#42494e', 0, 45, 58, 513)
    bar(g, '#3c4145', 771, 45, 221, 513)
    text(g, titles[id], 15, 29, 20)
    text(g, ['Proof  /  03', 'Columns  /  03', '00:00:04.12'][id], 632, 29, 15)
    bar(g, '#53686c', 797, 8, 169, 28)
    text(g, 'Preview', 853, 28, 15, '#e8f1ea')
    for (let i = 0; i < 8; i++) {
      const y = 64 + i * 44
      if (i === id) bar(g, '#66818a', 7, y - 7, 43, 39)
      g.strokeStyle = '#d6d5cb'
      g.lineWidth = 2.5
      if (i === 1) g.strokeRect(19, y, 18, 22)
      else if (i === 2) text(g, 'T', 21, y + 20, 24)
      else if (i === 3 || i === 6) {
        g.beginPath()
        g.arc(27, y + 9, 8, 0, Math.PI * 2)
        g.stroke()
        if (i === 6) bar(g, '#dfdddb', 33, y + 15, 3, 9)
      } else {
        g.beginPath()
        g.moveTo(19, y + 22)
        g.lineTo(22, y + 3)
        g.lineTo(37, y + 16)
        g.closePath()
        g.stroke()
      }
    }
    for (const [i, c] of ['#d7cab5', '#384c5f'].entries()) bar(g, c, 10 + 15 * i, 464 + 15 * i, 26, 24)
    text(g, 'Palette', 793, 77, 18)
    for (let i = 0; i < 7; i++) bar(g, color[i], 793 + i * 25, 93, 23, 27)
    const ramp = g.createLinearGradient(793, 128, 967, 128)
    for (const [i, c] of [
      '#a24337',
      '#cb8a50',
      '#c4be69',
      '#70a673',
      '#4f92b4',
      '#61639a',
      '#a54979',
    ].entries())
      ramp.addColorStop(i / 6, c)
    bar(g, ramp, 793, 133, 174, 16)
    text(g, 'Layers', 793, 196, 18)
    for (let j = 0; j < 4; j++) {
      const y = 210 + j * 61
      bar(g, j === 1 ? '#506985' : '#32383b', 782, y, 198, 57)
      dot(g, '#949c9b', 797, y + 29, 4)
      print(g, 812, y + 8, 31, 41, (j + id) % 3)
      text(g, ['Letters', 'Colour', 'Shapes', 'Paper'][j], 857, y + 34, 15)
    }
    const wide = id === 2
    const u = wide ? 281 : 240
    const width = wide ? 264 : 348
    bar(g, 'rgba(0,0,0,.29)', u + 6, 71, width, (width * 4) / 3)
    print(g, u, 65, width, (width * 4) / 3, id)
    if (wide) {
      bar(g, '#3f494f', 60, 438, 707, 120)
      for (let i = 0; i < 5; i++) {
        print(g, 82 + i * 124, 459, 56, 75, i % 3)
        bar(g, '#698690', 140 + i * 124, 460, 61, 73)
      }
      bar(g, '#e69462', 358, 442, 3, 108)
    }
    // The top edge picks up a faint diffuse ceiling highlight.
    const reflection = g.createLinearGradient(52, 0, 260, 558)
    reflection.addColorStop(0, 'rgba(237,241,239,.104)')
    reflection.addColorStop(0.62, 'rgba(231,234,229,.012)')
    bar(g, reflection, 0, 0, 992, 558)
  }
  paint.pixels = 784
  return paint
}

export function keycaps(g, w, h) {
  g.scale(w / 280, h / 115)
  const rows = [
    'esc 1 2 3 4 5 6 7 8 9 10 11 12',
    '1 2 3 4 5 6 7 8 9 0 − + delete',
    'tab Q W E R T Y U I O P [ ]',
    'caps A S D F G H J K L ; return',
    'shift Z X C V B N M , . / shift',
    'fn ctrl opt cmd space cmd ← ↑ ↓ →',
  ]
  for (const [j, line] of rows.entries()) {
    const names = line.split(' ')
    const lengths = names.map((t) => (t === 'space' ? 5.6 : t.length === 1 ? 1 : 1.53))
    const scale = 275 / lengths.reduce((a, b) => a + b, 0)
    const y = j === 0 ? 2 : 15 + (j - 1) * 19.5,
      height = j === 0 ? 11 : 18
    let x = 2.5
    for (let i = 0; i < names.length; i++) {
      const width = lengths[i] * scale - 1.65
      bar(g, '#d9d8d0', x, y + 0.7, width, height)
      bar(g, '#dedad1', x, y, width, height - 1.1)
      const t = names[i]
      if (t !== 'space')
        text(
          g,
          t,
          x + width * 0.5 - t.length * 1.7,
          y + height * 0.63,
          t.length === 1 && j !== 0 ? 7 : 5.2,
          '#666c72',
        )
      x += width + 1.65
    }
  }
}
keycaps.pixels = 482

// Original colour tests, suggesting the three bright sheets behind the
// computer return. Their real graphic content is unreadable at this size.
export function studies(id) {
  const paint = (g, w, h) => {
    g.scale(w / 336, h / 416)
    if (id === 0) {
      const grad = g.createLinearGradient(0, 0, 336, 190)
      grad.addColorStop(0, '#704784')
      grad.addColorStop(0.43, '#a54f81')
      grad.addColorStop(1, '#d36342')
      bar(g, grad, 0, 0, 336, 416)
      text(g, 'Tint and shade', 14, 31, 18, '#f5d1cf')
      for (let row = 0; row < 9; row++)
        for (let i = 0; i < 8; i++) {
          g.fillStyle = i % 2 ? '#4c284c' : '#facdc7'
          g.globalAlpha = 0.09 + Math.abs(i - row) * 0.064
          g.fillRect(14 + i * 39, 51 + row * 40, 34, 34)
          dot(g, '#322338', 31 + i * 39, 68 + row * 40, 10 + (row % 3))
        }
      g.globalAlpha = 1
    } else if (id === 1) {
      bar(g, '#66a6af', 0, 0, 336, 416)
      bar(g, '#d0e5de', 34, 23, 268, 370)
      print(g, 56, 39, 224, 321, 0)
      text(g, '02    /    Shape and silhouette', 57, 382, 12, '#294648')
    } else {
      bar(g, '#fbf7ee', 0, 0, 336, 416)
      text(g, 'Frames in sequence', 12, 29, 21, '#323c43')
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 2; i++) {
          const x = 11 + 158 * i,
            y = 54 + j * 105
          const frame = j * 2 + i
          bar(g, color[frame], x, y, 153, 101)
          dot(g, color[5 - frame], x + 31 * frame + 2, y + 51 - 24 * Math.sin(frame * 1.59), 19)
        }
      bar(g, '#394964', 11, 377, 311, 27)
      text(g, '01           02            03            04           05           06', 26, 394, 12)
    }
  }
  paint.pixels = 280
  return paint
}
