import * as T from 'three'
import { PI, TAU, random, buildings, roads, paths, lots, trees, ground } from './campus.js'

export function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const t = new T.CanvasTexture(canvas)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}
export function stroke(g, line, color, width) {
  g.strokeStyle = color
  g.lineWidth = width
  g.beginPath()
  for (const p of line) g.lineTo(...p)
  g.stroke()
}
export function circle(g, x, y, r, color) {
  g.fillStyle = color
  g.beginPath()
  g.arc(x, y, r, 0, TAU)
  g.fill()
}
export function plot(g, x, z, a, w, d, color) {
  g.save()
  g.translate(x, z)
  g.rotate(-a)
  g.fillStyle = color
  g.fillRect(-w / 2, -d / 2, w, d)
  g.restore()
}
function blur(g, x, y, r, color) {
  const grad = g.createRadialGradient(x, y, 0, x, y, r)
  grad.addColorStop(0, color)
  grad.addColorStop(1, 'rgba(18,35,20,0)')
  circle(g, x, y, r, grad)
}
export function terrain(scene, low) {
  const rnd = random()
  const map = paint(low ? 2048 : 4096, low ? 2048 : 4096, (g, w) => {
    g.scale(w / 400, w / 400)
    g.translate(200, 200)
    g.fillStyle = '#94b858'
    g.fillRect(-200, -200, 400, 400)
    for (let i = 0; i < 4000; i++) {
      const x = rnd() * 400 - 200,
        z = rnd() * 400 - 200
      blur(g, x, z, 2 + rnd() * 12, rnd() < 0.5 ? '#ffef8923' : '#32664924')
    }
    for (let i = -200; i < 200; i += 6) {
      g.fillStyle = '#385a3510'
      g.fillRect(i, -200, 3, 400)
    }
    g.lineJoin = g.lineCap = 'round'
    for (const line of paths) {
      stroke(g, line, '#54694066', 2.65)
      stroke(g, line, '#d2c1a6', 2.42)
      stroke(g, line, '#efdfc6', 2.26)
    }
    // Concrete contraction joints and radial joints on the courtyard apron.
    for (const line of paths.slice(2)) {
      for (let j = 1; j < line.length; j++) {
        const [x, z] = line[j - 1],
          [a, b] = line[j]
        const theta = Math.atan2(b - z, a - x)
        for (let t = 1.4; t < Math.hypot(a - x, b - z) - 0.5; t += 2.85) {
          plot(g, x + Math.cos(theta) * t, z + Math.sin(theta) * t, -theta, 0.066, 2.25, '#715a3e54')
        }
      }
    }
    circle(g, 0, 0, 8.4, '#e0cdb3')
    circle(g, 0, 0, 6.15, '#c6a88e')
    circle(g, 0, 0, 5.91, '#e5d1b8')
    for (let n = 0; n < 32; n++) {
      const a = (n * TAU) / 32
      plot(g, Math.sin(a) * 7.1, Math.cos(a) * 7.1, a, 0.078, 2.3, '#9e7d577e')
    }
    plot(g, 122, 63, 0.16, 47, 12, '#ddc8ab')
    plot(g, -64, 0, 0, 36, 18, '#80a452')
    for (const [x, z, w, d, a] of lots) {
      plot(g, x, z, a, w, d, '#87898b')
      const rot = w < d
      g.save()
      g.translate(x, z)
      g.rotate(-a + (rot ? PI / 2 : 0))
      const span = rot ? d : w,
        deep = rot ? w : d
      for (let u = -span / 2 + 1; u < span / 2; u += 2.8)
        stroke(
          g,
          [
            [u, -deep / 2],
            [u, 4.8 - deep / 2],
          ],
          '#e9eee9',
          0.13,
        )
      g.restore()
    }
    for (const [i, line] of roads.entries()) {
      const width = i === 3 ? 5.2 : 7.3
      stroke(g, line, '#a7a491', width + 3.6)
      stroke(g, line, '#d9d4c5', width + 3.24)
      stroke(g, line, '#666d72', width)
      stroke(g, line, '#777e83', width - 0.32)
    }
    for (const line of roads.slice(0, 3)) {
      stroke(g, line, '#f5cc6b', 0.34)
      stroke(g, line, '#76777a', 0.13)
    }
    for (const [x, z, a] of [
      [43, 50, 0.38],
      [70, 36, 0.49],
      [146, 26, 1.71],
    ]) {
      g.save()
      g.translate(x, z)
      g.rotate(-a)
      for (let j = -3.3; j < 3.4; j += 1) plot(g, 0, j, 0, 3, 0.54, '#efece2')
      g.restore()
    }
    // Circular plaza in the gap between the two academic buildings.
    circle(g, 122, 62, 5.55, '#beaa95')
    circle(g, 122, 62, 5.18, '#edddc5')
    circle(g, 122, 62, 2.3, '#c2a68e')
    for (const [x, z, h] of trees) {
      blur(g, x, z, h * 0.84, '#1d3b2f77')
      circle(g, x, z, 0.79, '#76533b')
      blur(g, x, z, 1, '#362827bf')
    }
    for (const { x, z, w, d, a } of buildings) {
      for (let n = 14; n > 0; n--) plot(g, x, z, a, w + n * 0.39, d + n * 0.39, '#2924200c')
    }
  })
  const noise = paint(512, 512, (g, w) => {
    const data = g.createImageData(w, w)
    for (let j = 0; j < data.data.length; j += 4) {
      let n = 194 + rnd() * 60
      data.data.set([n, n, n, 255], j)
    }

    g.putImageData(data, 0, 0)
  })
  noise.colorSpace = T.NoColorSpace
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  const mat = new T.MeshLambertMaterial({ map })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.grain = { value: noise }
    shader.fragmentShader =
      'uniform sampler2D grain;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        '#include <map_fragment>\n diffuseColor.rgb *= texture2D(grain, vMapUv*35.).r * 1.14;',
      )
  }
  const geo = new T.PlaneGeometry(400, 400, 240, 240)
  geo.rotateX(-PI / 2)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)))
  geo.computeVertexNormals()
  const land = new T.Mesh(geo, mat)
  land.receiveShadow = true
  scene.add(land)
  return map.image
}

export function makeArt(scene) {
  const batch = new Map(),
    rnd = random(34)
  const simple = new T.MeshLambertMaterial(),
    leaves = new T.MeshLambertMaterial({ flatShading: true })
  const light = new T.MeshBasicMaterial(),
    glass = new T.MeshLambertMaterial({ emissive: 0x1c303d, emissiveIntensity: 0.6 })
  const brickMap = paint(512, 512, (g, w) => {
    g.fillStyle = '#dedad0'
    g.fillRect(0, 0, w, w)
    for (let i = 0; i < 32; i++)
      for (let j = -1; j < 12; j++) {
        const n = 224 + rnd() * 30
        g.fillStyle = 'rgb(' + n + ',' + n + ',' + n + ')'
        g.fillRect((j + (i % 2) * 0.5) * 64, 16 * i, 62.8, 14.5)
      }
  })
  brickMap.wrapS = brickMap.wrapT = T.RepeatWrapping
  // A procedural sky, ridgeline and blinds reflected in the glass.
  // World coordinates keep adjoining panes continuous while the camera orbits.
  glass.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 facadePosition; varying vec3 facadeNormal;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      facadePosition=(instanceMatrix*vec4(position,1.)).xyz;
      facadeNormal=normalize(mat3(instanceMatrix)*normal);`,
      )
    shader.fragmentShader =
      'varying vec3 facadePosition; varying vec3 facadeNormal;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 sight=normalize(facadePosition-cameraPosition);
      vec3 ray=reflect(sight,normalize(facadeNormal));
      float u=ray.x*13.0+ray.z*17.0;
      float ridge=.085+.032*sin(u)+.019*sin(4.*u)+.009*cos(16.*u);
      float sky=smoothstep(ridge-.006,ridge+.006,ray.y);
      float sunlit=smoothstep(.2,.7,ray.y);
      vec3 reflection=mix(vec3(.023,.089,.088),mix(vec3(.53,.78,.87),vec3(.12,.41,.65),sunlit),sky);
      float blinds=smoothstep(.55,.8,sin(facadePosition.y*48.));
      float pane=fract(sin(dot(floor(facadePosition.xz*.42),vec2(111.1,93.7)))*315.2);
      float atNight=smoothstep(.24,.62,emissive.r);
      outgoingLight=mix(outgoingLight,reflection,.25+.20*sky-.14*atNight)*(1.-.042*blinds);
      outgoingLight*=mix(1.,.13+.91*smoothstep(.35,.64,pane),atNight);
      #include <opaque_fragment>`,
      )
  }
  const masonry = new T.MeshLambertMaterial({ map: brickMap })
  masonry.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <uv_vertex>',
      `#include <uv_vertex>
    vec3 bricks=(instanceMatrix*vec4(position,1.)).xyz;
    vec3 face=normalize(mat3(instanceMatrix)*normal);
    vMapUv=vec2(dot(bricks.xz,vec2(face.z,-face.x)),bricks.y)/vec2(2.36,2.65);`,
    )
  }
  const shapes = {
    box: new T.BoxGeometry(),
    ball: new T.DodecahedronGeometry(0.5, 0),
    bud: new T.IcosahedronGeometry(0.5, 0),
    cone: new T.ConeGeometry(0.5, 1, 8),
    cyl: new T.CylinderGeometry(0.5, 0.5, 1, 12),
    disk: new T.CircleGeometry(0.5, 48),
    plane: new T.PlaneGeometry(),
  }
  const dummy = new T.Object3D()
  function shape(type, x, y, z, w, h, d, color, a = 0, mat = simple, pitch = 0, roll = 0) {
    dummy.position.set(x, y, z)
    dummy.rotation.set(pitch, a, roll, 'YXZ')
    dummy.scale.set(w, h, d)
    dummy.updateMatrix()
    const key = type + mat.id
    if (!batch.has(key)) batch.set(key, { geo: shapes[type], mat, items: [] })
    batch.get(key).items.push([dummy.matrix.clone(), new T.Color(color)])
  }
  function flush() {
    for (const { geo, mat, items } of batch.values()) {
      const mesh = new T.InstancedMesh(geo, mat, items.length)
      items.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m)
        mesh.setColorAt(i, c)
      })
      mesh.castShadow = !mat.isMeshBasicMaterial
      mesh.receiveShadow = true
      scene.add(mesh)
    }
    batch.clear()
  }
  function sign(text, bg = '#18324c', fg = '#fff8de', ratio = 6) {
    return new T.MeshBasicMaterial({
      map: paint(1024, Math.round(1024 / ratio), (g, w, h) => {
        g.fillStyle = bg
        g.fillRect(0, 0, w, h)
        g.fillStyle = fg
        g.textAlign = 'center'
        g.textBaseline = 'middle'
        g.font = 'bold ' + Math.round(h * 0.57) + 'px sans-serif'
        g.fillText(text, w / 2, h * 0.52, w * 0.91)
      }),
      transparent: true,
      alphaTest: 0.15,
    })
  }
  return { shape, flush, simple, leaves, light, glass, masonry, sign }
}
