import * as T from 'three'
import {
  surface as ground,
  PI,
  TAU,
  clamp,
  buildings,
  inside,
  trees,
  lamps,
  random,
  dist,
} from './campus.js'
import { paint, makeArt, terrain } from './art.js'
import { architecture } from './buildings.js'
import { garden } from './garden.js'
import { clouds, meadow } from './atmosphere.js'
import { avatar } from './avatar.js'

export const tours = [
  ['Student Center', [43, 15, -3], [-5, 8, 1]],
  ['Clock tower', [40, 14, 4], [13, 6, 30]],
  ['Selig Auditorium', [13, 10, 8], [37, 6, -15]],
  ['Academic campus', [159, 1, 42], [123, -5, 78]],
]
const lights = {
  Day: ['#1887eb', '#ffefd5', '#fff1ce', '#fff9f4', '#dfc2a7', 2.02, 1.92, [38, 48, 28]],
  Sunset: ['#696ebf', '#ffac68', '#ffa455', '#ffc8bd', '#a999b2', 2.45, 1.34, [52, 19, -22]],
  Night: ['#0b1641', '#655e8f', '#94afff', '#7986ce', '#656e95', 0.58, 1.02, [40, 53, 40]],
}
export function createView(canvas, opts) {
  const low = matchMedia('(pointer:coarse)').matches
  const context = canvas.getContext('webgl2', {
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  if (!context) throw new Error('WebGL 2 is unavailable')
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true, alpha: false })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.045, 570)
  const sun = new T.DirectionalLight(),
    ambient = new T.HemisphereLight()
  scene.add(sun, sun.target, ambient)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(low ? 1536 : 3072)
  Object.assign(sun.shadow.camera, { near: 0.5, far: 199, left: -72, right: 72, top: 72, bottom: -72 })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = -0.00018
  sun.shadow.normalBias = 0.035
  const skyMat = new T.ShaderMaterial({
    uniforms: {
      cloudMap: { value: clouds() },
      cloudTint: { value: new T.Color() },
      clock: { value: 0 },
      upper: { value: new T.Color() },
      lower: { value: new T.Color() },
      dir: { value: sun.position.clone() },
    },
    vertexShader:
      'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 lower,upper,dir,cloudTint;uniform sampler2D cloudMap;uniform float clock;varying vec3 v;
  void main(){
   vec3 p=normalize(v);
   float s=max(0.,dot(p,normalize(dir)));
   vec3 col=mix(lower,upper,pow(clamp(p.y*1.6,0.,1.),.58));
   vec2 uv=p.xz/(max(.02,p.y)+.03)*vec2(.132,.107)+vec2(.00085*clock,0.);
   float noise=texture2D(cloudMap,uv).r;
   float dense=smoothstep(.59,.82,noise)*smoothstep(.045,.21,p.y);
   col=mix(col,cloudTint*(.82+noise*.21),dense*.88);
   col+=vec3(1.,.81,.56)*(.46*pow(s,9.)+2.*pow(s,370.)+smoothstep(.99945,.9996,s));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`,
    side: T.BackSide,
    depthWrite: false,
  })
  const sky = new T.Mesh(new T.SphereGeometry(460, 32, 18), skyMat)
  sky.renderOrder = -1
  scene.add(sky)
  const randomSky = random(51)
  const starsGeo = new T.BufferGeometry()
  const coords = []
  for (let i = 0; i < 1850; i++) {
    const a = randomSky() * TAU,
      b = (randomSky() * PI) / 2
    coords.push(350 * Math.cos(a) * Math.cos(b), 350 * Math.sin(b), 350 * Math.sin(a) * Math.cos(b))
  }
  starsGeo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const stars = new T.Points(
    starsGeo,
    new T.PointsMaterial({ size: 1.5, sizeAttenuation: false, fog: false }),
  )
  scene.add(stars)
  const art = makeArt(scene)
  meadow(scene, terrain(scene, low), low)
  architecture(art)
  const glow = garden(art)
  const player = avatar()
  scene.add(player.root)
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1.54, 1.11),
    new T.MeshBasicMaterial({
      map: paint(64, 64, (g) => {
        const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32)
        fill.addColorStop(0, '#151422b0')
        fill.addColorStop(1, '#15142200')
        g.fillStyle = fill
        g.fillRect(0, 0, 64, 64)
      }),
      depthWrite: false,
      transparent: true,
    }),
  )
  shadow.rotation.x = -PI / 2
  scene.add(shadow)
  const beads = new T.InstancedMesh(
    new T.CylinderGeometry(0.12, 0.12, 0.075, 12),
    new T.MeshBasicMaterial({ color: '#ffbb29' }),
    320,
  )
  beads.count = 0
  beads.frustumCulled = false
  scene.add(beads)
  const marker = new T.Mesh(new T.OctahedronGeometry(0.41), new T.MeshBasicMaterial({ color: '#ffbb29' }))
  marker.visible = false
  scene.add(marker)
  function route(line) {
    beads.count = 0
    marker.visible = line.length > 1
    if (!marker.visible) return
    const end = line[line.length - 1]
    marker.position.set(end.x, ground(end.x, end.z) + 2.55, end.z)
    const m = new T.Matrix4()
    let t = 0.35
    for (let j = 1; j < line.length; j++) {
      const a = line[j - 1],
        b = line[j],
        len = dist(a, b)
      while (t < len && beads.count < 320) {
        const x = a.x + ((b.x - a.x) * t) / len,
          z = a.z + ((b.z - a.z) * t) / len
        beads.setMatrixAt(beads.count++, m.makeTranslation(x, ground(x, z) + 0.085, z))
        t += 0.92
      }
      t -= len
    }
    beads.instanceMatrix.needsUpdate = true
  }
  let quality = low ? 1.22 : 1.68
  function resize() {
    camera.aspect = innerWidth / innerHeight
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, quality, Math.sqrt(3400000 / (innerWidth * innerHeight))),
    )
    renderer.setSize(innerWidth, innerHeight, false)
  }
  resize()
  let lastX = Infinity,
    lastZ = Infinity
  function lighting() {
    const [up, down, direct, hemi, bounce, power, fill, dir] = lights[opts.light]
    skyMat.uniforms.upper.value.set(up)
    skyMat.uniforms.lower.value.set(down)
    skyMat.uniforms.dir.value.set(...dir)
    scene.fog = new T.FogExp2(down, opts.light === 'Night' ? 0.007 : 0.0052)
    ambient.color.set(hemi)
    ambient.groundColor.set(bounce)
    ambient.intensity = fill
    sun.color.set(direct)
    sun.intensity = power
    stars.visible = opts.light === 'Night'
    skyMat.uniforms.cloudTint.value.set(
      opts.light === 'Day' ? '#fff9ee' : opts.light === 'Sunset' ? '#ffbc96' : '#30335d',
    )
    glow.opacity = stars.visible ? 0.89 : opts.light === 'Sunset' ? 0.4 : 0
    art.glass.emissive.set(stars.visible ? '#ffd383' : opts.light === 'Sunset' ? '#ea9b4e' : '#1c303d')
    art.glass.emissiveIntensity = stars.visible ? 0.82 : opts.light === 'Sunset' ? 0.37 : 0.48
    lastX = Infinity
  }
  lighting()
  let zoom = 6,
    frames = 0,
    cost = 0,
    cameraY = 0
  const target = new T.Vector3(),
    desired = new T.Vector3(),
    aim = new T.Vector3()
  function render(state, dt, time) {
    const { p, mode, tour } = state
    const playing = mode === 'play',
      editing = mode === 'avatar'
    const aspect = camera.aspect,
      small = aspect < 0.86
    player.root.visible = shadow.visible = playing || editing
    const { x, z } = p,
      y = ground(x, z)
    player.root.position.set(x, y + p.jump, z)
    player.root.rotation.y = editing ? state.rotation : p.face
    player.animate(dt, time, playing ? p.speed : 0, p.jump > 0.01, opts.reduced)
    shadow.position.set(x, y + 0.041, z)
    shadow.rotation.set(
      -PI / 2 - Math.atan((ground(x, z + 0.15) - ground(x, z - 0.15)) / 0.3),
      Math.atan((ground(x + 0.15, z) - ground(x - 0.15, z)) / 0.3),
      0,
    )
    shadow.material.opacity = 1 - p.jump * 0.44
    if (!opts.reduced) {
      marker.rotation.y = time * 2
      skyMat.uniforms.clock.value = time
    }
    camera.fov = playing
      ? (small ? 73 : 68) + (opts.reduced ? 0 : Math.max(0, p.speed - 4) * 0.92)
      : editing
        ? 39
        : small
          ? 65
          : 49
    camera.updateProjectionMatrix()
    if (playing) {
      const yaw = p.yaw,
        angle = p.pitch
      cameraY =
        Math.abs(y - cameraY) > 1 || opts.reduced ? y : cameraY + (y - cameraY) * (1 - Math.exp(-dt * 20))
      target.set(x, cameraY + 1.27 + p.jump * 0.68, z)
      const delta = aim.set(
        -Math.sin(yaw) * Math.cos(angle),
        Math.sin(angle),
        -Math.cos(yaw) * Math.cos(angle),
      )
      let length = state.zoom
      for (let i = 0.26; i <= length + 0.22; i += 0.13) {
        desired.copy(target).addScaledVector(delta, i)
        const { x: X, y: Y, z: Z } = desired
        if (
          Y < ground(X, Z) + 0.28 ||
          buildings.some((b) => Y < b.y + b.h + 0.5 && inside(b, X, Z, 0.19)) ||
          trees.some(
            ([a, b, h]) =>
              Math.abs(a - X) < h &&
              Math.abs(b - Z) < h &&
              Y < ground(a, b) + h * 1.2 &&
              Math.hypot(a - X, b - Z) < (Y > ground(a, b) + h * 0.47 ? h * 0.4 : 0.29),
          ) ||
          lamps.some(
            ([a, b, , flag]) =>
              Math.abs(a - X) < 1.4 &&
              Math.abs(b - Z) < 1.4 &&
              Y < ground(a, b) + 5 &&
              Math.hypot(a - X, b - Z) < (flag && Y > ground(a, b) + 1.65 ? 0.8 : 0.22),
          )
        ) {
          length = Math.max(0.17, i - 0.23)
          break
        }
      }
      zoom = Math.min(length, zoom + dt * 7)
      if (zoom < 1.24) player.root.visible = false
      camera.position.copy(target).addScaledVector(delta, zoom)
      camera.rotation.set(-angle + 0.119, yaw + PI, 0, 'YXZ')
    } else if (editing) {
      player.root.position.set(15, 0, 0)
      shadow.position.set(15, 0.045, 0)
      shadow.rotation.set(-PI / 2, 0, 0)
      camera.position.set(15, 1.56, small ? (innerHeight < 749 ? 7.75 : 6.85) : 4.6)
      camera.lookAt(15 + (small ? 0 : 0.64 * aspect), small ? (innerHeight < 749 ? -0.66 : -0.25) : 1.02, 0)
    } else {
      const [, from, to] = tours[tour]
      const phase = opts.reduced ? 0 : Math.sin(time * 0.123)
      camera.position.set(...from)
      target.set(...to)
      camera.position.z += phase * 2.15
      camera.position.y += phase * 0.58
      if (small) camera.position.y += 3
      camera.lookAt(target)
      camera.rotateY(small ? 0 : Math.min(0.31, 0.157 * aspect))
      if (small) camera.rotateX(0.14)
    }
    sky.position.copy(camera.position)
    stars.position.copy(camera.position)
    const sx = playing ? x : editing ? 12 : tours[tour][2][0],
      sz = playing ? z : editing ? 0 : tours[tour][2][2]
    if (Math.hypot(sx - lastX, sz - lastZ) > 26) {
      sun.target.position.set(sx, 0, sz)
      sun.position.copy(sun.target.position).addScaledVector(skyMat.uniforms.dir.value, 1.4)
      renderer.shadowMap.needsUpdate = true
      lastX = sx
      lastZ = sz
    }
    // Static light bake excludes the moving character. Use a soft contact shadow at runtime.
    if (renderer.shadowMap.needsUpdate) player.root.traverse((o) => (o.castShadow = false))
    renderer.render(scene, camera)
    if (dt < 0.15 && dt > 0) {
      frames++
      cost += dt
      if (frames === 90) {
        if (cost > 3.3 && quality > 0.82) {
          quality = Math.max(0.8, quality * 0.78)
          resize()
        }
        frames = cost = 0
      }
    }
  }
  return { render, route, lighting, resize, customize: player.customize }
}
