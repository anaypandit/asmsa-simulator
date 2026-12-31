import { Euler, Vector3 } from 'three'

// A pinhole fit to publicly identifiable exterior corners, roof breaks and
// glazing. Each pose is [x, height above datum, z, yaw, elevation, roll] in
// metres and radians. Intrinsics are [frame width, height, f, cx, cy] in
// pixels, independent of display resolution. See docs/VIEWPOINTS.md.
// Shadows give [x, z, half-width] in metres. Each centre bisects the
// controls’ ground bounds. Leave room for casters beside those points.
// Optics pair the reported focal length in millimetres with an
// estimated focus distance in metres along the view axis. The latter
// is the median depth of that view's recorded architectural controls.
const school = 'https://www.asmsa.org/wp-content/uploads/'
const office = (letter) => school + '2025/10/Campus-Administration-Building-' + letter + '.jpg'
export const viewpoints = [
  {
    code: 'courtyard',
    // Fabric hangs close to the poles in B and C, unlike the November view.
    drapedFlags: true,
    shadows: [0.3, 15.6, 48],
    title: 'Student Center',
    site: 0,
    walk: true,
    text: 'Look up from the lawn to the folded roof above the stair tower. The clock tower sits across the courtyard on the left.',
    credit: 'Mike Kemp · ASMSA',
    date: 'Sep 30, 2025',
    url: office('B'),
    light: 'Cloudy',
    pose: [23.8795, 2.01189, -21.98129, -0.58252, 0.19723, 0.01101],
    lens: [930.0, 620.0, 617.27989, 491.48121, 313.60742],
  },
  {
    code: 'clock',
    drapedFlags: true,
    shadows: [14.3, 24.7, 36],
    optics: [28, 37.7],
    title: 'Clock tower',
    site: 1,
    walk: true,
    text: 'Evening light picks out the bend in the Campus Administration Building and the steps down to the lawn.',
    credit: 'ASMSA',
    date: 'Dec 10, 2024',
    url: office('C'),
    light: 'Photo',
    captured: '2024-12-10T18:16:37-06:00',
    exposure: [5, 1 / 13, 1600],
    pose: [22.75414, 1.57574, -6.2391, -0.31221, 0.13242, 0.0165],
    lens: [980.0, 653.0, 934.26754, 628.77267, 286.93669],
  },
  {
    code: 'stairs',
    shadows: [15.6, 32, 36],
    optics: [70, 65.5],
    title: 'Above the lawn',
    site: 1,
    text: 'The exterior stair turns at a landing. Behind it, two angled rooflines meet below the tower.',
    credit: 'ASMSA',
    date: 'Nov 21, 2024',
    url: office('D'),
    light: 'Photo',
    captured: '2024-11-21T10:51:44-06:00',
    exposure: [6.3, 1 / 160, 100],
    // Neutral surfaces in the November view suggest blue skylight in
    // the stair shadow and a softer key than exposure alone predicts.
    balance: { key: 0.748, sky: '#a8beff', bounce: '#b5b1df' },
    pose: [67.63863, 13.61151, -20.36526, -0.82281, -0.12108, 0.00215],
    lens: [930.0, 621.0, 1997.00455, 465.71509, 313.55308],
  },
  {
    code: 'pine',
    shadows: [15.5, 38.8, 36],
    optics: [32, 44.8],
    title: 'Pine Street',
    site: 1,
    walk: true,
    text: 'The hillside reveals an extra level at the glass entry. Follow the two stone walls as the street climbs to the right.',
    credit: 'ASMSA',
    date: 'Dec 10, 2024',
    url: office('A'),
    light: 'Photo',
    captured: '2024-12-10T19:53:26-06:00',
    exposure: [6.3, 1 / 20, 6400],
    pose: [54.58221, -5.43084, 63.26357, -2.17174, 0.08198, 0.00404],
    lens: [980.0, 653.0, 968.59311, 439.15588, 415.80751],
  },
  {
    code: 'cic',
    shadows: [133.2, 88.2, 40],
    title: 'Whittington Avenue',
    site: 5,
    text: 'At the Creativity and Innovation Complex, a slate-gray gallery projects over the entrance and the name wall turns toward the steps.',
    credit: 'ASMSA',
    date: 'Published Feb 2019',
    url: school + '2019/02/IMG_2869.jpg',
    light: 'Dusk',
    overcast: true,
    pose: [158.31862, -11.81091, 53.85512, -0.67756, 0.06077, 0.00754],
    // The facilities page crops the original 3:2 image to 8:5. Restore
    // the full vertical extent and shift the principal point with it.
    lens: [800.0, 533.33333, 646.99441, 396.59469, 327.69238],
  },
  {
    code: 'plaza',
    shadows: [123.9, 81.7, 52],
    title: 'The CIC plaza',
    site: 5,
    text: 'The street stair runs between two planters. The long ramp curves beside it. The low wall separates the sidewalk from two stepped bays.',
    credit: 'McElroy Metal',
    date: 'Nov 5, 2020',
    url: 'https://blog.mcelroymetal.com/hs-fs/hubfs/case-studies/Arkansas%20School/C%26I_Complex1.jpg?name=C%26I_Complex1.jpg&width=4487',
    light: 'Dusk',
    pose: [188.52395, 53.44167, 76.38444, -1.40753, -0.78847, -0.0461],
    lens: [910.0, 614.9142, 903.6077, 446.71739, 309.84125],
  },
  {
    code: 'panorama',
    shadows: [17.6, 3.7, 60],
    optics: [17, 29.1],
    title: 'Upper campus',
    site: 3,
    text: 'Follow the curve of the lawn from the clock tower to the round window of Selig Auditorium. Selig Hall stands behind it.',
    credit: 'ASMSA',
    date: 'Nov 21, 2024',
    url: school + '2024/12/Upper-ASMSA-Campus-Panorama-scaled.jpg',
    light: 'Photo',
    captured: '2024-11-21T10:26:59-06:00',
    exposure: [14, 1 / 125, 100],
    pose: [41.90309, 17.36819, 30.6774, -2.20724, -0.19619, 0.00765],
    lens: [1024, 410.4, 316.02855, 510.40257, 149.96837],
  },
  {
    code: 'court',
    shadows: [-44.8, -7.4, 60],
    title: 'Residence court',
    site: 9,
    walk: true,
    text: 'The wings frame a tapering lawn. Look past the brick pier to the horizontal shades on the glass lounge at the far end.',
    credit: 'Timothy Hursley · ASMSA',
    date: 'Uploaded Feb 2019',
    url: school + '2019/02/TH140519_PSW_ASMSA_P0295_EDIT.jpg',
    light: 'Dusk',
    pose: [-99.4764, 10.08547, -13.2292, 1.53787, 0.03683, -0.01209],
    lens: [881, 536.37024, 661.88502, 440.27653, 324.12334],
  },
  {
    code: 'patio',
    shadows: [-34.8, 0.1, 36],
    title: 'Café patio',
    site: 9,
    afternoon: true,
    walk: true,
    text: 'The glass doors are recessed behind a row of round columns. The upper wall has horizontal sunshades on the front and metal panels along the side.',
    credit: 'Timothy Hursley · Polk Stanley Wilcox',
    date: 'Architect’s gallery',
    url: 'https://www.polkstanleywilcox.com/wp-content/uploads/2012/03/TH140519_PSW_ASMSA_P0170_edited-copy.jpg',
    light: 'Day',
    pose: [-49.87888, 8.6352, 11.23347, 2.2233, 0.02903, -0.00112],
    lens: [1500, 981, 754.31377, 666.70731, 760.23394],
  },
  {
    code: 'shades',
    shadows: [-40.9, -1.5, 36],
    title: 'Under the sunshades',
    site: 9,
    afternoon: true,
    walk: true,
    text: 'Look above the tables at the sixteen horizontal blades. The narrow grating along the roof edge lets daylight through.',
    credit: 'Timothy Hursley · Polk Stanley Wilcox',
    date: 'Architect’s gallery',
    url: 'https://www.polkstanleywilcox.com/wp-content/uploads/2012/03/TH140519_PSW_ASMSA_P0241_edited.jpg',
    light: 'Day',
    pose: [-46.55567, 8.71479, 8.6244, 2.57242, -0.00016, -0.00208],
    lens: [867.5, 1125, 753.38844, 369.92563, 907.6318],
  },
  {
    code: 'arrival',
    shadows: [19.2, 19.7, 52],
    title: 'Street entrance',
    site: 1,
    walk: true,
    text: 'The steps widen around the angled bed. Above the low wall, a level walk follows the glass. The older crossing in the photo has moved.',
    credit: 'Harris Architecture',
    date: '2024 project',
    url: 'https://i0.wp.com/khr.ayr.mybluehost.me/website_cb59781a/wp-content/uploads/2024/08/IMG_1488-2-scaled.jpeg?resize=1024%2C768&ssl=1',
    light: 'Day',
    pose: [21.88186, -4.59529, 64.28056, 3.49722, 0.30836, -0.01181],
    lens: [1024, 768, 597.38949, 501.61184, 361.59938],
  },
  {
    code: 'overlook',
    shadows: [23.7, 6.4, 72],
    optics: [70, 98.6],
    title: 'Over the rooftops',
    site: 1,
    text: 'Look across Pine Street to the clock, the round auditorium window and the wooded ridge. The clock suggests early afternoon.',
    credit: 'Mike Kemp · ASMSA',
    date: 'Oct 8, 2024',
    url: office('E'),
    light: 'Photo',
    // The -06 offset on this camera conflicts with daylight saving time.
    // The tower face agrees approximately with the recorded wall time.
    estimated: true,
    captured: '2024-10-08T13:23:59-05:00',
    exposure: [6.3, 1 / 640, 200],
    pose: [-24.70523, 15.92659, 106.29153, 2.76837, -0.07563, 0.00149],
    lens: [1500, 1000, 2887.87146, 751.57059, 502.94278],
  },
]

export const indoorEyeHeight = 1.608

// Follow the centre of the visible crop when stepping out of a
// photograph. For shifted lenses that ray is off the optical axis.
export function photoPoint(shot, { u = 0.5, v = 0.5 } = {}, height = shot.cameraHeight) {
  const [x, , z, yaw, elevation, roll] = shot.pose
  const [w, h, f, cx, cy] = shot.lens
  const ray = new Vector3(w * u - cx, cy - h * v, -f).applyEuler(
    new Euler(elevation, yaw + Math.PI, roll, 'YXZ'),
  )
  if (shot.room && shot.cameraHeight && shot.optics && height !== shot.cameraHeight) {
    // The lens may be resting on a desk. Keep the selected point on
    // the original focal plane in sight as the visitor stands upright.
    ray.multiplyScalar(shot.optics[1] / f)
    ray.y += shot.cameraHeight - height
  }
  ray.normalize()
  return { x, z, yaw: Math.atan2(ray.x, ray.z), pitch: 0.095 - Math.asin(ray.y) }
}

export function setViewpoint(camera, shot, { scale = 1, u = 0.5, v = 0.5 } = {}) {
  const [x, y, z, yaw, elevation, roll] = shot.pose
  const [w, h, f, cx, cy] = shot.lens
  camera.position.set(x, y, z)
  camera.rotation.set(elevation, yaw + Math.PI, roll, 'YXZ')
  camera.fov = (Math.atan2(h * 0.5, f) * 360) / Math.PI
  camera.setViewOffset(
    w,
    h,
    w * 0.5 - cx + w * (u - 0.5 / scale),
    h * 0.5 - cy + h * (v - 0.5 / scale),
    w / scale,
    h / scale,
  )
}
