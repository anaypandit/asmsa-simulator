import { half, seed } from './model.js'
import { oak, paper, steel } from './furniture.js'

// The school’s 2014 photo shows the stack and shelf geometry. A later
// picture shows standing display copies and blue illustrated end panels.
// Make original dust jackets and paper inserts without reproducing covers
// or assuming that a particular edition is in the collection.
const colors = [
  ['#173a53', '#dec79a', '#ff845b', '#e3dfcc'],
  ['#f0e9cd', '#213c4d', '#44969b', '#d7803f'],
  ['#204e4f', '#c5cc92', '#edd799', '#e9edcf'],
  ['#913841', '#ddc879', '#f4deb0', '#fff2d1'],
  ['#2b4691', '#f8bb5a', '#e86656', '#f5ecd4'],
  ['#cddde1', '#872b43', '#a44d5a', '#111929'],
]
function jacket(g, w, h, variant) {
  const random = seed('sugg' + variant)
  const [background, base, accent, type] = colors[variant]
  g.scale(w / 200, h / 300)
  g.fillStyle = background
  g.fillRect(0, 0, 200, 300)
  const circle = (x, y, r, c) => {
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, r, 0, 2 * Math.PI)
    g.fill()
  }
  if (variant % 3 === 0) {
    circle(100, 181, 77, base)
    circle(89, 165, 56, background)
    circle(119, 173, 23, accent)
    for (let i = 0; i < 101; i++) circle(random() * 200, 83 + random() * 185, 0.2 + 1.15 * random(), type)
  } else if (variant % 3 === 1) {
    circle(145, 135, 37, accent)
    for (let j = 0; j < 7; j++) {
      g.fillStyle = j % 2 === 0 ? base : background
      g.beginPath()
      g.moveTo(0, 300)
      for (let i = 0; i <= 41; i++)
        g.lineTo(i * 5, 154 + j * 16 + 26 * Math.sin(i * 0.135 + j * 0.385) + random() * 5)
      g.lineTo(200, 300)
      g.fill()
    }
  } else {
    for (let j = 0; j < 23; j++) {
      const s = j % 2 === 0 ? 1 : -1
      g.fillStyle = j % 4 === 0 ? accent : base
      g.save()
      g.translate(101, 97 + j * 6.79)
      g.rotate(0.411 * s)
      g.beginPath()
      g.ellipse(35 * s, 0, 33 - j * 0.33, 5.83, 0, 0, Math.PI * 2)
      g.fill()
      g.restore()
    }
    g.fillRect(99, 105, 3, 154)
  }
  g.fillStyle = type
  g.font = '600 23px Georgia,serif'
  g.textAlign = 'center'
  g.fillText(['Orbit', 'The Valley', 'Form', 'Eclipses', 'Ridgelines', 'Patterns'][variant], 103, 49, 162)
  g.fillRect(68, 65, 70, 2)
  g.fillRect(81, 72, 44, 1)
  g.fillStyle = '#0003'
  g.fillRect(0, 0, 8, 300)
  g.fillStyle = '#fff3'
  g.fillRect(10, 0, 2, 300)
}
export function displayCopy(q, k) {
  const w = 0.157 + (k % 3) * 0.016,
    h = 0.236 + (k % 3) * 0.018,
    t = 0.032
  const color = colors[k][0]
  const tilt = -0.157
  const center = h * 0.5 * Math.cos(tilt) + 0.006
  q.box(0, center, 0, w - 0.006, h - 0.008, t, '#e8e2c9', 0, tilt)
  q.box(0, center - 0.003, -t * 0.5, w, h, 0.003, color, 0, tilt)
  q.box(-w / 2, center, 0, 0.007, h, t + 0.006, color, 0, tilt)
  q.panel(0, center + 0.003, 0.018, w, h, 'jacket' + k, (g, W, H) => jacket(g, W, H, k), 0, tilt)
  for (const x of [-0.047, 0.047]) {
    q.rod([x, 0.142, -0.017], [x, 0.003, -0.089], 0.006, steel)
    q.rod([x, 0.003, -0.089], [x, 0.003, 0.043], 0.006, steel)
    q.rod([x, 0.003, 0.043], [x, 0.022, 0.047], 0.006, steel)
  }
}
function endpaper(g, W, H) {
  const r = seed('blue')
  g.fillStyle = '#87cedf'
  g.fillRect(0, 0, W, H)
  for (let i = 0; i < 143; i++) {
    g.fillStyle = ['#399fbd', '#2c91ac', '#aadce4', '#71c5db', '#267b9c'][Math.floor(r() * 5)] + '4c'
    g.beginPath()
    const x = r() * W,
      y = r() * H
    g.ellipse(
      x,
      y,
      W * (0.2 + r() * 0.596),
      H * (0.012 + r() * 0.061),
      -0.238 + 0.276 * r(),
      0,
      Math.PI * 2,
    )
    g.fill()
  }
  for (let j = 0; j < 20; j++) {
    g.strokeStyle = '#c8ebec99'
    g.lineWidth = 1.6
    g.beginPath()
    for (let i = 0; i <= 50; i++)
      g.lineTo((W * i) / 50, H * (j / 20 + Math.sin(i * 0.187 + j * 0.155) * 0.047))
    g.stroke()
  }
}
function turnedCopy(q, k) {
  // One book faces the aisle on the same shelf as the spines. A folded
  // white bookend stands beside it, as in the school's close-up.
  q.box(0, 0.115, 0, 0.151, 0.23, 0.041, colors[k][0])
  q.panel(0, 0.115, 0.022, 0.148, 0.227, 'jacket' + k, (g, W, H) => jacket(g, W, H, k))
  q.box(0, 0.096, -0.023, 0.149, 0.192, 0.005, paper)
  q.box(0.091, 0.003, -0.071, 0.029, 0.006, 0.212, paper)
  q.poly(
    [
      [0.094, 0.002, -0.178],
      [0.094, 0.186, -0.178],
      [0.094, 0.186, -0.086],
      [0.094, 0.002, 0.031],
    ],
    paper,
  )
}

function shelfContents(f, index, s, width, pitch) {
  const rnd = seed(['Sugg', f.x, f.z])
  const bay = width / 3
  for (const side of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const row = f.at(0, 0, side > 0 ? 0 : Math.PI, 0.0955 + j * pitch)
      const n = index * 5 + j + (s < 0 ? 2 : 0) + (side < 0 ? 5 : 0)
      const display = n % 4 === 0 ? -1 : (index + (side > 0 ? 2 : 0)) % 3
      for (let i = 0; i < 3; i++) {
        const gap = display === i ? 0.228 : 0
        const span = bay - gap - 0.041
        const center = (i - 1) * bay - gap / 2
        const front = 0.234 + rnd() * 0.016
        const h = pitch - 0.025
        row.box(center, h / 2, front - 0.092, span, h, 0.184, 'books #fff9ef')
        if (gap) turnedCopy(row.at(center + span / 2 + gap / 2, 0.232), (n + i) % 6)
        if (rnd() < 0.38) continue
        const x = center + (rnd() - 0.5) * (span - 0.092)
        const w = 0.026 + 0.031 * rnd()
        const height = h * (0.79 + 0.194 * rnd())
        row.box(x, height / 2, front + 0.007, w, height, 0.029, colors[Math.floor(rnd() * 6)][0])
        row.box(x, 0.043, front + 0.022, w - 0.003, 0.033, 0.003, paper)
      }
    }
  }
}

// Original illustrations for two books laid open across the stacks.
// Keep the book on its shelf even when the reader steps out of view.
function spread(g, w, h, flower) {
  g.scale(w / 420, h / 300)
  g.fillStyle = '#f5eedb'
  g.fillRect(0, 0, 420, 300)
  const fold = g.createLinearGradient(180, 0, 240, 0)
  for (const [t, c] of [
    [0, '#0000'],
    [0.43, '#4d412932'],
    [0.5, '#45342265'],
    [0.535, '#4d3e302e'],
    [1, '#0000'],
  ])
    fold.addColorStop(t, c)
  g.fillStyle = fold
  g.fillRect(180, 0, 60, 300)
  const ink = flower ? '#31584b' : '#304468'
  g.fillStyle = ink
  g.font = '600 25px Georgia, serif'
  g.fillText(flower ? 'Fern fronds' : 'Rose curves', 21, 57, 164)
  g.fillRect(22, 72, 165, 2)
  const rand = seed(flower ? 'fern' : 'curve')
  for (let row = 0; row < 15; row++) {
    const y = 95 + row * 11 + (row > 6 ? 10 : 0)
    g.fillStyle = '#655946'
    for (let x = 23; x < (row === 6 || row === 14 ? 93 : 171); ) {
      const len = 5 + 15 * rand()
      g.fillRect(x, y, len, 2.31)
      x += len + 3 + 2 * rand()
    }
  }
  g.save()
  g.translate(314, 145)
  if (flower) {
    g.rotate(0.392)
    g.fillStyle = '#335339'
    g.fillRect(-1.2, -102, 2.4, 231)
    for (const side of [-1, 1])
      for (let j = 0; j < 17; j++) {
        const len = 11 + Math.sin((j + 0.5) * 0.157) * 60
        const y = -82 + 10.37 * j
        g.beginPath()
        g.moveTo(0, y)
        g.quadraticCurveTo(side * len * 0.5, y - 23, side * len, y - len * 0.478)
        g.quadraticCurveTo(side * len * 0.55, y - 5, 0, y + 1)
        g.fillStyle = j % 2 ? '#477547' : '#67905c'
        g.fill()
      }
  } else {
    g.lineWidth = 2
    for (let j = 0; j < 4; j++) {
      g.strokeStyle = j % 2 ? ink : '#b76630'
      g.beginPath()
      for (let i = 0; i <= 480; i++) {
        const a = (i * Math.PI) / 240,
          r = (84 - 11 * j) * Math.cos(5 * a + j * 0.372)
        g.lineTo(r * Math.cos(a), r * Math.sin(a))
      }
      g.stroke()
    }
  }
  g.restore()
  g.fillStyle = ink
  g.fillRect(329, 270, 66, 2)
}

function openBook(q, flower) {
  q.box(0, 0.003, 0, 0.347, 0.006, 0.248, flower ? '#275342' : '#6f3641')
  for (const k of [-1, 1]) q.soft(k * 0.084, 0.013, 0, 0.166, 0.016, 0.237, '#ddd8c7')
  q.panel(
    0,
    0.022,
    0,
    0.333,
    0.236,
    flower ? 'fronds' : 'curves',
    (g, w, h) => spread(g, w, h, flower),
    0,
    -half,
  )
  q.box(0, 0.008, 0.141, 0.011, 0.002, 0.046, '#9e5736')
}

export function readingStack(f, index, s, width = 1.927) {
  const h = 1.279
  const pitch = (h - 0.123) / 4
  f.box(0, h / 2, 0, width, h, 0.036, '#51483d')
  for (let i = 0; i <= 3; i++)
    f.box(width * (i / 3 - 0.5), h / 2, 0, 0.035, h, 0.59, i === 0 || i === 3 ? oak : paper)
  f.box(0, h, 0, width + 0.07, 0.044, 0.616, oak)
  for (let j = 0; j < 4; j++) f.box(0, 0.083 + j * pitch, 0, width - 0.035, 0.025, 0.588, paper)
  // Recessed dark strip directly underneath each wooden cap.
  const strip = 0.0305
  f.box(0, h - 0.022 - strip / 2, 0, width - 0.035, strip, 0.598, 'metal #4a4641')
  shelfContents(f, index, s, width, pitch)
  // Side aisles leave the centre unobstructed. The reading points
  // share the same orientation and height as their respective books.
  if ((index === 2 && s < 0) || (index === 3 && s > 0)) {
    const u = s < 0 ? 0.336 : -0.287
    const y = h + 0.022
    openBook(f.at(u, -0.169, Math.PI, y), s < 0)
    f.at(u, -0.767).seat(0, 'stack')
  }
  if (s > 0 && index === 1) f.at(-0.319, 0.712, Math.PI).seat(0, 'shelf')
  f.block(0, 0, width + 0.04, 0.59, h + 0.022)
  // The bottom shelf stands on a continuous folded white plinth.
  f.box(0, 0.041, 0, width - 0.034, 0.077, 0.568, '#d9d8ce')
  f.shade(0, 0, width + 0.032, 0.636, 0.46)
  if ((index + (s > 0 ? 1 : 0)) % 2 === 1 && index !== 2 && index !== 3) {
    displayCopy(
      f.at(-s * 0.369, 0.041, s < 0 ? 0.047 : Math.PI + 0.088, h + 0.022),
      (index + (s < 0 ? 3 : 2)) % 6,
    )
    displayCopy(f.at(s * 0.383, -0.023, s < 0 ? Math.PI + 0.021 : -0.121, h + 0.022), index % 6)
  }
  if (index === 3 && s < 0) displayCopy(f.at(0.38, 0.02, 0.142, h + 0.022), 5)
  const end = f.at(-s * (width / 2 + 0.0175), 0, -s * half)
  if (index === 1 || index === 3) end.panel(0, 0.66, 0.001, 0.576, 1.228, 'blue endpaper', endpaper)
  end.box(0, 1.187, 0.0035, 0.237, 0.104, 0.007, paper)
  end.box(-0.088, 1.187, 0.008, 0.034, 0.077, 0.002, '#317299')
  for (let j = 0; j < 3; j++)
    end.box(0.026, 1.212 - j * 0.024, 0.008, 0.137 - j * 0.022, 0.008, 0.002, '#32363a')
}
