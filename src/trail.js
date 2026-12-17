import * as T from 'three'
import { surface, clamp, dist } from './campus.js'

// Keep the end of the trail attached to the tapped ground, including on
// stairs and sloping lawns. Lower the diamond on the final approach so
// it doesn't fill the view or cover the facade at eye level.
export function destinationMarker(scene) {
  const marker = new T.Group()
  const gold = new T.MeshBasicMaterial({ color: '#ffbd2f', side: T.DoubleSide })
  const gem = new T.Mesh(new T.OctahedronGeometry(0.413), gold)
  const n = 44
  const ring = new T.RingGeometry(0.363, 0.472, n)
  const halo = new T.Mesh(ring, gold)
  const positions = ring.getAttribute('position')
  marker.add(halo, gem)
  marker.visible = false
  scene.add(marker)
  function setTarget(end) {
    marker.visible = !!end
    if (!end) {
      point = null
      return
    }
    if (point && point.x === end.x && point.z === end.z) return
    point = { x: end.x, z: end.z }
    const { x, z } = point
    const base = surface(x, z)
    marker.position.set(x, base, z)
    const angles = Array.from({ length: n }, (_, i) => (i * Math.PI * 2) / n)
    // Lift each segment to the higher of its two sides at a riser.
    const heights = angles.map((a) =>
      Math.max(...[0.363, 0.472].map((r) => surface(x + r * Math.cos(a), z + r * Math.sin(a)) - base)),
    )
    for (let i = 0; i < positions.count; i++) {
      const j = (i % (n + 1)) % n,
        a = angles[j]
      const r = i <= n ? 0.363 : 0.472
      const height = Math.max(heights[j], heights[(j + n - 1) % n], heights[(j + 1) % n])
      positions.setXYZ(i, r * Math.cos(a), height + 0.052, r * Math.sin(a))
    }
    positions.needsUpdate = true
    ring.computeBoundingSphere()
  }
  let point = null
  function update(p, enabled, angle) {
    marker.visible = !!point && enabled
    if (!marker.visible) return
    const d = dist(p, point)
    const f = clamp((d - 2) / 23, 0, 1)
    gem.position.y = 0.34 + 2.05 * f
    gem.scale.setScalar(0.29 + 0.71 * f)
    gem.rotation.y = angle
    gem.visible = d > 1.32
  }
  return { setTarget, update }
}
