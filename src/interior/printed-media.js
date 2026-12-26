// Original, deterministic graphic details. A shelf has several runs of
// similar bindings, interspersed with paperbacks, call labels and gaps.
// Reuse the same atlas for the many low shelves visible along one aisle.
const bindings = [
  '#e4d7ac',
  '#292c29',
  '#37536b',
  '#224342',
  '#905843',
  '#c9cfc6',
  '#e6e4d6',
  '#141819',
  '#4b313a',
  '#171d34',
  '#281e1e',
  '#a43334',
  '#5d726c',
  '#b18859',
  '#674236',
  '#c3aa7b',
  '#1b1c21',
  '#b7bdc1',
  '#25304d',
  '#202a25',
  '#617179',
]
export function bindingsAtlas(g, W, H, random) {
  g.fillStyle = '#211b16'
  g.fillRect(0, 0, W, H)
  const row = H / 5
  for (let i = 0; i < 5; i++) {
    const y = H - i * row
    let run = 0,
      base,
      width,
      color
    for (let x = 0; x < W; ) {
      if (run < 1) {
        run = random() < 0.22 ? 2 + Math.floor(random() * 5) : 1
        base = row * (0.599 + random() * 0.298)
        width = Math.floor(8 + random() * 21)
        color = Math.floor(random() * bindings.length)
      }
      const w = Math.max(6, Math.min(W - x, Math.floor(width * (0.81 + random() * 0.334))))
      const height = Math.floor(base + random() * 9)
      const bright = [0, 5, 6, 13, 15, 17].includes(color)
      const foil = bright ? '#222828' : '#f7ebcd'
      const dark = bright ? '#65563e' : '#f6f6ed'
      g.save()
      g.translate(x, y - 5)
      const lean = run === 1 && random() < 0.087
      if (lean) g.transform(1, 0, -0.11, 1, 0, 0)
      g.fillStyle = bindings[color]
      g.fillRect(0, -height, w - 1, height)
      g.fillStyle = foil
      if (random() < 0.25) {
        g.fillRect(1, -height + 4, w - 3, 2)
        g.fillRect(1, -height + 9, w - 3, 1)
        g.fillRect(1, -height + 52, w - 3, 1.4)
      }
      if (w > 10 && random() < 0.71) {
        g.save()
        g.translate(w * 0.37, -height + 15)
        g.rotate(Math.PI * 0.5)
        g.font = (random() < 0.6 ? '600 ' : '400 ') + Math.min(w * 0.59, 12) + 'px Georgia'
        const names = [
          'Geology',
          'Readings',
          'Nature',
          'Calculus',
          'Plays',
          'Anatomy',
          'Algebra',
          'Design',
          'Astronomy',
          'Studio',
          'History',
          'Geometry',
          'Essays',
          'Atlas',
          'Art',
          'Elements',
          'Forms',
          'Ecology',
        ]
        g.fillText(names[Math.floor(random() * names.length)], 0, 0, height * 0.45)
        g.restore()
      } else {
        for (let j = 0; j < 7; j++)
          g.fillRect(w * 0.14, -height + 15 + 4 * j, w * (0.31 + random() * 0.49), 1 + random() * 1.2)
      }
      if (random() < 0.72) {
        g.fillStyle = dark
        g.fillRect(w * 0.29, -41, w * 0.41, 4)
      }
      if (random() < 0.84) {
        const pos = -Math.floor(11 + random() * 11)
        g.fillStyle = '#eee8d8'
        g.fillRect(0.5, pos, w - 2, -pos - 3)
        g.fillStyle = '#282b2c9c'
        for (let j = 0; j < 2; j++) g.fillRect(w * 0.15, pos + 3 + 3 * j, w * 0.56, 1.4)
      }
      const shade = g.createLinearGradient(0, 0, w, 0)
      shade.addColorStop(0, '#0908018e')
      shade.addColorStop(0.17, '#ffffff44')
      shade.addColorStop(0.29, '#fff1')
      shade.addColorStop(0.74, '#2220')
      shade.addColorStop(1, '#08040283')
      g.fillStyle = shade
      g.fillRect(0, -height, w, height)
      g.restore()
      run--
      x +=
        w +
        (lean ? Math.ceil(height * 0.11) : 0) +
        (run === 0 && random() < 0.055 ? Math.floor(11 + random() * 20) : 0)
    }
    const shade = g.createLinearGradient(0, y - row, 0, y)
    shade.addColorStop(0, '#100805f5')
    shade.addColorStop(0.21, '#180b0a42')
    shade.addColorStop(0.63, '#160e0b08')
    shade.addColorStop(1, '#281a106a')
    g.fillStyle = shade
    g.fillRect(0, y - row, W, row)
    g.fillStyle = '#dfd9ce'
    g.fillRect(0, y - 5, W, 5)
  }
}

// Each issue is a drawing. The row is one textured strip even when
// all five sloped faces are visible from the circulation counter.
export function issues(g, W, H, row, count, random) {
  const titles = [
    'RANGE',
    'ARCS',
    'IN PRINT',
    'FRAME',
    'ATOM',
    'BRAID',
    'DELTA',
    'QUARTZ',
    'STILL',
    'LINES',
    'CURRENT',
    'FIELD',
  ]
  const colors = [
    '#f4f3e5',
    '#d7dacc',
    '#d68333',
    '#105485',
    '#975035',
    '#20312b',
    '#568888',
    '#3f2249',
    '#edc36c',
    '#e5ded4',
    '#c9423c',
    '#dfdfda',
    '#18181f',
  ]
  const pick = () => colors[Math.floor(random() * colors.length)]
  const step = (W - (0.332 * W) / 4.237) / (count - 1)
  const width = (W * 0.209) / 4.237
  for (let i = 0; i < count; i++) {
    const x = (W * 0.166) / 4.237 + i * step
    const n = (i + Math.floor(i / 3) + row * 3) % titles.length
    const light = i % 3 === 0 || random() > 0.5
    const base = light ? '#f4f0e7' : '#172132',
      face = light ? '#161a1c' : '#f4eee2'
    const h = H * (1 - (i % 3) * 0.04)
    g.save()
    g.translate(x - width / 2, H - h)
    g.scale(width / 140, h / 200)
    g.fillStyle = base
    g.fillRect(0, 0, 140, 200)
    g.fillStyle = face
    g.textAlign = 'center'
    g.font = '700 34px ' + (n % 2 ? 'Arial' : 'Georgia')
    g.fillText(titles[n], 70, 34, 131)
    g.fillRect(6, 40, 128, 2)
    g.save()
    g.beginPath()
    g.rect(6, 45, 128, 133)
    g.clip()
    g.fillStyle = pick()
    g.fillRect(6, 45, 128, 133)
    if ((i + row) % 3 === 0) {
      g.fillStyle = '#ffe6b1'
      g.beginPath()
      g.arc(42 + random() * 59, 78 + random() * 41, 20 + random() * 16, 0, 2 * Math.PI)
      g.fill()
      for (let j = 0; j < 4; j++) {
        g.fillStyle = pick()
        g.beginPath()
        g.moveTo(0, 200)
        for (let x = 0; x <= 148; x += 7)
          g.lineTo(x, 111 + 13 * j + 12 * Math.sin(x * 0.047 + j * 0.85) + random() * 11)
        g.lineTo(140, 200)
        g.fill()
      }
    } else if ((i + row) % 3 === 1) {
      for (let j = 0; j < 15; j++) {
        g.strokeStyle = pick()
        g.lineWidth = 1.5 + random() * 5
        g.beginPath()
        g.ellipse(70, 112, 12 + j * 2.73, 64, j * 0.194 + i, 0, Math.PI * 2)
        g.stroke()
      }
    } else {
      for (let j = 0; j < 14; j++) {
        g.fillStyle = pick()
        g.beginPath()
        g.arc(random() * 140, 42 + random() * 138, 5 + random() * 28, 0, Math.PI * 2)
        g.fill()
      }
    }
    g.restore()
    g.fillStyle = face
    g.fillRect(8, 185, 84, 3)
    for (let j = 0; j < 10; j++) g.fillRect(103 + 3 * j, 182, 1 + random(), 12)
    g.fillStyle = '#0003'
    g.fillRect(0, 0, 4, 200)
    g.restore()
  }
}
