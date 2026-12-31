import { cartExperiment } from './interior/experiment.js'
import { mapChoices } from './interior/map-choices.js'
import { westLocation } from './selig-stair.js'
import { exitLocation } from './interior/portals.js'
import { interiors } from './interior/directory.js'
import { stepRide } from './interior/rides.js'
import { stepInside, stopInside } from './interior/visit.js'
import { installMedia } from './media.js'
import { warmFinishes } from './interior/finishes.js'
import { drawPlan } from './interior/map.js'
import { sceneTaps, walkSpot, roomForPin } from './taps.js'
import { preferences, travelSpeed } from './options.js'
import { walkControls } from './walk-controls.js'
import { setupSettings } from './settings.js'
import { mouseLook } from './mouse.js'
import { shortName, targetAt } from './overhead.js'
import { gardenStops } from './pollinators.js'
import { areaAt, pinView } from './places.js'
import { scanSource } from './scan.js'
import { cancelSurvey, waitForSurvey } from './survey-loader.js'
import { returnAt, spanBetween, reading } from './ranging.js'
import { createGallery } from './gallery.js'
import { destinationLink, readLink } from './links.js'
import { projects } from './changes.js'
import { nextLight } from './daylight.js'
import { localTime } from './sun.js'
import { createAerial } from './aerial.js'
import { stairHeading } from './office-stair.js'
import { arrivalHeading, courtyardPitch } from './camera.js'
import { siteAt } from './orbit.js'
import { home, sites, move, clamp, dist, PI } from './campus.js'
import { navigatorTo } from './route.js'
import { createView } from './view.js'
import { startScreen, titleSwipe } from './start.js'
import { newStride, advanceStride } from './stride.js'
import { choices } from './avatar.js'
import { maps } from './maps.js'
import { campusAtlas } from './atlas.js'
import { turn, follow, gravity } from './walk.js'
import { icon } from './icons.js'

const $ = (id) => document.getElementById(id)
const click = (id, fn) => ($(id).onclick = fn)
const { prefs, save } = preferences(choices, matchMedia('(prefers-reduced-motion: reduce)').matches)
const settings = setupSettings($, prefs, save)
const p = {
  ...home,
  gait: newStride(),
  face: home.yaw,
  pitch: prefs.eye ? courtyardPitch : 0.095,
  jump: 0,
  vy: 0,
  speed: 0,
}
const state = { mode: 'title', tour: 0, p, zoom: 6, lensZoom: 1, rotation: 0 }
const controls = walkControls($, state, prefs)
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
let arrivalPitch = 0.025,
  arrivalYaw = null,
  trail = null,
  freeLook = false
const pointers = new Map()
const taps = sceneTaps()
let tapHint,
  explainedTap = false
let sprinting = false,
  ctx
const dialogs = [$('map'), $('preferences'), $('interiors'), $('elevator'), $('cartLab')]
const cart = cartExperiment($, state, prefs, dialog, () => view, fallback)
const inside = interiors({
  $,
  note,
  state,
  prefs,
  notice,
  mode,
  dialog,
  clearPath,
  arrive,
  openMap,
  showPhoto: (shot, onLeave) => gallery.enter(shot, onLeave),
  getView: () => view,
  showCart: cart.show,
  locate: (b) => {
    if (b.site != null) selected = sites[b.site]
  },
  refreshScene: refresh,
  placeOutside: setOutdoorPosition,
  walkOutside,
})
const eyeMode = () => state.indoor?.eyeMode ?? prefs.eye
const paused = () => dialogs.some((d) => d.open)
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
function notice(s, arrival = false) {
  clearTimeout(toastTimer)
  $('notice').classList.toggle('arrival', arrival)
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
function look(dx, dy) {
  if (state.mode !== 'play' || prefs.flat || paused()) return
  arrivalYaw = null
  if (trail) freeLook = true
  const gain = prefs.turn / 100
  const walker = state.indoor?.p ?? p
  if (state.indoor) {
    state.indoor.orientation = null
    if (state.indoor.goal || state.indoor.ride) state.indoor.free = true
  }
  walker.yaw -= dx * 0.006 * gain
  walker.pitch = clamp(walker.pitch + dy * 0.004 * gain, eyeMode() ? -1.27 : -0.43, 1.23)
}
const mouse = mouseLook($, () => state.mode === 'play' && !prefs.flat && !paused(), look, notice)
function resetInputs() {
  mouse.release()
  arrivalYaw = null
  endWalk()
  keys.clear()
  stick.x = stick.y = 0
  stick.id = null
  pointers.clear()
  taps.reset()
  clearTimeout(tapHint)
  $('stick').firstElementChild.style.transform = ''
  sprinting = false
  $('run').setAttribute('aria-pressed', 'false')
  p.speed = 0
  p.gait = newStride()
  if (state.indoor) {
    const a = state.indoor
    stopInside(a)
    a.p.speed = 0
    a.p.gait = newStride()
  }
}
const start = startScreen({ $, state, prefs, arrive, inside })
function refresh() {
  document.body.dataset.mode = state.mode
  inside.refresh()
  document.body.classList.toggle('reduceMotion', prefs.reduced)
  document.body.classList.toggle('flatMode', prefs.flat)
  $('title').hidden = state.mode !== 'title'
  $('air').hidden = state.mode !== 'aerial'
  $('photos').hidden = state.mode !== 'photo'
  $('photoViews').hidden = state.mode !== 'title'
  $('airHelp').hidden = state.measuring || state.compare || !prefs.hints || !$('airStory').hidden
  $('overview').hidden = $('fly').hidden = $('inspect').hidden = !view || prefs.flat
  $('world').setAttribute(
    'aria-label',
    state.mode === 'aerial'
      ? 'Aerial campus. Use arrow keys to orbit, WASD to pan, plus and minus to zoom, brackets for landmarks, R to measure the laser scan and Escape to return.'
      : state.mode === 'play' && state.indoor
        ? 'Interior. Use WASD to move, drag to look, M for rooms, E to use doors, G to go outside, Escape for settings.'
        : '3D campus. Use WASD to move, drag to look, M for map, I for interiors, V for aerial view, Escape for settings.',
  )
  $('game').hidden = state.mode !== 'play'
  controls.enable(state.mode === 'play' && !prefs.flat && visitIndex < 0)
  $('creator').hidden = $('creatorTools').hidden = state.mode !== 'avatar'
  $('keys').hidden = !prefs.hints
  $('flat').hidden = !prefs.flat
  $('world').hidden = prefs.flat
  for (const id of ['world', 'flat']) {
    const interactive = state.mode === 'play' || state.mode === 'aerial'
    $(id).tabIndex = interactive && !$(id).hidden ? 0 : -1
    $(id).setAttribute('aria-hidden', !interactive || $(id).hidden)
  }
  $('custom').disabled = $('edit').disabled = !view || prefs.flat
  $('eye').disabled = !view || prefs.flat
  $('eye').checked = eyeMode() && !prefs.flat
  document.body.classList.toggle('firstPerson', eyeMode() && !prefs.flat)
  $('lighting').disabled = $('light').disabled = prefs.flat
  $('overhead').checked = prefs.flat
  $('overhead').disabled = !view
  start.update()
  $('light').innerHTML = prefs.flat
    ? '2D map'
    : icon(prefs.light) + (prefs.light === 'Local' ? localTime(new Date()).label : prefs.light)
  $('lighting').value = prefs.light
  $('hints').checked = prefs.hints
  $('reduce').checked = prefs.reduced
  $('elevators').checked = prefs.elevators
  $('walkers').disabled = prefs.reduced || prefs.flat
  $('walkers').checked = !prefs.reduced && !prefs.flat && prefs.walkers
  $('turnSpeed').disabled = prefs.flat
  $('menu').hidden = state.mode === 'title'
  $('resume').textContent = state.mode === 'play' ? 'Resume' : 'Done'
}
function mode(name) {
  controls.reset()
  cancelSurvey()
  if (prefs.flat && (name === 'aerial' || name === 'avatar')) name = 'title'
  $('notice').hidden = true
  resetInputs()
  dialogs.forEach((d) => d.close())
  if (state.mode === 'aerial' && name !== 'aerial' && state.measuring) aerial.stopRuler()
  const restore = state.mode === 'photo' && name !== 'photo'
  if (restore) state.photoRoom = null
  if (name === 'title') {
    syncExit()
    state.indoor = null
  }
  state.mode = name
  refresh()
  if (name === 'play') inside.hud(!!goal || visitIndex >= 0)
  if (restore) resize()
  if (name === 'play' || name === 'aerial') {
    $(prefs.flat ? 'flat' : 'world').focus({ preventScroll: true })
  } else if (name === 'title') $('play').focus({ preventScroll: true })
}
function setOutdoorPosition(s) {
  Object.assign(p, {
    seligLevel: s.seligLevel ?? null,
    x: s.x,
    z: s.z,
    face: s.yaw,
    yaw: s.yaw,
    pitch: s.pitch ?? (s === home && prefs.eye ? courtyardPitch : 0.095),
    jump: 0,
    vy: 0,
    speed: 0,
  })
  state.zoom = s.zoom ?? 6
  state.lensZoom = 1
  view?.resetCamera(p, state.zoom)
}
function syncExit() {
  if (state.indoor) setOutdoorPosition(exitLocation(state.indoor))
}
function arrive(s) {
  state.indoor = null
  setOutdoorPosition(s)
  $('notice').hidden = true
  clearPath()
  mode('play')
  note(392, 0.36)
  note(587, 0.64)
  if (s.name) notice(s.name + ' · ' + s.area, true)
}
click('play', () => mode('play'))
function dialog(id) {
  controls.show()
  cancelSurvey()
  $('notice').hidden = true
  resetInputs()
  if ($(id).open) {
    $(id).close()
    return
  }
  if (id === 'preferences') settings.section('playTab')
  $(id).showModal()
  $(id).scrollTop = 0
}
for (const d of dialogs) {
  d.addEventListener('close', start.cadence.wake)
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
  $('credits').setAttribute('aria-expanded', !$('license').hidden)
  $('credits').textContent = $('license').hidden ? 'View licenses' : 'Hide licenses'
})
function light(val) {
  prefs.light = val
  if (state.mode === 'aerial') aerial.exposure(val)
  settings.persist()
  view?.lighting()
  refresh()
}
click('light', () => light(nextLight(prefs.light)))
function setCamera(eye) {
  if (state.indoor) {
    const a = state.indoor
    a.eyeMode = eye
    a.lensZoom = 1
    a.p.pitch = clamp(a.p.pitch, -0.43, 1.22)
    refresh()
    return
  }
  prefs.eye = eye
  settings.persist()
  state.lensZoom = 1
  p.pitch = clamp(p.pitch, -0.43, 1.23)
  view?.resetCamera(p, state.zoom)
  refresh()
}
$('eye').onchange = (e) => setCamera(e.target.checked)
$('lighting').onchange = (e) => light(e.target.value)
$('reduce').onchange = (e) => {
  prefs.reduced = e.target.checked
  settings.persist()
  refresh()
}
$('elevators').onchange = (e) => {
  prefs.elevators = e.target.checked
  settings.persist()
}
$('walkers').onchange = (e) => {
  prefs.walkers = e.target.checked
  settings.persist()
}
$('overhead').onchange = (e) => {
  prefs.flat = e.target.checked
  if (prefs.flat && state.mode === 'aerial') {
    state.mode = 'play'
    previous = 'play'
  }
  refresh()
}
$('hints').onchange = (e) => {
  prefs.hints = e.target.checked
  controls.reset()
  settings.persist()
  refresh()
}

function customize() {
  previous = state.mode
  state.rotation = 0.49
  showClose(false)
  mode('avatar')
  measureCreator()
  $('done').focus({ preventScroll: true })
}
function measureCreator() {
  if (state.mode !== 'avatar') return
  const box = $('creator').getBoundingClientRect()
  const below = matchMedia('(max-aspect-ratio: 86/100)').matches
  const w = below ? innerWidth : box.left,
    h = below ? box.top : innerHeight
  state.stage = { w, h, width: innerWidth, height: innerHeight }
}
new ResizeObserver(measureCreator).observe($('creator'))

function showClose(enabled) {
  state.portrait = enabled
  const button = $('creatorZoom'),
    label = enabled ? 'Full body' : 'Close-up'
  button.title = label
  button.setAttribute('aria-label', label)
  button.innerHTML = icon(enabled ? 'farther' : 'closer') + '<span>' + label + '</span>'
}
click('creatorZoom', () => showClose(!state.portrait))
const cuts = [...$('haircuts').querySelectorAll('button')]
cuts.forEach((button, i) => {
  button.setAttribute('aria-pressed', prefs.cut === i)
  button.onclick = () => {
    for (const item of cuts) item.setAttribute('aria-pressed', item === button)
    prefs.cut = i
    settings.persist()
    view.customize(prefs)
  }
})
click('custom', customize)
click('edit', customize)
click('rotate', () => (state.rotation += PI))
click('done', () => mode(previous))
$('cap').onchange = (e) => {
  prefs.cap = e.target.checked
  settings.persist()
  view.customize(prefs)
}
for (const [name, colors] of Object.entries(choices)) {
  const f = document.createElement('fieldset')
  const label = { Skin: 'Skin tone', Hair: 'Hair color' }[name] ?? name
  f.innerHTML = '<legend>' + label + '<span aria-hidden="true"></span></legend>'
  const active = f.querySelector('span')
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
    const tone = descriptions[name][i]
    btn.title = tone + ' ' + name.toLowerCase()
    if (i === prefs[name]) active.textContent = tone
    btn.setAttribute('aria-label', btn.title)
    btn.setAttribute('aria-pressed', i === prefs[name])
    btn.onclick = () => {
      f.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === btn))
      active.textContent = tone
      prefs[name] = i
      settings.persist()
      view.customize(prefs)
    }
    f.append(btn)
  })
  $('options').append(f)
}

let linkTimer
function refreshLink() {
  clearTimeout(linkTimer)
  $('copyPlace').hidden = false
  $('copyPlace').innerHTML = icon('link') + '<span>Copy link</span>'
  $('placeUrl').hidden = true
  $('linkStatus').textContent = ''
}
click('copyPlace', async () => {
  const target = selected,
    href = destinationLink(target)
  try {
    await navigator.clipboard.writeText(href)
    if (selected !== target) return
    $('copyPlace').innerHTML = icon('check') + '<span>Copied</span>'
    $('linkStatus').textContent = 'Link copied for ' + target.name
    clearTimeout(linkTimer)
    linkTimer = setTimeout(refreshLink, 2400)
  } catch {
    if (selected !== target) return
    const input = $('placeUrl')
    input.value = href
    input.hidden = false
    input.focus()
    input.select()
    $('linkStatus').textContent = 'Copy the selected link'
  }
})
// Validating a dropped pin, drawing a preview and starting the walk can
// all reuse the same distance field. Retain only the latest selection.
let planned, planner
function routeFor(s) {
  if (planned !== s) {
    planned = s
    planner = navigatorTo(s)
  }
  return planner
}
const choicesForMap = mapChoices(
  $,
  state,
  prefs,
  (path) => {
    previewLine = path
    atlas.draw()
  },
  icon,
)
function selectSite(s, preview = routeFor(s)(p)) {
  choicesForMap.reset()
  refreshLink()
  previewLine = preview
  selected = s
  inside.select(s)
  const id = s.bed ? 8 : s.id
  $('bedControl').hidden = id !== 8
  $('map').classList.toggle('hasGarden', id === 8)
  $('bedSelect').value = s.bed ?? ''
  $('landmarkSelect').value = String(id)
  $('inspect').disabled = $('path').disabled = $('teleport').disabled = false
  for (const key of ['pins', 'locations']) {
    Array.from($(key).children).forEach((b, i) => b.setAttribute('aria-pressed', id === i))
  }
  const metres = Math.round(preview.slice(1).reduce((sum, q, i) => sum + dist(q, preview[i]), 0))
  const length = metres > 0 ? ' · ' + metres + ' m walk' : ''
  $('placeName').textContent = s.name
  $('placeArea').textContent = ' · ' + s.area
  $('placeRange').textContent = length
  $('placeStory').textContent = s.info
  choicesForMap.compare(s, preview)
  if (id === 8) {
    const link = document.createElement('a')
    link.href = 'https://pollinatorgarden.asmsa.org/' + (s.bed ?? '')
    link.textContent = 'ASMSA garden guide'
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    $('placeStory').append(' ', link)
  }
  $('detail').scrollTop = 0
  const active = $('locations').children[id]
  if (active) {
    const wrapper = $('locations')
    const child = active.getBoundingClientRect()
    const rect = wrapper.getBoundingClientRect()
    if (child.bottom > rect.bottom) wrapper.scrollTop += child.bottom - rect.bottom
    if (child.top < rect.top) wrapper.scrollTop += child.top - rect.top
  }
  atlas.reveal(s)
  atlas.draw()
}
for (const s of gardenStops) $('bedSelect').add(new Option(s.name, s.bed))
$('bedSelect').onchange = () =>
  selectSite(gardenStops.find((s) => s.bed === $('bedSelect').value) ?? sites[8])
$('landmarkSelect').onchange = () => selectSite(sites[Number($('landmarkSelect').value)])
for (const s of sites) {
  $('landmarkSelect').add(new Option(s.id + 1 + ' · ' + s.name, String(s.id)))
  for (const key of ['pins', 'locations']) {
    const btn = document.createElement('button')
    if (s.legacy) btn.classList.add('legacy')
    btn.innerHTML = '<span>' + (s.id + 1) + '</span>'
    if (key === 'pins') {
      // The adjacent list is the keyboard equivalent of the map pins.
      btn.tabIndex = -1
      btn.setAttribute('aria-label', s.name)
      btn.title = s.name
    } else btn.append(s.name)
    btn.onclick = () => selectSite(s)
    $(key).append(btn)
  }
}
const atlas = campusAtlas(
  p,
  () => previewLine,
  (x, z) => {
    const onBuilding = siteAt(x, z) ?? sites.find((s) => Math.hypot(s.tx - x, s.tz - z) < 6)
    if (onBuilding) {
      selectSite(onBuilding)
      return
    }
    const pin = pinAt(x, z)
    if (!pin) {
      $('inspect').disabled = $('path').disabled = $('teleport').disabled = true
      refreshLink()
      $('copyPlace').hidden = true
      inside.select({ id: -1 })
      $('bedControl').hidden = true
      $('map').classList.remove('hasGarden')
      $('landmarkSelect').value = '-2'
      for (const key of ['locations', 'pins'])
        for (const b of $(key).children) b.setAttribute('aria-pressed', 'false')
      choicesForMap.reset()
      $('placeName').textContent = 'Choose open ground in the walking area or select a numbered landmark.'
      $('placeArea').textContent = $('placeRange').textContent = $('placeStory').textContent = ''
      previewLine = []
      atlas.draw()
      return
    }
    selectSite(pin)
  },
)
function pinAt(x, z) {
  if (!roomForPin(x, z)) return null
  const area = pinView(x, z)
  const pin = {
    pitch: area.pitch,
    x,
    z,
    id: -1,
    name: 'Dropped pin',
    area: area.area,
    info: 'Follow the gold trail or teleport to this point. Distances and terrain are approximate.',
    yaw: area.heading ?? arrivalHeading(x, z, Math.atan2(area.tx - x, area.tz - z), !!area.framed),
  }
  return routeFor(pin)(p).length ? pin : null
}
function openMap(campus = false) {
  if (state.mode === 'play' && state.indoor && campus !== true) {
    inside.guide()
    return
  }
  syncExit()
  dialog('map')
  if ($('map').open) {
    atlas.reset(false)
    selectSite(selected)
  }
}
for (const id of ['mini', 'mapBtn', 'openMap']) click(id, openMap)
click('teleport', () => arrive(selected))
const aerial = createAerial({
  openInterior: inside.enter,
  state,
  prefs,
  keys,
  mode,
  openMap,
  arrive,
  notice,
  location: pinAt,
  select: (s) => {
    selected = s
  },
})
for (const button of ['fly', 'overview']) click(button, () => aerial.enter())
click('inspect', () => aerial.enter(selected))
const gallery = createGallery({ state, prefs, mode, arrive, notice, resize, inside })
function finishTour() {
  visitIndex = -1
  controls.enable(state.mode === 'play' && !prefs.flat)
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
  if (prefs.reduced && !prefs.flat) {
    const frame = stairHeading(p, trail, prefs.eye)
    if (frame) Object.assign(p, frame)
  }
  $('follow').textContent = 'Pause walk'
  $(prefs.flat ? 'flat' : 'world').focus({ preventScroll: true })
}
click('follow', toggleWalk)
click('stop', () => clearPath())
let lastAnnouncement = null
function trace() {
  if (!goal) return
  if (
    (p.seligLevel ?? null) === (goal.seligLevel ?? null) &&
    dist(p, goal) < (trail ? 0.15 : goal.arrive ? 0.384 : 1.7)
  ) {
    const reached = goal
    if (trail && !freeLook) {
      arrivalPitch = reached.pitch ?? 0.025
      if (reached.zoom > 6) state.zoom = reached.zoom
      if (prefs.reduced) {
        p.yaw = p.face = reached.yaw
        p.pitch = arrivalPitch
      } else arrivalYaw = reached.yaw
    }
    note(659, 0.54)
    note(988, 0.72)
    clearPath(false)
    if (reached.arrive) {
      reached.arrive()
      return
    }
    if (visitIndex >= 0) showStop(reached)
    else notice('Arrived · ' + reached.name, true)
    return
  }
  if (lastTrace && lastTrace.seligLevel === p.seligLevel && dist(lastTrace, p) < 0.6) return
  line = trail ? [{ x: p.x, z: p.z, seligLevel: p.seligLevel }, ...trail] : findRoute(p)
  lastTrace = { x: p.x, z: p.z, seligLevel: p.seligLevel }
  view?.route(line)
  const length = line.slice(1).reduce((n, b, i) => n + dist(line[i], b), 0)
  const range = ' · ' + (length ? '~' + Math.round(length) + ' m' : 'Return to the path')
  const status = goal.name + range
  if ($('waypoint').textContent !== goal.name) $('waypoint').textContent = goal.name
  if ($('remaining').textContent !== range) $('remaining').textContent = range
  // Keep live announcements sparse while the visual readout tracks each metre.
  if (
    lastAnnouncement === null ||
    Math.abs(length - lastAnnouncement) >= 25 ||
    !!length !== !!lastAnnouncement
  ) {
    $('progress').textContent = length
      ? goal.name +
        ', about ' +
        Math.round(length) +
        ' metres away' +
        (goal.destination ? ', on the way to ' + goal.destination : '')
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
  syncExit()
  state.indoor = null
  clearPath()
  $('notice').hidden = true
  visitIndex = stopIndex
  goal = s
  if (!s.arrive) selected = s
  findRoute = routeFor(goal)
  mode('play')
  if (!prefs.reduced) p.pitch = prefs.eye ? 0.185 : Math.max(0.34, p.pitch)
  $('trip').hidden = $('guidance').hidden = false
  if (visitIndex >= 0) $('stop').textContent = 'End tour'
  trace()
  if (visitIndex >= 0 && goal) toggleWalk()
}
function walkOutside({ entry, apron }, name, done) {
  if (!entry) {
    startRoute(apron)
    if (goal === apron) toggleWalk()
    return
  }
  const door = {
    ...apron,
    yaw: entry.yaw,
    name:
      entry.door.seligLevel != null
        ? 'Selig west stair · Floor ' + entry.floor.label
        : entry.building.short + (entry.door.stairOnly ? ' stair entrance' : ' entrance'),
    destination: name,
    arrive: done,
  }
  if (entry.building.site != null) selected = sites[entry.building.site]
  startRoute(door)
  if (goal === door) toggleWalk()
}
click('path', () => {
  const legs = choicesForMap.legs
  if (legs) inside.followLegs(legs, selected.name)
  else startRoute(selected)
})
click('startTour', () => startRoute(itinerary[0], 0))
// The title tour begins on the lower lawn, even after a different
// visit. Map tours still start wherever the player left off.
click('quickTour', () => {
  setOutdoorPosition(home)
  startRoute(itinerary[0], 0)
})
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
  if (state.indoor?.ride) return
  const walker = state.indoor?.p ?? p
  if (walker.jump <= 0 && walker.vy === 0) {
    walker.vy = state.indoor ? 4.34 : 5.95
    note(177, 0.22, 0.016, 332)
  }
}
function zoom(by) {
  if (state.indoor) {
    const a = state.indoor
    if (a.eyeMode && !prefs.flat) a.lensZoom = clamp(a.lensZoom * Math.exp(-by * 0.14), 0.76, 2.5)
    else a.zoom = clamp(a.zoom + by * 0.67, 1.85, prefs.flat ? 10 : 5.1)
    return
  }
  if (prefs.eye && !prefs.flat) {
    state.lensZoom = clamp(state.lensZoom * Math.exp(-by * 0.14), 0.76, 2.5)
    return
  }
  state.zoom = clamp(state.zoom + by, 2.6, 10)
}
addEventListener('keydown', (e) => {
  if (document.body.classList.contains('opening') || e.altKey || e.metaKey || e.ctrlKey) return
  const k = e.code
  if (e.target === $('rulerUrl') || e.target === $('airUrl')) {
    if (k === 'Escape') {
      e.preventDefault()
      e.target.hidden = true
      $('world').focus({ preventScroll: true })
    }
    return
  }
  if (paused()) {
    if (k === 'KeyM' && $('map').open) $('map').close()
    if ($('interiors').open && ['KeyM', 'KeyI'].includes(k) && e.target.tagName !== 'INPUT' && !e.repeat)
      $('interiors').close()
    return
  }
  if (state.mode === 'play' && controls.key(k, e.repeat)) {
    e.preventDefault()
    clearTimeout(tapHint)
    taps.reset()
    return
  }
  if (state.mode === 'avatar') {
    if (k === 'Escape') mode(previous)
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      e.preventDefault()
      state.rotation += k === 'ArrowLeft' ? -0.16 : 0.16
    }
    if (k === 'Equal' || k === 'NumpadAdd') showClose(true)
    if (k === 'Minus' || k === 'NumpadSubtract') showClose(false)
    return
  }
  if (state.mode === 'photo') {
    gallery.key(e)
    return
  }
  if (k === 'KeyI' && !e.repeat) {
    // Focus moves to the search box in this keydown handler. Suppress
    // the text insertion that would otherwise follow the shortcut.
    e.preventDefault()
    inside.browse()
    return
  }
  if (k === 'KeyP') {
    if (!e.repeat) gallery.enter()
    return
  }
  if (k === 'KeyV' && !prefs.flat && view) {
    if (!e.repeat) {
      if (state.mode === 'aerial') aerial.leave()
      else aerial.enter()
    }
    return
  }
  if (state.mode === 'aerial' && k !== 'KeyM') {
    aerial.key(e)
    return
  }
  if (k === 'Escape') {
    e.preventDefault()
    if (mouse.active()) {
      mouse.release()
      return
    }
    if (!e.repeat) dialog('preferences')
    return
  }
  if (k === 'KeyM' && !e.repeat) {
    openMap()
    return
  }
  if (state.mode === 'title') {
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      e.preventDefault()
      if (!e.repeat && !prefs.flat) {
        start.advance(k === 'ArrowRight' ? 1 : -1)
        $('visitView').focus({ preventScroll: true })
      }
    }
    if ((k === 'Enter' || k === 'Space') && document.activeElement === document.body) {
      e.preventDefault()
      mode('play')
    }
    return
  }
  if (k === 'KeyE' && !e.repeat && visitIndex < 0) {
    e.preventDefault()
    inside.interact()
    return
  }
  if (state.indoor && !e.repeat) {
    if (k === 'KeyG') {
      inside.outside()
      return
    }
    if (k === 'BracketLeft' || k === 'BracketRight') {
      inside.change(k === 'BracketLeft' ? -1 : 1)
      return
    }
  }
  if (k === 'KeyF' && !e.repeat && !prefs.flat) {
    mouse.toggle()
    return
  }
  if (k === 'KeyZ' && !e.repeat) {
    settings.pace(!prefs.walk)
    notice(prefs.walk ? 'Walking · Z to jog' : 'Jogging · Z to walk')
    return
  }
  if (mouse.active() && k === 'Tab') mouse.release()
  if (k === 'Space' && e.target.tagName === 'BUTTON' && e.target.matches(':focus-visible')) return
  if (['ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown', 'Space'].includes(k)) e.preventDefault()
  if (k === 'Space' && !e.repeat) jump()
  if (k === 'KeyC' && !e.repeat && !prefs.flat) {
    setCamera(!eyeMode())
    notice(eyeMode() ? 'First-person view' : 'Third-person view')
  }
  if (k === 'KeyR') arrive(home)
  if (k.startsWith('Key') && ['KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(k) && e.target.tagName === 'BUTTON')
    $(prefs.flat ? 'flat' : 'world').focus()
  if (k === 'Equal') zoom(-0.6)
  if (k === 'Minus') zoom(0.6)
  keys.add(k)
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', resetInputs)
function walkToTap(c, e) {
  if (state.indoor) {
    inside.walkPoint(c, e.clientX, e.clientY)
    return
  }
  const hit = view?.walkTarget(e.clientX / c.clientWidth, e.clientY / c.clientHeight)
  if (hit?.site) {
    selected = hit.site
    openMap()
    return
  }
  const spot = walkSpot(hit, p)
  const next = spot && pinAt(spot.x, spot.z)
  if (!next) {
    notice('Choose open ground or a campus building')
    return
  }
  if (p.seligLevel == null && dist(p, next) < 1.7) {
    notice('You’re already here')
    return
  }
  // Preserve the visitor's view as they walk to a nearby point.
  startRoute(next)
  if (goal) {
    toggleWalk()
    freeLook = true
  }
}
for (const c of [$('world'), $('flat')]) {
  c.addEventListener(
    'wheel',
    (e) => {
      if (state.mode === 'aerial')
        aerial.zoom(
          Math.exp(clamp(e.deltaY * (e.deltaMode ? 0.04 : 0.0016), -0.65, 0.65)),
          e.clientX,
          e.clientY,
        )
      else if (state.mode === 'play') zoom(e.deltaY * 0.006)
    },
    { passive: true },
  )
  c.oncontextmenu = (e) => {
    if (state.mode === 'aerial') e.preventDefault()
  }
  c.onpointerup = (e) => {
    const press = pointers.get(e.pointerId)
    if (
      state.mode === 'title' &&
      e.isPrimary &&
      press &&
      !e.button &&
      pointers.size === 1 &&
      !press.multiple
    )
      start.advance(titleSwipe(e.clientX - press.bx, e.clientY - press.by, innerWidth))
    if (state.mode === 'aerial' && press && !press.moved && !e.button) aerial.hit(e.clientX, e.clientY)
    if (!prefs.flat && state.mode === 'play' && visitIndex < 0 && !mouse.active()) {
      clearTimeout(tapHint)
      if (controls.tap(e, press)) {
        taps.reset()
      } else if (taps.release(e, press)) {
        explainedTap = true
        walkToTap(c, e)
      } else if (!explainedTap && press && !press.moved && !e.button && e.timeStamp - press.down < 350) {
        tapHint = setTimeout(() => {
          if (
            !prefs.hints ||
            mouse.active() ||
            paused() ||
            p.speed > 0.1 ||
            pointers.size ||
            goal ||
            !$('notice').hidden
          )
            return
          explainedTap = true
          notice((e.pointerType === 'mouse' ? 'Double-click' : 'Double-tap') + ' open ground to walk')
        }, 430)
      }
    }
    if (prefs.flat && state.mode === 'play' && press && !press.moved && !e.button && visitIndex < 0) {
      if (state.indoor) {
        inside.walkPoint(c, e.clientX, e.clientY)
        pointers.delete(e.pointerId)
        return
      }
      const { x, z, site } = targetAt(c.clientWidth, c.clientHeight, e.clientX, e.clientY, p, state.zoom)
      const next = site ?? pinAt(x, z)
      if (next) {
        startRoute(next)
        if (goal) toggleWalk()
      } else if (!goal) notice('Choose a landmark or open ground inside campus')
    }
    pointers.delete(e.pointerId)
  }
  c.onpointercancel = (e) => {
    taps.reset()
    pointers.delete(e.pointerId)
  }
  c.onpointerdown = (e) => {
    if (mouse.active() || document.body.classList.contains('opening')) return
    clearTimeout(tapHint)
    c.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, {
      down: e.timeStamp,
      x: e.clientX,
      y: e.clientY,
      bx: e.clientX,
      by: e.clientY,
      moved: false,
    })
    if (pointers.size > 1) for (const v of pointers.values()) v.moved = v.multiple = true
  }
  c.onpointermove = (e) => {
    const dragging = pointers.get(e.pointerId)
    if (!dragging) return
    if (Math.hypot(e.clientX - dragging.bx, e.clientY - dragging.by) > 4) dragging.moved = true
    const air = state.mode === 'aerial'
    if (pointers.size >= 2 && (air || state.mode === 'play')) {
      const other = [...pointers.values()].find((v) => v !== dragging)
      const before = Math.hypot(other.x - dragging.x, other.y - dragging.y)
      const after = Math.hypot(other.x - e.clientX, other.y - e.clientY)
      if (before > 12 && after > 12) {
        if (air) {
          aerial.zoom(
            before / after,
            (other.x + dragging.x) / 2,
            (other.y + dragging.y) / 2,
            (other.x + e.clientX) / 2,
            (other.y + e.clientY) / 2,
          )
        } else zoom((state.indoor?.zoom ?? state.zoom) * (before / after - 1))
      }
      dragging.x = e.clientX
      dragging.y = e.clientY
      return
    }
    const dx = e.clientX - dragging.x,
      dy = e.clientY - dragging.y
    dragging.x = e.clientX
    dragging.y = e.clientY
    if (air && dragging.moved) {
      if (e.shiftKey || e.buttons === 2)
        aerial.zoom(1, e.clientX - dx, e.clientY - dy, e.clientX, e.clientY)
      else aerial.drag(dx, dy)
    }
    if (state.mode === 'avatar') state.rotation += dx * 0.012
    if (dragging.moved && !mouse.active()) look(dx, dy)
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
function tick(dt) {
  if (state.indoor) {
    const here = state.indoor
    if (here.ride) {
      if (
        held('KeyW') ||
        held('KeyS') ||
        held('KeyA') ||
        held('KeyD') ||
        Math.hypot(stick.x, stick.y) > 0.05
      )
        here.ride.onward = null
      return stepRide(here, dt, prefs, note, notice)
    }
    const { x, z } = here.p
    stepInside(here, dt, held, stick, sprinting, prefs, note, notice)
    controls.progress(Math.hypot(here.p.x - x, here.p.z - z))
    if (here !== state.indoor || here.ride) return
    inside.through(held('KeyW') - held('KeyS') + stick.y, held('KeyD') - held('KeyA') + stick.x)
    return
  }
  const fromX = p.x,
    fromZ = p.z
  p.yaw += dt * 2.25 * (held('ArrowLeft') - held('ArrowRight'))
  p.pitch = clamp(
    p.pitch + dt * 1.25 * (held('ArrowDown') - held('ArrowUp')),
    prefs.eye ? -1.27 : -0.43,
    1.23,
  )
  const f = held('KeyW') - held('KeyS') + stick.y,
    r = held('KeyD') - held('KeyA') + stick.x
  const length = Math.hypot(f, r),
    yaw = prefs.flat ? PI : p.yaw
  if (length > 0.05 || held('ArrowLeft') || held('ArrowRight') || held('ArrowUp') || held('ArrowDown'))
    arrivalYaw = null
  if (arrivalYaw !== null) {
    p.pitch += (arrivalPitch - p.pitch) * (1 - Math.exp(-dt * 5))
    p.yaw = turn(p.yaw, arrivalYaw, 5, dt)
    p.face = turn(p.face, arrivalYaw, 8, dt)
  }
  if (trail && length > 0.05) endWalk()
  if (
    trail &&
    (held('ArrowLeft') ||
      held('ArrowRight') ||
      (p.seligLevel != null && (held('ArrowUp') || held('ArrowDown'))))
  )
    freeLook = true
  if (trail && p.seligLevel != null && !freeLook && !prefs.reduced) {
    // Look up the next rise or down the descending treads. Equal-height
    // segments turn across a landing, where the player needs to see ahead.
    const next = trail.find((q) => q.seligLevel !== p.seligLevel)
    const ascending = next?.seligLevel > p.seligLevel
    const pitch = ascending ? -0.088 : next && p.seligLevel ? 0.593 : prefs.eye ? 0.185 : 0.275
    p.pitch += (pitch - p.pitch) * (1 - Math.exp(-dt * 5.4))
  }
  const sprint = sprinting || held('ShiftLeft') || held('ShiftRight')
  const speed = travelSpeed(prefs.walk, sprint, length, trail)
  // Let a guided walk round the short landings at walking pace.
  // Explicit sprint and manual movement keep the normal controls.
  const turning = trail && p.seligLevel != null && !sprint
  const pace = turning ? Math.min(2.13, speed) : speed
  p.speed += (pace - p.speed) * (1 - Math.exp(-dt * 17))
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
  gravity(p, dt, fromX, fromZ)
  if (!goal && visitIndex < 0 && inside.through(f, r)) return
  const travel = Math.hypot(p.x - fromX, p.z - fromZ)
  controls.progress(travel)
  if (advanceStride(p.gait, dt, travel, p.jump > 0.001)) {
    note(107, 0.105, 0.027, 42)
  }
  trace()
  if (goal && line.length) {
    const next = line.find((q) => dist(p, q) > (p.seligLevel == null ? 2 : 0.72)) || goal
    const angle = (prefs.flat ? PI : p.yaw) - Math.atan2(next.x - p.x, next.z - p.z)
    $('direction').style.transform = 'rotate(' + angle + 'rad)'
  }
}
function resize() {
  start.cadence.wake()
  measureCreator()
  view?.resize(state.mode === 'photo')
  aerial.resize()
  const w = $('flat').clientWidth || innerWidth,
    h = $('flat').clientHeight || innerHeight
  const scale = Math.min(1.5, Math.sqrt(4000000 / (w * h)))
  $('flat').width = w * scale
  $('flat').height = h * scale
  if ($('map').open) atlas.draw()
  inside.draw()
}
addEventListener('resize', () => (state.mode === 'photo' ? gallery.fit() : resize()))
let last = 0,
  time = 0,
  prevMap = -1,
  lastLocalMinute = -1
function frame(now) {
  if (state.mode === 'title' && !start.cadence.next(now, prefs.reduced || prefs.flat)) {
    requestAnimationFrame(frame)
    return
  }
  // A link to a directory or map opens the dialog before the first
  // animation frame. Draw one background frame underneath it.
  const backdrop = state.mode === 'title' && !last
  const dt = Math.min(0.09, (now - last) / 1000)
  last = now
  if ($('cartLab').open && !document.hidden) cart.tick(dt)
  else if ((!paused() || backdrop) && !document.hidden) {
    if (prefs.light === 'Local' && !prefs.flat) {
      const now = new Date(),
        minute = Math.floor(now.getTime() / 60000)
      if (lastLocalMinute !== minute) {
        lastLocalMinute = minute
        $('light').innerHTML = icon('Local') + localTime(now).label
      }
    }
    time += dt
    if (state.mode === 'play') {
      tick(dt)
      if (time - prevMap > 0.048) {
        inside.hud(!!goal || visitIndex >= 0)
        if (!state.indoor) {
          if (!prefs.flat && controls.visible()) maps($('radar'), p, line, 'mini')
          const name = p.seligLevel == null ? areaAt(p.x, p.z) : westLocation(p),
            label = innerWidth <= 790 || innerHeight <= 560 ? shortName(name) : name
          const area = $('area')
          if (area.textContent !== label) area.textContent = label
          if (area.title !== name) area.title = name
        }
        prevMap = time
      }
    }
    if (state.mode === 'aerial') aerial.tick(dt)
    if (!prefs.flat) {
      try {
        view.render(state, dt, time)
      } catch (error) {
        console.warn('Switching to overhead mode', error)
        fallback()
      }
    }
    if (prefs.flat) {
      if (state.mode === 'photo' && state.photoRoom) drawPlan($('flat'), 'flat', state.photoRoom)
      else if (state.mode === 'photo') {
        const { x, z } = state.photoPin,
          site = sites[state.photo.site]
        const target = { x: site.tx, z: site.tz }
        maps($('flat'), state.photoPin, [], 'atlas', 1, {
          x: (x + target.x) / 2,
          z: (z + target.z) / 2,
          width: Math.max(96, 2.04 * dist(target, state.photoPin) + 34),
        })
      } else if (state.mode === 'play' && state.indoor) drawPlan($('flat'), 'flat', state.indoor)
      else maps($('flat'), p, line, state.mode === 'play' ? 'flat' : 'atlas', state.zoom / 6)
    }
  }
  requestAnimationFrame(frame)
}
// The browser can discard a WebGL context when a tab is in the
// background. Keep the scene and the current position for a restore,
// and allow navigation in the overhead view while 3D is unavailable.
let suspended = null
function fallback() {
  resetInputs()
  view = null
  prefs.flat = true
  if (state.mode === 'aerial') aerial.leave()
  if (state.mode === 'avatar') mode(previous)
  refresh()
  if (state.mode === 'photo') gallery.show()
  if (state.mode === 'play' && !paused()) $('flat').focus({ preventScroll: true })
  notice('3D unavailable · Overhead mode enabled')
}
$('world').addEventListener('webglcontextlost', (event) => {
  event.preventDefault()
  if (!view) return
  suspended = { scene: view, flat: prefs.flat }
  fallback()
})
$('world').addEventListener('webglcontextrestored', () => {
  // Three.js reinitializes its resources in its own event handler.
  // Wait for the dispatch to finish before restoring the route and light.
  requestAnimationFrame(() => {
    if (!suspended || $('world').getContext('webgl2')?.isContextLost()) return
    const { scene, flat } = suspended
    suspended = null
    try {
      view = scene
      view.forgetInterior()
      prefs.flat = flat
      refresh()
      view.customize(prefs)
      view.resetCamera(p, state.zoom)
      view.route(line)
      view.lighting()
      if (state.mode === 'photo') gallery.show()
      else resize()
      if (!prefs.flat) {
        if (state.mode === 'play' && !paused()) $('world').focus({ preventScroll: true })
        notice('3D view restored')
      } else notice('3D available · Overhead mode still on')
    } catch (error) {
      console.warn('Keeping overhead mode', error)
      fallback()
    }
  })
})
try {
  view = createView($('world'), prefs)
  view.customize(prefs)
} catch (e) {
  console.warn('Using overhead mode', e)
  fallback()
}
resize()
refresh()

// Links also work in the standalone file. Only recognized names and safe,
// walkable coordinates can become destinations. Ignore all other fragments.
function openLocation() {
  cancelSurvey()
  const link = readLink(location.hash)
  if (!link) return
  if (link.measurement && (!view || prefs.flat) && waitForSurvey(openLocation)) return
  if (link.mode === 'inside') {
    if (link.building) inside.enter(link.building, link.room, null, null, link.setup || null)
    else inside.browse()
    return
  }
  if ($('interiors').open) $('interiors').close()
  if (link.mode === 'view') {
    gallery.enter(link.shot)
    return
  }
  if (state.mode === 'photo') mode('title')
  if (link.mode === 'pin') {
    const destination = pinAt(link.x, link.z)
    if (!destination) {
      notice('That point is outside the walking area.')
      return
    }
    selected = destination
    arrive(destination)
    return
  }
  if (link.pin) link.site = pinAt(link.pin.x, link.pin.z)
  if (link.site) selected = link.site
  if (link.mode === 'visit') {
    arrive(link.site)
    return
  }
  if (link.mode === 'tour') {
    arrive(home)
    startRoute(itinerary[0], 0)
    return
  }
  if (link.mode === 'changes') {
    if (view && !prefs.flat) aerial.enter(link.project ?? projects[0], false, false, null, link.orbit)
    else {
      if ($('map').open) $('map').close()
      if (!$('preferences').open) dialog('preferences')
      settings.section('aboutTab')
      const notes = $('projectNotes').closest('details')
      notes.open = true
      const note = link.project ? $('note-' + link.project.code) : notes
      note.scrollIntoView({ block: 'start' })
    }
    return
  }
  if (link.measurement && (!view || prefs.flat)) {
    const { indices, feet } = link.measurement
    const [a, b] = indices.map((i) => returnAt(scanSource(), i))
    const { direct, horizontal, rise } = spanBetween(a, b)
    $('rangeText').textContent =
      'USGS lidar estimate from March 2025. Straight line ' +
      reading(direct, feet) +
      ', horizontal ' +
      reading(horizontal, feet) +
      ', elevation change ' +
      reading(rise, feet) +
      '.'
    if ($('map').open) $('map').close()
    if (!$('preferences').open) dialog('preferences')
    settings.section('aboutTab')
    $('rangeNotes').hidden = false
    $('rangeNotes').open = true
    $('rangeNotes').scrollIntoView({ block: 'center' })
    return
  }
  if (['aerial', 'scan', 'measure'].includes(link.mode) && view && !prefs.flat) {
    aerial.enter(link.site, link.mode === 'scan', link.mode === 'measure', link.measurement, link.orbit)
  } else {
    if ($('preferences').open) $('preferences').close()
    if ($('map').open) selectSite(selected)
    else openMap(true)
  }
}
export function launch(data) {
  installMedia(data)
  // Decode embedded images ahead of time. On Pages the rooms request
  // only the finishes in use, so a walk needn't download all of them.
  if (!prefs.flat && !data.previews) void warmFinishes()
  addEventListener('hashchange', openLocation)
  openLocation()
  requestAnimationFrame(frame)
  const ready = () => {
    $('splash').hidden = true
    document.body.classList.remove('opening')
    setTimeout(() => $('firstFrame')?.remove(), prefs.reduced ? 0 : 500)
  }
  // A deep link can expose the controls before a busy GPU presents its
  // first frame. Only the title has a still to fade and needs to wait.
  if (state.mode === 'title' && !paused()) requestAnimationFrame(ready)
  else ready()
}
