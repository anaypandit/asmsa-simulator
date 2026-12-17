import { setViewpoint } from './viewpoints.js'
import { createComparison } from './scan.js'
import { solarPosition } from './sun.js'
import { evening } from './illumination.js'
import * as T from 'three'
import { surface as ground, PI, TAU, random, dist } from './campus.js'
import { cameraDistance, cameraRay } from './camera.js'
import { paint, makeArt, terrain } from './art.js'
import { architecture } from './buildings.js'
import { courtFlags } from './flags.js'
import { garden } from './garden.js'
import { clouds, meadow } from './atmosphere.js'
import { createWalkers } from './walkers.js'
import { avatar } from './avatar.js'

export const tours = [
  ['Student Center', [43, 15, -3], [-5, 8, 1]],
  ['Clock tower', [40, 14, 4], [13, 6, 30]],
  ['Selig Auditorium', [13, 10, 8], [37, 6, -15]],
  ['Academic campus', [159, 1, 42], [123, -5, 78]],
]
const lights = {
  Day: ['#217cd1', '#e7eced', '#ffedd1', '#e3efff', '#f1d1b5', 2.56, 1.82, [41, 48, 22]],
  Sunset: ['#696ebf', '#ffac68', '#ffa455', '#ffc8bd', '#a999b2', 2.45, 1.34, [52, 19, -22]],
  Night: ['#0b1641', '#655e8f', '#94afff', '#7986ce', '#656e95', 0.58, 1.02, [40, 53, 40]],
}
export function createView(canvas, opts, prepare = null) {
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
    camera = new T.PerspectiveCamera(60, 1, 0.071, 3300)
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
      moon: { value: 0 },
    },
    vertexShader:
      'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 lower,upper,dir,cloudTint;uniform sampler2D cloudMap;uniform float clock,moon;varying vec3 v;
  void main(){
   vec3 p=normalize(v);
   float s=max(0.,dot(p,normalize(dir)));
   vec3 col=mix(lower,upper,pow(clamp(p.y*1.6,0.,1.),.58));
   vec2 uv=p.xz/(max(.02,p.y)+.03)*vec2(.132,.107)+vec2(.00085*clock,0.);
   float noise=texture2D(cloudMap,uv).r;
   float dense=smoothstep(.59,.82,noise)*smoothstep(.045,.21,p.y);
   col=mix(col,cloudTint*(.82+noise*.21),dense*.88);
   vec3 sunlight=vec3(1.,.81,.56)*(.46*pow(s,9.)+2.*pow(s,370.)+smoothstep(.99945,.9996,s));
   vec3 moonlight=vec3(.79,.88,1.)*(.05*pow(s,28.)+.19*pow(s,530.)+.84*smoothstep(.99971,.9998,s));
   col+=mix(sunlight,moonlight,moon);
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
    new T.PointsMaterial({ depthWrite: false, size: 1.5, sizeAttenuation: false, fog: false }),
  )
  stars.renderOrder = -0.5
  scene.add(stars)
  const art = makeArt(scene, !!prepare)
  meadow(scene, terrain(scene, low), low)
  const tickClock = architecture(art)
  const flags = courtFlags(scene, art)
  garden(art, low)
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
  const animateWalkers = createWalkers(scene, shadow.material)
  const beads = new T.InstancedMesh(
    new T.CylinderGeometry(0.12, 0.12, 0.075, 12),
    new T.MeshBasicMaterial({ color: '#ffbb29' }),
    680,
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
      while (t < len && beads.count < 680) {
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
    const w = canvas.clientWidth || innerWidth,
      h = canvas.clientHeight || innerHeight
    camera.aspect = w / h
    renderer.setPixelRatio(Math.min(devicePixelRatio, quality, Math.sqrt(3400000 / (w * h))))
    renderer.setSize(w, h, false)
  }
  resize()
  let lastX = Infinity,
    lastZ = Infinity
  const glow = evening(scene, low || context.getParameter(context.MAX_3D_TEXTURE_SIZE) < 480)
  let currentLight = 'Day',
    clockMinute = -1
  let profile
  function lighting(now = new Date(), setting = opts.light) {
    profile = setting
    const local = setting === 'Local'
    const sunPosition = local && solarPosition(now)
    currentLight = local
      ? sunPosition.elevation < -6
        ? 'Night'
        : sunPosition.elevation < 12
          ? 'Sunset'
          : 'Day'
      : setting
    const [up, down, direct, hemi, bounce, power, fill, dir] = lights[currentLight]
    skyMat.uniforms.upper.value.set(up)
    skyMat.uniforms.lower.value.set(down)
    const direction = skyMat.uniforms.dir.value
    direction.set(...dir)
    if (local && currentLight !== 'Night') {
      direction.set(...sunPosition.dir)
      direction.y = Math.max(0.037, direction.y)
      direction.setLength(66)
    }
    scene.fog = new T.FogExp2(down, currentLight === 'Night' ? 0.00232 : 0.00104)
    ambient.color.set(hemi)
    ambient.groundColor.set(bounce)
    ambient.intensity = fill
    sun.color.set(direct)
    sun.intensity = power
    if (local && currentLight === 'Sunset')
      sun.intensity *= 0.22 + 0.78 * T.MathUtils.smoothstep(sunPosition.elevation, -6, 9)
    stars.visible = currentLight === 'Night'
    skyMat.uniforms.cloudTint.value.set(
      currentLight === 'Day' ? '#fff9ee' : currentLight === 'Sunset' ? '#ffbc96' : '#30335d',
    )
    skyMat.uniforms.moon.value = stars.visible ? 1 : 0
    glow(stars.visible ? 1 : currentLight === 'Sunset' ? 0.31 : 0)
    art.light.color.set(stars.visible ? '#fffaf3' : currentLight === 'Sunset' ? '#fff2de' : '#c5c4c3')
    art.glass.emissive.set(stars.visible ? '#ffd383' : currentLight === 'Sunset' ? '#ea9b4e' : '#1c303d')
    art.glass.emissiveIntensity = stars.visible ? 0.82 : currentLight === 'Sunset' ? 0.37 : 0.48
    art.darkGlass.emissive.copy(art.glass.emissive)
    art.darkGlass.emissiveIntensity = art.glass.emissiveIntensity
    lastX = Infinity
  }
  lighting()
  if (prepare) {
    tickClock(new Date('2026-06-21T15:10:00Z'))
    player.root.visible = shadow.visible = false
    return prepare({ renderer, scene, sun, sky })
  }
  let compare
  let zoom = 6,
    frames = 0,
    cost = 0,
    cameraY = 0
  const target = new T.Vector3(),
    aim = new T.Vector3()
  function render(state, dt, time) {
    const minute = Math.floor(Date.now() / 60000)
    const shot = state.mode === 'photo' ? state.photo : null
    const light = shot ? state.photoLight : opts.light
    if (clockMinute !== minute || light !== profile) {
      const now = new Date()
      tickClock(now)
      if (light !== profile || light === 'Local') lighting(now, light)
      clockMinute = minute
    }
    if (!shot && camera.view?.enabled) {
      camera.clearViewOffset()
      camera.aspect = (canvas.clientWidth || innerWidth) / (canvas.clientHeight || innerHeight)
    }
    beads.visible = !shot
    marker.visible = !shot && beads.count > 0
    const { p, mode, tour } = state
    const air = mode === 'aerial',
      playing = mode === 'play',
      editing = mode === 'avatar'
    const aspect = camera.aspect,
      small = aspect < 0.86
    const firstPerson = playing && opts.eye
    player.root.visible = shadow.visible = (playing && !firstPerson) || editing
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
      flags(time)
      marker.rotation.y = time * 2
      skyMat.uniforms.clock.value = time
    }
    // Change focal length in first person without displacing the eye point.
    camera.fov = air
      ? state.lens.fov
      : firstPerson
        ? T.MathUtils.radToDeg(
            2 * Math.atan(Math.tan(T.MathUtils.degToRad(small ? 40 : 36)) / state.lensZoom),
          )
        : playing
          ? (small ? 73 : 68) + (opts.reduced ? 0 : Math.max(0, p.speed - 4) * 0.92)
          : editing
            ? 39
            : small
              ? 65
              : 49
    if (shot) setViewpoint(camera, shot, state.photoCrop)
    else camera.updateProjectionMatrix()
    if (shot) {
      const [x, , z, yaw] = shot.pose
      target.set(x + Math.sin(yaw) * 30, 0, z + Math.cos(yaw) * 30)
    } else if (air) {
      const l = state.lens
      camera.position.set(l.x, l.y, l.z)
      camera.rotation.set(-l.pitch, l.yaw + PI, 0, 'YXZ')
      if (
        (state.measuring ? !state.rulerModel : state.compare && state.split === 0) &&
        document.readyState !== 'loading'
      ) {
        // Full-screen scan has no visible model. Avoid drawing the campus
        // and its shadow map underneath it while taking a measurement.
        camera.updateMatrixWorld()
        compare ??= createComparison()
        compare(renderer, camera, 0)
        return
      }
    } else if (playing) {
      const yaw = p.yaw,
        angle = p.pitch
      cameraY =
        Math.abs(y - cameraY) > 1 || opts.reduced || p.jump > 0
          ? y
          : cameraY + (y - cameraY) * (1 - Math.exp(-dt * 20))
      if (firstPerson) {
        camera.position.set(x, cameraY + 1.62 + p.jump, z)
        camera.rotation.set(-angle + 0.095, yaw + PI, 0, 'YXZ')
      } else {
        target.set(x, cameraY + 1.27 + p.jump * 0.68, z)
        // Look up independently once the boom approaches the lawn, so
        // taller facades can be viewed without driving the camera underground.
        const boom = Math.max(-0.65 / state.zoom, angle)
        const delta = cameraRay(yaw, boom, aim)
        const length = cameraDistance(target, delta, state.zoom)
        zoom = Math.min(length, zoom + dt * 7)
        if (zoom < 1.24) player.root.visible = shadow.visible = false
        camera.position.copy(target).addScaledVector(delta, zoom)
        camera.rotation.set(-angle + 0.119 + Math.min(0.05, Math.max(0, -angle - 0.13)), yaw + PI, 0, 'YXZ')
      }
    } else if (editing) {
      const base = ground(15, 0)
      player.root.position.set(15, base, 0)
      shadow.position.set(15, base + 0.045, 0)
      shadow.rotation.set(-PI / 2, 0, 0)
      camera.position.set(15, base + 1.56, small ? (innerHeight < 749 ? 7.75 : 6.85) : 4.6)
      camera.lookAt(
        15 + (small ? 0 : 0.64 * aspect),
        base + (small ? (innerHeight < 749 ? -0.66 : -0.25) : 1.02),
        0,
      )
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
    scene.fog.density = (currentLight === 'Night' ? 0.00232 : 0.00104) * (air ? 0.75 : 1)
    animateWalkers(state, opts, camera.position, dt, currentLight)
    sky.position.copy(camera.position)
    stars.position.copy(camera.position)
    const sx = shot ? target.x : air ? 35 : playing ? x : editing ? 12 : tours[tour][2][0],
      sz = shot ? target.z : air ? 10 : playing ? z : editing ? 0 : tours[tour][2][2]
    if (sun.shadow.camera.right !== (air ? 183 : 72)) {
      const v = air ? 183 : 72
      Object.assign(sun.shadow.camera, { left: -v, right: v, top: v, bottom: -v, far: air ? 460 : 199 })
      sun.shadow.camera.updateProjectionMatrix()
      lastX = Infinity
    }
    if (Math.hypot(sx - lastX, sz - lastZ) > 26) {
      sun.target.position.set(sx, 0, sz)
      sun.position.copy(sun.target.position).addScaledVector(skyMat.uniforms.dir.value, air ? 3.5 : 1.4)
      renderer.shadowMap.needsUpdate = true
      lastX = sx
      lastZ = sz
    }
    // Static light bake excludes the moving character. Use a soft contact shadow at runtime.
    if (renderer.shadowMap.needsUpdate) player.root.traverse((o) => (o.castShadow = false))
    renderer.render(scene, camera)
    if (air && !state.measuring && state.compare && document.readyState !== 'loading') {
      compare ??= createComparison()
      compare(renderer, camera, state.split)
    }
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
  function resetCamera(p, distance) {
    cameraY = ground(p.x, p.z)
    zoom = distance
  }
  return { render, route, lighting, resize, resetCamera, customize: player.customize }
}
