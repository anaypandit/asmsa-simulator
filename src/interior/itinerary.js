import { maps } from '../maps.js'
import { drawPlan, projection } from './map.js'
import { westDiagram } from './west-diagram.js'
import { previewCache, previewTrip } from './preview.js'

const metres = (n) => (n < 0.5 ? '<1 m' : Math.round(n) + ' m')
const stepsText = (n) => (n === 1 ? '1 step' : n + ' steps')
const context = (step) =>
  step.west && !step.floor
    ? 'Selig west stair'
    : step.floor
      ? step.building.short + ' · Floor ' + step.floor.label
      : 'Campus grounds'
function instruction({ kind, target, stairOnly, west }) {
  switch (kind) {
    case 'elevator':
      return 'Elevator to floor ' + target
    case 'stairs':
      return 'Stairs to floor ' + target
    case 'link':
      return 'Cross to ' + target
    case 'exit':
      if (west) return 'Exit onto the west stair'
      return stairOnly ? 'Take the outside stairs down' : 'Exit via ' + target
    case 'outside':
      if (west === 'path') return 'Descend the west stair to the path'
      if (west) return 'Enter ' + target + ' on floor ' + west + ' via the west stair'
      return stairOnly ? 'Take the outside stairs up to ' + target : 'Walk to ' + target
    default:
      return 'Arrive at ' + target
  }
}

// Frame only the relevant part of a floor, with a little room to
// orient yourself. A short arrival segment need not fill the screen.
function paint(canvas, step, here, destination) {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  if (w < 2 || h < 2) return
  const { line, floor } = step
  const xs = line.map((p) => p.x),
    zs = line.map((p) => p.z)
  const l = Math.min(...xs),
    r = Math.max(...xs),
    t = Math.min(...zs),
    b = Math.max(...zs)
  const x = (l + r) * 0.5,
    z = (t + b) * 0.5
  if (floor) {
    const base = projection(w, h, floor, 'plan').scale
    const scale = Math.min(
      w / (r - l + 5.4),
      h / (b - t + 5.4),
      (w - 30) / Math.max(1, r - l),
      (h - 30) / Math.max(1, b - t),
      32,
    )
    drawPlan(canvas, 'plan', here, floor, destination, null, { x, z, zoom: scale / base }, step)
  } else {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    if (step.west) return westDiagram(canvas, line, w, h)
    const a = line[0],
      next = line.find((p) => Math.hypot(a.x - p.x, a.z - p.z) > 0.4) || line.at(-1)
    const yaw = Math.atan2(next.x - a.x, next.z - a.z)
    const width = Math.max(55, (r - l + 10) * 1.16, ((b - t + 10) * 1.16 * w) / h)
    maps(canvas, { ...a, yaw }, line, 'atlas', 1, { x, z, width })
  }
}

export function itinerary($, state, prefs, draw) {
  const modal = $('interiors'),
    guide = $('levelGuide'),
    list = $('routeSteps'),
    trigger = $('previewTrip')
  const summary = $('walkSummary'),
    canvas = $('stepCanvas'),
    back = $('routeBack')
  let cache,
    preview,
    destination,
    timer,
    frame,
    expanded,
    index = 0
  function redraw() {
    if (list.hidden || !preview) return
    const { steps } = preview
    paint(
      canvas,
      steps[index],
      index === 0 ? state.indoor : null,
      index === steps.length - 1 ? destination : null,
    )
  }
  function select(i) {
    if (!preview || i < 0 || i >= preview.steps.length) return
    index = i
    const { steps } = preview
    for (let j = 0; j < list.children.length; j++) list.children[j].setAttribute('aria-pressed', j === i)
    $('stepLabel').textContent =
      (steps.length > 1 ? i + 1 + ' / ' + steps.length + ' · ' : '') + context(steps[i])
    $('prevStep').disabled = i === 0
    $('nextStep').disabled = i === steps.length - 1
    $('prevStep').hidden = $('nextStep').hidden = steps.length === 1
    if (steps.length > 1) list.children[i].scrollIntoView({ block: 'nearest' })
    redraw()
  }
  function details(open) {
    if (open === !list.hidden) return
    if (open) {
      expanded = guide.classList.contains('largePlan')
      guide.classList.remove('largePlan')
    } else guide.classList.toggle('largePlan', expanded)
    for (const id of ['levelButtons', 'diagram', 'byRoom', 'basisRow']) $(id).hidden = open
    list.hidden = $('stepView').hidden = $('routeHeader').hidden = !open
    trigger.setAttribute('aria-expanded', open)
    guide.classList.toggle('singleStep', open && preview.steps.length === 1)
    if (!open) return
    const { steps, distance } = preview
    $('routeTotal').textContent =
      (distance < 0.5 ? '' : '≈ ') +
      metres(distance) +
      ' · ' +
      (steps.length === 1 ? 'Same floor' : stepsText(steps.length))
    list.replaceChildren()
    for (const [i, step] of steps.entries()) {
      const button = document.createElement('button'),
        title = document.createElement('strong'),
        info = document.createElement('small')
      const number = document.createElement('span')
      number.textContent = String(i + 1)
      title.textContent = instruction(step)
      info.textContent = context(step) + ' · ' + metres(step.distance)
      button.append(number, title, info)
      button.onclick = () => select(i)
      list.append(button)
    }
    select(0)
    back.focus({ preventScroll: true })
  }
  trigger.onclick = () => details(true)
  back.onclick = () => {
    details(false)
    draw()
    trigger.focus({ preventScroll: true })
  }
  $('prevStep').onclick = () => select(index - 1)
  $('nextStep').onclick = () => select(index + 1)
  modal.addEventListener('cancel', (e) => {
    if (list.hidden) return
    e.preventDefault()
    back.click()
  })
  new ResizeObserver(redraw).observe(canvas)
  function reset(release = false) {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    details(false)
    trigger.hidden = true
    summary.textContent = ''
    preview = undefined
    if (release) {
      cache = undefined
      list.replaceChildren()
    }
  }
  modal.addEventListener('close', () => {
    if (!modal.open) reset(true)
  })
  function request(building, room) {
    reset()
    if ($('roomWalk').hidden || !modal.open) return
    destination = room
    const here = state.indoor
    // Wait briefly for rapid keyboard selections to settle. Yield on
    // long trips between each floor or outdoor field, not per frame
    // of the game. Selection changes cancel both kinds of work.
    const sequence = previewTrip(here, state.p, building, room.id, prefs, (cache ??= previewCache()))
    function advance() {
      if (!modal.open || guide.hidden) return
      const start = performance.now()
      let result
      do {
        result = sequence.next()
      } while (!result.done && performance.now() - start < 7)
      if (!result.done) {
        frame = requestAnimationFrame(advance)
        return
      }
      preview = result.value
      if (!preview) return
      const { steps, distance } = preview
      if (distance < 0.5 && steps.length === 1 && here?.room === room) {
        summary.textContent = 'You are here.'
        return
      }
      const via = steps.some((s) => s.kind === 'elevator')
        ? 'Elevator'
        : steps.some((s) => s.kind === 'stairs' || s.stairOnly)
          ? 'Stairs'
          : steps.some((s) => s.kind === 'outside')
            ? 'Outdoors'
            : steps.some((s) => s.kind === 'link')
              ? 'Passage'
              : 'Preview'
      trigger.querySelector('strong').textContent =
        distance < 0.5 ? metres(distance) : '≈ ' + metres(distance)
      trigger.querySelector('span').textContent = via
      const label = 'About ' + Math.max(1, Math.round(distance)) + ' m · ' + stepsText(steps.length)
      trigger.setAttribute('aria-label', 'Preview route to ' + room.name + '. ' + label)
      trigger.title = 'Preview walking route · ' + label
      summary.textContent = label + '. ' + steps.map(instruction).join('. ') + '.'
      trigger.hidden = false
      draw()
    }
    timer = setTimeout(advance, 70)
  }
  return {
    request,
    reset,
    get step() {
      return trigger.hidden ? undefined : preview?.steps.at(-1)
    },
    get legs() {
      return preview?.legs.slice()
    },
  }
}
