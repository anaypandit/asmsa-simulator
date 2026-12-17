// Pointer lock is optional. Ordinary dragging stays available when a browser
// doesn't support it or doesn't grant the request. Never capture on load.
export function mouseLook($, ready, rotate, announce) {
  const canvas = $('world')
  const supported =
    typeof canvas.requestPointerLock === 'function' && typeof document.exitPointerLock === 'function'
  const active = () => document.pointerLockElement === canvas
  const release = () => {
    if (active()) document.exitPointerLock()
  }
  $('captureLabel').hidden = $('captureKey').hidden = !supported
  const denied = () => {
    if (ready()) announce('Mouse look unavailable · drag to look')
  }
  function toggle() {
    if (active()) {
      release()
      return
    }
    if (!ready()) return
    if (!supported) {
      denied()
      return
    }
    try {
      // Older implementations only signal failure through pointerlockerror.
      canvas.requestPointerLock()?.catch(denied)
    } catch {
      denied()
    }
  }
  document.addEventListener('pointerlockerror', denied)
  document.addEventListener('pointerlockchange', () => {
    const locked = active()
    if (locked && !ready()) {
      release()
      return
    }
    $('mouseHint').textContent = locked ? 'Esc to release' : 'Drag to look'
    if (locked) {
      canvas.focus({ preventScroll: true })
      announce('Mouse look on · Esc to release')
    }
  })
  document.addEventListener('mousemove', (e) => {
    if (active() && ready() && (e.movementX || e.movementY)) rotate(e.movementX * 0.48, e.movementY * 0.62)
  })
  return { active, release, toggle }
}
