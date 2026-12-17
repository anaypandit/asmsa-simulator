import { reflectionMap, reflectedScene } from './reflections.js'
import * as T from 'three'
import { random } from './campus.js'
import { paint } from './paint.js'
export { paint, plot, circle, stroke } from './paint.js'
export { terrain } from './paving.js'

// Texture coordinates come from the building frame in metres. The running
// bond stays aligned across adjacent walls and around window recesses.
function brickTexture(rnd) {
  const tex = paint(768, 768, (g, w) => {
    g.fillStyle = '#cdc9bf'
    g.fillRect(0, 0, w, w)
    for (let i = 0; i < 48; i++) {
      for (let j = -1; j < 16; j++) {
        const x = (j + (i % 2) * 0.5) * 48,
          y = i * 16
        const n = 224 + rnd() * 30
        g.fillStyle = 'rgba(60,49,38,.33)'
        g.fillRect(x, y + 0.75, 46.5, 14.4)
        g.fillStyle = 'rgb(' + n + ',' + (n - rnd() * 6) + ',' + (n - rnd() * 11) + ')'
        g.fillRect(x + 0.45, y, 45.96, 13.92)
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
function glazing(env, closed = false) {
  const glass = new T.MeshLambertMaterial({ emissive: 0x192a36, emissiveIntensity: 0.54 })
  glass.defines = closed ? { UNLIT_BLOCK: 1 } : {}
  glass.onBeforeCompile = (s) => {
    const vary = 'varying vec3 exteriorPoint; varying vec3 paneNormal; varying float paneSeed;\n'
    s.vertexShader =
      vary +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    #ifdef USE_INSTANCING
    exteriorPoint=(instanceMatrix*vec4(position,1.)).xyz;
    paneNormal=normalize(mat3(instanceMatrix)*normal);
    paneSeed=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.312,41.39,27.74)))*7762.33);
    #else
    exteriorPoint=position;paneNormal=normal;paneSeed=.5;
    #endif`,
      )
    s.fragmentShader =
      vary +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec3 sight=normalize(exteriorPoint-cameraPosition);
    vec3 ray=reflect(sight,normalize(paneNormal));
    float azimuth=ray.x*5.5+ray.z*6.7;
    float ridge=.11+.038*sin(azimuth)+.017*sin(3.2*azimuth)+.013*cos(12.*azimuth);
    float sky=smoothstep(ridge-.083,ridge+.083,ray.y);
    float sunlit=smoothstep(.04,.91,ray.y);
    float hue=fract(sin(dot(floor(exteriorPoint.xz*.6),vec2(111.1,93.7)))*315.2);
    float warp=sin(ray.z*6.6+ray.x*14.+ray.y*21.)+.15*cos(ray.y*77.+azimuth);
    float cloud=smoothstep(.48,.97,warp)*smoothstep(.24,.69,ray.y);
    vec3 blue=mix(vec3(.47,.66,.71),vec3(.063,.22,.42),sunlit);
    blue=mix(blue,vec3(.74,.76,.74),cloud*.28);
    vec3 reflection=mix(vec3(.026,.073,.067)*(1.+.16*warp),blue,sky);
    // Exterior reflection
    float blind=1.-.05*smoothstep(.5,.86,sin(exteriorPoint.y*64.));
    float atNight=smoothstep(.39,.76,emissive.r);
    float fresnel=pow(1.-abs(dot(sight,normalize(paneNormal))),3.);
    float variation=.66+.25*hue+.07*sin(exteriorPoint.y*1.35);
    outgoingLight*=variation*blind;
    outgoingLight=mix(outgoingLight,reflection*(1.-.93*atNight),.35+.18*sky+.29*fresnel);
    #ifdef UNLIT_BLOCK
      outgoingLight=mix(outgoingLight,reflection*.07+.004,atNight);
    #else
      float lit=paneSeed+.13*hue;
      vec3 indoor=mix(vec3(.084,.118,.155),vec3(1.25,1.10,.91),smoothstep(.25,.43,lit));
      outgoingLight*=mix(vec3(1.),indoor,atNight);
    #endif
    #include <opaque_fragment>`,
      )
    reflectedScene(s, env)
  }
  return glass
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
  function flush() {
    for (const { geo, mat, items } of batch.values()) {
      const mesh = new T.InstancedMesh(geo, mat, items.length)
      items.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix)
        mesh.setColorAt(i, color)
      })
      mesh.castShadow = !mat.isMeshBasicMaterial && !mat.userData.skipShadow
      mesh.receiveShadow = !mat.isMeshBasicMaterial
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
        materials.set(mat.id, material)
      }
      const mesh = new T.Mesh(geometry, materials.get(mat.id))
      mesh.castShadow = mesh.receiveShadow = true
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
  return { shape, beam, poly, flush, simple, leaves, light, glass, darkGlass, masonry, sign }
}
