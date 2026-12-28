// Three clear viewpoints in the modeled servery. The projection also
// uses the real dimensions of the simulation room for parallax.
export const counterProbes = [
  [-20.61, 1.24, -9.43],
  [-18.27, 1.313, -10.69],
  [-16.653, 1.887, -11.89],
]

export const counterShader = `
 uniform sampler2D counterMap;
 uniform vec3 counterCenters[${counterProbes.length}];
 vec3 counterReflection(vec3 point,vec3 normal,vec3 viewDir,float grain){
   // Box-correct the view ray to the room surfaces. Keep the bay open
   // to the windows on the left and to the atrium behind the camera.
   vec3 ray=reflect(viewDir,normal);
   vec3 corner=mix(vec3(-23.54,.014,-15.977),vec3(-14.97,3.047,-4.23),step(vec3(0.),ray));
   vec3 distances=abs(corner-point)/max(vec3(.0001),abs(ray));
   float reach=min(distances.x,min(distances.y,distances.z));
   vec3 hit=point+ray*reach;
   vec3 result=vec3(0.);
   float total=0.;
   // Top surfaces reflect sharper highlights than brushed vertical panels.
   float blur=clamp(.674+(.981-.732*abs(normal.y))+.17*reach+grain*1.32,.56,3.);
   for(int i=0;i<${counterProbes.length};i++){
     vec3 center=counterCenters[i];
     vec3 delta=center-point;
     float weight=1./(.53+dot(delta,delta));
     weight*=weight;
     vec3 dir=hit-center;
     vec3 sampleColor=textureLod(counterMap,faceUV(dir,i,${counterProbes.length}),blur).rgb;
     result+=weight*sampleColor;
     total+=weight;
   }
   return result/max(.0001,total);
 }
`
