import * as T from 'three'
import { atlasCoordinates } from '../reflection-faces.js'
import { labShader } from './lab-probes.js'
import { benchHighlights } from './bench-daylight.js'

// The rim and curved shield share an edge. Shape a half at a time
// so the cutout meets over the bridge of the nose.
const edge = [
  [0, 1.616, 0.131],
  [0.008, 1.615, 0.131],
  [0.015, 1.603, 0.128],
  [0.022, 1.599, 0.126],
  [0.048, 1.599, 0.121],
  [0.069, 1.604, 0.109],
  [0.079, 1.616, 0.095],
  [0.082, 1.634, 0.085],
  [0.077, 1.65, 0.089],
  [0.067, 1.656, 0.106],
  [0.04, 1.66, 0.119],
  [0, 1.662, 0.127],
]
export function goggles({ pipe, oval }, { head }, lab = false) {
  const rubber = lab ? '#70757b' : '#393746',
    rim = lab ? '#bdc8d2' : '#a7b5ba'
  for (const s of [-1, 1]) {
    const path = edge.map(([x, y, z]) => [s * x, y, z])
    pipe(head, rubber, path, lab ? 0.0032 : 0.0028, 0.0028, 0.95, 6)
    if (lab) {
      // A clear, rolled flange around the eye, straps and small
      // pressure vents on the temples. Keep the eye opening clear.
      const seal = path.map(([x, y, z]) => [x * 1.011, y - 0.002, z - 0.014])
      pipe(head, '#818697', seal, 0.0032)
      pipe(
        head,
        rim,
        [
          [s * 0.076, 1.652, 0.101],
          [s * 0.084, 1.642, 0.079],
          [s * 0.09, 1.636, 0.052],
        ],
        0.0061,
      )
      pipe(
        head,
        '#6a6d79',
        [
          [s * 0.088, 1.636, 0.06],
          [s * 0.093, 1.634, 0.016],
          [s * 0.081, 1.639, -0.031],
          [s * 0.063, 1.646, -0.067],
          [0, 1.651, -0.085],
        ],
        0.007,
        0.0041,
      )
      oval(head, rim, s * 0.087, 1.622, 0.078, 0.005, 0.011, 0.011, 1, 10)
      oval(head, '#a3a2a0', s * 0.091, 1.622, 0.078, 0.003, 0.008, 0.008, 1, 10)
    }
    pipe(
      head,
      rim,
      path.map(([x, y, z]) => [x, y + 0.0005, z + 0.0032]),
      0.0013,
    )
    pipe(
      head,
      rubber,
      [
        [s * 0.082, 1.635, 0.086],
        [s * 0.089, 1.634, 0.064],
        [s * 0.088, 1.636, 0.026],
        [s * 0.085, 1.631, -0.011],
      ],
      0.0045,
    )
    pipe(
      head,
      rim,
      [
        [s * 0.076, 1.612, 0.1],
        [s * 0.084, 1.614, 0.074],
        [s * 0.084, 1.627, 0.05],
      ],
      0.0021,
    )
  }
  pipe(
    head,
    rubber,
    [
      [-0.014, 1.605, 0.128],
      [-0.008, 1.615, 0.128],
      [0, 1.618, 0.129],
      [0.008, 1.615, 0.128],
      [0.014, 1.605, 0.128],
    ],
    0.0023,
  )
}

function shield(station) {
  const points = [],
    normals = [],
    index = []
  for (const s of [-1, 1]) {
    const start = points.length / 3
    const ring = [[0.037, 1.63, 0.1278], ...edge]
    for (const [x, y, z] of ring) {
      points.push(s * x - station.x, y - station.y, z - station.z)
      const n = new T.Vector3(
        (s * x) / 0.099,
        (y - 1.629) * 6.31 + 0.057,
        Math.sqrt(1 - (x / 0.099) ** 2),
      ).normalize()
      normals.push(n.x, n.y, n.z)
    }
    for (let i = 1; i <= edge.length; i++) {
      const a = start + i,
        b = start + (i % edge.length) + 1
      index.push(start, s > 0 ? a : b, s > 0 ? b : a)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  g.setIndex(index)
  return g
}

// Use the floor's existing cabinet probes, windows and ceiling layout.
// The room changes when reusing a figure, so release its references
// when leaving the bench. The eye and eyelids render behind the shield.
function shieldMaterial(uniforms) {
  const count = uniforms.benchPanes?.value.length
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
    varying vec3 hallPosition, facing;
    void main(){
      hallPosition=(modelMatrix*vec4(position,1.)).xyz;
      facing=mat3(modelMatrix)*normal;
      gl_Position=projectionMatrix*viewMatrix*vec4(hallPosition,1.);
    }`,
    fragmentShader: `
    varying vec3 hallPosition, facing;
    uniform float interiorDay;
    ${uniforms.labMap ? atlasCoordinates + labShader : ''}
    ${count ? 'uniform vec4 benchWall, benchPanes[' + count + '], benchExtents[' + count + '];' : ''}
    ${uniforms.labImage ? 'uniform sampler2D labImage; uniform vec4 labFrame; uniform float labHeight;' : ''}
    void main(){
      vec3 viewpoint=cameraPosition;
      vec3 n=normalize(facing);
      vec3 look=normalize(hallPosition-viewpoint);
      float fresnel=pow(1.-clamp(-dot(n,look),0.,1.),5.);
      vec3 outgoingLight=vec3(.104,.126,.143);
      ${uniforms.labMap ? 'outgoingLight=labReflection(hallPosition,n,look,.11)*(.659+.341*interiorDay);' : ''}
      ${count ? 'float contact=1.;' + benchHighlights(count, true) : ''}
      ${
        uniforms.labImage
          ? `
      vec3 ray=reflect(look,n);
      if(ray.y>.08) {
        vec2 hit=hallPosition.xz+ray.xz*(labHeight-hallPosition.y)/ray.y;
        vec2 uv=(hallPosition.xz-labFrame.xy)*labFrame.zw;
        vec2 lamp=textureLod(labImage,(hit-labFrame.xy)*labFrame.zw,1.04).rg;
        if(abs(lamp.g-textureLod(labImage,uv,0.).g)<.003)
          outgoingLight+=lamp.r*vec3(1.71,1.68,1.58);
      }`
          : ''
      }
      gl_FragColor=vec4(outgoingLight*vec3(.916,.985,1.03),.092+.481*fresnel);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
}

export function shields(actors, light) {
  let geometry, material
  const visible = new Map()
  function show(mask) {
    const floor = light?.floor
    if (!mask || !floor || floor !== material?.uniforms) {
      for (const mesh of visible.values()) mesh.removeFromParent()
      visible.clear()
      material?.dispose()
      material = null
    }
    if (!mask || !floor) return
    for (const actor of actors) {
      const i = actor.index
      if (!(mask & (1 << i))) {
        const lens = visible.get(i)
        if (lens) lens.visible = false
        continue
      }
      if (!visible.has(i)) {
        const { head } = actor.rig
        geometry ??= shield(head.station)
        material ??= shieldMaterial(floor)
        const lens = new T.Mesh(geometry, material)
        lens.name = 'Goggle lenses'
        head.add(lens)
        visible.set(i, lens)
      }
      visible.get(i).visible = true
    }
  }
  return {
    show,
    dispose() {
      show(0)
      geometry?.dispose()
    },
  }
}
