import * as T from 'three'
import { random } from './campus.js'

// One module is eight inches long including mortar. Use a single
// height map for both bonds to keep the joints aligned at color changes.
// The noise at each scale wraps at the tile boundary.
export function runningBond() {
  const size = 768,
    span = 48,
    rows = 16,
    rnd = random(317)
  const relief = new Uint8Array(size * size)
  const regular = new Uint8Array(size * size * 4)
  const buff = new Uint8Array(size * size * 4)
  const bricks = Array.from({ length: span * rows }, () => {
    const dark = rnd() < 0.174
    return {
      light: 224 + 26 * rnd(),
      tan: dark ? 185 + 23 * rnd() : 213 + 34 * rnd(),
      warm: rnd(),
      height: 175 + 44 * rnd(),
      joint: 1.89 + rnd() * 0.64,
      skew: (rnd() - 0.5) * 0.71,
    }
  })
  const field = (step, height = step, sample = rnd) => {
    const width = size / step,
      rows = size / height
    const noise = Float32Array.from({ length: width * rows }, () => sample() - 0.5)
    return (i, j) => {
      const x = Math.floor(i / step),
        y = Math.floor(j / height)
      const u = i / step - x,
        v = j / height - y
      const a = y * width,
        b = ((y + 1) % rows) * width,
        c = (x + 1) % width
      return (
        (1 - v) * ((1 - u) * noise[a + x] + u * noise[a + c]) +
        v * ((1 - u) * noise[b + x] + u * noise[b + c])
      )
    }
  }
  const pores = field(3),
    salt = field(12),
    kiln = field(32)
  // All brickwork is opaque. Pack a second, much larger field into
  // alpha for airborne dust, rain tracks and variations across lifts.
  // Independent seeds preserve the original bond, pits and relief.
  const dirt = random(73142),
    bloom = field(96, 128, dirt),
    run = field(8, 128, dirt),
    fleck = field(24, 32, dirt),
    streak = field(3, 48, dirt)
  const gray = (data, k, n, g, b, weather) => {
    data[k] = Math.min(255, n)
    data[k + 1] = Math.min(255, n - g)
    data[k + 2] = Math.min(255, n - b)
    data[k + 3] = weather
  }
  for (let j = 0; j < size; j++) {
    const band = Math.floor(j / rows)
    for (let i = 0; i < size; i++) {
      const k = i + size * j
      const x = (i + (band % 2) * 24) % size
      const t = bricks[band * rows + Math.floor(x / span)]
      const grain = rnd() + rnd() - 1
      const pits = pores(i, j),
        coarse = salt(i, j),
        clay = kiln(i, j)
      const h = (x % span) + 0.5,
        v = (j % rows) + 0.5
      const dy = Math.min(v, rows - v) + t.skew * (h / span - 0.5)
      const dx = Math.min(h, span - h) + 0.26 * coarse
      const distance = Math.min(dx, dy) + grain * 0.275 + pits * 0.52
      const face = Math.min(1, Math.max(0, (distance - 0.5 * t.joint + 0.42) * 1.02))
      const edge = Math.max(0, 1 - Math.abs(distance - t.joint * 0.5) * 1.28)
      const noise = grain * 21 + pits * 22 + coarse * 16 + clay * 8
      const shadow = edge * 17
      const mortar = 204 + grain * 27 + pits * 22
      const shade = (1 - face) * mortar + face * (noise + t.light) - shadow
      const blend = (1 - face) * (mortar + 2) + face * (noise * 1.26 + t.tan) - shadow
      const weather = 128 + 82 * bloom(i, j) + 47 * run(i, j) + 53 * fleck(i, j) + 54 * streak(i, j)
      gray(regular, k * 4, shade, 2 + t.warm * 4, 4 + t.warm * 6, weather)
      gray(buff, k * 4, blend, 1 + t.warm * 6, 2 + t.warm * 10, weather)
      relief[k] = Math.min(255, Math.max(3, 52 + (t.height - 52) * face + noise * 1.423))
    }
  }
  function map(data, color = true) {
    const tex = new T.DataTexture(data, size, size, color ? T.RGBAFormat : T.RedFormat)
    if (color) tex.colorSpace = T.SRGBColorSpace
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.minFilter = T.LinearMipmapLinearFilter
    tex.magFilter = T.LinearFilter
    tex.anisotropy = 4
    tex.generateMipmaps = true
    tex.needsUpdate = true
    return tex
  }
  const bumpMap = map(relief, false)
  function wall(pixels) {
    const mat = new T.MeshLambertMaterial({ map: map(pixels), bumpMap, bumpScale: 0.63 })
    mat.onBeforeCompile = projectMasonry
    return mat
  }
  return { masonry: wall(regular), buffBrick: wall(buff) }
}

export function projectMasonry(s) {
  s.vertexShader = s.vertexShader.replace(
    '#include <uv_vertex>',
    `
    #include <uv_vertex>
    #ifdef USE_INSTANCING
      vec3 bricks=(instanceMatrix*vec4(position,1.)).xyz;
      vec3 face=normalize(mat3(instanceMatrix)*normal);
    #else
      vec3 bricks=position;
      vec3 face=normal;
    #endif
    vec2 planar=vec2(dot(bricks.xz,vec2(face.z,-face.x)),bricks.y);
    vMapUv=(abs(face.y)>.78?bricks.xz:planar)/3.2512;
    #ifdef USE_BUMPMAP
      vBumpMapUv=vMapUv;
    #endif
  `,
  )
  s.fragmentShader = s.fragmentShader.replace(
    '#include <map_fragment>',
    `
    #include <map_fragment>
    #ifdef USE_BUMPMAP
      // Layering a second, nonrepeating variation in the clay keeps the
      // darker units from falling on an obvious three-metre grid.
      vec2 surface=vMapUv*vec2(16.,48.);
      float row=floor(surface.y);
      vec2 block=vec2(floor(surface.x+.5*mod(row,2.)),row);
      vec3 seed=fract(vec3(block.xyx)*vec3(.1031,.103,.0973));
      seed+=dot(seed,seed.yzx+33.33);
      float change=fract((seed.x+seed.y)*seed.z)-.5;
      float coverage=1.-smoothstep(.085,.55,max(fwidth(surface.x),fwidth(surface.y)));
      // One extra sample, no extra texture or sampler. These slower
      // variations stay visible after the mortar joints fall below
      // a pixel. The alpha channel is linear on an sRGB texture.
      vec2 mask=vMapUv*vec2(.1843,.1539);
      float stain=texture2D(map,mask).a-.5;
      diffuseColor.rgb*=vec3(1.+change*.189*coverage)+stain*vec3(.51,.552,.612);
      diffuseColor.a=opacity;
    #endif
  `,
  )
}
