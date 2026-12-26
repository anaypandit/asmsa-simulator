// Original reconstruction using ASMSA's Oct 2025 three-quarter illustration,
// July 2025 partial plan and Oct 2026 C401. Calibrate the front against
// 100 ft, the side against 40 ft. Door clearances are approximations.
// Proposed metal siding in the school perspective. The tint is an
// estimate, shared with the repaint option for the two older sheds.
export const shopPalette = { siding: '#d6c89f', ribs: '#c4b990', trim: '#434344' }
export const shopDesign = {
  axis: { x: -183.72, z: 26.64, a: 0.0559 },
  floor: 718.25, // US survey feet, NAVD88
  halfWidth: 15.24,
  halfDepth: 6.096,
  eave: 4.572,
  pitch: 1 / 12,
  window: { x: 7.468, w: 1.2192, base: 1.063, head: 2.278 },
  bays: [
    { id: 'studio', from: 'studio', x: -7.3152, w: 3.048, h: 3.048 },
    { id: 'store', from: 'storage', x: 0.686, w: 3.048, h: 3.048 },
  ],
  doors: [
    { id: 'studio-entry', from: 'studio', x: -4.648, w: 0.965, h: 2.167 },
    { id: 'store-entry', from: 'storage', x: -1.905, w: 0.965, h: 2.167 },
    { id: 'main', from: 'hall', x: 11.43, w: 0.965, h: 2.167 },
  ],
}
