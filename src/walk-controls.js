// A clean view for looking around. Navigation, drag, zoom and the camera
// still work. No hidden button can retain focus. The next plain tap,
// navigation shortcut or Tab restores every control.
export function walkControls($, state, prefs) {
  const body = document.body
  const toggle = $('hideControls')
  const message = $('showControls')
  const commands = new Set([
    'Tab',
    'Escape',
    'KeyR',
    'KeyM',
    'KeyI',
    'KeyP',
    'KeyV',
    'KeyE',
    'KeyG',
    'BracketLeft',
    'BracketRight',
  ])
  let hidden = false,
    timer,
    travel = 0

  function show() {
    if (!hidden) return
    hidden = false
    clearTimeout(timer)
    body.classList.remove('clearView')
    message.hidden = true
  }
  function reset() {
    show()
    travel = 0
    $('keys').classList.remove('learned')
  }
  function enable(on) {
    toggle.hidden = !on
    if (!on) show()
  }
  function hide() {
    if (state.mode !== 'play' || prefs.flat || hidden || toggle.hidden) return
    hidden = true
    $('notice').hidden = true
    body.classList.add('clearView')
    $('world').focus({ preventScroll: true })
    message.hidden = false
    timer = setTimeout(() => {
      message.hidden = true
    }, 2400)
  }
  toggle.onclick = () => {
    $('preferences').close()
    hide()
  }
  function key(k, repeat) {
    if (k === 'KeyH' && !toggle.hidden) {
      if (!repeat) hidden ? show() : hide()
      return true
    }
    if (!hidden || !commands.has(k)) return false
    show()
    return k === 'Escape'
  }
  function tap(e, press) {
    if (!hidden) return false
    if (press && !press.moved && !e.button) show()
    return true
  }
  // Learn the shortcuts at a standstill, then let the path fill the view.
  function progress(distance) {
    if (travel >= 3 || !prefs.hints || prefs.flat) return
    travel += distance
    if (travel >= 3) $('keys').classList.add('learned')
  }
  return { enable, reset, show, key, tap, progress, visible: () => !hidden }
}
