import * as T from 'three'

// Approximate nearby solid angles in the bind pose. Baking once per
// vertex adds contact shadows under straps, under the chin and between
// garments without rebuilding the exterior shadow map while walking.
export function garmentShade(geometry) {
  const { position, normal, finish } = geometry.attributes
  const local = new T.Vector3(),
    rounded = new T.Vector3()
  function soften(i, x, y, z, amount) {
    rounded.set(x, y, z).normalize()
    local.fromBufferAttribute(normal, i).lerp(rounded, amount).normalize()
    normal.setXYZ(i, local.x, local.y, local.z)
  }
  const shapes = [
    [0, 1.646, 0.015, 0.085],
    [0, 1.54, 0.003, 0.057],
    [0, 1.416, 0, 0.107],
    [0, 1.249, 0, 0.134],
    [0, 1.069, 0, 0.137],
    [0, 0.936, -0.013, 0.119],
    [0, 1.451, -0.109, 0.075],
    [0, 1.347, -0.198, 0.093],
    [0, 1.218, -0.194, 0.124],
    [0, 1.056, -0.231, 0.119],
    [0, 1.078, -0.31, 0.082],
  ]
  for (const s of [-1, 1]) {
    shapes.push(
      [s * 0.147, 1.409, 0.021, 0.074],
      [s * 0.137, 1.308, 0.092, 0.038],
      [s * 0.138, 1.233, 0.084, 0.036],
      [s * 0.21, 1.33, -0.012, 0.075],
      [s * 0.219, 1.167, -0.023, 0.071],
      [s * 0.231, 1.029, -0.01, 0.064],
      [s * 0.094, 0.897, 0, 0.094],
      [s * 0.089, 0.758, 0, 0.09],
      [s * 0.092, 0.555, 0, 0.073],
      [s * 0.095, 0.353, 0, 0.075],
      [s * 0.095, 0.178, -0.009, 0.068],
    )
  }
  const shade = new Float32Array(position.count)
  for (let i = 0; i < shade.length; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i)
    const surface = finish.getX(i)
    if (surface >= 8 && y > 1.704) {
      // Smooth the small ring where strands meet at the crown.
      const amount = 0.84 * T.MathUtils.smoothstep(y, 1.704, 1.758)
      soften(i, x + 0.006, 1.21 * (y - 1.677), z - 0.005, amount)
    } else if (surface >= 4 && surface <= 7 && y > 1.288 && Math.abs(x) > 0.119) {
      // The sleeve and bodice flex independently. Across the upper
      // armhole let their normals meet on the same rounded shoulder so
      // a lifted arm doesn't expose the dark inside of the sleeve cap.
      const u = Math.abs(x)
      const blend =
        0.82 *
        T.MathUtils.smoothstep(u, 0.119, 0.157) *
        (1 - T.MathUtils.smoothstep(u, 0.194, 0.256)) *
        T.MathUtils.smoothstep(y, 1.288, 1.402)
      soften(i, 0.52 * x, 1.67 * Math.max(0, y - 1.362), 2.23 * (z + 0.007), blend)
    } else if (surface === 1 && y > 1.509 && y < 1.612 && z < 0.025 && Math.abs(x) < 0.072) {
      // Use a common normal field across the flexible neck and the
      // underside of the skull. Keep the jaw and the ears independent.
      const back =
        (1 - T.MathUtils.smoothstep(z, -0.019, 0.025)) *
        (1 - T.MathUtils.smoothstep(Math.abs(x), 0.053, 0.072))
      const slope = T.MathUtils.smoothstep(y, 1.509, 1.55) * (1 - T.MathUtils.smoothstep(y, 1.584, 1.612))
      soften(i, 1.11 * x, -0.423 * (y - 1.53), z + 0.004, 0.993 * back * slope)
    } else if (surface === 1 && y > 1.536 && y < 1.666 && z > 0.047) {
      // Diffuse skin light crosses fine ridges, especially at the lips
      // and the sides of the nose in direct sun. Retain the silhouette.
      const spread =
        (0.274 + 0.317 * Math.exp(-((x / 0.0095) ** 2) - ((y - 1.5935) / 0.00732) ** 2)) *
        T.MathUtils.smoothstep(z, 0.047, 0.093) *
        T.MathUtils.smoothstep(y, 1.536, 1.573) *
        (1 - T.MathUtils.smoothstep(y, 1.606, 1.666))
      soften(i, 1.22 * x, 0.44 * (y - 1.618), z - 0.017, spread)
    }
    const a = normal.getX(i),
      b = normal.getY(i),
      c = normal.getZ(i)
    let sum = 0
    for (const o of shapes) {
      const u = o[0] - x,
        v = o[1] - y,
        w = o[2] - z,
        r = o[3]
      const d2 = u * u + v * v + w * w
      if (d2 > 0.19) continue
      const projected = u * a + v * b + w * c + 0.27 * r
      if (projected > 0)
        sum += (Math.min(1, (r * r) / (d2 + 0.0001)) * projected * (1 - d2 / 0.19)) / Math.sqrt(d2 + 0.0001)
    }
    shade[i] = 1.025 / (1 + 0.89 * Math.min(2.11, sum))
  }
  return shade
}

// A small repeatable weave in undeformed coordinates. Mip filtering keeps
// threads from crawling across the clothing as the camera moves away.
function weave() {
  const size = 256,
    data = new Uint8Array(size * size * 2)
  let state = 6813
  const next = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5
  const fuzz = Float32Array.from({ length: 32 * 32 }, next)
  const warp = Float32Array.from({ length: size }, next)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const slub = fuzz[(x >> 3) + (y >> 3) * 32]
      const thread = ((x + y) & 3) < 2 ? 1 : -1
      data[(y * size + x) * 2] = 128 + next() * 93 + thread * 24 + warp[y] * 31 + warp[x] * 28 + slub * 29
    }
  }
  // A separate grain channel avoids printing the weave on skin. The
  // two components share a single filtered texture and sampler.
  for (let i = 1; i < data.length; i += 2) data[i] = 128 + 255 * next()
  const texture = new T.DataTexture(data, size, size, T.RGFormat)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.generateMipmaps = true
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  return texture
}

export function clothing(coverage = { value: 1 }, cap = { value: 0 }) {
  const material = new T.MeshLambertMaterial({ vertexColors: true })
  const map = weave()
  material.onBeforeCompile = (s) => {
    s.uniforms.avatarCoverage = coverage
    s.uniforms.hatShade = cap
    s.uniforms.weaveMap = { value: map }
    s.vertexShader =
      'attribute float finish; attribute vec2 eyeOffset; varying vec4 tailoring; varying vec2 gaze;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
       tailoring = vec4(position,finish);
       gaze=eyeOffset*.0625;
       // The upper lid follows the lowered gaze. The outer corners stay
       // against the sockets as the eye turns toward a low work surface.
       if(abs(gaze.y)>.01){
         float centre=1.-smoothstep(.005,.016,abs(abs(position.x)-.032));
         float upper=smoothstep(1.625,1.634,position.y);
         float dy=gaze.y*.001*centre*(.339+.318*upper);
         transformed.y+=dy;
         transformed.z+=abs(dy)*.268;
         tailoring.y+=dy;
       }else if(gaze.x>0. && position.y<1.582){
         float lower=1.-smoothstep(1.569,1.576,position.y);
         float dy=.001*gaze.x*lower*smoothstep(.005,.083,position.z);
         transformed.y-=dy;
         transformed.z-=.22*dy;
         tailoring.y-=dy;
       }`,
      )
    s.fragmentShader =
      `uniform float avatarCoverage, hatShade; uniform sampler2D weaveMap;
       varying vec4 tailoring; varying vec2 gaze;
       // Surface details use soft elliptical spots and narrow curved bands.
       float spotMask(vec2 d){return exp(-dot(d,d));}
       float stripMask(float d){return exp(-d*d);}
       ` +
      s.fragmentShader
        .replace(
          '#include <clipping_planes_fragment>',
          // A single screen-space dissolve preserves occlusion as the
          // camera moves through the backpack in a narrow space.
          `
        #include <clipping_planes_fragment>
        if(avatarCoverage < 1.){
          float threshold = fract(52.982 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056,.00583715))));
          if(threshold >= avatarCoverage) discard;
        }`,
        )
        .replace(
          '#include <color_fragment>',
          `
        #include <color_fragment>
        vec3 p = tailoring.xyz;
        bool isSkin=tailoring.w>.5 && tailoring.w<1.5;
        bool isHair=tailoring.w>7.5 && tailoring.w<10.5;
        bool isGlove=tailoring.w>10.5;
        float weave=0.;
        if(tailoring.w<.5 || (tailoring.w>3.5 && tailoring.w<7.5)){
          vec2 uv=vec2(p.x+.68*p.z,p.y+.33*p.z-.27*p.x);
          weave=texture2D(weaveMap,uv*2.7).r-.5;
        }
        // Static bind coordinates travel with the skinned mesh. Soft
        // edges keep fine marks stable when reduced to a few pixels.
        vec2 xy=vec2(abs(p.x),p.y);
        float fibres=0.;
        float sheen=0.;
        vec3 along=vec3(0.);
        if(isHair){
          // Unwrap around an off-centre part in the rest pose. The
          // gathered cut runs back from the forehead, through the tie.
          float h=clamp((p.y-1.558)/.212,0.,1.);
          float shine=1.;
          vec2 scalp=p.xz+vec2(.022*h*h-.014,.044);
          float a=atan(scalp.x,scalp.y+.00001);
          float r=length(scalp);
          float front=smoothstep(-.2,.67,cos(a));
          float sweep;
          if(tailoring.w<8.5){
            sweep=a-.392*h+.027*sin(9.*a-4.*h)+.213*front*sin(2.46*a-1.3*h);
            h=(p.y-.49*p.z-1.54)*3.41;
          }else if(tailoring.w<9.5){
            if(p.z<-.114){
              h=(p.y-1.4)*3.2;
              sweep=atan(p.x-.024+.021*h,p.z+.156)+.56*h;
            }else{
              h=(.104-p.z)*4.28;
              vec2 pull=vec2(p.x+.009-.016*h,p.y-1.606-.069*h+.008*sin(9.*h+.22));
              r=length(pull);
              a=atan(pull.x,pull.y+.00001);
              sweep=a+.143*h+.041*sin(6.*a-4.*h)+.017*sin(13.*a+5.*h);
              shine=.887;
            }
          }else{
            sweep=a-.25*h+.074*sin(6.*a-7.*h)+.061*sin(5.*a+6.*h);
          }
          vec2 strand=vec2(.15915494*sweep+.0017*sin(sweep*17.-h*9.),.017*h+.0013*sin(9.*h));
          float thin=texture2D(weaveMap,2.*strand).g-.5;
          float lock=texture2D(weaveMap,strand).g-.5;
          float scattered=texture2D(weaveMap,vec2(4.*strand.x+.016*h,.021*h)).g-.5;
          fibres=(1.01*thin+.605*lock+.801*scattered)*shine*smoothstep(.01,.048,r);
          diffuseColor.rgb*=max(.371,.931+fibres);
          float pale=smoothstep(.044,.67,diffuseColor.r);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.31,.56,.13))),.21*pale);
          diffuseColor.rgb/=1.+.95*diffuseColor.rgb.r;
          // A strand follows a contour of constant angular coordinate.
          // The derivatives include the current head turn and tilt.
          vec3 axis=dFdx(vViewPosition)*dFdy(sweep)-dFdy(vViewPosition)*dFdx(sweep);
          along=inverseTransformDirection(axis+vec3(0.,1.e-9,0.),viewMatrix);
        }else if(isGlove){
          // Wrinkles gather at the wrist with finer transverse creases
          // down the fingers. Anchor them in the undeformed hand.
          vec2 gloveUv=vec2(p.y+.23*p.z,.66*xy.x+p.z+.1*p.y);
          float grain=texture2D(weaveMap,gloveUv*4.04).g-.5;
          float knuckles=stripMask((p.y-.771-.206*p.z)*114.);
          float wrist=stripMask((p.y-.881)*25.);
          float tuck=(p.y-.874+.24*xy.x+.215*p.z+.007*sin(64.*p.z))*279.;
          float lines=sin(tuck*1.76)+.641*sin(tuck*2.024+2.11);
          float flex=sin(337.*p.y+71.*xy.x-66.*p.z);
          sheen=.692+.21*grain+.133*lines*wrist+.121*knuckles;
          diffuseColor.rgb*=(1.+.103*lines*wrist+.061*grain+.117*knuckles+.051*flex);
          diffuseColor.rgb*=1.-.164*stripMask((p.y-.914+.057*p.z)*407.);
        }else if(tailoring.w>3.5){
          // Follow the textile through arm bends. A second mesh here
          // would sink below the surface as the shirt creases.
          // Light and shadow flank each tuck. Their profile follows the
          // bind-space cut so the thread direction turns with each sleeve.
          float u=abs(p.x);
          float h=p.y;
          float side=sign(p.x);
          float turn=sin(27.*p.x+6.*h+9.*p.z);
          float drape=0.;
          if(tailoring.w<5.5){
            float chest=smoothstep(.82,1.02,h)*(1.-smoothstep(1.29,1.438,h));
            float seam=(u-.159-.35*(1.435-h)+.013*turn)*550.;
            float q=(h-1.085-1.09*u+.018*turn+.023*side)*33.;
            float q2=(h-.987-.237*u-.013*turn)*61.;
            float q3=(h-1.031-.36*u-.017*turn)*65.;
            float pinch=(u-.115-.017*sin(h*15.+3.*side))*49.;
            float fold=exp(-q*q)-1.24*exp(-(q-.916)*(q-.916));
            float hem=exp(-q2*q2)-1.41*exp(-(q2-1.)*(q2-1.));
            float hem2=exp(-q3*q3)-1.11*exp(-(q3-1.12)*(q3-1.12));
            float drop=exp(-pinch*pinch)-1.14*exp(-(pinch+.94)*(pinch+.94));
            drape=.144*chest*(fold*smoothstep(.046,.156,u)+.72*drop+.79*hem+.84*hem2);
            drape-=.13*exp(-seam*seam)*smoothstep(1.345,1.432,h);
          }else{
            float elbow=1.-smoothstep(.023,.141,abs(h-1.129));
            float tuck=(h-1.357+(u-.202)*.95+.012*sin(17.*p.z+side))*54.;
            float gather=sin(137.*h+49.*p.z+77.*u+side);
            drape=.086*gather*elbow+.215*(exp(-tuck*tuck)-1.25*exp(-(tuck-.93)*(tuck-.93)));
            drape-=.147*smoothstep(1.282,1.392,h)*(1.-smoothstep(.149,.182,u));
          }
          diffuseColor.rgb*=1.+drape;
          float y=abs(p.y-1.282);
          float aa=max(.00055,.56*fwidth(y));
          float band=1.-smoothstep(.0155-aa,.0155+aa,y);
          float hem=1.-smoothstep(.001-aa,.001+aa,abs(y-.0213));
          if(mod(tailoring.w,2.)<.5)
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.575,.498,.398)*(1.+drape),band*.91+hem*.52);
          diffuseColor.rgb*=1.+.433*weave;
        }else if(tailoring.w > 2.5){
          // The lids move in the vertex stage. Project the iris into
          // that opening, including foreshortening when looking down.
          vec2 opening=(xy-vec2(.032,1.62974))*1000.;
          vec2 direction=vec2(sign(p.x)*gaze.x,gaze.y);
          vec2 eye=opening-direction;
          eye+=.0041*direction*dot(direction,eye);
          float aa=clamp(length(fwidth(eye))*.324,.31,6.);
          float r=length(eye);
          float a=atan(eye.y,eye.x+.0001);
          float ray=(texture2D(weaveMap,vec2(a*.31831,r*.011)).g-.5)*.67;
          float iris=1.-smoothstep(5.93-aa,5.93+aa,r);
          float light=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b);
          vec3 pigment=diffuseColor.rgb/max(.01,light);
          float pupil=smoothstep(2.58-aa,2.58+aa,r);
          float fleck=smoothstep(2.,3.5,r)*(1.-smoothstep(4.51,5.61,r));
          vec3 brown=mix(vec3(.012,.008,.006),.083*pigment*(1.+ray),fleck);
          brown=mix(vec3(.005,.003,.003),brown,pupil);
          float line=opening.x*opening.x*.014;
          float lid=opening.y+line-.53*gaze.y-.043*opening.x;
          float shade=.596*smoothstep(-3.56,3.23,lid);
          vec2 spot=opening-.63*direction-vec2(sign(p.x)*1.74,1.51);
          float glint=exp(-dot(spot,spot)/(.55+.084*aa))*.417/(1.+aa*aa*.153);
          float corner=smoothstep(3.64,14.31,abs(opening.x));
          float tear=1.-smoothstep(-13.4,-10.1,opening.x);
          vec3 white=mix(vec3(.234,.218,.207),vec3(.129,.091,.083),corner);
          white+=tear*vec3(.071,-.017,-.001);
          float water=stripMask(opening.y+3.41-.32*gaze.y-.81*line);
          vec3 reflected=vec3(.008,.011,.014)*smoothstep(-.66,2.71,lid)*iris;
          diffuseColor.rgb=light*(mix(white,brown,iris)*(1.-shade)+reflected+vec3(glint+.018*water));
          diffuseColor.rgb*=1.-.532*smoothstep(2.68,4.46,lid);
        }else if(tailoring.w > 1.5){
          float fibre=texture2D(weaveMap,vec2(5.45*p.x-sign(p.x)*5.17*p.y,1.04*p.y)).g-.5;
          diffuseColor.rgb=mix(vec3(.044,.024,.015),diffuseColor.rgb,.443)*(1.+1.521*fibre);
          float tail=smoothstep(.035,.055,xy.x)+1.-smoothstep(.012,.021,xy.x);
          diffuseColor.rgb*=1.+.912*tail;
        } else if(tailoring.w > .5) {
          // Keep skin grain in the same local coordinates as the
          // moving face. Mip filtering removes it at room scale.
          vec2 uvSkin=p.xy+vec2(.258,.416)*p.z;
          float fine=texture2D(weaveMap,uvSkin*6.11).g-.5;
          float tint=texture2D(weaveMap,uvSkin*.587).g-.5;
          sheen=.66+.279*fine;
          diffuseColor.rgb*=1.+.079*fine+.038*tint;
          if(p.y>1.52 && p.z>.032){
            // Millimetres from the midsagittal plane and nasal tip.
            vec2 q=vec2(abs(p.x),p.y-1.6)*1000.;
            vec2 eye=q-vec2(32.,29.);
            float aa=clamp(length(fwidth(q))*.34,.35,6.);
            float spread=smoothstep(.032,.073,p.z);
            // The crease above the lid sits deeper under the brow.
            float arch=eye.y-8.57+.0217*eye.x*eye.x-.021*eye.x;
            float brow=eye.y-14.8+.012*eye.x*eye.x-.077*eye.x;
            float shadow=spotMask(vec2(.047*eye.x,.177*brow));
            float t=clamp((q.x-14.1)/42.9,0.,1.);
            float browLine=q.y-43.69-.72*sign(p.x)-4.48*sin(3.21*t)+1.58*t+12.3*max(0.,t-.614);
            float strand=texture2D(weaveMap,vec2((q.x-(.35+1.4*t)*q.y)*.004,.001*q.y)).g-.5;
            float tuft=stripMask(browLine*(.283+.136*t))*(.487+.493*strand)*
              smoothstep(10.8,19.6,q.x)*(1.-smoothstep(34.,57.6,q.x));
            float fold=spotMask(vec2(.063*eye.x,1.126*arch));
            float socket=spotMask(eye*vec2(.047,.079));
            float bag=eye.y+8.46-.0126*eye.x*eye.x+.036*eye.x;
            float under=spotMask(vec2(.066*eye.x,.594*bag));
            float lower=spotMask(vec2(.067*eye.x,.503*(bag-2.92)));
            float inner=spotMask((eye+vec2(13.31,.87))*vec2(.208,.25));
            float bridge=spotMask((q-vec2(9.2,18.))*vec2(.116,.058));
            float warm=spotMask((q-vec2(44.,4.+.147*q.x))*vec2(.046,.054));
            // Nasal tip, soft shadow under the alae and nostrils.
            float flush=spotMask((q+vec2(0.,2.))*vec2(.061,.107));
            float nostril=spotMask((q-vec2(9.91,-8.5+.238*(q.x-9.91)))*vec2(.343,.763));
            float wing=spotMask((q-vec2(17.89+.044*q.y,-5.74))*vec2(.449,.209));
            float base=spotMask((q+vec2(0.,8.45))*vec2(.067,.337));
            float septum=spotMask((q+vec2(0.,8.6))*vec2(.253,.31));
            float crease=spotMask((q-vec2(13.-q.y*.51,-12.))*vec2(.291,.089));
            float underLip=spotMask((q+vec2(0.,36.8))*vec2(.067,.249));
            float philtrum=spotMask((q+vec2(0.,16.15))*vec2(.198,.223));
            // Project the lip seam from the same asymmetric arc as the
            // mesh. The instructor can open this seam while speaking.
            float a=q.x/24.5;
            float m=q.y+25.8-(1.26+.97*a*a)*a*a-.84*a*sign(p.x)
              +.78*stripMask((q.x-7.4)/5.3)-.19*stripMask(q.x/3.45);
            float width=max(0.,1.-a*a);
            float gap=max(0.,gaze.x)*width*sqrt(width);
            float aperture=m;
            m+=clamp(-m,0.,gap);
            float cupid=1.97*stripMask((q.x-5.92)*.241)-.637*stripMask(q.x*.223);
            float top=(4.35+cupid)*width;
            float bottom=-6.53*width;
            float lip=(1.-smoothstep(top-1.14-aa,top+1.09+aa,m))*smoothstep(bottom-.92-aa,bottom+.996+aa,m)*(1.-smoothstep(.81,1.05,a));
            float line=(1.-smoothstep(.076,.996+aa,abs(m)))*(1.-smoothstep(.83,1.07,a));
            float hollow=spotMask((q-vec2(24.16,-23.22))*vec2(.386,.448));
            float shade=.181*socket+.348*fold+.173*under-.087*lower+.159*bridge+.143*shadow+.112*inner+tuft+
              .624*nostril+.177*wing+.061*base-.206*septum+.137*crease+
              .278*hollow+.103*underLip+.143*philtrum;
            // Warm coloration across the cheeks, cooler at the temples
            // and jaw. A few flecks cluster on the nose and upper cheek.
            float grain=texture2D(weaveMap,uvSkin*2.21).g-.5;
            float scatter=smoothstep(.244,.467,grain)*smoothstep(-.329,.232,tint);
            float spots=scatter*min(1.,.83*warm+flush);
            float forehead=spotMask((q-vec2(0.,61.))*vec2(.031,.069));
            sheen+=spread*(.372+.447*warm+.69*flush+.48*forehead+.631*grain);
            float temple=spotMask((q-vec2(62.,26.))*vec2(.067,.058));
            vec3 hue=vec3(.078,-.155,-.088)*warm+vec3(.093,-.135,-.062)*flush+
              vec3(.051,-.066,-.039)*socket+vec3(.121,-.149,-.079)*inner+
              vec3(-.097,-.043,-.009)*temple+vec3(.079,-.036,-.071)*tint;
            diffuseColor.rgb*=max(vec3(.134),1.+spread*(hue-shade+.089*grain-spots*vec3(.293,.333,.344)));
            vec3 upper=vec3(.961,.591,.662);
            vec3 bottomTint=vec3(1.069,.686,.755);
            diffuseColor.rgb*=mix(vec3(1.),mix(upper,bottomTint,smoothstep(-.15,2.8,-m)),lip*spread);
            float wet=stripMask((m+3.79)*.78)*width;
            diffuseColor.rgb*=1.+spread*(.117*wet-.517*line);
            if(gap>0.){
              float apertureMask=(1.-smoothstep(-aa,aa,aperture))*smoothstep(-gap-aa,-gap+aa,aperture);
              float teeth=smoothstep(-2.68,-1.49,aperture)*smoothstep(3.65,6.7,gap);
              vec3 cavity=vec3(.026,.006,.006)+teeth*vec3(.216,.191,.17);
              diffuseColor.rgb=mix(diffuseColor.rgb,cavity,apertureMask*spread*smoothstep(.0,1.9,gap));
            }
            }else if(p.y>1.567 && xy.x>.069 && abs(p.z)<.027){
            // Cartilage sits around the ear canal on a tilted plane.
            float y=(p.y-1.611)*1000.;
            float ear=smoothstep(.069,.081,xy.x)*(1.-smoothstep(.013,.027,abs(p.z)));
            vec2 e=vec2(p.z*1000.-6.4+.206*y-.321*(xy.x*1000.-72.),y);
            float rim=length(e*vec2(.063,.037));
            float shell=stripMask((rim-.805)*8.5);
            float groove=stripMask((rim-.596)*8.12);
            float concha=spotMask((e-vec2(3.6,-3.))*vec2(.171,.109));
            diffuseColor.rgb*=1.+ear*(vec3(.037,-.246,-.201)+.275*shell-.199*groove-.248*concha);
          }else if(xy.x>.123 && p.y<1.29){
            // Small warm shifts over knuckles and elbows. The crease
            // on the inside of the elbow follows the flexion axis.
            float thumb=xy.x-.226;
            float joint=stripMask((p.y-1.122)*27.);
            float bones=stripMask((p.y-.77-.196*p.z)*88.);
            float cuff=stripMask((p.y-.871+.16*p.z)*133.);
            float elbow=stripMask((p.y-1.119+.19*thumb)*227.)*smoothstep(-.013,.015,p.z);
            float narrow=stripMask((thumb+.163*(p.y-.985)+.004*sin(57.*p.y))*176.);
            float blue=narrow*stripMask((p.y-.991)*13.)*smoothstep(-.018,.013,p.z);
            float muscle=stripMask((p.y-1.017)*20.)*sin(92.*thumb+64.*p.z+10.*p.y);
            float edge=stripMask((p.y-1.241)*40.);
            float warm=.74*joint+bones+.65*cuff;
            vec3 hue=warm*vec3(.049,-.152,-.122)+blue*vec3(-.11,.011,.039);
            diffuseColor.rgb*=1.+hue-.162*elbow+.052*muscle-.129*edge+.058*tint;
            sheen*=.52+.362*bones+.044*tint;
          }
        } else {
          diffuseColor.rgb *= 1. + weave * .421;
        }
        float shade = smoothstep(1.565,1.66,p.y) * (1. - smoothstep(1.67,1.685,p.y));
        diffuseColor.rgb *= 1. - .43*hatShade*shade*smoothstep(.03,.081,p.z);
      `,
        )
        .replace(
          '#include <envmap_fragment>',
          `
        #include <envmap_fragment>
        float rim = 1. - abs(dot(normal,normalize(vViewPosition)));
        vec3 root=sqrt(max(vec3(0.),outgoingLight));
        float catchEdge=(tailoring.w>2.5 && tailoring.w<3.5) ? .26 : 1.;
        outgoingLight += min(root*.092,vec3(.061)) * rim*rim*catchEdge;
        // Broad, low-energy highlights from overhead light. Preserve
        // skin tint in shadows and keep the sheen relative to the light
        // already falling on the surface, including outdoor night walks.
        if(isSkin || isHair || isGlove){
          vec3 n=inverseTransformDirection(normal,viewMatrix);
          vec3 v=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
          vec3 halfVector=normalize(v+vec3(.342,.913,.378));
          float halfway=max(dot(n,halfVector),0.);
          if(isGlove){
            float highlight=.664*pow(halfway,16.)+.336*pow(halfway,51.);
            outgoingLight+=min(root,vec3(.389))*vec3(.164,.216,.284)*sheen*(.19+highlight);
          }else if(isSkin){
            float gloss=.68*pow(halfway,25.)+.32*pow(halfway,8.);
            float key=max(dot(n,normalize(v+vec3(-.23,.39,.16))),0.);
            vec3 bounce=vec3(.131,.145,.17)*(gloss+.39*pow(key,31.))*sheen;
            float tilt=clamp(dot(n,vec3(.34,.63,.124)),-.5,.64);
            vec3 wrap=vec3(.028,.009,.004)*(1.-tilt);
            // Soft fill from the lower half-space. Limit highlights on
            // faces in direct sun and on the lower edge of the nose.
            float face=smoothstep(1.514,1.551,p.y)*smoothstep(.037,.082,p.z);
            float underNose=spotMask(vec2((p.y-1.594)*144.,p.x*64.));
            float floorLight=face*max(-n.y,0.)*(.074+.572*underNose);
            outgoingLight=outgoingLight*(1.+.153*tilt)+root*(bounce+wrap+diffuseColor.rgb*floorLight);
            outgoingLight/=1.+.141*face*max(vec3(0.),outgoingLight-.29);
          }else{
            // A broad reflection runs across the direction of growth.
            float tilt=dot(along,halfVector);
            float lobe=pow(max(0.,1.-tilt*tilt),14.);
            float width=pow(halfway,4.);
            float glint=(.013+.096*lobe+.109*width)*smoothstep(.02,.81,halfway);
            outgoingLight+=min(root,vec3(.224))*vec3(.883,.957,1.107)*glint*max(.28,1.+.72*fibres);
          }
        }
      `,
        )
  }
  material.addEventListener('dispose', () => map.dispose())
  return material
}
