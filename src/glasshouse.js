import * as T from 'three'
import { frame, span } from './construction.js'
import { glasshouseAxis, glassRoof, smallAxis } from './upland.js'

// The survey names a greenhouse here. The exterior profile is measured
// from the March scan. Diffuse cladding, panel pitch, end door and louver
// positions are an interpretation of the light-colored roof in July.
function covering() {
  const mat = new T.MeshLambertMaterial()
  mat.onBeforeCompile = (s) => {
    const header = 'varying vec3 sheet;\n'
    s.vertexShader =
      header +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    sheet=position;
    `,
      )
    s.fragmentShader =
      header +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec3 eye=normalize(vViewPosition);
    float sheen=pow(1.-abs(dot(normal,eye)),3.);
    float u=dot(sheet.xz,vec2(.978214,.207570));
    float v=dot(sheet.xz,vec2(-.207570,.978214));
    float grain = mix(u,v,step(.62,abs(dot(inverseTransformDirection(normal,viewMatrix).xz,vec2(.978214,.207570)))));
    float ribs=sin(grain*248.)*(1.-smoothstep(.005,.032,fwidth(grain)));
    float shine=smoothstep(-.67,.79,reflect(-eye,normal).y);
    outgoingLight*=.985+.015*ribs;
    outgoingLight+=diffuseColor.rgb*(.054+.104*shine)*(.15+sheen);
    #include <opaque_fragment>`,
      )
  }
  return mat
}

export function glasshouse(art) {
  const f = frame(art, glasshouseAxis)
  const white = '#e6e6e0',
    metal = '#b7c2bf',
    dark = '#667575',
    trim = '#eae9df'
  const cover = covering()
  const end = 5.805
  const profile = (u) => {
    const roof = (v) => [u, v, glassRoof(u, v)]
    const upper = (v, h) => [u, v, h - 0.01493 * u]
    const half = [
      [2.32, 0],
      [2.535, 222.636],
      [2.688, 222.51],
      [2.762, 222.343],
      [2.796, 222.095],
      [2.806, 221.83],
      [2.817, 220.976],
    ]
    const q = half.map(([v, y]) => (y ? upper(v, y) : roof(v)))
    return [
      ...q
        .slice()
        .reverse()
        .map(([u, v, h]) => [u, -v, h]),
      roof(-0.23),
      upper(0, 223.62),
      roof(0.23),
      ...q,
    ]
  }
  const sill = 220.713
  f.box(-5.824, 5.824, -2.825, 2.825, 220.24, sill + 0.1, '#a4a599')
  const foot = (u, v) => [u, v, 220.74 - 0.01493 * u]
  for (const v of [-2.81, 2.81]) {
    f.face([foot(-end, v), foot(end, v), [end, v, 221.16], [-end, v, 221.16]], '#90998d')
    for (const h of [0.21, 0.36, 1.21])
      f.bar([-end, v, 220.74 + h + 0.087], [end, v, 220.74 + h - 0.087], 0.072, dark)
  }
  const line = (p, width, color) => {
    for (let k = 1; k < p.length; k++) f.bar(p[k - 1], p[k], width, color, 'cyl')
  }
  span(-end, end, 10, (u, i) => {
    const p = profile(u)
    line(p, i === 0 || i === 10 ? 0.079 : 0.041, metal)
    if (i === 10) return
    const q = profile(u + end * 0.2)
    for (let j = 1; j < p.length; j++) {
      const k = Math.abs(j - p.length / 2)
      const tone = k > 6.3 ? '#a3b8b0' : k > 5.2 ? '#b8cac3' : i % 3 === 1 ? '#e3e7e3' : white
      f.face([p[j - 1], p[j], q[j], q[j - 1]], tone, cover)
    }
  })
  const left = profile(-end),
    right = profile(end)
  for (const k of [0, 3, 8, 13, 16]) f.bar(left[k], right[k], k === 8 ? 0.073 : 0.042, trim, 'cyl')
  for (const side of [-1, 1]) {
    const u = side * end
    const rim = profile(u)
    for (let k = 1; k < rim.length; k++) f.face([[u, 0, 221.02], rim[k], rim[k - 1]], '#b6cac2', cover)
    f.face([[u, -2.816, 221.1], [u, 2.816, 221.1], foot(u, 2.816), foot(u, -2.816)], '#9baba3')
    const x = u + 0.032 * side
    for (const v of [-2.28, -1.43, -0.637, 0.637, 1.43, 2.28]) {
      f.bar([x, v, 220.745], [x, v, glassRoof(u, v)], 0.057, trim)
    }
    f.bar([x, -2.746, 222.456], [x, 2.746, 222.456], 0.046, metal)
    f.part(u + 0.046 * side, 0, 221.879, 0.073, 1.31, 2.075, dark)
    f.part(u + 0.095 * side, 0, 221.88, 0.044, 1.216, 2.005, metal)
    if (side > 0) {
      for (const h of [221.41, 222.36]) f.part(u + 0.124, 0, h, 0.024, 1.066, 0.831, '#94ada9')
      f.part(u + 0.161, -0.453, 221.92, 0.069, 0.068, 0.18, dark)
    } else {
      for (let k = 0; k < 14; k++) f.part(u - 0.124, 0, 221.822 + 0.068 * k, 0.052, 1.068, 0.033, dark)
    }
  }
  // Sheet C300 directs the contractor to move the greenhouse. No
  // replacement position is given, so omit it in the proposal only.
  art.flush('wellness', 'greenhouse')
  // The scan shows a low rectangular structure in the open ground to the
  // west of the road. Its use and its present condition are uncertain.
  const box = frame(art, smallAxis)
  box.box(-1.763, 1.763, -0.879, 0.879, 223.02, 225.79, '#a09c8e')
  box.box(-1.822, 1.822, -0.942, 0.942, 225.75, 225.891, '#d8d2c4')
  for (const v of [-0.883, 0.883]) {
    for (const u of [-1.76, -0.878, 0, 0.878, 1.76]) box.part(u, v, 224.6, 0.058, 0.057, 2.364, '#78776d')
  }
}
