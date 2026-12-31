// Reflect the actual glazing in the black worktops. A low view along
// a table sees windows that lie outside the cropped camera image. Use
// wall-plane intersections for those long rays and screen reflections
// for the much closer apparatus, notebooks and people.
export function benchWindows(model, T) {
  const room = model.floor.rooms.find((r) => r.id === 'a4-physics-5')
  if (!room) return {}
  const panes = model.windows.filter((w) => w.room === room.id && Number.isFinite(w.blindEnd))
  if (!panes.length) return {}
  return {
    benchWall: { value: new T.Vector4(room.x0, room.z0, room.x1, room.z1) },
    benchPanes: { value: panes.map((w) => new T.Vector4(w.x, w.z, w.w / 2, w.blindEnd)) },
    benchExtents: { value: panes.map((w) => new T.Vector4(Math.sin(w.a), Math.cos(w.a), w.base, w.head)) },
  }
}

export function benchHighlights(count, lens = false) {
  return `
 if(${lens ? '' : 'n.y>.94 && viewpoint.y>hallPosition.y && '}interiorDay>.002 &&
   all(greaterThan(hallPosition.xz,benchWall.xy)) &&
   all(lessThan(hallPosition.xz,benchWall.zw))) {
   vec3 r=normalize(hallPosition-viewpoint);
   // Only broad surface waviness survives the roughness of the finish.
   r=reflect(r,${lens ? 'n' : 'normalize(mix(vec3(0.,1.,0.),n,.24))'});
   ${lens ? '' : 'float mu=clamp(r.y,0.,1.);'}
   float grazing=${lens ? '1.' : ' .043+.811*pow(1.-mu,5.)'};
   for(int i=0;i<${count};i++) {
    vec4 aperture=benchPanes[i];
    vec4 frame=benchExtents[i];
    vec2 inward=frame.xy;
    vec2 offset=hallPosition.xz-aperture.xy;
    float dist=dot(inward,offset)/max(-dot(inward,r.xz),.001);
    if(dist<.001||dist>17.)continue;
    float dx=abs(dot(offset+r.xz*dist,vec2(inward.y,-inward.x)));
    float height=hallPosition.y+r.y*dist;
    float spread=.012+.019*dist;
    float opening=1.-smoothstep(aperture.z-spread,aperture.z+spread,dx);
    opening*=smoothstep(frame.z-spread,frame.z+spread,height);
    opening*=1.-smoothstep(frame.w-spread,frame.w+spread,height);
    float slats=smoothstep(aperture.w-spread,aperture.w+spread,height);
    vec3 sky=mix(vec3(.844,.938,1.),vec3(.261,.314,.393),slats);
    outgoingLight+=sky*(opening*interiorDay*grazing*contact*.95);
   }
 }`
}
