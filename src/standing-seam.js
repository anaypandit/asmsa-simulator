import * as T from 'three'

// The standing seams are physical ridges. These coordinates measure
// across the pans in seam intervals. The other axis follows the run
// in metres. The shallow reflected bands stay attached to the slope.
export function coordinates(panel, spacing) {
  const { vertices, axis } = panel
  const co = Math.cos(axis.a),
    si = Math.sin(axis.a)
  const points = vertices.map(([x, y, z]) => [
    co * (x - axis.x) - si * (z - axis.z),
    si * (x - axis.x) + co * (z - axis.z),
    y,
  ])
  const [a, b, c] = points
  const du = (b[2] - a[2]) * (c[1] - a[1]) - (c[2] - a[2]) * (b[1] - a[1])
  const dv = (b[2] - a[2]) * (c[0] - a[0]) - (c[2] - a[2]) * (b[0] - a[0])
  const cross = Math.abs(du) > Math.abs(dv) ? 1 : 0
  return { points, cross, uv: points.map((p) => [p[cross] / spacing, p[1 - cross]]) }
}

// A satin painted finish has a wide, pale sky reflection, especially
// along the roof plane. Use the lighting rig's sky and sun in every
// mode instead of sampling a fixed photograph of one side of a roof.
// Retain the raised profile at arm's length. Once the 34 mm rib is
// narrower than a pixel or seen edge-on, the filtered pan shader
// carries its color. Long rows of subpixel bars can otherwise
// cast dark bands or shimmer as a camera crosses the slope.
function foldedRib() {
  const material = new T.MeshLambertMaterial()
  const halfHeight = { value: 1 }
  material.userData.skipShadow = true
  material.onBeforeRender = (renderer) => {
    halfHeight.value = (renderer.getRenderTarget()?.height ?? renderer.domElement.height) * 0.5
  }
  material.onBeforeCompile = (s) => {
    s.uniforms.halfHeight = halfHeight
    s.vertexShader =
      'uniform float halfHeight;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 tangentDir=normalize(instanceMatrix[1].xyz);
        vec3 roofUp=normalize(vec3(0.,1.,0.)-tangentDir*tangentDir.y);
        vec4 p=instanceMatrix*vec4(0.,position.y,0.,1.);
        float cosine=abs(dot(normalize(cameraPosition-p.xyz),roofUp));
        float distanceW=max(.01,(projectionMatrix*viewMatrix*p).w);
        float pixels=.034*projectionMatrix[1][1]*halfHeight/distanceW;
        transformed.xz*=smoothstep(.85,2.38,pixels)*smoothstep(.149,.48,cosine);
      #endif
    `,
      )
  }
  return material
}
export function standingSeam() {
  const material = new T.MeshLambertMaterial()
  const uniforms = {
    metalSky: { value: new T.Color() },
    metalHaze: { value: new T.Color() },
    metalSun: { value: new T.Vector3() },
    metalKey: { value: new T.Color() },
  }
  function light(env) {
    const [top, low, direct, hemi, , cloud] = env.colors
    // The wide lobe integrates the blue sky and the diffuse cloud layer.
    const t = (1.135 + 0.613 * env.glow) * (1 - 0.945 * env.stars)
    uniforms.metalSky.value.copy(top).lerp(hemi, 0.24).lerp(cloud, 0.107).multiplyScalar(t)
    uniforms.metalHaze.value.copy(low).lerp(cloud, 0.25).multiplyScalar(t)
    uniforms.metalSun.value.copy(env.direction).normalize()
    uniforms.metalKey.value.copy(direct).multiplyScalar(env.power * env.sun)
  }
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms)
    const varying = 'varying vec2 pan; varying vec3 roofPoint;\n'
    s.vertexShader =
      varying +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      pan=uv;
      roofPoint=(modelMatrix*vec4(position,1.)).xyz;
    `,
      )
    s.fragmentShader =
      varying +
      `
      uniform vec3 metalSky,metalHaze,metalSun,metalKey;
    ` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 n=inverseTransformDirection(normal,viewMatrix);
      vec3 eye=normalize(cameraPosition-roofPoint);
      vec3 ray=reflect(-eye,n);
      float incidence=clamp(dot(n,eye),0.,1.);
      float zenith=smoothstep(.04,.94,ray.y);
      vec3 dome=mix(metalHaze,metalSky,zenith);
      float glint=pow(max(dot(ray,metalSun),0.),26.);
      float fresnel=pow(1.-incidence,3.);
      float footprint=max(.0001,fwidth(pan.x));
      float visible=1.-smoothstep(.23,.67,footprint);
      float ridge=min(fract(pan.x),1.-fract(pan.x));
      float valley=(1.-smoothstep(.018,.145+footprint*.46,ridge))*.18/(.18+footprint*.56);
      float bands=sin(pan.x*6.2831853)*.047+cos(pan.x*12.56637)*.014;
      float paint=.012*sin(48.177*floor(pan.x))+.011*cos(pan.y*.543+pan.x*.798);
      float facing=smoothstep(.4,.9,n.y);
      vec3 highlight=dome*(.123+.247*fresnel)+metalKey*glint*.115;
      float value=dot(diffuseColor.rgb,vec3(.24,.69,.07));
      float strength=mix(.34,1.,smoothstep(.07,.28,value));
      outgoingLight*=1.+(paint-.254*valley)*visible;
      outgoingLight+=highlight*strength*facing*(1.+(bands-.48*valley)*visible);
      // At grazing incidence the downhill eaves mirror the wooded rim.
      // Fade from the bright sky into the lower, darker hemisphere.
      float terrain=(1.-smoothstep(-.041,.205,ray.y))*(1.-incidence)*facing;
      outgoingLight*=1.-.878*terrain;
      {
      // Measure the pan width from the horizontal and UV areas of
      // the same four fragments. The chapel pans are about 31 cm.
      vec2 du=dFdx(pan), dv=dFdy(pan);
      vec2 dx=dFdx(roofPoint.xz), dz=dFdy(roofPoint.xz);
      float spacing=abs(dx.x*dz.y-dx.y*dz.x)/max(.0000001,abs(du.x*dv.y-du.y*dv.x));
      // The 9-inch hips have much softer folds than the steeper
      // auditorium roof in the same photograph.
      float relief=mix(.036,1.,smoothstep(.235,.306,spacing));
      float thin=relief*(1.-smoothstep(.33,.38,spacing));
      // The shallower Administration pans read mainly as a dark hairline
      // in the two rows of exposed ends. Suppress hard undersampled marks.
      float satin=smoothstep(.339,.378,spacing)*(1.-smoothstep(.432,.452,spacing));
      thin+=.344*satin;
      // Once the physical fold is too small, retain its fundamental
      // across the pixel, fading just before the Nyquist limit.
      vec2 freq=abs(vec2(du.x,dv.x));
      float rate=max(freq.x,freq.y);
      vec2 phase=max(vec2(.0001),freq*3.14159265);
      vec2 sinc=sin(phase)/phase;
      float weight=thin*smoothstep(.062,.161,rate)*(1.-smoothstep(.34,.502,rate));
      outgoingLight*=1.-.56*weight*sinc.x*sinc.y*cos(6.2831853*pan.x-.25);

      }
      #include <opaque_fragment>
    `,
      )
  }
  return { material, light, ridge: foldedRib() }
}
