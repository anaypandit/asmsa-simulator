import * as T from 'three'
import { winterShader } from './turf.js'
import { random } from './campus.js'
import { terrainBed } from './landings.js'
import { walkDistance } from './walk-edges.js'
import { driveLip } from './residence-court.js'
import { halfWidth, halfDepth } from './elevation.js'

// Read the same turf mask used by the ground, keeping enough resolution
// for the grassy strips beside the walks. The larger height field at the
// west end of campus has its own woodland cover.
function turfMask(canvas, low) {
  const density = low ? 3 : 4
  const sheet = document.createElement('canvas')
  sheet.width = 2 * halfWidth * density
  sheet.height = 2 * halfDepth * density
  const ctx = sheet.getContext('2d')
  ctx.drawImage(canvas, 0, 0, sheet.width, sheet.height)
  const { data } = ctx.getImageData(0, 0, sheet.width, sheet.height)
  const stride = sheet.width
  sheet.width = sheet.height = 1
  const linear = Float32Array.from(
    { length: 256 },
    (_, n) => T.ColorManagement.colorSpaceToWorking(new T.Color(n / 255, 0, 0), T.SRGBColorSpace).r,
  )
  return (x, z) => {
    if (Math.abs(x) >= halfWidth || Math.abs(z) >= halfDepth) return null
    const k = 4 * (Math.floor((x + halfWidth) * density) + stride * Math.floor((z + halfDepth) * density))
    const r = data[k],
      g = data[k + 1],
      b = data[k + 2]
    if (g < b + 24) return null
    if (g < r * 1.14) {
      // Short tufts persist in the pale part of the residence court.
      // Remove them gradually as the underlying turf thins.
      if (x < -74 || x > -50 || z < -6 || z > 9 || g < r * 0.768) return null
      const variation = Math.sin(x * 128.355 + z * 326.13) * 11762.83
      if (variation - Math.floor(variation) > 0.198 + 2.063 * (g / r - 0.778)) return null
    }
    // Near the painted curb a texture pixel can straddle the paving.
    // Keep the tips as well as the roots behind the face of the curb.
    if (x > -92 && x < -90 && z > driveLip[0][1] && z < driveLip.at(-1)[1]) {
      for (let i = 1; i < driveLip.length; i++) {
        const [a, b] = driveLip[i]
        if (b < z) continue
        const [u, v] = driveLip[i - 1]
        if (x < u + ((a - u) * (z - v)) / (b - v) + 0.114) return null
        break
      }
    }
    if (walkDistance(x, z) < 0.094) return null
    return [linear[r], linear[g], linear[b]]
  }
}

// One small fan of tapered blades. Each instance rotates and rescales
// the group, borrowing its color from the lawn directly underneath it.
function tuft(low) {
  const geom = new T.InstancedBufferGeometry()
  const rnd = random(318)
  const positions = [],
    normals = [],
    colors = []
  const bladeCount = low ? 5 : 9
  for (let k = 0; k < bladeCount; k++) {
    const a = (2 * Math.PI * (k + rnd())) / bladeCount
    const s = Math.sin(a),
      c = Math.cos(a),
      offset = 0.009 + 0.031 * rnd()
    const x = c * offset,
      z = s * offset,
      w = 0.0026 + rnd() * 0.0021
    const h = 0.041 + 0.03 * rnd(),
      lean = 0.016 + 0.032 * rnd()
    const color = 0.9 + 0.34 * rnd()
    positions.push(x + w * s, 0, z - w * c, x - w * s, 0, z + w * c, x + lean * c, h, z + lean * s)
    for (const value of [0.66, 0.69, 2.16]) {
      normals.push(0, 1, 0)
      const g = color * value
      colors.push(g * (value > 1 ? 1.1 : 0.945), g, g * 0.871)
    }
  }
  geom.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geom.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  geom.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return geom
}

export function meadow(scene, canvas, low) {
  const mask = turfMask(canvas, low)
  // Dense short blades close to the eye. A sparser second layer carries
  // the silhouette past the first few metres, without growing the dense
  // buffer over the whole visible field.
  grassLayer(scene, mask, low, 2, low ? 15 : 25, low ? 4 : 6, false)
  if (!low) grassLayer(scene, mask, true, 4, 14, 20, true)
}

function grassLayer(scene, mask, low, size, n, reach, middle) {
  const geometry = tuft(low)
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  material.userData.blades = true
  material.customProgramCacheKey = () => 'turf-' + reach
  material.onBeforeCompile = (s) => {
    s.vertexShader =
      winterShader +
      'attribute vec4 clump; attribute vec3 turfColor;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      float angle=clump.w*6.283185;
      float cs=cos(angle), sn=sin(angle);
      float range=distance(cameraPosition,clump.xyz);
      float visible=1.-smoothstep(${reach - (middle ? 6 : 2)}.,${reach}.,range);
      ${middle ? 'visible*=smoothstep(3.,5.,range);' : ''}
      vec2 spread=mat2(cs,sn,-sn,cs)*position.xz;
      float growth=smoothstep(.693,1.31,turfColor.g/max(.01,turfColor.r));
      float height=visible*position.y*(.576+.424*growth)*(.75+.50*fract(clump.w*24.371));
      ${middle ? 'spread*=1.61; height*=1.271;' : ''}
      spread*=smoothstep(0.,.385,visible);
      vec3 transformed=clump.xyz+vec3(spread.x,height,spread.y);
      float sun=fract(clump.w*82.103);
      vColor.rgb*=turfColor*vec3(.86+.35*sun,.93+.196*sun,.96+.10*sun);
      if(dormancy>.001) vColor.rgb*=turfTint(clump.xz,clump.w-.5,.552*(sun-.5));
      `,
      )
    // Both sides face the sky for diffuse lighting.
    s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\n normal*=gl_FrontFacing?1.:-1.;',
    )
  }
  const grass = new T.Mesh(geometry, material)
  grass.receiveShadow = true
  grass.frustumCulled = false
  scene.add(grass)

  // Reuse a compact buffer around the eye. Only entering rows of two
  // metre tiles are sampled when walking and each retains its own seed.
  const ring = []
  const radius = 1 + reach / size
  for (let i = -radius; i <= radius; i++)
    for (let j = -radius; j <= radius; j++) {
      if (Math.hypot(Math.max(0, Math.abs(i) - 1), Math.max(0, Math.abs(j) - 1)) <= radius - 1)
        ring.push([i, j])
    }
  const stride = 7
  const stream = new T.InstancedInterleavedBuffer(new Float32Array(stride * ring.length * n * n), stride)
  stream.setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('clump', new T.InterleavedBufferAttribute(stream, 4, 0))
  geometry.setAttribute('turfColor', new T.InterleavedBufferAttribute(stream, 3, 4))
  geometry.instanceCount = 0

  function seed(i, j) {
    const rnd = random((middle ? 139 : 318) + Math.imul(i, 1140671485) + Math.imul(j, 32345627))
    const row = []
    let min = Infinity,
      max = -Infinity
    for (let u = 0; u < n; u++)
      for (let v = 0; v < n; v++) {
        const x = (i + (u + rnd()) / n) * size,
          z = (j + (v + rnd()) / n) * size
        const shade = mask(x, z)
        if (!shade) continue
        if (middle && walkDistance(x, z) < 0.149) continue
        const level = terrainBed(x, z)
        row.push(x, level - 0.015, z, rnd(), ...shade)
        min = Math.min(min, level)
        max = Math.max(max, level)
      }
    if (!row.length) return {}
    // Bound each tile at the actual heights of its clumps. Include the
    // blade tips and the maximum camera movement between culling checks.
    const center = new T.Vector3((i + 0.5) * size, (min + max) * 0.5, (j + 0.5) * size)
    const radius = Math.hypot(size * 0.7072, (max - min) * 0.5) + 0.92
    return { bounds: new T.Sphere(center, radius), data: new Float32Array(row) }
  }
  const frustum = new T.Frustum(),
    clip = new T.Matrix4(),
    lens = new T.Matrix4()
  const eye = new T.Vector3(),
    rotation = new T.Quaternion()
  let cache = new Map(),
    previousX,
    previousZ
  const before = scene.onBeforeRender
  scene.onBeforeRender = function (renderer, world, camera, target) {
    before.call(this, renderer, world, camera, target)
    const { x, y, z } = camera.position
    if (
      !camera.isPerspectiveCamera ||
      Math.abs(x) > halfWidth + reach ||
      Math.abs(z) > halfDepth + reach ||
      y - terrainBed(x, z) > reach + 2
    ) {
      geometry.instanceCount = 0
      previousX = undefined
      return
    }
    const X = Math.floor(x / size),
      Z = Math.floor(z / size)
    if (previousX !== X || previousZ !== Z) {
      previousX = X
      previousZ = Z
      const active = new Map()
      for (const [i, j] of ring) {
        const key = X + i + 1024 * (Z + j)
        active.set(key, cache.get(key) ?? seed(X + i, Z + j))
      }
      cache = active
    } else if (
      eye.distanceToSquared(camera.position) < 0.32 ** 2 &&
      Math.abs(rotation.dot(camera.quaternion)) > 0.9993 &&
      lens.equals(camera.projectionMatrix)
    )
      return
    eye.copy(camera.position)
    rotation.copy(camera.quaternion)
    lens.copy(camera.projectionMatrix)
    frustum.setFromProjectionMatrix(clip.multiplyMatrices(lens, camera.matrixWorldInverse))
    let used = 0
    for (const { bounds, data } of cache.values()) {
      if (!data || bounds.distanceToPoint(eye) > reach || !frustum.intersectsSphere(bounds)) continue
      stream.array.set(data, used)
      used += data.length
    }
    geometry.instanceCount = used / stride
    if (!used) return
    stream.clearUpdateRanges()
    stream.addUpdateRange(0, used)
    stream.needsUpdate = true
  }
}
