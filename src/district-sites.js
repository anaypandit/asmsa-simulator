// Local frames for the two neighbouring roofs closest to a walker.
// Heights are metres above NAVD88 206 m, as on the rest of the site.
// Horizontal axes are fitted to the March 2025 roof planes. Keep the
// rear wall test independent of the rendering code.
function surveySite(x, z, degrees) {
  const c = Math.cos((degrees * Math.PI) / 180),
    s = Math.sin((degrees * Math.PI) / 180)
  return ([u, v]) => [x + c * u + s * v, z - s * u + c * v]
}
export const cedarSite = surveySite(-78.8, -112.6, -3.6)
export const whittingtonSite = surveySite(126.32, 133.35, 8)

export function footprint(x0, x1, z0, z1) {
  return [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ]
}
export function ring(u, v, r, n) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((1 - 2 * i) * Math.PI) / n
    return [u + r * Math.cos(a), v + r * Math.sin(a)]
  })
}
export const main = footprint(-15.21, -1.19, -7.06, 6.94)
export const wing = footprint(-18.7, -7.18, -9.46, -1.93)
export const alcove = footprint(-7.61, -5.74, -9.32, -6.94)
export const turret = (r) => ring(-8.9, -9.25, r, 16)
export const eaves = footprint(-15.81, -0.62, -7.51, 7.434)
export const wingEaves = footprint(-19.194, -6.948, -9.923, -1.59)
const arc = [
  [-1.38, 6.69],
  [1.2, 6.55],
  [3.109, 5.916],
  [4.423, 4.815],
  [5.18, 3.31],
  [5.61, 2.38],
  [5.71, 1.77],
]
export const porch = [
  ...arc,
  ...arc
    .slice()
    .reverse()
    .map(([u, v]) => [u, -v]),
]

// Short columns, the balcony overhang and the eaves affect the camera
// at different heights. Leave room to pass below the projecting roofs.
const loop = (points) => [...points, points[0]].map(whittingtonSite)
export const rearEdges = [
  [loop(main), -12, 3.18, 0.247],
  [loop(wing), -12, 3.18, 0.247],
  [loop(alcove), -12, -4.22, 0.247],
  [loop(turret(1.9)), -12, 4.31, 0.247],
  [loop(porch), -12, -4.08, 0.251],
  [loop(eaves), -1.423, 3.156, 0.363],
  [loop(wingEaves), -1.423, 3.156, 0.363],
  [loop(alcove), -4.756, -4.151, 0.59],
  [loop(turret(2.25)), 0.817, 1.53, 0.341],
]
