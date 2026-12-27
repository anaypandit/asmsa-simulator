import { previewCache } from './preview.js'
import { acrossCenter, crossingRoute } from './court-route.js'

// Keep the default route outdoors. Comparing two paths is independent of
// the current walk and must never move the player, even on a rapid re-pick.
export function mapChoices($, state, prefs, display, icon) {
  const dialog = $('map'),
    panel = $('walkOptions'),
    outside = $('viaGrounds'),
    inside = $('viaCenter')
  const label = $('path').querySelector('span'),
    mark = $('path').querySelector('i')
  let frame, cache, choice
  function action(indoor) {
    label.textContent = indoor ? 'Auto-walk' : 'Show route'
    mark.innerHTML = icon(indoor ? 'walk' : 'route')
    outside.setAttribute('aria-pressed', String(!indoor))
    inside.setAttribute('aria-pressed', String(indoor))
  }
  function reset() {
    cancelAnimationFrame(frame)
    panel.hidden = true
    choice = null
    outside.onclick = inside.onclick = null
    $('placeRange').classList.remove('visuallyHidden')
    $('walkBrief').textContent = ''
    action(false)
  }
  dialog.addEventListener('close', () => {
    if (!dialog.open) {
      reset()
      cache = null
    }
  })
  function compare(site, preview) {
    if (state.indoor || !acrossCenter(state.p, site) || !preview.length) return
    const route = crossingRoute(state.p, site, preview, prefs, (cache ??= previewCache()))
    function advance() {
      if (!dialog.open) return
      let next
      const start = performance.now()
      do {
        next = route.next()
      } while (!next.done && performance.now() - start < 6)
      if (!next.done) {
        frame = requestAnimationFrame(advance)
        return
      }
      const result = next.value
      if (!result) return
      const a = Math.round(result.outdoors) + ' m'
      const b = Math.round(result.distance) + ' m'
      const method = result.lift ? 'elevator' : 'stairs'
      outside.querySelector('small').textContent = a
      inside.querySelector('small').textContent = b
      inside.setAttribute('aria-label', 'Via Student Center, ' + method + ', about ' + b + ' walking')
      outside.setAttribute('aria-label', 'Outside, about ' + a + ' walking')
      const hint = $('placeRange')
      hint.classList.add('visuallyHidden')
      panel.hidden = false
      function choose(indoor) {
        choice = indoor ? result : null
        action(indoor)
        hint.textContent = indoor
          ? ' · Via Student Center, ' + method + ', about ' + b + ' walking. Blue marks the indoor portion.'
          : ' · Outside, about ' + a + ' walking. A shorter walk through the Student Center is available.'
        const story = $('placeStory')
        story.textContent = site.info
        if (indoor) {
          const forward = result.legs[0].entry.door.from === 'tower'
          const suffix = forward ? 'B2 to 1' : '1 to B2'
          story.textContent =
            'Blue marks the indoor walk between the tower and Dolphin Bay Café. Take the ' +
            method +
            ' from ' +
            suffix +
            '.'
          $('walkBrief').textContent = 'Tower ' + method + ' · ' + suffix
        } else $('walkBrief').textContent = 'Follow the gold path outside.'
        display(indoor ? result.line : preview)
      }
      inside.onclick = () => choose(true)
      outside.onclick = () => choose(false)
      choose(false)
    }
    frame = requestAnimationFrame(advance)
  }
  return {
    reset,
    compare,
    get legs() {
      return choice?.legs
    },
  }
}
