import { lightVolume } from './irradiance.js'
import { windowMaterial } from './optics.js'
import * as T from 'three'
import { paint } from '../paint.js'
import { seed } from './model.js'
import * as files from './finish-data.js'

const specs = {
  // Physical repeat in metres and mean albedo of the source texture.
  // Retain its grain and highlights when applying the finish schedule.
  oak: [1, '#e2cbb4', 0.48],
  wood: [1.942, '#b88862', 0.34],
  deck: [1.89, '#997752', 0.55],
  vinyl: [3.37, '#b88862', 0.328],
  slats: [1.47, '#997752', 0.42],
  sealed: [2, '#896d57', 0.245],
  stone: [2, '#896d57', 0.35],
  plaster: [1, '#8e877a', 0.93],
  leather: [0.3, '#969380', 0.57],
  rubber: [2, '#202125', 0.74],
  tile: [2.438, '#deddd8', 0.92],
  carpet: [2.44, '#929292', 0.95],
  fabric: [0.66, '#bfbfbd', 0.92],
  denim: [0.5, '#c1c2ba', 0.85],
  dots: [0.52, '#abc2ab', 0.87],
  mesh: [0.304, '#b5b5b5', 0.48],
  fitness: [1.2192, '#b3b3b4', 0.79],
  grano: [1.016, '#bababa', 0.67],
  books: [1.6, '#dcdcdc', 0.8],
  brick: [1.63, '#d7c9b7', 0.87],
}
const textures = new Map()
function finishPattern(type) {
  const rnd = seed(type)
  return paint(512, 512, (g, W, H) => {
    const rect = (color, x, y, w, h) => {
      g.fillStyle = color
      g.fillRect(x, y, w, h)
    }
    if (type === 'mesh') {
      // Perforated steel infill with mipmapped holes. The most distant
      // holes average toward a single silhouette along the rail.
      rect('#b5b5b5', 0, 0, W, H)
      g.globalCompositeOperation = 'destination-out'
      g.fillStyle = 'black'
      g.beginPath()
      for (let row = 0; row < 32; row++)
        for (let col = -1; col < 32; col++) {
          const x = col * 16 + 8 * (row % 2),
            y = row * 16 + 8
          g.moveTo(x + 5.02, y)
          g.arc(x, y, 5.02, 0, Math.PI * 2)
        }
      g.fill()
      g.globalCompositeOperation = 'source-over'
    } else if (type === 'fitness' || type === 'grano') {
      // Rolled athletic flooring (48 in) and granulated lobby tile
      // (40 in). Colored rubber chips are procedural, at material scale.
      const gym = type === 'fitness'
      rect(gym ? '#c2c2c4' : '#bdbdbd', 0, 0, W, H)
      const palette = gym
        ? ['#323338', '#5b5a60', '#ededeb', '#45464a', '#949495']
        : ['#595a5d', '#979796', '#efedeb', '#ecece9', '#827e79']
      for (let k = 0; k < (gym ? 16930 : 7631); k++) {
        const x = rnd() * W,
          y = rnd() * H,
          s = 0.57 + rnd() * (gym ? 2.71 : 2.02)
        g.fillStyle = palette[Math.floor(rnd() * palette.length)]
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(x + s * 0.74, y - s * 0.193)
        g.lineTo(x + s, y + s * 0.695)
        g.lineTo(x + s * 0.164, y + s)
        g.fill()
      }
      rect('#67676057', 0, 0, 0.72, H)
      if (!gym) rect('#67676057', 0, 0, W, 0.72)
    } else if (type === 'tile') {
      rect('#dcdad3', 0, 0, W, H)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          rect('#979993', i * 128, j * 128, 128, 128)
          rect('#edece7', i * 128 + 1, j * 128 + 1, 126, 126)
          rect(['#dededa', '#dbdbd7', '#e0dfd9'][Math.floor(rnd() * 3)], i * 128 + 3, j * 128 + 3, 122, 122)
        }
      for (let j = 0; j < 16900; j++)
        rect('rgba(34,34,30,.12)', rnd() * W, rnd() * H, 0.7 + rnd() * 1.8, 0.96)
    } else if (type === 'carpet') {
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          g.save()
          g.translate(i * 128 + 64, j * 128 + 64)
          if ((i + j) % 2) g.rotate(Math.PI / 2)
          const l = 128 + rnd() * 36
          for (let k = -64; k < 64; k++) {
            const v = l + (rnd() - 0.5) * 54
            rect('rgb(' + [v, v, v].join(',') + ')', -64, k, 128, 1)
            for (let n = 0; n < 60; n++)
              rect(rnd() < 0.5 ? '#fff4' : '#0002', -64 + rnd() * 122, k, rnd() * 6 + 0.2, 1)
          }
          g.restore()
        }
    } else if (type === 'brick') {
      rect('#aaa192', 0, 0, W, H)
      for (let j = 0; j < 24; j++)
        for (let i = -1; i < 8; i++) {
          const v = 204 + Math.floor(rnd() * 32)
          const x = i * 64 + (j % 2) * 32,
            y = (j * 512) / 24
          rect('#fff7d4', x + 0.7, y + 0.8, 62, 19.5)
          rect('rgb(' + [v, v - 13, v - 30].join(',') + ')', x + 1, y + 1.4, 61.4, 18)
        }
    } else if (type === 'books') {
      for (let j = 0; j < 5; j++) {
        const foot = H - (j * H) / 5
        rect('#423831', 0, foot - H / 5, W, H / 5)
        for (let x = 0; x < W; ) {
          const w = Math.floor(4 + rnd() * 11),
            h = 62 + Math.floor(rnd() * 29)
          const c = [
            '#102738',
            '#2d4c65',
            '#b66c41',
            '#557477',
            '#6c3830',
            '#a9b0b0',
            '#242a39',
            '#d6c8a6',
            '#aa8747',
            '#e1dcc4',
            '#1a425b',
            '#832727',
          ][Math.floor(rnd() * 12)]
          rect(c, x, foot - h, w - 1, h - 3)
          rect('#fff3', x + 1, foot - h, 1, h - 3)
          if (rnd() < 0.85) {
            rect('#faf6df', x, foot - 22, w - 1, 12)
            rect('#2228', x + 1, foot - 17, w - 3, 2)
          }
          for (let n = 0; n < 7; n++)
            rect('#f4ebce91', x + 1, foot - h + 6 + 3 * n, (w - 2) * (0.42 + rnd() * 0.6), 1.5)
          x += w
        }
        rect('#dfdcd7', 0, foot - 4, W, 4)
      }
    } else {
      rect('#bfbfbd', 0, 0, W, H)
      if (type === 'dots') {
        for (let i = 0; i < 18; i++)
          for (let j = 0; j < 15; j++) {
            const x = i * 29 + Math.sin(j) * 3,
              y = j * 34
            g.strokeStyle = ['#afc479', '#778572', '#406574', '#a7bcb3'][Math.floor(rnd() * 4)]
            g.lineWidth = 5
            g.beginPath()
            g.arc(x, y, 4 + rnd() * 16, 0, Math.PI * 2)
            g.stroke()
          }
      }
      for (let j = 0; j < 512; j += 2) {
        rect('#ffffff1e', 0, j, W, 1)
        rect('#00000019', j, 0, 1, H)
      }
    }
    const data = g.getImageData(0, 0, W, H)
    for (let i = 0; i < data.data.length; i += 4) {
      const n = (rnd() + rnd() - 1) * (type === 'fabric' ? 64 : 22)
      for (let k = 0; k < 3; k++) data.data[i + k] += n
    }
    g.putImageData(data, 0, 0)
  })
}
function texture(type, normal = false) {
  const key = type + (normal ? 'Normal' : '')
  if (textures.has(key)) return textures.get(key)
  const t = files[key] ? new T.TextureLoader().load(files[key]) : finishPattern(type)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.colorSpace = normal ? T.NoColorSpace : T.SRGBColorSpace
  t.anisotropy = 4
  textures.set(key, t)
  return t
}
// Compact three-channel lighting field. R records contact occlusion, G
// marks the light cast by interior fixtures, and B fades over the first
// few metres from the windows. The window component follows time of day.
export function irradiance(model, compact) {
  const { floor: f } = model
  const scale = Math.min(compact ? 15 : 24, (compact ? 1280 : 2048) / Math.max(f.w + 2, f.d + 2))
  const w = Math.ceil((f.w + 2) * scale),
    h = Math.ceil((f.d + 2) * scale),
    x = f.x0 - 1,
    z = f.z0 - 1
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext('2d')
  g.fillStyle = '#ff0000'
  g.fillRect(0, 0, w, h)
  g.scale(scale, scale)
  g.translate(-x, -z)
  // Layered penumbrae for a wall edge or an object elevated on legs.
  function footprint(b, opacity, spread) {
    g.save()
    g.translate(b.x, b.z)
    g.rotate(-b.a)
    const steps = 5
    for (let i = 1; i <= steps; i++) {
      const r = (spread * i) / steps
      g.fillStyle = 'rgba(0,0,0,' + (opacity * (1.4 - (0.7 * i) / steps)) / steps + ')'
      g.beginPath()
      g.roundRect(-b.w / 2 - r, -b.d / 2 - r, b.w + 2 * r, b.d + 2 * r, r)
      g.fill()
    }
    g.restore()
  }
  for (const b of model.obstacles) {
    if (b.kind === 'exit' || b.bottom > 0.22) continue
    if (b.kind === 'wall') {
      footprint(b, 0.54, 0.84)
      footprint(b, 0.71, 0.207)
    } else footprint(b, 0.26 + Math.min(0.33, b.h * 0.141), 0.19 + Math.min(0.34, b.h * 0.115))
  }
  for (const b of model.shadows) footprint(b, b.opacity, 0.217)
  g.globalCompositeOperation = 'lighter'
  function pool(x, z, a, w, d, color, power) {
    g.save()
    g.translate(x, z)
    g.rotate(-a)
    g.scale(w, d)
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    for (const k of [0, 0.22, 0.6, 1])
      gr.addColorStop(k, 'rgba(' + color + ',' + power * (1 - k) * (1 - k) + ')')
    g.fillStyle = gr
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
  for (const p of model.windows) {
    const d = Math.min(8.72, 3.7 + 0.75 * (p.head - p.base) + p.w * 0.145)
    pool(p.x, p.z, p.a, d * 0.42 + p.w * 0.48, d, '0,0,255', 0.93)
  }
  for (const l of model.lights)
    pool(l.x, l.z, 0, l.radius * 1.7, l.radius * 1.7, '0,255,0', Math.min(1, l.power * 0.82))
  const map = new T.CanvasTexture(canvas)
  map.flipY = false
  const uniforms = {
    ...lightVolume(model, compact),
    interiorField: { value: map },
    interiorFrame: { value: new T.Vector4(x, z, scale / w, scale / h) },
    interiorDay: { value: 1 },
    windowTint: { value: new T.Color('#fff6df') },
  }
  return { uniforms, map }
}
function shade(shader, uniforms, repeat, normal, type) {
  Object.assign(shader.uniforms, uniforms)
  // Opaque finishes carry a specular mask in unused render-target
  // alpha. It is sampled on level surfaces only, never on walls or skin.
  const polish = { sealed: 1, stone: 0.536, wood: 0.634, vinyl: 0.842 }[type] || 0
  const vary = 'varying vec3 hallPosition;\n'
  const uv = repeat
    ? `
    vec3 faceDirection = abs(normal);
    vec3 pos=position;
    #ifdef USE_INSTANCING
    vec3 dimensions = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    pos = pos*dimensions + instanceMatrix[3].xyz;
    #endif
    vec2 atlasUV = faceDirection.y>.62?pos.xz:faceDirection.x>faceDirection.z?pos.zy:pos.xy;
    vMapUv = atlasUV / ${repeat.toFixed(4)};
    ${type === 'slats' ? 'vMapUv = vMapUv.yx * vec2(.69,1.06);' : ''}
    ${
      type === 'books'
        ? `
      #ifdef USE_INSTANCING
        // Each tile contains five shelves. Keep spines on the board even
        // when adjacent bookcases use different shelf heights and widths.
        vMapUv.y = (position.y+.5+floor(fract(instanceMatrix[3].y*3.7917)*5.))*.2;
      #endif
    `
        : ''
    }
    ${normal ? 'vNormalMapUv = vMapUv;' : ''}
  `
    : ''
  shader.vertexShader =
    vary +
    shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n' + uv).replace(
      '#include <project_vertex>',
      `
      #include <project_vertex>
      vec4 roomPoint=vec4(transformed,1.0);
      #ifdef USE_INSTANCING
      roomPoint = instanceMatrix * roomPoint;
      #endif
      hallPosition = (modelMatrix * roomPoint).xyz;
    `,
    )
  shader.fragmentShader =
    vary +
    `
    uniform vec4 interiorFrame;
    uniform sampler2D interiorField;
    uniform float interiorDay;
    uniform vec3 windowTint;
    uniform highp sampler3D lightVolume;
    uniform vec3 volumeScale,volumeOrigin;
  ` +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    vec3 data=texture2D(interiorField,(hallPosition.xz-interiorFrame.xy)*interiorFrame.zw).rgb;
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 grid=(hallPosition-volumeOrigin)*volumeScale;
    vec3 stepN=n*volumeScale;
    vec3 close=texture(lightVolume,(grid+.115*stepN).xzy).rgb;
    vec3 along=texture(lightVolume,(grid+.524*stepN).xzy).rgb;
    vec3 behind=texture(lightVolume,(grid-.294*stepN).xzy).rgb;
    vec2 direction=clamp((along.rg-behind.rg)*1.34,vec2(-.39),vec2(.45));
    vec2 incoming=max(vec2(0.),mix(close.rg,along.rg,.53)+direction*.723);
    float up=max(0.,n.y);
    float low=exp(-2.26*max(hallPosition.y,0.));
    float contact=1.-(1.-data.r)*(.043+.889*low);
    float occlusion=1.-.639*max(0.,along.b-.209*behind.b)-.115*close.b;
    float front=.977+.066*n.x-.047*n.z;
    float daylight=interiorDay;
    float sky=daylight*(incoming.g*1.201+.238*data.b);
    vec3 warm=vec3(1.,.902,.761)*(.684*incoming.r+.182*data.g+.105*up);
    vec3 bounce=vec3(.624,.776,.917)*sky+windowTint*sky*.142;
    vec3 fill=vec3(.337,.346,.361)*(.838+.162*daylight);
    vec3 roomLight=(fill + warm + bounce)*contact*occlusion*front;
    outgoingLight*=roomLight;
    ${
      type === 'slats'
        ? `
      // Indirect light from the concealed strip along the base of each
      // timber panel. Use the panel's own height above the reveal.
      float spill=exp(-3.75*max(0.,(vUvStrip-.003)*4.388));
      outgoingLight+=diffuseColor.rgb*vec3(1.77,1.36,.735)*spill;
    `
        : ''
    }
    #include <opaque_fragment>
    ${polish ? `gl_FragColor.a=1.-${polish.toFixed(4)}*smoothstep(.932,.99,n.y)*(1.-smoothstep(.016,.049,abs(hallPosition.y)));` : ''}
  `,
    )
  if (type === 'slats') {
    shader.vertexShader =
      'varying float vUvStrip;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvUvStrip=position.y+.5;',
      )
    shader.fragmentShader = 'varying float vUvStrip;\n' + shader.fragmentShader
  }
}
export function finishes(model, compact, environment, outdoor) {
  const { uniforms, map } = irradiance(model, compact)
  const table = new Map(),
    values = new Map()
  function find(desc) {
    if (!desc) throw Error('Missing material')
    if (values.has(desc)) return values.get(desc)
    const [type, tint] = desc.includes(' ') ? desc.split(' ') : ['plain', desc]
    const color = new T.Color(tint)
    const spec = specs[type]
    if (!table.has(type)) {
      let mat
      if (type === 'glow') mat = new T.MeshBasicMaterial({ toneMapped: false })
      else if (type === 'view' && outdoor) mat = windowMaterial(outdoor)
      else if (type === 'glass' || type === 'view')
        mat = new T.MeshPhongMaterial({
          opacity: 0.118,
          transparent: true,
          depthWrite: false,
          shininess: 98,
          specular: '#e3f2f8',
          side: T.DoubleSide,
        })
      else {
        const metal = type === 'metal'
        const opts = {
          roughness: spec ? spec[2] : metal ? 0.31 : 0.65,
          metalness: metal ? 0.69 : 0.025,
          envMap: environment?.texture || null,
          envMapIntensity: metal ? 0.91 : 0.196,
        }
        const family =
          type === 'vinyl' ? 'wood' : type === 'slats' ? 'deck' : type === 'sealed' ? 'stone' : type
        const normal = !!files[family + 'Normal']
        if (spec) opts.map = texture(family)
        if (type === 'mesh') opts.alphaTest = 0.45
        if (normal) {
          opts.normalMap = texture(family, true)
          opts.normalScale = new T.Vector2().setScalar(
            type === 'plaster'
              ? 0.23
              : type === 'vinyl'
                ? 0.105
                : type === 'sealed'
                  ? 0.105
                  : type === 'slats'
                    ? 0.32
                    : 0.53,
          )
        }
        mat = new T.MeshStandardMaterial(opts)
        mat.onBeforeCompile = (shader) => {
          shade(shader, uniforms, spec?.[0], normal, type)
          if (type === 'vinyl')
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <map_fragment>',
              'diffuseColor.rgb *= mix(vec3(.4793,.2462,.1221),texture2D(map,vMapUv).rgb,.167);',
            )
          if (type === 'plaster')
            shader.fragmentShader = shader.fragmentShader.replace(
              '#include <map_fragment>',
              'diffuseColor.rgb *= mix(vec3(.2705,.2423,.1946),texture2D(map,vMapUv).rgb,.103);',
            )
        }
        mat.customProgramCacheKey = () => 'hall-' + type + '-' + normal
      }
      table.set(type, mat)
    }
    if (spec) {
      const base = new T.Color(spec[1])
      color.r /= base.r
      color.g /= base.g
      color.b /= base.b
    }
    const value = { mat: table.get(type), color, type }
    values.set(desc, value)
    return value
  }
  function dispose() {
    map.dispose()
    uniforms.lightVolume.value.dispose()
    for (const mat of table.values()) mat.dispose()
  }
  return { find, uniforms, dispose }
}
