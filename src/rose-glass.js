import { seed } from './interior/model.js'

const signs = [-1, 1]
// Approximate the palette, segmented rim and shield of the round window
// in the dedication photographs. The book and shield are an original
// illustration. The same paint shows in reverse outside.
export function rosette(g, w, h) {
  g.save()
  g.translate(w / 2, h / 2)
  g.scale(w / 2, h / 2)
  const glass = g.createLinearGradient(-0.8, 0.5, 0.7, -0.72)
  for (const [t, color] of [
    [0, '#004636'],
    [0.27, '#078254'],
    [0.58, '#005d4d'],
    [0.83, '#198c75'],
    [1, '#056953'],
  ])
    glass.addColorStop(t, color)
  const gold = '#ffda60'
  const lead = '#0e181d'
  function pane(fill, stroke = lead, width = 0.012) {
    g.closePath()
    g.fillStyle = fill
    g.fill()
    g.strokeStyle = stroke
    g.lineWidth = width
    g.stroke()
  }
  function ring(r, fill) {
    g.beginPath()
    g.arc(0, 0, r, 0, 2 * Math.PI)
    pane(fill)
  }
  ring(0.993, lead)
  ring(0.982, '#123728')
  ring(0.957, glass)
  ring(0.738, '#153e31')
  ring(0.721, '#192849')
  for (let i = 0; i < 20; i++) {
    g.rotate(Math.PI / 10)
    g.beginPath()
    g.moveTo(0, 0)
    g.arc(0, 0, 0.703, 0, Math.PI / 10)
    pane(['#201c41', '#281f41', '#17204a', '#101a37'][i % 4], '#263055', 0.005)
  }
  // The four principal bars divide the surrounding inscription.
  for (let i = 0; i < 4; i++) {
    g.rotate(Math.PI / 2)
    g.fillStyle = lead
    g.fillRect(-0.019, -0.979, 0.038, 0.273)
  }
  // Two gold plumes around a three-part shield, with the horizontal
  // joint visible on both sides. The fine artwork is interpreted.
  for (const sign of signs) {
    g.save()
    g.scale(sign, 1)
    g.beginPath()
    g.moveTo(0.079, 0.625)
    g.bezierCurveTo(0.29, 0.56, 0.45, 0.23, 0.47, -0.047)
    g.quadraticCurveTo(0.484, -0.233, 0.503, -0.313)
    g.bezierCurveTo(0.82, -0.12, 0.68, 0.389, 0.079, 0.625)
    const amber = g.createLinearGradient(0.62, -0.271, 0.32, 0.542)
    amber.addColorStop(0, '#ffed5e')
    amber.addColorStop(0.37, '#edbf17')
    amber.addColorStop(0.7, '#f6c936')
    amber.addColorStop(1, '#e6bb24')
    pane(amber, '#4b3721', 0.014)
    g.save()
    g.clip()
    for (let i = -3; i <= 6; i++) {
      g.beginPath()
      g.moveTo(0.275, 0.07 * i + 0.227)
      g.quadraticCurveTo(0.555, 0.07 * i, 0.689, 0.07 * i - 0.174)
      g.lineWidth = 0.013
      g.strokeStyle = i % 2 ? '#fffca52d' : '#b5651d42'
      g.stroke()
    }
    g.restore()
    g.beginPath()
    g.moveTo(0.05, 0.613)
    g.bezierCurveTo(0.49, 0.341, 0.605, -0.039, 0.495, -0.284)
    g.strokeStyle = '#ffea67'
    g.lineWidth = 0.016
    g.stroke()
    g.fillStyle = lead
    g.fillRect(0.466, -0.009, 0.229, 0.018)
    g.restore()
  }
  g.beginPath()
  g.moveTo(0, -0.583)
  g.quadraticCurveTo(0.167, -0.354, 0.435, -0.332)
  g.quadraticCurveTo(0.416, 0.24, 0, 0.51)
  g.quadraticCurveTo(-0.416, 0.24, -0.435, -0.332)
  g.quadraticCurveTo(-0.167, -0.354, 0, -0.583)
  g.lineJoin = 'round'
  pane(glass, '#07172c', 0.086)
  g.strokeStyle = gold
  g.lineWidth = 0.041
  g.stroke()
  g.save()
  g.clip()
  g.beginPath()
  g.moveTo(0, -0.579)
  g.lineTo(0, -0.058)
  g.lineTo(0.372, 0.205)
  g.moveTo(0, -0.058)
  g.lineTo(-0.372, 0.205)
  g.stroke()
  g.lineWidth = 0.009
  g.strokeStyle = '#e2ad3b'
  // A spiral and a curve on a grid share the two upper panes.
  g.beginPath()
  for (let i = 0; i <= 86; i++) {
    const t = i * 0.173
    const r = 0.153 * Math.exp(-t * 0.126)
    g.lineTo(-0.217 + r * Math.cos(t), -0.165 + 1.34 * r * Math.sin(t))
  }
  g.stroke()
  g.strokeStyle = '#6ecca3'
  g.lineWidth = 0.006
  for (let i = 0; i < 6; i++) {
    g.beginPath()
    g.moveTo(0.065 + i * 0.058, -0.317)
    g.lineTo(0.065 + i * 0.058, -0.042)
    g.moveTo(0.065, -0.32 + i * 0.056)
    g.lineTo(0.355, -0.32 + i * 0.056)
    g.stroke()
  }
  g.lineWidth = 0.014
  g.strokeStyle = '#f1cd47'
  g.beginPath()
  g.moveTo(0.071, -0.308)
  g.quadraticCurveTo(0.237, 0.12, 0.353, -0.18)
  g.stroke()
  g.restore()
  // Open pages in the lower pane.
  g.save()
  g.translate(0, 0.213)
  g.scale(0.558, 0.526)
  for (const s of [1, -1]) {
    g.beginPath()
    g.moveTo(0, 0.298)
    g.quadraticCurveTo(s * 0.142, 0.216, s * 0.252, 0.218)
    g.lineTo(s * 0.32, -0.117)
    g.quadraticCurveTo(s * 0.146, -0.17, 0, -0.021)
    pane(s > 0 ? '#ffd862' : '#eb9b28', '#233464', 0.016)
    g.beginPath()
    g.moveTo(0, 0.221)
    g.quadraticCurveTo(s * 0.078, 0.143, s * 0.224, 0.166)
    g.lineTo(s * 0.292, -0.175)
    g.quadraticCurveTo(s * 0.146, -0.182, 0, -0.039)
    pane(s > 0 ? '#ffeda1' : '#ffe373', '#a96028', 0.006)
  }
  g.restore()
  g.fillStyle = gold
  for (const s of signs) {
    g.save()
    g.translate(0.832 * s, -0.089)
    g.beginPath()
    for (let i = 0; i < 10; i++) {
      const angle = 0.2 * Math.PI * i
      const r = i % 2 ? 0.024 : 0.065
      g.lineTo(r * Math.sin(angle), -r * Math.cos(angle))
    }
    pane(gold, '#82701e', 0.004)
    g.restore()
  }
  // Use the center joints as breaks between words. The lower band
  // runs inward on the left and away from the joint on the right.
  for (const [t, start, end, s] of [
    ['ARKANSAS', -1.208, -0.109, 1],
    ['SCHOOL FOR', 0.096, 1.215, 1],
    ['MATHEMATICS', 1.468, 0.089, -1],
    ['SCIENCES • ARTS', -0.085, -1.472, -1],
  ]) {
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const advance = (856 * Math.abs(end - start)) / (t.length - 1)
    for (const [i, c] of Array.from(t).entries()) {
      g.save()
      g.rotate(start + ((end - start) * i) / (t.length - 1))
      g.translate(0, -s * 0.843)
      g.scale(0.001, 0.001)
      g.font = 'bold ' + (s > 0 ? 146 : 137) + 'px Georgia, serif'
      g.strokeStyle = '#493314'
      g.lineWidth = 11
      g.strokeText(c, 0, 0, advance * 0.974)
      g.fillStyle = gold
      g.fillText(c, 0, 0, advance * 0.974)
      g.restore()
    }
  }
  const gleam = g.createRadialGradient(0.433, -0.653, 0.02, 0.42, -0.64, 0.67)
  gleam.addColorStop(0, 'rgba(206,247,205,.218)')
  gleam.addColorStop(0.52, 'rgba(96,225,154,.062)')
  gleam.addColorStop(1, 'rgba(120,212,160,0)')
  ring(0.959, gleam)
  // Mottling follows thin, irregular ripples in the glass. Vary
  // their direction across the disc and keep the perimeter sharp.
  const random = seed('lead')
  g.beginPath()
  g.arc(0, 0, 0.95, 0, 2 * Math.PI)
  g.clip()
  for (let j = 0; j < 2760; j++) {
    const t = random() * Math.PI * 2,
      r = Math.sqrt(random()),
      u = Math.cos(t) * r,
      v = Math.sin(t) * r
    const length = 0.009 + 0.113 * random() ** 3
    const direction = 0.92 + 0.89 * Math.sin(11 * u + 4 * v) + 1.39 * Math.sin(13 * v - 7 * u)
    const x = length * Math.cos(direction),
      y = length * Math.sin(direction)
    g.lineWidth = 0.002 + 0.013 * random() ** 2
    for (const sign of signs) {
      const d = sign * g.lineWidth * 0.56
      g.strokeStyle = sign > 0 ? 'rgba(255,255,241,.123)' : 'rgba(3,15,35,.179)'
      g.beginPath()
      g.moveTo(u + d, v)
      g.quadraticCurveTo(u + d + x * 0.51 + y * 0.33, v + y * 0.51 - x * 0.33, u + d + x, v + y)
      g.stroke()
    }
  }
  g.restore()
}

rosette.pixels = 768
