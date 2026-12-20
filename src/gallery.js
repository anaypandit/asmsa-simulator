import { previews } from './preview-data.js'
import { localTime } from './sun.js'
import { nextLight } from './daylight.js'
import { viewpoints } from './viewpoints.js'
import { viewpointLink } from './links.js'
import { sites, clamp, blocked } from './campus.js'
import { icon } from './icons.js'

const $ = (id) => document.getElementById(id)
const maxScale = 4
export function createGallery({ state, prefs, mode, arrive, resize, notice }) {
  const frame = $('photoFrame'),
    slot = $('photoStage')
  let back = 'title',
    shot = viewpoints[0],
    copied,
    focus
  const crop = (state.photoCrop = { scale: 1, u: 0.5, v: 0.5 })
  const pointers = new Map()
  function fit() {
    if (state.mode !== 'photo') return
    // A fixed, unstretched film gate. Preserve the full frame at any
    // screen ratio, even when browser text zoom changes the caption size.
    const box = slot.getBoundingClientRect()
    const [w, h] = shot.lens
    const width = Math.max(1, Math.min(box.width, (w * box.height) / h)),
      height = (width * h) / w
    const root = document.body.style
    root.setProperty('--photo-x', box.x + (box.width - width) / 2 + 'px')
    root.setProperty('--photo-y', box.y + (box.height - height) / 2 + 'px')
    root.setProperty('--photo-w', width + 'px')
    root.setProperty('--photo-h', height + 'px')
    resize()
  }
  if (typeof ResizeObserver === 'function') new ResizeObserver(fit).observe(slot)
  function position(scale = 1, u = 0.5, v = 0.5) {
    const m = 0.5 / scale
    Object.assign(crop, { scale, u: clamp(u, m, 1 - m), v: clamp(v, m, 1 - m) })
    frame.classList.toggle('magnified', scale > 1)
    $('photoOut').disabled = scale <= 1
    $('photoIn').disabled = scale >= maxScale
    $('photoFit').textContent = Math.round(scale * 10) / 10 + '×'
  }
  function zoom(factor, x = 0, y = 0) {
    if (prefs.flat) return
    const next = clamp(crop.scale * factor, 1, maxScale)
    const d = 1 / crop.scale - 1 / next
    position(next, crop.u + x * d, crop.v + y * d)
  }
  function pan(dx, dy) {
    if (prefs.flat || crop.scale === 1) return
    position(crop.scale, crop.u - dx / crop.scale, crop.v - dy / crop.scale)
  }
  function exposure(value) {
    state.photoLight = value
    const photo = value === 'Photo'
    const label = photo ? localTime(new Date(shot.captured)).label : value
    const description = photo ? 'Estimated light at photo time, ' + label : 'Lighting is ' + label
    $('photoLight').innerHTML = icon(photo ? 'Local' : value) + '<span>' + label + '</span>'
    $('photoLight').setAttribute('aria-label', description + '. Change photo view lighting.')
    $('photoLight').title = description + ' · Cycle lighting'
    $('photoMode').textContent = prefs.flat
      ? 'Viewpoint on map'
      : photo
        ? (shot.estimated ? '3D · About ' : '3D · ') + label + ' CT'
        : '3D reconstruction'
  }
  function resetCopy() {
    clearTimeout(copied)
    $('photoCopy').innerHTML = icon('link')
    $('photoUrl').hidden = true
    $('photoStatus').textContent = ''
  }
  $('contactSheet').style.setProperty('--views', viewpoints.length)
  $('contactSheet').style.setProperty('--row', Math.ceil(viewpoints.length / 2))
  const thumbs = viewpoints.map((v, i) => {
    const button = document.createElement('button')
    button.title = v.title
    button.setAttribute('aria-label', 'View ' + (i + 1) + ', ' + v.title)
    const image = new Image()
    image.alt = ''
    image.draggable = false
    image.src = 'data:image/webp;base64,' + previews[v.code]
    button.append(image)
    button.onclick = () => show(v)
    $('contactSheet').append(button)
    return button
  })
  function show(s) {
    pointers.clear()
    shot = state.photo = s
    position()
    resetCopy()
    exposure(shot.light)
    $('photoZoom').hidden = $('photoLight').hidden = prefs.flat
    const ordinal = viewpoints.indexOf(shot) + 1
    $('photoIndex').textContent =
      String(ordinal).padStart(2, '0') + ' / ' + String(viewpoints.length).padStart(2, '0')
    thumbs.forEach((el, i) => el.setAttribute('aria-pressed', i === ordinal - 1))
    $('photoName').textContent = shot.title
    $('photoDescription').textContent = shot.text
    $('photoCredit').textContent = shot.credit + ' · ' + shot.date
    $('photoSource').href = shot.url
    const destinations = { 1: 'Visit tower', 3: 'Visit auditorium', 5: 'Visit CIC' }
    $('photoWalk').querySelector('span').textContent = shot.walk
      ? 'Walk here'
      : (destinations[shot.site] ?? 'Visit landmark')
    const [x, , z, yaw] = shot.pose
    state.photoPin = { x, z, yaw, jump: 0 }
    fit()
  }
  function enter(s = shot) {
    if (state.mode !== 'photo') {
      back = state.mode === 'avatar' ? 'title' : state.mode
      focus = document.activeElement
    }
    mode('photo')
    show(s)
    $('photoBack').focus({ preventScroll: true })
  }
  function leave() {
    mode(back)
    if (focus?.getClientRects().length && focus !== document.body) focus.focus({ preventScroll: true })
  }
  const step = (n) =>
    show(viewpoints[(viewpoints.indexOf(shot) + n + viewpoints.length) % viewpoints.length])
  for (const id of ['photoViews', 'showPhotos']) $(id).onclick = () => enter()
  $('photoBack').onclick = leave
  $('photoPrev').onclick = () => step(-1)
  $('photoNext').onclick = () => step(1)
  $('photoLight').onclick = () =>
    exposure(shot.captured && state.photoLight === 'Cloudy' ? 'Photo' : nextLight(state.photoLight, false))
  $('photoWalk').onclick = () => {
    const [x, , z, yaw, el] = shot.pose
    const site = sites[shot.site]
    if (shot.walk && !blocked(x, z, 0.8))
      arrive({ x, z, yaw, pitch: 0.095 - el, name: shot.title, area: 'Photo viewpoint' })
    else arrive(site)
  }
  $('photoCopy').onclick = async () => {
    const requested = shot,
      href = viewpointLink(shot)
    resetCopy()
    try {
      await navigator.clipboard.writeText(href)
      if (requested !== shot || state.mode !== 'photo') return
      $('photoCopy').innerHTML = icon('check')
      $('photoStatus').textContent = 'View link copied for ' + shot.title
      copied = setTimeout(resetCopy, 2400)
    } catch {
      if (requested !== shot || state.mode !== 'photo') return
      const input = $('photoUrl')
      input.value = href
      input.hidden = false
      input.focus()
      input.select()
      notice('Copy the selected link')
    }
  }
  $('photoIn').onclick = () => zoom(1.5)
  $('photoOut').onclick = () => zoom(1 / 1.5)
  $('photoFit').onclick = () => position()
  const rel = (x, y) => {
    const r = frame.getBoundingClientRect()
    return [(x - r.left) / r.width - 0.5, (y - r.top) / r.height - 0.5]
  }
  frame.addEventListener(
    'wheel',
    (e) => {
      if (prefs.flat) return
      e.preventDefault()
      zoom(Math.exp(-clamp(e.deltaY, -100, 100) * 0.004), ...rel(e.clientX, e.clientY))
    },
    { passive: false },
  )
  frame.onpointerdown = (e) => {
    if (e.button !== 0) return
    frame.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY })
    if (pointers.size > 1) for (const p of pointers.values()) p.pinch = true
  }
  frame.onpointermove = (e) => {
    const p = pointers.get(e.pointerId)
    if (!p) return
    const x = e.clientX,
      y = e.clientY
    if (pointers.size === 2) {
      const q = [...pointers.values()].find((v) => v !== p)
      const d = Math.hypot(q.x - p.x, q.y - p.y)
      if (d > 1) zoom(Math.hypot(q.x - x, q.y - y) / d, ...rel((q.x + x) / 2, (q.y + y) / 2))
    } else if (!p.pinch) pan((x - p.x) / frame.clientWidth, (y - p.y) / frame.clientHeight)
    p.x = x
    p.y = y
  }
  frame.onpointerup = (e) => {
    const p = pointers.get(e.pointerId)
    pointers.delete(e.pointerId)
    if (!p || p.pinch) return
    const dx = e.clientX - p.startX,
      dy = e.clientY - p.startY
    if (Math.hypot(dx, dy) < 6) {
      if (crop.scale > 1) position()
      else zoom(2, ...rel(e.clientX, e.clientY))
    } else if (crop.scale === 1 && Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.3)
      step(dx < 0 ? 1 : -1)
  }
  frame.onpointercancel = frame.onlostpointercapture = (e) => pointers.delete(e.pointerId)
  function key(e) {
    const k = e.code
    if (k === 'Escape' || k === 'KeyP') {
      if (!e.repeat) leave()
      return
    }
    if (e.target === $('photoUrl')) return
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      e.preventDefault()
      if (!e.repeat) {
        step(k === 'ArrowLeft' ? -1 : 1)
        if (thumbs.includes(e.target)) thumbs[viewpoints.indexOf(shot)].focus({ preventScroll: true })
      }
    }
    if (k === 'Digit0' || k === 'Home') position()
    if (k === 'Equal' || k === 'Minus') zoom(k === 'Equal' ? 1.5 : 1 / 1.5)
    if (k === 'KeyW' || k === 'KeyS') pan(0, k === 'KeyW' ? 0.13 : -0.13)
    if (k === 'KeyA' || k === 'KeyD') pan(k === 'KeyA' ? 0.13 : -0.13, 0)
  }
  return { enter, key, fit, show: () => show(shot) }
}
