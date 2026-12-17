import * as T from 'three'
import { TAU } from './campus.js'

export function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}
export function stroke(g, line, color, width) {
  g.strokeStyle = color
  g.lineWidth = width
  g.beginPath()
  for (const p of line) g.lineTo(...p)
  g.stroke()
}
export function circle(g, x, y, r, color) {
  g.fillStyle = color
  g.beginPath()
  g.arc(x, y, r, 0, TAU)
  g.fill()
}
export function plot(g, x, z, a, w, d, color) {
  g.save()
  g.translate(x, z)
  g.rotate(-a)
  g.fillStyle = color
  g.fillRect(-w / 2, -d / 2, w, d)
  g.restore()
}
export function blur(g, x, y, r, color) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r)
  grad.addColorStop(0, color)
  grad.addColorStop(1, 'rgba(18,35,20,0)')
  circle(g, x, y, r, grad)
}
