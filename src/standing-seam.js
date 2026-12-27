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
      float visible=1.-smoothstep(.32,.97,fwidth(pan.x));
      float ridge=min(fract(pan.x),1.-fract(pan.x));
      float valley=1.-smoothstep(.024,.148,ridge);
      float bands=sin(pan.x*6.2831853)*.047+cos(pan.x*12.56637)*.014;
      float paint=.012*sin(48.177*floor(pan.x))+.011*cos(pan.y*.543+pan.x*.798);
      float facing=smoothstep(.4,.9,n.y);
      vec3 highlight=dome*(.182+.285*fresnel)+metalKey*glint*.154;
      float value=dot(diffuseColor.rgb,vec3(.24,.69,.07));
      float strength=mix(.34,1.,smoothstep(.07,.28,value));
      outgoingLight*=1.+(paint-.182*valley)*visible;
      outgoingLight+=highlight*strength*facing*(1.+(bands-.48*valley)*visible);
      #include <opaque_fragment>
    `,
      )
  }
  return { material, light }
}
