// The 48 m detail texture covers the whole blend even when the camera
// is about to cross the next update threshold. Quantization to 6 m keeps
// shared texels in exactly the same place at both pixel densities.
export const span = 48,
  fadeStart = 12,
  fadeEnd = 18
export const windowSize = (compact) => (compact ? 960 : 1536)
export function windowOrigin(x, z, ox = Infinity, oz = Infinity) {
  if (Math.abs(ox - x) <= 5.5 && Math.abs(oz - z) <= 5.5) return null
  return [6 * Math.round(x / 6), 6 * Math.round(z / 6)]
}
