import * as T from 'three'
import { random, TAU, trees, ground } from './campus.js'
import { paint } from './paint.js'
import { meshData, wood } from './court-trees.js'

// Long looping runners in the November Administration view. Keep a
// continuous dark mat inside and expose more of the twig ends outside.
// This drawing supplies opacity and reflected light, not a photograph.
function runners(g, w) {
  const rnd = random(604178)
  g.translate(w / 2, w / 2)
  g.scale(w, w)
  g.lineCap = 'round'
  // Red and green encode the direction each leaflet faces. Blue
  // carries a separate luma so even dry twigs take the local light.
  const shades = Array.from({ length: 2048 }, (_, i) => {
    const normal = ((i % 32) * TAU) / 32
    const tilt = (((i >> 5) % 4) + 1) * 28
    return (
      'rgb(' +
      Math.round(128 + Math.cos(normal) * tilt) +
      ',' +
      Math.round(128 + Math.sin(normal) * tilt) +
      ',' +
      Math.round(27 + 15 * (i >> 7)) +
      ')'
    )
  })
  for (let i = 0; i < 131; i++) {
    const outer = i % 6 === 0
    const a = 2.4 * i + rnd() * 0.36
    const x = (rnd() - 0.5) * 0.237,
      y = (rnd() - 0.5) * 0.234
    const d =
      (outer ? 0.407 : 0.272 + 0.083 * rnd()) * (0.956 + 0.111 * Math.sin(5 * a) + 0.116 * Math.cos(3 * a))
    const u = Math.cos(a) * d,
      v = Math.sin(a) * d
    const bend = (rnd() - 0.5) * 0.381
    const bx = (x + u) * 0.39 + Math.sin(a) * bend,
      by = (y + v) * 0.39 - Math.cos(a) * bend
    const twig = outer || rnd() < 0.073
    const n = twig ? 17 : 14
    let px = x,
      py = y
    for (let j = 1; j <= n; j++) {
      const t = j / n,
        s = 1 - t
      const dx = s * s * x + 2 * s * t * bx + t * t * u + 0.0081 * (rnd() - 0.5)
      const dy = s * s * y + 2 * s * t * by + t * t * v + 0.0081 * (rnd() - 0.5)
      g.beginPath()
      g.moveTo(px, py)
      g.lineTo(dx, dy)
      g.strokeStyle = twig ? '#817cc9' : '#807c5a'
      g.lineWidth = 0.0018 + 0.0029 * s
      g.stroke()
      if (!twig || rnd() > 0.58) {
        const dir = Math.atan2(dy - py, dx - px)
        const light = 0.17 + 0.44 * rnd() + 0.29 * t + 0.102 * Math.sin(a)
        for (let k = -1; k <= 1; k++) {
          const angle = dir + k * (0.65 + 0.96 * rnd()) + (0.49 * rnd() - 0.22)
          const r = (0.009 + 0.0121 * rnd()) * (twig ? 0.576 : 1.108)
          const ax = Math.cos(angle) * r,
            ay = Math.sin(angle) * r
          const slope = 0.56 + 0.361 * rnd()
          const f = Math.max(0, Math.min(15, Math.floor(15 * light + (rnd() - 0.5) * 6)))
          const norm = Math.floor(rnd() * 128)
          for (const side of [-1, 1]) {
            g.fillStyle = shades[(side < 0 ? norm : norm ^ 8) + 128 * (side < 0 ? f : Math.min(15, f + 2))]
            g.beginPath()
            g.moveTo(dx, dy)
            g.quadraticCurveTo(
              dx + ax * 0.73 - ay * side * slope,
              dy + ay * 0.73 + ax * side * slope,
              dx + ax * 2,
              dy + ay * 2,
            )
            g.fill()
          }
        }
      }
      px = dx
      py = dy
    }
  }
}

// Bare, intertwined canes around the lip of the cut. Draw from the
// root up the stem so a runner can also hang from a higher branch.
function scrub(g, w) {
  const rnd = random(13628)
  g.scale(w, w)
  g.lineCap = 'round'
  for (let i = 0; i < 21; i++) {
    const x = 0.245 + 0.509 * rnd(),
      y = 0.998 - 0.041 * rnd()
    const u = 0.166 + 0.639 * rnd(),
      v = 0.106 + 0.477 * rnd()
    const a = 0.116 + 0.765 * rnd(),
      b = v + 0.361 * rnd()
    const bare = rnd() < 0.524
    let last = x,
      base = y
    for (let k = 1; k <= 12; k++) {
      const t = k / 12
      const tip = x * (1 - t) ** 2 + 2 * a * t * (1 - t) + u * t * t + 0.048 * (rnd() - 0.5)
      const up = y * (1 - t) ** 2 + 2 * b * t * (1 - t) + v * t * t + 0.034 * (rnd() - 0.5)
      g.strokeStyle = i % 3 === 1 ? '#7c76ec' : '#897a8c'
      g.lineWidth = 0.0016 + 0.0047 * (1 - t)
      g.beginPath()
      g.moveTo(last, base)
      g.lineTo(tip, up)
      g.stroke()
      if (k > 1) {
        const sign = (k % 2 === 0 ? 1 : -1) * (i % 2 === 0 ? 1 : -1)
        const d = 0.041 + 0.094 * rnd(),
          h = 0.023 + 0.073 * rnd()
        g.beginPath()
        g.moveTo(tip, up)
        g.quadraticCurveTo(tip + sign * d * 0.45, up - 0.006, tip + d * sign, up - h)
        g.lineWidth = 0.0021
        g.stroke()
        const n = bare ? 0 : 4
        for (let j = 1; j <= n; j++) {
          const r = 0.008 + 0.02 * rnd(),
            m = j / n
          const side = j % 2 === 0 ? 1 : -1
          const f = tip + sign * d * m
          const p = up - h * m * m
          const dx = r * sign * (1 + side),
            dy = r * side
          g.fillStyle = ['#545778', '#ad5ccb', '#3ca7c2', '#89c38a', '#6c80e1'][Math.floor(5 * rnd())]
          g.beginPath()
          g.moveTo(f, p)
          g.quadraticCurveTo(f + dx * 0.61 - 1.14 * dy, p + dy * 0.44 + dx * 0.59, f + dx, p + dy)
          g.quadraticCurveTo(f + dx * 0.49 + 0.71 * dy, p + dy * 0.49 - dx * 0.569, f, p)
          g.fill()
        }
      }
      last = tip
      base = up
    }
  }
}

// Skewed sprays share a center. Round over the top in two directions
// and drop the outermost foliage down the sides. The same sprays, at
// fixed world positions, supply detail from the street to the roof.
export function brambleGeometry(low, canes = false) {
  const geo = meshData()
  const rng = random(837344)
  const n = low ? 3 : 4
  for (let i = 0; i < n; i++) {
    const q = i * 2.4,
      a = Math.sin(q),
      b = Math.cos(q)
    const arc = !canes && i < 2
    const k = geo.offset()
    for (const vertical of [-1, 1]) {
      for (const side of [-1, 1]) {
        const radial = canes
          ? vertical === 1
            ? 0.39 * Math.cos(i)
            : -0.174 * Math.cos(i)
          : arc
            ? vertical * 0.849
            : 0.024 + vertical * 0.376
        const width =
          side * (canes ? (vertical === 1 ? 0.862 + 0.078 * rng() : 0.491) : 0.895 + rng() * 0.178)
        const x = a * radial + b * width
        const z = b * radial - a * width
        const y = canes
          ? vertical === 1
            ? 0.851 + 0.143 * rng()
            : -0.129
          : (arc ? 0.342 + 0.495 * vertical : 0.037 + 0.954 * vertical) + (rng() - 0.5) * 0.137
        const v = new T.Vector3(x + 0.346 * a, y + 0.391, z + 0.346 * b)
        const l = (0.86 + 0.451 * y) * (0.889 + 0.244 * rng())
        geo.add(
          new T.Vector3(x, y, z),
          v.normalize(),
          (canes ? 0.5 : 0) + (1 + side) * 0.25,
          (1 + vertical) * 0.5,
          new T.Color(),
          l,
        )
      }
    }
    geo.index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2)
  }
  return geo.finish()
}

// A few woody stems remain legible through the leaves, including the
// looping arches at the very bottom where the survey meets the pavement.
export function caneBundle(low) {
  const geo = meshData()
  const bark = new T.Color('#92765c')
  const rng = random(371238)
  for (let k = 0; k < (low ? 2 : 3); k++) {
    const dir = k * 2.391 + rng() * 0.42
    const point = (a, d, h) => new T.Vector3(d * Math.cos(a), h, d * Math.sin(a))
    const root = point(dir, 0.088, -0.127)
    const side = point(dir + 0.22, 0.282, 0.348)
    const peak = point(dir - 0.304, 0.55, 0.493 + rng() * 0.487)
    const tip = point(dir - 0.413, 0.856, peak.y - 0.062 - rng() * 0.197)
    const stem = wood(geo, [root, side, peak, tip], [0.017, 0.012, 0.008, 0.003], 3, low ? 3 : 4, bark, dir)
    for (let j = 0; j < (low || k ? 1 : 2); j++) {
      const start = stem.getPoint(0.368 + j * 0.223)
      const end = point(dir + 0.86 - j * 1.937, 0.774, 0.629 + rng() * 0.419)
      const elbow = start.clone().lerp(end, 0.59)
      elbow.y += 0.142
      wood(geo, [start, elbow, end], [0.008, 0.004, 0.0017], 3, 2, bark, dir)
    }
  }
  return geo.finish()
}

// Share the lawn's time signal while retaining green leaves on sheltered
// vines. The amount of ochre varies gradually across neighboring stems.
export function bankSeason(material, evergreen = false) {
  material.userData.bankSeason = { value: 0 }
  const key = material.customProgramCacheKey(),
    original = material.onBeforeCompile
  material.customProgramCacheKey = () => key + (evergreen ? '-pine' : '-bank')
  material.onBeforeCompile = (s, renderer) => {
    original.call(material, s, renderer)
    s.fragmentShader = s.fragmentShader.replace(
      '#include <lights_fragment_end>',
      `
      #include <lights_fragment_end>
      #if NUM_DIR_LIGHTS>0
        // Light scattered through the leaves above a sheltered stem.
        float sunOnTip=dot(reflectedLight.directDiffuse,vec3(.25,.65,.1))/
                      max(.03,dot(diffuseColor.rgb,vec3(.25,.65,.1)));
        float spread=1.-smoothstep(.08,.671,sunOnTip);
        reflectedLight.indirectDiffuse+=spread*.058*diffuseColor.rgb*directionalLights[0].color;
      #endif
    `,
    )
    s.uniforms.bankSeason = material.userData.bankSeason
    s.vertexShader =
      'uniform float bankSeason;\n' +
      s.vertexShader.replace(
        '#include <color_vertex>',
        `
      #include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        vec2 patchSite=instanceMatrix[3].xz;
        float rusty=.5+.241*sin(dot(patchSite,vec2(.34,.52)))+.22*cos(dot(patchSite,vec2(3.73,-1.16)));
        vec3 dry=mix(vec3(1.015,1.025,1.143),vec3(1.781,.911,1.439),rusty);
        dry=mix(dry,vec3(2.324,.628,.823),smoothstep(.783,.976,rusty));
        vColor.rgb*=mix(vec3(1.),${evergreen ? 'vec3(2.264,1.523,2.381)' : 'dry'},bankSeason);
      #endif
    `,
      )
  }
  return material
}

// The directional shadow camera follows the walk. A coarse, continuous
// canopy envelope lets even distant foliage receive broad moving shade.
function canopyHeight() {
  const nx = 120,
    nz = 96
  const data = new Uint8Array(nx * nz * 4)
  for (const [x, z, h, r] of trees) {
    const base = ground(x, z)
    const radius = r * (z > 90 && h > 13 ? 1.357 : 0.906)
    const ix = (x + 108) / 1.5,
      iz = (z - 6) / 1.5
    if (ix < -8 || iz < -8 || ix >= nx + 8 || iz >= nz + 8) continue
    for (let v = Math.max(0, Math.floor(iz - 8)); v <= iz + 8 && v < nz; v++)
      for (let u = Math.max(0, Math.floor(ix - 8)); u <= ix + 8 && u < nx; u++) {
        const k = ((u + 0.5 - ix) ** 2 + (v + 0.5 - iz) ** 2) * (1.5 / radius) ** 2
        if (k >= 1) continue
        const side = Math.sqrt(1 - k)
        const a = Math.round(3 * (22 + base + h * (0.685 + 0.315 * side)))
        const b = Math.round(3 * (22 + base + h * (0.685 - 0.326 * side)))
        const j = (v * nx + u) * 4
        if (a < data[j]) continue
        data[j] = a
        data[j + 1] = b
        data[j + 2] = Math.round(Math.min(1, 2.08 * side) * (h > 13 ? 246 : 119))
      }
  }
  const texture = new T.DataTexture(data, nx, nz, T.RGBAFormat)
  texture.magFilter = texture.minFilter = T.LinearFilter
  texture.needsUpdate = true
  return texture
}

export function brambleFinish(art, low) {
  art.register('bankVines', brambleGeometry(low))
  art.register('vineEnds', brambleGeometry(low, true))
  const n = low ? 256 : 512
  const map = paint(n * 2, n, (g) => {
    g.save()
    runners(g, n)
    g.restore()
    g.translate(n, 0)
    scrub(g, n)
  })
  map.colorSpace = T.NoColorSpace
  map.anisotropy = 2
  const material = new T.MeshLambertMaterial({
    map,
    alphaTest: 0.235,
    side: T.DoubleSide,
    vertexColors: true,
    alphaToCoverage: true,
  })
  const canopy = canopyHeight()
  material.addEventListener('dispose', () => canopy.dispose())
  material.onBeforeCompile = (s) => {
    s.uniforms.bankTop = { value: canopy }
    const vary = 'varying float bankSun;\n'
    s.vertexShader =
      vary +
      `
      uniform sampler2D bankTop;
      #if NUM_DIR_LIGHTS>0
        struct DirectionalLight {vec3 direction;vec3 color;};
        uniform DirectionalLight directionalLights[NUM_DIR_LIGHTS];
      #endif
      float bankLight(vec3 p){
        vec3 layer=texture2D(bankTop,(p.xz+vec2(108.,-6.))/vec2(180.,144.)).rgb;
        float head=p.y-(layer.r*85.-22.);
        float trunk=(layer.g*85.-22.)-p.y;
        float inside=1.-smoothstep(-1.28,1.45,max(head,trunk));
        return 1.-inside*layer.b;
      }
    ` +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      bankSun=1.;
      #if NUM_DIR_LIGHTS>0 && defined(USE_INSTANCING)
        vec3 localBank=(instanceMatrix*vec4(position*.697,1.)).xyz;
        vec3 ray=inverseTransformDirection(directionalLights[0].direction,viewMatrix);
        for(int i=0;i<6;i++){
          float t=3.7+4.2*float(i)+.377*float(i*i);
          bankSun*=mix(.248,1.,bankLight(localBank+ray*t));
        }
      #endif
    `,
      )
    s.fragmentShader =
      vary +
      s.fragmentShader.replace(
        '#include <lights_fragment_end>',
        `
      #include <lights_fragment_end>
      reflectedLight.directDiffuse*=mix(.023,1.113,bankSun);
      reflectedLight.indirectDiffuse*=mix(vec3(.317,.355,.617),vec3(1.08),bankSun);
    `,
      )
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <map_fragment>',
        `
       vec4 tuft=texture2D(map,vMapUv);
       diffuseColor.a*=tuft.a;
       tuft.rgb/=max(.267,tuft.a);
       float small=smoothstep(.003,.032,length(fwidth(vMapUv)*vec2(2.,1.)));
       float speckle=(tuft.b-.65)*mix(1.61,3.489,small);
       diffuseColor.rgb*=clamp(.756+speckle,.091,1.979);
    `,
      )
      .replace(
        '#include <normal_fragment_begin>',
        `
       #include <normal_fragment_begin>
       vec3 up=mat3(viewMatrix)*vec3(0.,1.,0.);
       vec3 face=gl_FrontFacing?normal:-normal;
       vec2 curl=(tuft.rg-.5)*mix(1.93,8.48,small);
       vec3 scatter=mat3(viewMatrix)*vec3(curl.x,.43*(curl.x+curl.y),curl.y);
       normal=normalize(face*.661+up*.595+scatter);
    `,
      )
  }
  return bankSeason(material)
}
