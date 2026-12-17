import { measurementLink, sampleSpan } from './links.js'
import { datum } from './elevation.js'
import { scanSource } from './scan.js'
import { pickReturn, spanBetween, reading, returnAt, frameSpan } from './ranging.js'
import { project } from './orbit.js'

const $ = (id) => document.getElementById(id)
const place = (p) => (p.x * innerWidth).toFixed(1) + ',' + (p.y * innerHeight).toFixed(1)

export function createRuler(state, notice, frame) {
  const pins = [$('rulerA'), $('rulerB')]
  const strokes = $('rulerLayer').querySelectorAll('path')
  const points = []
  let feet = true,
    example = false
  let revision = 0
  const format = (v) => reading(v, feet)
  function draw(lens) {
    const [a, b] = points.map((p) => project(lens, p))
    const line = a && b ? 'M' + place(a) + 'L' + place(b) : ''
    strokes[0].setAttribute('d', line)
    strokes[1].setAttribute('d', line)
    const base = a && b && project(lens, { ...points[1], y: points[0].y })
    const triangle = base && Math.hypot((b.x - base.x) * innerWidth, (b.y - base.y) * innerHeight) > 9
    strokes[2].setAttribute('d', triangle ? 'M' + place(a) + 'L' + place(base) + 'L' + place(b) : '')
    for (const [i, p] of [a, b].entries()) {
      const el = pins[i]
      el.hidden = !p || p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1
      if (el.hidden) continue
      el.style.left = p.x * 100 + '%'
      el.style.top = p.y * 100 + '%'
      // Keep neighboring tags on opposite sides of the selected segment.
      const upper = !(a && b) || (i === 0 ? a.y <= b.y : b.y < a.y)
      const pad = example && i === 1 ? 80 : 53
      const clearance = innerHeight <= 500 ? 140 : innerWidth <= 581 ? 203 : 183
      const below =
        p.y * innerHeight < (innerHeight <= 500 || innerWidth <= 760 ? 106 : 146) ||
        (!upper && p.y * innerHeight < innerHeight - clearance)
      el.classList.toggle('below', below)
      const nearTools = Math.abs((p.y - 0.48) * innerHeight + (below ? 31 : -31)) < 125
      const rightPad = pad + (nearTools ? (innerWidth < 760 ? 59 : 96) : 0)
      el.firstElementChild.style.setProperty(
        '--nudge',
        Math.max(pad - p.x * innerWidth, 0) - Math.max(rightPad - (1 - p.x) * innerWidth, 0) + 'px',
      )
    }
  }
  function update() {
    const [a, b] = points
    const model = state.rulerModel
    $('rulerLayer').classList.toggle('onModel', model)
    $('rulerSource').textContent = model
      ? 'Model · scan points overlaid'
      : 'USGS lidar · Mar 2025 · Estimate'
    $('rulerUnit').textContent = feet ? 'ft' : 'm'
    $('rulerUnit').setAttribute('aria-label', feet ? 'Feet, switch to meters' : 'Meters, switch to feet')
    revision++
    $('rulerUrl').hidden = true
    $('rulerExample').hidden = !!a
    $('rulerCopy').hidden = !b
    $('rulerReset').hidden = $('rulerSwap').hidden = !a
    $('rulerSwap').setAttribute('aria-pressed', model)
    $('rulerSwap').querySelector('span').textContent = model ? 'Lidar' : 'Model'
    $('rulerSwap').setAttribute('aria-label', model ? 'Lidar, return to scan' : 'Show points on model')
    $('rulerSwap').title = model ? 'Return to scan to pick points' : 'Show scan points on the model'
    const heights = points.map((point, i) => {
      const label =
        (example ? (i === 0 ? 'CIC' : 'Upper court') : i === 0 ? 'A' : 'B') + '  ' + format(point.y + datum)
      pins[i].firstElementChild.textContent = label
      return label
    })
    $('rulerAlt').textContent = heights.length ? 'Elevation above NAVD88. ' + heights.join('. ') : ''
    const value = $('rulerValue'),
      detail = $('rulerDetail')
    if (!a) {
      value.textContent = 'Select two points'
      detail.textContent = 'Tap the scan or aim with WASD and press Enter.'
    } else if (!b) {
      value.textContent = 'A · ' + format(a.y + datum) + ' elevation'
      detail.textContent = model
        ? 'Return to lidar to select point B.'
        : 'Choose point B to measure from A.'
    } else {
      const { horizontal, rise, direct } = spanBetween(a, b)
      value.textContent = '≈ ' + format(direct) + ' straight line'
      detail.textContent =
        'Horizontal ' +
        format(horizontal) +
        ' · ' +
        (Math.abs(rise) < 0.005
          ? 'Level'
          : (rise > 0 ? 'Rise ' : 'Drop ') +
            (Math.abs(rise) < (feet ? 0.01524 : 0.05)
              ? feet
                ? '<0.1 ft'
                : '<0.1 m'
              : format(Math.abs(rise))))
    }
    draw(state.lens)
  }
  function reset() {
    example = false
    points.length = 0
    state.rulerModel = false
    update()
  }
  function load(measurement) {
    if (!measurement || document.readyState === 'loading') return
    feet = measurement.feet
    const [a, b] = measurement.indices.map((i) => returnAt(scanSource(), i))
    if (!a || !b) return
    points.splice(0, 2, a, b)
    example = measurement.indices.every((id, i) => id === sampleSpan.indices[i])
    state.rulerModel = false
    update()
    frame()
    $('world').focus({ preventScroll: true })
  }
  function fit() {
    return points.length === 2 ? frameSpan(points, innerWidth, innerHeight) : null
  }
  function active(on) {
    state.measuring = on
    $('measure').setAttribute('aria-pressed', on)
    $('rulerLayer').hidden = $('rulerCard').hidden = !on
    if (on) $('world').setAttribute('aria-describedby', 'rulerResult')
    else $('world').removeAttribute('aria-describedby')
    $('notice').hidden = true
    if (on) reset()
    else {
      revision++
      $('rulerUrl').hidden = true
    }
  }
  function hit(lens, x, y) {
    if (state.rulerModel) {
      notice('Switch to lidar to pick another scan point')
      return
    }
    const scan = scanSource()
    const point = pickReturn(scan, lens, x, y, innerWidth, innerHeight, $('world').height / innerHeight)
    if (!point) {
      notice('No scan point here. Choose a colored surface.')
      return
    }
    if (point.index === points[0]?.index) {
      notice('Select a different point or zoom in')
      return
    }
    $('notice').hidden = true
    // The initial point stays put until reset. Selecting again adjusts B.
    if (points.length === 2) points.pop()
    example = false
    points.push(point)
    update()
  }
  function undo() {
    example = false
    points.pop()
    state.rulerModel = false
    update()
    $('world').focus({ preventScroll: true })
  }
  $('rulerExample').onclick = () => load({ ...sampleSpan, feet })
  $('rulerCopy').onclick = async () => {
    if (points.length !== 2) return
    const requested = revision
    const href = measurementLink({ indices: points.map((p) => p.index), feet })
    const valid = () => state.mode === 'aerial' && state.measuring && requested === revision
    try {
      await navigator.clipboard.writeText(href)
      if (valid()) notice('Measurement link copied')
    } catch {
      if (!valid()) return
      const input = $('rulerUrl')
      input.value = href
      input.hidden = false
      input.focus()
      input.select()
      notice('Copy the selected measurement link')
    }
  }
  $('rulerUnit').onclick = () => {
    feet = !feet
    update()
  }
  $('rulerSwap').onclick = () => {
    state.rulerModel = !state.rulerModel
    $('notice').hidden = true
    update()
  }
  $('rulerReset').onclick = () => {
    reset()
    $('world').focus({ preventScroll: true })
  }
  return { active, hit, draw, undo, load, fit }
}
