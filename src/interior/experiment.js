import { icon } from '../icons.js'
import { span, trackSample } from './cart-motion.js'

// Temporary inspection camera. The real player, walking rig and room
// remain untouched, including on a WebGL loss while the dialog is open.
export function cartExperiment($, state, prefs, dialog, view, fallback) {
  const modal = $('cartLab'),
    diagram = $('cartDiagram'),
    toggle = $('cartChart')
  const seek = $('cartSeek'),
    speed = $('cartSpeed'),
    play = $('cartPlay')
  const panel = $('cartPanel')
  let scene,
    camera,
    focus,
    playing = false,
    rate = 1,
    graph,
    dirty
  let numbers
  const write = (id, v) => {
    const node = $(id)
    if (node.textContent !== v) node.textContent = v
  }
  function running(on) {
    playing = on
    play.innerHTML = icon(on ? 'pause' : 'play')
    play.title = on ? 'Pause' : 'Play'
    play.setAttribute('aria-label', play.title + ' cart')
    dirty = true
  }
  function presentation(next) {
    graph = prefs.flat || next
    toggle.hidden = !!prefs.flat
    toggle.setAttribute('aria-pressed', String(graph))
    diagram.hidden = !graph
    modal.classList.toggle('plots', graph)
    dirty = true
  }
  function slower(slow) {
    rate = slow ? 0.25 : 1
    speed.textContent = slow ? '¼×' : '1×'
    speed.setAttribute('aria-label', slow ? 'Return to full speed' : 'Slow to quarter speed')
  }
  function measure() {
    if (!modal.open) return
    const top = modal.querySelector('.cartTop').getBoundingClientRect().bottom
    const bottom = panel.getBoundingClientRect().top
    camera.center = 0.5 - (bottom + top) / (2 * modal.clientHeight)
    dirty = true
  }
  function show(a) {
    if (modal.open || a !== state.indoor) return
    focus = document.activeElement
    camera = { at: 0, center: 0 }
    scene = { ...state, indoor: { ...a, eyeMode: true, experiment: camera } }
    document.body.classList.add('inspectingCart')
    numbers = ''
    slower(false)
    presentation(false)
    running(!prefs.reduced)
    dialog('cartLab')
    measure()
    tick(0)
  }
  const read = (value, u) => (Math.round(1000 * value) / 1000).toFixed(3).replace('-', '−') + ' ' + u
  function tick(dt) {
    if (!scene || scene.indoor.model !== state.indoor?.model || state.mode !== 'play') {
      modal.close()
      return
    }
    if (prefs.flat && !graph) presentation(true)
    if (!dirty && !playing) return
    dirty = false
    if (playing) camera.at = (camera.at + rate * dt) % span
    const at = playing ? camera.at : Math.round(camera.at * 100) / 100
    const sample = trackSample(at)
    const label = at.toFixed(2)
    if (numbers !== label) {
      numbers = label
      const atTick = trackSample(Number(label))
      const x = read(atTick.x, 'm'),
        v = read(atTick.v, 'm/s'),
        F = read(atTick.force, 'N')
      write('cartPosition', x)
      write('cartVelocity', v)
      write('cartForce', F)
      write('cartTime', label + ' s')
      seek.value = label
      seek.setAttribute(
        'aria-valuetext',
        label + ' seconds, position ' + x + ', velocity ' + v + ', net force ' + F,
      )
    }
    if (graph) diagramFrame(diagram, at, sample)
    else {
      try {
        view().render(scene, dt, at)
      } catch (e) {
        console.warn('Showing the cart diagram', e)
        fallback()
        presentation(true)
      }
    }
  }
  play.onclick = () => running(!playing)
  toggle.onclick = () => {
    presentation(!graph)
    measure()
  }
  speed.onclick = () => slower(rate === 1)
  seek.oninput = () => {
    if (playing) running(false)
    camera.at = seek.valueAsNumber
    dirty = true
  }
  seek.onpointerdown = () => {
    if (playing) running(false)
  }
  modal.addEventListener('keydown', (e) => {
    if (e.code === 'KeyE' && !e.repeat) modal.close()
    if (e.code === 'Space' && e.target === seek) {
      e.preventDefault()
      if (!e.repeat) running(!playing)
    }
  })
  modal.addEventListener('close', () => {
    document.body.classList.remove('inspectingCart')
    scene = camera = null
    if (state.mode === 'play' && state.indoor) {
      const target =
        focus?.tagName === 'BUTTON' && focus.getClientRects().length
          ? focus
          : prefs.flat
            ? $('flat')
            : $('world')
      target.focus({ preventScroll: true })
    }
    focus = null
  })
  addEventListener('resize', measure)
  return { show, tick }
}

// A true 2D instrument also works when the renderer is disabled.
// Samples use the exact same equations and scale as the 3D spring rig.
const trace = Array.from({ length: 501 }, (_, i) => trackSample(i / 50))
const channels = [
  ['x', 'Position (m)', '#2459b6', 0.25],
  ['v', 'Velocity (m/s)', '#057661', 0.8],
]
let baseKey, backdrop
function diagramFrame(canvas, t, p) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (w < 1 || h < 1) return
  const scale = Math.min(devicePixelRatio || 1, 2)
  if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
  }
  let g = canvas.getContext('2d')
  g.setTransform(scale, 0, 0, scale, 0, 0)
  g.clearRect(0, 0, w, h)
  const rect = (x, y, W, H, color) => {
    g.fillStyle = color
    g.fillRect(x, y, W, H)
  }
  function line(points, color, width) {
    g.strokeStyle = color
    g.beginPath()
    for (let i = 0; i < points.length; i++) g.lineTo(...points[i])
    g.lineWidth = width
    g.stroke()
  }
  function label(s, x, y, color, align = 'center') {
    g.fillStyle = color
    g.textAlign = align
    g.font = '600 12px system-ui'
    g.fillText(s, x, y)
  }
  function dot(x, y, r, color) {
    g.fillStyle = color
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  const gap = w < 440 ? 16 : 26
  const W = w - 2 * gap
  const bar = Math.min(h * 0.32, 108)
  const center = w / 2 + (p.x * W) / 1.2,
    rail = bar * 0.764,
    d = Math.min(52, W * 0.132, bar * 0.92)
  const ink = '#142435',
    light = '#a7b4bf'
  line(
    [
      [gap, rail],
      [gap + W, rail],
    ],
    ink,
    3,
  )
  for (const side of [-1, 1]) {
    const anchor = w / 2 + side * W * 0.5
    const y = rail - d * 0.227
    rect(anchor - 2, y - 0.125 * d, 4, d * 0.36, ink)
    const pts = [[anchor, y]]
    for (let i = 0; i <= 51; i++) {
      const u = 0.04 + (0.92 * i) / 51
      pts.push([
        anchor + u * (center + side * d * 0.5 - anchor),
        y + Math.sin((2 * Math.PI * i) / 3) * 0.086 * d,
      ])
    }
    pts.push([center + side * d * 0.5, y])
    line(pts, '#65778a', 1.6)
    dot(center + side * d * 0.32, rail - 0.066 * d, 0.081 * d, ink)
  }
  rect(center - 0.5 * d, rail - 0.365 * d, d, d * 0.267, '#ca382c')
  rect(center - 0.44 * d, rail - 0.421 * d, 0.88 * d, d * 0.074, '#ee5645')
  if (bar > 51) label('0', w / 2, rail + 18, '#617387')
  const bottom = h - 25,
    y0 = bar + 14
  if (bottom - y0 < 25) return
  const inset = w < 455 ? 41 : 55
  const width = w - inset * 2
  const height = bottom - y0,
    x = inset + (width * t) / span
  const centerY = y0 + height * 0.5,
    radius = height * 0.426
  const sizeKey = [canvas.width, canvas.height, scale, w, h].join('/')
  // Keep the two plotted traces on a high-resolution, reusable background.
  // Only the locator, cart and two measured samples change on each frame.
  if (baseKey !== sizeKey) {
    backdrop = document.createElement('canvas')
    backdrop.width = canvas.width
    backdrop.height = canvas.height
    const layers = backdrop.getContext('2d')
    layers.setTransform(scale, 0, 0, scale, 0, 0)
    const front = g
    g = layers
    for (let i = 0; i <= span; i++) {
      const xx = inset + (width * i) / span
      rect(xx, centerY - radius, 1, 2 * radius, '#dce3ea')
      if (!(i % 2)) label(i + ' s', xx, bottom + 15, '#516279')
    }
    for (const n of [-1, 0, 1]) rect(inset, centerY + n * radius, width, 1.25, n ? '#dce3ea' : light)
    for (const [key, name, color, a] of channels) {
      const pos = key === 'x'
      const edge = pos ? inset : inset + width
      label(name, edge, y0 - 5, color, pos ? 'left' : 'right')
      for (const n of [-1, 0, 1])
        label(
          String(n * a).replace('-', '−'),
          edge + (pos ? -6 : 6),
          centerY - n * radius + 4,
          color,
          pos ? 'right' : 'left',
        )
      g.setLineDash(pos ? [] : [6, 2])
      line(
        trace.map((pt, i) => [inset + (i / 500) * width, centerY - (radius * pt[key]) / a]),
        color,
        2.2,
      )
      g.setLineDash([])
    }
    g = front
    baseKey = sizeKey
  }
  g.drawImage(backdrop, 0, 0, canvas.width / scale, canvas.height / scale)
  rect(x - 0.75, y0 - 3, 1.5, height + 6, '#8491a1')
  for (const [key, , color, a] of channels) {
    const y = centerY - (radius * p[key]) / a
    dot(x, y, 5.7, 'white')
    dot(x, y, 4, color)
  }
}
