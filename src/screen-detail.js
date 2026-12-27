import * as T from 'three'

// A valley patch can span both sides of the camera. Group whole faces
// into smaller draw ranges, after computing normals. Every sector shares
// the original vertex attributes and one reordered index buffer, so the
// same lighting and elevation samples meet across sector edges.
export function terrainSectors(geometry, width) {
  const { index, attributes } = geometry
  const points = attributes.position.array
  const buckets = new Map()
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox
  const columns = Math.floor((max.x - min.x) / width) + 1
  function tileAt(id) {
    return (
      Math.floor((points[id * 3] - min.x) / width) +
      columns * Math.floor((points[id * 3 + 2] - min.z) / width)
    )
  }
  for (let i = 0; i < index.count; i += 3) {
    const key = tileAt(index.array[i])
    let sector = buckets.get(key)
    if (!sector) {
      sector = { count: 0, offset: 0, box: new T.Box3() }
      buckets.set(key, sector)
    }
    sector.count += 3
  }
  let start = 0
  for (const b of buckets.values()) {
    b.offset = start
    start += b.count
  }
  const reordered = new index.array.constructor(index.count)
  const v = new T.Vector3()
  for (let i = 0; i < index.count; i += 3) {
    const b = buckets.get(tileAt(index.array[i]))
    for (let k = i; k < i + 3; k++) {
      const id = index.array[k]
      reordered[b.offset++] = id
      b.box.expandByPoint(v.fromArray(points, id * 3))
    }
  }
  const faces = new T.BufferAttribute(reordered, 1)
  return Array.from(buckets.values(), ({ box, count, offset }) => {
    const part = new T.BufferGeometry()
    for (const name in attributes) part.setAttribute(name, attributes[name])
    part.setIndex(faces)
    part.setDrawRange(offset - count, count)
    part.boundingBox = box
    part.boundingSphere = box.getBoundingSphere(new T.Sphere())
    return part
  })
}

// Choose the amount of fine detail using the projection of this pass.
// That includes zoomed photographs, aerial orbits, mirrors and phones.
// Bound by the nearest edge of a batch to preserve foreground objects.
export function pixelsPerMetre(renderer, camera, sphere) {
  const h = renderer.getRenderTarget()?.height ?? renderer.domElement.height
  const scale = Math.abs(camera.projectionMatrix.elements[5]) * h * 0.5
  if (camera.isOrthographicCamera) return scale
  // Edge-of-frame details are enlarged by a rectilinear lens.
  // Use depth along the optical axis, not distance along a ray.
  const { x, y, z } = sphere.center
  const m = camera.matrixWorldInverse.elements
  const depth = -(m[2] * x + m[6] * y + m[10] * z + m[14]) - sphere.radius
  return scale / Math.max(0.125, depth)
}
function fraction(size, low, high) {
  const k = Math.max(0, Math.min(1, (size - low) / (high - low)))
  return k * k * (3 - 2 * k)
}

const worldBounds = new T.Sphere()
function projectedSize(mesh, renderer, camera) {
  if (!mesh.boundingSphere) mesh.computeBoundingSphere()
  worldBounds.copy(mesh.boundingSphere).applyMatrix4(mesh.matrixWorld)
  return pixelsPerMetre(renderer, camera, worldBounds)
}

// The order of tufts and gravel is already randomized independently
// of position. Trim the tail for one draw, then restore it so the
// next camera, bounds computation and shadow map see every instance.
export function scatterDetail(mesh, scale) {
  let full = 0
  mesh.onBeforeRender = function (renderer, scene, camera) {
    full = this.count
    const size = scale * projectedSize(this, renderer, camera)
    this.count = Math.round(full * fraction(size, 1.18, 4.975))
  }
  mesh.onAfterRender = function () {
    this.count = full
  }
}

// Each plant consists of its permanent core, then independently
// drawn blades or leaves. Their order spirals around the whole plant.
// Reduce the prefix only when the leaves cover few pixels. A volume
// shared by many plants must still accommodate the nearest specimen.
export function fronds(geometry, count, triangles, keep = 0) {
  geometry.userData.fronds = { count, triangles, keep }
  return geometry
}
export function plantDetail(mesh, instances) {
  const geometry = mesh.geometry
  const { count, triangles, keep } = geometry.userData.fronds
  const full = geometry.attributes.position.count
  const core = full - 3 * count * triangles
  const scale = instances.reduce((largest, [matrix]) => {
    const a = matrix.elements
    return Math.max(
      largest,
      Math.hypot(a[0], a[1], a[2]),
      0.6 * Math.hypot(a[4], a[5], a[6]),
      Math.hypot(a[8], a[9], a[10]),
    )
  }, 0)
  mesh.onBeforeRender = function (renderer, scene, camera) {
    const size = scale * projectedSize(this, renderer, camera)
    const n = Math.round(keep + (count - keep) * fraction(size, 5, 48))
    geometry.setDrawRange(0, core + n * triangles * 3)
  }
  mesh.onAfterRender = () => geometry.setDrawRange(0, Infinity)
}
