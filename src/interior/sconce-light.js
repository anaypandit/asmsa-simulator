// A floor projection treats a high vertical stack of wall lights
// as one bright pool. Keep the actual height and axis of each tube
// for highlights on the enamel and the small wash on the plaster.
export function sconces(model, T) {
  const west = [],
    east = []
  const append = (lights, dy) => {
    for (const l of lights) {
      if (!l.sconce) continue
      const { axis, stack } = l.sconce
      const lateral = Math.abs(axis) === 1
      const dx = lateral ? axis : 0,
        dz = lateral ? 0 : axis / 2
      const tube = new T.Vector4(l.x - dx * 0.303, l.y + dy, l.z - dz * 0.303, axis)
      ;(stack === 'academic-west' ? west : east).push(tube)
    }
  }
  append(model.lights, 0)
  for (const layer of model.beyond || []) append(layer.lights, layer.offset)
  if (!east.length && !west.length) return
  // The stacks are on opposite sides of the building. Group them so
  // a fragment never has to evaluate a light in the opposite shaft.
  const split =
    west.length && east.length
      ? (Math.max(...west.map((p) => p.x)) + Math.min(...east.map((p) => p.x))) / 2
      : west.length
        ? 1e4
        : -1e4
  return { value: west.concat(east), left: west.length, split }
}

export function flightSurface(type) {
  return type === 'riserPaint' || type === 'enamel' || type === 'studs' || type === 'stairPaint'
}
export function flightLight(type, lights) {
  const total = lights.value.length
  const paint = type === 'stairPaint',
    studs = type === 'studs'
  return `
    {
      vec3 viewDir=normalize(viewpoint-hallPosition);
      vec3 reflectedRay=reflect(-viewDir,n);
      bool westWing=hallPosition.x<${lights.split.toFixed(3)};
      int firstLamp=westWing?0:${lights.left};
      int endLamp=westWing?${lights.left}:${total};
      float shine=0., wallGlow=0., graze=0.;
      for(int i=firstLamp;i<endLamp;i++){
        vec4 unit=stairLamps[i];
        vec3 v=unit.xyz-hallPosition;
        if(abs(v.y)>3.26)continue;
        vec3 frontAxis=abs(unit.w)<1.5?vec3(unit.w,0.,0.):vec3(0.,0.,unit.w*.5);
        vec3 lng=vec3(-frontAxis.z,0.,frontAxis.x);
        vec3 closest=v+lng*clamp(-dot(v,lng),-.594,.594);
        float d2=dot(closest,closest);
        if(d2>21.)continue;
        float visible=(1.-smoothstep(2.35,3.26,abs(v.y)))*(1.-smoothstep(14.,21.,d2));
        float lambert=max(0.,dot(n,normalize(closest+.105*frontAxis)));
        float area=smoothstep(-.1,.33,abs(v.y)+max(0.,-dot(closest,frontAxis)));
        wallGlow+=visible*area*lambert/(.221+d2);
        // Grazing spill to either side of a linear sconce, including
        // the second bounce close to the wall that supports it.
        float alongWall=abs(dot(v,lng));
        graze+=visible*max(0.,dot(frontAxis,n))*smoothstep(.12,.92,alongWall)/(.528+d2);
        // On a long, narrow emitter the specular point moves along
        // its axis. Minimise the distance to the reflected eye ray.
        float k=dot(reflectedRay,lng);
        float alongTube=(k*dot(v,reflectedRay)-dot(v,lng))/max(.01,1.-k*k);
        vec3 ray=v+lng*clamp(alongTube,-.586,.586);
        float r=max(.064,dot(ray,ray));
        float falloff=1./(.56+r);
        float S=max(0.,dot(viewDir,n));
        float fresnel=.046+.86*pow(1.-min(1.,S),5.);
        float cone=${paint ? '7.' : studs ? '15.' : '51.'};
        float gloss=pow(clamp(dot(reflectedRay,ray*inversesqrt(r)),0.,1.),cone);
        shine+=visible*gloss*fresnel*falloff*cone*max(0.,dot(n,ray)*inversesqrt(r));
      }
      outgoingLight*=${paint ? 'vec3(.491,.485,.54)' : studs ? 'vec3(1.068,1.116,1.149)' : 'vec3(1.26,1.23,1.23)'};
      vec3 lampTone=vec3(1.,.94,.911);
      // The underside is the broad matte face of the slab. Preserve
      // the much tighter reflected line on paint above the steps.
      float underside=1.-smoothstep(-.93,-.56,n.y);
      outgoingLight*=mix(1.,.319,underside);
      ${paint ? `outgoingLight+=diffuseColor.rgb*vec3(.256,.237,.232)*graze*abs(n.z);` : ''}
      ${
        type === 'riserPaint'
          ? `
      // Diffuse colour returning from the tread just below the riser.
      // The steel reflects more of that tread when viewed from above.
      outgoingLight+=diffuseColor.rgb*(vec3(.172,.17,.149)+max(0.,viewDir.y)*vec3(.039,-.052,-.065));`
          : ''
      }
      outgoingLight+=lampTone*(diffuseColor.rgb*wallGlow*${paint ? '.288' : '.53'}*(1.-underside*.65)+shine*${paint ? '.135' : studs ? '.56' : type === 'riserPaint' ? '1.57' : '1.19'}*(1.-underside*.987));
    }`
}
