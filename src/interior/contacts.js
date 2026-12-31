import * as T from 'three'
import { supportBatch } from './supports.js'
import { shadowLayer, updateLayer, disposeLayer } from './shadow-layer.js'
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
  // Two batches of visitors plus a single walker. Four soft volumes for
  // the shoes, one for the body, and two more for the seat and chair back.
  const count = 1 + (compact ? 12 : 24)
  // Two people can also lean on a bench with both arms.
  const layer = shadowLayer(count * 7 + 16, compact, uniforms, vertexShader, fragmentShader)
  const strength = new T.Color()
  const objects = supportBatch(compact, uniforms)
  scene.add(layer, objects.layer)
  const shoes = [],
    arms = []
  const size = new T.Vector3(),
    matrix = new T.Matrix4()
  const palm = new T.Matrix4().makeScale(0.104, 0.228, 0.161).setPosition(0, -0.061, 0)
  const tips = new T.Matrix4().makeScale(0.035, 0.083, 0.082).setPosition(0, -0.133, 0)
  const tread = new T.Matrix4().makeScale(0.168, 0.131, 0.306).setPosition(0, -sole + 0.006, 0.048)
  const footfall = new T.Matrix4().makeScale(0.329, 0.304, 0.43).setPosition(0, -sole + 0.026, 0.041)
  function clear() {
    layer.count = 0
    shoes.length = 0
    arms.length = 0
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
    if (seat.style === 'chemistry') {
      pool(x, seat.slab + 0.015, z, a, 0.399, 0.618, 0.147, 0.559, 0.313)
      arms.push(...sides)
    }
    shoes.push(sides, 1)
  }
  function player({ sides, coverage }, { x, z, face, jump }, level) {
    pool(x, level + 0.017, z, face, 0.025, 0.579, 0.365, 0.517, (coverage.value * 0.395) / (1 + 1.7 * jump))
    shoes.push(sides, coverage.value)
  }
  function draw(renderer, eye, supports) {
    objects.update(supports, eye)
    if (!shoes.length && !objects.layer.count) return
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
    for (const { elbow, wrist } of arms) {
      // Project each arm onto the nearby depth samples. Only add a
      // tight contact shadow when the forearm is close to the bench.
      size.setFromMatrixPosition(elbow.matrixWorld)
      pool(size.x, size.y - 0.067, size.z, 0, 0, 0.18, 0.165, 0.182, 0.326)
      matrix.multiplyMatrices(wrist.matrixWorld, palm)
      add(0.338)
      matrix.multiplyMatrices(wrist.matrixWorld, tips)
      add(0.482)
    }
    updateLayer(layer)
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
    objects.dispose()
    disposeLayer(layer)
  }
  return { clear, player, visitor, draw, dispose }
}
