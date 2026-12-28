// Thin-lens circle of confusion. The perspective matrix includes the
// photo viewer's optical zoom. Return the radius coefficient in pixels
// times metres and the reciprocal subject depth for the depth pass.
export function focusParameters(shot, camera, height) {
  if (!shot?.optics || !shot.exposure) return [0, 0]
  const [millimetres, subject] = shot.optics
  const lens = millimetres * 0.001
  const pupil = lens / shot.exposure[0]
  const pixels = height * camera.projectionMatrix.elements[5] * 0.5
  return [(0.5 * pixels * pupil * subject) / (subject - lens), 1 / subject]
}

// The contact pass packs ambient light in red on low-cost and outdoor
// targets. Full indoor scenes keep it in alpha, beside the reflection.
// A zero pupil bypasses all extra samples for ordinary walking.
export function focusShader(red, samples = 28) {
  return `
    uniform vec2 focus;
    float blurRadius(float z){
      return min(12.,focus.x*abs(1./z-focus.y));
    }
    vec3 throughLens(vec2 uv,vec3 color,float z) {
      if (focus.x<=0.)return color;
      float own=blurRadius(z);
      float spread=own;
      // Check for a nearer surface beside the current sample. It can soften
      // a small part of an otherwise sharp subject behind it.
      if(focus.x>3.) {
        for(int j=0;j<4;j++){
          vec2 dir=(vec2(j%2,j/2)*2.-1.)*2.3;
          float other=depthAt(uv+dir/size);
          if(other<z)spread=max(spread,blurRadius(other));
        }
      }
      if(spread<.57)return color;
      vec3 sum=vec3(0.);
      float weight=0.;
      float angle=fract(dot(floor(gl_FragCoord.xy),vec2(.381966,.618034)))*6.283;
      vec2 dir=vec2(cos(angle),sin(angle));
      for(int j=0;j<${samples};j++){
        float r=spread*sqrt((float(j)+.5)/${samples}.);
        vec2 q=uv+dir*r/size;
        float other=depthAt(q);
        float amount=smoothstep(-.52,.52,max(own,blurRadius(other))-r);
        vec3 sampleColor=texture2D(frameTex,q).rgb;
        sampleColor*=mix(texture2D(lighting,q).${red ? 'r' : 'a'},1.,.88*smoothstep(.66,1.,dot(sampleColor,vec3(.21,.72,.07))));
        sum+=sampleColor*amount;
        weight+=amount;
        dir=mat2(-.737368879,.675490294,-.675490294,-.737368879)*dir;
      }
      // For an in-focus center, keep its share of the aperture wherever
      // foreground samples did not contribute.
      float keep=(1.-smoothstep(.48,1.73,own))*max(0.,${samples}.-weight)+.52;
      return mix(color,(sum+color*keep)/(weight+keep),smoothstep(.57,1.28,spread));
    }
`
}
