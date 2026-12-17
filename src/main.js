import { home, sites, move, clamp, dist, PI, blocked } from './campus.js'
import { navigatorTo } from './route.js'
import { createView, tours } from './view.js'
import { choices } from './avatar.js'
import { maps, full } from './maps.js'
import { turn, follow } from './walk.js'
import { icon } from './icons.js'

const $ = (id) => document.getElementById(id)
const click = (id, fn) => ($(id).onclick = fn)
const prefs = {
  light: 'Day',
  sound: false,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  flat: false,
  hints: true,
  walkers: true,
  cap: false,
}
const p = { ...home, face: home.yaw, pitch: 0.095, jump: 0, vy: 0, speed: 0 }
const state = { mode: 'title', tour: 0, p, zoom: 6, rotation: 0 }
let view,
  selected = sites[0],
  previewLine = [],
  goal,
  findRoute,
  line = [],
  lastTrace,
  previous = 'title',
  toastTimer
const keys = new Set(),
  stick = { x: 0, y: 0 }
// Tour order keeps the six present-day stops separate from the legacy wings.
const itinerary = [0, 2, 3, 1, 4, 5].map((i) => sites[i])
let visitIndex = -1
let arrivalYaw = null,
  trail = null,
  freeLook = false
const pointers = new Map()
let sprinting = false,
  ctx,
  lastStep = 0
const dialogs = [$('map'), $('preferences')]
const paused = () => dialogs.some((d) => d.open)
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
function notice(s) {
  clearTimeout(toastTimer)
  $('notice').hidden = false
  $('notice').textContent = s
  toastTimer = setTimeout(() => ($('notice').hidden = true), 3450)
}
function note(hz, duration, volume = 0.03, end = hz) {
  if (!prefs.sound || !ctx) return
  const t = ctx.currentTime,
    osc = ctx.createOscillator(),
    gain = ctx.createGain()
  osc.frequency.value = hz
  osc.frequency.exponentialRampToValueAtTime(end, t + duration)
  gain.gain.setValueAtTime(0.0001, t)
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain).connect(ctx.destination)
  osc.start()
  osc.stop(t + duration)
}
function toggleSound() {
  if (!ctx && window.AudioContext) ctx = new AudioContext()
  ctx?.resume()
  prefs.sound = !!ctx && !prefs.sound
  $('sound').innerHTML = icon(prefs.sound ? 'audio' : 'muted')
  $('sound').setAttribute('aria-label', prefs.sound ? 'Mute sound' : 'Enable sound')
  $('audio').checked = prefs.sound
  note(523, 0.28)
  note(784, 0.48, 0.018)
}
click('sound', toggleSound)
$('audio').onchange = toggleSound
function resetInputs() {
  arrivalYaw = null
  endWalk()
  keys.clear()
  stick.x = stick.y = 0
  stick.id = null
  pointers.clear()
  $('stick').firstElementChild.style.transform = ''
  sprinting = false
  $('run').setAttribute('aria-pressed', 'false')
  p.speed = 0
}
function refresh() {
  document.body.dataset.mode = state.mode
  document.body.classList.toggle('flatMode', prefs.flat)
  $('title').hidden = $('foot').hidden = state.mode !== 'title'
  $('game').hidden = state.mode !== 'play'
  $('creator').hidden = state.mode !== 'avatar'
  $('keys').hidden = !prefs.hints
  $('flat').hidden = !prefs.flat
  $('world').hidden = prefs.flat
  for (const id of ['world', 'flat']) {
    $(id).tabIndex = state.mode === 'play' ? 0 : -1
    $(id).setAttribute('aria-hidden', state.mode !== 'play')
  }
  $('custom').disabled = $('edit').disabled = !view || prefs.flat
  $('lighting').disabled = $('light').disabled = prefs.flat
  $('overhead').checked = prefs.flat
  $('overhead').disabled = !view
  $('viewName').textContent = prefs.flat ? 'Overhead view' : tours[state.tour][0]
  $('prev').hidden = $('next').hidden = prefs.flat
  $('light').innerHTML = prefs.flat ? '2D map' : icon(prefs.light) + prefs.light
  $('lighting').value = prefs.light
  $('hints').checked = prefs.hints
  $('reduce').checked = prefs.reduced
  $('walkers').disabled = prefs.reduced || prefs.flat
  $('walkers').checked = !prefs.reduced && !prefs.flat && prefs.walkers
}
function mode(name) {
  resetInputs()
  dialogs.forEach((d) => d.close())
  state.mode = name
  refresh()
  if (name === 'play') {
    $(prefs.flat ? 'flat' : 'world').focus({ preventScroll: true })
  } else if (name === 'title') $('play').focus({ preventScroll: true })
}
function arrive(s) {
  Object.assign(p, { x: s.x, z: s.z, face: s.yaw, yaw: s.yaw, pitch: 0.095, jump: 0, vy: 0, speed: 0 })
  state.zoom = 6
  view?.resetCamera(p, state.zoom)
  $('notice').hidden = true
  clearPath()
  mode('play')
  note(392, 0.36)
  note(587, 0.64)
  if (s.name) notice(s.name + ' · ' + s.area)
}
click('play', () => mode('play'))
click('next', () => {
  state.tour = (state.tour + 1) % tours.length
  refresh()
})
click('prev', () => {
  state.tour = (state.tour + tours.length - 1) % tours.length
  refresh()
})
function dialog(id) {
  resetInputs()
  if ($(id).open) {
    $(id).close()
    return
  }
  $(id).showModal()
  $(id).scrollTop = 0
}
for (const d of dialogs) {
  d.querySelector('.close').onclick = () => d.close()
  d.onclick = (e) => {
    const b = d.getBoundingClientRect()
    if (
      e.target === d &&
      (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
    )
      d.close()
  }
}
click('settings', () => dialog('preferences'))
click('menu', () => {
  clearPath()
  mode('title')
})
click('reset', () => arrive(home))
click('credits', (e) => {
  e.preventDefault()
  $('license').hidden = !$('license').hidden
})
function light(val) {
  prefs.light = val
  view?.lighting()
  refresh()
}
click('light', () => light({ Day: 'Sunset', Sunset: 'Night', Night: 'Day' }[prefs.light]))
$('lighting').onchange = (e) => light(e.target.value)
$('reduce').onchange = (e) => {
  prefs.reduced = e.target.checked
  refresh()
}
$('walkers').onchange = (e) => (prefs.walkers = e.target.checked)
$('overhead').onchange = (e) => {
  prefs.flat = e.target.checked
  refresh()
}
$('hints').onchange = (e) => {
  prefs.hints = e.target.checked
  refresh()
}

function customize() {
  previous = state.mode
  state.rotation = 0.32
  mode('avatar')
  $('done').focus({ preventScroll: true })
}
click('custom', customize)
click('edit', customize)
click('rotate', () => (state.rotation += PI))
click('done', () => mode(previous))
$('cap').onchange = (e) => {
  prefs.cap = e.target.checked
  view.customize(prefs)
}
for (const [name, colors] of Object.entries(choices)) {
  const f = document.createElement('fieldset')
  f.innerHTML = '<legend>' + name + '</legend>'
  colors.forEach((color, i) => {
    const btn = document.createElement('button')
    btn.style.background = color
    btn.className = 'swatch'
    const descriptions = {
      Jacket: ['Blue', 'Red', 'Green', 'Purple', 'Gold', 'Charcoal'],
      Backpack: ['Gold', 'Navy', 'Turquoise', 'Red', 'Purple', 'Cream'],
      Skin: ['Brown', 'Peach', 'Tan', 'Dark brown', 'Deep brown', 'Light'],
      Hair: ['Dark brown', 'Black', 'Auburn', 'Blond', 'Brown', 'Gray'],
    }
    btn.title = descriptions[name][i] + ' ' + name.toLowerCase()
    btn.setAttribute('aria-label', btn.title)
    btn.setAttribute('aria-pressed', i === 0)
    btn.onclick = () => {
      f.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === btn))
      prefs[name] = i
      view.customize(prefs)
    }
    f.append(btn)
  })
  $('options').append(f)
}

function selectSite(s, preview = navigatorTo(s)(p)) {
  previewLine = preview
  selected = s
  const id = s.id
  $('path').disabled = $('teleport').disabled = false
  for (const key of ['pins', 'locations']) {
    Array.from($(key).children).forEach((b, i) => b.setAttribute('aria-pressed', id === i))
  }
  $('detail').innerHTML = '<b>' + s.name + ' · ' + s.area + '</b>' + s.info
  maps($('atlas'), p, previewLine, 'atlas')
}
for (const s of sites) {
  for (const key of ['pins', 'locations']) {
    const btn = document.createElement('button')
    btn.innerHTML = '<span>' + (s.id + 1) + '</span>'
    if (key === 'pins') {
      // The adjacent list is the keyboard equivalent of the map pins.
      btn.tabIndex = -1
      btn.style.left = 50 + ((s.tx - full.x) / full.width) * 100 + '%'
      btn.style.top = 50 + ((s.tz - full.z) / ((full.width * 960) / 1320)) * 100 + '%'
      btn.setAttribute('aria-label', s.name)
      btn.title = s.name
    } else btn.append(s.name)
    btn.onclick = () => selectSite(s)
    $(key).append(btn)
  }
}
click('atlas', (e) => {
  const box = $('atlas').getBoundingClientRect()
  const x = full.x + full.width * ((e.clientX - box.left) / box.width - 0.5)
  const z = full.z + (full.width * (e.clientY - box.top - box.height / 2)) / box.width
  const onBuilding = sites.find((s) => Math.hypot(s.tx - x, s.tz - z) < 10)
  if (onBuilding) {
    selectSite(onBuilding)
    return
  }
  if (blocked(x, z, 0.8)) {
    $('path').disabled = $('teleport').disabled = true
    $('detail').textContent = 'Choose open ground within the campus, or select a numbered landmark.'
    return
  }
  const area = sites.reduce((a, b) => (dist(a, { x, z }) < dist(b, { x, z }) ? a : b))
  const pin = {
    x,
    z,
    id: -1,
    name: 'Dropped pin',
    area: 'Near ' + area.name,
    info: 'Follow the gold trail or teleport to this point. Distances and terrain are approximate.',
    yaw: Math.atan2(area.tx - x, area.tz - z),
  }
  const preview = navigatorTo(pin)(p)
  if (!preview.length) {
    $('path').disabled = $('teleport').disabled = true
    $('detail').textContent = 'No clear route here. Pick another spot on open ground.'
    return
  }
  selectSite(pin, preview)
})
function openMap() {
  dialog('map')
  if ($('map').open) selectSite(selected)
}
for (const id of ['mini', 'mapBtn', 'openMap']) click(id, openMap)
click('teleport', () => arrive(selected))
function finishTour() {
  visitIndex = -1
  $('visit').hidden = true
  $('stop').textContent = 'End route'
}
function clearPath(leaveTour = true) {
  if (leaveTour) finishTour()
  goal = findRoute = lastTrace = null
  lastAnnouncement = null
  $('progress').textContent = ''
  line = []
  view?.route([])
  endWalk()
  $('trip').hidden = $('guidance').hidden = true
}
function endWalk() {
  trail = null
  freeLook = false
  $('follow').textContent = 'Auto-walk'
}
function toggleWalk() {
  if (trail) {
    endWalk()
    return
  }
  trail = findRoute(p).slice(1)
  if (!trail.length) {
    endWalk()
    notice('Move into open ground first')
    return
  }
  $('follow').textContent = 'Pause walk'
  $(prefs.flat ? 'flat' : 'world').focus({ preventScroll: true })
}
click('follow', toggleWalk)
click('stop', () => clearPath())
let lastAnnouncement = null
function trace() {
  if (!goal) return
  if (dist(p, goal) < (trail ? 0.15 : 1.7)) {
    const reached = goal
    if (trail && !freeLook) {
      if (prefs.reduced) {
        p.yaw = p.face = reached.yaw
        p.pitch = 0.025
      } else arrivalYaw = reached.yaw
    }
    note(659, 0.54)
    note(988, 0.72)
    clearPath(false)
    if (visitIndex >= 0) showStop(reached)
    else notice('Arrived · ' + reached.name)
    return
  }
  if (lastTrace && dist(lastTrace, p) < 0.6) return
  line = trail ? [{ x: p.x, z: p.z }, ...trail] : findRoute(p)
  lastTrace = { x: p.x, z: p.z }
  view?.route(line)
  const length = line.slice(1).reduce((n, b, i) => n + dist(line[i], b), 0)
  const status = goal.name + ' · ' + (length ? '~' + Math.round(length) + ' m' : 'Return to the path')
  if ($('distance').textContent !== status) $('distance').textContent = status
  // Keep live announcements sparse while the visual readout tracks each metre.
  if (
    lastAnnouncement === null ||
    Math.abs(length - lastAnnouncement) >= 25 ||
    !!length !== !!lastAnnouncement
  ) {
    $('progress').textContent = length
      ? goal.name + ', about ' + Math.round(length) + ' metres away'
      : status
    lastAnnouncement = length
  }
}
function showStop(s) {
  const last = visitIndex === itinerary.length - 1
  $('visitCount').textContent = 'Campus tour  ·  ' + (visitIndex + 1) + ' / ' + itinerary.length
  $('visitName').textContent = s.name
  $('visitInfo').textContent = s.info
  $('continueTour').textContent = last ? 'Finish' : 'Next stop'
  $('visit').hidden = false
  $('continueTour').focus({ preventScroll: true })
}
function startRoute(s, stopIndex = -1) {
  clearPath()
  $('notice').hidden = true
  visitIndex = stopIndex
  goal = selected = s
  findRoute = navigatorTo(goal)
  mode('play')
  if (!prefs.reduced) p.pitch = Math.max(0.34, p.pitch)
  $('trip').hidden = $('guidance').hidden = false
  if (visitIndex >= 0) $('stop').textContent = 'End tour'
  trace()
  if (visitIndex >= 0 && goal) toggleWalk()
}
click('path', () => startRoute(selected))
click('startTour', () => startRoute(itinerary[0], 0))
click('continueTour', () => {
  const next = visitIndex + 1
  if (next < itinerary.length) startRoute(itinerary[next], next)
  else {
    finishTour()
    notice('Campus tour complete · 6 stops')
    $(prefs.flat ? 'flat' : 'world').focus({ preventScroll: true })
  }
})
click('endTour', () => {
  finishTour()
  $(prefs.flat ? 'flat' : 'world').focus({ preventScroll: true })
})
function jump() {
  if (p.jump <= 0 && p.vy === 0) {
    p.vy = 5.95
    note(177, 0.22, 0.016, 332)
  }
}
function zoom(by) {
  state.zoom = clamp(state.zoom + by, 2.6, 10)
}
addEventListener('keydown', (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey) return
  const k = e.code
  if (paused()) {
    if (k === 'KeyM' && $('map').open) $('map').close()
    return
  }
  if (state.mode === 'avatar') {
    if (k === 'Escape') mode(previous)
    return
  }
  if (k === 'Escape') {
    e.preventDefault()
    if (!e.repeat) dialog('preferences')
    return
  }
  if (k === 'KeyM' && !e.repeat) {
    openMap()
    return
  }
  if (state.mode === 'title') {
    if ((k === 'Enter' || k === 'Space') && document.activeElement === document.body) {
      e.preventDefault()
      mode('play')
    }
    return
  }
  if (k === 'Space' && e.target.tagName === 'BUTTON' && e.target.matches(':focus-visible')) return
  if (['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'Space'].includes(k)) e.preventDefault()
  if (k === 'Space' && !e.repeat) jump()
  if (k === 'KeyR') arrive(home)
  if (k.startsWith('Key') && ['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(k) && e.target.tagName === 'BUTTON')
    $(prefs.flat ? 'flat' : 'world').focus()
  if (k === 'Equal') zoom(-0.6)
  if (k === 'Minus') zoom(0.6)
  keys.add(k)
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', resetInputs)
for (const c of [$('world'), $('flat')]) {
  c.addEventListener(
    'wheel',
    (e) => {
      if (state.mode === 'play') zoom(e.deltaY * 0.006)
    },
    { passive: true },
  )
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  c.onpointermove = (e) => {
    const dragging = pointers.get(e.pointerId)
    if (!dragging) return
    if (pointers.size >= 2 && state.mode === 'play') {
      const other = [...pointers.values()].find((v) => v !== dragging)
      const before = Math.hypot(other.x - dragging.x, other.y - dragging.y)
      const after = Math.hypot(other.x - e.clientX, other.y - e.clientY)
      if (before > 12 && after > 12) zoom(state.zoom * (before / after - 1))
      dragging.x = e.clientX
      dragging.y = e.clientY
      return
    }
    const dx = e.clientX - dragging.x,
      dy = e.clientY - dragging.y
    dragging.x = e.clientX
    dragging.y = e.clientY
    if (state.mode === 'avatar') state.rotation += dx * 0.012
    if (state.mode !== 'play') return
    arrivalYaw = null
    if (trail) freeLook = true
    p.yaw -= dx * 0.006
    p.pitch = clamp(p.pitch + dy * 0.004, -0.43, 1.23)
  }
  c.onlostpointercapture = (e) => pointers.delete(e.pointerId)
}
$('stick').onpointerdown = (e) => {
  stick.id = e.pointerId
  $('stick').setPointerCapture(stick.id)
  steer(e)
}
function steer(e) {
  if (stick.id !== e.pointerId) return
  const b = $('stick').getBoundingClientRect()
  const dx = e.clientX - b.left - b.width / 2,
    dy = e.clientY - b.top - b.height / 2
  const scale = Math.max(38, Math.hypot(dx, dy))
  stick.x = dx / scale
  stick.y = -dy / scale
  $('stick').firstElementChild.style.transform = 'translate(' + stick.x * 36 + 'px,' + -stick.y * 36 + 'px)'
}
$('stick').onpointermove = steer
$('stick').onlostpointercapture = () => {
  stick.id = null
  stick.x = stick.y = 0
  $('stick').firstElementChild.style.transform = ''
}
click('run', () => {
  sprinting = !sprinting
  $('run').setAttribute('aria-pressed', sprinting)
})
$('jump').onpointerdown = jump
click('jump', (e) => {
  if (!e.detail) jump()
})
const held = (k) => Number(keys.has(k))
function tick(dt, time) {
  p.yaw += dt * 2.25 * (held('ArrowLeft') - held('ArrowRight'))
  p.pitch = clamp(p.pitch + dt * 1.25 * (held('ArrowDown') - held('ArrowUp')), -0.43, 1.23)
  const f = held('KeyW') - held('KeyS') + stick.y,
    r = held('KeyD') - held('KeyA') + stick.x
  const length = Math.hypot(f, r),
    yaw = prefs.flat ? PI : p.yaw
  if (length > 0.05 || held('ArrowLeft') || held('ArrowRight') || held('ArrowUp') || held('ArrowDown'))
    arrivalYaw = null
  if (arrivalYaw !== null) {
    p.pitch += (0.025 - p.pitch) * (1 - Math.exp(-dt * 5))
    p.yaw = turn(p.yaw, arrivalYaw, 5, dt)
    p.face = turn(p.face, arrivalYaw, 8, dt)
  }
  if (trail && length > 0.05) endWalk()
  if (trail && (held('ArrowLeft') || held('ArrowRight'))) freeLook = true
  const speed =
    (sprinting || held('ShiftLeft') || held('ShiftRight') ? 8.3 : 3.85) * (trail ? 1 : Math.min(1, length))
  p.speed += (speed - p.speed) * (1 - Math.exp(-dt * 17))
  if (trail) {
    if (!follow(p, trail, p.speed * dt, dt, !freeLook && !prefs.reduced)) {
      endWalk()
      lastTrace = null
      notice('Route adjusted. Select Auto-walk to continue.')
    }
  } else if (length > 0.05) {
    const angle = yaw - Math.atan2(r, f)
    p.face = turn(p.face, angle, 19, dt)
    if (prefs.flat) p.yaw = p.face
    move(p, Math.sin(angle) * p.speed * dt, Math.cos(angle) * p.speed * dt)
  }
  if (trail || length > 0.05) {
    if (!p.jump && time - lastStep > (speed > 5 ? 0.24 : 0.37)) {
      note(107, 0.105, 0.027, 42)
      lastStep = time
    }
  }
  p.vy -= dt * 16
  p.jump += p.vy * dt
  if (p.jump <= 0) {
    p.jump = 0
    p.vy = 0
  }
  trace()
  if (goal && line.length) {
    const next = line.find((q) => dist(p, q) > 2) || goal
    const angle = (prefs.flat ? PI : p.yaw) - Math.atan2(next.x - p.x, next.z - p.z)
    $('direction').style.transform = 'rotate(' + angle + 'rad)'
  }
}
function resize() {
  view?.resize()
  const scale = Math.min(1.5, Math.sqrt(4000000 / (innerWidth * innerHeight)))
  $('flat').width = innerWidth * scale
  $('flat').height = innerHeight * scale
  if ($('map').open) maps($('atlas'), p, previewLine, 'atlas')
}
addEventListener('resize', resize)
let last = 0,
  time = 0,
  prevMap = -1
function frame(now) {
  const dt = Math.min(0.09, (now - last) / 1000)
  last = now
  if (!paused() && !document.hidden) {
    time += dt
    if (state.mode === 'play') {
      tick(dt, time)
      if (time - prevMap > 0.048) {
        maps($('radar'), p, line, 'mini')
        const distance = (s) => Math.min(dist(s, p), Math.hypot(s.tx - p.x, s.tz - p.z))
        const near = sites.reduce((a, b) => (distance(a) < distance(b) ? a : b))
        const name =
          dist(p, home) < 8
            ? 'Courtyard'
            : distance(near) < 18
              ? near.name
              : p.z > 34 && p.x > 78
                ? 'Academic campus'
                : p.x < 0 && p.z < 28 && p.z > -30
                  ? 'Student Center'
                  : Math.abs(p.z - 53) < 7 && p.x < 38
                    ? 'Pine Street'
                    : 'Campus grounds'
        if ($('area').textContent !== name) $('area').textContent = name
        prevMap = time
      }
    }
    if (!prefs.flat) view.render(state, dt, time)
    else maps($('flat'), p, line, state.mode === 'play' ? 'flat' : 'atlas', state.zoom / 6)
  }
  requestAnimationFrame(frame)
}
function fallback() {
  view = null
  prefs.flat = true
  if (state.mode === 'avatar') mode('title')
  refresh()
  notice('3D unavailable · Overhead mode enabled')
}
$('world').addEventListener('webglcontextlost', fallback)
try {
  view = createView($('world'), prefs)
  view.customize(prefs)
} catch (e) {
  console.warn('Using overhead mode', e)
  fallback()
}
resize()
refresh()
$('splash').hidden = true
requestAnimationFrame(frame)
