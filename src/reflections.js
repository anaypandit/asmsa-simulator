import * as T from 'three'
import { reflections } from './reflections-data.js'

// Exterior views generated directly from the simulated scene. The baker
// in tools uses the same probe positions and projection as the shader.
export const probes = [
  [15.5, 7.3, 0],
  [-55, 12.2, 0],
  [32, 3.3, 44],
  [143.3, -6.2, 61.1],
  [113, -4.3, 63],
  [85, 1, 23.9],
  [12, 3, -58.5],
  [139, -4, -28],
  [-70, 10.1, -35],
  [82, -2, 84],
  [-49, 11.1, 35],
  [-99, 14, 0],
  [59, -1.3, -90],
  [1.83, 1.8, 0],
]
export const faceFov = 94
export const directions = [
  [0, 0, -1],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
]

export function reflectionMap() {
  if (!reflections) return null
  const map = new T.TextureLoader().load('data:image/webp;base64,' + reflections)
  map.colorSpace = T.SRGBColorSpace
  map.minFilter = T.LinearMipmapLinearFilter
  return map
}

export function reflectedScene(shader, map) {
  if (!map) return
  shader.uniforms.gallery = { value: map }
  shader.uniforms.lookup = { value: probes.map((p) => new T.Vector3(...p)) }
  shader.fragmentShader =
    `
 uniform sampler2D gallery;
 uniform vec3 lookup[${probes.length}];
 vec3 lookupColor(vec3 dir,int row) {
   vec3 m=abs(dir);
   float f;
   vec2 p;
   if (m.y>=max(m.x,m.z)) {
     f=dir.y>0.?4.:5.;
     p=vec2(dir.x,dir.z*sign(dir.y))/m.y;
   } else if (m.x>m.z) {
     f=dir.x>0.?1.:3.;
     p=vec2(dir.z*sign(dir.x),dir.y)/m.x;
   } else {
     f=dir.z>0.?2.:0.;
     p=vec2(-dir.x*sign(dir.z),dir.y)/m.z;
   }
   // Each face contains a two-degree gutter to avoid edge bleeding.
   vec2 uv=(vec2(f,float(${probes.length}-1-row))+.5+p*${0.5 / Math.tan((faceFov * Math.PI) / 360)})/vec2(6.,${probes.length}.);
   // Atlas coordinates jump between cube faces. Implicit texture
   // derivatives would average unrelated tiles along the seam.
   // Measure the ray footprint before addressing a face and limit
   // the mip level to the two-degree guard band on each tile.
   vec3 dx=dFdx(dir),dy=dFdy(dir);
   float extent=max(max(m.x,m.z),m.y);
   float texels=float(textureSize(gallery,0).x)*${0.5 / Math.tan((faceFov * Math.PI) / 360) / 6};
   float size=max(dot(dx,dx),dot(dy,dy))*texels*texels/(extent*extent);
   float lod=clamp(.5*log2(max(.12,size))+.43,0.,3.);
   return textureLod(gallery,uv,lod).rgb;
 }
 vec3 environment(vec3 p,vec3 n,vec3 ray){
   // Select the exterior side of the building, which matters at corners
   // of the Student Center, Selig Hall and the administration building.
   vec3 v=p+normalize(n)*9.;
   int i=0;
   if(abs(p.x)<.7 && abs(p.z)<1.38 && p.y<7.)i=13;
   else if(v.x< -13. && v.z>24.)i=10;
   else if(v.x< -84.)i=11;
   else if(v.x< -18.&&v.z< -24.)i=8;
   else if(v.x< -13.)i=1;
   else if(v.x>135.&&v.z>41.)i=3;
   else if(v.x>110.&&v.z<22.)i=7;
   else if(v.x>107.&&v.z>52.)i=4;
   else if(v.x>62.&&v.z>52.)i=9;
   else if(v.z< -64.&&v.x>30.)i=12;
   else if(v.z< -34.)i=6;
   else if(v.x>52.)i=5;
   else if(v.z>31.)i=2;
   vec3 origin=lookup[i];
   vec3 offset=p-origin;
   // Parallax correction toward an approximate surrounding shell. Let
   // high sky rays stay parallel rather than bending across the horizon.
   float s=mix(.76,.13,smoothstep(.22,.76,abs(ray.y)));
   float distanceToWall=max(34.,length(offset)*1.72);
   vec3 dir=normalize(ray+offset*s/distanceToWall);
   return lookupColor(dir,i);
 }
 ` +
    shader.fragmentShader.replace(
      '// Exterior reflection',
      `
   vec3 image=environment(exteriorPoint,paneNormal,ray);
   vec3 tint=mix(vec3(.9,1.,1.09),vec3(1.28,.75,.56),smoothstep(.12,.365,emissive.r));
   reflection=mix(reflection,image*tint,.89);
 `,
    )
}
