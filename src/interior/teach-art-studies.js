import { seed } from './model.js'

// Original exercises. All the mark making is generated at room load.
// The studies on paper share the vase, cube and fruit on the model stand.
const earth = ['#ce6e48', '#dd9d42', '#d8c875', '#568281', '#505577', '#a6c4c6', '#e6d6c6']
const lake = ['#438188', '#c56b7f', '#e89b72', '#324978', '#ebe6cf', '#9aae71', '#99bcd0']
const ink = '#403d39'
const tau = 2 * Math.PI

function ellipse(g, x, y, a, b, c, rot = 0) {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, a, b, rot, 0, tau)
  g.fill()
}

// Short swept strokes leave a ridged edge on the brush marks, each
// pass picking up small amounts of the colour beneath it.
function strokes(g, r, x, y, width, height, angle, colour) {
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  g.fillStyle = colour
  for (let j = 0; j < 32; j++) {
    const y = (j / 31 - 0.5) * height
    g.globalAlpha = 0.26 + r() * 0.62
    g.fillRect(
      (-0.5 + r() * 0.053) * width,
      y,
      width * (0.89 + 0.109 * r()),
      height * (0.037 + r() * 0.051),
    )
  }
  g.restore()
}
function hillside(g, r, id) {
  const colors =
    id === 0
      ? ['#b99fa1', '#f9cf91', '#e99570', '#97666e', '#7d5961', '#494259', '#272e42']
      : id === 3
        ? ['#87b9cf', '#eadfc3', '#98b3ab', '#75a199', '#4e747c', '#375764', '#273749']
        : ['#a587a2', '#f8dabb', '#deb4a1', '#ae8082', '#895675', '#513e58', '#31293b']
  const sky = g.createLinearGradient(0, 0, 0, 260)
  sky.addColorStop(0, colors[0])
  sky.addColorStop(1, colors[1])
  g.fillStyle = sky
  g.fillRect(0, 0, 640, 480)
  ellipse(g, id === 0 ? 464 : 173, 138, 51, 51, '#fff3d4')
  for (let i = 0; i < 34; i++)
    strokes(g, r, 640 * r(), 45 + r() * 164, r() * 193 + 36, r() * 8 + 2, 0.005, colors[1] + '68')
  // A loose, receding line of hills. Short, knotted brush marks
  // break up the contours and dense shadows between the ridges.
  for (let j = 0; j < 5; j++) {
    const y = (x) =>
      206 + j * 51 + 31 * Math.sin(0.011 * x + 2.8 * j + id) + 34 * Math.sin(0.006 * x + 0.85 * j) + r() * 9
    g.fillStyle = colors[j + 2]
    g.beginPath()
    g.moveTo(0, 480)
    for (let x = 0; x <= 645; x += 5) g.lineTo(x, y(x))
    g.lineTo(640, 480)
    g.fill()
    for (let i = 0; i < 102; i++) {
      const x = 640 * r(),
        t = y(x) + r() * 24
      strokes(g, r, x, t, 12 + 29 * r(), 6 + 6 * r(), r() - 0.3, colors[j + 2] + (i % 5 ? 'c0' : '5e'))
      if (i % 2) ellipse(g, x, t + 8, 9, 3, colors[j + 1] + '3d', 0.09)
    }
  }
}

function colourExercise(g, r, id) {
  g.fillStyle = '#f5eeda'
  g.fillRect(0, 0, 640, 480)
  if (id === 8) {
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12
      for (let j = 0; j < 3; j++) {
        g.beginPath()
        g.strokeStyle = 'hsl(' + i * 30 + ', 63%, ' + (78 - 17 * j) + '%)'
        g.lineWidth = 52
        g.arc(320, 240, 72 + j * 56, a + 0.012, a + tau / 12 - 0.012)
        g.stroke()
      }
    }
  } else {
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 6; i++) {
        const x = i * 94 + 86,
          y = j * 97 + 96
        const h = 215 + i * 13 + 45 * j
        strokes(g, r, x, y, 87, 85, 0.009, 'hsl(' + h + ',50%,53%)')
        strokes(g, r, x, y, 42, 39, -0.014, 'hsl(' + (h + 180) + ',71%,61%)')
      }
  }
}

function painting(g, r, id) {
  const colors = id % 2 ? lake : earth
  g.fillStyle = id % 2 ? '#82a1b2' : '#d5b792'
  g.fillRect(0, 0, 640, 480)
  if (id === 0 || id === 3 || id === 11) hillside(g, r, id)
  else if (id === 8 || id === 9) colourExercise(g, r, id)
  else if (id === 2 || id === 7 || id === 10) {
    // A value study made from intersecting planes with a crisp mask
    // on one edge and a broad sweep of colour on the opposite edge.
    for (let j = 0; j < 17; j++) {
      g.save()
      g.translate(640 * r(), 480 * r())
      g.rotate(id === 10 ? 0.1 : (Math.floor(r() * 4) * Math.PI) / 4 + 0.16)
      g.fillStyle = colors[(j + id) % 7] + 'bd'
      g.fillRect(-34, -72, r() * 147 + 116, r() * 244 + 39)
      g.restore()
    }
    const x = 124 + r() * 268,
      y = 140 + r() * 181
    g.fillStyle = '#f8eccc'
    g.fillRect(x - 15, y - 12, 151, 151)
    strokes(g, r, x + 59, y + 59, 137, 119, 0.034, ['#ce5a3e', '#638791', '#eed04d'][id % 3])
  } else {
    const inProgress = id === 4
    const palette =
      id === 6 ? ['#921d46', '#f64e42', '#72a9bf', '#2468bc', '#eeeabc', '#9dc5d1', '#213880'] : colors
    if (inProgress) {
      g.fillStyle = '#e7dbb9'
      g.fillRect(0, 0, 640, 480)
    }
    for (let i = 0; i < 36; i++) {
      const color = palette[Math.floor(r() * palette.length)]
      ellipse(g, 640 * r(), 480 * r(), r() * 188 + 10, 8 + r() * 81, color + '40', r() * 2 - 0.8)
    }
    for (let j = 0; j < (inProgress ? 6 : 16); j++)
      strokes(
        g,
        r,
        r() * 641,
        r() * 478,
        r() * 322 + 83,
        r() * 172 + 23,
        (r() - 0.5) * (id === 6 ? 0.31 : 1.88),
        palette[(j + id) % 7],
      )
    const x = r() * 168 + 214,
      y = 171 + r() * 116
    for (let j = 0; j < 7; j++) {
      g.lineWidth = 1 + r() * (inProgress ? 3 : 9)
      g.strokeStyle = inProgress ? '#484049b7' : palette[(j + id) % 7]
      g.beginPath()
      g.ellipse(x, y, 191 - 20 * j, 158 - 20 * j, Math.sin(id) * 0.716, 0.56 * j, 5.7 + j)
      g.stroke()
    }
    if (inProgress) {
      for (let i = 0; i < 5; i++) strokes(g, r, 50 + 41 * i, 43, 37, 32, 0.02, palette[i])
    } else {
      for (let j = 0; j < 11; j++)
        strokes(
          g,
          r,
          465 + 18 * Math.cos(j * 0.725),
          263 + j * 11,
          r() * 66 + 42,
          5,
          Math.sin(id) * 0.123,
          '#f1e4be',
        )
    }
  }
  for (let i = 0; i < 1300; i++) {
    g.fillStyle = r() < 0.5 ? '#fff3e11c' : '#3a241717'
    g.fillRect(r() * 640, r() * 480, 2 + 21 * r(), r() * 3)
  }
}

// The paper drawings take the approximate horizontal angle of the
// corresponding chairs. The vase stays to the left of the fruit, while
// the visible side of the cube changes as one moves around the arc.
function charcoal(g, r, id) {
  g.fillStyle = id % 3 ? '#eee8d8' : '#e3dac5'
  g.fillRect(0, 0, 640, 760)
  const progress = [1, 0.56, 0.78, 0.87, 0.29, 1, 1, 0.69, 0.096][id]
  const eye = [-0.578, 0.602, -0.179, 0.22, -0.418, 0.431, 0, 0.55, -1.218][id]
  const c = Math.cos(eye),
    s = Math.sin(eye)
  function line(x, y, u, v, color = ink + '77', w = 1.6) {
    g.beginPath()
    g.strokeStyle = color
    g.lineWidth = w
    g.moveTo(x, y)
    g.lineTo(u, v)
    g.stroke()
  }
  function draw(path, l, rgt, t, b, tone) {
    g.save()
    path()
    g.fillStyle = '#ebe6db'
    g.fill()
    g.clip()
    const grad = g.createLinearGradient(l, 0, rgt, 0)
    for (const [key, v] of [
      [0, 0.48],
      [0.26, 0.9],
      [0.56, 0.39],
      [0.79, 0.043],
      [1, 0.38],
    ]) {
      grad.addColorStop(key, 'rgba(53,51,48,' + v * tone * progress + ')')
    }
    g.fillStyle = grad
    g.fillRect(l, t, rgt - l, b - t)
    for (let i = 0; i < 120 * progress; i++) {
      const u = l + r() * (rgt - l) * 0.9,
        v = t + (b - t) * r()
      line(u, v, u + 19 + r() * 27, v - 42 - r() * 29, ink + '3e', 0.75 + r() * 2.1)
    }
    g.restore()
    for (let j = 0; j < 3; j++) {
      g.save()
      g.translate(r() * 3 - 1.5, r() * 3 - 1.5)
      path()
      g.strokeStyle = ink + (j ? '65' : 'a3')
      g.lineWidth = 1.65 + r() * 0.93
      g.stroke()
      g.restore()
    }
  }
  function oval(x, y, w, h, shade) {
    draw(
      () => {
        g.beginPath()
        g.ellipse(x, y, w, h, 0, 0, tau)
      },
      x - w,
      x + w,
      y - h,
      y + h,
      shade,
    )
  }
  function shadow(x, y, w, h) {
    for (let i = 0; i < 25; i++)
      ellipse(g, x + r() * 45, y + r() * 5, w * (0.65 + r() * 0.37), h * r(), ink + '0e', -0.05)
  }
  // Two exercises pinned up for reference, on tone and perspective.
  if (id === 6) {
    shadow(214, 482, 238, 36)
    oval(334, 327, 165, 165, 1)
    for (let i = 0; i < 7; i++) {
      g.fillStyle = 'rgba(53,51,48,' + (0.99 - i * 0.15) + ')'
      g.fillRect(60 + 74 * i, 606, 69, 61)
    }
  } else if (id === 7) {
    for (const [x, y] of [
      [73, 155],
      [567, 173],
    ]) {
      line(316, 577, x, y)
      line(316, 316, x, y)
      const o = x > 320 ? 1 : -1
      const left = 316 + o * 166
      line(left, 578 + (y - 578) * 0.66, left, 314 + (y - 314) * 0.66, ink, 3)
      g.fillStyle = o === 1 ? '#79715e' : '#4e493b'
      g.beginPath()
      g.moveTo(316, 578)
      g.lineTo(316, 316)
      g.lineTo(left, 314 + (y - 314) * 0.66)
      g.lineTo(left, 578 + (y - 578) * 0.66)
      g.fill()
    }
    line(31, 156, 602, 175)
  } else {
    const pt = (x, z) => [265 + 503 * (c * x - s * z), 515 + 102 * (s * x + c * z)]
    const [x, y] = pt(-0.246, -0.039)
    line(44, 458, 610, 432, ink + '6a')
    line(41, 466, 610, 436, ink + '55')
    line(x, 107, x, 619, ink + '38')
    line(x - 92, y - 277, x + 122, y - 272, ink + '48')
    line(26, 559, 611, 530, ink + '48')
    shadow(x - 43, y, 118, 13)
    shadow(327, 526, 164, 29)
    const cube = [
      [1, 1],
      [1, -1],
      [-1, -1],
      [-1, 1],
    ].map(([u, v]) => pt(0.183 + 0.152 * u + 0.029 * v, -0.084 + 0.152 * v - 0.029 * u))
    for (const [i, [a, b]] of cube.entries()) {
      const [u, v] = cube[(i + 1) % 4]
      if (a < u) {
        g.fillStyle = 'rgba(53,51,48,' + progress * (i === 3 ? 0.57 : 0.25) + ')'
        g.beginPath()
        g.moveTo(a, b)
        g.lineTo(u, v)
        g.lineTo(u, v - 193)
        g.lineTo(a, b - 193)
        g.fill()
      }
      line(a, b - 193, u, v - 193, ink + 'bd', 2)
      line(a, b, u, v, ink + '6c')
      line(a, b - 193, a, b, ink + '9f', 2)
    }
    draw(
      () => {
        g.beginPath()
        g.moveTo(x - 34, y - 278)
        g.lineTo(x - 34, y - 197)
        g.lineTo(x - 79, y - 121)
        g.lineTo(x - 78, y - 57)
        g.bezierCurveTo(x - 40, y + 26, x - 44, y, x + 39, y)
        g.lineTo(x + 77, y - 56)
        g.lineTo(x + 79, y - 122)
        g.lineTo(x + 34, y - 197)
        g.lineTo(x + 34, y - 278)
        g.closePath()
      },
      x - 81,
      x + 81,
      y - 278,
      y + 8,
      0.94,
    )
    oval(x, y - 278, 34, 7, 0.94)
    for (const [px, pz, w] of [
      [0.556, 0.124, 44],
      [0.366, 0.193, 47],
      [0.176, 0.221, 39],
    ]) {
      const [u, v] = pt(px, pz)
      oval(u, v - w, w, w, 0.85)
      line(u - 1, v - w * 1.86, u + 7, v - w * 2.13, ink, 4.4)
    }
    if (id % 3 !== 1) {
      line(28, 592, 610, 572, ink + 'a5', 2.3)
      line(29, 595, 603, 575)
    }
  }
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = r() < 0.5 ? '#694f391a' : '#fffff57b'
    g.fillRect(r() * 640, r() * 760, 1 + r() * 2, 1 + r() * 1.4)
  }
}

export function study(id, drawing = false) {
  const paint = (g, w, h) => {
    const r = seed((drawing ? 'charcoal' : 'pigment') + id)
    g.scale(w / 640, h / (drawing ? 760 : 480))
    if (drawing) {
      if (id === 8) {
        g.fillStyle = '#f8f4e9'
        g.fillRect(0, 0, 640, 760)
        g.globalAlpha = 0.44
      }
      charcoal(g, r, id)
    } else painting(g, r, id)
  }
  paint.pixels = 420
  return paint
}

// Masked detail on the actual ledges and uprights. Empty spaces expose
// the wood finish instead of replacing the whole plank with an image.
export function flecks(g, w, h, variant = 0) {
  const r = seed('splat' + w + '-' + h + '-' + variant)
  const colors = [...lake, ...earth, '#fcf7d8', '#faf5ed', '#675253', '#ab3f32', '#c8ac89', '#4e7288']
  for (let i = 0; i < w * h * 0.0026 + 21; i++) {
    const x = w * r(),
      y = h * r(),
      c = colors[Math.floor(r() * colors.length)] + 'da'
    ellipse(g, x, y, r() * 4 + 0.5, r() * 3 + 0.5, c, r() * 3)
    for (let j = 0; j < 4; j++)
      ellipse(g, x + r() * 19 - 9.5, y + r() * 14 - 7, 0.5 + 1.3 * r(), 0.5 + r(), c)
    if (r() < 0.21) {
      g.fillStyle = c
      g.fillRect(x - 0.7, y, 1.5, r() * 15)
    }
  }
}
