import * as T from 'three'
import { random, TAU } from './campus.js'
import { inflate } from './elevation.js'
import { radius, step, woodland } from './woodland-data.js'

export const reach = radius
const cols = (2 * radius) / step

// An eight-metre cell describes a patch of canopy. Keep the patch's
// surveyed elevation separate from its height above the sloped ground.
// Within it, the position follows the centroid of five high samples.
export function forestCover() {
  const grid = inflate(woodland)
  const cells = cols * cols
  if (grid.length !== cells * 3) throw Error('Incomplete woodland data')
  const tops = grid.subarray(0, cells)
  const heights = grid.subarray(cells, 2 * cells)
  const offsets = grid.subarray(2 * cells)
  function read(i) {
    if (!heights[i]) return null
    const offset = offsets[i]
    return {
      x: (i % cols) * step - radius + (offset & 7) + 0.5,
      z: Math.floor(i / cols) * step - radius + ((offset >> 3) & 7) + 0.5,
      top: tops[i] - 60 + (offset >> 6) * 0.25,
      h: heights[i],
    }
  }
  return { heights, cols, step, radius, read }
}

// Draw four different crowns once. Each tuft has a rounded front, a
// shadow beneath the next tuft and a broken edge made of individual
// leaves. The RG channels carry the view-facing normal, B the amount
// of light reaching the tuft, and alpha separates the sky between leaves.
let picture
export function clusterMap() {
  if (picture) return picture
  const size = 192
  const side = size * 2
  const rgba = new Uint8Array(side * side * 4)
  const depth = new Float32Array(side * side).fill(-2)
  const rng = random(8921)
  const unit = size / 2
  for (let index = 0; index < 4; index++) {
    const cx = unit + size * (index % 2)
    const cy = unit + size * (index >> 1)
    function tuft(u, v, z, r, w, lum) {
      const radX = r * unit
      const radY = radX * w
      const X = cx + u * unit
      const Y = cy + v * unit
      const x0 = Math.max(Math.floor(X - radX), cx - unit + 1),
        x1 = Math.min(Math.ceil(X + radX), cx + unit - 2)
      const y0 = Math.max(Math.floor(Y - radY), cy - unit + 1),
        y1 = Math.min(Math.ceil(Y + radY), cy + unit - 2)
      for (let y = y0; y <= y1; y++) {
        const dy = (y + 0.5 - Y) / radY
        for (let x = x0; x <= x1; x++) {
          const dx = (x + 0.5 - X) / radX
          const l = 1 - dx * dx - dy * dy
          if (l <= 0) continue
          const q = Math.sqrt(l)
          const h = z + r * q
          const i = x + y * side
          if (h <= depth[i]) continue
          depth[i] = h
          const light = lum * (0.475 + 0.49 * q + 0.19 * dy) * (0.865 + 0.283 * rng())
          rgba[i * 4] = Math.min(255, Math.max(0, 128 + 120 * (0.59 * u + 0.57 * dx)))
          rgba[i * 4 + 1] = Math.min(255, Math.max(0, 128 + 120 * (0.64 * v + 0.51 * dy)))
          rgba[i * 4 + 2] = Math.min(255, Math.max(0, light * 182))
          rgba[i * 4 + 3] = 255
        }
      }
    }
    for (let j = 0; j < 51; j++) {
      const a = j * 2.4
      const d = Math.sqrt((j + 0.3) / 51) * (0.56 + 0.21 * rng())
      const midX = d * Math.sin(a),
        midY = d * Math.cos(a)
      const z = Math.sqrt(1 - d * d) * 0.68 + 0.31 * (rng() - 0.5)
      const r = 0.087 + 0.142 * rng()
      const shade = (0.61 + 0.53 * rng()) * (0.77 + 0.46 * midY + 0.24 * z)
      tuft(midX, midY, z - 0.044, r, 1, shade * 0.615)
      for (let k = 0; k < 14; k++) {
        const dir = k * 2.4
        const L = Math.sqrt(rng())
        const x = midX + Math.cos(dir) * L * r
        const y = midY + Math.sin(dir) * L * r
        const height = z + r * Math.sqrt(1 - L * L)
        const radius = r * (0.187 + 0.381 * rng())
        const light = shade * (0.786 + 0.5 * rng())
        tuft(x, y, height, radius, 0.81 + 0.48 * rng(), light)
        for (let leaf = 0; leaf < 11; leaf++) {
          const angle = TAU * rng()
          const m = 0.83 + 0.45 * rng()
          tuft(
            x + Math.cos(angle) * radius * m,
            y + Math.sin(angle) * radius * m,
            height + radius * (0.18 + 0.34 * rng()),
            0.008 + 0.02 * rng(),
            0.49 + 0.61 * rng(),
            light * (0.85 + 0.46 * rng()),
          )
        }
      }
    }
  }
  const map = new T.DataTexture(rgba, side, side)
  map.generateMipmaps = true
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.needsUpdate = true
  picture = map
  return map
}

let brush
export function woodlandBrush() {
  if (brush) return brush
  brush = new T.MeshLambertMaterial({ map: clusterMap(), alphaTest: 0.415 })
  brush.onBeforeCompile = (s) => {
    const vars = 'varying vec3 lateral,vertical;\n'
    s.vertexShader =
      vars +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
     vec4 midpoint=modelViewMatrix*instanceMatrix[3];
     vec3 front=normalize(-midpoint.xyz);
     vec3 sky=mat3(viewMatrix)*vec3(0.,1.,0.);
     // Use a horizontal tangent seen from the campus when looking
     // almost straight down. No cancellation at the vertical axis.
     vec3 tangent=cross(sky,front);
     vec3 inward=mat3(viewMatrix)*normalize(-instanceMatrix[3].xyz);
     vec3 fixedSide=normalize(cross(sky,inward));
     float axial=dot(tangent,tangent);
     if(dot(tangent,fixedSide)<0.) fixedSide=-fixedSide;
     lateral=normalize(mix(fixedSide,tangent,smoothstep(.0002,.008,axial)));
     vertical=normalize(cross(front,lateral));
     float r=length(instanceMatrix[0].xyz);
     float h=length(instanceMatrix[1].xyz);
     vec3 ray=vertical*position.y*mix(r,h,abs(dot(sky,vertical)))+lateral*position.x*r;
     vec4 mvPosition=midpoint+vec4(ray,0.);
     gl_Position=projectionMatrix*mvPosition;
     vec2 atlas=step(vec2(0.),instanceMatrix[0].xz);
     vMapUv=(vMapUv+atlas)*.5;
   `,
      )
    s.fragmentShader =
      vars +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
     vec4 branch=texture2D(map,vMapUv);
     branch.rgb/=max(.19,branch.a);
     diffuseColor*=vec4(vec3(branch.b*1.089),branch.a);
   `,
        )
        .replace(
          '#include <normal_fragment_begin>',
          `
     #include <normal_fragment_begin>
     vec2 leaf=branch.xy*2.-1.;
     vec3 front=cross(lateral,vertical);
     vec3 rise=mat3(viewMatrix)*vec3(0.,1.,0.);
     vec3 radial=leaf.x*lateral+leaf.y*vertical+sqrt(max(.026,1.-dot(leaf,leaf)))*front;
     normal=normalize(radial+.31*rise);
   `,
        )
  }
  return brush
}

// The far stands are never within walking range. Their footprint and
// crown top stay fixed in world space, even in a very long lens.
export function farSlopes(scene) {
  const { heights, read } = forestCover()
  const groups = new Map()
  const tree = new T.Object3D(),
    shade = new T.Color()
  // Retain only cell indices while grouping, then write directly into
  // the GPU buffers. One matrix and tint suffice for the entire district.
  const width = 256 / step
  const across = Math.ceil(cols / width)
  for (let i = 0; i < heights.length; i++) {
    if (!heights[i]) continue
    const key = Math.floor((i % cols) / width) + across * Math.floor(i / (cols * width))
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(i)
  }
  const shape = new T.PlaneGeometry(2, 2),
    mat = woodlandBrush()
  for (const group of groups.values()) {
    const mesh = new T.InstancedMesh(shape, mat, group.length)
    group.forEach((i, k) => {
      const { x, z, top, h } = read(i)
      const rnd = random(Math.imul(i, 2710718) ^ 48)
      const r = (4.41 + Math.min(3.4, h * 0.148)) * (0.868 + 0.26 * rnd())
      const deep = Math.min(1.132 * r, Math.max(h * 0.371, r * 0.64))
      tree.position.set(x, top - 0.89 * deep, z)
      tree.scale.set(r, deep, r)
      tree.rotation.y = rnd() * TAU
      tree.updateMatrix()
      const green = 0.021 * Math.sin(0.029 * x + z * 0.013) + 0.013 * Math.sin(0.022 * x - z * 0.05)
      shade.setHSL(
        0.219 + green + 0.069 * (rnd() - 0.5),
        0.29 + 0.22 * rnd(),
        0.151 + 0.16 * rnd() + green * 0.47,
        T.SRGBColorSpace,
      )
      mesh.setMatrixAt(k, tree.matrix)
      mesh.setColorAt(k, shade)
    })
    scene.add(mesh)
  }
}
