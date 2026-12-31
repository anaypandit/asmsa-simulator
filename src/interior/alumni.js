// The alumni wall in Harris Architecture A100, photo 4. Positions are
// estimated in the first-floor frame using the west partition plane.
// The acrylic headings are legible. The profile sheets use original
// vignettes and rule marks, without identifying individual graduates.
import { half, seed } from './model.js'
const silver = 'metal #c1bfb2'
const edge = 'glass #c5d3d1'

function plate(f, w, h) {
  f.box(0, 0, 0.032, w, h, 0.009, edge)
  for (const s of [-1, 1]) {
    f.box(s * (w / 2 - 0.002), 0, 0.033, 0.004, h, 0.009, 'metal #abbab9')
    f.box(0, s * (h / 2 - 0.002), 0.033, w, 0.004, 0.009, s > 0 ? '#f7f7eb' : 'metal #858b8b')
    for (const t of [-1, 1]) {
      const x = s * (w / 2 - 0.026),
        y = t * (h / 2 - 0.022)
      f.rod([x, y, -0.002], [x, y, 0.044], 0.013, silver)
      f.rod([x, y, 0.044], [x, y, 0.049], 0.017, 'metal #e8e7dc')
    }
  }
}
function heading(q, w, h, name) {
  plate(q, w, h)
  const letters = (g, W, H) => {
    g.font = 'bold ' + Math.round(H * 0.59) + 'px Georgia,serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const colors = g.createLinearGradient(0, 0, 0, H)
    for (const [t, c] of [
      [0, '#fffeed'],
      [0.34, '#fcfbf6'],
      [0.55, '#bea990'],
      [0.73, '#fffef7'],
      [1, '#827c72'],
    ])
      colors.addColorStop(t, c)
    g.fillStyle = colors
    g.shadowColor = '#221a14ad'
    g.shadowOffsetY = H * 0.023
    g.shadowOffsetX = -H * 0.015
    g.shadowBlur = H * 0.035
    g.fillText(name, W / 2, H * 0.535, W * 0.917)
  }
  letters.pixels = 960
  q.panel(0, 0, 0.041, w, h, name, letters)
}
function vignette(i) {
  return (g, w, h) => {
    const rnd = seed('academic-profile-' + i)
    g.scale(w / 360, h / 286)
    g.fillStyle = '#f6f6ef'
    g.fillRect(0, 0, 360, 286)
    const texture = g.createLinearGradient(0, 0, 345, 276)
    texture.addColorStop(0, '#24365a')
    texture.addColorStop(1, '#829bbb')
    g.fillStyle = texture
    g.fillRect(0, 0, 360, 41)
    g.fillStyle = '#d3b57c'
    g.fillRect(0, 42, 360, 3)
    g.fillStyle = '#eef5f5'
    g.font = 'bold 15px Georgia, serif'
    g.fillText('ASMSA', 14, 26)
    g.font = '11px Georgia, serif'
    g.fillText('Dolphin Echoes', 261, 25)
    const sx = i === 5 || i === 7 ? 231 : 13
    const backdrop = g.createLinearGradient(sx, 55, sx + 109, 173)
    backdrop.addColorStop(0, ['#9d998d', '#938072', '#b1bdc2', '#c3c6c2', '#a99d8d'][i % 5])
    backdrop.addColorStop(1, '#495562')
    g.fillStyle = backdrop
    g.fillRect(sx, 54, 113, 133)
    g.save()
    g.beginPath()
    g.rect(sx, 54, 113, 133)
    g.clip()
    const oval = (x, y, a, b, color, tilt = 0) => {
      g.fillStyle = color
      g.beginPath()
      g.ellipse(sx + x, y, a, b, tilt, 0, 2 * Math.PI)
      g.fill()
    }
    const t = (rnd() - 0.5) * 0.2
    oval(56, 115, 31, 44, '#403632', t)
    oval(54, 190, 62, 48, ['#323947', '#3a414a', '#6d4b47', '#344c5b'][i % 4], t)
    oval(56, 108, 24, 32, ['#bb8970', '#d9b29b', '#aa745a', '#d7a485', '#b27a60'][i % 5], t)
    oval(50, 86, 28, 11, '#463933', -0.36 + t)
    g.restore()
    for (let j = 0; j < 20; j++) {
      const wide = j > 12,
        x = wide || sx > 100 ? 14 : 139,
        span = wide ? 331 : 205
      g.fillStyle = j === 0 ? '#1c3061' : '#777275'
      g.fillRect(
        x,
        59 + j * 10.7,
        (j === 0 ? 0.66 : j % 6 === 5 ? 0.47 : 0.92 + rnd() * 0.074) * span,
        j === 0 ? 5 : 1.47,
      )
    }
    g.fillStyle = '#314263'
    g.fillRect(0, 277, 360, 9)
  }
}

export function alumniHall(f) {
  const wall = (z, y) => f.at(-6.566, z, half, y)
  heading(wall(5.625, 2.608), 1.563, 0.327, 'Dolphin Echoes')
  heading(wall(5.397, 2.309), 1.1, 0.215, 'ASMSA Alumni')
  const plaques = [
    [7.644, 2.513],
    [7.01, 2.43],
    [6.391, 2.18],
    [5.768, 1.93],
    [5.171, 1.916],
    [4.467, 2.153],
    [7.292, 1.954],
    [6.644, 1.661],
    [6.008, 1.418],
    [5.343, 1.394],
  ]
  for (const [i, [z, h]] of plaques.entries()) {
    const q = wall(z, h)
    plate(q, 0.48, 0.385)
    q.box(0, 0, 0.025, 0.394, 0.318, 0.004, '#dddcd7')
    q.panel(0, 0, 0.028, 0.39, 0.312, 'alumni-' + i, vignette(i))
  }
}

// A short paraphrase of ASMSA’s educational mission. Preserve the dark
// blue carrier and gold heading, but not the wording on the original.
function mission(g, w, h) {
  const light = g.createLinearGradient(0, 0, w, 0.85 * h)
  light.addColorStop(0, '#141e44')
  light.addColorStop(0.46, '#242b4f')
  light.addColorStop(0.52, '#303961')
  light.addColorStop(1, '#1f2844')
  g.fillStyle = light
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#f5bd67'
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  g.font = 'bold ' + Math.round(w * 0.135) + 'px Arial,sans-serif'
  g.fillText('ASMSA', w / 2, h * 0.076)
  g.fillText('MISSION', w / 2, h * 0.148)
  const lines = [
    'ASMSA brings students',
    'and educators together',
    'from across Arkansas',
    'to study mathematics,',
    'the sciences and the arts.',
    '',
    'Through residential',
    'and distance learning,',
    'the school offers',
    'advanced courses and',
    'opportunities to explore',
    'new ideas, create and',
    'conduct research.',
  ]
  g.fillStyle = '#f7f4e9'
  g.font = 'italic ' + Math.round(w * 0.072) + 'px Georgia,serif'
  lines.forEach((line, i) => g.fillText(line, w / 2, h * (0.234 + i * 0.054), w * 0.906))
}
mission.pixels = 920
export function missionSign(f) {
  const q = f.at(0.28, 10.81, Math.PI)
  q.block(0, 0, 0.772, 0.034, 2.14, 0, 0.211)
  q.box(0, 1.174, 0, 0.759, 1.909, 0.017, '#101931')
  q.panel(0, 1.174, 0.01, 0.75, 1.9, 'academic-mission', mission)
  for (const sign of [-1, 1]) {
    q.rod([sign * 0.301, 2.107, 0], [sign * 0.301, 2.273, 0], 0.004, silver)
    q.box(sign * 0.301, 2.264, -0.109, 0.022, 0.029, 0.226, 'metal #554d41')
    q.box(0, 1.174 + sign * 0.954, 0, 0.772, 0.012, 0.026, 'metal #45423a')
  }
}
