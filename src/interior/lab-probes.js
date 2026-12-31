// Sample the actual simulator at three heights and positions per room.
// These are clear points in the aisles, not extra fixtures.
export const labProbes = [
  ['life', -14.854, 1.421, -4.282],
  ['life', -11.363, 1.597, -4.454],
  ['life', -7.746, 1.352, -3.612],
  ['elements', 3.616, 1.448, 1.161],
  ['elements', 6.325, 1.435, 3.221],
  ['elements', 11.244, 1.598, 3.842],
]

// Split the room into boxes around the large work bays. Reproject
// the reflected ray to a wall, ceiling or floor before looking up the
// same hit from each sample. Distant views fade rather than switching
// abruptly as the visitor moves to the next island.
export const labShader = `
 uniform sampler2D labMap;
 uniform vec3 labCenters[${labProbes.length}];

 vec3 labReflection(vec3 p,vec3 n,vec3 look,float roughness){
   bool west=p.x<0.;
   vec3 lo=west?vec3(-16.87,.012,-7.16):vec3(1.22,.012,-1.22);
   vec3 hi=west?vec3(-3.99,3.21,-.92):vec3(16.72,3.21,7.59);
   if(west && p.x>-8.55)hi.z=1.546;
   if(west && p.z< -3.77)hi.x=-1.63;
   if(!west && p.x>8.02)lo.z=-.18;
   vec3 ray=reflect(look,n);
   vec3 box=mix(lo,hi,step(vec3(0.),ray));
   vec3 intersect=(abs(box-p)+.001)/max(vec3(.001),abs(ray));
   float d=min(intersect.x,min(intersect.y,intersect.z));
   vec3 hit=p+ray*d;
   vec3 c=vec3(0.);
   float sum=0.;
   float level=clamp(roughness+.085*d,.19,2.68);
   for(int i=0;i<3;i++){
      int row=west?i:i+3;
      vec3 center=labCenters[row];
      vec3 v=p-center;
      float weight=1./(1.24+dot(v,v));
      weight*=weight;
      vec2 tex=faceUV(hit-center,row,${labProbes.length});
      c+=weight*textureLod(labMap,tex,level).rgb;
      sum+=weight;
   }
   return c/max(.00001,sum);
 }
`

export const chartUniforms = `
  #define LAB_CHART
  uniform sampler2D chartMap;
  uniform vec3 chartPlane;
  uniform vec2 chartSize;
`
export const cabinet = `
  vec3 eye=inverseTransformDirection(-normalize(vViewPosition),viewMatrix);
  vec3 n=inverseTransformDirection(normal,viewMatrix);
  vec3 p=cameraPosition+eye*length(vViewPosition);
  float grazing=pow(clamp(1.-abs(dot(n,eye)),0.,1.),4.);
  // Thin clear glass. Low reflectance at normal incidence keeps
  // shelf contents readable. Both sides of each pane are rendered.
  vec3 reflection=labReflection(p,n,eye,.22);
  outgoingLight=reflection*vec3(.909,.99,1.008)*(.659+.341*interiorDay);
  diffuseColor.a=.054+.424*grazing+.067*smoothstep(.42,.94,reflection.g);
  #ifdef LAB_CHART
    // The printed plane faces +X. Its right edge runs toward -Z.
    // Reflect the view across each pane before intersecting that plane.
    vec3 ray=reflect(eye,n);
    if(p.x>chartPlane.x && p.z<-.62 && ray.x<-.01 && ray.z>.001){
      float distanceToChart=(chartPlane.x-p.x)/ray.x;
      vec3 hit=p+ray*distanceToChart-chartPlane;
      vec2 uv=.5+vec2(-hit.z,hit.y)/chartSize;
      vec2 edge=min(uv,1.-uv);
      float inside=smoothstep(0.,.003,min(edge.x,edge.y));
      vec3 ink=texture2D(chartMap,clamp(uv,0.,1.),.59).rgb;
      float coating=.062+.19*pow(1.-abs(dot(n,eye)),.73);
      outgoingLight=mix(outgoingLight,ink*(.31+.286*interiorDay),inside);
      diffuseColor.a=mix(diffuseColor.a,coating,inside);
    }
  #endif
`
export const polishSteel = `
  vec3 viewRay=normalize(hallPosition-viewpoint);
  float grain=texture2D(map,vMapUv).r-.45;
  vec3 reflectedLab=labReflection(hallPosition,n,viewRay,.238+grain*1.2);
  float corner=1.-abs(dot(viewRay,n));
  vec3 metalResponse=mix(vec3(.79,.83,.885),vec3(1.),corner*corner);
  outgoingLight=outgoingLight*.29+metalResponse*reflectedLab*contact*(1.113+.47*grain)*(.681+.319*interiorDay);
`
export const polishResin = `
  vec3 viewRay=normalize(hallPosition-viewpoint);
  float grazing=pow(clamp(1.-abs(dot(viewRay,n)),0.,1.),3.);
  float wear=texture2D(map,vMapUv).r-.2345;
  vec3 room=labReflection(hallPosition,n,viewRay,1.49-wear*.7);
  outgoingLight+=vec3(1.,.97,.93)*max(0.,wear-.032)*(.16+grazing)*contact;
  outgoingLight+=contact*room*(.016+.085*grazing)*(.748+.252*interiorDay);
  // Soft reflected light along the end of the chemistry bench. The
  // pale band fades as the viewer moves past it or stands upright.
  if(insideEast && n.y>.94){
     vec3 ray=reflect(viewRay,n);
     float sheen=pow(max(0.,dot(ray,normalize(vec3(-.911,.236,-.397)))),6.);
     float upper=smoothstep(.02,.21,ray.y)*(1.-smoothstep(.38,.82,ray.y));
     float wash=sheen*upper*(.17+.83*interiorDay);
     outgoingLight+=vec3(.163,.159,.155)*wash*contact*(.59+room.g+wear);
  }
`

// A cylindrical wall turns the image of a ceiling strip into a thin
// streak. Fresnel brightening at grazing angles keeps the middle clear.
// The room probes include the windows, cabinetry and luminous panels.
export const glassware = `
    vec3 eye=inverseTransformDirection(-normalize(vViewPosition),viewMatrix);
    vec3 n=inverseTransformDirection(normal,viewMatrix);
    vec3 p=cameraPosition+eye*length(vViewPosition);
    float cosI=clamp(abs(dot(n,eye)),0.,1.);
    float weight=.042+.958*pow(1.-cosI,5.);
    vec3 reflected=labReflection(p,n,eye,-.082);
    vec3 ray=reflect(eye,n);
    float band=smoothstep(.957,.995,abs(dot(ray,normalize(vec3(.34,.47,-.89)))));
    float light=smoothstep(.86,1.,reflected.g);
    float edge=smoothstep(.8,.98,1.-cosI);
    vec3 glint=(.11*band+.64*weight+.13*light)*vec3(.91,.957,1.);
    vec3 appearance=.64*reflected+glint;
    outgoingLight=appearance*(.72+.28*interiorDay);
    diffuseColor.a=clamp(.074+.614*weight+.21*band+.216*light+.14*edge,0.,.91);
`
