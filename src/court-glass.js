import { studentLevels } from './wing-bays.js'

// Daylight in the projecting bay is seen through the short returns as well
// as reflected from the courtyard. Intersect a view ray with the bay's
// actual floor levels and side panes. This is an optical approximation,
// independent of the interior room renderer. No extra render pass.
export const studentGlass = `
      if(tower>.5 && atNight<.96) {
        float opacity=1.-atNight;
        vec3 neutral=mix(baseGlass,vec3(dot(baseGlass,vec3(.272,.645,.083))),.624);
        float top=step(14.62,exteriorPoint.y);
        vec3 wallGlass=mix(neutral*.89,neutral*vec3(.87,.923,.946),top);
        float bay=step(7.395,exteriorPoint.y)*(1.-top);
        if(bay>.5){
          // At the projecting bay the bay-to-landing line is x=-.44.
          // Test side, slab, or soffit first, then the recessed landing.
          vec3 q=exteriorPoint;
          float level=step(${studentLevels[2] - 206},q.y);
          float sill=mix(${studentLevels[1] - 206},${studentLevels[2] - 206},level);
          float head=mix(${studentLevels[2] - 206},${studentLevels[3] - 206},level)-.086;
          float tX=(q.x+.44)/max(-sight.x,.0001);
          float tZ=(1.769-q.z*sign(sight.z))/max(abs(sight.z),.0001);
          float tY=(sight.y<0.?q.y-sill:head-q.y)/max(abs(sight.y),.0001);
          float t=max(.013,min(tX,min(tY,tZ)));
          vec3 pos=q+t*sight;
          float highlight=smoothstep(.015,.162,pos.x+.445);
          float paneEdge=1.-smoothstep(1.68,1.784,abs(pos.z));
          float layer=.54+.13*level+.23*max(0.,sight.y);
          if(tX<=min(tY,tZ)){
            // A shallow side reveal and the line of shade at the lobby.
            float h=pos.y-sill;
            layer=.51+.22*smoothstep(0.,.94,head-pos.y)+.12*smoothstep(1.,1.69,abs(pos.z));
            layer*=.86+.14*smoothstep(.15,.66,h);
          } else if(tY<tZ) {
            layer=mix(.82,1.42,highlight)*(.88+.12*paneEdge);
            layer*=sight.y>0.?1.:.72;
          } else {
            // Seen through the short side panes, the opposite steel
            // jamb and rails move relative to the near frame.
            float railDist=min(abs(pos.y-8.334),abs(pos.y-12.503));
            railDist=min(railDist,abs(pos.y-11.031));
            float returns=mix(.43,1.,smoothstep(.011,.062,railDist));
            layer=(1.16+.31*highlight)*returns;
          }
          float floorLine=1.-smoothstep(.12,.224,abs(q.y-11.184));
          float lintel=1.-smoothstep(.01,.26,head-q.y);
          vec3 returnLight=mix(vec3(.058,.078,.085),vec3(.084,.127,.128),step(tZ,tY)*step(tZ,tX));
          vec3 through=returnLight*layer*(1.-.54*floorLine)*(1.-.19*lintel);
          wallGlass=mix(through,neutral,.31+.43*fresnel);
        }
        if(top>.5){
          float family=fract((exteriorPoint.z+1.455)/.7275);
          float reveal=1.-smoothstep(.003,.1,min(family,1.-family));
          float shadow=1.12-.31*smoothstep(20.21,22.14,exteriorPoint.y);
          wallGlass=wallGlass*shadow+.024*reveal;
        }
        wallGlass+=vec3(.0035,.0047,.0051)*smoothstep(3.2,6.6,exteriorPoint.y);
        baseGlass=mix(baseGlass,wallGlass,opacity);
      }
      // The high narrow bays of the front wings have pale roller
      // shades at different heights in the November 2024 panorama.
      if(exteriorPoint.x< -7.74 && exteriorPoint.x> -9.7 && paneNormal.x>.9 &&
          abs(exteriorPoint.z)>5.45 && abs(exteriorPoint.z)<25.2 && exteriorPoint.y>7.201) {
        float z=abs(exteriorPoint.z);
        float y=exteriorPoint.y;
        float mesh=step(20.,z);
        float upper=step(11.,y);
        float face=step(7.51,z);
        float innerShade=(1.-upper)*mesh*smoothstep(8.072,8.134,y);
        // Mixed partially open shades, set back from the common glass.
        float bayId=floor((z-8.06)/3.13);
        float screen=fract(sin(27.12*bayId+12.7*sign(exteriorPoint.z)+27.*floor(y*.29))*6836.74);
        float localY=y+dir.y*.139;
        float cutoff=mix(8.41,mix(12.48,15.667,step(14.42,y)),upper)+.55*fract(18.3*screen);
        float closed=step(.748,screen)*(1.-mesh)*smoothstep(cutoff,cutoff+.035,localY);
        float shade=max(closed,innerShade)*face;
        float shadow=mix(.84,1.,smoothstep(.14,.96,abs(y-14.33)));
        vec3 opened=baseGlass*vec3(.622,.603,.52);
        opened+=vec3(.011,.013,.012);
        vec3 screenLight=mix(vec3(.258,.292,.278),vec3(.342,.369,.348),innerShade);
        screenLight+=.04*(screen-.5);
        vec3 textile=mix(screenLight,opened,.18+.23*fresnel);
        baseGlass=mix(baseGlass,mix(opened,textile,shade)*shadow,(1.-atNight)*.95);
      }
`
