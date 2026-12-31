import { sites } from './campus.js'
import { indoorViews, photoPlace } from './interior/viewpoints.js'
import { photoPoint, viewpoints } from './viewpoints.js'

// Each frame has a walkable destination. Roof-height cameras lead to the
// corresponding path, never to a point suspended above the ground.
function indoors(code, fov, shift, lower, title) {
  const shot = indoorViews.find((v) => v.code === code)
  return { title: title || shot.title, shot, frame: { fov, shift, lower } }
}
function outside(title, index, from, to, fov, lift, drop) {
  const source = viewpoints.find((v) => (index === 5 ? v.code === 'plaza' : v.site === index))
  return { title, site: sites[index], from, to, fov, lift, drop, source }
}
export const tours = [
  outside('Student Center', 0, [24.03, 2.02, -22.22], [-0.6, 10.45, -0.1], 60, 0.06, 0.145),
  indoors('library', 78, 0.17, 0.32),
  outside('Clock tower', 1, [20.8, 5.2, -1], [11, 6.5, 30], 44, 1, 0.16),
  indoors('union', 60, 0.14, 0.19),
  outside('Selig Auditorium', 3, [28.4, 6.7, 14], [39, 6.4, -13.5], 51, 1.2, 0.106),
  indoors('life', 58, 0.09, 0.37),
  outside('CIC plaza', 5, [153, -3.6, 45.3], [124, -5.3, 78], 48, 1.3, 0.166),
  indoors('morris', 65, 0.09, 0.26, 'Morris Studio'),
]

export function titleSwipe(dx, dy, width) {
  return Math.abs(dx) > Math.max(34, Math.min(width * 0.09, 74), Math.abs(dy) * 1.38) ? -Math.sign(dx) : 0
}

// An idle title needs enough time for texture decoding and exposure to
// settle. After that the drifting camera only needs 30 fps. A still view
// needs occasional updates for the clock, local sun and late textures.
export function previewCadence() {
  let last = -Infinity,
    settle = 0
  function wake() {
    last = -Infinity
  }
  function next(now, still) {
    if (last === -Infinity) settle = now + 1050
    if (now >= settle && now - last < (still ? 980 : 31)) return false
    last = now
    return true
  }
  return { wake, next }
}

export function startScreen({ $, state, prefs, arrive, inside }) {
  const cadence = previewCadence()
  const rows = tours.map(() => $('viewProgress').appendChild(document.createElement('i')))
  const slide = () => tours[state.tour]
  function update() {
    cadence.wake()
    const show = state.mode === 'title' && !prefs.flat
    $('foot').hidden = !show
    if (!show) {
      state.titleRoom = state.titleView = null
      return
    }
    const { title, shot, source } = slide()
    state.titleView = shot || source
    if (shot && !state.titleRoom) state.titleRoom = photoPlace(shot)
    if (!shot) state.titleRoom = null
    $('viewName').textContent = title
    $('visitView').title = shot ? 'Explore this room' : 'Start at this landmark'
    $('visitView').setAttribute('aria-label', 'Start at ' + title)
    const status =
      title +
      ', ' +
      (shot ? 'approximate interior' : 'outside') +
      ', view ' +
      (state.tour + 1) +
      ' of ' +
      tours.length
    if ($('viewStatus').textContent !== status) $('viewStatus').textContent = status
    rows.forEach((marker, i) => marker.classList.toggle('current', i === state.tour))
  }
  function advance(step) {
    if (!step || state.mode !== 'title' || prefs.flat) return
    state.titleRoom = null
    state.tour = (state.tour + step + tours.length) % tours.length
    update()
  }
  $('prev').onclick = () => advance(-1)
  $('next').onclick = () => advance(1)
  $('visitView').onclick = () => {
    const { site, shot } = slide()
    if (shot) inside.enter(state.titleRoom.building, shot.room, null, photoPoint(shot), shot.setup)
    else arrive(site)
  }
  return { update, advance, cadence }
}
