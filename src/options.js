// Keep preferences separate from navigation, sound and device state.
// A visitor can opt into remembering a short allowlist on this browser.
const storageKey = 'asmsa-simulator.play.v1'
const bools = ['eye', 'hints', 'walkers', 'cap', 'walk', 'reduced', 'elevators']
export const lighting = ['Day', 'Sunset', 'Dusk', 'Night', 'Local', 'Cloudy']

export const walkSpeed = 1.45
export function travelSpeed(walking, sprinting, stick, following) {
  const speed = sprinting ? 8.3 : walking ? walkSpeed : 3.85
  return speed * (following ? 1 : Math.min(1, stick))
}

function allow(values, palettes) {
  const out = {}
  if (!values || typeof values !== 'object' || Array.isArray(values)) return out
  for (const name of bools) if (typeof values[name] === 'boolean') out[name] = values[name]
  for (const [name, options] of Object.entries(palettes)) {
    const n = values[name]
    if (Number.isInteger(n) && n >= 0 && n < options.length) out[name] = n
  }
  if (Number.isInteger(values.cut) && values.cut >= 0 && values.cut < 3) out.cut = values.cut
  const turn = values.turn
  if (Number.isInteger(turn) && turn >= 40 && turn <= 180) out.turn = turn
  if (lighting.includes(values.light)) out.light = values.light
  return out
}

export function preferences(palettes, reduced, getStore = () => window.localStorage) {
  const prefs = {
    light: 'Day',
    sound: false,
    reduced,
    flat: false,
    eye: false,
    hints: true,
    walkers: true,
    elevators: false,
    cap: false,
    cut: 0,
    walk: false,
    turn: 100,
    remember: false,
  }
  for (const key of Object.keys(palettes)) prefs[key] = 0
  let saved = null
  try {
    const raw = getStore().getItem(storageKey)
    const clean = allow(JSON.parse(raw), palettes)
    if (Object.keys(clean).length) {
      Object.assign(prefs, clean)
      // A later system request for less motion always takes priority on load.
      prefs.reduced ||= reduced
      prefs.remember = true
      saved = raw
    }
  } catch {
    // Private windows, embedded views and file URLs can restrict storage.
  }

  function save() {
    try {
      if (prefs.remember) {
        const data = JSON.stringify(allow(prefs, palettes))
        if (data !== saved) getStore().setItem(storageKey, data)
        saved = data
      } else if (saved !== null) {
        getStore().removeItem(storageKey)
        saved = null
      }
      return true
    } catch {
      // If removal failed, do not imply that the old settings were cleared.
      prefs.remember = saved !== null
      return false
    }
  }
  return { prefs, save }
}
