import * as T from 'three'
import { random } from './campus.js'
import { paint } from './paint.js'

// Four original terminal sprays. Individual blades on each side of
// the midrib change orientation as the stalk arches towards the tip.
// Reserve a margin in each quadrant so coarser mips do not bleed.
export const sprigMargin = 0.012
export const sprigHeight = 0.5 - 2 * sprigMargin
function spray(g, variant) {
  const rnd = random(673812 + variant * 311)
  const conifer = variant === 3
  const hue = variant % 2
  function blade(x, y, angle, size, shade) {
    const w = size * (conifer ? 0.093 : 0.115 + 0.075 * rnd() + 0.022 * hue)
    const t = size * (0.362 + 0.245 * rnd())
    const lean = 0.56 * (rnd() - 0.5) * w
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    const light = shade * (0.617 + 0.507 * rnd())
    const ageing = conifer ? 0 : rnd() ** 4
    const tint = [0.956 + 0.165 * ageing, 1 - 0.21 * ageing, 0.925 - 0.211 * ageing]
    const color = (k) => 'rgb(' + tint.map((m) => Math.round(m * k * light)).join(',') + ')'
    for (const side of [-1, 1]) {
      g.beginPath()
      g.moveTo(0, 0)
      g.bezierCurveTo(0.127 * size, side * w * 0.477, t * 0.754, side * w * 1.13 + lean, t, side * w + lean)
      g.bezierCurveTo(
        t + 0.36 * (size - t),
        side * w * 0.836 + lean,
        0.918 * size,
        side * w * 0.19,
        size,
        0,
      )
      g.quadraticCurveTo(t, lean, 0, 0)
      g.fillStyle = color(side < 0 ? 261 : 211)
      g.fill()
    }
    g.beginPath()
    g.moveTo(0, 0)
    g.quadraticCurveTo(t, lean, size * 0.886, 0)
    g.lineWidth = 0.0023
    g.strokeStyle = color(282)
    g.stroke()
    g.restore()
  }
  function stalk(start, end, width, shade) {
    const [x, y] = start,
      [u, v] = end
    const arc = (rnd() - 0.45) * 0.104
    const t = (s) => [x + s * (u - x) + s * (1 - s) * arc, y + s * (v - y)]
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo((x + u + arc) / 2, (y + v) / 2, u, v)
    g.strokeStyle = width > 0.006 ? '#826a45' : '#b0a483'
    g.lineWidth = width
    g.stroke()
    if (!shade) return t
    const N = (conifer ? 15 : 3) + Math.floor(rnd() * 4)
    const size = conifer
      ? 0.033 + 0.024 * rnd()
      : (variant === 0 ? 0.061 : variant === 1 ? 0.081 : 0.065) + rnd() * 0.041
    const a = Math.atan2(v - y, u - x)
    blade(u, v, a + 0.14 * (rnd() - 0.5), size * 0.941, shade)
    for (let j = 0; j < N; j++) {
      const s = 0.157 + (0.817 * (j + 0.471 * rnd())) / N
      const sign = j % 2 === 0 ? -1 : 1
      blade(
        ...t(s),
        a + sign * ((conifer ? 0.283 : 0.583) + rnd() * 0.49 + 0.3 * (1 - s)),
        size * (1.32 - 0.64 * s) * (0.8 + 0.32 * rnd()),
        shade,
      )
    }
    return t
  }
  const leader = stalk([0, 0], [(rnd() - 0.5) * 0.147, 0.851], 0.011)
  const n = variant === 0 ? 4 : variant === 1 ? 6 : conifer ? 17 : 8
  for (let k = 0; k < n; k++) {
    const at = 0.019 + (0.753 * (k + (0.177 + rnd() * 0.275))) / n,
      base = leader(at)
    const sign = k % 2 === 0 ? 1 : -1
    const ext = (0.292 + 0.078 * rnd()) * (1 - (conifer ? 0.841 : 0.582) * at)
    const top = [base[0] * 0.84 + ext * sign, base[1] + (0.199 + 0.137 * rnd()) * (1 - 0.635 * at)]
    const tip = stalk(base, top, 0.0065)
    const light = 0.822 + 0.337 * rnd()
    for (const dir of [-1, 1]) {
      const origin = tip(0.28 + 0.21 * rnd())
      const x = origin[0] + (top[0] - origin[0]) * 0.357 - dir * sign * 0.081
      const y = origin[1] + (top[1] - origin[1]) * 0.645 + dir * 0.094
      stalk(origin, [x, y], 0.0037, light - 0.142 * rnd())
    }
    stalk(tip(0.538), top, 0.0041, light)
  }
  stalk(leader(0.736), leader(0.99), 0.005, 0.96)
}

const brushes = new WeakMap()
export function sprigFinish(art, low) {
  if (brushes.has(art)) return brushes.get(art)
  const size = low ? 512 : 1024
  const map = paint(size, size, (g, w) => {
    g.lineCap = 'round'
    for (let i = 0; i < 4; i++) {
      g.save()
      g.translate((0.25 + (i % 2) * 0.5) * w, (1 - (i >> 1) * 0.5 - sprigMargin) * w)
      g.scale(0.458 * w, -sprigHeight * w)
      spray(g, i)
      g.restore()
    }
  })
  map.anisotropy = 2
  const mat = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    map,
    alphaToCoverage: true,
    alphaTest: low ? 0.297 : 0.331,
  })
  mat.userData.openCrown = true
  mat.onBeforeCompile = (s) => {
    // Use the four samples already present in the outdoor lens.
    // Center the coverage ramp on the same alpha threshold used by the
    // shadow pass, so outer leaves stay wispy instead of disappearing.
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <alphatest_fragment>',
        `
      float bladeAlpha=diffuseColor.a;
      #ifdef ALPHA_TO_COVERAGE
        const float feather=.181;
        if(bladeAlpha<alphaTest-.151)discard;
        diffuseColor.a=smoothstep(alphaTest-feather,alphaTest+feather,bladeAlpha);
      #else
        #include <alphatest_fragment>
      #endif
    `,
      )
      .replace(
        '#include <normal_fragment_begin>',
        `
      #include <normal_fragment_begin>
      // Both sides transmit part of the skylight. Keep the tree's
      // existing self-shadow and the light around the clock at night.
      vec3 sky=mat3(viewMatrix)*vec3(0.,1.,0.);
      // Use one stable leaf orientation on both sides. The sky helps
      // underside detail remain visible when walking under a crown.
      vec3 face=gl_FrontFacing?normal:-normal;
      float back=1.-abs(face.z);
      normal=normalize(face*.553+sky*.783);
      // Mip filtering mixes transparent black into thin blades.
      // Remove the lost edge light before evaluating the shadow map.
      diffuseColor.rgb*=(vec3(1.042,1.068,1.057)+vec3(.189,.164,.096)*back)/max(.295,bladeAlpha);
      #if NUM_DIR_LIGHTS>0
        // Under direct sun, a leaf held to the sky has a translucent
        // rim. Keep this response proportional to the incoming light.
        vec3 incident=directionalLights[0].direction;
        // At low illuminance most of the glow is in the air around
        // the lamp. The shaded fronts of backlit leaflets stay dark.
        float leafFlux=dot(directionalLights[0].color,vec3(.25,.65,.10));
        diffuseColor.rgb*=mix(vec3(.193,.169,.118),vec3(1.),smoothstep(.094,.505,leafFlux));
        float rim=max(0.,dot(-normalize(vViewPosition),incident));
        float through=rim*rim*rim*(.142+.351*back);
        diffuseColor.rgb*=vec3(1.)+through*directionalLights[0].color*vec3(.617,.459,.118);
      #endif
    `,
      )
  }
  brushes.set(art, mat)
  return mat
}
