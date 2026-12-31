import { buildingAt, buildingById } from './interior/catalog.js'
import { nextLight } from './daylight.js'
import { icon } from './icons.js'
import { orbitLink } from './links.js'
import { createRuler } from './ruler.js'
import { cancelSurvey, waitForSurvey } from './survey-loader.js'
import { projects, projectNotes } from './changes.js'
import { clamp, surface, north, sites } from './campus.js'
import { datum } from './elevation.js'
import {
  anchor,
  framing,
  lens,
  pan,
  pick,
  planExtent,
  project,
  projectOutline,
  rotate,
  stepOrbit,
  steerOrbit,
} from './orbit.js'

const $ = (id) => document.getElementById(id)
const aspect = () => innerWidth / innerHeight
const poise = (el, x, y) => {
  el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)'
}

export function createAerial({
  state,
  prefs,
  keys,
  mode,
  openMap,
  arrive,
  notice,
  location,
  select,
  openInterior,
}) {
  const ruler = createRuler(state, notice, () => {
    fit = 'span'
    goal = ruler.fit()
    current = { ...goal }
    redraw()
  })
  const markers = $('markers')
  const area = $('changeArea'),
    story = $('airStory')
  projectNotes($('projectNotes'))
  let previousLandmark = null
  let current,
    goal,
    camera,
    site = null,
    back = 'title',
    show = true,
    fit = true
  const slider = $('divider')
  let drawing = true
  const layers = $('planMode')
  const versions = ['planDesign', 'planShape', 'planBase'].map($)
  versions.forEach(
    (b, i) =>
      (b.onclick = () => {
        show = i !== 2
        drawing = i === 0
        if (site?.walks && show) {
          fit = drawing ? true : 'plan'
          goal = drawing ? framing(site, aspect(), innerHeight) : planExtent(site, innerWidth, innerHeight)
          if (prefs.reduced) current = { ...goal }
        }
        update()
        redraw()
      }),
  )
  let savedMarkers = true
  let copyTimer,
    copyId = 0
  const copy = $('shareAir'),
    url = $('airUrl')
  function resetCopy() {
    copyId++
    clearTimeout(copyTimer)
    copy.innerHTML = icon('link')
    url.hidden = true
  }
  function exposure(value) {
    state.airLight = value
    const button = $('airLight')
    button.innerHTML = icon(value)
    button.title = 'Cycle lighting · ' + value
    button.setAttribute('aria-label', 'Aerial lighting is ' + value + '. Change lighting.')
  }
  $('airLight').onclick = () => {
    exposure(nextLight(state.airLight))
    resetCopy()
    notice(state.airLight === 'Local' ? 'Live Hot Springs lighting' : state.airLight + ' lighting')
  }
  function shareLink() {
    const visible = state.compare && site?.project ? savedMarkers : show
    const layer = site?.project
      ? !visible
        ? 'base'
        : drawing && site.preview
          ? 'design'
          : 'outline'
      : visible
        ? 'labels'
        : 'clean'
    return orbitLink({
      site,
      pose: current,
      light: state.airLight,
      layer,
      split: state.compare ? state.split : null,
    })
  }
  copy.onclick = async () => {
    resetCopy()
    const link = shareLink(),
      request = copyId
    const valid = () => request === copyId && state.mode === 'aerial' && !state.measuring
    try {
      await navigator.clipboard.writeText(link)
      if (!valid()) return
      copy.innerHTML = icon('check')
      notice('Aerial view link copied')
      copyTimer = setTimeout(resetCopy, 2400)
    } catch {
      if (!valid()) return
      url.value = link
      url.hidden = false
      url.focus()
      url.select()
      notice('Copy the selected link')
    }
  }
  url.onblur = () => (url.hidden = true)
  function split(at) {
    state.split = clamp(Math.round(at), 0, 100)
    slider.style.left = state.split + '%'
    const clearance = innerWidth * (1 - state.split / 100)
    slider.classList.toggle('nearTools', clearance < Math.max(95, innerWidth * 0.032 + 70))
    slider.style.setProperty(
      '--handle-x',
      clamp(25 - (state.split / 100) * innerWidth, 0, 25) - clamp(25 - clearance, 0, 25) + 'px',
    )
    slider.setAttribute('aria-valuenow', state.split)
    slider.setAttribute('aria-valuetext', state.split + '% model, ' + (100 - state.split) + '% lidar')
  }
  split(50)
  function measure(on) {
    if (on && waitForSurvey(() => measure(true))) return
    if (on === !!state.measuring) return
    ruler.active(on)
    if (!on && fit === 'span') fit = false
    if (state.mode === 'aerial') $('world').focus({ preventScroll: true })
    update()
    redraw()
  }
  $('measure').onclick = () => measure(!state.measuring)
  $('rulerDone').onclick = () => measure(false)
  function compare(on) {
    if (on && waitForSurvey(() => compare(true))) return
    if (state.measuring) {
      measure(false)
      on = true
    }
    if (on === !!state.compare) return
    if (on) {
      savedMarkers = show
      show = false
      split(50)
    } else show = savedMarkers
    state.compare = on
    update()
    redraw()
  }
  $('compare').onclick = () => compare(!state.compare)
  let grabOffset = 0
  slider.onpointerdown = (e) => {
    if (e.button !== 0) return
    slider.setPointerCapture(e.pointerId)
    slider.focus({ preventScroll: true })
    grabOffset = e.clientX - (state.split * innerWidth) / 100
  }
  slider.onpointermove = (e) => {
    if (slider.hasPointerCapture(e.pointerId)) {
      const at = e.clientX < 4 ? 0 : e.clientX > innerWidth - 4 ? innerWidth : e.clientX - grabOffset
      split((100 * at) / innerWidth)
    }
  }
  slider.onkeydown = (e) => {
    const n = {
      ArrowLeft: -2,
      ArrowRight: 2,
      ArrowDown: -2,
      ArrowUp: 2,
      PageUp: 10,
      PageDown: -10,
      Home: -100,
      End: 100,
    }[e.code]
    if (n) {
      e.preventDefault()
      e.stopPropagation()
      split(state.split + n)
    }
  }
  const labels = sites.map((s) => {
    const el = document.createElement('button')
    el.className = 'airPin'
    el.textContent = s.id + 1
    if (s.legacy) el.classList.add('legacy')
    const name = document.createElement('span')
    name.textContent = s.name
    el.append(name)
    el.setAttribute('aria-label', s.name)
    el.title = s.name
    el.onclick = () => choose(s)
    markers.append(el)
    return { el, pos: anchor(s), id: s.id }
  })
  const extra = document.createElement('div')
  extra.id = 'airPoint'
  extra.hidden = true
  markers.append(extra)
  function interiorTarget() {
    if (!site || state.compare || state.measuring) return null
    return site.project ? buildingById(site.interior) : buildingAt(site.id)
  }
  function openSelected() {
    const b = interiorTarget()
    if (b) openInterior(b)
  }
  function update() {
    const measuring = !!state.measuring
    const comparing = !!state.compare && !measuring
    slider.hidden = $('scanKey').hidden = !comparing
    $('compare').setAttribute('aria-pressed', comparing)
    $('airCard').hidden = measuring
    copy.hidden = measuring
    $('airLight').hidden = measuring
    resetCopy()
    const project = !!site?.project
    $('labels').hidden = measuring || project
    const proposed = !!site?.preview
    const preview = project && !comparing && !measuring
    const model = preview && proposed && show && drawing
    state.planPreview = model ? site : null
    layers.hidden = !preview
    if (project) {
      versions[0].hidden = !proposed
      versions[1].textContent = site.walks
        ? 'Full plan'
        : site.concept
          ? 'Seed area'
          : site.roof
            ? 'Roofs'
            : 'Outline'
      layers.setAttribute('aria-label', site.name + ' layers')
      versions.forEach((b, i) => b.setAttribute('aria-pressed', i === (!show ? 2 : model ? 0 : 1)))
    }
    const interior = interiorTarget()
    const enter = $('airInside')
    enter.hidden = !interior
    if (interior) {
      const mode = interior.group
      const label = mode === 'project' ? 'Preview' : mode === 'history' ? 'View past' : 'Enter'
      enter.querySelector('span').textContent = label
      enter.title = label + ' · ' + interior.name + ' (E)'
      enter.setAttribute('aria-label', enter.title)
    }
    const placed = site?.id === -1
    extra.hidden = !placed
    $('land').querySelector('span').textContent = site
      ? 'Walk here'
      : back === 'play'
        ? 'Resume'
        : 'Start walk'
    $('airTitle').textContent = site?.name ?? 'ASMSA campus'
    const elevation = site ? ' · ~' + Math.round(surface(site.x, site.z) + datum) + ' m elevation' : ''
    const legacy = site?.legacy
    $('airCategory').textContent = site
      ? (placed
          ? 'Custom point'
          : legacy
            ? 'Former hospital'
            : 'Landmark ' + (site.id + 1) + ' / ' + sites.length) + elevation
      : 'Aerial view · Choose a point'
    labels.forEach(({ el, id }) => el.setAttribute('aria-pressed', id === site?.id))
    $('airHelp').hidden = measuring || state.compare || project || !prefs.hints
    $('updates').setAttribute('aria-pressed', project)
    $('airCard').classList.toggle('reading', preview)
    story.hidden = !preview
    $('land').querySelector('i').hidden = project
    for (const [id, label] of [
      ['airNext', 'Next'],
      ['airPrev', 'Previous'],
    ]) {
      const button = $(id)
      button.title = label + (project ? ' campus change' : ' landmark')
      button.setAttribute('aria-label', button.title)
    }
    if (project) {
      $('airCategory').textContent =
        site.status + ' · ' + (projects.indexOf(site) + 1) + ' / ' + projects.length
      story.querySelector('b').textContent = model
        ? 'Approximate design.'
        : !show
          ? site.roof
            ? '2025 site.'
            : 'Before construction.'
          : site.kind + '.'
      story.querySelector('span').textContent =
        !show && site.before ? site.before : site.walks && show && !model ? site.planText : site.text
      area.classList.toggle('roofs', !!site.roof)
      $('airPlan').hidden = !site.plan
      if (site.plan) {
        const link = $('airPlan').querySelector('a')
        link.href = model ? site.preview : site.plan
        link.textContent =
          (model ? site.previewLabel : (site.planLabel ?? 'Site plan')) +
          (model && site.image ? '' : ' (PDF)')
      }
      const link = story.querySelector('a')
      link.textContent = site.credit
      link.href = site.source
      if (comparing) $('airCategory').textContent = 'Project site · March 2025'
      $('land').querySelector('span').textContent = comparing ? 'Back to plan' : 'Landmarks'
    }
    markers.hidden = measuring || project || !show
    area.toggleAttribute('hidden', !preview || !show || model)
    $('labels').setAttribute('aria-label', project ? site.kind : 'Landmark markers')
    $('labels').setAttribute('aria-pressed', show)
  }
  function choose(s, instant = false) {
    cancelSurvey()
    if ((site?.project || s?.project) && site !== s) {
      show = true
      drawing = true
    }
    site = s
    if (site && !site.project) select(site)
    if (!site?.project) previousLandmark = site
    goal = framing(site, aspect(), innerHeight)
    fit = true
    const immediate = !current || instant || prefs.reduced
    if (immediate) current = { ...goal }
    if (state.mode === 'aerial') $('world').focus({ preventScroll: true })
    update()
    if (immediate) redraw()
  }
  function enter(s = null, scan = false, measuring = false, measurement, orbit) {
    if (state.mode !== 'aerial') back = state.mode === 'play' ? 'play' : 'title'
    $('notice').hidden = true
    mode('aerial')
    $('leaveAir').querySelector('span').textContent = back === 'play' ? 'Back to walk' : 'Back'
    if (state.measuring) measure(false)
    if (state.compare) compare(false)
    if (s?.project) {
      show = true
      drawing = true
    }
    exposure(orbit?.light ?? prefs.light)
    choose(s, true)
    if (orbit) {
      show = !['clean', 'base'].includes(orbit.layer)
      drawing = orbit.layer === 'design'
      fit = false
      goal = { ...orbit.pose }
      current = { ...goal }
      update()
    }
    function showSurvey() {
      if (scan || orbit?.split != null) compare(true)
      if (orbit?.split != null) {
        split(orbit.split)
        if (!s?.project) {
          show = orbit.layer === 'labels'
          update()
        }
      }
      if (measuring) {
        measure(true)
        ruler.load(measurement)
      }
      redraw()
    }
    const needsSurvey = scan || measuring || orbit?.split != null
    if (needsSurvey && !waitForSurvey(showSurvey)) showSurvey()
    else redraw()
  }
  function leave() {
    $('notice').hidden = true
    mode(back)
  }
  function resize() {
    if (state.mode !== 'aerial') return
    if (state.compare) split(state.split)
    // Changing orientation should frame the same place without moving
    // keyboard focus from the divider, toolbar or any open dialog.
    if (fit) {
      goal =
        (fit === 'span' && ruler.fit()) ||
        (fit === 'plan' && planExtent(site, innerWidth, innerHeight)) ||
        framing(site, aspect(), innerHeight)
      current = { ...goal }
    }
    redraw()
  }
  function next(delta) {
    if (site?.project) {
      choose(projects[(projects.indexOf(site) + delta + projects.length) % projects.length])
      return
    }
    const i = site && site.id >= 0 ? site.id : delta > 0 ? -1 : 0
    choose(sites[(i + delta + sites.length) % sites.length])
  }
  function land() {
    if (site?.project && state.compare) compare(false)
    else if (site?.project) choose(previousLandmark)
    else if (site) arrive(site)
    else mode('play')
  }
  function zoom(factor, x, y, toX = x, toY = y) {
    fit = false
    const cursor =
      x === undefined
        ? null
        : {
            x: x / innerWidth,
            y: y / innerHeight,
            toX: toX / innerWidth,
            toY: toY / innerHeight,
          }
    steerOrbit(goal, aspect(), factor, cursor, site?.project, state.measuring)
  }
  function drag(dx, dy) {
    fit = false
    rotate(goal, -dx * 0.006, dy * 0.004)
  }
  function hit(x, y) {
    if (state.measuring) return ruler.hit(camera, x, y)
    const point = pick(camera, x / innerWidth, y / innerHeight)
    const result = point?.site ?? (point && location(point.x, point.z))
    if (!result) {
      notice('Choose a landmark or open ground on campus')
      return
    }
    $('notice').hidden = true
    choose(result)
  }
  function key(e) {
    const k = e.code
    if (
      [
        'Escape',
        'Home',
        'ArrowDown',
        'ArrowUp',
        'ArrowLeft',
        'ArrowRight',
        'Equal',
        'Minus',
        'BracketLeft',
        'BracketRight',
      ].includes(k)
    )
      e.preventDefault()
    if (k === 'Escape' && !e.repeat) {
      if (state.measuring) measure(false)
      else leave()
      return
    }
    if (k === 'KeyE' && !e.repeat) {
      openSelected()
      return
    }
    if (k === 'KeyR' && !e.repeat) measure(!state.measuring)
    if (k === 'Backspace' && state.measuring) {
      e.preventDefault()
      if (!e.repeat) ruler.undo()
    }
    if (k === 'KeyL' && !e.repeat) compare(!state.compare)
    if (k === 'Home') choose(null)
    if (k === 'Equal' || k === 'NumpadAdd') zoom(0.85)
    if (k === 'Minus' || k === 'NumpadSubtract') zoom(1 / 0.85)
    if (k === 'BracketLeft') next(-1)
    if (k === 'BracketRight') next(1)
    if (k === 'Enter' && e.target === $('world') && !e.repeat) hit(innerWidth / 2, innerHeight / 2)
    if (state.mode === 'aerial') keys.add(k)
  }
  function redraw() {
    camera = state.lens = lens(current, aspect())
    const dir = Math.atan2(north[0], north[1])
    $('needle').style.transform = 'rotate(' + (camera.yaw - dir) + 'rad)'
    if (state.measuring) return ruler.draw(camera)
    if (!show || state.planPreview || (site?.project && state.compare)) return
    const w = innerWidth,
      h = innerHeight
    if (site?.project) {
      const pathData = (polygons) => {
        let shape = ''
        for (const polygon of polygons) {
          const points = projectOutline(camera, polygon)
          if (points.length < 3) continue
          // Consistent winding keeps overlapping roof faces filled together.
          const signed = points.reduce((sum, p, i) => {
            const q = points[(i + 1) % points.length]
            return sum + p.x * q.y - p.y * q.x
          }, 0)
          if (signed < 0) points.reverse()
          shape +=
            'M' + points.map((p) => (p.x * w).toFixed(1) + ',' + (p.y * h).toFixed(1)).join('L') + 'Z'
        }
        return shape
      }
      const shape = pathData(site.shapes)
      area.children[0].setAttribute('d', shape)
      area.children[1].setAttribute('d', shape)
      $('planWalks').setAttribute('d', site.walks ? pathData(site.walks) : '')
      return
    }
    const list = labels.map((item) => ({ ...item, pos: project(camera, item.pos) })).filter((q) => q.pos)
    list.sort((a, b) => (a.id === site?.id ? -1 : b.id === site?.id ? 1 : a.pos.depth - b.pos.depth))
    const placed = [],
      offsets = [
        [0, 0],
        [-5, -29],
        [7, 29],
        [-29, 0],
        [29, 0],
        [-22, 22],
        [22, -22],
        [22, 22],
        [-22, -22],
        [-40, 0],
        [-46, -16],
        [-46, 16],
        [0, 43],
        [0, -43],
      ]
    for (const item of labels) if (!list.some((q) => q.id === item.id)) item.el.hidden = true
    for (const { el, pos } of list) {
      const X = pos.x * w,
        Y = pos.y * h
      const sep = w < 760 || h < 500 ? 30 : 36
      const offset = offsets.find(([dx, dy]) => {
        const x = X + dx,
          y = Y + dy
        const mobile = w <= 760 || h <= 500
        const rail =
          x > w - (mobile ? 72 : Math.max(93, w * 0.032 + 67)) &&
          Math.abs(y - h * 0.48) < (h < 410 ? 107 : 144)
        if (rail) return false
        return (
          x > 15 &&
          x < w - 15 &&
          y > 18 &&
          y < h - 20 &&
          !placed.some(([a, b]) => Math.hypot(x - a, y - b) < sep - 1)
        )
      })
      el.hidden = !offset || X < 0 || X > w || Y < 0 || Y > h
      if (el.hidden) continue
      const [dx, dy] = offset
      const x = X + dx,
        y = Y + dy
      placed.push([x, y])
      el.style.setProperty('--lead', Math.hypot(dx, dy) + 'px')
      el.style.setProperty('--turn', Math.atan2(-dy, -dx) + 'rad')
      el.classList.toggle('tipDown', y < 94)
      el.classList.toggle('tipRight', x < 125)
      el.classList.toggle('tipLeft', x > w - 125)
      poise(el, x, y)
    }
    if (site?.id === -1) {
      const spot = project(camera, anchor(site))
      extra.hidden = !spot
      if (spot) poise(extra, spot.x * w, spot.y * h)
    }
  }
  function tick(dt) {
    const held = (k) => Number(keys.has(k))
    const dx = held('KeyD') - held('KeyA'),
      dy = held('KeyW') - held('KeyS')
    const yaw = held('ArrowLeft') - held('ArrowRight'),
      pitch = held('ArrowDown') - held('ArrowUp')
    if (dx || dy || yaw || pitch) {
      fit = false
      rotate(goal, dt * 1.46 * yaw, dt * pitch)
      if (dx || dy) pan(goal, dx * dt * goal.d * 0.41, dy * dt * goal.d * 0.41, site?.project)
    }
    if (stepOrbit(current, goal, dt, prefs.reduced)) redraw()
  }
  $('updates').onclick = () => {
    if (state.measuring) measure(false)
    if (state.compare) compare(false)
    show = true
    choose(site?.project ? previousLandmark : projects[0])
  }
  $('leaveAir').onclick = leave
  $('airMap').onclick = openMap
  $('airInside').onclick = openSelected
  $('land').onclick = land
  $('closer').onclick = () => zoom(0.76)
  $('wider').onclick = () => zoom(1 / 0.76)
  $('faceNorth').onclick = () => {
    fit = false
    goal.yaw = Math.atan2(north[0], north[1])
  }
  $('reframe').onclick = () => choose(null)
  $('airPrev').onclick = () => next(-1)
  $('airNext').onclick = () => next(1)
  $('labels').onclick = () => {
    show = !show
    update()
    redraw()
  }
  return { enter, leave, tick, resize, key, drag, zoom, hit, exposure, stopRuler: () => measure(false) }
}
