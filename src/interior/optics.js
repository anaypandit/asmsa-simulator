import * as T from 'three'
import { halation } from './halation.js'
import { vertex, indirect, resolveLight } from './post.js'

// The room and the landscape are two passes from the same camera.
// Sample the campus ONLY on exterior glass. In particular, a person
// looking through the café windows sees the brick sides of the wings
// across the lawn instead of the back of another room's plaster wall.
export function windowMaterial(outdoor) {
  return new T.ShaderMaterial({
    uniforms: { campus: outdoor.sample, size: { value: outdoor.size }, light: { value: outdoor.day } },
    side: T.DoubleSide,
    vertexShader: `
      varying vec3 pos,normalEye;
      void main(){
        vec4 p=vec4(position,1.);
        vec3 n=normal;
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
          n=normalize(mat3(instanceMatrix)*normal);
        #endif
        vec4 mv=modelViewMatrix*p;
        pos=mv.xyz;
        normalEye=normalMatrix*n;
        gl_Position=projectionMatrix*mv;
      }
    `,
    fragmentShader: `
      uniform sampler2D campus;
      uniform vec2 size;
      uniform vec2 light;
      varying vec3 pos,normalEye;
      void main(){
        vec2 uv=gl_FragCoord.xy/size;
        vec3 through=texture2D(campus,uv).rgb;
        vec3 eye=normalize(-pos);
        vec3 n=normalize(normalEye);
        float sheen=pow(1.-abs(dot(n,eye)),3.);
        // An eye adapted to indoor illumination sees a bright outdoor
        // field. Roll off highlights while retaining details of the lawn.
        vec3 color=through*vec3(.992,.997,.983)*(1.061+light.x*(1.438+.719*light.y));
        vec3 excess=max(vec3(0.),color-.71);
        color=min(color,vec3(.71))+excess/(1.+excess*3.06);
        vec3 coat=mix(vec3(.138,.139,.133),vec3(.58,.686,.727),light.x);
        color=mix(color,coat,.052+sheen*.281);
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`,
  })
}

// The courtyard backdrop and the interior are composed before filtering
// contact shadows. The compact path needs just a single channel for AO.
export function optics(renderer, compact) {
  const size = new T.Vector2()
  renderer.getDrawingBufferSize(size)
  const canMSAA = renderer.capabilities.maxSamples >= 4 && !compact
  function target(depth, multisample) {
    const t = new T.WebGLRenderTarget(size.x, size.y, {
      samples: multisample ? 4 : 0,
      stencilBuffer: false,
      minFilter: T.LinearFilter,
      magFilter: T.LinearFilter,
    })
    t.texture.colorSpace = T.SRGBColorSpace
    if (depth) t.depthTexture = new T.DepthTexture(size.x, size.y, T.UnsignedIntType)
    return t
  }
  const backdrop = target(false, false)
  const indoor = target(true, canMSAA)
  const lightPass = new T.WebGLRenderTarget(size.x, size.y, {
    depthBuffer: false,
    stencilBuffer: false,
    format: compact ? T.RedFormat : T.RGBAFormat,
    colorSpace: compact ? T.NoColorSpace : T.SRGBColorSpace,
  })
  const day = new T.Vector2(1, 1)
  const clip = new T.Vector4(),
    up = new T.Vector3()
  const stage = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const uniforms = {
    frameTex: { value: indoor.texture },
    zTex: { value: indoor.depthTexture },
    size: { value: size },
    clip: { value: clip },
    up: { value: up },
    axisOffset: { value: new T.Vector2() },
  }
  const material = (fragmentShader, uniforms) =>
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      uniforms,
      vertexShader: vertex,
      fragmentShader,
    })
  const effects = material(indirect(compact), uniforms)
  const scatter = halation(material, uniforms.frameTex, compact)
  const composite = material(resolveLight(compact), {
    ...uniforms,
    lighting: { value: lightPass.texture },
    bloom: scatter.bloom,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), effects)
  quad.frustumCulled = false
  stage.add(quad)
  function begin(env) {
    renderer.getDrawingBufferSize(size)
    if (indoor.width !== size.x || indoor.height !== size.y) {
      backdrop.setSize(size.x, size.y)
      indoor.setSize(size.x, size.y)
      lightPass.setSize(size.x, size.y)
    }
    day.set(1 - env.glow, env.sun)
    renderer.setRenderTarget(backdrop)
  }
  function pass(mat, target) {
    quad.material = mat
    renderer.setRenderTarget(target)
    renderer.render(stage, cam)
  }
  function resolve(scene, eye) {
    try {
      renderer.setRenderTarget(indoor)
      renderer.render(scene, eye)
      clip.set(
        eye.near,
        eye.far,
        1 / eye.projectionMatrix.elements[0],
        1 / eye.projectionMatrix.elements[5],
      )
      uniforms.axisOffset.value.fromArray(eye.projectionMatrix.elements, 8)
      up.set(0, 1, 0).transformDirection(eye.matrixWorldInverse)
      pass(effects, lightPass)
      scatter.draw(size, pass)
    } finally {
      renderer.setRenderTarget(null)
    }
    quad.material = composite
    renderer.render(stage, cam)
  }
  function dispose() {
    backdrop.dispose()
    indoor.dispose()
    lightPass.dispose()
    scatter.dispose()
    quad.geometry.dispose()
    effects.dispose()
    composite.dispose()
  }
  return { begin, resolve, dispose, outdoor: { sample: { value: backdrop.texture }, size, day } }
}
