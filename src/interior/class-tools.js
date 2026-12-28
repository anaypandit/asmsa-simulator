import { half } from './model.js'
import { ink } from './furniture.js'

export function laptop(f, active) {
  const metal = 'metal #878c8d'
  f.box(0, 0.012, 0, 0.345, 0.024, 0.242, metal)
  f.box(0, 0.025, -0.033, 0.322, 0.007, 0.139, ink)
  for (let i = 0; i < 5; i++) f.box(0, 0.03, -0.089 + i * 0.026, 0.317, 0.003, 0.02, '#495057')
  f.box(0, 0.025, 0.085, 0.109, 0.002, 0.062, '#64686a')
  f.box(0, 0.118, -0.13, 0.349, 0.209, 0.014, metal, 0, -0.164)
  f.box(0, 0.119, -0.122, 0.333, 0.19, 0.006, '#19212a', 0, -0.164)
  if (active)
    f.panel(
      0,
      0.12,
      -0.116,
      0.325,
      0.181,
      'notebook-screen',
      (g, w, h) => {
        g.scale(w / 320, h / 180)
        const rect = (x, y, W, H, c) => {
          g.fillStyle = c
          g.fillRect(x, y, W, H)
        }
        rect(0, 0, 320, 180, '#d6dce0')
        rect(0, 0, 320, 16, '#466f90')
        rect(0, 17, 40, 163, '#b5bdc0')
        rect(97, 28, 151, 153, '#f0f3ef')
        rect(111, 47, 63, 5, '#3d5c70')
        for (let i = 0; i < 9; i++) rect(111, 64 + 9 * i, 116 - (i % 4) * 7, 2, '#7e8789')
      },
      0,
      -0.164,
      true,
    )
  f.block(0, 0, 0.355, 0.293, 0.229)
}

export function calculator(f) {
  f.soft(0, 0.011, 0, 0.087, 0.022, 0.185, 'rubber #252632')
  f.soft(0, 0.021, 0, 0.084, 0.008, 0.179, '#444453')
  f.box(0, 0.025, -0.051, 0.07, 0.005, 0.051, '#1d1f25')
  f.box(0, 0.028, -0.051, 0.063, 0.002, 0.045, '#a9b59e')
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 8; j++) {
      const c =
        j === 0 ? '#8092ad' : i === 4 ? '#434357' : i === 0 ? '#363640' : j < 3 ? '#91909d' : '#d1d1d8'
      f.soft((i - 2) * 0.015, 0.026, 0.078 - j * 0.0138, 0.011, 0.005, 0.009, c)
    }
}

export function paperPad(f, pencil = false) {
  f.box(0, 0.004, 0, 0.214, 0.008, 0.275, '#eee9e2')
  f.box(0.002, 0.009, 0, 0.218, 0.002, 0.277, '#fffefb', 0.039)
  f.panel(
    0,
    0.011,
    0,
    0.21,
    0.273,
    'math-pad',
    (g, W, H) => {
      g.scale(W / 220, H / 280)
      g.fillStyle = '#fffefc'
      g.fillRect(0, 0, 220, 280)
      g.fillStyle = '#b9c7d7'
      for (let i = 0; i < 26; i++) g.fillRect(0, 29 + i * 9.5, 220, 0.84)
      g.fillStyle = '#dfa7a5'
      g.fillRect(20, 0, 1, 280)
      g.fillStyle = '#494957'
      g.font = 'italic 11px cursive'
      g.fillText('Right triangles', 28, 19)
      g.fillText('x² + 6² = 10²', 28, 48)
      g.fillText('x² = 100 − 36', 28, 66)
      g.fillText('x = 8', 28, 85)
      g.fillText('tan θ = 6 / 8', 28, 114)
      g.beginPath()
      g.moveTo(123, 84)
      g.lineTo(203, 84)
      g.lineTo(203, 24)
      g.closePath()
      g.strokeStyle = '#67697a'
      g.stroke()
      g.fillText('8', 155, 96)
      g.fillText('6', 207, 58)
      g.fillText('10', 147, 51)
      g.fillText('θ', 138, 81)
    },
    0,
    -half,
  )
  if (pencil) {
    const g = f.at(-0.014, 0.017, 0.481)
    g.rod([0, 0.016, -0.083], [0, 0.016, 0.073], 0.008, '#f2bc3c')
    g.rod([0, 0.016, 0.057], [0, 0.016, 0.077], 0.009, ink)
    g.rod([0, 0.016, 0.077], [0, 0.016, 0.087], 0.008, '#cb8075')
    g.rod([0, 0.016, -0.088], [0, 0.016, -0.082], 0.004, ink)
  }
}

export function pencilRoll(f) {
  const canvas = 'fabric #a19f86'
  for (const k of [-1, 1]) {
    f.rounded(0, 0.013, 0.042 * k, 0.191, 0.026, 0.083, canvas)
    f.soft(0, 0.025, 0.042 * k, 0.174, 0.008, 0.07, 'fabric #65655d')
    for (let j = -1; j <= 1; j++) {
      const q = f.at(0, 0.043 * k + j * 0.019, j * 0.022)
      q.rod([-0.079, 0.034, 0], [0.077, 0.034, 0], 0.011, ['#5f9ab5', '#324a30', '#747399'][j + 1])
      q.rod([-0.073, 0.034, 0], [-0.039, 0.034, 0], 0.012, '#d4d2c6')
    }
    f.box(0.011, 0.04, 0.043 * k, 0.044, 0.004, 0.072, canvas)
  }
}

export function phone(q) {
  q.soft(0, 0.006, 0, 0.079, 0.012, 0.153, '#2a2a37')
  q.soft(0, 0.012, 0, 0.073, 0.004, 0.147, 'metal #8b96ae')
  q.soft(0.018, 0.016, -0.045, 0.029, 0.005, 0.038, '#414252')
  for (const x of [0.011, 0.024]) q.cyl(x, 0.019, -0.046, 0.011, 0.003, ink)
}

export function bottle(q, tall = false) {
  const lid = tall ? '#d94e71' : '#de3645'
  const h = tall ? 0.222 : 0.157
  q.cyl(0, h / 2, 0, 0.091, h, tall ? '#e9b4c9' : '#138e80')
  q.cyl(0, 0.009, 0, 0.094, 0.015, ink)
  q.cyl(0, h + 0.003, 0, 0.098, 0.017, lid)
  if (tall) {
    q.cyl(0, h + 0.023, 0, 0.083, 0.033, '#edd8df')
    q.rod([0, h + 0.032, 0], [0.039, h + 0.045, 0], 0.012, lid)
    q.rod([0.039, h + 0.045, 0], [0.066, h + 0.045, 0], 0.012, lid)
    q.rod([0.066, h + 0.045, 0], [0.036, h + 0.009, 0], 0.012, lid)
  } else q.rod([0, h + 0.001, 0], [0.008, h + 0.095, 0], 0.007, '#a0d6ce')
  q.block(0, 0, 0.094, 0.094, h + 0.045)
}
