import { MathUtils } from 'three'

// Use the unobscured part of the canvas as the portrait frame. Shifting
// the gate instead of rotating the camera keeps the person centred in it
// when a phone changes orientation or the panel height changes.
const outfit = { optics: [72, 4.27], exposure: [1.8] }
const face = { optics: [75, 1.58], exposure: [3.2] }

export function fitCharacter(camera, state, x, y, z) {
  const { w, h, width, height } = state.stage
  const close = state.portrait
  const distance = close ? 1.63 : 4.3
  const centre = close ? 1.558 : 0.898
  const density = close ? Math.min(h / 0.614, w / 0.782) : Math.min((0.779 * h) / 1.8, (0.749 * w) / 0.69)
  camera.fov = MathUtils.radToDeg(2 * Math.atan(height / (2 * distance * density)))
  camera.setViewOffset(width, height, (width - w) / 2, (height - h) / 2, width, height)
  const angle = 0.347
  camera.position.set(
    x + Math.sin(angle) * distance,
    y + (close ? 1.574 : 1.205),
    z + Math.cos(angle) * distance,
  )
  camera.lookAt(x, y + centre, z)
  return close ? face : outfit
}
