import { Vector2, WebGLRenderTarget } from 'three'

// Diffusion around luminous surfaces, in linear light. Sample the
// completed room including real windows, specular highlights and lamps.
// Filtering only the bright part avoids a gray veil over shadowed rooms.
const highlights = `
  varying vec2 sampleUV;
  uniform sampler2D frameTex;
  uniform vec2 spacing;
  vec3 bright(vec2 offset) {
    vec3 light=texture2D(frameTex,sampleUV+spacing*offset).rgb;
    float luma=dot(light,vec3(.213,.715,.072));
    return smoothstep(.58,.984,luma)*light;
  }
  void main(){
    vec3 energy=bright(vec2(-1.,-1.))+bright(vec2(-1.,1.))+
      bright(vec2(1.,1.))+bright(vec2(1.,-1.));
    gl_FragColor=vec4(.25*energy,1.);
  }`

// Separable Gaussian with bilinear interpolation between the nine taps.
const blur = `
  varying vec2 sampleUV;
  uniform sampler2D spread;
  uniform vec2 stepUV;
  vec3 pair(float d){
    vec2 v=stepUV*d;
    return texture2D(spread,sampleUV+v).rgb+texture2D(spread,sampleUV-v).rgb;
  }
  void main(){
    vec3 light=texture2D(spread,sampleUV).rgb*.227027;
    light+=pair(1.384615)*.316216+pair(3.230769)*.070270;
    gl_FragColor=vec4(light,1.);
  }`

export function halation(make, sample, compact) {
  const makeTarget = () => new WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false })
  const primary = makeTarget(),
    scratch = makeTarget()
  const spacing = new Vector2(),
    stepUV = new Vector2()
  const extract = make(highlights, { frameTex: sample, spacing: { value: spacing } })
  const spread = { value: primary.texture }
  const diffuse = make(blur, { spread, stepUV: { value: stepUV } })
  const bloom = { value: primary.texture }
  function draw(size, pass) {
    const scale = Math.max(compact ? 5 : 3.25, Math.max(size.x, size.y) / (compact ? 330 : 574))
    const w = Math.max(1, Math.ceil(size.x / scale)),
      h = Math.max(1, Math.ceil(size.y / scale))
    if (primary.width !== w || primary.height !== h) {
      primary.setSize(w, h)
      scratch.setSize(w, h)
    }
    spacing.set(0.25 / w, 0.25 / h)
    pass(extract, primary)
    const radius = Math.max(0.657, Math.min(1.924, Math.min(w, h) / 193))
    spread.value = primary.texture
    stepUV.set(radius / w, 0)
    pass(diffuse, scratch)
    spread.value = scratch.texture
    stepUV.set(0, radius / h)
    pass(diffuse, primary)
  }
  function dispose() {
    extract.dispose()
    diffuse.dispose()
    primary.dispose()
    scratch.dispose()
  }
  return { draw, dispose, bloom }
}
