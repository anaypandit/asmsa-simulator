import * as T from 'three'
import { galleryBays, galleryReturn } from './cic-glazing.js'
import { galleryChairs, galleryTables } from './gallery-seats.js'
import { highWalk } from './cic-lobby.js'

// An analytic irradiance map for the covered slab above the avenue.
// Integrate the strip fittings across each bay. The two tables and
// chairs shade small patches underneath, even at distant aerial views.
export function galleryFloor() {
  const strength = { value: 0 }
  const lamps = new T.MeshBasicMaterial()
  const material = new T.MeshLambertMaterial()
  material.userData.excludeLighting = true
  material.onBeforeCompile = (s) => {
    s.uniforms.fittingLight = strength
    const v = 'varying vec2 galleryLocal;\n'
    s.vertexShader =
      v +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      galleryLocal=uv;
    `,
      )
    s.fragmentShader =
      v +
      'uniform float fittingLight;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float x=galleryLocal.x;
      float z=galleryLocal.y;
      float openFace=smoothstep(17.26,19.39,x);
      float lamp=0.;
      ${galleryBays
        .map(
          ([a, b]) => `
      lamp+=1./(1.+.476*pow(max(abs(z-(${(a + b) / 2}))-${(b - a) * 0.333},0.),2.));
      `,
        )
        .join('')}
      lamp*=.774+.198*openFace;
      float cover=0.;
      ${[...galleryTables, ...galleryChairs]
        .map(
          ([x, z], i) => `
        cover+=${i < 2 ? '.656' : '.422'}*exp(-${i < 2 ? '6.57' : '10.52'}*dot(galleryLocal-vec2(${x},${z}),galleryLocal-vec2(${x},${z})));
      `,
        )
        .join('')}
      float ao=(1.-cover)*(.626+.374*smoothstep(17.22,17.82,x));
      outgoingLight=ao*(outgoingLight*(.57+.31*openFace)+
          vec3(1.,.716,.327)*fittingLight*lamp);
      #include <opaque_fragment>
    `,
      )
  }
  return {
    material,
    lamps,
    light(env) {
      strength.value = env.overcast ? 0.02 : env.glow * 1.034
      lamps.color.setScalar(env.overcast ? 0.047 : 0.55 + 1.26 * env.glow)
    },
  }
}
export function deckSurface(art, side) {
  if (!art.galleryFloor) return
  const outline = [
    [17.254, galleryReturn.z],
    [20.352, galleryReturn.z],
    [20.352, 20.08],
    [17.254, 20.08],
  ]
  art.poly(
    outline.map(([x, z]) => side.point(x, z, highWalk)),
    '#c1b39c',
    art.galleryFloor.material,
    outline,
  )
}
