// Original Japanese II map exercise for the whiteboards and worksheets.
// The marker paths are drawn here to keep the Japanese legible even on
// systems without a Japanese font. Each curve is a separate pen stroke.
const glyphs = {
  東: 'M1 2Q4.6 1.87 9.1 1.8 M2 3.2L2.3 6.3 M2.1 3.3L8.2 3.1L7.85 6.1 M2.3 4.65L8 4.5 M2.3 6L7.94 5.85 M5 .45Q4.9 5.3 5.03 9.61 M4.77 6Q3.2 8.1 .67 9.12 M5.2 6Q7.3 8.3 9.48 8.75',
  西: 'M.8 1.49L9.3 1.25 M3.85 1.5Q4.2 5.56 2.35 6.84 M6.1 1.55L6.09 5.45Q6.08 6.36 7.89 5.96 M1.41 3.66L1.65 9.3 M1.55 3.8L8.6 3.47L8.37 9.13 M1.67 8.65L8.2 8.45',
  南: 'M.91 1.74L9.12 1.44 M5.09 .38L4.96 3.17 M1.67 3.26L1.89 9.4 M1.87 3.39L8.56 3.05L8.49 9.3L7.3 9 M3.39 3.94L4.01 4.78 M6.28 3.67L5.64 4.87 M2.96 5.23L7.14 5 M3.06 6.95L7.24 6.77 M5.04 5.32L5.11 8.81',
  北: 'M.82 3.87L3.92 3.43 M3.98 1.06L3.91 9.27 M.73 8.23L3.76 6.88 M8.63 2.24L6.24 4.07 M6.06 .84L5.96 7.92Q6 9.27 8.3 8.75Q9.22 8.56 9.2 6.94',
  リ: 'M2.45 1.62L2.52 5.04 M7.48 1.06Q8.31 7.25 4.62 9.04',
  ト: 'M3.15 1.04L3.11 9.07 M3.64 4.07Q5.95 4.7 7.92 6.31',
  ル: 'M3.06 2.08Q3.21 6.66 .7 8.84 M5.98 1.52L5.78 8.51Q8.08 7.31 9.42 5.14',
  ロ: 'M1.65 2.28L2 8.36 M1.87 2.34L8.4 2.19L7.86 8.09 M2.08 7.66L7.98 7.48',
  ッ: 'M2.67 4.48L3.46 6.26 M4.85 4.09L5.62 5.73 M8.56 4.16Q7.9 8.21 4.36 9.3',
  コ: 'M1.81 2.24L8.47 2.11L8.08 8.34 M1.74 7.86L8.04 7.64',
  ク: 'M4.31 1.04Q3.33 3.65 1.27 5.04 M4.04 2.58L8.6 2.36Q7.04 7.53 2.8 9.24',
  ベ: 'M.78 5.84L3.66 2.96Q6.3 5.47 9.35 7.9 M6.38 1.61L7.48 3 M7.93 1.09L9.06 2.38',
  ン: 'M1.42 2.04L4.21 3.94 M1.71 8.55Q6.12 7.91 8.73 2.9',
  ホ: 'M.85 3.39L9.1 3.08 M5.04 1.03L5.17 9L3.62 8.46 M2.72 5.05L1.12 7.77 M7.19 4.75L9.07 7.36',
  ー: 'M.85 5.37L9.11 4.87',
  プ: 'M1.11 2.28L7.8 2.16Q6.3 7.31 2.25 9.07 M8.6 .65a.92 .92 0 1 1 -.01 0',
  ダ: 'M4.04 1Q2.78 3.67 .89 5.36 M3.46 2.42L7.69 2.36Q6.41 7.07 2.15 9.09 M3.11 4.78L5.44 6.45 M7.15 .62L8.05 1.63 M8.54 .29L9.4 1.3',
  ラ: 'M2.16 1.59L7.56 1.39 M1.1 3.91L8.57 3.55Q7.16 7.69 3.13 9.18',
  ス: 'M1.68 2.04L7.38 1.68Q5.67 5.76 .92 8.73 M5.53 5.36Q7.73 6.88 9.15 8.78',
  メ: 'M7.98 1.19Q6.24 6.44 1.09 9.1 M2.31 3.24Q6.06 5.12 8.17 7.45',
  フ: 'M1.26 2.06L8.47 1.93Q7.1 7.39 2.68 9',
  ィ: 'M8.3 3.5Q6.55 5.77 2.93 7.28 M6.2 5.65L6.31 9.18',
}
const cities = ['リトルロック', 'ベントン', 'ホープ', 'ダラス', 'メンフィス', 'フリスコ']
const blue = '#3e619b'

function word(g, text, x, y, size, color = blue) {
  g.save()
  g.translate(x, y)
  g.scale(size / 10, size / 10)
  g.strokeStyle = color
  g.lineJoin = g.lineCap = 'round'
  for (let i = 0; i < text.length; i++) {
    g.save()
    g.rotate(0.047 * Math.sin(i * 2.87 + size * 0.14))
    g.lineWidth = 0.384 + 0.041 * Math.cos(i * 3.26)
    g.stroke(new Path2D(glyphs[text[i]]))
    g.restore()
    g.translate(10.54, 0.22 * Math.cos(i * 1.86))
  }
  g.restore()
}

function compass(g, x, y, r) {
  g.strokeStyle = blue
  g.lineWidth = r * 0.019
  g.beginPath()
  g.moveTo(x - r, y)
  g.lineTo(x + r, y - r * 0.019)
  g.moveTo(x, y + r)
  g.lineTo(x + r * 0.025, y - r)
  g.lineTo(x - r * 0.068, y - r * 0.787)
  g.moveTo(x + r * 0.025, y - r)
  g.lineTo(x + r * 0.101, y - r * 0.766)
  g.stroke()
  for (const [character, u, v] of [
    ['北', -0.159, -1.37],
    ['南', -0.132, 1.06],
    ['西', -1.4, -0.163],
    ['東', 1.077, -0.192],
  ])
    word(g, character, x + u * r, y + v * r, r * 0.318)
}

function board(face) {
  const paint = (g, w, h) => {
    // A few pale traces of a wiped board. Keep the lower rail clear.
    g.fillStyle = '#f3f3f5'
    g.fillRect(0, 0, w, h)
    g.scale(w / (face ? 2600 : 2100), h / 1180)
    g.lineCap = 'round'
    for (let i = 0; i < 17; i++) {
      g.strokeStyle = i % 2 ? 'rgba(147,156,175,.041)' : 'rgba(188,187,197,.038)'
      g.lineWidth = 30 + 18 * Math.cos(i * 2.319)
      g.beginPath()
      const x = 130 + 1540 * (0.5 + 0.5 * Math.sin(3.816 * i)),
        y = 58 + i * 67
      g.moveTo(x, y)
      g.quadraticCurveTo(x + 310, y - 39, x + 542, y + 3 + 25 * Math.cos(2.268 * i))
      g.stroke()
    }
    if (face) {
      word(g, '東', 382, 419, 106)
      cities.forEach((city, i) => word(g, city, 1749 + 13 * Math.sin(i * 2.3), 94 + 123 * i, 86))
    } else {
      compass(g, 505, 531, 287)
      for (const [i, direction] of [...'北東南西'].entries()) {
        word(g, direction, 1049, 172 + i * 197, 91)
        g.strokeStyle = '#7187ad'
        g.lineWidth = 3.1
        g.beginPath()
        g.moveTo(1138, 258 + i * 197)
        g.lineTo(1308, 253 + i * 197)
        g.stroke()
      }
    }
  }
  paint.pixels = face ? 2048 : 1600
  return paint
}

export const mapBoard = board(false),
  cityBoard = board(true)

export function directions(g, w, h) {
  g.scale(w / 216, h / 279)
  g.fillStyle = '#fdfbf5'
  g.fillRect(0, 0, 216, 279)
  g.font = '600 8px Arial, sans-serif'
  g.fillStyle = '#3c5163'
  g.fillText('Japanese II', 17, 21)
  g.font = '7px Arial, sans-serif'
  g.fillText('Place names and directions', 103, 21)
  g.fillRect(17, 27, 182, 0.74)
  compass(g, 108, 87, 34)
  g.fillText('Write each place name in the Latin alphabet.', 17, 154)
  cities.forEach((city, i) => {
    word(g, city, 18, 166 + i * 18.3, 8.5, '#283749')
    g.fillRect(91, 176 + i * 18.3, 107, 0.53)
  })
}
directions.pixels = 396

// The off-camera review screen and cards are invented class materials.
// The same lettering appears on the sheets and on the board.
export function review(g, w, h) {
  g.scale(w / 1280, h / 720)
  g.fillStyle = '#e8eced'
  g.fillRect(0, 0, 1280, 720)
  g.fillStyle = '#344963'
  g.fillRect(0, 0, 1280, 110)
  g.fillStyle = '#f8f5eb'
  g.font = '36px Arial, sans-serif'
  g.fillText('Japanese II', 48, 66)
  g.font = '29px Arial, sans-serif'
  g.fillText('Place names and directions', 862, 66)
  g.fillStyle = '#222f42'
  g.font = '37px Arial, sans-serif'
  g.fillText('Which city is east of Little Rock?', 50, 210)
  const cols = ['ダラス', 'メンフィス', 'ホープ']
  for (let i = 0; i < 3; i++) {
    const y = 293 + i * 111
    g.fillStyle = '#ccd6dc'
    g.fillRect(55, y - 15, 571, 96)
    g.fillStyle = '#384456'
    g.font = '36px Arial, sans-serif'
    g.fillText('ABC'[i], 82, y + 44)
    word(g, cols[i], 170, y, 56, '#243745')
  }
  compass(g, 943, 401, 164)
}
review.pixels = 1152

export function card(i) {
  const paint = (g, w, h) => {
    g.scale(w / 210, h / 297)
    g.fillStyle = i % 2 ? '#f6f5ea' : '#f5f3e8'
    g.fillRect(0, 0, 210, 297)
    g.fillStyle = '#29394f'
    g.font = '15px Arial, sans-serif'
    g.fillText('Directions', 15, 34)
    g.fillStyle = ['#667c94', '#a45549', '#48827b', '#b79447'][i]
    g.fillRect(15, 44, 180, 3)
    word(g, '北東南西'[i], 34, 72, 139, '#3d4e5b')
    g.textAlign = 'center'
    g.fillStyle = '#3d4e5b'
    g.font = '25px Arial, sans-serif'
    g.fillText(['kita', 'higashi', 'minami', 'nishi'][i], 105, 258)
  }
  paint.pixels = 256
  return paint
}

function notes(work) {
  const paint = (g, w, h) => {
    g.scale(w / 192, h / 252)
    g.fillStyle = '#f8f8f3'
    g.fillRect(0, 0, 192, 252)
    g.fillStyle = '#b8cedd'
    for (let i = 0; i < 24; i++) g.fillRect(10, 26 + i * 9, 173, 0.45)
    g.fillStyle = '#e6b1a4'
    g.fillRect(27, 0, 0.45, 252)
    if (work) {
      for (const [i, c] of [...'東西南北'].entries())
        for (let j = 0; j < 4 - i; j++) word(g, c, 34 + j * 24, 28 + i * 27, 15 + 0.62 * j, '#536581')
      cities.slice(0, 3).forEach((city, i) => word(g, city, 33, 136 + i * 18, 9, '#536581'))
    }
    const shade = g.createLinearGradient(work ? 192 : 0, 0, work ? 177 : 15, 0)
    shade.addColorStop(0, 'rgba(65,54,35,.22)')
    shade.addColorStop(1, 'rgba(65,54,35,0)')
    g.fillStyle = shade
    g.fillRect(0, 0, 192, 252)
  }
  paint.pixels = 332
  return paint
}
export const practiceNotes = notes(true),
  ruledNotes = notes(false)
