import { mounted } from './mounts.js'
import { seed } from './model.js'

// Original student-work stand-ins shared by the easels, hanging prints
// and digital workstations. No school photographs or software UI assets.
function artwork(g, kind) {
  const rnd = seed('study' + kind)
  const rect = (x, y, w, h, c) => {
    g.fillStyle = c
    g.fillRect(x, y, w, h)
  }
  const oval = (x, y, w, h, c, tilt = 0) => {
    g.fillStyle = c
    g.beginPath()
    g.ellipse(x, y, w, h, tilt, 0, Math.PI * 2)
    g.fill()
  }
  const shape = (color, ...p) => {
    g.beginPath()
    for (const [x, y] of p) g.lineTo(x, y)
    g.fillStyle = color
    g.fill()
  }
  const wash = (a, b) => {
    const grad = g.createLinearGradient(0, 0, 0, 420)
    grad.addColorStop(0, a)
    grad.addColorStop(1, b)
    rect(0, 0, 640, 480, grad)
  }
  if (kind === 0 || kind === 3) {
    const dusk = kind === 0
    const colors = dusk
      ? ['#e0a568', '#945f5e', '#6d505b', '#384c57', '#172e3e']
      : ['#95b19a', '#78998a', '#4e817b', '#29616b', '#143d52']
    wash(dusk ? '#b85d47' : '#4d819e', dusk ? '#ffe5b0' : '#fff5c9')
    oval(dusk ? 433 : 166, dusk ? 168 : 131, 46, 46, '#ffefbf')
    for (let j = 0; j < 5; j++) {
      const points = [[0, 480]]
      for (let x = 0; x <= 640; x += 2) {
        const y =
          210 +
          j * 49 +
          32 * Math.sin(x * 0.012 + j * 1.6) +
          21 * Math.cos(x * 0.022 - j * 2.04) +
          12 * Math.cos(x * 0.035 + j * 1.862)
        points.push([x, y + (rnd() - 0.5) * (4 + j * 4)])
      }
      shape(colors[j], ...points, [640, 480])
    }
    for (let i = 0; i < 14; i++) {
      const x = 640 * rnd(),
        h = (x < 155 || x > 510 ? 129 : 44) * (rnd() + 0.354)
      for (let j = 0; j < 6; j++) {
        const w = h * (0.058 + j * 0.016),
          y = 478 - h + j * 0.139 * h
        shape(colors[4], [x, y], [x - w, y + h * 0.311], [x + w, y + h * 0.311])
      }
      rect(x - 1, 478 - h * 0.36, 2, h * 0.39, colors[4])
    }
  } else if (kind === 1) {
    wash('#6d8477', '#a3ab94')
    shape('#8b5940', [0, 306], [640, 219], [640, 480], [0, 480])
    shape('#d7b985', [0, 330], [640, 244], [640, 480], [0, 480])
    oval(270, 376, 173, 37, '#865d49', 0.03)
    oval(479, 361, 84, 15, '#997051', 0.114)
    const glaze = g.createLinearGradient(161, 0, 368, 0)
    glaze.addColorStop(0, '#184253')
    glaze.addColorStop(0.56, '#377781')
    glaze.addColorStop(0.73, '#619a94')
    glaze.addColorStop(1, '#244a56')
    g.fillStyle = glaze
    g.beginPath()
    g.moveTo(228, 100)
    g.bezierCurveTo(248, 225, 91, 145, 188, 358)
    g.bezierCurveTo(216, 393, 322, 393, 335, 347)
    g.bezierCurveTo(416, 181, 262, 222, 298, 100)
    g.fill()
    oval(263, 99, 36, 9, '#a9b090')
    oval(263, 100, 31, 6, '#173440')
    for (const [x, y, a] of [
      [393, 308, 0.324],
      [475, 322, -0.411],
      [356, 372, 0.258],
    ]) {
      oval(x - 32, y + 44, 65, 11, '#765f49')
      oval(x, y, 46, 43, '#bd5f29')
      oval(x + 8, y - 8, 38, 35, '#e99238')
      oval(x + 23, y - 24, 9, 6, '#fae799')
      oval(x - 6, y - 46, 6, 15, '#5c3922', a)
      oval(x - 22, y - 51, 19, 7, '#4d6937', -a)
    }
  } else {
    rect(0, 0, 640, 480, '#e7dcc8')
    rect(302, 0, 338, 480, '#c24c35')
    shape('#247d78', [0, 24], [282, 480], [0, 480])
    shape('#273633', [284, 424], [508, -12], [669, 424])
    oval(343, 229, 138, 136, '#e5a642')
    shape('#ece7cd', [343, 104], [463, 305], [222, 305])
    for (let j = 0; j < 8; j++) rect(28, 42 + j * 15, 133, 6, '#233e50')
    oval(344, 244, 42, 42, '#24485b')
  }
  for (let j = 0; j < 3100; j++)
    rect(rnd() * 640, rnd() * 480, 2 + rnd() * 9, rnd() * 6, rnd() < 0.5 ? '#48261510' : '#fff4d318')
}

export function canvasStudy(f, w, id, frame = false) {
  if (frame) f = mounted(f, 0.0975)
  const h = w * 0.75
  if (frame) {
    f.box(0, 0, -0.058, w - 0.017, h - 0.014, 0.079, '#674f3c')
    f.box(0, 0, 0, w + 0.154, h + 0.154, 0.046, 'oak #785740')
    f.box(0, 0, 0.019, w + 0.105, h + 0.105, 0.013, '#eee7d7')
    f.block(0, 0, w + 0.16, 0.075, h * 0.5 + 0.077, 0, -h * 0.5 - 0.077)
  } else f.box(0, 0, 0, w, h, 0.049, '#e4ddcf')
  f.panel(0, 0, 0.027, w, h, 'studio-study-' + id, (g, W, H) => {
    g.scale(W / 640, H / 480)
    if (id >= 4) {
      g.translate(640, 0)
      g.scale(-1, 1)
    }
    artwork(g, id % 4)
    if (id >= 4) {
      g.globalCompositeOperation = 'saturation'
      g.fillStyle = '#a6a6a6'
      g.fillRect(0, 0, 640, 480)
      g.globalCompositeOperation = 'screen'
      g.fillStyle = '#674d2c'
      g.fillRect(0, 0, 640, 480)
    }
  })
}

export function graphicsDisplay(f, w, id) {
  f = mounted(f, 0.018)
  const h = w * 0.5625
  f.box(0, 0, 0, w + 0.028, h + 0.04, 0.036, '#1e2125')
  f.panel(
    0,
    0,
    0.02,
    w,
    h,
    'studio-workspace-' + id,
    (g, W, H) => {
      g.scale(W / 960, H / 540)
      const rect = (x, y, w, h, c) => {
        g.fillStyle = c
        g.fillRect(x, y, w, h)
      }
      rect(0, 0, 960, 540, '#393e44')
      rect(0, 0, 960, 32, '#222629')
      rect(0, 32, 49, 508, '#2a2e32')
      rect(779, 32, 181, 508, '#2a2e32')
      rect(93, 61, 611, 462, '#191d21')
      g.save()
      g.translate(97, 64)
      g.scale(0.93, 0.93)
      g.beginPath()
      g.rect(0, 0, 640, 480)
      g.clip()
      artwork(g, id)
      g.restore()
      const colors = ['#25394d', '#83a292', '#e2ad57', '#be543e', '#e7dac1', '#738794']
      colors.forEach((c, i) => rect(798 + (i % 3) * 47, 62 + Math.floor(i / 3) * 48, 44, 44, c))
      for (let i = 0; i < 10; i++) {
        rect(14, 58 + i * 32, 18, 18, '#a8adaf')
        rect(18, 62 + i * 32, 10, 10, i < 6 ? colors[i] : '#42464b')
      }
      for (let i = 0; i < 5; i++) {
        rect(794, 265 + 46 * i, 153, 41, i === 1 ? '#435d7c' : '#3e444b')
        rect(803, 270 + i * 46, 39, 29, colors[i])
        rect(852, 276 + i * 46, 68, 5, '#959b9f')
      }
    },
    0,
    0,
    true,
  )
}
