import { half, seed } from './model.js'
import { chalk, ink, paper, steel, teal } from './furniture.js'

// Original classroom diagrams, not scans of any particular lesson.
function lesson(g, w, h, kind, title) {
  const blue = '#24508a',
    red = '#b03736',
    green = '#1b7962',
    dark = '#222d35'
  const rnd = seed(title)
  g.scale(w / 860, h / 286)
  g.lineWidth = 2.45
  g.lineJoin = 'round'
  g.lineCap = 'round'
  const line = (c, ...points) => {
    g.beginPath()
    g.strokeStyle = c
    for (const [x, y] of points) g.lineTo(x, y)
    g.stroke()
  }
  const dot = (x, y, r, c) => {
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fillStyle = c
    g.fill()
  }
  const note = (s, x, y, c = dark, sz = 22) => {
    g.fillStyle = c
    g.font = 'italic ' + sz + 'px "Chalkboard SE","Comic Sans MS",sans-serif'
    g.fillText(s, x, y)
  }
  function heading(text) {
    note(text, 74, 65, blue, 28)
    line(blue, [66, 76], [80 + text.length * 13, 74])
  }
  const curve = (fn) => Array.from({ length: 131 }, (_, i) => [384 + i * 3, fn((i - 65) / 20)])
  if (title === 'Humanities seminar') {
    heading('Greek drama')
    note('Prologue', 66, 132, green)
    note('Chorus', 65, 179, red)
    note('Episodes', 66, 224, blue)
    for (let j = 0; j < 7; j++) {
      const r = 53 + 13 * j
      const seats = Array.from({ length: 55 }, (_, i) => {
        const t = (i / 54) * Math.PI
        return [570 + r * Math.cos(t), 184 - r * Math.sin(t)]
      })
      line(j % 2 ? blue : green, ...seats)
    }
    line(dark, [422, 196], [714, 196], [714, 224], [422, 224], [422, 196])
    note('stage', 542, 217, dark, 19)
    note('orchestra', 525, 181, red, 19)
  } else if (title === 'English and humanities') {
    heading('Narrator')
    note('I      we', 92, 155, green, 38)
    note('you', 343, 155, blue, 38)
    note('they    she', 531, 155, red, 38)
    note('1st', 133, 217, green, 32)
    note('2nd', 337, 217, blue, 32)
    note('3rd', 595, 217, red, 32)
  } else if (title === 'Programming lab') {
    heading('Drawing a polygon')
    note('sides = 6', 70, 130)
    note('turn = 360° / sides', 70, 174, green)
    note('turn = 60°', 70, 218, red)
    const hex = Array.from({ length: 7 }, (_, i) => [
      614 + 105 * Math.cos((i * Math.PI) / 3),
      144 + 105 * Math.sin((i * Math.PI) / 3),
    ])
    line(blue, ...hex)
    line(red, hex[1], [751, hex[1][1]])
    line(red, hex[1], hex[0])
    note('60°', 706, 216, red)
  } else if (kind === 'geology' || title === 'Geoscience classroom') {
    heading('Rock cycle')
    note('Igneous', 504, 61)
    note('Sedimentary', 624, 229)
    note('Metamorphic', 313, 229)
    line(red, [481, 68], [379, 184], [382, 161])
    line(red, [399, 181], [379, 184])
    line(blue, [608, 60], [702, 183], [683, 176])
    line(blue, [704, 160], [702, 183])
    line(green, [452, 222], [593, 222], [574, 211])
    line(green, [574, 233], [593, 222])
  } else if (title === 'Life sciences') {
    heading('Flower structure')
    g.strokeStyle = blue
    for (let i = 0; i < 6; i++) {
      const t = (i * Math.PI) / 3
      g.beginPath()
      g.ellipse(539 + Math.cos(t) * 56, 129 + Math.sin(t) * 56, 48, 24, t, 0, Math.PI * 2)
      g.stroke()
    }
    dot(539, 129, 29, green)
    line(green, [539, 157], [539, 262])
    line(red, [392, 140], [468, 133])
    line(red, [578, 238], [540, 252])
    note('petal', 320, 145)
    note('stem', 591, 243)
  } else if (kind === 'biology' || title === 'Biology classroom') {
    heading('Leaf structure')
    note('petiole', 536, 73)
    note('veins', 246, 217)
    note('blade', 248, 100)
    line(green, [639, 42], [565, 101])
    for (let i = 0; i < 2; i++) {
      const edge = []
      for (let j = 0; j <= 100; j++) {
        const t = j * 0.01,
          off = Math.sin(Math.PI * t) ** 0.75 * (i ? 1 : -1) * (i ? 82 : 63)
        edge.push([347 + 218 * t + off * 0.52, 227 - 126 * t + off])
      }
      line(green, ...edge)
    }
    line(green, [347, 227], [565, 101])
    for (let j = 0; j < 5; j++) {
      const x = 398 + j * 35,
        y = 197 - j * 20,
        leaf = 1 - Math.abs(j - 2) * 0.12
      line(green, [x - 40 * leaf, y - 46 * leaf], [x, y], [x + 9 * leaf, y + 59 * leaf])
    }
    line(red, [315, 99], [380, 124])
    line(red, [308, 211], [398, 188])
    line(red, [610, 72], [660, 97])
  } else if (kind === 'ceramics') {
    heading('Silhouettes')
    const profiles = [
      [
        [35, 64],
        [61, 63],
        [52, 211],
        [34, 224],
        [0, 224],
      ],
      [
        [18, 46],
        [18, 85],
        [49, 129],
        [49, 186],
        [39, 220],
        [0, 220],
      ],
      [
        [87, 129],
        [78, 174],
        [52, 206],
        [28, 221],
        [0, 221],
      ],
    ]
    for (const [i, points] of profiles.entries())
      for (const s of [-1, 1]) {
        const middle = 301 + i * 184
        line([blue, red, green][i], ...points.map(([x, y]) => [middle + s * x, y]))
      }
    line(dark, [201, 229], [773, 229])
  } else if (kind === 'optics') {
    heading('Converging lens')
    note('2F', 293, 180)
    note('F', 408, 180)
    note('F', 626, 180)
    note('2F', 732, 137)
    line(dark, [253, 146], [799, 146])
    for (const side of [-1, 1]) {
      g.strokeStyle = blue
      g.beginPath()
      g.moveTo(526, 36)
      g.quadraticCurveTo(526 + side * 41, 146, 526, 256)
      g.stroke()
      dot(526 + side * 108, 146, 4, blue)
      line(green, [526 + 216 * side, 146], [526 + 216 * side, 146 + side * 74])
    }
    line(green, [301, 84], [310, 72], [319, 84])
    line(green, [733, 208], [742, 220], [751, 208])
    line(red, [310, 72], [526, 72], [742, 220])
    line(red, [310, 72], [742, 220])
    note('object', 287, 52, green)
    note('image', 675, 246, green)
  } else if (kind === 'circuits') {
    heading('Resistance')
    note('V = I R', 102, 153, green, 32)
    note('R = ΔV / ΔI', 99, 208, blue)
    line(dark, [409, 33], [409, 235], [777, 235])
    line(red, [409, 235], [747, 56])
    line(blue, [497, 188], [668, 188], [668, 98])
    note('V', 382, 58)
    note('I', 781, 235)
    note('ΔI', 566, 217, blue)
    note('ΔV', 678, 145, blue)
  } else if (title === 'Oceanography and chemistry') {
    heading('Temperature profile')
    note('mixed layer', 85, 123)
    note('thermocline', 85, 167, red)
    note('deep water', 85, 218, blue)
    line(dark, [401, 240], [401, 47], [764, 47])
    note('°C', 772, 52)
    note('depth', 303, 231)
    line(
      blue,
      [711, 48],
      [710, 82],
      [706, 96],
      [691, 108],
      [661, 119],
      [579, 140],
      [496, 153],
      [464, 167],
      [446, 191],
      [440, 238],
    )
    line(red, [411, 102], [756, 102])
    line(red, [411, 171], [756, 171])
  } else if (title === 'Advanced chemistry') {
    heading('Linear geometry')
    note('CO₂', 90, 151, green, 32)
    for (const s of [-1, 1]) {
      line(dark, [432, 130 + s * 7], [714, 130 + s * 7])
      dot(573 + s * 141, 130, 35, red)
      note('O', 564 + s * 141, 139, 'white', 25)
    }
    dot(573, 130, 31, dark)
    note('C', 564, 139, 'white', 25)
    note('180°', 551, 216, blue)
  } else if (kind === 'chemistry' || title === 'Chemistry and society' || title === 'Chemistry classroom') {
    heading('Molecular geometry')
    note('H₂O', 90, 151, green, 32)
    note('104.5°', 556, 189, blue)
    for (const s of [-1, 1]) {
      line(dark, [584, 106], [584 + s * 135, 211])
      dot(584 + s * 135, 211, 29, blue)
      note('H', 575 + s * 135, 219, 'white')
    }
    dot(584, 106, 39, red)
    note('O', 575, 116, 'white', 27)
  } else if (title === 'Physical science' || title === 'Physics classroom') {
    heading('Constant velocity')
    note('x(t) = x₀ + vt', 88, 161, green, 26)
    line(dark, [408, 36], [408, 227], [776, 227])
    line(blue, [408, 191], [741, 63])
    line(red, [498, 157], [640, 157], [640, 103])
    note('x', 383, 47)
    note('t', 783, 235)
    note('Δx', 650, 140, red)
    note('Δt', 553, 182, red)
  } else if (kind === 'math' || title.includes('Mathematics') || kind === 'physics') {
    const stats = title.startsWith('Statistics'),
      slope = title.startsWith('Calculus') || title.includes('Hilbert')
    heading(
      stats
        ? 'Distribution'
        : slope
          ? 'The derivative'
          : kind === 'physics'
            ? 'Harmonic motion'
            : 'Periodic functions',
    )
    note(
      stats
        ? 'μ = 0,  σ = 1'
        : slope
          ? 'f(x) = x²'
          : kind === 'physics'
            ? 'x(t) = A cos(ωt)'
            : 'y = sin(x)',
      85,
      149,
      green,
      26,
    )
    if (slope) note('f ′(x) = 2x', 85, 206, red)
    const baseline = stats || slope ? 229 : 148
    line(dark, [375, baseline], [797, baseline], [787, baseline - 7])
    line(dark, [579, 252], [579, 39], [573, 49])
    for (let j = -3; j <= 3; j++) line(dark, [579 + j * 60, baseline - 4], [579 + j * 60, baseline + 4])
    const y = (x) =>
      stats
        ? 174 * Math.exp(-x * x * 0.5)
        : slope
          ? 16 * x * x
          : 73 * (kind === 'physics' ? Math.cos(x * 2) : Math.sin(x * 2))
    line(blue, ...curve((x) => baseline - y(x)))
    if (slope) {
      line(red, [603, 258], [757, 110])
      dot(687, 177, 5, red)
    } else if (stats)
      for (let j = -10; j <= 10; j++)
        line(green, [579 + j * 6, baseline - 3], [579 + j * 6, baseline - y(j / 10) + 4])
    else note('2π', 741, baseline + 37, red)
  } else if (kind === 'language') {
    const japanese = title.startsWith('Japanese')
    const [hello, question, answer, bye] = japanese
      ? ['こんにちは', 'お元気ですか。', '元気です。', 'また明日。']
      : title.startsWith('Spanish')
        ? ['¡Hola!', '¿Cómo estás?', 'Muy bien, gracias.', '¡Hasta mañana!']
        : ['Bonjour !', 'Comment ça va ?', 'Très bien, merci.', 'À demain !']
    heading(japanese ? 'あいさつ' : title.startsWith('Spanish') ? 'Saludos' : 'Salutations')
    note(hello, 86, 146, green, 27)
    note(question, 115, 195)
    note(answer, 491, 124, red, 27)
    note(bye, 541, 174)
    line(blue, [440, 85], [439, 230])
  } else if (kind === 'classroom' && !title.toLowerCase().includes('science')) {
    const history = title === 'World history' || title === 'American studies'
    heading(history ? 'Primary sources' : 'Narrative arc')
    if (history) {
      for (const [i, word] of ['Author', 'Context', 'Audience', 'Purpose'].entries()) {
        note(word, 108 + 182 * i, 157, i % 2 ? dark : green)
        line(blue, [110 + 182 * i, 172], [218 + 182 * i, 174])
      }
    } else {
      line(blue, [175, 236], [336, 156], [359, 171], [471, 66], [574, 193], [706, 225])
      note('exposition', 69, 233)
      note('climax', 501, 59, red)
      note('resolution', 693, 202, green)
    }
  } else if (title === 'Earth science') {
    heading('Earth’s layers')
    dot(522, 145, 111, blue)
    dot(522, 145, 99, '#bb763d')
    dot(522, 145, 61, '#cc442a')
    dot(522, 145, 25, '#efbc56')
    for (const [i, text] of ['crust', 'mantle', 'outer core', 'inner core'].entries()) {
      const y = 76 + 46 * i
      note(text, 667, y)
      line(dark, [651, y - 4], [606 - i * 27, 83 + i * 21])
    }
  } else if (title === 'Science classroom') {
    heading('Visible light')
    const colors = ['#924054', '#b6602c', '#dfaf33', '#559363', '#277a98', '#315393', '#53427f']
    colors.forEach((color, i) => {
      g.fillStyle = color
      g.fillRect(178 + 72 * i, 105, 72, 58)
    })
    line(dark, [688, 191], [178, 191], [187, 184])
    note('wavelength', 366, 226)
  } else if (kind === 'classroom') {
    heading('Water cycle')
    note('evaporation', 145, 153, blue)
    note('condensation', 373, 108, dark)
    note('precipitation', 609, 142, green)
    line(blue, [267, 141], [351, 109], [337, 107])
    line(blue, [507, 103], [585, 132], [576, 120])
    line(green, [670, 164], [667, 212], [199, 213], [200, 175], [194, 184])
  } else {
    heading('Design study')
    for (const i of [0, 1]) {
      const a = 324 + i * 271,
        b = 148 - i * 61
      line(blue, [a, b], [a + 124, b], [a + 124, b + 88], [a, b + 88], [a, b])
      if (i === 0) {
        line(green, [a, b], [a + 52, b - 52], [a + 176, b - 52], [a + 124, b])
        line(green, [a + 176, b - 52], [a + 176, b + 36], [a + 124, b + 88])
      }
    }
    note('front view', 603, 211, red)
  }
  // A few dry-erase streaks break up the bright ceramic surface.
  g.fillStyle = '#8591960a'
  for (let i = 0; i < 72; i++) g.fillRect(24 + rnd() * 667, rnd() * 264, 24 + rnd() * 124, 4 + rnd() * 12)
}

export function board(f, w = 3.9, h = 1.28) {
  const { name, kind } = f.room
  f.box(0, 1.574, -0.056, w - 0.138, h - 0.147, 0.072, ink)
  f.box(0, 1.574, 0, w + 0.054, h + 0.052, 0.045, steel)
  f.box(0, 1.574, 0.024, w, h, 0.008, chalk)
  f.panel(0, 1.574, 0.031, w, h, 'board-' + name, (g, W, H) => lesson(g, W, H, kind, name))
  const y = 1.554 - h / 2
  f.box(0, y, 0.061, w - 0.061, 0.021, 0.079, steel)
  f.box(-w * 0.287, y + 0.032, 0.059, 0.145, 0.043, 0.054, ink)
  for (const [i, col] of [ink, '#ad4337', '#284782', teal].entries()) {
    const x = 0.169 * i - 0.274
    f.box(x, y + 0.021, 0.066, 0.132, 0.021, 0.021, paper)
    f.box(x + 0.061, y + 0.021, 0.066, 0.026, 0.023, 0.023, col)
  }
  f.block(0, 0.035, w, 0.128, 1.61 + h / 2, 0, y - 0.011)
}

function paperLines(g, w, h) {
  g.fillStyle = '#f3f0e6'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#a4b9ca'
  for (let i = 0; i < 23; i++) g.fillRect(0, (0.118 + i * 0.037) * h, w, h * 0.003)
  g.fillStyle = '#d6a3a5'
  g.fillRect(w * 0.114, 0, 0.004 * w, h)
}
export function notes(f) {
  f.box(0, 0.003, 0, 0.212, 0.006, 0.274, paper)
  f.panel(0, 0.007, 0, 0.21, 0.273, 'ruled-paper', paperLines, 0, -half)
  f.box(0.062, 0.012, 0.012, 0.008, 0.009, 0.158, '#d29a35', -0.324)
  f.box(0.035, 0.012, 0.092, 0.008, 0.009, 0.014, '#cd7e68', -0.324)
}

export function pencils(f, color = teal) {
  const rnd = seed(f.x)
  f.cyl(0, 0.058, 0, 0.088, 0.116, color)
  f.cyl(0, 0.117, 0, 0.08, 0.003, '#3e3736')
  for (let k = 0; k < 7; k++) {
    const q = f.at(0, 0, k * 2.4)
    const h = 0.162 + rnd() * 0.053
    q.beam(
      [0, 0.052, 0],
      [0, h, 0.034 + rnd() * 0.027],
      0.008,
      ['#ce5c38', '#e5a72f', ink, '#559ca8'][k % 4],
    )
  }
}

// The sink insert sits slightly proud of the counter. The stepped lip
// gives the appearance of a recess without gaps in the collision surface.
export function sink(f) {
  f.box(0, 0.008, 0, 0.593, 0.016, 0.452, steel)
  f.box(0, 0.018, 0, 0.53, 0.009, 0.405, 'metal #666a6c')
  f.box(0, 0.023, 0, 0.489, 0.005, 0.366, '#383c3e')
  f.cyl(0.015, 0.027, -0.073, 0.069, 0.006, 'metal #676863')
  f.cyl(0.015, 0.031, -0.073, 0.044, 0.004, ink)
  f.cyl(0, 0.146, -0.24, 0.033, 0.292, steel)
  f.rod([0, 0.291, -0.24], [0, 0.334, -0.206], 0.033, steel)
  f.rod([0, 0.334, -0.206], [0, 0.334, -0.074], 0.033, steel)
  f.rod([0, 0.334, -0.074], [0, 0.3, -0.039], 0.033, steel)
  f.cyl(0, 0.274, -0.039, 0.037, 0.064, steel)
  for (const s of [-1, 1]) {
    f.cyl(s * 0.116, 0.043, -0.24, 0.047, 0.076, steel)
    f.box(s * 0.145, 0.085, -0.24, 0.116, 0.019, 0.021, steel)
    f.box(s * 0.183, 0.096, -0.24, 0.039, 0.007, 0.019, s > 0 ? '#335588' : '#ab4531')
  }
}

// Mixed-media pin-ups above the student work tables.
export function pinboard(f, w = 2.375, ideas = false) {
  const h = 1.143
  if (!ideas) f.box(0, 1.61, -0.056, w - 0.132, h - 0.144, 0.072, ink)
  f.box(0, 1.61, 0, w + 0.049, h + 0.046, 0.042, steel)
  f.box(0, 1.61, 0.022, w, h, 0.021, ideas ? '#d6d4cb' : '#a5805f')
  f.block(0, 0.021, w + 0.049, 0.079, 2.211, 0, 1.019)
  const rnd = seed(f.room.id)
  const count = Math.max(5, Math.floor(w / 0.378))
  for (let j = 0; j < count; j++)
    for (let i = 0; i < 2; i++) {
      if (rnd() < 0.15) continue
      const t = f.at(
        (w / count) * (j - (count - 1) * 0.5),
        0.036,
        0,
        1.592 + (i - 0.5) * 0.49 + rnd() * 0.06,
      )
      const col = ideas
        ? ['#e9db7c', '#a7cfca', '#e5a089', '#ebc36f'][j % 4]
        : [paper, '#f2e1bd', '#d6dfe3'][Math.floor(rnd() * 3)]
      const W = ideas ? 0.196 : 0.253,
        H = ideas ? 0.196 : 0.348
      const tilt = rnd() * 0.173 - 0.085
      t.box(0, 0, 0, W, H, 0.006, col, 0, 0, tilt)
      if (ideas) {
        t.box(0.004, 0.071, 0.004, 0.133, 0.009, 0.003, ink, 0, 0, tilt)
        t.box(-0.021, 0.044, 0.004, 0.068, 0.007, 0.003, ink, 0, 0, tilt)
      } else {
        t.box(0, 0.071, 0.004, 0.18, 0.107, 0.003, [teal, '#657b60', '#a95545'][j % 3], 0, 0, tilt)
        for (let k = 0; k < 4; k++)
          t.box(
            -0.012,
            -0.008 - k * 0.019,
            0.004,
            0.112 + rnd() * 0.063,
            0.006,
            0.003,
            '#716964',
            0,
            0,
            tilt,
          )
        t.cylinder(0, H * 0.438, 0.009, 0.023, 0.01, 0.023, j % 2 ? ink : '#aa4633', 0, half)
      }
    }
}
