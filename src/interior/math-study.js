import { localTime } from '../sun.js'

// Original examples and geometric studies for the math wing.
function pen(g, ink) {
  g.lineCap = g.lineJoin = 'round'
  g.fillStyle = g.strokeStyle = ink
  const line = (...p) => {
    g.beginPath()
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
    g.stroke()
  }
  const arc = (x, y, r, start = 0, end = 2 * Math.PI) => {
    g.beginPath()
    g.arc(x, y, r, start, end)
    g.stroke()
  }
  const note = (text, x, y, pt = 21, tilt = 0) => {
    g.save()
    g.translate(x, y)
    g.rotate(tilt)
    g.font = 'italic ' + pt + 'px "Bradley Hand", "Segoe Print", cursive'
    g.fillText(text, 0, 0)
    g.restore()
  }
  function triangle(x, y, d, n) {
    const w = d * 4,
      h = d * 3
    line(x, y, x + w, y, x + w, y - h, x, y)
    line(x + w - 10, y, x + w - 10, y - 10, x + w, y - 10)
    arc(x, y, 18, -0.644, 0)
    note('θ', x + 23, y - 3, 15)
    note(4 * n, x + w / 2 - 5, y + 22)
    note(3 * n, x + w + 7, y - h / 2 + 5)
    note(5 * n, x + w / 2 - 18, y - h / 2 - 5)
  }
  return { line, arc, note, triangle }
}

export function triangles(g, w, h) {
  g.scale(w / 640, h / 390)
  g.fillStyle = '#dcdefe'
  g.fillRect(0, 0, 640, 390)
  g.fillStyle = '#c2c6ec'
  g.fillRect(0, 0, 640, 19)
  g.fillStyle = '#98a4d5'
  for (let x = 9; x < 55; x += 15) g.fillRect(x, 6, 8, 7)
  const { triangle, note, line } = pen(g, '#263c7b')
  g.lineWidth = 2.2
  triangle(70, 169, 33, 2)
  triangle(63, 349, 41, 3)
  note('Same angle?', 277, 75, 30, -0.029)
  line(279, 84, 442, 81)
  note('tan θ  =  6 / 8', 279, 142, 25, 0.012)
  note('=  9 / 12', 360, 181, 25, -0.021)
  note('θ  =  arctan ( 3 / 4 )', 270, 267, 25, 0.01)
  note('≈ 36.87°', 304, 311, 25, -0.033)
}

function leftBoard(g) {
  const { line, note, triangle, arc } = pen(g, '#65565f')
  g.lineWidth = 1.6
  note('SOH  CAH  TOA', 61, 72, 21, 0.023)
  note('sin θ  =  opp / hyp', 79, 115, 20, -0.028)
  note('cos θ  =  adj / hyp', 77, 153)
  note('tan θ  =  opp / adj', 82, 201, 20, -0.019)
  line(72, 222, 248, 217)
  triangle(287, 139, 25, 1)
  note('sin θ  =  3 / 5', 432, 101, 21, 0.013)
  note('cos θ  =  4 / 5', 448, 145, 21, 0.029)
  note('tan θ  =  3 / 4', 428, 198, 21, -0.02)
  note('x² + y² = 1', 317, 231, 24, -0.047)
  const x = 412,
    y = 338
  g.lineWidth = 1.27
  line(281, y, 551, y - 2)
  line(x + 3, y - 91, x - 2, y + 91)
  arc(x, y, 74)
  arc(x, y, 21, -0.644, 0)
  line(x, y, x + 59.2, y - 44.4, x + 59.2, y)
  note('(cos θ, sin θ)', 473, 281, 18, -0.016)
  note('1', 402, 255, 17)
  note('θ', 442, 331, 15)
}

function rightBoard(g) {
  const { line, note, triangle, arc } = pen(g, '#43475b')
  g.lineWidth = 1.56
  triangle(53, 142, 31, 1)
  note('sin θ  =  3 / 5', 256, 76, 22, -0.025)
  note('θ  =  arcsin (3 / 5)', 232, 121, 24, 0.02)
  note('0° < θ < 90°', 280, 174, 23, 0.025)
  line(36, 299, 193, 299)
  line(73, 329, 73, 196)
  arc(73, 299, 38, -0.644, 0)
  line(73, 299, 186, 214)
  note('θ', 122, 289, 19)
  note('Slope = 3 / 4', 225, 257, 23, 0.017)
  note('tan θ = sin θ / cos θ', 235, 306, 23, -0.051)
}

triangles.pixels = 1024

export function dryErase(right) {
  const paintBoard = (g, w, h) => {
    g.scale(w / 640, h / 420)
    const paint = g.createLinearGradient(0, 0, 595, 306)
    paint.addColorStop(0, '#eceaf1')
    paint.addColorStop(0.54, '#fffef8')
    paint.addColorStop(1, '#dfdce4')
    g.fillStyle = paint
    g.fillRect(0, 0, 640, 420)
    g.save()
    g.translate(46, 7)
    g.globalAlpha = 0.061
    if (right) leftBoard(g)
    else rightBoard(g)
    g.restore()
    if (right) rightBoard(g)
    else leftBoard(g)
  }
  paintBoard.pixels = 960
  return paintBoard
}

// A digital clock sits on the marker tray. It follows the tower time
// while walking and the date of the lesson in the reference view.
export function digitalTime(g, w, h, instant = Date.now()) {
  const [text, period] = localTime(instant).label.split(' ')
  g.fillStyle = '#84808a'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#1c1b26'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = 'bold ' + Math.round(h * 0.562) + 'px monospace'
  g.fillText(text, w * 0.493, h * 0.412, w * 0.965)
  g.font = 'bold ' + Math.round(h * 0.167) + 'px sans-serif'
  g.fillText(period, w * 0.786, h * 0.829)
  g.fillRect(w * 0.088, h * 0.817, w * 0.542, 0.017 * h)
}

export function plate(id) {
  return (g, w, h) => {
    const field = id === 4
    g.fillStyle = field ? '#252632' : '#f5f1eb'
    g.fillRect(0, 0, w, h)
    const r = Math.min(w, h) / 390
    g.translate(w / 2, h / 2)
    g.scale(r, r)
    const { line, arc } = pen(g, field ? '#efedee' : '#212128')
    if (field) {
      g.lineWidth = 3.5
      for (let i = 0; i < 6; i++) {
        const z = (i - 2.5) * 250
        line(-165, z, 165, z)
        line(0, z - 118, 0, z + 115)
        const p = []
        for (let j = 0; j <= 120; j++) {
          const t = (j - 60) / 20
          p.push(t * 50, z - 94 * Math.cos(t * (i + 1)))
        }
        line(...p)
      }
    } else if (id === 3) {
      for (let j = -5; j < 5; j++)
        for (let i = -7; i < 7; i++) {
          const x = i * 40,
            y = j * 35
          g.lineWidth = (Math.sin(i + j * 0.67) + 1.4) * 2
          if ((i + j) % 2) line(x, y, x + 40, y + 35)
          else line(x, y + 35, x + 40, y)
          arc(x + 20, y + 17.5, 8.5)
        }
    } else if (id === 1) {
      for (let i = -4; i <= 4; i++)
        for (let j = -3; j <= 3; j++) {
          g.lineWidth = 2.5
          arc(i * 35, j * 55, 35)
          line(
            i * 35,
            j * 55 - 35,
            i * 35 - 35,
            j * 55,
            i * 35,
            j * 55 + 35,
            i * 35 + 35,
            j * 55,
            i * 35,
            j * 55 - 35,
          )
        }
    } else {
      g.lineWidth = 2.68
      for (let j = -2; j <= 2; j++) {
        g.save()
        g.translate(0, j * 83)
        for (let i = 0; i < 47; i++) {
          g.rotate(0.137)
          g.scale(0.977, 0.977)
          const R = 145
          if (id === 0) line(0, -R, -R, R, R, R, 0, -R)
          else line(-R, -R, R, -R, R, R, -R, R, -R, -R)
        }
        g.restore()
      }
    }
  }
}

export function print(f, x, y, w, h, i) {
  f.box(x, y, 0.013, w, h, 0.013, '#fbf6ef')
  f.panel(x, y, 0.022, w * 0.866, h * 0.84, 'math-plate-' + i, plate(i))
}
