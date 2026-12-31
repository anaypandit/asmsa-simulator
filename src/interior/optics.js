import * as T from 'three'
import { contactShadows } from './contacts.js'
import { halation } from './halation.js'
import { focusParameters } from '../focus.js'
import { vertex, indirect, resolveLight } from './post.js'

// The room and the landscape are two passes from the same camera.
// Sample the campus ONLY on exterior glass. In particular, a person
// looking through the café windows sees the brick sides of the wings
// across the lawn instead of the back of another room's plaster wall.
export function windowMaterial(outdoor, diffuse = false, textured = false, aperture = null) {
  return new T.ShaderMaterial({
    defines: textured ? { DIFFUSING_PANE: 1, FIGURED_GLASS: 1 } : diffuse ? { DIFFUSING_PANE: 1 } : {},
    uniforms: {
      ...outdoor.glazing,
      ...(aperture && { aperture }),
      campus: outdoor.sample,
      size: { value: outdoor.size },
      light: { value: outdoor.day },
      gain: outdoor.gain,
    },
    side: T.DoubleSide,
    vertexShader: `
      varying vec3 pos,normalEye,worldGlass;
      #ifdef DIFFUSING_PANE
        varying vec3 filmColor;
        #ifdef FIGURED_GLASS
          varying float paneLevel;
        #endif
      #endif
      void main(){
        #ifdef DIFFUSING_PANE
          filmColor=instanceColor;
          #ifdef FIGURED_GLASS
            paneLevel=position.y+.5;
          #endif
        #endif
        vec4 p=vec4(position,1.);
        vec3 n=normal;
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
          n=normalize(mat3(instanceMatrix)*normal);
        #endif
        vec4 mv=modelViewMatrix*p;
        pos=mv.xyz;
        worldGlass=(modelMatrix*p).xyz;
        normalEye=normalMatrix*n;
        gl_Position=projectionMatrix*mv;
      }
    `,
    fragmentShader: `
      ${outdoor.glazing ? 'uniform vec4 wall,frame; uniform sampler2D pane;' : ''}
      ${aperture ? 'uniform vec4 aperture;' : ''}
      uniform sampler2D campus;
      uniform vec2 size;
      uniform vec2 light;
      uniform float gain;
      varying vec3 pos,normalEye,worldGlass;
      #ifdef DIFFUSING_PANE
        varying vec3 filmColor;
        #ifdef FIGURED_GLASS
          varying float paneLevel;
        #endif
      #endif
      void main(){
        ${
          outdoor.glazing
            ? `if(wall.w<-.5){
          gl_FragColor=vec4(mix(vec3(.022,.034,.056),vec3(.719,.795,.864),light.x),1.);
          #include <colorspace_fragment>
          return;
        }`
            : ''
        }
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
        ${aperture ? 'vec3 unobstructed=color;' : ''}
        vec3 coat=mix(vec3(.138,.139,.133),vec3(.58,.686,.727),light.x);
        color=mix(color,coat,.052+sheen*.281);
        #ifdef DIFFUSING_PANE
          // Diffusion keeps the large change in brightness between sky
          // and shadow while obscuring the scene behind the pale bands.
          vec2 center=uv;
          #ifdef FIGURED_GLASS
            // Keep the irregular surface in the plane of each lancet.
            // Ease out the fine refraction once a grain is subpixel.
            vec2 p=vec2(worldGlass.z,paneLevel*3.011)*116.;
            float pixel=max(length(dFdx(p)),length(dFdy(p)));
            vec3 h=fract(floor(p).xyx*vec3(.1031,.1099,.0973));
            h+=dot(h,h.yzx+19.19);
            vec2 slope=fract((h.xx+h.yz)*h.zy)-.5;
            slope*=1.-smoothstep(.45,1.65,pixel);
            center+=slope*vec2(.092,.076);
          #endif
          vec3 field=texture2D(campus,center).rgb;
          float radius=clamp(.235/max(.28,-pos.z),.025,.217)*size.y;
          for(int i=1;i<10;i++){
            float fi=float(i);
            vec2 offset=vec2(cos(fi*2.4),sin(fi*2.4))*sqrt(.101*fi)*radius;
            field+=texture2D(campus,center+offset/size).rgb;
          }
          vec3 scattering=min(vec3(1.27),field*.116);
          #ifdef FIGURED_GLASS
            // The relief diffuses the sky across the bright upper part
            // of the glass. Preserve outdoor color, especially at dusk.
            vec3 source=clamp(scattering*(1.26+.91*light.x),vec3(0.),vec3(1.));
            float upper=smoothstep(.025,.42,paneLevel+slope.y*.06);
            vec3 haze=mix(vec3(.535,.634,.761),filmColor,upper);
            float level=mix(.055,.752,light.x);
            color=mix(source,haze*level,.595+.132*upper)+coat*.064;
            color+=light.x*(.035+.075*light.y+.091*upper+slope.x*.226);
          #else
            color=filmColor*(.249+light.x*.604+scattering*.327)+coat*.08;
          #endif
        #endif

        ${
          outdoor.glazing
            ? `
        // A daytime window mostly transmits the campus view. At dusk
        // and at grazing angles its room-side image is easier to see.
        if(wall.w>0. && abs(dot(wall.xy,worldGlass.xz)-wall.z)<.019){
          float along=dot(vec2(wall.y,-wall.x),worldGlass.xz);
          vec2 q=.5+(vec2(along,worldGlass.y)-frame.xy)*vec2(-frame.z,frame.w);
          if(all(lessThan(abs(q-.5),vec2(.5)))){
            vec3 room=texture2D(pane,q).rgb;
            float strength=mix(.227,.051,light.x)+sheen*.209;
            color=mix(color,room,strength*wall.w);
          }
        }
        `
            : ''
        }
        ${
          aperture
            ? `
        // A window reflection belongs on the two glass leaves and
        // sidelights, never on the empty space between the stiles.
        if(aperture.w>.001 && worldGlass.y<aperture.z) {
          vec3 sight=worldGlass-cameraPosition;
          float t=clamp((worldGlass.z-aperture.y)/max(.001,sight.z),0.,1.);
          vec2 leaf=worldGlass.xy-sight.xy*t;
          float edge=max(abs(leaf.x-aperture.x),abs(worldGlass.x-aperture.x));
          if(leaf.y<aperture.z)
            color=mix(unobstructed,color,smoothstep(aperture.w-.002,aperture.w+.002,edge));
        }
        // At the open sill the eye is already outside the darkened
        // interior. Ease off window exposure and reflected room light
        // as a function of perpendicular distance, even at an angle.
        color=mix(through*1.132,color,smoothstep(.218,2.437,abs(dot(pos,n))));
        `
            : ''
        }
        // A camera exposed for the lab loses bright outdoor detail.
        // Keep the view through the blinds at night and during walks.
        if(gain>1.) color=1.-pow(clamp(1.-color,0.,1.),vec3(gain));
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
  const canMSAA = renderer.capabilities.maxSamples >= 4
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
  const indoor = target(true, canMSAA && !compact)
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
  const contacts = contactShadows(compact, uniforms)
  const effects = material(indirect(compact), uniforms)
  const scatter = halation(material, uniforms.frameTex, compact)
  const composite = material(resolveLight(compact), {
    ...uniforms,
    lighting: { value: lightPass.texture },
    bloom: scatter.bloom,
    focus: { value: new T.Vector2() },
    cameraFill: { value: new T.Vector4(0, 0, 0, 0) },
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), effects)
  quad.frustumCulled = false
  stage.add(quad)
  const gain = { value: 1 }
  function begin(env, time, photograph, shot, eye, occupied) {
    const { flash, windowStops: stops = 0 } = shot || {}
    gain.value = 2 ** (stops * (1 - env.glow))
    if (glazing) {
      glazing.time = time
      glazing.photograph = photograph
    }
    const fill = composite.uniforms.cameraFill.value
    if (flash) fill.fromArray(flash)
    else if (shot?.balance) fill.set(...shot.balance, 0)
    else fill.set(0, 0, 0, 0)
    renderer.getDrawingBufferSize(size)
    const focus = composite.uniforms.focus.value
    // A portrait lens is focused on a seated visitor. With visitors
    // disabled show the whole room in focus, including the far wall.
    if (shot?.optics && (!shot.portrait || occupied)) focus.fromArray(focusParameters(shot, eye, size.y))
    else focus.set(0, 0)
    // On phones, reserve multisampling for small still views. At this
    // size the entire lab cord can be narrower than a single sample.
    const samples = canMSAA && (!compact || (photograph && size.x * size.y <= 460000)) ? 4 : 0
    if (indoor.samples !== samples) {
      indoor.dispose()
      indoor.samples = samples
    }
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
  function resolve(scene, eye, supports) {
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
      contacts.draw(renderer, eye, supports)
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
    contacts.dispose()
    quad.geometry.dispose()
    effects.dispose()
    composite.dispose()
  }
  const glazing = compact
    ? null
    : {
        wall: { value: new T.Vector4(0, 0, 0, 0) },
        frame: { value: new T.Vector4() },
        pane: { value: null },
      }
  return {
    begin,
    resolve,
    dispose,
    contacts,
    outdoor: { glazing, gain, sample: { value: backdrop.texture }, size, day },
  }
}
