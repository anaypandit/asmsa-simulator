import * as T from 'three'
import { cabAxis } from '../layout.js'
import { pineGlazing } from '../office-entry.js'
import { datum } from '../elevation.js'

// From the upper landing the sight line can continue out of the
// lounge and across the notch to the next bay. Render only that solid
// return into the room buffer. Actual mullions, chairs and door rails
// can still hide it. No second campus render or photo overlay.
const last = pineGlazing.at(-1)
const far = pineGlazing.at(-2)
export const returnWall = {
  u: last.from,
  a: last.v,
  b: far.v,
  base: 205.89,
  rib: 211.012,
  head: 213.2,
}
const normal = new T.Vector3(Math.cos(cabAxis.a), 0, -Math.sin(cabAxis.a))
export function wash(target, env) {
  const [, , key, sky, bounce] = env.colors
  const sun = Math.max(0, env.direction.dot(normal) / env.direction.length())
  return target
    .copy(sky)
    .lerp(bounce, 0.5)
    .multiplyScalar(env.fill / Math.PI)
    .add(key.clone().multiplyScalar((env.power * sun) / Math.PI))
}

export function officeReturn(floor, zone, masonry, illumination) {
  const { u, a, b, base, head, rib } = returnWall
  const panel = new T.PlaneGeometry(b - a, head - base)
  // The proxy includes the thickness of the interior shell. The
  // visible street facade itself is built in office-entry.js.
  const face = new T.Mesh(
    panel,
    new T.ShaderMaterial({
      uniforms: {
        brick: { value: masonry.map },
        light: { value: illumination },
        zone: { value: zone },
      },
      vertexShader: `
      varying vec2 sy;
      void main(){
        sy=position.xy+vec2(${-(a + b) * 0.5},${(head + base) * 0.5 - datum});
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec2 sy;
      uniform vec3 light;
      uniform sampler2D brick;
      uniform float zone;
      void main(){
        float h=sy.y+${datum.toFixed(1)};
        vec3 clay=texture2D(brick,sy/3.2512).rgb;
        vec3 albedo=mix(vec3(.768,.701,.521),vec3(.56,.399,.272),step(3.8,sy.y)*step(sy.y,3.98));
        vec3 finish=mix(clay*albedo,vec3(.148,.161,.191),step(${rib},h));
        gl_FragColor=vec4(sqrt(light*finish*.412),zone);
      }`,
    }),
  )
  face.position.set(u + 0.107, (head + base) * 0.5 - floor.base, (a + b) * 0.5)
  face.rotation.y = Math.PI / 2
  return face
}
