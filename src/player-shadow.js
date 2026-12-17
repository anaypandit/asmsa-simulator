import * as T from 'three'

// Keep the campus light map cached. This small, separate orthographic
// pass follows only the character. Sampling it on the actual receiving
// surfaces lets a shadow wrap over a riser or land on the side of a wall.
const cast = `
uniform sampler2D actorDepth;
uniform mat4 actorProjection;
uniform vec4 actorCenter;
uniform vec3 actorLeft;
uniform vec3 actorRight;
uniform vec2 actorHeading;
uniform vec2 actorKernel;
float penumbra(vec2 uv,float h){
  return smoothstep(-.0016,.0016,h-texture2D(actorDepth,uv).r);
}
float solarShade(vec3 p) {
  if(actorCenter.w<=0.)return 1.;
  vec3 q=(actorProjection*vec4(p,1.)).xyz*.5+.5;
  if(max(abs(q.x-.5),abs(q.y-.5))>.496||q.z>.999||q.z<0.)return 1.;
  float b=q.z-.00036;
  vec2 d=actorKernel;
  float hits=penumbra(q.xy,b);
  hits+=penumbra(q.xy+d.xy,b)+penumbra(q.xy-d.xy,b);
  hits+=penumbra(q.xy+vec2(d.y,-d.x),b)+penumbra(q.xy+vec2(-d.y,d.x),b);
  return 1.-hits*(.192*actorCenter.w);
}
float shoeShade(vec3 v){
  vec2 r=vec2(dot(v.xz,actorHeading.yx*vec2(1.,-1.)),dot(v.xz,actorHeading));
  vec3 q=vec3(r*vec2(6.6,4.4),v.y*7.8);
  return exp(-dot(q,q));
}
float contactShade(vec3 p){
  vec3 v=p-actorCenter.xyz;
  if(dot(v,v)>2.25)return 1.;
  vec3 toe=v*vec3(2.25,3.1,2.25);
  float occlusion=.29*exp(-dot(toe,toe));
  occlusion+=.46*(shoeShade(p-actorLeft)+shoeShade(p-actorRight));
  return 1.-min(.74,occlusion);
}
`
export function playerShadow(renderer, scene, root, compact) {
  const layer = new T.Scene()
  scene.add(layer)
  layer.add(root)
  root.traverse((o) => {
    o.castShadow = false
    if (o.material) o.material.userData.avatar = true
  })
  const N = compact ? 144 : 256
  const pass = new T.WebGLRenderTarget(N, N, {
    depthTexture: new T.DepthTexture(N, N, T.UnsignedIntType),
    stencilBuffer: false,
  })
  const lightCamera = new T.OrthographicCamera(-1.39, 1.39, 1.39, -1.39, 0.1, 20)
  const depth = new T.MeshDepthMaterial()
  depth.colorWrite = false
  const focus = new T.Vector3(),
    dir = new T.Vector3()
  const center = new T.Vector4(0, -500, 0, 0)
  const data = {
    actorDepth: { value: pass.depthTexture },
    actorProjection: { value: new T.Matrix4() },
    actorKernel: { value: new T.Vector2(1.5 / N, 0.591 / N) },
    actorCenter: { value: center },
    actorHeading: { value: new T.Vector2() },
    actorLeft: { value: new T.Vector3() },
    actorRight: { value: new T.Vector3() },
  }
  function install(shader) {
    Object.assign(shader.uniforms, data)
    shader.fragmentShader =
      cast +
      shader.fragmentShader.replace(
        '#include <lights_fragment_end>',
        `
       #include <lights_fragment_end>
       reflectedLight.directDiffuse*=solarShade(footPoint);
       float floorShadow=contactShade(footPoint);
       reflectedLight.indirectDiffuse*=floorShadow;
       reflectedLight.directDiffuse*=floorShadow;
    `,
      )
  }
  function update(pose, sun, sunlight) {
    if (!pose) {
      center.set(0, -500, 0, 0)
      return
    }
    const { x, y, z } = root.position,
      c = Math.cos(root.rotation.y),
      s = Math.sin(root.rotation.y)
    center.set(x, y, z, sunlight)
    data.actorHeading.value.set(s, c)
    for (let i = 0; i < 2; i++) {
      const leg = pose.legs[i]
      // Blend the heel toward the toe as the foot leaves the ground.
      const tip = leg.pitch > 0 ? 0.151 : -0.08
      const v = leg.z + tip * Math.cos(leg.pitch) - 0.1095 * Math.sin(leg.pitch)
      const h = leg.y - 0.1095 * Math.cos(leg.pitch) - tip * Math.sin(leg.pitch)
      const point = (i === 0 ? data.actorLeft : data.actorRight).value
      point.set(x + leg.x * c + v * s, y + h, z - leg.x * s + v * c)
    }
    if (sunlight < 0.001) return
    focus.copy(root.position)
    focus.y += 0.961
    dir.copy(sun).normalize()
    lightCamera.position.copy(focus).addScaledVector(dir, 3.75)
    lightCamera.up.set(0, dir.y > 0.97 ? 0 : 1, dir.y > 0.97 ? 1 : 0)
    lightCamera.lookAt(focus)
    lightCamera.updateMatrixWorld()
    data.actorProjection.value.multiplyMatrices(
      lightCamera.projectionMatrix,
      lightCamera.matrixWorldInverse,
    )
    const target = renderer.getRenderTarget(),
      visible = root.visible
    root.visible = true
    layer.overrideMaterial = depth
    renderer.setRenderTarget(pass)
    renderer.render(layer, lightCamera)
    renderer.setRenderTarget(target)
    layer.overrideMaterial = null
    root.visible = visible
  }
  return { install, update }
}
