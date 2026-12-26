import * as T from 'three'
import { datum } from '../elevation.js'
import { buildingById } from './catalog.js'
import { populate } from './level.js'
import { triangleIndices } from './triangulate.js'
import { lightVolume } from './irradiance.js'

// The exterior mesh has a solid weather envelope. Render the occupied
// floor plates into one small color buffer, sampled only by the window
// pixels. It uses the main camera, so the view into a room has true
// parallax even from a moving, oblique or close-up vantage point.
// Each level shares its geometry source with the playable interior.
// Omit tiny parts, image decals, mirrors, people and the far-side campus.
const glazingGroups = [
  ['administration'],
  ['student-center', 'north-wing', 'south-wing', 'cafe', 'student-tower'],
  ['cic'],
  ['academic-building'],
  ['selig-hall'],
  ['greenhouse'],
]

const vertex = `
attribute vec3 roomDetail;
varying vec3 point,face,albedo;
varying float bulb;
void main(){
  vec4 p=vec4(position,1.);
  face=normal;
  #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    face=normalize(mat3(instanceMatrix)*normal);
    albedo=instanceColor;
  #else
    albedo=color;
  #endif
  bulb=roomDetail.z;
  vec4 world=modelMatrix*p;
  vec3 inwards=mat3(modelMatrix)*vec3(roomDetail.x,0.,roomDetail.y);
  // Cull only the frame and reveals on the side facing the viewer.
  if(dot(cameraPosition-world.xyz,inwards)<-.01){
    gl_Position=vec4(0.,0.,-2.,1.);
    return;
  }
  point=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
}`
const fragment = `
uniform highp sampler3D lightVolume;
uniform vec3 volumeOrigin, volumeScale;
uniform float zone;
varying vec3 point,face,albedo;
varying float bulb;
void main(){
  vec3 n=normalize(face);
  vec3 uv=(point+n*.258-volumeOrigin)*volumeScale;
  vec3 bounced=texture(lightVolume,uv.xzy).rgb;
  float lamp=bounced.r;
  float occlusion=1.-.65*bounced.b;
  float diffuse=.72+.21*n.y+.11*n.z+.063*n.x;
  vec3 incoming=vec3(.562,.548,.532)+vec3(1.324,1.17,.982)*lamp;
  vec3 tint=albedo*diffuse*incoming*occlusion;
  tint=mix(tint,albedo*2.31,bulb);
  gl_FragColor=vec4(sqrt(max(vec3(0.),tint*.412)),zone);
}`

const shader = `
uniform sampler2D roomsBehindGlass;
uniform float windowZone;
uniform vec2 paneSize;
`
// Alpha identifies the building. A ray grazing one building can miss
// its room geometry entirely. Never borrow a room across the street.
const inside = `
  vec4 room=texture2D(roomsBehindGlass,gl_FragCoord.xy*paneSize);
  float aligned=1.-smoothstep(.002,.023,abs(room.a-windowZone));
  float distanceFade=1.-smoothstep(72.,112.,length(exteriorPoint-cameraPosition));
  float lighted=mix(activeLight,1.,max(large,tall));
  float transmittance=mix(.135,mix(.039,1.326,lighted),atNight);
  vec3 through=room.rgb*room.rgb*2.427*transmittance;
  through*=mix(vec3(1.),tone,atNight*.57);
  through*=1.+.33*office*atNight;
  // Most of the transmitted image remains visible at night. As the
  // angle shallows, the reflection of the sky covers the room.
  float specular=clamp(.32+.14*sky+.55*fresnel-.218*atNight,.07,.956);
  vec3 furnished=mix(through+.087*daylight,outside,specular)+.0047;
  baseGlass=mix(baseGlass,furnished,aligned*distanceFade*(1.-.83*closedShade));
`

function partColor(tint, desc) {
  const [type, hex] = desc.includes(' ') ? desc.split(' ') : ['plain', desc]
  tint.set(hex)
  if (type === 'metal') tint.multiplyScalar(0.738)
  if (type === 'books') tint.set('#65493d')
  return type === 'glow' ? 1 : 0
}
function floorMeshes(token) {
  const { floor, building, zone } = token
  const model = populate(floor)
  const root = new T.Group()
  root.position.set(building.axis.x, floor.base - datum, building.axis.z)
  root.rotation.y = building.axis.a
  const uniforms = { zone: { value: zone }, ...lightVolume(model, true, true) }
  const material = new T.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment })
  const parts = model.pieces.filter((p) => {
    if (p.mat.startsWith('glass ') || p.mat.startsWith('view ') || p.mat.startsWith('mesh ')) return false
    const area = p.w * p.h + p.h * p.d + p.w * p.d
    return area > 0.041 || p.mat.startsWith('glow ')
  })
  const geo = new T.BoxGeometry()
  const boxes = new T.InstancedMesh(geo, material, parts.length)
  const frame = new T.Object3D(),
    tint = new T.Color()
  const detail = new T.InstancedBufferAttribute(new Float32Array(parts.length * 3), 3)
  geo.setAttribute('roomDetail', detail)
  parts.forEach((p, i) => {
    frame.position.set(p.x, p.y, p.z)
    frame.rotation.set(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ')
    frame.scale.set(p.w, p.h, p.d)
    frame.updateMatrix()
    boxes.setMatrixAt(i, frame.matrix)
    const bulb = partColor(tint, p.mat)
    boxes.setColorAt(i, tint)
    const a = p.envelope
    detail.setXYZ(i, a == null ? 0 : Math.sin(a), a == null ? 0 : Math.cos(a), bulb)
  })
  root.add(boxes)
  const points = [],
    colors = [],
    attributes = []
  for (const p of model.polygons) {
    if (p.mat.startsWith('glass ') || p.mat.startsWith('view ')) continue
    const bulb = partColor(tint, p.mat)
    for (const tri of triangleIndices(p.vertices)) {
      for (const i of tri) {
        points.push(...p.vertices[i])
        colors.push(tint.r, tint.g, tint.b)
        attributes.push(0, 0, bulb)
      }
    }
  }
  if (points.length) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setAttribute('roomDetail', new T.Float32BufferAttribute(attributes, 3))
    g.computeVertexNormals()
    const surface = new T.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      side: T.DoubleSide,
      vertexColors: true,
    })
    root.add(new T.Mesh(g, surface))
  }
  return root
}

function groupTokens(glass, scene, target, paneSize) {
  const floors = []
  for (const [index, names] of glazingGroups.entries()) {
    const building = buildingById(names[0])
    const zone = (index + 1) / 8
    const variants = new Map()
    for (const mesh of scene.children) {
      const mat = mesh.material
      if (!names.includes(mesh.userData.shell) || mat?.emissive !== glass.emissive) continue
      if (!variants.has(mat)) {
        const variant = mat.clone()
        variant.emissive = glass.emissive
        Object.defineProperty(variant, 'emissiveIntensity', { get: () => glass.emissiveIntensity })
        variant.onBeforeCompile = (s) => {
          mat.onBeforeCompile(s)
          s.uniforms.roomsBehindGlass = { value: target.texture }
          s.uniforms.windowZone = { value: zone }
          s.uniforms.paneSize = { value: paneSize }
          s.fragmentShader = shader + s.fragmentShader.replace('// Light from rooms', inside)
        }
        variants.set(mat, variant)
      }
      mesh.material = variants.get(mat)
    }
    if (!variants.size) continue
    const { x, z, a } = building.axis
    const placement = new T.Matrix4().makeRotationY(a).setPosition(x, 0, z)
    for (const floor of building.floors) {
      const y = floor.base - datum
      const height = Math.max(...floor.rooms.map((r) => r.height))
      const bounds = new T.Box3(
        new T.Vector3(floor.x0, y, floor.z0),
        new T.Vector3(floor.x1, y + height, floor.z1),
      )
      bounds.applyMatrix4(placement)
      floors.push({ floor, building, bounds, zone })
    }
  }
  return floors
}
export function windowRooms(renderer, scene, glass, compact) {
  const size = new T.Vector2(),
    paneSize = new T.Vector2()
  const target = new T.WebGLRenderTarget(1, 1, { stencilBuffer: false })
  const world = new T.Scene()
  const all = groupTokens(glass, scene, target, paneSize)
  const matrix = new T.Matrix4(),
    last = new T.Matrix4()
  const frustum = new T.Frustum()
  let lastHidden,
    loading = true
  return (camera, hidden) => {
    camera.updateMatrixWorld()
    matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    renderer.getDrawingBufferSize(size)
    const w = Math.max(1, size.x),
      h = Math.max(1, size.y)
    const scale = Math.min(compact ? 0.64 : 0.78, Math.sqrt((compact ? 313000 : 844000) / (w * h)))
    const W = Math.max(1, Math.round(w * scale)),
      H = Math.max(1, Math.round(h * scale))
    if (
      !loading &&
      matrix.equals(last) &&
      W === target.width &&
      H === target.height &&
      lastHidden === hidden
    )
      return
    last.copy(matrix)
    lastHidden = hidden
    paneSize.set(1 / w, 1 / h)
    target.setSize(W, H)
    frustum.setFromProjectionMatrix(matrix)
    const missing = []
    let any = false
    for (const t of all) {
      const d = t.bounds.distanceToPoint(camera.position)
      const visible = t.building.id !== hidden && d < 112 && frustum.intersectsBox(t.bounds)
      if (t.root) t.root.visible = visible
      else if (visible) {
        t.d = d
        missing.push(t)
      }
      any ||= visible
    }
    missing.sort((a, b) => a.d - b.d)
    const deadline = performance.now() + (compact ? 4 : 9)
    loading = false
    for (const t of missing) {
      if (performance.now() > deadline) {
        loading = true
        break
      }
      t.root = floorMeshes(t)
      world.add(t.root)
    }
    const output = renderer.getRenderTarget(),
      dirty = renderer.shadowMap.needsUpdate
    const alpha = renderer.getClearAlpha()
    try {
      renderer.setClearAlpha(0)
      renderer.setRenderTarget(target)
      if (any) renderer.render(world, camera)
      else renderer.clear()
    } finally {
      renderer.setRenderTarget(output)
      renderer.setClearAlpha(alpha)
      renderer.shadowMap.needsUpdate = dirty
    }
  }
}
