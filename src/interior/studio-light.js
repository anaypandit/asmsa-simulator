// Two rectangular diffusers one metre above the table face across
// the room. Mix their cool light with a much warmer edge from the
// partly open door. The color and power are estimates.
export const studioBounce = `
 if(studio>0. && abs(roomPoint.x+3.5)<1.47 && abs(roomPoint.z-1.)<3.27 && abs(roomPoint.y-1.58)<1.61){
   vec3 left=vec3(-4.134,1.902,1.613)-roomPoint;
   vec3 right=vec3(-2.761,1.772,1.788)-roomPoint;
   vec3 rear=vec3(-2.036,1.781,-.394)-roomPoint;
   float a=max(0.,dot(normalize(left),faceNormal)*.761+.239);
   float b=max(0.,dot(normalize(right),faceNormal)*.77+.23);
   float c=max(0.,dot(normalize(rear),faceNormal)*.803+.197);
   float cool=1.06*a/(.86+dot(left,left))+1.512*b/(.64+dot(right,right));
   float warm=1.25*c/(.79+dot(rear,rear));
   outgoingLight+=diffuseColor.rgb*(vec3(.8,.88,1.)*cool+vec3(1.,.645,.338)*warm);
   outgoingLight+=edge*edge*(.187*cool*vec3(.74,.83,1.)+.34*warm*vec3(1.,.577,.273));
 }
`

// The two diffusers and the much smaller LED are visible in the glazed
// surfaces. Intersect their actual planes in room coordinates. A bright
// streak then follows the eye as it walks past the stand.
export function studioLights(model, T) {
  if (!model.floor.rooms.some((r) => r.cicUse === 'studio')) return null
  const pair = model.polygons.filter((g) => g.room === 'fabrication' && g.mat === 'glow #fafcff')
  const led = model.pieces.find((g) => g.room === 'fabrication' && g.mat === 'glow #fff8ed')
  if (pair.length !== 2 || !led) return null
  const rect = []
  function add(p, u, v) {
    rect.push(p, u.multiplyScalar(1 / u.lengthSq()), v.multiplyScalar(1 / v.lengthSq()))
  }
  for (const { vertices } of pair) {
    const [a, b, c, d] = vertices.map((p) => new T.Vector3(...p))
    add(a.clone().lerp(c, 0.5), a.clone().sub(b).multiplyScalar(0.5), a.clone().sub(d).multiplyScalar(0.5))
  }
  const orient = new T.Euler(led.pitch, led.a, led.roll, 'YXZ')
  add(
    new T.Vector3(led.x, led.y, led.z),
    new T.Vector3(led.w / 2, 0, 0).applyEuler(orient),
    new T.Vector3(0, led.h / 2, 0).applyEuler(orient),
  )
  return { value: rect }
}

export const panels = `
uniform vec3 studioRect[9];
float studioFace(vec3 origin,vec3 dir,int start,float blur){
  vec3 delta=studioRect[start]-origin;
  vec3 u=studioRect[start+1],v=studioRect[start+2];
  vec3 n=normalize(cross(u,v));
  float cosA=dot(dir,n);
  if(abs(cosA)<.001)return 0.;
  float d=dot(delta,n)/cosA;
  if(d<=0.)return 0.;
  vec3 hit=dir*d-delta;
  vec2 xy=abs(vec2(dot(u,hit),dot(v,hit)))-1.;
  vec2 spread=vec2(length(u),length(v))*d*blur;
  vec2 area=1.-smoothstep(-spread,spread,xy);
  return area.x*area.y;
}
vec3 studioStrip(vec3 p,vec3 ray,float falloff){
  float high=studioFace(p,ray,0,falloff)+studioFace(p,ray,3,falloff);
  float low=studioFace(p,ray,6,falloff);
  return vec3(.867,.938,1.)*high+vec3(2.25,1.711,1.22)*low;
}
`

// The water and thin glass wall share one forward pass. An approximate
// glow near the base represents light scattered through the water.
// No view captures or additional render targets are required.
export function clearVase(mat, uniforms) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.lightOffset = uniforms.lightOffset
    shader.uniforms.studioRect = uniforms.studioRect
    shader.fragmentShader =
      panels +
      'uniform float lightOffset;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec3 eye=inverseTransformDirection(-normalize(vViewPosition),viewMatrix);
    vec3 p=cameraPosition+eye*length(vViewPosition);
    p.y+=lightOffset;
    vec3 rel=p-vec3(-3.16487,.75116,3.03882);
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    float t=rel.y;
    float ripple=.017*sin(318.*t+21.*rel.z)+.011*sin(519.*t-53.*rel.x);
    if(abs(n.y)<.4){
      vec2 surface=normalize(rel.xz+vec2(.000001));
      float signFace=sign(dot(n.xz,surface));
      n=normalize(vec3(signFace*surface.x,n.y+ripple,signFace*surface.y));
    }
    vec3 reflection=studioStrip(p,reflect(eye,n),.034);
    float facing=clamp(1.-abs(dot(eye,n)),0.,1.);
    float grazing=.045+.955*facing*facing*facing*facing*facing;
    vec3 led=studioRect[6];
    float throughLED=dot(normalize(p-led),eye);
    float bias=smoothstep(.49,.992,-throughLED);
    float water=(1.-smoothstep(.095,.121,t))*(.9+.088*cos(193.*t)+.034*cos(617.*t));
    float base=1.-smoothstep(.072,.267,t);
    float viewThrough=abs(dot(normalize(p.xz-led.xz),normalize(eye.xz+vec2(.000001))));
    float ridges=.052*sin(513.*t+1150.*rel.z)+.024*sin(992.*rel.x-391.*t);
    float beam=bias*base*(.457+.485*water)*(.62+viewThrough*.39+ridges);
    float rim=smoothstep(.18,.976,facing);
    float spec=max(max(reflection.r,reflection.g),reflection.b);
    vec3 warmth=vec3(1.,.798,.635);
    outgoingLight=vec3(.113,.096,.09)+warmth*(beam*.982+rim*(.22+.55*bias))+reflection*(.86+grazing*.93);
    diffuseColor.a=clamp(.032+grazing*.58+rim*.147+spec*.581+beam*.596,.048,.957);
    #include <opaque_fragment>
    `,
      )
  }
  mat.customProgramCacheKey = () => 'cic-vase'
}

// Keep directional spill local to this model of the studio. The room
// lights already provide the ambient component and contact shading.
export function studioFinish(type) {
  if (type === 'glaze')
    return `
  if(distance(hallPosition,vec3(-2.9462,1.3081,.9804))<.048) {
    vec3 axis=normalize(vec3(-.1752,-.2065,.9626));
    vec3 offset=hallPosition-vec3(-2.9462,1.3081,.9804);
    offset-=axis*dot(axis,offset);
    float r=length(offset);
    vec3 incident=normalize(hallPosition-viewpoint);
    vec3 convex=normalize(axis+offset*14.3);
    vec3 back=normalize(axis-offset*27.9);
    vec3 inner=studioStrip(hallPosition,reflect(incident,back),.019);
    vec3 outer=studioStrip(hallPosition,reflect(incident,convex),.012);
    outgoingLight=vec3(.011,.02,.028)*(.355+.645*smoothstep(.013,.018,r))+
      vec3(.433,.591,.597)*outer+vec3(.101,.063,.145)*inner;
  }
  if(abs(hallPosition.x+3.257)<.204 && abs(hallPosition.z-2.969)<.196 &&
     hallPosition.y>.75 && hallPosition.y<1.047){
    vec3 incident=normalize(hallPosition-viewpoint);
    vec3 v=hallPosition-vec3(-3.29643,.75116,2.94476);
    vec3 surface=n;
    if(abs(n.y)<.4 && length(v.xz)<.0586 && v.y>.014){
      vec2 radial=normalize(v.xz+vec2(.000001));
      radial*=sign(dot(n.xz,radial));
      surface=normalize(vec3(radial.x,n.y,radial.y));
    }
    vec3 stripe=studioStrip(hallPosition,reflect(incident,surface),.048);
    float edge=pow(1.-clamp(abs(dot(incident,surface)),0.,1.),3.);
    float toward=max(0.,dot(surface,normalize(studioRect[6]-hallPosition)));
    outgoingLight=outgoingLight*vec3(.488,.44,.427)+stripe*(.515+.727*edge)+
      vec3(.95,.788,.568)*(toward*edge*.756+edge*.093);
  }`
  if (type === 'plaster' || type === 'tile' || type === 'oak')
    return `
  if(abs(hallPosition.x+3.5)<1.476 && abs(hallPosition.z-1.)<3.293 && abs(hallPosition.y-1.59)<1.601){
    vec3 d=hallPosition-vec3(-2.066,1.325,-.418);
    float openDoor=exp(-.957*dot(d*vec3(.867,.51,.711),d));
    vec3 toLED=vec3(-2.805,.811,2.85)-hallPosition;
    float lower=max(0.,dot(normalize(toLED),n))/(.77+dot(toLED,toLED));
    float nearCeiling=smoothstep(1.932,3.23,hallPosition.y);
    float shutter=1.-.49*exp(-4.1*pow(abs(hallPosition.z-1.464),2.))*smoothstep(.41,1.32,hallPosition.y);
    outgoingLight*=vec3(.795,.789,.851)*shutter*(1.-.41*nearCeiling);
    outgoingLight+=diffuseColor.rgb*(vec3(1.,.619,.338)*openDoor*1.616+vec3(.208,.178,.135)*lower);
  }`
  if (type === 'plain')
    return `
   if(abs(hallPosition.x+3.18)<.205 && abs(hallPosition.z-3.064)<.135 && abs(hallPosition.y-1.112)<.174){
    vec3 petal=hallPosition;
    vec3 light=normalize(vec3(-2.805,.811,2.85)-petal);
    float transmit=max(0.,dot(-n,light));
    float show=max(0.,dot(n,light));
    float heightOver=1.-smoothstep(1.064,1.221,petal.y);
    float red=smoothstep(.143,.461,diffuseColor.r-diffuseColor.g);
    outgoingLight*=.839;
    outgoingLight+=red*vec3(.979,.081,.016)*heightOver*(.53*transmit+.48*show+.114);
   }`
  return ''
}
