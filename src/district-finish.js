import * as T from 'three'
import { houseFinish } from './district-house-finish.js'

// Noise stays in metre or bay coordinates. No additional image, texture
// fetch or moving screen-space pattern is required for the district.
export const scatter = `
float districtHash(vec2 p) {
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
`

// All the roofs and walls share one draw call. The facade pattern is a
// scale cue only. The aerial classification supplies roof tint and does
// not identify individual windows, doors, materials or occupancy.
export function districtFinish() {
  const material = new T.MeshLambertMaterial({ vertexColors: true })
  material.onBeforeCompile = (s) => {
    const vary = 'varying vec2 bay; varying vec4 fabric;\n'
    s.vertexShader =
      'attribute vec4 envelope;\n' +
      vary +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        bay=uv;
        fabric=envelope;`,
      )
    s.fragmentShader =
      vary +
      scatter +
      `
      // Average a stripe across the projected pixel. This keeps narrow
      // recesses and seams from flickering at the end of a street.
      float band(float d,float r,float w) {
        float t=max(.001,.54*w);
        return clamp((min(d+t,r)-max(d-t,-r))/(2.*t),0.,1.);
      }
      ${houseFinish}
      vec3 roofCover(vec3 paint,vec2 pixel,float edge,float de) {
        float seed=fract(-fabric.w);
        float pitched=step(1.,-fabric.w);
        vec2 pitch=mix(vec2(2.16,4.7),vec2(.59,10.),pitched);
        vec2 strip=(bay+seed)/pitch;
        vec2 ends=fract(strip+.5)-.5;
        float size=max(pixel.x,pixel.y);
        float seams=band(ends.x,.032,pixel.x/pitch.x);
        float flashing=band(ends.y,.018,pixel.y/pitch.y);
        float value=1.+(districtHash(floor(strip))-.5)*.071*(1.-smoothstep(.42,1.75,size));
        value-=(.23*seams+.099*flashing)*(1.-smoothstep(.5,2.1,size));
        value+=pitched*.192*band(bay.y,.135,pixel.y);
        float drip=band(edge-.34,.175,de);
        float cap=band(edge,.178,de);
        return paint*(value-.339*drip+.29*cap);
      }
      // Elevations behind Central. Each front uses a continuous bay
      // projection, independent of slight steps in the laser footprint.
      vec3 centralWall(vec3 paint,vec2 pixel) {
        vec2 cell=fract(bay)-.5;
        float pane=districtHash(floor(bay));
        float focus=1.-smoothstep(.21,.84,max(pixel.x,pixel.y));
        vec3 shade=vec3(.031,.044,.049)*(.78+.65*pane);
        if(fabric.w<3.5) {
          // Seven levels of balconies, solid parapets and alternating
          // screens. Average the slats across large pixels.
          vec3 slab=vec3(.485,.459,.374);
          float deck=band(bay.y-3.58,3.66,pixel.y);
          float rail=band(cell.y+.33,.196,pixel.y);
          float screen=mod(floor(bay.x)+floor(bay.y),2.);
          float grooves=cos(6.283185*bay.x*22.)*(1.-smoothstep(.011,.027,pixel.x));
          float stile=band(fract(bay.x*2.+.5)-.5,.019,pixel.x*2.);
          vec3 glass=mix(shade*1.41,slab*.84,stile);
          vec3 bal=mix(glass,slab,rail);
          vec3 slats=vec3(.134,.173,.136)*(1.+.52*grooves);
          bal=mix(bal,slats,screen*.77);
          float joint=band(fract(bay.y+.5)-.5,.045,pixel.y);
          bal=mix(bal,slab,joint);
          vec3 crown=mix(paint*.91,glass*1.12,band(bay.y-8.02,.442,pixel.y));
          crown=mix(crown,slab,band(bay.y-8.825,.092,pixel.y));
          return mix(crown,mix(vec3(.19,.184,.146),bal,focus),deck);
        }
        float glass=band(cell.x,.438,pixel.x)*band(cell.y-.058,.354,pixel.y);
        vec3 lower=mix(paint,shade*1.18,glass);
        if(fabric.w>5.5) {
          float three=1.-step(6.5,fabric.w);
          vec3 masonry=paint;
          // The first red brick corner is painted buff on the street.
          if(fabric.w==6.25)masonry=vec3(.49,.383,.239);
          float store=smoothstep(.96+three,1.02+three,bay.y);
          float lite=band(cell.x,.296-.092*three,pixel.x)*band(cell.y-.044,.26,pixel.y);
          float lip=band(cell.y-.316,.031,pixel.y)*band(cell.x,.369,pixel.x);
          vec3 wall=mix(masonry,shade*1.27,lite)+masonry*lip*.38;
          wall=mix(wall,mix(masonry,shade,glass),store);
          float architrave=band(bay.y-.118,.047,pixel.y);
          return wall*(1.-.38*architrave-.115*band(bay.y-1.-three,.049,pixel.y));
        }
        if(fabric.w>4.5)return lower;
        float centre=band(bay.x-7.5,2.5,pixel.x);
        float lintel=band(bay.y-.105,.045,pixel.y);
        float banding=band(bay.y-1.031,.071,pixel.y);
        float light=band(cell.x,.212+.132*centre,pixel.x)*band(cell.y-.074,.241,pixel.y);
        light*=1.-centre*band(cell.x,.043,pixel.x);
        vec3 upper=mix(paint,shade,light);
        vec3 wall=mix(upper,lower,smoothstep(.97,1.1,bay.y));
        return mix(wall,vec3(.062,.091,.078),max(lintel,banding));
      }
      vec3 streetWall(vec3 paint,vec2 pixel,float angle) {
        if(fabric.w>=3.)return centralWall(paint,pixel);
        float above=fabric.x;
        float seed=fract(fabric.w);
        vec2 unit=fract(bay)-.5;
        float course=1.-smoothstep(.26,.69,max(pixel.x,pixel.y));
        float facade=districtHash(floor(bay)+vec2(seed*69.,seed*45.));
        float spot=districtHash(floor(bay*vec2(4.,9.)));
        float pattern=floor(fabric.w);
        float paired=step(1.5,pattern);
        float broad=step(.5,pattern);
        float width=clamp((.607+.157*seed+.146*broad)/max(1.,fabric.y),.14,.24);
        float height=clamp((.773+.149*fract(seed*11.))/fabric.z,.198,.26);
        float frame=band(unit.x,width+.035,pixel.x)*band(unit.y+.012,height+.034,pixel.y);
        float opening=band(unit.x,width,pixel.x)*band(unit.y+.012,height,pixel.y);
        float casing=band(unit.y-height-.025,.029,pixel.y)*band(unit.x,width+.063,pixel.x);
        vec3 reveal=mix(vec3(.031,.042,.051),vec3(.118,.165,.209),
             clamp(.123+.451*facade-.886*unit.y+.347*(1.-angle),0.,1.));
        float post=band(unit.x,.014+.012*paired,pixel.x)*broad;
        float rail=band(unit.y+.101,.012,pixel.y)*(1.-paired);
        reveal=mix(reveal,paint*.76,course*(post*.73+rail*.43));
        float clear=step(0.,bay.y)*step(2.24,fabric.y)*smoothstep(.19,.81,above);
        float crown=band(bay.y-.109,.046,pixel.y);
        float ledge=band(unit.y-.49,.026,pixel.y);
        float value=1.+course*(.078*(spot-.5)+.053*(facade-.5));
        value+=.238*crown-.084*ledge*broad;
        vec3 wall=paint*value;
        wall*=1.-.552*max(frame-opening,0.)*clear;
        wall=mix(wall,reveal,opening*clear);
        wall+=paint*casing*clear*.52;
        return wall*(.47+.53*smoothstep(-.32,2.19,above));
      }
      ` +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        vec2 projected=fwidth(bay);
        float edge=min(fabric.x,min(fabric.y,fabric.z));
        float de=max(.018,fwidth(edge));
        if(fabric.w<0.) diffuseColor.rgb=roofCover(diffuseColor.rgb,projected,edge,de);
        else if(fabric.w>=7.5){
          vec3 n=normalize(vNormal),v=normalize(vViewPosition);
          vec3 glint=inverseTransformDirection(reflect(-v,n),viewMatrix);
          diffuseColor.rgb=houseWall(diffuseColor.rgb,projected,abs(dot(n,v)),glint);
        }else diffuseColor.rgb=streetWall(diffuseColor.rgb,projected,abs(dot(normalize(vNormal),normalize(vViewPosition))));
      `,
      )
  }
  return material
}
