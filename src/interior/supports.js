// Finite patches of ambient shade at points of support. Use the same
// depth field as the shoes, so a shelf doesn't project a dark rectangle
// through its neighbour onto the floor or through the wall behind it.
import * as T from 'three'
import { screenDepth } from './post.js'

import { shadowLayer, updateLayer, disposeLayer } from './shadow-layer.js'

const kinds = new Set(['box', 'soft', 'pillow', 'ball', 'cylinder', 'bowl'])
const transparent = /^(view|glass|glow|mesh|water|screen) /
// Wheels touch the bench along a short band across their tread.
// Re-express a horizontal axle in the support plane without changing
// its mesh, and keep a round footprint for a gear lying on its side.
function contactShape(p) {
  const pitch = Math.abs(p.pitch || 0),
    roll = Math.abs(p.roll || 0)
  const flat = Math.abs(pitch - Math.PI / 2) < 0.001
  if (p.kind === 'pedestal') {
    return {
      ...p,
      kind: 'soft',
      x: p.x - 0.111 * p.d * Math.sin(p.a),
      z: p.z - 0.111 * p.d * Math.cos(p.a),
      w: p.w * 0.785,
      d: p.d * 0.758,
    }
  }
  if (p.kind === 'gear') {
    if (flat) return { ...p, kind: 'cylinder', h: p.d, d: p.h, pitch: 0 }
    return { ...p, kind: 'soft', w: p.w * 0.34 }
  }
  if (p.kind !== 'cylinder' || p.h < 0.016 || p.h > 1.5 * p.w || Math.abs(p.w - p.d) > 0.002) return p
  if (flat && roll < 0.001) return { ...p, kind: 'soft', w: p.w * 0.34, h: p.d, d: p.h, pitch: 0 }
  if (pitch < 0.001 && Math.abs(roll - Math.PI / 2) < 0.001)
    return { ...p, kind: 'soft', w: p.h, h: p.w, d: p.d * 0.34, roll: 0 }
  return p
}

function contact(p) {
  if (p.shell || !p.room || !kinds.has(p.kind) || transparent.test(p.mat)) return false
  const a = Math.min(p.w, p.d),
    b = Math.max(p.w, p.d)
  // Include individual table feet but skip screws, handles, rails,
  // architecture, tilted ornaments and multi-metre floor slabs.
  if (a < 0.016 || b > 3.4 || p.h < 0.009 || p.h > 2.16 || a * b < 0.00051 || a * b > 3.1 || b / a > 15)
    return false
  if (Math.abs(p.pitch || 0) > 0.111 || Math.abs(p.roll || 0) > 0.111) return false
  return p.y - p.h / 2 < 2.27
}

export function supportField() {
  const byRoom = new Map()
  const active = []
  function insert(piece, key) {
    const p = contactShape(piece)
    if (!contact(p)) return
    if (!byRoom.has(key)) byRoom.set(key, [])
    byRoom.get(key).push(p)
  }
  function select(rooms) {
    active.length = 0
    // A linked floor that is visible as a single shell, such as the
    // auditorium below its balcony, has no individual room selector.
    const open = byRoom.get(undefined)
    if (open) active.push(open)
    for (const key of rooms) {
      const items = byRoom.get(key)
      if (items) active.push(items)
    }
  }
  return { insert, select, active }
}

const varying = `
  flat varying vec3 origin;
  flat varying vec3 vx,vy,vz;
  flat varying vec3 shape;
  flat varying vec3 finish;
`
const vertexShader =
  varying +
  `
  void main(){
    mat4 basis=viewMatrix*instanceMatrix;
    origin=basis[3].xyz;
    vec3 size=vec3(length(basis[0].xyz),length(basis[1].xyz),length(basis[2].xyz));
    vx=basis[0].xyz/size.x;
    vy=basis[1].xyz/size.y;
    vz=basis[2].xyz/size.z;
    shape=vec3(size.xz-size.y,size.y);
    finish=instanceColor.rgb;
    // Only the bottom edge of the object can obscure its support.
    // Clip the box to the nonzero part of the falloff on either side.
    float y=position.y<0.?-.776:finish.b/size.y;
    gl_Position=projectionMatrix*basis*vec4(position.x,y,position.z,1.);
  }
`
const fragmentShader =
  screenDepth +
  varying +
  `
  void main(){
    vec3 v=point(gl_FragCoord.xy/size)-origin;
    vec2 q=abs(vec2(dot(v,vx),dot(v,vz)));
    float y=dot(v,vy);
    float r=finish.g;
    float away=max(0.,length(max(q-shape.xy+r,vec2(0.)))-r);
    float height=max(-y,0.);
    float d=length(vec2(away,1.29*height))/shape.z;
    float fade=1.-smoothstep(.0005,finish.b,y);
    float wide=max(0.,1.-d);
    float close=max(0.,1.-3.4*d);
    float shadow=finish.r*fade*(.62*wide*wide+.38*close*close);
    gl_FragColor=vec4(0.,0.,0.,1.-shadow);
  }
`

export function supportBatch(compact, uniforms) {
  const limit = compact ? 1280 : 2048
  const layer = shadowLayer(limit, compact, uniforms, vertexShader, fragmentShader)
  const shape = new T.Color()
  const frustum = new T.Frustum(),
    m = new T.Matrix4(),
    extent = new T.Vector3(),
    sphere = new T.Sphere()
  const cutoff = compact ? 8.6 : 14
  function update(field, eye) {
    layer.count = 0
    if (!field?.active.length) return updateLayer(layer)
    frustum.setFromProjectionMatrix(m.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse))
    const e = eye.position
    groups: for (const group of field.active)
      for (const p of group) {
        const y = p.y - p.h * 0.5
        const d2 = (p.x - e.x) ** 2 + (y - e.y) ** 2 + (p.z - e.z) ** 2
        if (d2 > cutoff * cutoff) continue
        const w = p.w * 0.5,
          d = p.d * 0.5
        const a = Math.min(w, d),
          b = Math.max(w, d)
        const reach = Math.min(cutoff, 2.1 + (a + 0.19 * b) * (compact ? 43 : 88))
        if (d2 >= reach * reach) continue
        const pad = Math.min(0.287, 0.043 + 0.497 * a + 0.062 * b + 0.116 * p.h)
        sphere.center.set(p.x, y, p.z)
        sphere.radius = Math.sqrt((w + pad) ** 2 + (d + pad) ** 2 + 0.61 * pad * pad)
        if (!frustum.intersectsSphere(sphere)) continue
        const round = p.kind === 'cylinder' || p.kind === 'ball' || p.kind === 'bowl'
        const rim = round ? a : p.kind === 'box' ? 0 : 0.31 * a
        const strength =
          0.53 * Math.min(1, 1.33 * (1 - d2 / (reach * reach))) * Math.min(1, 0.53 + p.h * 4.31)
        shape.setRGB(strength, rim, Math.min(p.h * 0.347, 0.019))
        m.makeRotationY(p.a || 0)
          .scale(extent.set(w + pad, pad, d + pad))
          .setPosition(p.x, y, p.z)
        layer.setMatrixAt(layer.count, m)
        layer.setColorAt(layer.count++, shape)
        if (layer.count === limit) break groups
      }
    updateLayer(layer)
  }
  return { layer, update, dispose: () => disposeLayer(layer) }
}
