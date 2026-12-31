import * as T from 'three'
import { vertex, indirect, resolveLight } from './interior/post.js'

import { focusParameters, focusShader } from './focus.js'
export { focusParameters }

// A broad veil from bright windows and a tighter halo around a lamp.
// The smaller buffer contains a thresholded, energy-limited image of
// the scene. Use progressively wider samples without blurring detail.
const gather = `
  varying vec2 sampleUV;
  uniform sampler2D image;
  uniform vec2 size;
  vec3 bright(vec2 offset){
    vec3 c=texture2D(image,sampleUV+offset/size).rgb;
    float peak=max(c.r,max(c.g,c.b));
    return c*(smoothstep(.449,1.24,peak)/max(1.,peak*.807));
  }
  void main(){
    vec3 x=bright(vec2(1.,1.))+bright(vec2(-1.,1.))
      +bright(vec2(-1.,-1.))+bright(vec2(1.,-1.));
    gl_FragColor=vec4(x*.195,1.);
  }
`
const finish = {
  declarations: `
    uniform sampler2D veil;
    uniform float dark;
    ${focusShader(true)}
    vec3 halo(vec2 uv,float scale){
      vec2 d=vec2(.89,.419)*exp2(scale)*3.11/size;
      vec2 b=vec2(-d.y,d.x)*size.yx/size;
      return .25*(textureLod(veil,uv+d,scale).rgb+
                  textureLod(veil,uv-d,scale).rgb+
                  textureLod(veil,uv+b,scale).rgb+
                  textureLod(veil,uv-b,scale).rgb);
    }
  `,
  tone: `
    color=throughLens(uv,color,z);
    vec3 spill=halo(uv,.82)*.41+halo(uv,2.07)*.346+halo(uv,3.58)*.244;
    color+=spill*(.046+.273*dark);
    float lum=dot(color,vec3(.215,.716,.069));
    // Preserve the hue through the shoulder, allowing brilliant points
    // to approach white without flattening sunlit stone or clouds.
    color=mix(vec3(lum),color,.968);
    color*=1.147-.108*dark;
    color=pow(max(color,vec3(0.)),vec3(1.086-.056*dark));
    vec3 high=max(vec3(0.),color-.706);
    color=min(color,vec3(.706))+.314*high/(high+.314);
    vec2 p=uv-.5;
    color*=1.029-.271*dot(p,p);
  `,
  dither: `
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    gl_FragColor.rgb+=(grain-.5)/255.;
  `,
}
const pixelLimit = (compact) => (compact ? 1560000 : 3024000)

// Keep the drawing buffer within the same ceiling as the compositing
// targets. A high-density display should retain the shadows and bloom
// instead of silently disabling them just past the render target limit.
export function sceneScale(width, height, density, quality, compact, photo = false) {
  const pixels = Math.max(1, width * height)
  const normal = Math.min(density, quality)
  // Small gallery frames otherwise miss subpixel details like lab cords
  // and Venetian blinds. Use some of the unused pixel budget there.
  // Keep the normal scale in full-screen play and respect adaptive quality.
  const sample = photo
    ? Math.min(3, 2 * density, Math.sqrt(438000 / pixels)) * Math.min(1, quality / (compact ? 1.22 : 1.68))
    : 0
  return Math.min(Math.max(normal, sample), Math.sqrt(pixelLimit(compact) / pixels))
}
export function outdoorLens(renderer, compact) {
  const gl = renderer.getContext()
  // Avoid large floating point targets where the hardware cannot
  // resolve their multisampled depth. The regular renderer keeps the
  // shadow map, diffuse light field, reflections and anti-aliasing.
  const full = !compact && !!gl.getExtension('EXT_color_buffer_float')
  const format = full ? gl.RGBA16F : gl.SRGB8_ALPHA8
  const modes = gl.getInternalformatParameter(gl.RENDERBUFFER, format, gl.SAMPLES)
  if (!modes?.includes(4)) return null
  const size = new T.Vector2()
  renderer.getDrawingBufferSize(size)
  const buffer = new T.WebGLRenderTarget(size.x, size.y, {
    stencilBuffer: false,
    samples: 4,
    type: full ? T.HalfFloatType : T.UnsignedByteType,
    colorSpace: full ? T.NoColorSpace : T.SRGBColorSpace,
  })
  buffer.depthTexture = new T.DepthTexture(size.x, size.y, T.UnsignedIntType)
  const occlusion = new T.WebGLRenderTarget(size.x, size.y, { depthBuffer: false, format: T.RedFormat })
  const bright = new T.WebGLRenderTarget(1, 1, {
    depthBuffer: false,
    minFilter: T.LinearMipmapLinearFilter,
    generateMipmaps: true,
  })
  const clip = new T.Vector4(),
    offset = new T.Vector2()
  const dark = { value: 0 }
  const shared = {
    frameTex: { value: buffer.texture },
    zTex: { value: buffer.depthTexture },
    clip: { value: clip },
    axisOffset: { value: offset },
    size: { value: size },
  }
  function make(fragmentShader, uniforms) {
    return new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader,
      uniforms,
      depthWrite: false,
      depthTest: false,
      toneMapped: false,
    })
  }
  const map = make(gather, { image: { value: buffer.texture }, size: shared.size })
  const contact = make(indirect(true, true), shared)
  const resolve = make(resolveLight(true, finish), {
    ...shared,
    focus: { value: new T.Vector2() },
    veil: { value: bright.texture },
    dark,
    lighting: { value: occlusion.texture },
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), contact)
  quad.frustumCulled = false
  const scene = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  scene.add(quad)
  function draw(camera, env, world, shot) {
    renderer.getDrawingBufferSize(size)
    const w = Math.max(1, size.x),
      h = Math.max(1, size.y)
    // Keep peak storage bounded even with a high devicePixelRatio.
    if (w * h > pixelLimit(compact)) {
      release()
      renderer.render(world, camera)
      return
    }
    buffer.setSize(w, h)
    occlusion.setSize(w, h)
    bright.setSize(Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(h / 4)))
    const lens = camera.projectionMatrix.elements
    clip.set(camera.near, camera.far, 1 / lens[0], 1 / lens[5])
    offset.set(lens[8], lens[9])
    if (shot?.optics) resolve.uniforms.focus.value.fromArray(focusParameters(shot, camera, h))
    else resolve.uniforms.focus.value.set(0, 0)
    dark.value = env.glow
    try {
      renderer.setRenderTarget(buffer)
      renderer.render(world, camera)
      renderer.setRenderTarget(occlusion)
      quad.material = contact
      renderer.render(scene, ortho)
      renderer.setRenderTarget(bright)
      quad.material = map
      renderer.render(scene, ortho)
    } finally {
      renderer.setRenderTarget(null)
    }
    quad.material = resolve
    renderer.render(scene, ortho)
  }
  function release() {
    buffer.setSize(1, 1)
    occlusion.setSize(1, 1)
    bright.setSize(1, 1)
  }
  return { draw, release }
}
