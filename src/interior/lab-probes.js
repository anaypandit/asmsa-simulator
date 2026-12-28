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
  vec3 room=labReflection(hallPosition,n,viewRay,1.49);
  outgoingLight+=contact*room*(.016+.085*grazing)*(.748+.252*interiorDay);
`
