// These filters see the composited view through the glazing, so the
// projected reflections include the campus without drawing it again.
import { focusShader } from '../focus.js'

export const vertex = `
  varying vec2 sampleUV;
  void main(){
    sampleUV=uv;
    gl_Position=vec4(position.xy,0.,1.);
  }
`
export const screenDepth = `
  uniform vec4 clip;
  uniform vec2 size;
  uniform sampler2D zTex;
  uniform vec2 axisOffset;
  float depthAt(vec2 uv){
    return clip.x*clip.y/(clip.y-texture2D(zTex,uv).r*(clip.y-clip.x));
  }
  vec3 point(vec2 uv){
    float z=depthAt(uv);
    return vec3((uv*2.-1.+axisOffset)*clip.zw*z,-z);
  }
`

const declarations =
  screenDepth +
  `
  varying vec2 sampleUV;
  uniform sampler2D frameTex;
  uniform vec3 up;
`

// Start just off the surface. Intersect the reflected ray with visible
// scene depth, then narrow the bracket so thin table legs do not smear.
// A surface hidden from this eye is unknown. Fade that ray and hits at
// the screen edge into the existing prefiltered environment lighting.
const reflection = `
  vec2 project(vec3 q){
    return .5-.5*(q.xy/(clip.zw*q.z)+axisOffset);
  }
  vec3 reflected(vec3 p,vec3 original,float gloss, vec3 normalEye){
    if(gloss<.12)return vec3(0.);
    vec3 v=normalize(p);
    bool steel=abs(gloss-238./255.)<.004;
    vec3 surface=steel?normalEye:up;
    float incident=-dot(v,surface);
    if(incident<.058||incident>.984)return original;
    vec3 ray=reflect(v,surface);
    float last=.012;
    for(int i=1;i<=22;i++){
      float t=float(i);
      float distanceAlong=.027+t*(.041+t*(.0061+.00225*t));
      vec3 q=p+ray*distanceAlong;
      vec2 coord=project(q);
      if(q.z>=-.065||any(greaterThan(abs(coord-.5),vec2(.5))))break;
      float gap=-q.z-depthAt(coord);
      if(gap>.003){
        float thickness=.124+distanceAlong*.027+(distanceAlong-last)*abs(ray.z);
        if(gap<thickness){
          float low=last,high=distanceAlong;
          for(int j=0;j<4;j++){
            float mid=(low+high)*.5;
            vec3 m=p+ray*mid;
            if(-m.z>depthAt(project(m)))high=mid;
            else low=mid;
          }
          vec3 hit=p+ray*high;
          vec2 at=project(hit);
          float error=abs(-hit.z-depthAt(at));
          float margin=max(abs(at.x-.5),abs(at.y-.5));
          float confidence=(1.-smoothstep(.415,.497,margin))*
            (1.-smoothstep(.034+high*.008,.207+high*.023,error))*
            (1.-smoothstep(16.,29.,high));
          vec2 radius=vec2(.018,.042)*min(1.,high/max(.2,-hit.z))*(steel?.53:1.68-gloss);
          vec3 color=texture2D(frameTex,at).rgb*2.;
          color+=texture2D(frameTex,at+radius*vec2(.123,-.639)).rgb;
          color+=texture2D(frameTex,at+radius*vec2(-.198,.553)).rgb;
          color+=texture2D(frameTex,at+radius*vec2(-.75,-.082)).rgb;
          color+=texture2D(frameTex,at+radius*vec2(.698,.176)).rgb;
          color+=texture2D(frameTex,at+radius*vec2(-.396,-.964)).rgb;
          color+=texture2D(frameTex,at+radius*vec2(.51,.949)).rgb;
          return mix(original,color*.125,confidence);
        }
      }
      last=distanceAlong;
    }
    return original;
  }
`

export function indirect(compact, openAir = false) {
  return (
    declarations +
    (compact ? '' : reflection) +
    `
    void main(){
      vec2 uv=sampleUV;
      vec3 P=point(uv);
      ${openAir ? 'if(P.z< -146.) {gl_FragColor=vec4(1.);return;}' : ''}
      vec2 tx=1./size;
      vec3 a=point(uv+vec2(tx.x,0.))-P, b=P-point(uv-vec2(tx.x,0.));
      vec3 c=point(uv+vec2(0.,tx.y))-P, d=P-point(uv-vec2(0.,tx.y));
      vec3 n=cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d);
      n=n*inversesqrt(max(1.e-20,dot(n,n)));
      float phase=6.2831853*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      vec2 dir=vec2(cos(phase),sin(phase));
      float pitch=clamp(${openAir ? '.674' : '.399'}*size.y/(clip.w*max(1.,-P.z)),6.,86.);
      float occ=0.;
      const int taps=${openAir ? 10 : compact ? 7 : 13};
      for(int i=0;i<taps;i++){
        float t=(float(i)+.5)/float(taps);
        vec2 q=uv+dir*tx*(1.43+pitch*t*t);
        vec3 v=point(q)-P;
        float dist=max(.001,length(v));
        float k=max(0.,dot(n,v)/dist-.127-.00185/dist);
        occ+=k*(1.-smoothstep(.031,${openAir ? '1.072' : '.68'},dist));
        dir=mat2(-.737369,.67549,-.67549,-.737369)*dir;
      }
      float ao=clamp(1.-2.65*occ/float(taps),.352,1.);
      ${
        compact
          ? 'gl_FragColor=vec4(ao,0.,0.,1.);'
          : `
        vec4 scene=texture2D(frameTex,uv);
        gl_FragColor=vec4(reflected(P,scene.rgb,1.-scene.a,${openAir ? 'up' : 'n'}),ao);
        #include <colorspace_fragment>
      `
      }
    }
  `
  )
}

// Cross-bilateral reconstruction. Compare samples against the estimated
// tangent plane, retaining hard edges where a chair meets the floor.
export function resolveLight(compact, landscape) {
  return (
    declarations +
    `
    uniform sampler2D lighting;
    ${landscape?.declarations || 'uniform sampler2D bloom; uniform vec4 cameraFill;' + focusShader(compact, compact ? 16 : 28)}
    const int count=${compact ? 4 : 8};
    void main(){
      vec2 uv=sampleUV;
      vec4 raw=texture2D(frameTex,uv);
      vec3 color=raw.rgb;
      vec2 px=1./size;
      float z=depthAt(uv);
      vec2 gradient=clamp(vec2(dFdx(z),dFdy(z)),vec2(-.008*z),vec2(.008*z));
      float tolerance=.0095+.0043*z;
      // The four-tap filter picks up a grid on curved surfaces when
      // the sample directions line up with the pixel axes. Diagonals at
      // 2/3 pixel give each texel of a 3x3 patch weight 4/9. Double the
      // centre to retain contact shadows across depth discontinuities.
      float norm=${compact ? '4./9.' : '2.'};
      vec4 total=texture2D(lighting,uv)*norm;
      vec2 dir=${compact ? 'vec2(2./3.)' : 'vec2(1.,0.)'};
      for(int i=0;i<count;i++){
        vec2 stepPx=${compact ? 'dir' : 'dir*(i<4?1.44:2.84)'};
        vec2 sampleAt=uv+stepPx*px;
        float dz=abs(depthAt(sampleAt)-z-dot(gradient,stepPx));
        float w=(1.-smoothstep(.27,1.8,dz/tolerance))*(i<4?1.:.57);
        total+=texture2D(lighting,sampleAt)*w;
        norm+=w;
        dir=vec2(-dir.y,dir.x);
        if(i==3)dir=vec2(.7071,.7071);
      }
      vec4 data=total/norm;
      ${
        compact
          ? 'float ao=data.r;'
          : `
        float ao=data.a;
        float f=clamp(1.+dot(normalize(point(uv)),up),0.,1.);
        float gloss=1.-raw.a;
        float weight=smoothstep(.1,.22,gloss)*gloss*gloss*(.092+.476*pow(f,3.75));
        ${landscape ? '' : 'if(abs(gloss-238./255.)<.004)weight=.368;'}
        color=mix(color,data.rgb,weight);
      `
      }
      float lit=smoothstep(.66,1.,dot(color,vec3(.21,.72,.07)));
      color*=mix(ao,1.,.88*lit);
      ${
        landscape
          ? landscape.tone
          : `
      color=throughLens(uv,color,z);
      // A fixed photographic exposure, optionally with flash. Estimate the ambient
      // color under the camera's white balance, then add the reflected
      // light of a source close to the lens. Never pulse or animate it.
      if(cameraFill.w>0.||cameraFill.r>0.){
        vec3 q=point(uv);
        float falloff=cameraFill.w/(1.53+dot(q,q));
        vec3 light=cameraFill.rgb+falloff*vec3(1.,.973,.934);
        color*=mix(light,vec3(1.),lit);
      }
      vec3 halo=texture2D(bloom,uv).rgb;
      color=pow(max(color,vec3(.0)),vec3(1.103))*1.038;
      color+=halo*(.205-.147*min(vec3(1.),color));
      vec2 p=uv-.5;
      color*=1.023-.241*dot(p,p);`
      }
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
      ${landscape?.dither || ''}
    }
  `
  )
}
