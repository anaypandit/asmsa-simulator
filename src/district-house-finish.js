// Shared with the distant buildings. Board spacing and shingle coursing
// are scale cues. Attenuate sub-pixel seams rather than drawing more
// geometry on the skyline. Openings use unit-square UVs.
export const houseFinish = `
vec3 houseWall(vec3 paint,vec2 pixel,float angle,vec3 reflected) {
  float kind=floor(fabric.w+.5);
  float tone=1.+.065*(districtHash(floor(bay*vec2(6.3,7.6)))-.5)*(1.-smoothstep(.114,.214,max(pixel.x,pixel.y)));
  if(kind>=14.) {
    vec2 rim=min(bay,1.-bay);
    float inset=smoothstep(.048-pixel.x*.35,.092+pixel.x*.35,rim.x)
           *smoothstep(.031-pixel.y*.4,.058+pixel.y*.4,rim.y);
    float shadow=band(bay.y-.959,.028,pixel.y);
    float sky=smoothstep(.029,.397,reflected.y+.119*(bay.y-.71)+.039*cos(reflected.x*17.));
    vec3 pane=mix(vec3(.03,.042,.037),vec3(.153,.184,.216),
                  .59*sky+.436*smoothstep(.14,.85,bay.y));
    pane*=.83+.307*fabric.z+.47*(1.-angle);
    pane+=vec3(.03,.039,.043)*sky;
    float h=band(bay.y-.484,.012,pixel.y);
    float v=band(bay.x-.5,.018,pixel.x);
    if(kind==14.){
      float grille=band(bay.y-.758,.008,pixel.y);
      pane=mix(pane,vec3(.014,.017,.017),max(max(h,v),grille));
      pane*=1.-.71*band(rim.y-.052,.022,pixel.y);
      paint*=1.-.29*band(rim.x-.064,.023,pixel.x);
      pane*=1.-.47*shadow;
    } else if(kind==15.) {
      pane=paint*(.54+.48*band(bay.y-.29,.178,pixel.y)*band(bay.x-.5,.32,pixel.x));
      pane=mix(pane,vec3(.062,.078,.078),band(bay.y-.721,.186,pixel.y)*band(bay.x-.5,.31,pixel.x));
      paint=vec3(.681,.642,.559);
    } else if(kind==16.) {
      inset=smoothstep(.006,.021,rim.x);
      float stripe=band(fract(bay.y*4.+.5)-.5,.022,pixel.y*4.);
      float lights=band(fract(bay.x*4.)-.5,.417,pixel.x*4.)*band(bay.y-.859,.079,pixel.y);
      pane=mix(paint*(.8-.35*stripe),vec3(.036,.042,.052),lights);
    } else if(kind==17.) {
      pane=vec3(.273,.162,.088)*(.86+.14*districtHash(floor(bay*vec2(10.,3.))));
    } else {
      float upper=band(bay.y-.746,.007,pixel.y);
      pane*=.686;
      pane*=1.-.47*shadow;
      pane=mix(pane,vec3(.439,.442,.421),max(max(h,v*.83),upper));
      paint*=1.-.49*band(rim.x-.067,.02,pixel.x);
    }
    return mix(paint,pane,inset)*(.91-shadow*.37);
  }
  if(kind==9.||kind==10.||kind==12.) {
    float lap=step(9.5,kind)*(1.-step(11.5,kind));
    float pitch=mix(.335,.136,lap);
    float s=mix(bay.x,bay.y,lap)/pitch;
    float ds=mix(pixel.x,pixel.y,lap)/pitch;
    float line=fract(s)-.5;
    float relief=band(line,.079,ds)*.157-band(line+.112,.035,ds)*.395;
    tone+=(relief-lap*line*.116)*(1.-smoothstep(.53,1.23,ds));
    tone*=.674+.326*smoothstep(.021,.63,fabric.y);
    tone*=.973+.042*fabric.z;
  }
  if(kind==11.||kind==13.) {
    vec2 scale=kind==11.?vec2(2.62,5.72):vec2(3.66,9.);
    vec2 p=bay*scale;
    p.x+=.5*mod(floor(p.y),2.);
    vec2 edge=fract(p+.5)-.5;
    vec2 coverage=pixel*scale;
    float groove=max(band(edge.x,.023,coverage.x),band(edge.y,.046,coverage.y));
    tone+=(.201*(districtHash(floor(p))-.5)-.36*groove)*(1.-smoothstep(.56,1.42,max(coverage.x,coverage.y)));
  }
  return paint*tone*(.58+.42*smoothstep(-.11,1.31,fabric.x));
}
`
