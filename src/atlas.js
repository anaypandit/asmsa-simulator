import { sites, clamp } from './campus.js'
import { maps, full } from './maps.js'

const $ = (id) => document.getElementById(id)
const height = (width) => (width * 960) / 1320

// One viewport for the bitmap, route line, accessible buttons and inverse
// mapping of dropped pins. Leader lines make close neighbors distinguishable.
export function campusAtlas(p, getLine, select) {
  const el = $('atlas'),
    tools = $('atlasTools')
  const center = { ...full },
    fingers = new Map()
  const offsets = [[0, 0]]
  for (const r of [7, 13, 19, 26, 33, 40]) {
    for (const a of [Math.PI, 0, -Math.PI / 2, Math.PI / 2, -2.35, -0.785, 2.35, 0.785])
      offsets.push([Math.cos(a) * r, Math.sin(a) * r])
  }
  const lines = sites.map(() => {
    const mark = document.createElement('i')
    $('pinLines').append(mark)
    return mark
  })
  function draw() {
    if (!$('map').open) return
    const w = el.clientWidth,
      h = el.clientHeight,
      unit = w / center.width
    if (!w) return
    center.x = clamp(center.x, -208 + center.width * 0.5, 208 - center.width * 0.5)
    center.z = clamp(center.z, -144 + height(center.width) * 0.5, 144 - height(center.width) * 0.5)
    maps(el, p, getLine(), 'atlas', 1, center)
    const buttons = $('pins').children
    const hits = [],
      radius = w < 406 ? 13 : 15
    const left = tools.offsetLeft + tools.offsetWidth + radius,
      bottom = tools.offsetTop - radius
    for (const s of sites) {
      const pin = buttons[s.id],
        lead = lines[s.id]
      const X = w * 0.5 + (s.tx - center.x) * unit,
        Y = h * 0.5 + (s.tz - center.z) * unit
      const offset = offsets.find(([dx, dy]) => {
        const x = X + dx,
          y = Y + dy
        return (
          x >= radius &&
          x <= w - radius &&
          y >= radius &&
          y <= h - radius &&
          !(x < left && y > bottom) &&
          !(x > w - 40 && y < 35) &&
          !hits.some(([u, v]) => Math.hypot(x - u, y - v) < radius * 2 + 1)
        )
      })
      pin.hidden = lead.hidden = !offset || X < 0 || X > w || Y < 0 || Y > h
      if (pin.hidden) continue
      const [dx, dy] = offset
      hits.push([X + dx, Y + dy])
      pin.style.left = X + dx + 'px'
      pin.style.top = Y + dy + 'px'
      lead.hidden = Math.hypot(dx, dy) < radius * 0.88
      if (!lead.hidden) {
        lead.style.left = X + 'px'
        lead.style.top = Y + 'px'
        lead.style.width = Math.hypot(dx, dy) + 'px'
        lead.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)'
      }
    }
    $('atlasIn').disabled = center.width <= 69
    $('atlasOut').disabled = center.width >= full.width
    el.classList.toggle('zoomed', center.width < full.width)
  }
  function reset() {
    Object.assign(center, full)
    fingers.clear()
    draw()
  }
  function reveal(s) {
    if (center.width === full.width) return
    const x = s.tx ?? s.x,
      z = s.tz ?? s.z
    if (
      Math.abs(x - center.x) > 0.4 * center.width ||
      Math.abs(z - center.z) > 0.37 * height(center.width)
    ) {
      center.x = x
      center.z = z
    }
  }
  function zoom(factor, x = 0, y = 0) {
    const old = center.width
    center.width = clamp(old * factor, 69, full.width)
    if (center.width === full.width) Object.assign(center, full)
    else {
      center.x += (old - center.width) * x
      center.z += (old - center.width) * y
    }
    draw()
  }
  function location(clientX, clientY) {
    const r = el.getBoundingClientRect()
    return [(clientX - r.left - r.width / 2) / r.width, (clientY - r.top - r.height / 2) / r.width]
  }
  el.onkeydown = (e) => {
    const dx = (e.code === 'ArrowRight') - (e.code === 'ArrowLeft')
    const dz = (e.code === 'ArrowDown') - (e.code === 'ArrowUp')
    if (dx || dz) {
      center.x += dx * center.width * 0.083
      center.z += dz * center.width * 0.083
      draw()
    } else if (['Equal', 'NumpadAdd'].includes(e.code)) zoom(0.75)
    else if (['Minus', 'NumpadSubtract'].includes(e.code)) zoom(1 / 0.75)
    else if (e.code === 'Home') reset()
    else if (e.code === 'Enter') select(center.x, center.z)
    else return
    e.preventDefault()
  }
  el.addEventListener(
    'wheel',
    (e) => {
      if (e.metaKey || e.ctrlKey) return
      if (e.deltaY > 0 && center.width === full.width) return
      e.preventDefault()
      zoom(
        Math.exp(clamp(e.deltaY * (e.deltaMode ? 0.07 : 0.0022), -0.61, 0.61)),
        ...location(e.clientX, e.clientY),
      )
    },
    { passive: false },
  )
  el.onpointerdown = (e) => {
    if (e.button) return
    el.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, initialX: e.clientX, initialY: e.clientY })
    if (fingers.size > 1) for (const q of fingers.values()) q.drag = true
  }
  el.onpointermove = (e) => {
    const q = fingers.get(e.pointerId)
    if (!q) return
    if (Math.hypot(e.clientX - q.initialX, e.clientY - q.initialY) > 4) q.drag = true
    if (!q.drag) return
    const two = fingers.size > 1
    const unit = (center.width / el.clientWidth) * (two ? 0.5 : 1)
    center.x -= (e.clientX - q.x) * unit
    center.z -= (e.clientY - q.y) * unit
    if (two) {
      const other = [...fingers.values()].find((v) => v !== q)
      const before = Math.hypot(other.x - q.x, other.y - q.y),
        after = Math.hypot(other.x - e.clientX, other.y - e.clientY)
      if (before > 12 && after > 12)
        zoom(before / after, ...location((other.x + e.clientX) / 2, (other.y + e.clientY) / 2))
    } else draw()
    q.x = e.clientX
    q.y = e.clientY
  }
  el.onpointerup = (e) => {
    const q = fingers.get(e.pointerId)
    fingers.delete(e.pointerId)
    if (q && !q.drag) {
      const [dx, dz] = location(e.clientX, e.clientY)
      select(center.x + dx * center.width, center.z + dz * center.width)
    }
  }
  el.onlostpointercapture = el.onpointercancel = (e) => fingers.delete(e.pointerId)
  $('atlasIn').onclick = () => zoom(0.676)
  $('atlasOut').onclick = () => zoom(1 / 0.676)
  $('atlasFit').onclick = reset
  new ResizeObserver(draw).observe(el)
  return { draw, reset, reveal }
}
