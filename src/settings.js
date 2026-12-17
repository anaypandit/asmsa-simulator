// Keyboard-operable sections of the settings dialog. Keep the header and
// close action visible while the selected panel scrolls on short screens.
export function setupSettings($, prefs, save) {
  const tabs = Array.from($('preferences').querySelectorAll('[role="tab"]'))
  function section(id, focus = false) {
    for (const tab of tabs) {
      const active = tab.id === id
      const panel = $(tab.getAttribute('aria-controls'))
      panel.hidden = !active
      tab.setAttribute('aria-selected', active)
      tab.tabIndex = active ? 0 : -1
      if (active) {
        panel.scrollTop = 0
        if (focus) tab.focus({ preventScroll: true })
      }
    }
  }
  for (const [index, tab] of tabs.entries()) {
    tab.onclick = () => section(tab.id)
    tab.onkeydown = (e) => {
      const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[e.key]
      if (next === undefined) return
      e.preventDefault()
      section(tabs[(next + tabs.length) % tabs.length].id, true)
    }
  }
  function persist() {
    const written = save()
    $('remember').checked = prefs.remember
    $('saveProblem').hidden = written
    $('saveProblem').textContent = written
      ? ''
      : 'Your browser blocked the change to saved settings. You can keep playing.'
  }
  function speed() {
    $('turnSpeed').value = prefs.turn
    $('turnSpeed').setAttribute('aria-valuetext', prefs.turn + ' percent')
    $('turnValue').value = prefs.turn + '%'
  }
  function pace(walk) {
    prefs.walk = walk
    $('pace').value = walk ? 'walk' : 'jog'
    $('paceHint').textContent = walk ? 'Walk' : 'Move'
    persist()
  }
  $('turnSpeed').oninput = (e) => {
    prefs.turn = Number(e.target.value)
    speed()
  }
  $('turnSpeed').onchange = persist
  $('pace').onchange = (e) => pace(e.target.value === 'walk')
  $('remember').onchange = (e) => {
    prefs.remember = e.target.checked
    persist()
  }
  $('resume').onclick = () => $('preferences').close()
  $('cap').checked = prefs.cap
  $('remember').checked = prefs.remember
  $('pace').value = prefs.walk ? 'walk' : 'jog'
  $('paceHint').textContent = prefs.walk ? 'Walk' : 'Move'
  speed()
  return { section, persist, pace }
}
