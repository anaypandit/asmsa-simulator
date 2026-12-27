import { projection, pickRoom, planAnchor } from './map.js'
import { icon } from '../icons.js'

// Compensate for the actual pointer location when both the pinch
// centroid and the separation change. Both coordinates are in CSS pixels.
export function changeScale(width, height, floor, focus, factor, from, to = from) {
  const now = projection(width, height, floor, 'plan', null, focus)
  const fixed = now.local(from.x, from.y)
  const zoom = Math.min(12, Math.max(1, focus.zoom * factor))
  const scale = (now.scale * zoom) / focus.zoom
  const x = fixed.x + (width / 2 - to.x) / scale,
    z = fixed.z + (height / 2 - to.y) / scale
  const next = projection(width, height, floor, 'plan', null, { zoom, x, z })
  return { zoom, x: next.cx, z: next.cz }
}

export function planControls($, draw, choose) {
  const canvas = $('floorCanvas')
  const pointers = new Map()
  let floor,
    focus,
    room,
    start,
    dragging = false

  function setZoom(q) {
    focus = q
    $('planOut').disabled = q.zoom <= 1
    $('planIn').disabled = q.zoom >= 12
    canvas.classList.toggle('canPan', q.zoom > 1)
  }
  function fit() {
    setZoom({ zoom: 1, x: floor.x, z: floor.z })
  }
  function reset(next) {
    floor = next
    pointers.clear()
    fit()
  }
  function zoom(factor) {
    if (!floor) return
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    const a = projection(width, height, floor, 'plan', null, focus)
    const center = { x: width / 2, y: height / 2 }
    let anchor = center
    if (room && focus.zoom === 1 && factor > 1) {
      const [x, y] = a.point(room.x, room.z)
      anchor = { x, y }
    }
    setZoom(changeScale(width, height, floor, focus, factor, anchor, center))
    draw()
  }
  function reveal(selected, fromList) {
    room = planAnchor(selected)
    if (fromList && focus.zoom > 1) setZoom({ ...focus, x: room.x, z: room.z })
  }
  function expand(on) {
    $('levelGuide').classList.toggle('largePlan', on)
    const btn = $('planExpand')
    btn.setAttribute('aria-pressed', on)
    btn.title = on ? 'Show room list' : 'Expand floor plan'
    btn.setAttribute('aria-label', btn.title)
    btn.innerHTML = icon(on ? 'collapse' : 'expand')
    if (floor) draw()
  }
  $('planExpand').onclick = () => expand(!$('levelGuide').classList.contains('largePlan'))
  $('planIn').onclick = () => zoom(1.65)
  $('planOut').onclick = () => zoom(1 / 1.65)
  $('planFit').onclick = () => {
    fit()
    draw()
  }
  canvas.onkeydown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === '+' || e.key === '=') zoom(1.65)
    else if (e.key === '-') zoom(1 / 1.65)
    else if (e.key === '0' || e.key === 'Home') {
      fit()
      draw()
    } else if (e.key === 'Enter') expand(!$('levelGuide').classList.contains('largePlan'))
    else if (e.key.startsWith('Arrow')) {
      const center = { x: canvas.clientWidth / 2, y: canvas.clientHeight / 2 }
      const amount = e.shiftKey ? 95 : 43
      const dx = (Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')) * amount
      const dy = (Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')) * amount
      setZoom(
        changeScale(canvas.clientWidth, canvas.clientHeight, floor, focus, 1, center, {
          x: center.x - dx,
          y: center.y - dy,
        }),
      )
      draw()
    } else return
    e.preventDefault()
    e.stopPropagation()
  }
  const position = (e) => {
    const rect = canvas.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!floor) return
      const delta = e.deltaY * (e.deltaMode === 1 ? 14 : e.deltaMode === 2 ? canvas.clientHeight : 1)
      const factor = Math.exp(-Math.max(-420, Math.min(420, delta)) * (e.ctrlKey ? 0.014 : 0.003))
      const a = position(e)
      setZoom(changeScale(canvas.clientWidth, canvas.clientHeight, floor, focus, factor, a))
      draw()
      e.preventDefault()
      e.stopPropagation()
    },
    { passive: false },
  )
  function anchor() {
    const [a, b] = pointers.values()
    if (!b) return { ...a, d: 1 }
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(8, Math.hypot(a.x - b.x, a.y - b.y)) }
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || pointers.size >= 2) return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, position(e))
    if (pointers.size === 1) {
      start = anchor()
      dragging = false
    } else dragging = true
  }
  canvas.onpointermove = (e) => {
    if (!pointers.has(e.pointerId)) return
    const a = anchor()
    const q = position(e)
    if (!dragging && Math.hypot(q.x - start.x, q.y - start.y) < 5) return
    dragging = true
    canvas.classList.add('movingPlan')
    pointers.set(e.pointerId, q)
    const b = anchor()
    setZoom(changeScale(canvas.clientWidth, canvas.clientHeight, floor, focus, b.d / a.d, a, b))
    draw()
  }
  canvas.onpointerup =
    canvas.onpointercancel =
    canvas.onlostpointercapture =
      (e) => {
        if (!pointers.delete(e.pointerId)) return
        if (!pointers.size) canvas.classList.remove('movingPlan')
        if (!dragging && e.type === 'pointerup') {
          const hit = pickRoom(canvas, floor, e.clientX, e.clientY, focus)
          if (hit) choose(hit, true)
        }
      }
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(draw).observe(canvas)
  return {
    get focus() {
      return focus
    },
    reset,
    expand,
    reveal,
  }
}
