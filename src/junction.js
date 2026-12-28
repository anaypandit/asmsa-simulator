// The scan distinguishes the continuous asphalt, the two higher islands,
// the sidewalk beside the church and two different parking angles.
export const median = [
  [146.234, -104.994],
  [146.514, -106.863],
  [147.643, -111.341],
  [148.998, -114.733],
  [151.366, -113.691],
  [154.126, -112.761],
  [151.742, -108.64],
  [149.094, -103.642],
  [148.467, -103.109],
  [147.268, -103.226],
  [146.522, -103.903],
  [146.234, -104.994],
]
export const upperMedian = [
  [150.918, -121.516],
  [152.62, -126.692],
  [154.03, -132.34],
  [155.314, -137.077],
  [157.628, -139.537],
  [161.119, -140.247],
  [163.971, -138.12],
  [164.795, -135.81],
  [164.078, -132.282],
  [160.443, -125.159],
  [157.751, -119.822],
  [156.936, -118.683],
  [155.232, -118.504],
  [151.924, -119.601],
  [150.918, -121.516],
]
export const walkEdge = [
  [171.702, -113.291],
  [168.043, -108.34],
  [166.711, -106.44],
  [165.394, -104.345],
  [164.144, -102.114],
  [162.103, -99.085],
  [160.989, -96.62],
  [159.989, -93.427],
  [159.235, -89.62],
  [158.054, -86.82],
  [156.974, -84.16],
  [156.264, -81.169],
  [156.028, -76.729],
  [156.428, -72.64],
  [157.352, -66.237],
  [157.643, -62.04],
  [157.593, -59.051],
  [157.631, -58.371],
  [158.21, -57.993],
]
export const lowerVerge = [
  [159.765, -97.28],
  [165.224, -97.615],
  [165.252, -83.148],
  [166.896, -60.001],
  [161.224, -59.55],
  [159.56, -75.046],
  [158.783, -85.118],
  [158.92, -92.34],
]
export const avenueCurb = [
  [132.174, -82.238],
  [132.126, -79.643],
  [131.809, -75.23],
  [131.61, -70.573],
  [131.598, -65.45],
  [132.046, -59.79],
  [132.536, -54.68],
  [132.973, -50.037],
  [133.598, -45.234],
  [134.234, -40.237],
  [134.94, -34.816],
  [135.591, -28.282],
  [136.527, -20.192],
  [137.161, -14.689],
  [137.785, -10.61],
  [138.542, -4.88],
]
export const oldSite = [
  [107.182, -101.109],
  [117.451, -101.414],
  [123.998, -101.702],
  [129.716, -101.836],
  [130.826, -102.232],
  [131.458, -103.403],
  [131.423, -108.926],
  [131.203, -112.973],
  [130.736, -116.869],
  [129.649, -121.017],
  [128.211, -126.378],
]
// Representative occupancy. Orientation is the yaw of the long car axis
// in the game (positive local Z), measured from the clusters, not a plate
// or vehicle identification. The colors and vehicle types are fictional.
export const streetParking = [
  [133.265, -79.049, 0.02],
  [133.217, -70.746, 0.035],
  [133.329, -63.246, 0.058],
  [133.636, -57.04, 0.089],
  [134.391, -50.413, 0.113],
  [135.208, -43.26, 0.136],
  [137.632, -25.669, 0.114],
  [138.477, -19.347, 0.12],
  [153.21, -74.388, 1.99],
  [153.557, -71.225, 1.985],
  [154.214, -64.911, 1.986],
  [155.831, -90.477, 1.716],
  [157.006, -93.959, 1.701],
  [161.605, -103.062, 1.481],
  [163.407, -106.19, 1.553],
]
export const turnArrow = [
  [141.166, -71.626],
  [141.325, -72.821],
  [141.161, -73.083],
  [140.728, -73.122],
  [140.651, -72.654],
  [139.97, -73.526],
  [140.93, -74.265],
  [140.864, -73.789],
  [141.534, -73.665],
  [141.811, -73.381],
  [141.982, -73.053],
  [141.741, -71.537],
]
// Both landings are present in the March returns. A more recent
// (August 2026) street view shows a ladder crossing between them.
// Seven interior bands between two continuous stripes. Widths and
// spacing are approximate within the measured gap.
export const pineLadder = [138.208, 8.891, 0.147, 11.478, 2.354, 7, 0.305, 10.136, 0.298]
// The road continues beyond the painted section up to the two curb ramps.
export const crossover = [144.84, -83.454, 1.6022, 26.19, 2.017, 19, 0.586, 23.084]

// Sparse vertical clusters resolve the posts. The shapes of the fixtures,
// service fittings and sign panels are visual approximations.
export const pinePole = [140.262, 14.34, 11.873]
// Bright retroreflective returns are distinct from the taller utility
// pole. The thin support and the exact panel silhouettes are estimates.
export const churchPole = [153.184, 12.083, 12.005]
export const parishPole = [157.863, 50.794, 11.824]
export const pineSign = [139.719, 13.918, 3.47]
export const pineLimit = [132.281, 5.695, 2.32]
export const pineHydrant = [140.918, 18.714]
export const cornerLights = [
  [131.956, -84.623, 8.782, 3.26, -0.011],
  [158.226, -86.24, 9.226, 3.344, 2.642],
]
// Three high clusters and two small plaques along the island.
// Entries are post centres. Panel profiles and mountings are inferred.
export const placePoles = [
  [149.826, -50.624, 10.35],
  [150.071, -46.584, 10.442],
  [150.619, -25.183, 10.685],
]
export const placeMarkers = [
  [152.728, -41.401, 1.951],
  [152.853, -39.135, 1.938],
]
export const placeSigns = [
  [150.352, -36.94, 2.726],
  [152.01, -11.297, 2.61],
  [152.72, -52.024, 2.517],
]
export const signPosts = [
  ...placePoles,
  ...placeMarkers,
  ...placeSigns,
  churchPole,
  parishPole,
  pineSign,
  pineLimit,
  [131.121, -79.16, 3.035],
  [134.68, -103.431, 3.251],
  [150.362, -109.923, 4.074],
  [146.513, -105.221, 7.064],
  [133.8, -40.443, 9.229],
  [134.69, -100.857, 7.993],
]

// Public paving at and beyond the far sidewalk, around the entrance of
// First Presbyterian. Carry the far street into the coarse valley layer.
export const forecourt = [
  [151.825, 10.665],
  [169.388, 6.238],
  [176.32, 8.144],
  [179.405, 14.235],
  [183.873, 40.411],
  [180.6, 49.317],
  [174.602, 47.372],
  [169.711, 33.058],
  [155.387, 25.26],
  [153.219, 21.818],
  [152.26, 16.682],
]
// Whittington Place splits away from Whittington Avenue at St. Mary's.
// The two streets enclose a long grassy wedge with its own sidewalk.
// These sides follow the surface reflectance and the raised curbs.
export const placeFront = [
  [151.067, -56.286],
  [150.094, -54.011],
  [149.893, -41.487],
  [150.773, -23.587],
  [151.348, -13.561],
  [151.654, -3.529],
  [152.03, -0.774],
  [154.113, 1.029],
]
export const placeBack = [
  [151.067, -56.286],
  [152.61, -54.525],
  [154.532, -50.684],
  [155.721, -46.651],
  [156.034, -43.317],
  [158.322, -38.55],
  [161.14, -32.65],
  [164.553, -25.517],
  [168.24, -17.559],
  [170.826, -11.132],
  [171.368, -7.175],
  [170.859, -4.63],
  [169.73, -2.904],
  [166.811, -0.974],
  [157.937, 0.894],
  [154.113, 1.029],
]
export const placeFar = [
  [158.21, -57.993],
  [157.748, -56.651],
  [158.073, -53.69],
  [159.846, -48.598],
  [162.515, -42.383],
  [165.644, -35.552],
  [168.647, -29.233],
  [172.542, -20.983],
  [176.45, -12.856],
  [179.633, -4.666],
]
export const islandWalk = [
  [150.872, -55.138],
  [151.411, -51.733],
  [151.414, -42.846],
  [151.834, -32.32],
  [152.492, -22.861],
  [152.979, -13.351],
  [153.532, -2.564],
  [154.113, 1.029],
]
export const farStreet = [
  [151.011, -1.293],
  ...placeBack.slice().reverse(),
  [149.025, -60.121],
  ...placeFar,
  [184.052, 10.044],
  [188.274, 32.59],
  [193.582, 59.15],
  [200.082, 87.614],
  [191.843, 88.981],
  [184.231, 55.256],
  [178.29, 22.567],
  [175.866, 12.195],
  [173.374, 8.463],
  [170.334, 7.681],
  [167.563, 7.21],
  [161.918, 8.897],
  [154.363, 10.81],
  [151.07, 12.29],
  [149.297, 9.553],
]
export const eastWalk = [
  [153.38, 13.461],
  [153.718, 21.417],
  [155.693, 42.29],
  [157.783, 60.571],
  [159.416, 75.611],
]

// Bound the walk at the far sidewalk so both crosswalks reach a landing.
// Keep the drivable width separate from the centre stripe. It changes by
// several metres along the parking bays approaching Cedar Street.
const hospitalCurb = [[131.97, -87.54], ...avenueCurb, [139.29, 1.08], [139.857, 4.24]]
export const channelReturn = [...placeFront]
const shopsCurb = [...walkEdge.slice(7), ...placeFront]
// The sidewalk bends behind the end of the diagonal bays. Stop at
// the opposite pavement, without opening the churches to exploration.
const limits = [
  [161.0, -88],
  [159.19, -83.1],
  [158.59, -79],
  [159.17, -69],
  [159.93, -59.24],
  [159.64, -57.19],
  [158.671, -55.07],
  [153.809, -53.54],
  [152.84, -52.39],
  [152.65, -36.21],
  [153.88, -23.587],
  [155.94, -1.63],
  [155.68, 2.27],
  [155.75, 14.17],
  [156.345, 22.37],
  [158.153, 38.21],
  [160.083, 55.702],
  [162.381, 74.57],
  [164.158, 89.12],
  [165.352, 98.72],
  [165.92, 119],
]
function edgeAt(line, z) {
  let i = 1
  while (i < line.length - 1 && line[i][1] < z) i++
  const [x0, z0] = line[i - 1],
    [x1, z1] = line[i]
  return x0 + ((x1 - x0) * (z - z0)) / (z1 - z0)
}
export const avenueLimit = (z) => edgeAt(limits, z)
export function avenueDistance(x, z) {
  if (z >= 0 || z < -87.54 || x < 127) return Infinity
  return Math.max(edgeAt(hospitalCurb, z) - x, x - edgeAt(shopsCurb, z))
}

// These two short gaps are unpainted. Permit crossing the side street
// at the ends of the walk, without treating the lane as a footpath.
export function placeGap(x, z, margin = 0) {
  if (x < 149 || x > 161) return false
  if (z > -59.84 && z < -53.521) {
    return x > 150.14 && x < 159.7 && Math.abs(z + 55.32 + (x - 151) * 0.285) < 1.259 - margin
  }
  return z > 0.14 && z < 11.38 && Math.abs(x - 153.96 + z * 0.034) < 1.12 - margin
}
export function placeDistance(x, z) {
  if (x < 150.16 || x > 167 || z < -58.01 || z > 12.312) return Infinity
  if (z < 0) return Math.max(edgeAt(placeBack, z) - x, x - edgeAt(placeFar, z))
  return Math.max(z - edgeAt(placeMouth, x), edgeAt(placeTip, x) - z)
}
const placeMouth = [
  [12.29, 151.07],
  [10.81, 154.363],
  [8.897, 161.918],
  [7.21, 167.563],
]
const placeTip = [
  [-1.293, 151.011],
  ...placeBack
    .slice(12)
    .reverse()
    .map(([x, z]) => [z, x]),
]

// Across the avenue, frame the opposite facade instead of aiming along
// the road toward a nearby landmark's teleport point.
export function avenueView(x, z) {
  if (x < 148.56 + 0.115 * z) return null
  if (z < -6.5)
    return { tx: 113.42, tz: -33.63, pitch: -0.166, area: 'Whittington Avenue · former hospital' }
  if (z < 24.74) return { tx: 105.6, tz: 24.7, pitch: -0.058, area: 'Whittington Avenue · Pine Street' }
  if (z < 48.1)
    return { tx: 120.65, tz: 39.3, pitch: -0.146, area: 'Whittington Avenue · Academic Building' }
  return { tx: 126.398, tz: z < 79 ? 68.78 : 82.98, pitch: -0.063, area: 'Whittington Avenue · CIC' }
}
