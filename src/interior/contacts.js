import * as T from 'three'
import { sole } from '../stride.js'
import { screenDepth } from './post.js'

// Small analytic shadows from the pose that was actually drawn. Using the
// room's depth instead of a projected plane lets one foot rest on a tread
// while the other crosses a riser or lifts into the air. The same pass
// darkens cushions directly under seated figures.
const frame = `
  flat varying vec4 center;
  flat varying vec3 axisX, axisY, axisZ;
`
const vertexShader =
  frame +
  `
  void main(){
    mat4 basis = viewMatrix * instanceMatrix;
    center=vec4(basis[3].xyz,instanceColor.r);
    axisX=basis[0].xyz/dot(basis[0].xyz,basis[0].xyz);
    axisY=basis[1].xyz/dot(basis[1].xyz,basis[1].xyz);
    axisZ=basis[2].xyz/dot(basis[2].xyz,basis[2].xyz);
    gl_Position=projectionMatrix*basis*vec4(position,1.);
  }
`
const fragmentShader =
  screenDepth +
  frame +
  `
  void main(){
    vec3 v=point(gl_FragCoord.xy/size)-center.xyz;
    vec3 d=vec3(dot(v,axisX),dot(v,axisY),dot(v,axisZ));
    float fall=max(0.,1.-dot(d,d));
    gl_FragColor=vec4(0.,0.,0.,1.-center.w*fall*fall);
  }
`

export function contactShadows(compact, uniforms) {
  const scene = new T.Scene()
  // Ambient visibility is in red on compact displays and alpha elsewhere.
  // Preserve the other three channels of screen reflections on desktop.
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    side: T.BackSide,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    transparent: true,
    blending: T.CustomBlending,
    blendSrc: T.ZeroFactor,
    blendDst: compact ? T.SrcAlphaFactor : T.OneFactor,
    blendSrcAlpha: T.ZeroFactor,
    blendDstAlpha: T.SrcAlphaFactor,
  })
  // Two batches of visitors plus a single walker. Four soft volumes for
  // the shoes, one for the body, and two more for the seat and chair back.
  const count = 1 + (compact ? 12 : 24)
  const layer = new T.InstancedMesh(new T.BoxGeometry(2, 2, 2), material, count * 7)
  layer.frustumCulled = false
  layer.instanceMatrix.setUsage(T.DynamicDrawUsage)
  const strength = new T.Color()
  layer.setColorAt(0, strength)
  layer.instanceColor.setUsage(T.DynamicDrawUsage)
  scene.add(layer)
  const shoes = []
  const size = new T.Vector3(),
    matrix = new T.Matrix4()
  const tread = new T.Matrix4().makeScale(0.168, 0.131, 0.306).setPosition(0, -sole + 0.006, 0.048)
  const footfall = new T.Matrix4().makeScale(0.329, 0.304, 0.43).setPosition(0, -sole + 0.026, 0.041)
  function clear() {
    layer.count = 0
    shoes.length = 0
  }
  clear()
  function add(weight) {
    layer.setColorAt(layer.count, strength.setRGB(weight, 0, 0))
    layer.setMatrixAt(layer.count++, matrix)
  }
  function pool(x, y, z, a, along, w, h, d, k) {
    matrix
      .makeRotationY(a)
      .scale(size.set(w, h, d))
      .setPosition(x + along * Math.sin(a), y, z + along * Math.cos(a))
    add(k)
  }
  function visitor(sides, { floor, seat }) {
    const { x, z, y, a } = seat
    const seated = y - floor > 0.21
    pool(x, floor + 0.018, z, a, seated ? 0.218 : 0.043, 0.537, 0.322, seated ? 0.66 : 0.49, 0.284)
    if (seated) {
      pool(x, y - 0.004, z, a, 0.067, 0.349, 0.224, 0.432, 0.535)
      pool(x, y + 0.269, z, a, -0.119, 0.402, 0.471, 0.369, 0.31)
    }
    shoes.push(sides, 1)
  }
  function player({ sides, coverage }, { x, z, face, jump }, level) {
    pool(x, level + 0.017, z, face, 0.025, 0.579, 0.365, 0.517, (coverage.value * 0.395) / (1 + 1.7 * jump))
    shoes.push(sides, coverage.value)
  }
  function draw(renderer, eye) {
    if (!shoes.length) return
    // Skinning has just refreshed the bone matrices, including the scale
    // and floor offset of any visitors seen through an adjoining atrium.
    const bodies = layer.count
    for (let i = 0; i < shoes.length; i += 2) {
      for (const { foot } of shoes[i]) {
        matrix.multiplyMatrices(foot.matrixWorld, tread)
        add(0.738 * shoes[i + 1])
        matrix.multiplyMatrices(foot.matrixWorld, footfall)
        add(0.293 * shoes[i + 1])
      }
    }
    layer.instanceMatrix.needsUpdate = true
    layer.instanceColor.needsUpdate = true
    const auto = renderer.autoClear
    renderer.autoClear = false
    try {
      renderer.render(scene, eye)
    } finally {
      renderer.autoClear = auto
      layer.count = bodies
    }
  }
  function dispose() {
    clear()
    layer.material.dispose()
    layer.geometry.dispose()
    layer.dispose()
  }
  return { clear, player, visitor, draw, dispose }
}
