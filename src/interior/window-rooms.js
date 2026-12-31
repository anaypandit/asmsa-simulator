import * as T from 'three'
import { officeReturn, wash } from './office-return.js'
import { academicEntrance } from '../automatic-door.js'
import { academicAxis, cabAxis, world } from '../layout.js'
import { texture } from './finishes.js'
import { entrancePreview } from './doors.js'
import { datum } from '../elevation.js'
import { hiddenSection, studentSection } from './visibility.js'
import { buildingById } from './catalog.js'
import { populate } from './level.js'
import { triangleIndices } from './triangulate.js'
import { footprints } from './footprints.js'
import { lightVolume } from './irradiance.js'

// The exterior mesh has a solid weather envelope. Render the occupied
// floor plates into one small color buffer, sampled only by the window
// pixels. It uses the main camera, so the view into a room has true
// parallax even from a moving, oblique or close-up vantage point.
// Each level shares its geometry source with the playable interior.
// Omit tiny parts, image decals, mirrors, people and the far-side campus.
const glazingGroups = [
  ['administration'],
  ['student-center', 'north-wing', 'south-wing', 'cafe', 'student-tower'],
  ['cic'],
  ['academic-building'],
  ['selig-hall'],
  ['greenhouse'],
  ['auditorium'],
]

const windowZone = (index) => (index + 1) / 8
const officeZone = windowZone(glazingGroups.findIndex((names) => names[0] === 'administration'))
const cicZone = windowZone(glazingGroups.findIndex((names) => names[0] === 'cic'))
const academicZone = windowZone(glazingGroups.findIndex((names) => names[0] === 'academic-building'))
const innerZ = (academicEntrance.z - academicEntrance.depth).toFixed(3)
const frameRadiusSquared = (academicEntrance.frame / 2 + 0.006) ** 2
const vertex = `
attribute vec4 roomDetail;
uniform float hiddenPart;
varying vec3 point,face,albedo;
varying float bulb;
#ifdef ENTRANCE_ROOM
  flat varying float finish;
  flat varying vec3 roomEye;
  uniform float slideAmount;
#endif
void main(){
  // Omit the occupied section. Its interior is drawn in full in a
  // separate pass. The other wings remain visible across the court.
  if(hiddenPart>0. && roomDetail.w==hiddenPart){
    gl_Position=vec4(0.,0.,-2.,1.);
    return;
  }
  vec4 p=vec4(position,1.);
  face=normal;
  #ifdef USE_INSTANCING
    // Round tables and padded chairs share one eight-sided prism.
    // Stretch its short corners to make a bevel, then rotate the bevel
    // onto the vertical face of a chair back when necessary.
    if(roomDetail.z>=2.) {
      vec2 s=sign(p.xz);
      p.xz=s*mix(vec2(.391),vec2(.5),step(vec2(.3),abs(p.xz)));
      if(abs(face.y)<.5) face.xz=normalize(s*mix(vec2(.23),vec2(1.),step(vec2(.45),abs(p.xz))));
      if(roomDetail.z>=4.){
        p.yz=vec2(-p.z,p.y);
        face.yz=vec2(-face.z,face.y);
      }
    }
    p=instanceMatrix*p;
    mat3 m=mat3(instanceMatrix);
    face=normalize(m*(face/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
    albedo=instanceColor;
  #else
    albedo=color;
  #endif
  bulb=roomDetail.z<0.?-1.:mod(roomDetail.z,2.);
  vec2 wall=roomDetail.xy;
  #ifdef ENTRANCE_ROOM
    // A moving leaf carries its travel vector instead of a culling normal.
    finish=abs(roomDetail.w);
    roomEye=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix);
    if(roomDetail.w<0.) {
      p.xz+=slideAmount*wall;
      wall=vec2(0.);
    }
  #endif
  vec4 world=modelMatrix*p;
  vec3 inwards=mat3(modelMatrix)*vec3(wall.x,0.,wall.y);
  // Cull only the frame and reveals on the side facing the viewer.
  if(dot(cameraPosition-world.xyz,inwards)<-.01){
    gl_Position=vec4(0.,0.,-2.,1.);
    return;
  }
  point=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
  #ifdef CROSS_GLASS
    if(bulb<0. && gl_Position.z>-gl_Position.w){
      // The opening on the far side of a room is a background.
      // Keep even the real wall across the outside notch in front.
      albedo=vec3(.5-.5*inwards.xz,length(world.xyz-cameraPosition)/164.);
      gl_Position.z=.999997*gl_Position.w;
    }
  #endif
}`
const fragment = `
uniform highp sampler3D lightVolume;
uniform vec3 volumeOrigin, volumeScale;
uniform sampler2D footTex;
uniform vec4 footFrame;
uniform float zone;
varying vec3 point,face,albedo;
varying float bulb;
#ifdef ENTRANCE_ROOM
  flat varying float finish;
  flat varying vec3 roomEye;
  uniform sampler2D brick, tile, vct, wood;
  uniform float detail, twilight;
  vec3 vestibule(vec3 tint, vec3 n) {
    if(detail==0.) return tint;
    vec3 original=tint;
    // The entry walls and aluminium lose the ambient daylight. The
    // vinyl behind the second pair still catches lobby ceiling light.
    float level=1.;
    // Match the finishes that fill the view just before crossing.
    if(finish==1.) {
      vec2 uv=abs(n.x)>abs(n.z)?point.zy:point.xy;
      vec3 masonry=texture2D(brick,uv/1.63).rgb;
      tint*=masonry*vec3(2.14,2.55,3.06);
      level=.464;
    } else if(finish==2.) {
      tint*=texture2D(tile,(point.xz-vec2(.2426,5.0645))/2.438).rgb*vec3(.743,.791,.846);
      level=.61;
    } else if(finish==3.) {
      tint*=texture2D(vct,point.xz/2.438).rgb*1.64;
      level=.57;
    } else if(finish==4.) {
      vec2 r=vec2((point.x+2.765)*1.12,(point.y-2.236)*4.5);
      tint+=vec3(.019,.020,.022)+vec3(.139,.128,.108)*exp(-dot(r,r))*max(0.,n.z);
      level=.414;
    } else if(finish==5.) {
      // The lobby's vinyl planks use the same restrained wood grain as inside.
      vec3 base=vec3(.4793,.2462,.1221);
      tint*=vec3(1.77,1.93,2.07)*mix(base,texture2D(wood,point.xz/3.37).rgb,.167)/base;
      level=.751;
    }
    // Filter only rays passing through the inner glass. The far wall
    // behind it belongs to a neighbouring room in the floor plan.
    if(roomEye.z>${academicEntrance.z} && point.z<${innerZ}-.13) {
      vec2 at=mix(point.xy,roomEye.xy,(${innerZ}-point.z)/(roomEye.z-point.z));
      if(abs(at.x-(${academicEntrance.x}))<${academicEntrance.frame / 2} && at.y<${academicEntrance.clear})
        tint=mix(tint*.752,vec3(.128,.139,.153),.189);
    }
    return mix(original,tint*mix(1.,level,twilight),detail);
  }
#endif
void main(){
  #ifdef CROSS_GLASS
    if(bulb<0.){
      gl_FragColor=vec4(albedo,zone+.0625);
      return;
    }
  #endif
  vec3 n=normalize(face);
  vec3 uv=(point+n*.258-volumeOrigin)*volumeScale;
  vec4 bounced=texture(lightVolume,uv.xzy);
  float lamp=bounced.r;
  float occlusion=1.-.65*bounced.b;
  float diffuse=.72+.19*n.y+.11*n.z+.063*n.x;
  // Reduce the spill along the floor and beneath the chair seats.
  if(point.y<.56) {
    float contact=texture2D(footTex,(point.xz-footFrame.xy)*footFrame.zw).r;
    diffuse*=mix(contact,1.,smoothstep(.018,.56,abs(point.y)));
  }
  float temperature=(bounced.a*255.-128.)/127.;
  vec3 incoming=vec3(.562,.548,.532)+(vec3(1.324,1.17,.982)+vec3(-.048,.083,.306)*temperature)*lamp;
  vec3 tint=albedo*diffuse*incoming*occlusion;
  #ifdef ENTRANCE_ROOM
    tint=vestibule(tint,n);
  #endif
  tint=mix(tint,albedo*2.31,bulb);
  gl_FragColor=vec4(sqrt(max(vec3(0.),tint*.412)),zone);
}`

const [entryX, entryZ] = world(academicAxis, academicEntrance.x, academicEntrance.z)
const doorway = new T.Vector3(entryX, academicEntrance.base - datum + 1.6, entryZ)
const entranceMaps = ['brick', 'tile', 'vct', 'wood']
const finishIndex = { brick: 1, tile: 2, vct: 3, metal: 4, vinyl: 5 }
const shader = `
uniform float slideAmount;
uniform sampler2D roomsBehindGlass;
uniform float windowZone;
uniform vec2 paneSize;
`
// Render thin chair legs, frame supports and shelf brackets when
// the same room occupies more pixels through a long lens. Bound the
// extra distance to keep very large displays from pulling in every floor.
export function lensReach(projectionY, height) {
  return T.MathUtils.clamp((0.5 * projectionY * height) / 694, 1, 2.63)
}
// Alpha identifies the building. A ray grazing one building can miss
// its room geometry entirely. Never borrow a room across the street.
const inside = `
  vec4 room=texture2D(roomsBehindGlass,gl_FragCoord.xy*paneSize);
  float aligned=1.-smoothstep(.002,.023,abs(room.a-windowZone));
  float distanceFade=1.-smoothstep(72.,112.,length(exteriorPoint-cameraPosition));
  bool avenue=windowZone==${cicZone};
  float lighted=avenue ? 1. : mix(activeLight,1.,max(large,tall));
  float transmittance=mix(.135,mix(.039,1.326,lighted),atNight);
  vec3 through=room.rgb*room.rgb*2.427*transmittance;
  through*=mix(vec3(1.),tone,atNight*.57);
  // The two December reference photos show the glow of the white
  // plaster and a warm wash even on the darker faces of the desks.
  through*=1.+office*atNight*.84;
  through+=vec3(.061,.043,.022)*office*atNight*(.54+.46*large);
  // The meeting table beside the outdoor stair is strongly backlit
  // in the December evening view. The other bays stay much cooler.
  if(office>.5 && exteriorPoint.x>21.82 && exteriorPoint.z<21.86 && exteriorPoint.y<3.46){
    float plaster=smoothstep(.114,.321,through.g);
    through*=mix(vec3(1.),mix(vec3(1.09,1.012,1.),vec3(2.638,2.272,1.625),plaster),atNight);
  }
  // IMG_2869 shows the illuminated office row beneath the projecting
  // hall. Keep its student work, desks and window frames in silhouette.
  if (avenue) {
    float hall=smoothstep(-7.25,-6.23,exteriorPoint.y);
    // The narrow avenue lights are brighter than the deep corner
    // glazing and the hall. Keep the lamp cores brighter than the walls.
    float avenueWall=smoothstep(143.,144.,exteriorPoint.x+.117*(88.-exteriorPoint.z));
    float sheltered=1.-avenueWall;
    vec3 tungsten=mix(vec3(1.295,.713,.184),vec3(.526,.278,.049),sheltered);
    tungsten=mix(tungsten,vec3(.504,.269,.044),hall*sheltered);
    float bulb=smoothstep(.56,1.29,max(through.r,through.g));
    tungsten=mix(tungsten,vec3(1.17,.94,.51),bulb);
    float dusk=smoothstep(.014,.62,atNight);
    through*=mix(vec3(1.32,1.293,1.198),tungsten,mix(atNight,dusk,sheltered));
    through+=mix(vec3(.054,.028,.003),vec3(.013,.006,.001),hall)*atNight;
  }
  // Most of the transmitted image remains visible at night. As the
  // angle shallows, the reflection of the sky covers the room.
  float specular=clamp(.32+.14*sky+.55*fresnel-.218*atNight,.07,.956);
  vec3 furnished=mix(through+.087*daylight,outside,specular)+.0047;
  if(windowZone==${officeZone}) {
    // Clear panes have two sources of light. At eye level the brighter
    // scene is inside the offices. Above the lawn the next bay also
    // reflects the sunlit side of the Student Center into the upper row.
    float h=exteriorPoint.y;
    vec2 cab=exteriorPoint.xz-vec2(${cabAxis.x.toFixed(2)},${cabAxis.z.toFixed(2)});
    vec2 slope=vec2(${Math.cos(cabAxis.a)},${Math.sin(cabAxis.a)});
    float endWall=step(12.44,dot(cab,slope*vec2(1.,-1.)));
    float along=dot(cab,slope.yx);
    float side=endWall*step(2.,along)*step(3.98,h);
    float corner=endWall*step(along,-2.12);
    float parapet=step(3.97,h);
    float transom=step(27.8,exteriorPoint.z)*step(exteriorPoint.z,30.1)*
      step(exteriorPoint.x,6.)*smoothstep(5.316,5.394,h);
    float reflected=clamp(.18+.42*fresnel+.172*sky+.526*transom-.115*side,.047,.95);
    vec3 insideLight=through*vec3(2.41,2.612,2.93)*(1.-.076*side);
    insideLight*=mix(vec3(1.),vec3(1.75,1.92,2.37),corner);
    vec3 front=outside*mix(vec3(.86,.897,.879),vec3(1.122,1.088,1.093),transom);
    vec3 sunroom=mix(insideLight+.034*daylight,front,reflected)+vec3(.005,.007,.011);
    sunroom*=mix(vec3(1.),vec3(.841,1.,.716),side);
    sunroom+=vec3(.011,.012,.017)*corner;
    sunroom*=1.-.884*corner*(1.-parapet);
    furnished=mix(sunroom,furnished,atNight);
    // A ray that misses the furniture may actually leave the room.
    // In that case the second pane looks out into the same simulated
    // landscape used by the near pane's reflection. A marked pixel
    // stores the outward normal and eye distance to that far window.
    float exitPane=1.-smoothstep(.002,.024,abs(room.a-windowZone-.0625));
    if(exitPane>0.){
      vec3 landscape=reflection;
      #ifdef HAS_GALLERY
        vec3 farNormal=vec3(room.r*2.-1.,0.,room.g*2.-1.);
        vec3 farPoint=cameraPosition+sight*(room.b*164.);
        if(textureSize(gallery,0).x>1 && dot(farNormal,farNormal)>.2)
          landscape=environment(farPoint,farNormal,sight);
      #endif
      vec3 filtered=landscape*mix(vec3(.43,.571,.524),vec3(.033,.039,.061),atNight);
      vec3 clear=mix(filtered,outside,clamp(.134+.427*fresnel,.13,.65));
      clear+=mix(vec3(.018,.022,.027),vec3(.046,.036,.034),atNight);
      furnished=mix(furnished,clear,exitPane);
      aligned=max(aligned,exitPane);
    }
  }
  if(avenue){
    float litRoom=1.-smoothstep(143.,144.,exteriorPoint.x+.117*(88.-exteriorPoint.z));
    furnished*=mix(vec3(1.),vec3(.895,.759,.481),litRoom*atNight);
  }
  // Recessed glass sees the underside of the shade as well as the
  // sky. The fixed awning also screens the lower levels of the west
  // lounges. Keep the real room geometry visible at these openings.
  if (loungeBay || endBay) {
    float h = exteriorPoint.y-7.17;
    float sheltered=loungeBay ? smoothstep(1.27,3.34,h) : .21;
    float clear=1.-atNight;
    float seen=clamp(.256+.434*fresnel-.067*sheltered-.083*atNight,.067,.891);
    vec3 metalTint=mix(vec3(.938,1.,.904),vec3(.621,.851,.716),sheltered);
    vec3 transmitted=through*(1.+clear*(loungeBay?1.273:.65));
    transmitted*=mix(vec3(1.),vec3(.868,1.34,1.18),clear);
    transmitted+=vec3(.006,.009,.025)*atNight;
    transmitted*=mix(vec3(1.,.952,.767),vec3(.924,1.,.91),clear*.91);
    if(endBay) {
      // Cool reflections gather on the upper two rows in the dusk
      // photo. Allow some warm lamp spill through the ground level.
      float upper=smoothstep(3.914,4.361,h);
      transmitted*=mix(vec3(1.),vec3(1.48,1.746,1.493),atNight);
      transmitted+=vec3(.012,.021,.004)*atNight;
      seen+=upper*.104*atNight;
      metalTint+=vec3(.041,.163,.281)*atNight;
    }
    furnished=mix(transmitted+.053*daylight,outside*metalTint,seen)+.0034;
  }
  if(windowZone==${academicZone}){
    // The aperture and its two side lights see one continuous room.
    // Extend the ray to the track behind the fixed pane. Suppress
    // the reflection in just the part uncovered by the moving pair.
    vec3 delta=exteriorPoint-vec3(${entryX},${academicEntrance.base - datum},${entryZ});
    if(dot(delta.xz,delta.xz)<${frameRadiusSquared} && delta.y<${academicEntrance.head}){
      vec2 pane=vec2(dot(delta,horizontal),delta.y);
      vec2 leaf=pane+dir*${academicEntrance.track + 0.006};
      float gap=slideAmount*${academicEntrance.travel};
      float clear=step(.002,gap)*(1.-smoothstep(gap-.002,gap+.002,abs(leaf.x)));
      clear*=step(leaf.y,${academicEntrance.clear});
      float reflected=clamp(.218+.43*fresnel+.071*sky-.158*atNight,.05,.87);
      vec3 lobby=room.rgb*room.rgb*2.427;
      vec3 sheltered=mix(lobby*mix(.431,.977,atNight),outside,reflected)+.002;
      furnished=mix(sheltered,lobby*.978,clear);
      closedShade=0.;
      seal=1.;
    }
  }
  baseGlass=mix(baseGlass,furnished,aligned*distanceFade*(avenue ? 1. : 1.-.83*closedShade));
`

// The wall normal culls the near side in the vertex shader. Only
// clear exterior panes can expose the scene beyond a second opening.
export function clearOpening(p) {
  return p.shell === true && p.envelope != null && /^view #[a-f0-9]+$/i.test(p.mat)
}

function partColor(tint, desc) {
  const [type, hex] = desc.includes(' ') ? desc.split(' ') : ['plain', desc]
  tint.set(hex)
  if (type === 'metal') tint.multiplyScalar(0.738)
  if (type === 'books') tint.set('#65493d')
  return type === 'glow' ? 1 : 0
}
function floorMeshes(token, compact, entranceLight) {
  const { floor, building, zone } = token
  const model = populate(floor)
  const entrance = floor.exits.some((d) => d.automatic)
  if (entrance) entrancePreview(model)
  const root = new T.Group()
  root.position.set(building.axis.x, floor.base - datum, building.axis.z)
  root.rotation.y = building.axis.a
  if (floor.rooms.some((r) => r.id === 'office-end3'))
    root.add(officeReturn(floor, zone, entranceLight.masonry, entranceLight.illumination))
  const seeThrough = zone === officeZone
  const isStudent = building.id === 'student-center'
  // An upper landing can share its geometry with the level below,
  // as in the auditorium. Empty batches have no instance color data.
  if (!model.pieces.length && !model.polygons.length) return root
  const uniforms = {
    zone: { value: zone },
    hiddenPart: token.hiddenPart,
    ...lightVolume(model, true, true),
    ...footprints(model, compact),
  }
  const defines = {}
  if (seeThrough) defines.CROSS_GLASS = 1
  if (entrance) {
    defines.ENTRANCE_ROOM = 1
    uniforms.slideAmount = entranceLight.slideAmount
    uniforms.twilight = entranceLight.twilight
    uniforms.detail = { value: 0 }
    for (const name of entranceMaps) uniforms[name] = { value: null }
  }
  // This floor needs no student wing index. Use that component to
  // select the same cached finishes as the full-size room instead.
  const finish = (p) => {
    if (!entrance || (p.room !== 'vestibule' && p.room !== 'entry')) return 0
    if (p.slide) return -finishIndex.metal
    return finishIndex[p.mat.split(' ')[0]] || 0
  }
  const material = new T.ShaderMaterial({
    uniforms,
    defines,
    vertexShader: vertex,
    fragmentShader: fragment,
  })
  // Keep the structural shell at all distances. Small supports only
  // matter in the rooms close enough to be seen from the grounds.
  const glazed = new Set(model.windows.map((w) => w.room))
  // The Student Center spans 80 m. A single floor-wide cutoff kept
  // chair feet in the far wing even beside an opposite window. Group
  // small details by wing. Never split individual pieces.
  root.updateMatrix()
  const bays = new Map()

  for (const p of model.pieces) {
    if (
      p.kind === 'reflector' ||
      p.mat.startsWith('glass ') ||
      (p.mat.startsWith('view ') && !(seeThrough && clearOpening(p))) ||
      p.mat.startsWith('mesh ')
    )
      continue
    const area = p.w * p.h + p.h * p.d + p.w * p.d
    const light = p.mat.startsWith('glow ')
    const slender = area <= 0.041 && !light && !p.entrance
    if (slender) {
      if (!glazed.has(p.room) || p.shell) continue
      const caster = p.y < 0.094 && area > 0.009 && p.h > 0.039
      const support = p.y < 0.928 && area > 0.015 && Math.max(p.w, p.h, p.d) > 0.162
      const suspension = p.y > 1.83 && p.h > 0.207 && p.w < 0.055 && p.d < 0.055
      if (!caster && !support && !suspension) continue
    }
    if (!p.shell && !light && !glazed.has(p.room) && area < 0.145) continue
    const shape =
      !p.shell && area > 0.086 && (p.kind === 'soft' || p.kind === 'cylinder' || p.kind === 'ball')
    const tier = slender ? 2 : area < 0.102 && !light && !p.shell ? 1 : 0
    const wing = isStudent ? studentSection(p.x, p.z) : 0
    if (!bays.has(wing)) bays.set(wing, { wing, square: [[], [], []], shaped: [[], [], []] })
    const bay = bays.get(wing)
    const tiers = shape ? bay.shaped : bay.square
    tiers[tier].push(p)
  }
  const frame = new T.Object3D(),
    tint = new T.Color()
  const batches = []
  function batch(tiers, round, wing) {
    const total = tiers[0].length + tiers[1].length + tiers[2].length
    if (!total) return
    const radius = 0.5 / Math.cos(Math.PI / 8)
    const geo = round
      ? new T.CylinderGeometry(radius, radius, 1, 8, 1, false, Math.PI / 8)
      : new T.BoxGeometry()
    const mesh = new T.InstancedMesh(geo, material, total)
    const detail = new T.InstancedBufferAttribute(new Float32Array(total * 4), 4)
    geo.setAttribute('roomDetail', detail)
    let i = 0
    for (const tier of tiers)
      for (const p of tier) {
        frame.position.set(p.x, p.y, p.z)
        frame.rotation.set(p.pitch || 0, p.a || 0, p.roll || 0, 'YXZ')
        frame.scale.set(p.w, p.h, p.d)
        frame.updateMatrix()
        mesh.setMatrixAt(i, frame.matrix)
        const lamp = clearOpening(p) ? -1 : partColor(tint, p.mat)
        mesh.setColorAt(i, tint)
        const a = p.envelope
        const chamfer = round && p.kind === 'soft' ? (p.d < p.h ? 4 : 2) : 0
        detail.setXYZW(
          i,
          p.slide?.dx ?? (a == null ? 0 : Math.sin(a)),
          p.slide?.dz ?? (a == null ? 0 : Math.cos(a)),
          lamp + chamfer,
          isStudent ? studentSection(p.x, p.z) : finish(p),
        )
        i++
      }
    // Compute before restricting the draw range so later near views
    // always include the full bounds, even after an aerial first visit.
    mesh.computeBoundingSphere()
    mesh.computeBoundingBox()
    const box = mesh.boundingBox.clone().applyMatrix4(root.matrix)
    batches.push({ mesh, box, wing, counts: [tiers[0].length, tiers[0].length + tiers[1].length, total] })
    root.add(mesh)
  }
  for (const { wing, square, shaped } of bays.values()) {
    batch(square, false, wing)
    batch(shaped, true, wing)
  }
  token.range = (eye, frustum, reach) => {
    if (entrance) {
      // Distant windows shouldn't generate the room textures or fetch
      // the floor finish on the hosted version.
      const detail = 1 - T.MathUtils.smoothstep(eye.distanceTo(doorway), 6, 14)
      if (detail && !uniforms.wood.value)
        for (const name of entranceMaps) uniforms[name].value = texture(name)
      uniforms.detail.value = detail
    }
    for (const { mesh, box, wing, counts } of batches) {
      const d = box.distanceToPoint(eye)
      mesh.visible = (!wing || wing !== token.hiddenPart.value) && frustum.intersectsBox(box)
      mesh.count = counts[d < 29 * reach ? 2 : d < 57 * reach ? 1 : 0]
    }
  }
  const points = [],
    colors = [],
    attributes = []
  for (const p of model.polygons) {
    if (p.mat.startsWith('glass ') || p.mat.startsWith('view ')) continue
    const bulb = partColor(tint, p.mat)
    // Classify each polygon as a unit so the vertex shader never
    // clips only one corner of a sloped wall or a slab.
    const mean = (j) => p.vertices.reduce((s, v) => s + v[j], 0) / p.vertices.length
    const section = isStudent ? studentSection(mean(0), mean(2)) : finish(p)
    for (const tri of triangleIndices(p.vertices)) {
      for (const i of tri) {
        points.push(...p.vertices[i])
        colors.push(tint.r, tint.g, tint.b)
        attributes.push(0, 0, bulb, section)
      }
    }
  }
  if (points.length) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setAttribute('roomDetail', new T.Float32BufferAttribute(attributes, 4))
    g.computeVertexNormals()
    const surface = new T.ShaderMaterial({
      uniforms,
      defines,
      vertexShader: vertex,
      fragmentShader: fragment,
      side: T.DoubleSide,
      vertexColors: true,
    })
    root.add(new T.Mesh(g, surface))
  }
  return root
}

function groupTokens(glass, scene, target, paneSize, slideAmount) {
  const floors = []
  for (const [index, names] of glazingGroups.entries()) {
    const building = buildingById(names[0])
    const zone = windowZone(index)
    const variants = new Map()
    for (const mesh of scene.children) {
      const mat = mesh.material
      if (!names.includes(mesh.userData.shell) || mat?.emissive !== glass.emissive) continue
      if (!variants.has(mat)) {
        const variant = mat.clone()
        variant.emissive = glass.emissive
        Object.defineProperty(variant, 'emissiveIntensity', { get: () => glass.emissiveIntensity })
        variant.onBeforeCompile = (s) => {
          mat.onBeforeCompile(s)
          s.uniforms.roomsBehindGlass = { value: target.texture }
          s.uniforms.windowZone = { value: zone }
          s.uniforms.slideAmount = slideAmount
          s.uniforms.paneSize = { value: paneSize }
          const env = s.uniforms.gallery ? '#define HAS_GALLERY 1\n' : ''
          s.fragmentShader = env + shader + s.fragmentShader.replace('// Light from rooms', inside)
        }
        variants.set(mat, variant)
      }
      mesh.material = variants.get(mat)
    }
    if (!variants.size) continue
    const { x, z, a } = building.axis
    const placement = new T.Matrix4().makeRotationY(a).setPosition(x, 0, z)
    for (const floor of building.floors) {
      const y = floor.base - datum
      const height = Math.max(...floor.rooms.map((r) => r.height))
      const bounds = new T.Box3(
        new T.Vector3(floor.x0, y, floor.z0),
        new T.Vector3(floor.x1, y + height, floor.z1),
      )
      bounds.applyMatrix4(placement)
      const wings =
        building.id === 'student-center' && floor.rooms.some((r) => studentSection(r.x, r.z) !== 1)
      floors.push({ floor, building, bounds, zone, wings, hiddenPart: { value: 0 } })
    }
  }
  return floors
}
export function windowRooms(renderer, scene, glass, compact, masonry, environment) {
  const size = new T.Vector2(),
    paneSize = new T.Vector2()
  const target = new T.WebGLRenderTarget(1, 1, { stencilBuffer: false })
  const world = new T.Scene()
  const slideAmount = { value: 0 },
    twilight = { value: 0 }
  const illumination = new T.Color()
  const entranceLight = { slideAmount, twilight, masonry, illumination }
  let prior
  const all = groupTokens(glass, scene, target, paneSize, slideAmount)
  const matrix = new T.Matrix4(),
    last = new T.Matrix4()
  const frustum = new T.Frustum()
  let lastHidden,
    loading = true
  return (camera, hidden, stroke = 0) => {
    camera.updateMatrixWorld()
    matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const output = renderer.getRenderTarget()
    renderer.getDrawingBufferSize(size)
    const w = Math.max(1, size.x),
      h = Math.max(1, size.y)
    const scale = Math.min(compact ? 0.64 : 0.78, Math.sqrt((compact ? 313000 : 844000) / (w * h)))
    const W = Math.max(1, Math.round(w * scale)),
      H = Math.max(1, Math.round(h * scale))
    // An indoor mirror can be smaller than the main framebuffer. Keep
    // the backing texture allocation stable as these cameras alternate.
    paneSize.set(1 / (output?.width ?? w), 1 / (output?.height ?? h))
    const dusk = T.MathUtils.smoothstep(glass.emissive.r * glass.emissiveIntensity, 0.022, 0.79)
    const env = environment()
    if (
      env === prior &&
      !loading &&
      matrix.equals(last) &&
      W === target.width &&
      H === target.height &&
      lastHidden === hidden &&
      slideAmount.value === stroke &&
      twilight.value === dusk
    )
      return
    if (env !== prior) wash(illumination, env)
    prior = env
    last.copy(matrix)
    lastHidden = hidden
    slideAmount.value = stroke
    twilight.value = dusk
    target.setSize(W, H)
    frustum.setFromProjectionMatrix(matrix)
    const reach = lensReach(camera.projectionMatrix.elements[5], H)
    const missing = []
    let any = false
    for (const t of all) {
      const d = t.bounds.distanceToPoint(camera.position)
      const student = t.building.id === 'student-center'
      t.hiddenPart.value = student ? hiddenSection(hidden) : 0
      const inView = student ? t.hiddenPart.value !== 1 || t.wings : t.building.id !== hidden
      const visible = inView && d < 112 && frustum.intersectsBox(t.bounds)
      if (t.root) {
        t.root.visible = visible
        if (visible) t.range?.(camera.position, frustum, reach)
      } else if (visible) {
        t.d = d
        missing.push(t)
      }
      any ||= visible
    }
    missing.sort((a, b) => a.d - b.d)
    const deadline = performance.now() + (compact ? 4 : 9)
    loading = false
    for (const t of missing) {
      if (performance.now() > deadline) {
        loading = true
        break
      }
      t.root = floorMeshes(t, compact, entranceLight)
      t.range?.(camera.position, frustum, reach)
      world.add(t.root)
    }
    const dirty = renderer.shadowMap.needsUpdate
    const alpha = renderer.getClearAlpha()
    try {
      renderer.setClearAlpha(0)
      renderer.setRenderTarget(target)
      if (any) renderer.render(world, camera)
      else renderer.clear()
    } finally {
      renderer.setRenderTarget(output)
      renderer.setClearAlpha(alpha)
      renderer.shadowMap.needsUpdate = dirty
    }
  }
}
