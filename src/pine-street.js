// East-west coordinates here follow the simulator's rotated axes.
// Each row gives x, double-yellow z, asphalt at the bank, and an estimated
// edge on the school side. The parking strip runs into this last edge.
// The painted centre and the asphalt divide at the tight downhill bend.
const section = [
  [-80.02, 56.53, 61.37, 51.69],
  [-73.8, 55.6, 59.849, 50.955],
  [-66.4, 54.255, 58.351, 49.552],
  [-60.2, 53.325, 57.617, 48.914],
  [-54.266, 52.741, 57.136, 48.46],
  [-48.318, 52.482, 56.763, 48.076],
  [-42.7, 52.476, 56.904, 48.088],
  [-37.55, 52.634, 57.063, 48.192],
  [-32.17, 52.956, 57.333, 48.508],
  [-23.9, 53.649, 58.039, 49.281],
  [-18.73, 54.223, 58.485, 49.714],
  [-10.28, 55.218, 59.344, 50.418],
  [-5.927, 55.625, 59.63, 51.136],
  [-2.12, 56.031, 60.156, 51.541],
  [3.87, 56.817, 60.712, 52.297],
  [8.363, 57.313, 61.149, 52.632],
  [12.072, 57.78, 61.936, 52.918],
  [16.64, 58.19, 62.697, 53.326],
  [20.62, 58.513, 63.171, 53.607],
  [24.182, 58.609, 63.898, 53.804],
  [26.74, 58.517, 64.179, 53.832],
  [29.43, 58.262, 64.052, 53.686],
  [32, 57.86, 63.678, 53.446],
  [35.6, 57.037, 63.011, 52.582],
  [38.3, 56.22, 62.128, 51.526],
  [41.86, 54.885, 60.551, 49.908],
  [45.92, 53.198, 58.588, 48.004],
  [48.49, 51.997, 57.431, 46.818],
  [55, 49.025, 54.157, 43.893],
]
export const pineLine = section.map(([x, z]) => [x, z])
export const pineCurb = section.map(([x, , z]) => [x, z])
export const officeCurb = section.map(([x, , , z]) => [x, z])
export const pinePavement = [...pineCurb, ...officeCurb.slice().reverse()]
export const pineBankWalk = Object.assign(
  section.slice(1, -1).map(([x, , z], i) => {
    const [u, , a] = section[i],
      [v, , b] = section[i + 2]
    return [x, z + 0.918 * Math.hypot(1, (b - a) / (v - u))]
  }),
  { width: 1.812 },
)
// Use the same piecewise-linear edge for the terrain, foliage and routing.
export function pineSection(x) {
  let start = 0,
    end = section.length - 1
  while (end - start > 1) {
    const m = (start + end) >> 1
    if (section[m][0] > x) end = m
    else start = m
  }
  return start
}
export function bankZ(x) {
  const i = pineSection(x),
    a = section[i],
    b = section[i + 1]
  return a[2] + ((b[2] - a[2]) * (x - a[0])) / (b[0] - a[0])
}
export function pineRoadEdge(x, z) {
  const i = pineSection(x),
    a = section[i],
    b = section[i + 1]
  const dx = b[0] - a[0],
    t = (x - a[0]) / dx
  const bank = b[2] - a[2],
    near = b[3] - a[3]
  return Math.max(
    (z - a[2] - t * bank) / Math.hypot(1, bank / dx),
    (a[3] + t * near - z) / Math.hypot(1, near / dx),
  )
}
export function sidewalkOffset(x, z) {
  const i = pineSection(x),
    a = section[i],
    b = section[i + 1]
  const dz = (b[2] - a[2]) / (b[0] - a[0])
  return (z - a[2] - (x - a[0]) * dz) / Math.hypot(1, dz) - 1.824
}
// Six transverse bars fitted to the 2025 reflectance. The width for
// crossing traffic is independent of the length of the painted area.
export const officeCrossing = [-5.356, 55.716, -0.1219, 10.082, 1.538, 6, 0.398, 7.467]
export const pineRow = [
  [-59.96, 42.814],
  [-57.35, 42.762],
  [-54.9, 42.316],
  [-48.31, 42.123],
  [-43.19, 42.156],
  [-37.33, 42.33],
  [-31.53, 42.736],
  [-26.635, 43.423],
  [-21.3, 44.078],
  [-14.628, 44.844],
  [-10.69, 45.173],
]
export const pineApron = [
  [-75.458, 44.426],
  [-70.315, 44.123],
  [-61.28, 43.965],
  ...pineRow,
  [-8.12, 45.582],
  [-7.63, 52.516],
  [-24.58, 51.621],
  [-51.51, 50.903],
  [-74.056, 52.865],
]
export const pineStripes = Array.from({ length: 15 }, (_, j) => {
  const x = -54.614 + j * 2.784
  const z = 45.107 + 0.027 * (x + 54.614) + 0.081 * Math.max(x + 41, 0)
  const a = j < 4 ? 0.067 : j === 4 ? 0 : -0.093
  return [x, z, a, 0.106, 3.31]
})

// The retaining wall separates two driveways. From above the uphill
// asphalt reaches the street, with a short pale apron at the lower one.
// Follow the surveyed road edge rather than painting a sidewalk through
// the two openings. Small chamfers are estimates from the city aerial.
export const uphillMouth = [
  [7.35, 52.58],
  [8.1, 52.293],
  [9.02, 51.511],
  [9.36, 50.98],
  [11.37, 47.516],
  [16.493, 47.66],
  [19.156, 49.595],
  [24.654, 47.789],
  [25.988, 48.834],
  [22.044, 53.77],
  ...officeCurb.slice(15, 19).reverse(),
]
export const downhillMouth = [
  [21.32, 53.68],
  [22.559, 50.73],
  [23.395, 49.437],
  [25.986, 47.842],
  [29.126, 46.763],
  [32.845, 46.29],
  [33.296, 47.93],
  [30.386, 50.839],
  [31.183, 53.589],
  [29.43, 53.7],
  [26.74, 53.88],
  [24.182, 53.838],
]
export const pineApronPatch = [
  [21.495, 53.662],
  [25.311, 51.274],
  [28.762, 49.834],
  [28.758, 51.25],
  [28.735, 53.775],
  [26.74, 53.864],
  [24.182, 53.839],
]
// Approximate centre and orientation of the inlet beside the stone wall.
export const pineInlet = { x: 37.0, z: 51.204, a: 0.199, w: 0.612, d: 0.583 }
