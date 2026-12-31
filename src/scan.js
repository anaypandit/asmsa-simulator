import * as T from 'three'
import { survey } from './media.js'
import {
  halfWidth,
  halfDepth,
  hillLeft,
  hillTop,
  inflate,
  gridCos as c,
  gridSin as s,
} from './elevation.js'

// Keep measured returns independent of the game geometry. A column has
// zero to three samples in high, low, intermediate order. The offline
// scan follows the main script. Pages requests it only for a lidar tool.
export const uphillGrid = { left: hillLeft, top: hillTop, right: -halfWidth }
export function readScan(base64, { left = -halfWidth, top = -halfDepth, right = halfWidth } = {}) {
  const bytes = inflate(base64)
  const width = 2 * (right - left),
    cells = width * -4 * top
  const count = (bytes.length - cells) / 4
  if (!Number.isSafeInteger(count) || count < 1 || count > cells * 3) throw Error('Invalid scan payload')
  const positions = new Float32Array(count * 3)
  const tones = new Uint8Array(count)
  let i = 0,
    y = 0
  for (let layer = 0; layer < 3; layer++) {
    for (let j = 0; j < cells; j++) {
      if (bytes[j] <= layer) continue
      const off = cells + i
      const packed = bytes[off + count * 3]
      y += bytes[off] | ((bytes[off + count] << 24) >> 16)
      // Undo prepare-scan.py's parity packing. First recover the UTM
      // centimetres relative to the campus origin, then rotate for WebGL.
      const code = bytes[off + count * 2] | ((packed & 15) << 8)
      const u = Math.floor(code / 43) - 42
      const v = (code % 43) * 2 + (u & 1) - 42
      const x = (j % width) * 0.5 + left + 0.25
      const z = Math.floor(j / width) * 0.5 + top + 0.25
      const e = (Math.round((c * x - s * z) * 100) + (u + v) * 0.5) / 100
      const n = (Math.round((-s * x - c * z) * 100) + (u - v) * 0.5) / 100
      positions[i * 3] = c * e - s * n
      positions[i * 3 + 1] = y / 100
      positions[i * 3 + 2] = -s * e - c * n
      tones[i] = (packed >> 4) * 16 + layer
      i++
    }
  }
  if (i !== count) throw Error('Incomplete point cloud')
  return { positions, tones }
}

// Preserve the exact ordering of the first release for shared measurements.
// The uphill strip begins at the next half-metre column, with no overlap.
export function combinedScan(campus, hill) {
  const base = readScan(campus),
    extra = readScan(hill, uphillGrid)
  const tones = new Uint8Array(base.tones.length + extra.tones.length)
  const positions = new Float32Array(tones.length * 3)
  tones.set(base.tones)
  tones.set(extra.tones, base.tones.length)
  positions.set(base.positions)
  positions.set(extra.positions, base.positions.length)
  return { positions, tones }
}
let scan

export function surveyReady() {
  return !!scan || (!survey && document.readyState !== 'loading')
}
export async function loadSurvey(signal, retry) {
  if (!survey) {
    await new Promise((resolve) => document.addEventListener('DOMContentLoaded', resolve, { once: true }))
    return
  }
  const read = async ({ url, size, sha256 }) => {
    const response = await fetch(url, { signal, cache: retry ? 'reload' : 'default' })
    if (!response.ok) throw Error('Survey unavailable')
    const bytes = new Uint8Array(await response.arrayBuffer())
    if (bytes.length !== size) throw Error('Incomplete survey')
    // An older tab may remember a different sample order after an
    // update. Never attach its point links to a different survey.
    if (globalThis.crypto?.subtle) {
      const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
      if (btoa(String.fromCharCode(...hash)) !== sha256) throw Error('Survey changed')
    }
    return bytes
  }
  const [campus, hill] = await Promise.all(survey.map(read))
  if (!signal.aborted) scan = combinedScan(campus, hill)
}

export function scanSource() {
  return (scan ??= combinedScan(
    document.getElementById('scanBytes').textContent,
    document.getElementById('hillBytes').textContent,
  ))
}

// Keep the selectable discs and the rendered scan in the same pixel grid.
export function scanResolution(w, h, pixels) {
  return Math.min(pixels, Math.sqrt(1900000 / (w * h)))
}
export const primaryWidth = 0.87,
  secondaryWidth = 0.68,
  minSize = 1.4,
  maxSize = 32.0

// Circular splats and screen-space depth shading reveal the relief without
// inventing surfaces in gaps. Camera transforms are shared with the game.
export function createComparison() {
  const { positions, tones } = scanSource()
  const scene = new T.Scene()
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3))
  geometry.setAttribute('tone', new T.BufferAttribute(tones, 1))
  const size = { value: 1 }
  const material = new T.ShaderMaterial({
    uniforms: { size },
    vertexShader: `
      attribute float tone;
      uniform float size;
      varying vec3 tint;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*p;
        float h=position.y;
        vec3 col=mix(vec3(.16,.40,.66),vec3(.14,.75,.79),smoothstep(-16.,0.,h));
        col=mix(col,vec3(.6,.88,.64),smoothstep(-1.,10.,h));
        col=mix(col,vec3(1.,.74,.32),smoothstep(9.,16.,h));
        col=mix(col,vec3(1.,.92,.76),smoothstep(16.,23.,h));
        float layer=mod(tone,16.);
        float brightness=floor(tone/16.)/15.;
        tint=col*(.55+.59*brightness)*mix(1.,.92,step(.5,layer));
        gl_PointSize=clamp(size*(layer<.5?${primaryWidth}:${secondaryWidth})/max(.01,-p.z),${minSize},${maxSize.toFixed(1)});
      }`,
    fragmentShader: `
      varying vec3 tint;
      void main(){
        vec2 r=gl_PointCoord-.5;
        if(dot(r,r)>.25) discard;
        gl_FragColor=vec4(tint,1.);
      }`,
  })
  scene.background = new T.Color(0x040807)
  const points = new T.Points(geometry, material)
  points.frustumCulled = false
  scene.add(points)
  const target = new T.WebGLRenderTarget(2, 2, { depthTexture: new T.DepthTexture(2, 2) })
  const post = new T.Scene(),
    quad = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const texel = { value: new T.Vector2() },
    clip = { value: new T.Vector2() }
  const shading = new T.ShaderMaterial({
    uniforms: {
      texel,
      clip,
      depths: { value: target.depthTexture },
      colors: { value: target.texture },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 coords;
      void main(){coords=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
      varying vec2 coords;
      uniform vec2 texel,clip;
      uniform sampler2D depths,colors;
      float depth(vec2 uv){
        float z=texture2D(depths,uv).x;
        return clip.x*clip.y/mix(clip.y,clip.x,z);
      }
      float shade(vec2 delta,float d){
        float diff=d-depth(coords+texel*delta);
        return clamp(diff/(.12+.009*d),0.,1.);
      }
      void main(){
        float d=depth(coords);
        vec3 ink=mix(vec3(.033,.092,.15),vec3(.07,.171,.235),coords.y);
        if(d>clip.y*.97){gl_FragColor=vec4(ink,1.);return;}
        float shadow=0.;
        for(int i=0;i<6;i++){
          float angle=float(i)*1.04719755;
          vec2 offset=vec2(cos(angle),sin(angle));
          shadow+=.72*shade(offset*2.,d)+.52*shade(offset*6.,d);
        }
        vec3 color=texture2D(colors,coords).rgb;
        float k=exp(-.23*shadow);
        gl_FragColor=vec4(mix(ink*.75,color,k),1.);
      }`,
  })
  const layer = new T.Mesh(new T.PlaneGeometry(2, 2), shading)
  layer.frustumCulled = false
  post.add(layer)
  const dim = new T.Vector2()
  let lastCamera = null,
    lastSize = ''
  return function compare(renderer, camera, percent) {
    const { x: w, y: h } = renderer.getSize(dim)
    const scale = scanResolution(w, h, renderer.getPixelRatio())
    const W = Math.round(w * scale),
      H = Math.round(h * scale)
    const left = Math.round((w * percent) / 100)
    if (left >= w) return
    const key = [W, H, camera.fov].join()
    if (key !== lastSize || !lastCamera?.equals(camera.matrixWorld)) {
      lastSize = key
      lastCamera = camera.matrixWorld.clone()
      size.value = H * 0.5 * camera.projectionMatrix.elements[5]
      texel.value.set(1 / W, 1 / H)
      clip.value.set(camera.near, camera.far)
      target.setSize(W, H)
      renderer.setRenderTarget(target)
      try {
        renderer.render(scene, camera)
      } finally {
        renderer.setRenderTarget(null)
      }
    }
    renderer.setScissor(left, 0, w - left, h)
    renderer.setScissorTest(true)
    try {
      renderer.render(post, quad)
    } finally {
      renderer.setScissorTest(false)
    }
  }
}
