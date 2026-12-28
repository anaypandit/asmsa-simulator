export const faceFov = 94
export const directions = [
  [0, 0, -1],
  [1, 0, 0],
  [0, 0, 1],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
]

// The row order is flipped when a canvas album becomes a WebGL texture.
// Choose the face before computing UVs. The caller selects a mip level
// explicitly since adjacent pixels can belong to different faces.
export const atlasCoordinates = `
 vec2 faceUV(vec3 dir,int row,int rows) {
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
   return (vec2(f,float(rows-1-row))+.5+p*${0.5 / Math.tan((faceFov * Math.PI) / 360)})/vec2(6.,float(rows));

 }
`
