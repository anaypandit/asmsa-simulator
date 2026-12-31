import { shadowBothSides } from './shadow-offset.js'
import { barkFinish, stemGeometry } from './bark.js'
import { plantDetail } from './screen-detail.js'
import { fieldstoneTexture, rubbleTexture } from './fieldstone.js'
import { galleryFloor } from './gallery-floor.js'
import { standingSeam } from './standing-seam.js'
import { glazing } from './glass.js'
import { reflectionMap } from './reflections.js'
import * as T from 'three'
import { runningBond } from './masonry.js'
import { paint } from './paint.js'
import { rosette } from './rose-glass.js'
export { paint, plot, circle, stroke } from './paint.js'
export { terrain } from './paving.js'

export function makeArt(scene, baking = false) {
  const batch = new Map(),
    surfaces = new Map()
  const simple = new T.MeshLambertMaterial()
  const coated = standingSeam()
  const leaves = new T.MeshLambertMaterial({ flatShading: true })
  const light = new T.MeshBasicMaterial()
  // The lettering faces the room. From outside the glass is dark in
  // daylight and the lit interior shows through after sunset.
  const disc = paint(384, 384, rosette)
  disc.repeat.x = -1
  disc.offset.x = 1
  const env = baking ? null : reflectionMap()
  const rose = glazing(env)
  rose.defines.ROSE_GLASS = 1
  rose.map = rose.emissiveMap = disc
  rose.alphaTest = 0.3
  const glass = glazing(env),
    darkGlass = glazing(env, true)
  const { masonry, buffBrick } = runningBond()
  const fieldstone = new T.MeshLambertMaterial({ map: fieldstoneTexture() })
  fieldstone.onBeforeCompile = masonry.onBeforeCompile
  const rubble = new T.MeshLambertMaterial({ map: rubbleTexture() })
  rubble.onBeforeCompile = masonry.onBeforeCompile
  // Horizontal metal flutes. Suppress bands narrower than a pixel
  // instead of letting the corrugation flicker on distant walls.
  const wave = new T.MeshLambertMaterial()
  wave.onBeforeCompile = (s) => {
    const vary = 'varying float ribHeight;\n'
    s.vertexShader =
      vary +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        ribHeight=(instanceMatrix*vec4(position,1.)).y;
      #else
        ribHeight=position.y;
      #endif
    `,
      )
    s.fragmentShader =
      vary +
      s.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        `
      #include <normal_fragment_begin>
      float ribs=ribHeight/.1016;
      float show=1.-smoothstep(.21,.65,fwidth(ribs));
      float angle=ribs*6.2831853;
      vec3 up=mat3(viewMatrix)*vec3(0.,1.,0.);
      normal=normalize(normal+sin(angle)*.57*show*up);
      // Deeper ribs on the projecting hall show through at twilight.
      #ifdef HALL_RIB
        float contrast=.398;
      #else
        float contrast=.161;
      #endif
      diffuseColor.rgb*=1.+contrast*cos(angle)*show;
    `,
      )
  }
  const wood = barkFinish()
  const shapes = {
    stem: stemGeometry(),
    box: new T.BoxGeometry(),
    ball: new T.DodecahedronGeometry(0.5, 0),
    bud: new T.IcosahedronGeometry(0.5, 0),
    crown: new T.IcosahedronGeometry(0.5, 1),
    cone: new T.ConeGeometry(0.5, 1, 8),
    tactile: new T.CylinderGeometry(0.278, 0.5, 1, 7),
    cyl: new T.CylinderGeometry(0.5, 0.5, 1, 12),
    trunk: new T.CylinderGeometry(0.29, 0.5, 1, 7, 1, true),
    disk: new T.CircleGeometry(0.5, 56),
    plane: new T.PlaneGeometry(),
  }
  const dummy = new T.Object3D(),
    delta = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  function instance(type, color, material) {
    dummy.updateMatrix()
    const key =
      type +
      material.id +
      (shapes[type].userData.fronds
        ? '_' + Math.floor(dummy.position.x / 27) + '_' + Math.floor(dummy.position.z / 27)
        : '')
    if (!batch.has(key)) batch.set(key, { geo: shapes[type], mat: material, items: [] })
    batch.get(key).items.push([dummy.matrix.clone(), new T.Color(color)])
  }
  function shape(type, x, y, z, w, h, d, color, a = 0, mat = simple, pitch = 0, roll = 0) {
    dummy.position.set(x, y, z)
    dummy.rotation.set(pitch, a, roll, 'YXZ')
    dummy.scale.set(w, h, d)
    instance(type, color, mat)
  }
  // A batched three-dimensional segment, including sloped railings, trusses,
  // downspouts, branch forks and the caps along diagonal roof edges.
  function beam([x, y, z], [u, v, w], width, color, type = 'box', material = simple, depth = width) {
    delta.set(u - x, v - y, w - z)
    const h = delta.length()
    if (h < 0.00001) return
    dummy.position.set((x + u) * 0.5, (y + v) * 0.5, (z + w) * 0.5)
    dummy.quaternion.setFromUnitVectors(up, delta.normalize())
    dummy.scale.set(width, h, depth)
    instance(type, color, material === simple && (type === 'trunk' || type === 'stem') ? wood : material)
  }
  const materials = new Map()
  function poly(points, color, mat = simple, coords = null) {
    if (!surfaces.has(mat.id))
      surfaces.set(mat.id, { positions: [], colors: [], mat, texture: coords ? [] : null })
    const { positions, colors, texture } = surfaces.get(mat.id)
    const { r, g, b } = new T.Color(color)
    for (let i = 2; i < points.length; i++) {
      positions.push(...points[0], ...points[i - 1], ...points[i])
      colors.push(r, g, b, r, g, b, r, g, b)
      if (texture) texture.push(...coords[0], ...coords[i - 1], ...coords[i])
    }
  }
  function flush(preview = null, shell = null) {
    for (const { geo, mat, items } of batch.values()) {
      const mesh = new T.InstancedMesh(geo, mat, items.length)
      items.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, color)
      })
      if (geo.userData.fronds && !baking) plantDetail(mesh, items)
      mesh.castShadow = !mat.isMeshBasicMaterial && !mat.userData.skipShadow
      mesh.receiveShadow = !mat.isMeshBasicMaterial
      if (preview) mesh.userData.existing = preview
      if (shell) mesh.userData.shell = shell
      scene.add(mesh)
    }
    batch.clear()
    for (const { positions, colors, mat, texture } of surfaces.values()) {
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
      geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      geometry.setAttribute(
        'uv',
        new T.BufferAttribute(new Float32Array(texture || (positions.length / 3) * 2), 2),
      )
      geometry.computeVertexNormals()
      if (!materials.has(mat.id)) {
        const material = mat.clone()
        // MeshLambertMaterial.clone omits custom shader defines.
        if (mat.defines) material.defines = { ...mat.defines }
        material.onBeforeCompile = mat.onBeforeCompile
        material.side = T.DoubleSide
        material.vertexColors = true
        shadowBothSides(material)
        // Sloping glass panels use a double-sided mesh. Share the
        // changing sky and light settings with the rectangular glazing.
        if (mat === light) material.color = light.color
        if (mat === glass || mat === darkGlass) {
          material.emissive = mat.emissive
          Object.defineProperty(material, 'emissiveIntensity', { get: () => mat.emissiveIntensity })
        }
        materials.set(mat.id, material)
      }
      const mesh = new T.Mesh(geometry, materials.get(mat.id))
      mesh.castShadow = !mat.userData.skipShadow
      mesh.receiveShadow = true
      if (preview) mesh.userData.existing = preview
      if (shell) mesh.userData.shell = shell
      scene.add(mesh)
    }
    surfaces.clear()
  }
  function sign(text, bg = '#18324c', fg = '#fff8de', ratio = 6) {
    return new T.MeshLambertMaterial({
      map: paint(1024, Math.round(1024 / ratio), (g, w, h) => {
        if (bg) {
          g.fillStyle = bg
          g.fillRect(0, 0, w, h)
        }
        g.fillStyle = fg
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = '600 ' + Math.round(h * 0.7) + 'px sans-serif'
        g.fillText(text, w / 2, h * 0.52, w * 0.97)
      }),
      alphaTest: 0.29,
    })
  }
  return {
    shape,
    register(type, geometry) {
      shapes[type] = geometry
    },
    beam,
    poly,
    flush,
    simple,
    coated,
    galleryFloor: galleryFloor(),
    leaves,
    light,
    glass,
    darkGlass,
    rose,
    masonry,
    buffBrick,
    fieldstone,
    rubble,
    sign,
    wave,
  }
}
