import { views as previews, previewImage } from './media.js'
import { localTime } from './sun.js'
import { nextLight } from './daylight.js'
import {
  indoorViews,
  designViews,
  historyViews,
  roomViews,
  photoPlace,
  frameForRoom,
} from './interior/viewpoints.js'
import { viewpoints, photoPoint, indoorEyeHeight } from './viewpoints.js'
import { viewpointLink } from './links.js'
import { sites, clamp, blocked } from './campus.js'
import { icon } from './icons.js'

const $ = (id) => document.getElementById(id)
const maxScale = 4
export function createGallery({ state, prefs, mode, arrive, resize, notice, inside }) {
  const frame = $('photoFrame'),
    slot = $('photoStage')
  let back = 'title',
    shot = viewpoints[0],
    copied,
    onLeave,
    focus
  const crop = (state.photoCrop = { scale: 1, u: 0.5, v: 0.5 })
  const pointers = new Map()
  function centerThumbnail() {
    if (!collection || sheet.scrollWidth <= sheet.clientWidth) return
    const active = thumbs[collection.indexOf(shot)]?.getBoundingClientRect()
    if (!active) return
    const rail = sheet.getBoundingClientRect()
    if (active.left < rail.left + 2 || active.right > rail.right - 2)
      sheet.scrollLeft += (active.left + active.right - rail.left - rail.right) / 2
  }
  function fit() {
    if (state.mode !== 'photo') return
    // A fixed, unstretched film gate. Preserve the full frame at any
    // screen ratio, even when browser text zoom changes the caption size.
    centerThumbnail()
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
    const label = photo
      ? (shot.room && shot.estimated ? '≈ ' : '') +
        localTime(new Date(shot.captured ?? shot.lightStudy)).label
      : value
    const description = !photo
      ? 'Lighting is ' + label
      : shot.lightStudy
        ? 'Illustrative light at ' +
          label +
          (shot.sourceClock ? '. Camera time uncertain' : '. Photo date uncertain')
        : 'Estimated light at photo time, ' + label
    $('photoLight').innerHTML = icon(photo ? 'Local' : value) + '<span>' + label + '</span>'
    $('photoLight').setAttribute('aria-label', description + '. Change photo view lighting.')
    $('photoLight').title = description + ' · Cycle lighting'
    // A narrow toolbar only has room for the clock icon. Keep the time
    // visible beside the interior label, even when the icon is compact.
    const time = $('photoTime')
    time.hidden = prefs.flat || !shot.room || shot.light !== 'Photo'
    time.textContent = time.hidden ? '' : label + (photo ? ' CT' : '')
    $('photoMode').textContent = shot.history
      ? prefs.flat
        ? 'Historical floor plan'
        : 'Historical reconstruction'
      : shot.design
        ? prefs.flat
          ? 'Design preview · Floor plan'
          : 'Wellness Center · Design preview'
        : prefs.flat
          ? shot.room
            ? 'Viewpoint on floor plan'
            : 'Viewpoint on map'
          : shot.room
            ? 'Approximate interior'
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
  const sheet = $('contactSheet')
  const remembered = new Map()
  let collection, thumbs
  function select(v) {
    const list = v.history ? historyViews : v.design ? designViews : v.room ? indoorViews : viewpoints
    if (list === collection) return
    collection = list
    $('photoInside').setAttribute('aria-pressed', list === indoorViews)
    $('photoDesign').setAttribute('aria-pressed', list === designViews)
    $('photoHistory').setAttribute('aria-pressed', list === historyViews)
    $('photoOutside').setAttribute('aria-pressed', !v.room)
    sheet.style.setProperty('--views', list.length)
    sheet.style.setProperty('--row', Math.ceil(list.length / 2))
    thumbs = list.map((frame, i) => {
      const button = document.createElement('button')
      button.title = frame.title
      button.setAttribute('aria-label', 'View ' + (i + 1) + ', ' + frame.title)
      const image = new Image()
      button.dataset.number = String(i + 1).padStart(2, '0')
      image.alt = ''
      image.draggable = false
      previewImage(image, previews[frame.code])
      button.append(image)
      button.onclick = () => show(frame)
      return button
    })
    sheet.replaceChildren(...thumbs)
  }
  function show(s) {
    pointers.clear()
    select(s)
    remembered.set(collection, s)
    shot = state.photo = s
    // A photo has its own position so Escape can resume a paused walk.
    state.photoRoom = s.room
      ? photoPlace(s, state.photoRoom?.building.id === s.building ? state.photoRoom : state.indoor)
      : null
    position()
    resetCopy()
    exposure(shot.light)
    $('photoZoom').hidden = $('photoLight').hidden = prefs.flat
    const ordinal = collection.indexOf(shot) + 1
    $('photoIndex').textContent =
      String(ordinal).padStart(2, '0') + ' / ' + String(collection.length).padStart(2, '0')
    thumbs.forEach((el, i) => el.setAttribute('aria-pressed', i === ordinal - 1))
    $('photoName').textContent = shot.title
    $('photoDescription').textContent = shot.text
    $('photoCredit').textContent = shot.credit + ' · ' + shot.date
    const source = $('photoSource')
    source.firstChild.textContent = shot.sheet
      ? 'Bid PDF · 24 MB'
      : shot.history
        ? 'PDF · 29 MB'
        : shot.design
          ? 'PDF · 194 MB'
          : shot.film
            ? 'Watch film'
            : 'Original photo'
    if (shot.sheet) {
      const label =
        'Open the public bid response. Follow B.1 to the drawing set and select ' +
        shot.sheet +
        ' (PDF · 24 MB, new tab)'
      source.setAttribute('aria-label', label)
      source.title = label
    } else if (shot.film) {
      const label = 'Watch Residential Living at ASMSA from 1 minute 33 seconds on YouTube (new tab)'
      source.setAttribute('aria-label', label)
      source.title = label
    } else if (shot.design || shot.history) {
      const label = shot.history
        ? 'Open historical report at page ' + shot.page + ' (PDF · 29 MB, new tab)'
        : 'Open design sheet ' +
          shot.credit.split(' · ').at(-1) +
          ' in the full bid set (PDF · 194 MB, new tab)'
      source.setAttribute('aria-label', label)
      source.title = label
    } else {
      source.removeAttribute('aria-label')
      source.removeAttribute('title')
    }
    source.href = shot.url
    const destinations = { 1: 'Visit tower', 3: 'Visit auditorium', 5: 'Visit CIC' }
    $('photoWalk').querySelector('span').textContent =
      shot.walk || shot.room ? 'Walk here' : (destinations[shot.site] ?? 'Visit landmark')
    const [x, , z, yaw] = shot.pose
    state.photoPin = { x, z, yaw, jump: 0 }
    fit()
  }
  function indoorFrame(a) {
    const views = roomViews.filter((v) => v.building === a?.building.id)
    return (
      frameForRoom(a?.building.id, a?.room.id, a?.p) ||
      views[0] ||
      remembered.get(indoorViews) ||
      indoorViews[0]
    )
  }
  function enter(s, restore) {
    onLeave = restore
    if (!s) s = state.mode === 'play' && state.indoor ? indoorFrame(state.indoor) : state.titleView || shot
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
    onLeave?.()
    onLeave = null
    if (focus?.getClientRects().length && focus !== document.body) focus.focus({ preventScroll: true })
  }
  const step = (n) =>
    show(collection[(collection.indexOf(shot) + n + collection.length) % collection.length])
  for (const id of ['photoViews', 'showPhotos']) $(id).onclick = () => enter()
  $('photoOutside').onclick = () => show(remembered.get(viewpoints) || viewpoints[0])
  $('photoInside').onclick = () =>
    show(
      remembered.get(indoorViews) ||
        indoorFrame(['project', 'history'].includes(state.indoor?.building.group) ? null : state.indoor),
    )
  $('photoDesign').onclick = () => show(remembered.get(designViews) || designViews[0])
  $('photoHistory').onclick = () =>
    show(
      remembered.get(historyViews) ||
        (state.indoor?.building.group === 'history' ? indoorFrame(state.indoor) : historyViews[0]),
    )
  $('photoBack').onclick = leave
  $('photoPrev').onclick = () => step(-1)
  $('photoNext').onclick = () => step(1)
  $('photoLight').onclick = () =>
    exposure(
      shot.light === 'Photo' && state.photoLight === 'Cloudy'
        ? 'Photo'
        : nextLight(state.photoLight, false),
    )
  $('photoWalk').onclick = () => {
    if (shot.room) {
      inside.enter(state.photoRoom.building, shot.room, null, photoPoint(shot, crop, indoorEyeHeight))
      return
    }
    const { x, z, yaw, pitch } = photoPoint(shot, crop)
    const site = sites[shot.site]
    if (shot.walk && !blocked(x, z, 0.8))
      arrive({ x, z, yaw, pitch, name: shot.title, area: 'Photo viewpoint' })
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
        if (thumbs.includes(e.target)) thumbs[collection.indexOf(shot)].focus({ preventScroll: true })
      }
    }
    if (k === 'Digit0' || k === 'Home') position()
    if (k === 'Equal' || k === 'Minus') zoom(k === 'Equal' ? 1.5 : 1 / 1.5)
    if (k === 'KeyW' || k === 'KeyS') pan(0, k === 'KeyW' ? 0.13 : -0.13)
    if (k === 'KeyA' || k === 'KeyD') pan(k === 'KeyA' ? 0.13 : -0.13, 0)
  }
  return { enter, key, fit, show: () => show(shot) }
}
