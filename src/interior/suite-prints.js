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
  g.scale(w / 180, h / 207)
  for (let i = 0; i < 9; i++) {
    const x = 28 * i
    path(
      g,
      [
        [x, 5],
        [x * 0.89 + 9, 138],
        [x * 0.92, 207],
      ],
      '#272f41',
    )
    path(
      g,
      [
        [x, 6],
        [x * 0.89 + 9, 138],
        [x * 0.92, 207],
      ],
      '#505568',
      2.5,
    )
  }
  path(
    g,
    [
      [0, 0],
      [12, 47],
      [73, 96],
      [101, 89],
      [165, 55],
      [180, 0],
    ],
    '#1e2537',
  )
  path(
    g,
    [
      [3, 0],
      [16, 43],
      [72, 86],
      [104, 73],
      [164, 39],
      [178, 0],
    ],
    '#5b6272',
  )
  path(
    g,
    [
      [9, 0],
      [88, 52],
      [174, 0],
    ],
    '#777878',
  )
  path(
    g,
    [
      [0, 196],
      [180, 196],
    ],
    '#737990',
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
