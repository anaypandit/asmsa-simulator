import * as T from 'three'
import { garmentShade } from './character-material.js'

// Loft garment cross-sections and stitch smaller features onto them.
// A batch can contain several independently posed skeletons. All parts,
// including trim, share one indexed mesh and one draw call per pass.
export function tailor(compact = false) {
  const bones = [],
    roots = [],
    surfaces = [],
    joins = [],
    position = [],
    skinIndices = [],
    weights = [],
    rgb = [],
    faces = []
  const swatches = new Map(),
    paint = new Map()
  const circle = 2 * Math.PI
  function joint(name, parent, x, y, z) {
    const bone = new T.Bone()
    bone.name = name
    bone.station = new T.Vector3(x, y, z)
    bone.position.copy(bone.station)
    if (parent) {
      bone.position.sub(parent.station)
      parent.add(bone)
    } else roots.push(bone)
    bone.slot = bones.length
    bones.push(bone)
    return bone
  }

  // The second joint is optional. Keeping two weights per point is enough
  // to wrap folded knees, elbows and wrists without gaps in the fabric.
  function point(bind, tint, x, y, z, shade) {
    const bone = typeof bind === 'function' ? bind(x, y, z) : bind
    const mix = Array.isArray(bone)
    const offset = position.length
    position.push(x, y, z)
    surfaces.push(tint.finish ?? (tint.key === 'Skin' ? 1 : tint.key === 'Hair' ? 2 : 0))
    if (mix) {
      skinIndices.push(bone[0].slot, bone[1].slot, 0, 0)
      weights.push(1 - bone[2], bone[2], 0, 0)
    } else {
      skinIndices.push(bone.slot, 0, 0, 0)
      weights.push(1, 0, 0, 0)
    }
    if (!paint.has(tint)) paint.set(tint, new T.Color(tint.color ?? tint))
    const color = paint.get(tint)
    if (tint.key) {
      if (!swatches.has(tint.key)) swatches.set(tint.key, [])
      swatches.get(tint.key).push(offset, shade)
    }
    rgb.push(color.r * shade, color.g * shade, color.b * shade)
  }
  function patch(rows, segments, emit, opening, openTop = false) {
    const start = position.length / 3
    for (let i = 0; i < rows; i++) {
      const ring = start + i * segments
      for (let j = 0; j < segments; j++) {
        emit(i, (circle * j) / segments, j)
        if (i === 0 || opening?.(i, j)) continue
        const a = ring + j,
          b = ring + ((j + 1) % segments)
        faces.push(a - segments, b - segments, a, a, b - segments, b)
      }
    }
    // End rings are small. A triangle fan is sufficient to close each end.
    const end = start + (rows - 1) * segments
    for (let j = 1; j < segments - 1; j++) {
      faces.push(start, start + j + 1, start + j)
      if (!openTop) faces.push(end, end + j, end + j + 1)
    }
  }
  const round = (v, p) => Math.sign(v) * Math.abs(v) ** p
  // Levels are ordered bottom to top. Each gives height, half-width,
  // rear, front and optional lateral centre and light multiplier.
  function loft(bind, tint, levels, { n = compact ? 8 : 18, power = 1, bend, opening, openTop } = {}) {
    patch(
      levels.length,
      n,
      (i, a, j) => {
        const [y, w, back, front, center = 0, shade = 1] = levels[i]
        const v = {
          x: center + w * round(Math.sin(a), power),
          y,
          z: back + ((front - back) * (1 + round(Math.cos(a), power))) / 2,
          shade,
        }
        bend?.(v, a, i, j)
        if (v.stitch) {
          const index = position.length / 3
          if (v.stitch.index == null) v.stitch.index = index
          else joins.push(v.stitch.index, index)
        }
        point(v.bind ?? bind, tint, v.x, v.y, v.z, v.shade)
      },
      opening,
      openTop,
    )
  }
  function oval(bind, tint, x, y, z, u, v, w, shade = 1, n = compact ? 6 : 12) {
    const rows = Math.round(n / 2) + 1
    if (compact) {
      // Both end rings converge to a single pole. Share it instead of
      // packing two fans of nearly zero-area triangles into every ear,
      // elbow and button in a crowd.
      const bottom = position.length / 3
      point(bind, tint, x, y - v, z, shade)
      for (let i = 1; i < rows - 1; i++) {
        const angle = Math.PI * (i / (rows - 1) - 0.5),
          d = Math.cos(angle)
        const start = position.length / 3
        for (let j = 0; j < n; j++) {
          const a = (circle * j) / n
          point(
            bind,
            tint,
            x + Math.sin(a) * u * d,
            y + Math.sin(angle) * v,
            z + Math.cos(a) * w * d,
            shade,
          )
          const from = start + j,
            to = start + ((j + 1) % n)
          if (i === 1) faces.push(from, bottom, to)
          else faces.push(from - n, to - n, from, from, to - n, to)
        }
      }
      const top = position.length / 3
      point(bind, tint, x, y + v, z, shade)
      for (let j = 0; j < n; j++) faces.push(top - n + j, top - n + ((j + 1) % n), top)
      return
    }
    patch(rows, n, (i, angle) => {
      const a = Math.PI * (i / (rows - 1) - 0.5),
        d = Math.max(0.001, Math.cos(a))
      point(
        bind,
        tint,
        x + Math.sin(angle) * u * d,
        y + Math.sin(a) * v,
        z + Math.cos(angle) * w * d,
        shade,
      )
    })
  }
  // Transport the cross-section around bends so the broad side of a
  // shoulder strap remains on the shoulder. The fourth coordinate lets
  // a strand of hair, seam or strap narrow to a point.
  function pipe(bind, tint, path, r, depth = r, shade = 1, n = compact ? 4 : 6) {
    const lines = path.map((p) => new T.Vector3(...p))
    const axis = new T.Vector3(1, 0, 0),
      tangent = new T.Vector3(),
      side = new T.Vector3()
    patch(path.length, n, (i, a) => {
      if (a === 0) {
        tangent.subVectors(lines[i + 1] ?? lines[i], lines[i - 1] ?? lines[i]).normalize()
        if (Math.abs(tangent.dot(axis)) > 0.996) {
          if (Math.abs(tangent.z) < 0.97) axis.set(0, 0, 1)
          else axis.set(0, 1, 0)
        }
        side.crossVectors(tangent, axis).normalize()
        axis.crossVectors(side, tangent).normalize()
      }
      const p = lines[i],
        gain = path[i][3] ?? 1
      const u = r * Math.cos(a) * gain,
        v = depth * Math.sin(a) * gain
      point(
        bind,
        tint,
        p.x + axis.x * u + side.x * v,
        p.y + axis.y * u + side.y * v,
        p.z + axis.z * u + side.z * v,
        shade,
      )
    })
  }
  function geometry() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(position, 3))
    geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(skinIndices, 4))
    geo.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
    const colors = new T.Float32BufferAttribute(rgb, 3)
    geo.setAttribute('color', colors)
    geo.setIndex(faces)
    geo.computeVertexNormals()
    if (joins.length) {
      // Separate textile coordinates meet on one continuous fold. Share
      // the lighting direction at the join without interpolating finish IDs.
      const { normal } = geo.attributes
      const a = new T.Vector3(),
        b = new T.Vector3()
      for (let j = 0; j < joins.length; j += 2) {
        const left = joins[j],
          right = joins[j + 1]
        a.fromBufferAttribute(normal, left).add(b.fromBufferAttribute(normal, right)).normalize()
        normal.setXYZ(left, a.x, a.y, a.z)
        normal.setXYZ(right, a.x, a.y, a.z)
      }
      joins.length = 0
    }
    geo.setAttribute('finish', new T.Uint8BufferAttribute(surfaces, 1))
    // The pupil displacement is in sixteenths of a millimetre. Zero
    // centres the eyes on characters without a specific visual target.
    geo.setAttribute('eyeOffset', new T.Int8BufferAttribute(colors.count * 2, 2))
    surfaces.length = 0
    if (!compact) {
      const shade = garmentShade(geo)
      for (let i = 0; i < colors.count; i++) {
        const j = i * 3,
          gain = shade[i]
        for (let k = 0; k < 3; k++) colors.array[j + k] *= gain
      }
      for (const group of swatches.values()) {
        for (let j = 0; j < group.length; j += 2) group[j + 1] *= shade[group[j] / 3]
      }
    }
    // The geometry now owns the typed arrays. Discard the growable
    // construction buffers, keeping only the swatch index for dyeing.
    position.length = skinIndices.length = weights.length = rgb.length = faces.length = 0
    paint.clear()
    return geo
  }
  function finish(material) {
    const geo = geometry(),
      colors = geo.attributes.color
    const mesh = new T.SkinnedMesh(geo, material)
    mesh.add(...roots)
    mesh.bind(new T.Skeleton(bones))
    mesh.receiveShadow = true
    // A walking character moves past the bounds of its rest pose. The
    // visibility tests already use the camera position and the route.
    mesh.frustumCulled = false
    function dye(palette) {
      for (const [key, list] of swatches) {
        const { r, g, b } = new T.Color(palette[key])
        for (let i = 0; i < list.length; i += 2) {
          const gain = list[i + 1]
          colors.setXYZ(list[i] / 3, r * gain, g * gain, b * gain)
        }
      }
      colors.needsUpdate = true
    }
    return { mesh, dye }
  }
  return { compact, joint, loft, oval, pipe, geometry, finish, count: () => faces.length }
}
