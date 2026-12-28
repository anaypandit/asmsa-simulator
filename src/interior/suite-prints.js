import { seed } from './model.js'

// Small, original drawings shared by the twin rooms. Transparent motifs
// leave the underlying cloth, timber and wall finishes visible.
const tau = 2 * Math.PI
function disc(g, x, y, r, color) {
  g.fillStyle = color
  g.beginPath()
  g.arc(x, y, r, 0, tau)
  g.fill()
}
function path(g, xy, color, width = 0) {
  g.beginPath()
  for (const [x, y] of xy) g.lineTo(x, y)
  if (width) {
    g.strokeStyle = color
    g.lineWidth = width
    g.stroke()
  } else {
    g.fillStyle = color
    g.fill()
  }
}

// Indigo chevrons, wide dark checks and a stitched diamond quilt.
export function weave(g, w, h, pattern) {
  // About 10 cm per repeat. Keep the cadence continuous across the
  // narrow front of the cover and the much deeper horizontal surface.
  const dx = w < h ? w / 8 : w / 13
  if (pattern === 0) {
    for (let x = 0; x < w; x += dx)
      for (let y = -dx; y < h + dx; y += 5.5)
        path(
          g,
          [
            [x, y],
            [x + dx / 2, y + dx / 2],
            [x + dx, y],
          ],
          '#74859c',
          1.92,
        )
  } else if (pattern === 1) {
    for (let i = 0; i < Math.max(w, h); i += dx * 1.2) {
      g.fillStyle = '#9d9c91'
      g.fillRect(i + 4, 0, 1.2, h)
      g.fillRect(0, i + 4, w, 1.2)
      g.fillStyle = '#263345'
      g.fillRect(i, 0, 2.2, h)
      g.fillRect(0, i, w, 2.2)
    }
  } else {
    g.setLineDash([4, 2])
    for (const s of [-1, 1])
      for (let i = -h; i < w + h; i += 1.6 * dx)
        path(
          g,
          [
            [i, 0],
            [i + s * h, h],
          ],
          '#c3af94',
          1.95,
        )
  }
}

export function stripes(g, w, h) {
  for (const y of [0.18, 0.29, 0.71, 0.82]) {
    g.fillStyle = '#887456'
    g.fillRect(0, h * y, w, h * 0.049)
  }
}

export function medallions(g, w, h, cool) {
  const rnd = seed('cotton runner')
  const red = cool ? '#924f40' : '#a14639',
    blue = cool ? '#244558' : '#40535b',
    ivory = '#efe2c9',
    gold = '#c79052'
  g.scale(w / 300, h / 420)
  const diamond = (x, y, r, color) =>
    path(
      g,
      [
        [x, y - r],
        [x + r, y],
        [x, y + r],
        [x - r, y],
      ],
      color,
    )
  for (const [n, color] of [
    [0, blue],
    [3, gold],
    [5, ivory],
    [9, red],
    [24, blue],
    [28, gold],
    [30, ivory],
  ]) {
    g.fillStyle = color
    g.fillRect(n, n, 300 - 2 * n, 420 - 2 * n)
  }
  for (let i = 0; i < 2; i++) {
    const x = i ? 284 : 16,
      y = i ? 404 : 16
    for (let j = 0; j <= 26; j++) diamond(x, 16 + j * 14.92, j % 2 ? 5 : 7, j % 2 ? blue : ivory)
    for (let j = 1; j < 18; j++) diamond(16 + j * 14.89, y, j % 2 ? 5 : 7, j % 2 ? blue : ivory)
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 12; j++) {
      const x = 45 + 30 * i,
        y = 45 + 30 * j
      for (const s of [-1, 1]) {
        diamond(x + s * 7, y, 5, blue)
        diamond(x, y + s * 7, 5, red)
      }
      diamond(x, y, 5, gold)
    }
  }
  for (const y of [105, 210, 315]) {
    g.save()
    g.translate(150, y)
    for (let i = 0; i < 8; i++) {
      g.rotate(tau / 8)
      diamond(0, 43, 24, blue)
      diamond(0, 49, 9, ivory)
      diamond(0, 49, 4, red)
    }
    for (const [r, c] of [
      [49, gold],
      [46, red],
      [35, ivory],
      [29, blue],
      [17, gold],
      [9, red],
    ])
      diamond(0, 0, r, c)
    g.restore()
  }
  // Some of the weave remains visible through the worn central field.
  for (let i = 0; i < 8200; i++) {
    g.fillStyle = i % 3 ? '#f8edd879' : '#4a342946'
    g.fillRect(rnd() * 300, rnd() * 420, 1 + 4 * rnd(), 0.75 + 1.7 * rnd())
  }
}

export function drape(g, w, h) {
  const v = g.createLinearGradient(0, 0, w, 0)
  for (let i = 0; i < 11; i++) {
    v.addColorStop(i / 11, '#181719')
    v.addColorStop((i + 0.26) / 11, '#2b2828')
    v.addColorStop((i + 0.73) / 11, '#100f12')
  }
  v.addColorStop(1, '#202023')
  g.fillStyle = v
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#272425'
  g.fillRect(0, 0, w, 13)
  g.fillRect(0, 0.829 * h, w, 0.05 * h)
  g.fillStyle = '#af9f83'
  g.fillRect(1, 0, 0.009 * w, h)
  for (let x = 6; x < w; x += 9) {
    g.fillStyle = '#0b0d0f'
    g.fillRect(x, 0, 5, 13)
  }
}

// An original print for the window study. A decorative row of planets
// shares a sheet with the eight orbital tracks, shown out of scale.
export function transitStudy(g, w, h) {
  const r = seed('linocut')
  g.scale(w / 524, h / 366)
  g.fillStyle = '#272326'
  g.fillRect(0, 0, 524, 366)
  const cream = '#ead29c'
  for (let i = 0; i < 590; i++) disc(g, r() * 524, r() * 342, 0.23 + r() ** 4, cream + '8f')
  function orbit(x, y, a, b, angle, colour, width, front = false) {
    g.beginPath()
    g.ellipse(x, y, a, b, angle, 0, front ? Math.PI : tau)
    g.strokeStyle = colour
    g.lineWidth = width
    g.stroke()
  }
  function globe(x, y, radius, color, ring = false) {
    if (ring) orbit(x, y, radius * 1.94, radius * 0.353, 0.93, '#698584', 11)
    g.save()
    disc(g, x, y, radius, color)
    g.clip()
    for (let i = 0; i < 58; i++) {
      const yp = radius * (r() * 2 - 1) + y
      const amount = r() * 10
      g.beginPath()
      g.moveTo(x - radius, yp)
      g.quadraticCurveTo(x + amount, yp + amount * 0.6, x + radius, yp - amount * 0.12)
      g.strokeStyle = i % 3 ? '#471e212c' : '#faeeb623'
      g.lineWidth = radius * (0.004 + 0.06 * r())
      g.stroke()
    }
    const v = g.createRadialGradient(
      x - radius * 0.37,
      y - radius * 0.48,
      radius * 0.18,
      x,
      y,
      radius * 1.012,
    )
    v.addColorStop(0, '#ffdeac0a')
    v.addColorStop(0.76, '#372e3629')
    v.addColorStop(1, '#1f151ba9')
    g.fillStyle = v
    g.fillRect(x - radius, y - radius, 2 * radius, 2 * radius)
    g.restore()
    if (ring)
      for (const [scale, width, paint] of [
        [1.94, 11, '#6e9f9a'],
        [1.88, 1.6, '#243c40'],
        [1.82, 2, '#c2c6a3'],
      ])
        orbit(x, y, scale * radius, radius * 0.353, 0.93, paint, width, true)
  }
  for (let j = 1; j <= 8; j++) {
    const radius = j * 7.47
    orbit(445, 71, radius, radius * 0.797, -0.319, '#d8a971b0', 0.96)
    const a = j * 2.39
    disc(g, 445 + radius * Math.cos(a), 71 + radius * 0.78 * Math.sin(a), j === 5 ? 3 : 1.81, cream)
  }
  disc(g, 445, 71, 6.47, '#dfb561')
  g.fillStyle = cream
  g.fillRect(188, 14, 164, 20)
  g.textAlign = 'center'
  g.font = 'bold 14px Georgia,serif'
  g.fillStyle = '#2e2420'
  g.fillText('SOLAR NEIGHBOURS', 270, 29)
  g.fillStyle = cream
  g.font = '9px Georgia,serif'
  g.fillText('F O R M    A N D    M O T I O N', 270, 48)
  for (const [x, y, d, c, t, ring] of [
    [79, 108, 73, '#ad493d', 'JUPITER'],
    [209, 157, 61, '#8aaca2', 'SATURN', true],
    [343, 184, 39, '#b95851', 'URANUS'],
    [425, 221, 34, '#9eac68', 'NEPTUNE'],
    [476, 248, 6.8, '#65a5be', ''],
    [454, 259, 4.1, '#d7b986', ''],
    [495, 241, 5.9, '#986451', ''],
    [507, 236, 3.6, '#c78153', ''],
  ]) {
    globe(x, y, d, c, ring)
    g.fillStyle = cream
    g.font = '8px Georgia,serif'
    g.fillText(t, x, y + d + 13)
  }
  for (let i = 0; i < 5; i++)
    for (let k = 0; k < 3; k++) {
      g.strokeStyle = '#cfb082ac'
      g.lineWidth = 0.97
      g.strokeRect(443 + i * 13, 145 + k * 9, 13, 9)
      disc(g, 449.5 + i * 13, 149 + k * 9, 1.4 + r(), cream)
    }
  g.fillStyle = '#ddbf88'
  g.fillRect(0, 281, 524, 55)
  g.fillStyle = '#695639'
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 5; i++) {
      const x = 12 + 101 * i
      g.fillRect(x, 292 + 6.1 * j, 64 + 27 * r(), 1.78)
    }
  g.strokeStyle = '#debf846e'
  g.strokeRect(5, 5, 514, 356)
  for (let i = 0; i < 11800; i++) {
    g.fillStyle = i % 3 ? '#fceac51c' : '#4736361a'
    g.fillRect(r() * 524, r() * 366, 0.6 + 1.8 * r(), 1.03)
  }
}

transitStudy.pixels = 512

export function nightChart(g, w, h) {
  const r = seed('orbital paths')
  g.scale(w / 420, h / 276)
  g.fillStyle = '#151d29'
  g.fillRect(0, 0, 420, 276)
  for (let j = 0; j < 270; j++) disc(g, r() * 420, r() * 276, 0.3 + r() * 0.9, '#d7b787')
  g.strokeStyle = '#c5a878'
  g.lineWidth = 1.7
  g.strokeRect(7, 7, 406, 262)
  g.font = '17px Georgia,serif'
  g.fillStyle = '#f7e1ae'
  g.fillText('PLANETARY ORBITS', 19, 32)
  for (const radius of [89, 144, 196, 238]) {
    g.beginPath()
    g.ellipse(232, 164, radius, radius * 0.27, -0.386, 0, tau)
    g.strokeStyle = '#e2c28a89'
    g.stroke()
  }
  for (const [x, y, d, c] of [
    [92, 165, 62, '#b55539'],
    [209, 105, 42, '#d7ab5f'],
    [300, 165, 31, '#559196'],
    [356, 85, 20, '#57799f'],
    [381, 201, 12, '#b8ad8d'],
  ]) {
    disc(g, x, y, d, c)
    for (let i = 0; i < 15; i++) {
      const offset = (2 * r() - 1) * d
      const reach = Math.sqrt(d * d - offset * offset)
      g.fillStyle = i % 2 ? '#322a2522' : '#fff2c322'
      g.fillRect(x - reach, y + offset, 2 * reach, 1 + r() * 4)
    }
  }
  g.beginPath()
  g.ellipse(209, 105, 73, 15, 0.454, 0, Math.PI)
  g.strokeStyle = '#f3d899'
  g.lineWidth = 6
  g.stroke()
}

export function fernStudy(g, w, h) {
  // A gilded rebate and a narrow line of gold around the charcoal mat.
  const edge = g.createLinearGradient(0, 0, w, h)
  for (const [t, c] of [
    [0, '#926638'],
    [0.29, '#ecbb64'],
    [0.57, '#80562b'],
    [0.82, '#d3a453'],
    [1, '#754720'],
  ])
    edge.addColorStop(t, c)
  for (const [inset, color] of [
    [0, edge],
    [0.01, '#865925'],
    [0.017, edge],
    [0.045, '#57321d'],
    [0.052, '#24211f'],
    [0.171, edge],
    [0.181, '#413324'],
  ]) {
    const i = inset * w
    g.fillStyle = color
    g.fillRect(i, i, w - 2 * i, h - 2 * i)
  }
  g.translate(w * 0.194, h * 0.178)
  g.scale((w * 0.612) / 240, (h * 0.644) / 310)
  g.fillStyle = '#efe0bc'
  g.fillRect(0, 0, 240, 310)
  for (const margin of [7, 13]) {
    g.strokeStyle = '#785329'
    g.lineWidth = 1.5
    g.strokeRect(margin, margin, 240 - 2 * margin, 310 - 2 * margin)
  }
  for (let j = -1; j <= 1; j++) {
    g.save()
    g.translate(119, 251)
    g.rotate(j * 0.412)
    const len = j === 0 ? 217 : 156
    path(
      g,
      [
        [0, 0],
        [0, -len],
      ],
      '#473e24',
      1.75,
    )
    for (const s of [-1, 1]) {
      for (let i = 0; i < 15; i++) {
        const y = -(i + 1) * (len / 17)
        const x = (j === 0 ? 39 : 29) * Math.sin((Math.PI * (i + 3)) / 19)
        g.beginPath()
        g.moveTo(0, y)
        g.quadraticCurveTo(s * x * 0.58, y - 2, s * x, y - 21)
        g.quadraticCurveTo(s * x * 0.3, y - 17, 0, y)
        g.fillStyle = i % 2 ? '#36462c' : '#5b6538'
        g.fill()
      }
    }
    g.restore()
  }
  g.fillStyle = '#4c3a27'
  g.font = '16px Georgia,serif'
  g.textAlign = 'center'
  g.fillText('FERN STUDY', 120, 282)
}

export function leaves(g, w, h) {
  const rnd = seed('pothos')
  g.scale(w / 200, h / 186)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const a = s * rnd() * 2.06
      const x = Math.sin(a) * (41 + 29 * rnd()),
        y = Math.cos(a) * (35 + 51 * rnd())
      path(
        g,
        [
          [100, 115],
          [100 + x, 114 - y],
        ],
        '#456330',
        2.7,
      )
      g.save()
      g.translate(100 + x, 114 - y)
      g.rotate(a + 0.64 * (rnd() - 0.5))
      for (const j of [-1, 1]) {
        g.beginPath()
        g.moveTo(0, 2)
        g.bezierCurveTo(j * 26, 14, j * 17, -20, 0, -27)
        g.fillStyle = ['#406125', '#618535', '#779a3f', '#30542f', '#94ab3c'][Math.floor(rnd() * 5)]
        g.fill()
      }
      g.restore()
    }
  }
}

export function pull(g, w, h) {
  g.fillStyle = '#232120'
  g.beginPath()
  g.moveTo(0, 0)
  g.bezierCurveTo(w * 0.16, h * 1.16, w * 0.84, h * 1.16, w, 0)
  g.fill()
  g.strokeStyle = '#71624b'
  g.lineWidth = h * 0.089
  g.stroke()
  g.fillStyle = '#0f1011'
  g.fillRect(0, 0, w, h * 0.215)
}

export function tiles(g, w, h) {
  const r = seed('hex')
  const colors = ['#797e79', '#acb5b5', '#e1d7bc', '#cdc7b6']
  for (const [i, j] of [
    [1, 0],
    [2, 0],
    [0, 1],
    [1, 1],
    [2, 2],
    [2, 3],
    [1, 4],
  ]) {
    const x = w * (0.143 + i * 0.269 + (j % 2) * 0.134)
    const y = h * (0.125 + j * 0.1875)
    const pts = Array.from({ length: 6 }, (_, n) => [
      x + 0.144 * w * Math.sin((n * tau) / 6),
      y + 0.144 * w * Math.cos((n * tau) / 6),
    ])
    path(g, pts, colors[Math.floor(4 * r())])
    path(g, pts.slice(0, 4), '#ffffff48')
  }
}

export function keyboard(g, w, h) {
  g.fillStyle = '#323435'
  for (let i = 0; i < 11; i++)
    for (let j = 0; j < 5; j++) g.fillRect((i * w) / 11, (j * h) / 8, w / 12, h / 9)
  g.fillStyle = '#939799'
  g.fillRect(w * 0.32, h * 0.658, w * 0.35, h * 0.336)
}

export function journal(g, w, h) {
  g.scale(w / 130, h / 160)
  g.fillStyle = '#1b354f'
  g.fillRect(0, 0, 130, 160)
  g.fillStyle = '#e3ddc5'
  g.fillRect(17, 17, 99, 44)
  g.fillStyle = '#132d41'
  g.font = 'bold 14px Georgia'
  g.fillText('Field notes', 27, 42)
  for (let i = 0; i < 12; i++) {
    g.fillStyle = '#bc9454'
    g.fillRect(2, 7 + i * 13, 8, 3)
  }
  disc(g, 99, 104, 17, '#de9f41')
  path(
    g,
    [
      [9, 148],
      [45, 78],
      [88, 148],
    ],
    '#548574',
  )
  path(
    g,
    [
      [55, 148],
      [87, 106],
      [119, 148],
    ],
    '#9ab59d',
  )
}

// Hand-drawn study of an imaginary river valley. The shoreline, tree
// cover, ridges and contours do not trace any real location.
export function terrain(g, w, h) {
  const r = seed('the green valley')
  g.scale(w / 390, h / 264)
  g.fillStyle = '#ecdfc4'
  g.fillRect(0, 0, 390, 264)
  g.save()
  g.beginPath()
  g.rect(12, 12, 366, 240)
  g.clip()
  function edge(x, y, a, b, offset) {
    const pts = []
    for (let i = 0; i <= 58; i++) {
      const t = (i * tau) / 58
      const k = 1 + 0.18 * Math.sin(4 * t + offset) + 0.14 * Math.cos(7 * t + offset)
      pts.push([x + k * a * Math.cos(t), y + k * b * Math.sin(t)])
    }
    return pts
  }
  for (const [x, y, a, b] of [
    [23, 62, 128, 86],
    [195, -8, 98, 79],
    [340, 109, 106, 82],
    [245, 214, 114, 84],
    [82, 244, 81, 62],
  ]) {
    const offset = 9 * r()
    for (let i = 0; i < 10; i++) {
      const radius = (11 - i) / 11
      const p = edge(x, y, a * radius, b * radius, offset + 0.09 * i)
      if (!(i % 3)) path(g, p, ['#b3bb8e', '#88a477', '#78835c', '#94835b'][i / 3])
      path(g, p, '#66563099', 0.86)
    }
  }
  const river = []
  for (let i = 0; i < 234; i++)
    river.push([4 + 1.7 * i, 186 - 0.35 * i + 15 * Math.sin(i * 0.116) + 6 * r()])
  path(g, river, '#dbcea7', 13)
  path(g, river, '#528899', 7)
  for (let i = 0; i < 4; i++)
    path(g, edge(185, 126, 40 - i * 6, 22 - i * 4, 2.8), i ? '#477884' : '#528899')
  g.strokeStyle = '#50452f47'
  for (let i = 0; i < 11; i++) {
    g.strokeRect(12 + 37 * i, 12, 1, 240)
    g.strokeRect(12, 12 + 37 * i, 366, 1)
  }
  g.restore()
  g.strokeStyle = '#726047'
  g.lineWidth = 2
  g.strokeRect(11, 11, 368, 242)
  disc(g, 338, 53, 27, '#57452e')
  disc(g, 338, 53, 24, '#ecdcb7')
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    path(
      g,
      [
        [338, 53],
        [338 + Math.sin(a) * 5, 53 + Math.cos(a) * 5],
        [338 + Math.cos(a) * 22, 53 - Math.sin(a) * 22],
      ],
      i % 2 ? '#897558' : '#433c32',
    )
  }
}

export function bookSpines(g, w, h, colors) {
  const dx = w / colors.length
  for (const [i, color] of colors.entries()) {
    const x = i * dx
    g.fillStyle = color
    g.fillRect(x, 0, dx, h)
    g.fillStyle = '#1d191757'
    g.fillRect(x, 0, dx * 0.079, h)
    g.fillStyle = '#e9dfc8'
    const panel = i % 3 === 0
    g.fillRect(x + 0.17 * dx, h * 0.12, 0.66 * dx, h * (panel ? 0.29 : 0.048))
    g.fillRect(x + 0.17 * dx, h * 0.842, 0.66 * dx, h * 0.046)
    if (panel) {
      g.fillStyle = '#6d7066'
      for (let j = 0; j < 3; j++) g.fillRect(x + 0.24 * dx, h * (0.19 + 0.038 * j), 0.48 * dx, h * 0.011)
    }
  }
}

export function jacketBack(g, w, h) {
  // The first fifth folds behind the chair. Start the inside of the
  // hood at the crest and run two stitched edges down the back.
  cotton(g, w, h, '#414356')
  g.scale(w / 180, h / 207)
  g.setLineDash([])
  for (let i = 0; i < 13; i++) {
    const x = 15 * i
    path(
      g,
      [
        [x, 44],
        [x * 0.95 + 3, 118],
        [x * 0.87 + 8, 207],
      ],
      i % 2 ? '#21233264' : '#96949b46',
    )
  }
  const hood = (dy, color) => {
    g.fillStyle = color
    g.beginPath()
    g.moveTo(11, 0)
    g.lineTo(10, 39)
    g.bezierCurveTo(32, 56 + dy, 43, 103 + dy, 86, 107 + dy)
    g.bezierCurveTo(118, 107 + dy, 143, 53 + dy, 169, 42)
    g.lineTo(172, 0)
    g.fill()
  }
  for (const [dy, color] of [
    [4, '#29263899'],
    [0, '#17171d'],
    [-3, '#65606b'],
    [-5, '#222129'],
    [-11, '#393641'],
    [-17, '#827b7d'],
    [-23, '#b0aaa6'],
  ])
    hood(dy, color)
  for (let i = 0; i < 5; i++)
    path(
      g,
      [
        [50 + 17 * i, 3],
        [47 + 17 * i, 54],
        [49 + 17 * i, 61],
      ],
      '#655e6630',
      2,
    )
  path(
    g,
    [
      [3, 198],
      [177, 198],
    ],
    '#827e87',
    1.2,
  )
  path(
    g,
    [
      [8, 199],
      [175, 200],
    ],
    '#2c2736',
    1,
  )
  g.fillStyle = '#193a47'
  g.fillRect(11, 65, 14, 39)
  path(
    g,
    [
      [13, 78],
      [17, 72],
      [22, 78],
    ],
    '#83d0cb',
    2,
  )
}

// Continuous textile from the centre seam, over the curved mattress
// edges and down the drops. The ink repeats in the material coordinates
// of that surface, including where it folds away from the eye.
export function cotton(g, w, h, tone, illustrate) {
  const rnd = seed(tone + ' woven')
  g.fillStyle = tone
  g.fillRect(0, 0, w, h)
  if (illustrate) illustrate(g, w, h)
  g.setLineDash([])
  for (let i = 0; i < 0.125 * w * h; i++) {
    g.fillStyle = rnd() < 0.5 ? '#fae9cb25' : '#221d2323'
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd(), 0.91)
  }
  for (let v = 1; v < h; v += 3) {
    g.fillStyle = v % 2 ? '#736a6611' : '#fff3d615'
    g.fillRect(0, v, w, 0.9)
  }
  // Pressed border and twin-needle stitch.
  g.strokeStyle = '#221c2454'
  g.lineWidth = 1.14
  g.strokeRect(5, 5, w - 10, h - 10)
  g.strokeStyle = '#fffde59a'
  g.setLineDash([2, 2])
  g.strokeRect(7, 7, w - 14, h - 14)
}
export function bows(g, w, h) {
  g.strokeStyle = '#343334'
  g.lineWidth = 1.82
  for (let i = -1; i < 15; i++)
    for (let j = -1; j < 15; j++) {
      const x = ((i + (j & 1) * 0.46) * w) / 13
      const y = (j * h) / 13
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + w * 0.029, y + h * 0.011)
      g.lineTo(x + w * 0.052, y - h * 0.008)
      g.stroke()
    }
}
export function stitch(g, w, h) {
  g.lineWidth = 0.72
  for (const s of [-1, 1]) {
    g.setLineDash([2.2, 1.15])
    for (let i = -12; i < 20; i++) {
      g.strokeStyle = '#958e868c'
      g.beginPath()
      const x = (w * i) / 12
      g.moveTo(x, 0)
      g.lineTo(x + s * h, h)
      g.stroke()
    }
  }
}

export function lampFace(g, w, h) {
  disc(g, w / 2, h / 2, Math.min(w, h) / 2, '#ffdf9d')
}

export function pinboard(g, W, H, k) {
  const cork = seed('cork')
  g.fillStyle = '#b88d60'
  g.fillRect(0, 0, W, H)
  for (let i = 0; i < 3800; i++) {
    g.fillStyle = i % 3 ? '#edd5aa52' : '#542f175e'
    g.fillRect(cork() * W, cork() * H, cork() * 2, 1.2)
  }
  const rand = seed(k + 117)
  const small = k >= 2
  for (let i = 0; i < (small ? 5 : 9); i++) {
    const x = W * (small ? 0.19 + 0.3 * (i % 3) : 0.145 + 0.17 * (i % 5)),
      y = H * ((small ? (i < 3 ? 0.254 : 0.553) : i < 5 ? 0.28 : 0.705) + (rand() - 0.5) * 0.14)
    g.save()
    g.translate(x, y)
    g.rotate((rand() - 0.5) * 0.41)
    const w = W * ((small ? 0.217 : 0.117) + 0.049 * rand()),
      h = H * ((small ? 0.157 : 0.251) + 0.133 * rand())
    g.fillStyle = '#45331f65'
    g.fillRect(-0.47 * w, -0.45 * h, w, h)
    g.fillStyle = ['#f9f6ee', '#b8d4c4', '#e8ba95', '#ebe3bb', '#c7d3e4'][(i + k) % 5]
    g.fillRect(-0.5 * w, -0.5 * h, w, h)
    if (i % 3) {
      g.fillStyle = '#746b5c'
      for (let j = 0; j < 4; j++)
        g.fillRect(-0.38 * w, (j - 2) * h * 0.139, w * (0.473 + rand() * 0.279), h * 0.022)
    } else {
      g.fillStyle = '#45656c'
      g.fillRect(-0.413 * w, -0.423 * h, w * 0.826, h * 0.6)
      g.fillStyle = '#e3bd88'
      g.beginPath()
      g.arc(0.094 * w, -0.198 * h, h * 0.135, 0, Math.PI * 2)
      g.fill()
    }
    g.fillStyle = i % 2 ? '#a53b2a' : '#2d4a72'
    g.beginPath()
    g.arc(0, -h * 0.394, 0.018 * H, 0, Math.PI * 2)
    g.fill()
    g.restore()
  }
}

// The school photo shows stationery and pins clustered toward the
// top of a cork board. Compose a new set instead of copying any note.
export function studyBoard(g, w, h) {
  const random = seed('pin rack')
  g.scale(w / 254, h / 464)
  g.fillStyle = '#9b8060'
  g.fillRect(0, 0, 254, 464)
  for (let i = 0; i < 22000; i++) {
    g.fillStyle = ['#ded0ae65', '#3b230f5b', '#d7a67474', '#ffdda640'][i % 4]
    g.fillRect(random() * 254, random() * 464, 0.65 + 2.1 * random(), 0.63 + 1.89 * random())
  }
  const ivory = '#faf4e7'
  function card(x, y, angle, W, H, draw) {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    g.fillStyle = '#341f165c'
    g.fillRect(2, 4, W, H)
    g.fillStyle = ivory
    g.fillRect(0, 0, W, H)
    draw()
    disc(g, W * 0.5 + 1, 6, 3, '#6c594c')
    disc(g, W * 0.5, 5, 2.4, '#eadfbc')
    g.restore()
  }
  card(15, 11, 0.064, 59, 73, () => {
    for (const [x, y, c] of [
      [18, 21, '#c05945'],
      [38, 23, '#2677a4'],
      [23, 47, '#c59e1f'],
      [45, 55, '#97af61'],
    ]) {
      disc(g, x, y, 10, c)
      g.beginPath()
      g.ellipse(x, y, 14, 3.5, -0.61, 0, tau)
      g.strokeStyle = '#483525'
      g.lineWidth = 1.87
      g.stroke()
    }
  })
  card(54, 93, 0.083, 106, 53, () => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i ? '#86908a' : '#445047'
      g.fillRect(11, 8 + i * 4.3, random() * 26 + 48, 1.42)
    }
  })
  card(146, 13, -0.12, 42, 21, () => {
    g.fillStyle = '#619294'
    g.fillRect(3, 9, 33, 3)
  })
  for (const [x, y, color] of [
    [98, 22, '#fffdcf'],
    [123, 15, '#aa663b'],
    [119, 53, '#eed56e'],
    [102, 70, ivory],
    [134, 31, ivory],
  ]) {
    disc(g, x + 2, y + 4, 5, '#452d219e')
    disc(g, x, y, 5, color)
    disc(g, x - 1.5, y - 2, 2, ivory)
  }
  g.save()
  g.translate(182, 63)
  g.rotate(0.82)
  g.fillStyle = '#343531'
  g.beginPath()
  g.ellipse(0, -9, 9, 27, 0, 0, tau)
  g.fill()
  path(
    g,
    [
      [0, 25],
      [-1, -29],
    ],
    '#d5c09d',
    1.2,
  )
  for (let j = -24; j < 13; j += 3)
    path(
      g,
      [
        [-7, j - 5],
        [-1, j],
        [6, j - 6],
      ],
      '#f4cba177',
      0.69,
    )
  g.restore()
  // Folded eclipse viewer with two foil apertures.
  path(
    g,
    [
      [17, 175],
      [46, 165],
      [184, 165],
      [195, 177],
      [142, 177],
      [135, 187],
      [99, 187],
      [91, 181],
      [87, 187],
      [55, 187],
      [48, 176],
    ],
    '#292624',
  )
  for (const x of [71, 117]) {
    disc(g, x, 176, 9, '#665748')
    disc(g, x, 175, 7, '#c4b199')
  }
}

export function skyPillow(g, w, h, navy) {
  const r = seed(navy ? 'meteor' : 'meridian')
  cotton(g, w, h, navy ? '#142849' : '#302e31')
  g.setLineDash([])
  g.scale(w / 552, h / 218)
  for (let i = 0; i < (navy ? 680 : 211); i++) {
    const x = r() * 552,
      y = 218 * r(),
      size = 0.63 + 1.5 * r()
    disc(g, x, y, size, navy ? '#d6dbc8' : '#efe1bd')
    if (i % 8 === 0) {
      path(
        g,
        [
          [x - size * 3, y],
          [x + size * 3, y],
        ],
        '#fffbd986',
        1.18,
      )
      path(
        g,
        [
          [x, y - size * 2.8],
          [x, y + size * 2.8],
        ],
        '#fffbd986',
        1.14,
      )
    }
  }
  if (!navy)
    for (let i = 0; i < 5; i++) {
      const x = 51 + i * 110,
        y = i % 2 ? 95 : 128
      g.save()
      g.translate(x, y)
      g.rotate(0.68 - 0.76 * (i % 3))
      for (const rad of [12, 23, 32, 43]) {
        g.lineWidth = rad === 32 ? 2.84 : 1.31
        g.strokeStyle = '#d3bd90'
        g.beginPath()
        g.ellipse(0, 0, rad, rad * 0.67, 0, 0, tau)
        g.stroke()
      }
      disc(g, 0, 0, 7, '#edce8b')
      disc(g, 17, 11, 4.46, '#ffffd7')
      disc(g, -30, -20, 4, '#cc5936')
      g.restore()
    }
}

// A small handmade celestial chart with a loop of constellations.
export function midnightPrint(g, w, h) {
  const r = seed('southern sky')
  g.fillStyle = '#1c2027'
  g.fillRect(0, 0, w, h)
  g.scale(w / 160, h / 200)
  for (let i = 0; i < 571; i++) disc(g, r() * 160, r() * 200, r() * 1.07, '#fad796bf')
  g.textAlign = 'center'
  g.font = 'bold 14px Georgia,serif'
  g.fillStyle = '#f6d297'
  g.fillText('N I G H T   S K Y', 80, 24)
  const points = []
  for (let j = 0; j < 17; j++) {
    const t = j * 2.636,
      d = 14 + 43 * r()
    const pt = [80 + d * Math.cos(t), 111 + d * 1.2 * Math.sin(t)]
    points.push(pt)
    disc(g, ...pt, 3.38, '#fff1c3')
  }
  path(g, points, '#e4dabbab', 1.46)
  g.strokeStyle = '#fbeac1ae'
  g.strokeRect(4, 4, 152, 192)
}
