import * as T from 'three'
import { paint } from './paint.js'
import { random, TAU } from './campus.js'

// An opaque core surrounded by smaller leaf groups. The same painted
// sprays work seen from the street or when looking down from the air.
let material
export function crownBrush() {
  if (material) return material
  const rand = random(72163)
  const map = paint(384, 384, (g, w) => {
    g.translate(w * 0.5, w * 0.5)
    const groups = []
    for (let i = 0; i < 134; i++) {
      const a = i * 2.4,
        d = Math.sqrt(rand()) * 135
      const x = Math.sin(a) * d,
        y = Math.cos(a) * d
      const h = Math.sqrt(Math.max(0, 180 * 180 - x * x - y * y)) * 0.7 + rand() * 39
      const r = 16 + rand() * 24
      groups.push({ x, y, h, r })
    }
    groups.sort((a, b) => a.h - b.h)
    for (const { x, y, h, r } of groups) {
      const value = 122 + h * 0.77 + rand() * 19
      const disc = (dx, dy, r, l, c, angle = 0) => {
        const n = Math.round(c)
        g.beginPath()
        g.fillStyle = 'rgb(' + n + ',' + n + ',' + Math.floor(n * 0.94) + ')'
        g.ellipse(x + dx, y + dy, r, l, angle, 0, TAU)
        g.fill()
      }
      disc(0, 2, r * 0.78, r * 0.8, value * 0.68)
      for (let j = 0; j < 63; j++) {
        const angle = j * 2.4
        const a = Math.sqrt(rand()),
          d = r * a
        const s = (0.06 + rand() * 0.185) * r
        const dx = Math.cos(angle) * d,
          dy = Math.sin(angle) * d
        disc(
          dx,
          dy,
          s,
          s * (0.56 + rand() * 0.48),
          value * (1.09 - 0.34 * a + 0.24 * rand() - (0.142 * dy) / r),
          rand() * Math.PI,
        )
      }
    }
  })
  map.anisotropy = 2
  material = new T.MeshLambertMaterial({ map, alphaTest: 0.34, side: T.DoubleSide })
  material.onBeforeCompile = (shader) => {
    // Foliage is translucent. Soften contrast between intersecting sprays,
    // approximating a rounded crown with normals pointing out and up.
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <map_fragment>',
        `
    #include <map_fragment>
    // Recover partially covered texels at the edges of lower mip levels.
    diffuseColor.rgb/=max(.31,pow(diffuseColor.a,1.82));
   `,
      )
      .replace(
        '#include <normal_fragment_begin>',
        `
    #include <normal_fragment_begin>
    vec3 radial=vec3((vMapUv-.5)*1.4,1.);
    vec3 up=mat3(viewMatrix)*vec3(0.,1.,0.);
    normal=normalize(normal*.31+vec3(radial.xy,.11)*.63+.64*up);
   `,
      )
  }
  return material
}
export function crownGeometry() {
  const pos = [],
    uv = []
  const quad = (a, b, c, d) => {
    pos.push(...a, ...b, ...d, ...b, ...c, ...d)
    uv.push(0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1)
  }
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3,
      c = Math.cos(a) * 1.16,
      s = Math.sin(a) * 1.16
    const f = i % 2 ? 0.26 : -0.22
    quad(
      [-c - f * s, -1.12, -s + f * c],
      [c - f * s, -1.12, s + f * c],
      [c + f * s, 1.12, s - f * c],
      [-c + f * s, 1.12, -s - f * c],
    )
  }
  quad([-1.14, 0.29, -1.14], [1.14, 0.29, -1.14], [1.14, 0.29, 1.14], [-1.14, 0.29, 1.14])
  const geom = new T.BufferGeometry()
  geom.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geom.computeVertexNormals()
  return geom
}
