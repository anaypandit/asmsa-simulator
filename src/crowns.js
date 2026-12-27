import * as T from 'three'
import { random, TAU } from './campus.js'

// Leaf clusters wrap each bough in three dimensions. A fixed whorl of
// inclined sprays keeps its own depth when walking round or under a tree.
// Normals flow over the volume, with darker, sheltered leaves underneath.
export function crownGeometry(low) {
  const pos = [],
    uv = [],
    normal = [],
    colors = [],
    indices = []
  const rnd = random(137)
  const count = low ? 9 : 14
  for (let j = 0; j < count; j++) {
    const y = 1 - (2 * (j + 0.5)) / count
    const r = Math.sqrt(1 - y * y)
    const a = j * 2.39996
    const direction = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)
    const center = direction.clone().multiplyScalar(0.508 + 0.22 * rnd())
    const polar = new T.Vector3(-Math.sin(a), 0, Math.cos(a))
    polar.applyAxisAngle(direction, rnd() * TAU)
    const side = polar.clone().cross(direction)
    const radius = (low ? 0.858 : 0.711) * (0.82 + 0.31 * rnd())

    const k = pos.length / 3
    for (const [s, t] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const p = center
        .clone()
        .addScaledVector(side, s * radius)
        .addScaledVector(polar, t * radius)
      p.toArray(pos, pos.length)
      uv.push((s + 1) * 0.5, (t + 1) * 0.5)
      p.clone().addScaledVector(direction, 0.62).normalize().toArray(normal, normal.length)
      const light = (0.76 + 0.28 * y) * (0.795 + 0.261 * rnd())
      colors.push(light * 0.96, light, light * 0.928)
    }
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3)
  }
  const mesh = new T.BufferGeometry()
  mesh.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  mesh.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
  mesh.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  mesh.setIndex(indices)
  return mesh
}

export function crownBrush(map) {
  const mat = new T.MeshLambertMaterial({ map, alphaTest: 0.163, side: T.DoubleSide, vertexColors: true })
  mat.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <map_fragment>',
        `
     vec4 tuft=texture2D(map,vMapUv);
     diffuseColor.a*=tuft.a;
     diffuseColor.rgb*=max(.41,min(1.29,tuft.g*1.1/pow(max(tuft.a,.27),1.45)));
   `,
      )
      .replace(
        '#include <normal_fragment_begin>',
        `
     #include <normal_fragment_begin>
     vec3 up=mat3(viewMatrix)*vec3(0.,1.,0.);
     vec3 variation=vec3(vMapUv-.5,.17);
     normal=normalize(normal*(gl_FrontFacing?1.:-1.)*.61+up*.509+variation*.69);
   `,
      )
  }
  return mat
}
