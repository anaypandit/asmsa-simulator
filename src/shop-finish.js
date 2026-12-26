import { Color } from 'three'
import { existingFinish } from './shops.js'
import { shopPalette } from './woodshop.js'

// The August 2026 amendment includes painting the neighboring sheds.
// Preserve their measured shells. Swap only the cladding colors while
// showing this proposal, and restore the earlier survey on dismissal.
export function shopFinish(envelopes) {
  const changes = []
  const tint = new Color()
  const palette = new Map(
    Object.entries(existingFinish).map(([key, value]) => [
      new Color(value).getHex(),
      new Color(shopPalette[key]),
    ]),
  )
  for (const mesh of envelopes) {
    if (!['shop-west', 'shop-east'].includes(mesh.userData.shell)) continue
    const attr = mesh.instanceColor || mesh.geometry.attributes.color
    if (!attr) continue
    const painted = attr.array.slice()
    let found = false
    for (let i = 0; i < attr.count; i++) {
      const color = palette.get(tint.fromBufferAttribute(attr, i).getHex())
      if (!color) continue
      color.toArray(painted, 3 * i)
      found = true
    }
    if (found) changes.push({ attr, painted, original: attr.array.slice() })
  }
  let applied = false
  return (preview) => {
    if (applied === preview) return
    applied = preview
    for (const { attr, painted, original } of changes) {
      attr.array.set(preview ? painted : original)
      attr.needsUpdate = true
    }
  }
}
