import { datum } from './elevation.js'
import { academicEntrance, automaticOpening, alignThreshold, thresholdView } from './automatic-door.js'
import { academicAxis, local, world } from './layout.js'
import { outdoorLens, sceneScale } from './lens.js'
import { windowRooms } from './interior/window-rooms.js'
import { indoorView, outsideEye } from './interior/view.js'
import { showBuilding } from './interior/visibility.js'
import { destinationMarker } from './trail.js'
import { onFootRay } from './orbit.js'
import { setViewpoint, indoorEyeHeight } from './viewpoints.js'
import { createComparison } from './scan.js'
import { daylight } from './daylight.js'
import { dormantGrass } from './turf.js'
import { evening } from './illumination.js'
import * as T from 'three'
import { surface as ground, PI, TAU, random, dist, footing } from './campus.js'
import { cameraDistance, cameraRay, walkFov } from './camera.js'
import { paint, makeArt, terrain } from './art.js'
import { architecture } from './buildings.js'
import { courtFlags } from './flags.js'
import { garden } from './garden.js'
import { clearingDetail } from './understory.js'
import { clouds, meadow } from './atmosphere.js'
import { createWalkers } from './walkers.js'
import { avatar } from './avatar.js'
import { fitCharacter } from './character-camera.js'
import { shopFinish } from './shop-finish.js'
import { createDesign } from './design.js'
import { playerShadow } from './player-shadow.js'

import { tours } from './start.js'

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
    camera = new T.PerspectiveCamera(60, 1, 0.071, 3300),
    reflected = camera.clone()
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
      deck: { value: 0 },
      moon: { value: 0 },
      solar: { value: 1 },
    },
    vertexShader:
      'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 lower,upper,dir,cloudTint;uniform sampler2D cloudMap;uniform float clock,moon,solar,deck;varying vec3 v;
  void main(){
   vec3 p=normalize(v);
   float s=max(0.,dot(p,normalize(dir)));
   vec3 col=mix(lower,upper,pow(clamp(p.y*1.6,0.,1.),.58));
   // Two drifting layers with different apparent altitudes. Blend into
   // the horizon before projective stretching becomes distracting.
   vec2 drift=vec2(.00061,.00019)*clock;
   vec2 uv=p.xz/(max(.02,p.y)+.061)*vec2(.155,.132)+drift;
   vec2 turn=mat2(.77,.638,-.638,.77)*uv;
   float large=texture2D(cloudMap,uv).r;
   float mid=texture2D(cloudMap,turn*2.936-drift*.711).r;
   float fine=texture2D(cloudMap,uv*9.834+mid*.076).r;
   float thread=texture2D(cloudMap,turn*21.4+fine*.12).r;
   float n=large*.53+mid*.286+fine*.132+thread*.052;
   float horizon=smoothstep(.022,.167,p.y);
   float density=smoothstep(.545-.159*deck,.742-.188*deck,n)*horizon;
   float sheen=smoothstep(.28,.93,s);
   float high=smoothstep(.47,.807,mid*.39+fine*.36+thread*.25);
   col=mix(col,cloudTint,(.099+.113*deck)*high*horizon);
   vec3 shade=cloudTint*(.979-.203*deck-(.209+.126*deck)*smoothstep(.54,.827,n)
                      +(.103+.198*deck)*(fine-.47)+(.049+.097*deck)*thread+.128*sheen);
   col=mix(col,shade,density*.925);
   vec3 sunlight=vec3(1.,.81,.56)*(.46*pow(s,9.)+2.*pow(s,370.)+smoothstep(.99945,.9996,s));
   vec3 moonlight=vec3(.79,.88,1.)*(.05*pow(s,28.)+.19*pow(s,530.)+.84*smoothstep(.99971,.9998,s));
   col+=sunlight*solar+moonlight*moon;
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
    new T.PointsMaterial({
      depthWrite: false,
      size: 1.5,
      sizeAttenuation: false,
      fog: false,
      transparent: true,
    }),
  )
  stars.renderOrder = -0.5
  scene.add(stars)
  const art = makeArt(scene, !!prepare)
  const floor = terrain(scene, low)
  meadow(scene, floor.image, low)
  clearingDetail(scene, low)
  const tickClock = architecture(art)
  const flags = courtFlags(scene, art)
  garden(art, low)
  const player = avatar()
  const actorLight = prepare ? null : playerShadow(renderer, scene, player.root, low)
  const walkerShade = new T.MeshBasicMaterial({
    map: paint(64, 64, (g) => {
      const fill = g.createRadialGradient(32, 32, 0, 32, 32, 32)
      fill.addColorStop(0, '#151422b0')
      fill.addColorStop(1, '#15142200')
      g.fillStyle = fill
      g.fillRect(0, 0, 64, 64)
    }),
    depthWrite: false,
    transparent: true,
  })
  const animateWalkers = createWalkers(scene, walkerShade)
  const beads = new T.InstancedMesh(
    new T.CylinderGeometry(0.12, 0.12, 0.075, 12),
    new T.MeshBasicMaterial({ color: '#ffbb29' }),
    680,
  )
  beads.count = 0
  beads.frustumCulled = false
  scene.add(beads)
  const marker = destinationMarker(scene)
  function route(line) {
    beads.count = 0
    marker.setTarget(line.length > 1 ? line.at(-1) : null)
    if (line.length <= 1) return
    const m = new T.Matrix4()
    let t = 0.35
    for (let j = 1; j < line.length; j++) {
      const a = line[j - 1],
        b = line[j],
        len = dist(a, b)
      while (t < len && beads.count < 680) {
        const x = a.x + ((b.x - a.x) * t) / len,
          z = a.z + ((b.z - a.z) * t) / len
        beads.setMatrixAt(beads.count++, m.makeTranslation(x, footing(b, x, z) + 0.085, z))
        t += 0.92
      }
      t -= len
    }
    beads.instanceMatrix.needsUpdate = true
  }
  let quality = low ? 1.22 : 1.68
  function resize(photo = false) {
    const w = canvas.clientWidth || innerWidth,
      h = canvas.clientHeight || innerHeight
    camera.aspect = w / h
    renderer.setPixelRatio(sceneScale(w, h, devicePixelRatio, quality, low, photo))
    renderer.setSize(w, h, false)
  }
  resize()
  let lastX = Infinity,
    lastZ = Infinity
  const glow = evening(scene, low || context.getParameter(context.MAX_3D_TEXTURE_SIZE) < 480, actorLight)
  let environment
  let currentLight = 'Day',
    clockMinute = -1
  let fogDensity = 0.00104,
    profile,
    afternoonLight = false,
    overcastLight = false,
    exposureSettings
  function lighting(
    now = new Date(),
    setting = opts.light,
    afternoon = false,
    overcast = false,
    exposure,
    balance,
  ) {
    profile = setting
    afternoonLight = afternoon
    overcastLight = overcast
    exposureSettings = exposure
    const env = daylight(setting, now, afternoon, overcast, exposure, balance)
    environment = env
    art.coated.light(env)
    art.galleryFloor.light(env)
    tickClock(now, env.glow)
    currentLight = env.name
    const [up, down, direct, hemi, bounce, cloud, bulb, lit] = env.colors
    const sky = skyMat.uniforms
    sky.upper.value.copy(up)
    sky.lower.value.copy(down)
    sky.dir.value.copy(env.direction)
    sky.cloudTint.value.copy(cloud)
    sky.deck.value = setting === 'Cloudy' || overcast ? 1 : 0
    sky.moon.value = env.stars
    sky.solar.value = env.sun
    fogDensity = env.fog
    scene.fog = new T.FogExp2(down, fogDensity)
    ambient.color.copy(hemi)
    ambient.groundColor.copy(bounce)
    ambient.intensity = env.fill
    sun.color.copy(direct)
    sun.intensity = env.power
    stars.visible = env.stars > 0.005
    stars.material.opacity = env.stars
    glow(env.glow, env.overcast, dormantGrass(setting, now))
    art.light.color.copy(bulb)
    art.rose.color.setScalar(0.064 + 0.048 * env.glow)
    art.rose.emissive.copy(bulb)
    art.rose.emissiveIntensity = 0.052 + 0.61 * env.glow
    art.glass.emissive.copy(lit)
    art.glass.emissiveIntensity = env.intensity
    art.darkGlass.emissive.copy(art.glass.emissive)
    art.darkGlass.emissiveIntensity = art.glass.emissiveIntensity
    lastX = Infinity
  }
  lighting()
  if (prepare) {
    tickClock(new Date('2026-06-21T15:10:00Z'))
    player.root.visible = false
    return prepare({ renderer, scene, sun, sky })
  }
  const lens = outdoorLens(renderer, low)
  const throughGlass = windowRooms(renderer, scene, art.glass, low, art.masonry, () => environment)
  const [entryX, entryZ] = world(academicAxis, academicEntrance.x, academicEntrance.z)
  let entranceDrive, compare, interior, selectedShell, apronHidden
  const envelopes = scene.children.filter((m) => m.userData.shell)
  function switchShell(name, floor) {
    const hideApron = name === 'academic-building' && floor.base !== academicEntrance.base
    if (selectedShell === name && apronHidden === hideApron) return
    for (const mesh of envelopes) {
      const { shell } = mesh.userData
      mesh.visible = shell === 'academic-soffit' ? !hideApron : showBuilding(shell, name)
    }
    selectedShell = name
    apronHidden = hideApron
    if (!name) interior?.release()
    lastX = Infinity
  }
  const showPaint = shopFinish(envelopes)
  const designs = new Map()
  // Keep the preconstruction canopy in its own batches. A schematic
  // overlay temporarily opens just enough space to see the driveway.
  const existing = scene.children.filter((mesh) => mesh.userData.existing)
  let stairHold = 0,
    zoom = 6,
    frames = 0,
    cost = 0,
    cameraY = 0
  const up = new T.Vector3(0, 1, 0)
  const target = new T.Vector3(),
    aim = new T.Vector3()
  function render(state, dt, time) {
    const shot = state.mode === 'photo' ? state.photo : null
    const photoTime = shot && state.photoLight === 'Photo'
    // Interior exposures include electric lighting. Apply the sun and
    // clock at capture time without the exterior camera's compensation.
    const light =
      photoTime && shot.room
        ? 'Local'
        : shot
          ? state.photoLight
          : state.mode === 'aerial'
            ? state.airLight
            : opts.light
    const instant = photoTime ? Date.parse(shot.captured ?? shot.lightStudy) : Date.now()
    const minute = Math.floor(instant / 60000)
    const afternoon = light === 'Day' && (shot?.afternoon || false)
    const overcast = light === 'Dusk' && !!shot?.overcast
    const exposure = photoTime && !shot.room ? shot.exposure : undefined
    const changed =
      light !== profile ||
      afternoon !== afternoonLight ||
      overcast !== overcastLight ||
      exposure !== exposureSettings
    if (clockMinute !== minute || changed) {
      const now = new Date(instant)
      if (changed || light === 'Local' || photoTime)
        lighting(now, light, afternoon, overcast, exposure, photoTime && shot.balance)
      else tickClock(now)
      clockMinute = minute
    }
    if (!shot && camera.view?.enabled) {
      camera.clearViewOffset()
      camera.aspect = (canvas.clientWidth || innerWidth) / (canvas.clientHeight || innerHeight)
    }
    const { p, mode, tour } = state
    const indoors = shot?.room
      ? state.photoRoom
      : mode === 'title'
        ? state.titleRoom
        : mode === 'play' && state.indoor
    if (!indoors) switchShell(null)
    beads.visible = !indoors && (mode === 'play' || mode === 'aerial')
    marker.update(p, beads.visible, opts.reduced ? 0 : time * 2)
    const air = mode === 'aerial',
      playing = mode === 'play',
      editing = mode === 'avatar'
    const aspect = camera.aspect,
      small = aspect < 0.86
    const firstPerson = playing && opts.eye
    let approach,
      panels = 0
    if (
      playing &&
      !indoors &&
      (entranceDrive?.stroke || (Math.abs(p.x - entryX) < 6.4 && Math.abs(p.z - entryZ) < 6.4))
    ) {
      const [u, v] = local(academicAxis, p.x, p.z)
      const across = u - academicEntrance.x,
        depth = v - academicEntrance.z
      approach = thresholdView(across, depth, p.yaw - academicAxis.a, state.zoom, false)
      entranceDrive ??= {}
      panels = automaticOpening(entranceDrive, across, -depth, dt, opts.reduced)
    } else entranceDrive = null
    player.root.visible = !!((playing && !firstPerson && !indoors) || editing)
    const { x, z } = p,
      y = footing(p)
    player.root.position.set(x, y + p.jump, z)
    player.root.rotation.y = editing ? state.rotation : p.face
    let pose = null
    if ((playing && !indoors) || editing) {
      const c = Math.cos(p.face),
        s = Math.sin(p.face)
      const level = (u, v) => footing(p, x + c * u + s * v, z - s * u + c * v) - y
      pose = player.animate(
        time,
        playing ? p.gait : null,
        playing ? p.jump : 0,
        opts.reduced,
        playing ? level : undefined,
      )
    }
    flags(opts.reduced ? 0 : time, shot?.drapedFlags)
    if (!opts.reduced) skyMat.uniforms.clock.value = time
    // Change focal length in first person without displacing the eye point.
    camera.fov = air
      ? state.lens.fov
      : firstPerson
        ? walkFov(aspect, state.lensZoom)
        : playing
          ? (small ? 73 : 68) + (opts.reduced ? 0 : Math.max(0, p.speed - 4) * 0.92)
          : editing
            ? 39
            : small
              ? tour === 0
                ? 75
                : 65
              : (tours[tour]?.fov ?? 49)
    let studio
    if (editing) player.coverage.value = 1
    if (shot && !indoors) setViewpoint(camera, shot, state.photoCrop)
    else camera.updateProjectionMatrix()
    if (shot && !indoors) {
      // The long-lens views reach across the hill. Keep the shadow map
      // on the buildings used to solve the pose, including when cropped.
      const [sx, sz] = shot.shadows
      target.set(sx, 0, sz)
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
    } else if (indoors) {
      lens?.release()
      interior ??= indoorView(renderer, low, opts)
      const inner = interior.camera(
        indoors,
        dt,
        time,
        camera.aspect,
        environment,
        shot,
        state.photoCrop,
        mode === 'title' ? tours[tour].frame : null,
        // The film and the architect's photo have no capture clocks.
        photoTime || ((shot?.film || shot?.sheet) && light === 'Day') ? shot : null,
        minute,
      )
      switchShell(outsideEye(camera, inner, indoors), indoors.floor)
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
        const length = cameraDistance(target, delta, approach?.boom ?? state.zoom)
        // Once a rail or soffit has brought the camera in, hold the
        // eye position through the next turns. A momentary sight line
        // between posts shouldn't send the camera out and back again.
        if (p.seligLevel == null) stairHold = 0
        else if (length < 2.54) stairHold = 0.54
        else if (p.speed < 0.19) stairHold = Math.max(0, stairHold - dt)
        zoom = Math.min(length, stairHold > 0 ? 1.364 : zoom + dt * 7)
        // When a wall occupies the space behind the walker, bring the
        // camera to eye level. Avoid a close-up inside the backpack.
        const clearance = T.MathUtils.smoothstep(zoom, 1.38, 2.56)
        const shift = opts.reduced || zoom < 1.7 ? 1 : dt * 8.9
        const fade = player.coverage
        fade.value = zoom < 2.55 ? Math.max(0, fade.value - shift) : Math.min(1, fade.value + shift)
        if (!fade.value) player.root.visible = false
        camera.position.copy(target).addScaledVector(delta, zoom * clearance)
        camera.position.y += (0.35 + p.jump * 0.32) * (1 - clearance)
        camera.rotation.set(-angle + 0.119 + Math.min(0.05, Math.max(0, -angle - 0.13)), yaw + PI, 0, 'YXZ')
      }
      if (approach)
        alignThreshold(
          camera,
          approach,
          academicAxis.a,
          angle,
          academicEntrance.base - datum + indoorEyeHeight + p.jump,
          firstPerson ? state.lensZoom : 1,
        )
    } else if (editing) {
      const base = ground(15, 0)
      player.root.position.set(15, base, 0)
      studio = fitCharacter(camera, state, 15, base, 0)
    } else {
      const { from, to, lift, drop } = tours[tour]
      const phase = opts.reduced ? 0 : Math.sin(time * 0.123)
      camera.position.set(...from)
      target.set(...to)
      const opening = tour === 0
      const sway = opening ? 0.326 : 1
      camera.position.z += phase * 2.15 * sway
      camera.position.y += phase * 0.58 * sway
      if (small) camera.position.y += lift
      camera.lookAt(target)
      const turn = small ? 0 : Math.min(0.31, 0.157 * aspect)
      if (opening) {
        // A world-up turn preserves a level horizon on the first lawn
        // view. Rotating a tilted lens about its own Y would roll the tower.
        camera.rotateOnWorldAxis(up, turn)
      } else camera.rotateY(turn)
      // Frame the building above the bottom-aligned controls on phones.
      if (small) camera.rotateX(-drop)
    }
    const focus = air && state.lens.focus
    floor.focus(
      indoors
        ? camera.position
        : playing
          ? p
          : shot || editing
            ? camera.position
            : focus && focus.d < 36
              ? focus
              : null,
    )
    scene.fog.density = fogDensity * (air ? 0.75 : 1)
    animateWalkers(state, opts, camera.position, dt, currentLight, camera)
    sky.position.copy(camera.position)
    stars.position.copy(camera.position)
    // Small aerial details need the same shadow resolution as a walk.
    // Follow the orbit across the hill. Quantized extents keep the map
    // cached during small pans, rotation and gradual changes of scale.
    const sx = indoors
        ? camera.position.x
        : shot
          ? target.x
          : air
            ? focus.x
            : playing
              ? x
              : editing
                ? 12
                : tours[tour].to[0],
      sz = indoors
        ? camera.position.z
        : shot
          ? target.z
          : air
            ? focus.z
            : playing
              ? z
              : editing
                ? 0
                : tours[tour].to[2]
    const v =
      shot && !indoors
        ? shot.shadows[2]
        : !air || focus.d < 56
          ? 72
          : focus.d < 124
            ? 124
            : focus.d < 292
              ? 204
              : 356
    if (sun.shadow.camera.right !== v) {
      Object.assign(sun.shadow.camera, { left: -v, right: v, top: v, bottom: -v, far: 2 * v + 55 })
      sun.shadow.camera.updateProjectionMatrix()
      lastX = Infinity
    }
    if (Math.hypot(sx - lastX, sz - lastZ) > (air ? v * 0.21 : shot && !indoors ? 0 : 26)) {
      sun.target.position.set(sx, 0, sz)
      sun.position.copy(sun.target.position).addScaledVector(skyMat.uniforms.dir.value, (v + 20.4) / 66)
      renderer.shadowMap.needsUpdate = true
      lastX = sx
      lastZ = sz
    }
    actorLight?.update(pose, skyMat.uniforms.dir.value, skyMat.uniforms.solar.value)
    const project = air && !state.compare && !state.measuring ? state.planPreview : null
    showPaint(project?.code === 'woodshop')
    for (const mesh of existing) {
      const visible =
        project?.code !== mesh.userData.existing &&
        (!indoors ||
          (showBuilding(mesh.userData.shell, selectedShell) &&
            indoors.building.id !== mesh.userData.existing))
      if (mesh.visible !== visible) {
        mesh.visible = visible
        renderer.shadowMap.needsUpdate = true
      }
    }
    if (!indoors || interior.visibleOutside()) {
      throughGlass(camera, selectedShell, panels)
      if (indoors || !lens) renderer.render(scene, camera)
      else lens.draw(camera, environment, scene, studio ?? (photoTime ? shot : null))
    }
    if (indoors)
      interior.draw((eye) => {
        outsideEye(reflected, eye, indoors)
        // Keep the asymmetric crop through the glass while extending the
        // far plane to include the surrounding ridges.
        reflected.near = eye.near
        reflected.projectionMatrix.copy(eye.projectionMatrix)
        const m = reflected.projectionMatrix.elements
        m[10] = -(reflected.far + eye.near) / (reflected.far - eye.near)
        m[14] = (-2 * reflected.far * eye.near) / (reflected.far - eye.near)
        reflected.projectionMatrixInverse.copy(reflected.projectionMatrix).invert()
        sky.position.copy(reflected.position)
        stars.position.copy(reflected.position)
        // Mirror projections have their own camera and pixel dimensions.
        // Reproject the contents of exterior windows for this pass too.
        throughGlass(reflected, selectedShell)
        renderer.render(scene, reflected)
        sky.position.copy(camera.position)
        stars.position.copy(camera.position)
      })
    if (project) {
      if (!designs.has(project)) designs.set(project, createDesign(project))
      const renderDesign = designs.get(project)
      renderDesign(renderer, camera)
    }
    if (air && !state.measuring && state.compare && document.readyState !== 'loading') {
      compare ??= createComparison()
      compare(renderer, camera, state.split)
    }
    if (mode !== 'title' && dt < 0.15 && dt > 0) {
      frames++
      cost += dt
      if (frames === 90) {
        if (cost > 3.3 && quality > 0.82) {
          quality = Math.max(0.8, quality * 0.78)
          resize(!!shot)
        }
        frames = cost = 0
      }
    }
  }
  function resetCamera(p, distance) {
    stairHold = 0
    cameraY = footing(p)
    zoom = distance
    player.coverage.value = 1
  }
  function walkTarget(u, v) {
    const origin = camera.position
    // Trace through the rendered frame, including first-person zoom, camera
    // collision, jump offset and a partially retracted follow camera.
    const ray = new T.Vector3(2 * u - 1, 1 - 2 * v, 0.5).unproject(camera).sub(origin).normalize()
    const { x, y, z } = player.root.position
    const avatar =
      player.root.visible && player.coverage.value > 0.34
        ? { x, y, z, a: player.root.rotation.y, w: 0.644, d: 0.717, h: 1.919 }
        : null
    return onFootRay(origin, ray.toArray(), avatar)
  }
  return {
    render,
    route,
    lighting,
    resize,
    resetCamera,
    walkTarget,
    customize(prefs) {
      player.customize(prefs)
      interior?.customize(prefs)
    },
    indoorTarget: (place, u, v) => interior?.pick(place, u, v),
    forgetInterior: () => {
      interior?.dispose()
      interior = null
      switchShell(null)
    },
  }
}
