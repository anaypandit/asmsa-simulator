import { seed } from './model.js'
import { maple, steel } from './furniture.js'

// The library film shows two rows of thin cases with colour-coded tape
// across their feet. These are original inserts and generic labels. The
// collection, its position beside the workroom and the dimensions here
// are illustrative. No specific title or catalogue record is assumed.
const sleeves = [
  '#192030',
  '#e8ddbf',
  '#843b2f',
  '#364451',
  '#203638',
  '#15171a',
  '#ebece9',
  '#2c4c62',
  '#482128',
  '#14161e',
  '#e8d9c2',
  '#304b57',
]

function sheen(g, height) {
  const gloss = g.createLinearGradient(0, 0, 14, 0)
  for (const [x, color] of [
    [0, '#000b'],
    [0.09, '#fff2'],
    [0.18, '#fff7'],
    [0.29, '#fff1'],
    [0.65, '#fff0'],
    [0.89, '#0004'],
    [0.94, '#fff4'],
    [1, '#000a'],
  ])
    gloss.addColorStop(x, color)
  g.fillStyle = gloss
  g.fillRect(0, 0, 14, height)
}

// Draw the inserts in millimetres. The tape is separate, so all three
// runs can draw on the same small set of instanced spines.
function spine(g, W, H, k) {
  g.scale(W / 14, H / 190)
  const random = seed(k + ' sugg dvd')
  const ink = [1, 6, 10].includes(k) ? '#242533' : '#fff7df'
  const accent = ['#d27b35', '#28718e', '#eed6a3', '#d54f47', '#ffd789'][k % 5]
  const base = sleeves[k]
  const disc = (x, y, r, color) => {
    g.fillStyle = color
    g.beginPath()
    g.arc(x, y, r, 0, 2 * Math.PI)
    g.fill()
  }
  g.fillStyle = '#141921'
  g.fillRect(0, 0, 14, 190)
  g.fillStyle = base
  g.fillRect(0, 2.3, 14, 185.4)
  const art = 14 + 55 * random()
  const sky = g.createLinearGradient(0, art - 12, 0, art + 74)
  sky.addColorStop(0, base)
  sky.addColorStop(0.61, accent)
  sky.addColorStop(1, base)
  g.fillStyle = sky
  g.fillRect(0, art - 12, 14, 86)
  if (k % 4 === 0) {
    disc(3 + 9 * random(), art + 31, 3 + 4 * random(), '#ffebc7')
    for (let j = 0; j < 4; j++) {
      g.beginPath()
      g.moveTo(0, art + 74)
      for (let x = 0; x <= 14; x++) g.lineTo(x, art + 45 + j * 4 + 4 * Math.sin(x * 0.36 + j) + random())
      g.lineTo(14, art + 74)
      g.fillStyle = base
      g.globalAlpha = (j + 1) / 4
      g.fill()
    }
  } else if (k % 4 === 1) {
    g.lineWidth = 0.51
    g.strokeStyle = ink
    for (let j = 0; j <= 9; j++) {
      g.beginPath()
      g.ellipse(6, art + 24, 4 + j, 23, (j - 4) / 7, 0, 2 * Math.PI)
      g.stroke()
    }
  } else if (k % 4 === 2) {
    for (let j = 0; j < 55; j++) disc(14 * random(), art + 51 * random(), 0.2 + random() * 0.44, ink)
    disc(12, art + 44, 12, ink)
    disc(15, art + 41, 11.8, base)
  } else {
    g.fillStyle = ink
    for (let i = 0; i < 12; i++) g.fillRect(1, art + i * 4, 4 + random() * 8, 0.4 + random() * 2)
  }
  g.save()
  g.translate(7, art > 41 ? art / 2 : art + 89)
  g.rotate(Math.PI / 2)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = ['bold 6px Arial', 'bold 7px Georgia', '5px Arial'][k % 3]
  g.fillStyle = ink
  g.fillText(['VOL. ', 'Disc ', 'PART '][k % 3] + (1 + (k % 4)), 0, 0, 31)
  g.restore()
  g.textAlign = 'center'
  g.fillStyle = ink
  g.font = 'bold 4px Arial'
  g.fillText('DVD', 7, 143)
  sheen(g, 190)
}

function label(g, W, H, color) {
  g.scale(W / 14, H / 30)
  g.fillStyle = color
  g.fillRect(0, 0, 14, 30)
  g.fillStyle = '#142432'
  g.textAlign = 'center'
  g.font = 'bold 4px Arial'
  g.fillText('AV', 7, 9)
  for (let j = 0; j < 3; j++) g.fillRect(3, 12 + 3 * j, 8 - j, 0.9)
  sheen(g, 30)
}

const inserts = sleeves.map((_, k) => {
  const draw = (g, W, H) => spine(g, W, H, k)
  draw.pixels = 416
  return draw
})
const [yellow, green, blue] = ['#edcb44', '#4caa69', '#85cbe8'].map((color) => ({
  color,
  paint: (g, W, H) => label(g, W, H, color),
}))

function cases(row, count, tape, yellowCount = 0) {
  const rnd = seed('sugg cases ' + count)
  let x = -0.374
  let previous = -1
  for (let i = 0; i < count; i++) {
    const band = i < yellowCount ? yellow : tape
    let k = Math.floor(rnd() * sleeves.length)
    if (k === previous) k = (k + 1) % sleeves.length
    previous = k
    const height = 0.025 + rnd() * 0.01
    const z = 0.106 + rnd() * 0.012 + (rnd() < 0.083 ? 0.016 : 0)
    const c = row.at(x + 0.007, z)
    // The individual offsets are small but visible down the aisle.
    c.box(0, 0.095, -0.0675, 0.014, 0.19, 0.135, '#25262c')
    c.box(0, 0.095, -0.067, 0.0141, 0.1854, 0.1341, sleeves[k])
    c.panel(0, 0.095, 0.0002, 0.014, 0.19, 'sugg-dvd-' + k, inserts[k])
    const y = 0.004 + height / 2
    c.box(0, y, -0.014, 0.0144, height, 0.0288, band.color)
    c.panel(0, y, 0.0006, 0.0144, height, 'sugg-tape-' + band.color, band.paint)
    x += 0.0147 + rnd() * 0.0006
  }
  // A folded metal bookend holds the last case upright.
  row.box(x + 0.002, 0.067, 0.017, 0.004, 0.134, 0.127, steel)
  row.box(x + 0.014, 0.002, 0.017, 0.024, 0.004, 0.127, steel)
}

function upright(g, W, H) {
  g.fillStyle = '#d0d0ca'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#76797a'
  g.fillRect(0, 0, W * 0.08, H)
  g.fillStyle = '#f7f7ef'
  g.fillRect(W * 0.91, 0, W * 0.09, H)
  const pitch = H / 66
  for (let i = 0; i < 66; i++) {
    const y = (i + 0.27) * pitch
    g.fillStyle = '#fbfcf9'
    g.fillRect(W * 0.39, y + pitch * 0.05, W * 0.22, pitch * 0.46)
    g.fillStyle = '#454949'
    g.fillRect(W * 0.39, y, W * 0.22, pitch * 0.46)
  }
}
upright.pixels = 2048

export function mediaShelves(f) {
  const width = 4.007,
    height = 2.154,
    bay = width / 5
  const enamel = 'metal #d5d5cb'
  const h = height - 0.022
  const pitch = (height - 0.123) / 6
  f.box(0, h / 2, -0.144, width - 0.035, h, 0.022, '#a29a82')
  f.box(0, height, 0, width + 0.04, 0.044, 0.31, maple)
  f.box(0, 0.035, 0, width - 0.035, 0.07, 0.264, '#838580')
  for (let i = 0; i <= 5; i++) {
    const x = (i - 2.5) * bay
    if (i === 0 || i === 5) f.box(x, h / 2, 0, 0.035, h, 0.31, maple)
    else {
      f.box(x, h / 2, 0.0085, 0.035, h, 0.283, enamel)
      f.panel(x, 0.083 + 3 * pitch, 0.151, 0.033, 6 * pitch, 'sugg-upright', upright)
      for (let j = 0; j <= 6; j++) f.box(x, 0.083 + j * pitch, 0.1525, 0.019, 0.01, 0.005, steel)
    }
  }
  for (let i = 0; i < 5; i++) {
    const b = f.at((i - 2) * bay, 0)
    for (let j = 0; j <= 6; j++) {
      const y = 0.083 + pitch * j
      b.box(0, y, 0.00925, bay - 0.035, 0.025, 0.2845, enamel)
      b.box(0, y - 0.009, 0.151, bay - 0.035, 0.005, 0.004, steel)
      if (j === 6) continue
      const row = b.at(0, 0, 0, y + 0.0125)
      if (i === 1 && j === 5) cases(row, 47, green, 17)
      else if (i === 1 && j === 4) cases(row, 46, green)
      else if (i === 0 && j === 4) cases(row, 43, blue)
      else row.box(0, (pitch - 0.025) / 2, 0.018, bay - 0.038, pitch - 0.025, 0.211, 'books #f3f0e6')
    }
  }
  f.block(0, 0, width + 0.04, 0.31, height)
}
