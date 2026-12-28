import { westApproach } from './selig-stair.js'
import { courtStair, northSteps } from './path-stairs.js'
import { officeDeck } from './office-stair.js'
import { blocked } from './campus.js'
import { clear } from './route.js'

// Recognize two deliberate releases on the same portion of the scene.
// Native dblclick varies across touch devices. Never count a pinch,
// long press, drag or a pair split across a menu transition.
export function sceneTaps() {
  let last = null
  function reset() {
    last = null
  }
  function release(event, press) {
    const { pointerType: type, clientX: x, clientY: y, timeStamp: t } = event
    if (!press || press.moved || event.button !== 0 || t - press.down > 385) {
      reset()
      return false
    }
    if (
      last &&
      last.type === type &&
      t - last.t <= 385 &&
      t >= last.t &&
      Math.hypot(last.x - x, last.y - y) <= (type === 'mouse' ? 9 : 27)
    ) {
      reset()
      return true
    }
    last = { type, x, y, t }
    return false
  }
  return { reset, release }
}

// Allow a standing point between the stair rails. A full 80 cm
// buffer would exclude clear treads beside the flagpoles.
export function roomForPin(x, z) {
  const narrow =
    westApproach(x, z) ||
    officeDeck(x, z) !== null ||
    courtStair(x, z) !== null ||
    (x > -86 && x < -81 && z > -28 && z < -22 && northSteps(x, z) !== null)
  return !blocked(x, z, narrow ? 0.508 : 0.8)
}

// Keep a shared destination clear of the camera and props. On a small
// screen a few pixels may put a valid ground hit just inside a trunk's
// extra margin. Try nearby points without crossing a solid or a ledge.
export function walkSpot(hit, player) {
  if (!hit || hit.site || blocked(hit.x, hit.z, 0.4)) return null
  if (roomForPin(hit.x, hit.z)) return hit
  const away = Math.atan2(player.z - hit.z, player.x - hit.x)
  for (const r of [0.085, 0.16, 0.23, 0.294, 0.414, 0.638]) {
    for (let i = 0; i < 12; i++) {
      const a = away + ((i % 2 ? -1 : 1) * Math.ceil(i / 2) * Math.PI) / 6
      const x = hit.x + r * Math.cos(a),
        z = hit.z + r * Math.sin(a)
      if (roomForPin(x, z) && clear(hit, { x, z }, 0.4)) return { x, z }
    }
  }
  return null
}
