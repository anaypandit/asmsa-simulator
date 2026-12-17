import { fieldstoneTexture, rubbleTexture } from './fieldstone.js'
import { glazing } from './glass.js'
import { reflectionMap } from './reflections.js'
import * as T from 'three'
import { random } from './campus.js'
import { paint } from './paint.js'
export { paint, plot, circle, stroke } from './paint.js'
export { terrain } from './paving.js'

// Texture coordinates come from the building frame in metres. The running
// bond stays aligned across adjacent walls and around window recesses.
function brickTexture(rnd, varied = false) {
  const tex = paint(768, 768, (g, w) => {
    g.fillStyle = varied ? '#c5bbab' : '#d5d1c6'
    g.fillRect(0, 0, w, w)
    for (let i = 0; i < 48; i++) {
      for (let j = -1; j < 16; j++) {
        const x = (j + (i % 2) * 0.5) * 48,
          y = i * 16
        const n = varied ? (rnd() < 0.18 ? 169 + rnd() * 41 : 214 + rnd() * 41) : 224 + rnd() * 30
        g.fillStyle = varied ? 'rgba(68,45,28,.26)' : 'rgba(60,49,38,.24)'
        g.fillRect(x, y + 0.75, 46.5, 14.4)
        g.fillStyle =
          'rgb(' + n + ',' + (n - rnd() * (varied ? 14 : 6)) + ',' + (n - rnd() * (varied ? 17 : 11)) + ')'
        g.fillRect(x + 0.45, y, 45.96, 13.92)
        if (varied) {
          for (let t = 0; t < 6; t++) {
            g.fillStyle = rnd() < 0.5 ? 'rgba(255,244,232,.12)' : 'rgba(76,61,45,.093)'
            g.fillRect(x + 0.9 + rnd() * 33, y + 1 + rnd() * 10, 3 + rnd() * 9, 1 + rnd() * 2.6)
          }
        }
        g.fillStyle = 'rgba(255,255,255,.45)'
        g.fillRect(x + 1, y, 45, 0.87)
        g.fillStyle = 'rgba(97,77,53,.23)'
        g.fillRect(x + 1, y + 13.14, 45, 0.75)
      }
    }
    const data = g.getImageData(0, 0, w, w)
    for (let i = 0; i < data.data.length; i += 4) {
      const shift = (rnd() + rnd() - 1) * 24
      for (let j = 0; j < 3; j++) data.data[i + j] += shift
    }
    g.putImageData(data, 0, 0)
  })
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  return tex
}
export function makeArt(scene, baking = false) {
  const batch = new Map(),
    surfaces = new Map()
  const simple = new T.MeshLambertMaterial()
  const leaves = new T.MeshLambertMaterial({ flatShading: true })
  const light = new T.MeshBasicMaterial()
  const env = baking ? null : reflectionMap()
  const glass = glazing(env),
    darkGlass = glazing(env, true)
  const masonry = new T.MeshLambertMaterial({ map: brickTexture(random(34)) })
  masonry.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <uv_vertex>',
      `
    #include <uv_vertex>
    #ifdef USE_INSTANCING
     vec3 bricks=(instanceMatrix*vec4(position,1.)).xyz;
     vec3 face=normalize(mat3(instanceMatrix)*normal);
    #else
     vec3 bricks=position;
     vec3 face=normal;
    #endif
    vMapUv=vec2(dot(bricks.xz,vec2(face.z,-face.x)),bricks.y)/vec2(3.2512,3.2512);`,
    )
  }
  // The Student Center plinth has a much more varied brick mix than
  // the pale upper floors. Keep the same bond and size at the joins.
  const buffBrick = new T.MeshLambertMaterial({ map: brickTexture(random(398), true) })
  buffBrick.onBeforeCompile = masonry.onBeforeCompile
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
      diffuseColor.rgb*=1.+.161*cos(angle)*show;
    `,
      )
  }
  const shapes = {
    box: new T.BoxGeometry(),
    ball: new T.DodecahedronGeometry(0.5, 0),
    bud: new T.IcosahedronGeometry(0.5, 0),
    crown: new T.IcosahedronGeometry(0.5, 1),
    cone: new T.ConeGeometry(0.5, 1, 8),
    cyl: new T.CylinderGeometry(0.5, 0.5, 1, 12),
    trunk: new T.CylinderGeometry(0.29, 0.5, 1, 7),
    disk: new T.CircleGeometry(0.5, 56),
    plane: new T.PlaneGeometry(),
  }
  const dummy = new T.Object3D(),
    delta = new T.Vector3(),
    up = new T.Vector3(0, 1, 0)
  function instance(type, color, material) {
    dummy.updateMatrix()
    const key = type + material.id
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
    instance(type, color, material)
  }
  const materials = new Map()
  function poly(points, color, mat = simple) {
    if (!surfaces.has(mat.id)) surfaces.set(mat.id, { positions: [], colors: [], mat })
    const { positions, colors } = surfaces.get(mat.id)
    const { r, g, b } = new T.Color(color)
    for (let i = 2; i < points.length; i++) {
      positions.push(...points[0], ...points[i - 1], ...points[i])
      colors.push(r, g, b, r, g, b, r, g, b)
    }
  }
  function flush(preview = null) {
    for (const { geo, mat, items } of batch.values()) {
      const mesh = new T.InstancedMesh(geo, mat, items.length)
      items.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, color)
      })
      mesh.castShadow = !mat.isMeshBasicMaterial && !mat.userData.skipShadow
      mesh.receiveShadow = !mat.isMeshBasicMaterial
      if (preview) mesh.userData.existing = preview
      scene.add(mesh)
    }
    batch.clear()
    for (const { positions, colors, mat } of surfaces.values()) {
      const geometry = new T.BufferGeometry()
      geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
      geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
      geometry.setAttribute('uv', new T.BufferAttribute(new Float32Array((positions.length / 3) * 2), 2))
      geometry.computeVertexNormals()
      if (!materials.has(mat.id)) {
        const material = mat.clone()
        material.onBeforeCompile = mat.onBeforeCompile
        material.side = T.DoubleSide
        material.vertexColors = true
        // Sloping glass panels use a double-sided mesh. Share the
        // changing sky and light settings with the rectangular glazing.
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
    beam,
    poly,
    flush,
    simple,
    leaves,
    light,
    glass,
    darkGlass,
    masonry,
    buffBrick,
    fieldstone,
    rubble,
    sign,
    wave,
  }
}
