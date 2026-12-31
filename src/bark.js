import * as T from 'three'
import { oakBark } from './pavement-data.js'

// A flared foot and a slight irregular bend below the forks. The root
// stays at the collision point. Boughs use a separate, narrower taper.
export function stemGeometry() {
  const g = new T.CylinderGeometry(0.321, 0.487, 1, 9, 5, true)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + 0.5
    const x = p.getX(i),
      z = p.getZ(i)
    const a = Math.atan2(z, x)
    const flare = (1 + 0.093 * Math.sin(4 * a + 0.713 * t)) * (1 + 0.472 * (1 - t) ** 7)
    p.setX(i, x * flare + Math.sin(t * Math.PI) * 0.122)
    p.setZ(i, z * flare - 0.082 * Math.sin(t * Math.PI * 2))
  }
  g.computeVertexNormals()
  // Duplicate UV vertices share the same normal along the cylinder seam.
  const n = g.attributes.normal
  for (let i = 0; i < n.count; i += 10) {
    const normal = new T.Vector3().fromBufferAttribute(n, i)
    normal.add(new T.Vector3().fromBufferAttribute(n, i + 9)).normalize()
    n.setXYZ(i, normal.x, normal.y, normal.z)
    n.setXYZ(i + 9, normal.x, normal.y, normal.z)
  }
  return g
}

// The curved lawn branches and the instanced woodland use the same image.
let map
const ready = { value: false }
export function barkFinish(curved = false) {
  const mat = new T.MeshLambertMaterial({ vertexColors: curved })
  if (!map) {
    map = new T.TextureLoader().load(oakBark, () => {
      ready.value = true
    })
    map.anisotropy = 3
    map.wrapS = map.wrapT = T.RepeatWrapping
  }
  if (curved) mat.defines = { CURVED_WOOD: 1 }
  mat.onBeforeCompile = (s) => {
    s.uniforms.wood = { value: map }
    s.uniforms.woodReady = ready
    const vars = 'varying vec2 trunkUv; varying vec3 lengthwise;\n'
    s.vertexShader =
      vars +
      '#ifdef CURVED_WOOD\nattribute vec3 tangentAxis;\n#endif\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      #ifdef CURVED_WOOD
      trunkUv=uv;
      lengthwise=mat3(modelViewMatrix)*tangentAxis;
      #else
      float girth=length(instanceMatrix[0].xyz);
      float span=length(instanceMatrix[1].xyz);
      float shift=dot(instanceMatrix[3].xz,vec2(.117,.619));
      trunkUv=uv*vec2(max(1.,floor(3.4*girth+.5)),span*.533)+vec2(shift,instanceMatrix[3].y*.47);
      lengthwise=normalize(mat3(modelViewMatrix)*instanceMatrix[1].xyz);
      #endif
   `,
      )
    s.fragmentShader =
      vars +
      'uniform bool woodReady; uniform sampler2D wood;\n' +
      s.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        `
      #include <normal_fragment_begin>
      if(woodReady) {
        vec3 grain=texture2D(wood,trunkUv).rgb;
        float tint=clamp(grain.g*3.65-.167,.196,2.495);
        vec3 lichen=mix(vec3(1.,1.015,1.024),vec3(.834,1.15,1.164),smoothstep(.34,.631,grain.g));
        diffuseColor.rgb*=tint*lichen;
        #if defined(CURVED_WOOD) && NUM_DIR_LIGHTS > 0
          // At dusk the visible faces of the trunks are backlit.
          float direct=dot(directionalLights[0].color,vec3(.25,.65,.10));
          diffuseColor.rgb*=mix(.451,1.,smoothstep(.096,.512,direct));
        #endif
        vec2 slope=(grain.rb-grain.gg)*2.1;
        normal=normalize(normal+lengthwise*slope.y+cross(lengthwise,normal)*slope.x);
      }
   `,
      )
  }
  return mat
}
