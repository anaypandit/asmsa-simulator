import * as T from 'three'
import { reflectedScene } from './reflections.js'

export function glazing(env, closed = false) {
  const glass = new T.MeshLambertMaterial({ emissive: 0x192a36, emissiveIntensity: 0.54 })
  glass.userData.excludeLighting = true
  glass.defines = closed ? { UNLIT_BLOCK: 1 } : {}
  glass.onBeforeCompile = (s) => {
    const vary =
      'varying vec3 exteriorPoint; varying vec3 paneNormal; varying float paneSeed; varying vec4 aperture;\n'
    s.vertexShader =
      vary +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    #ifdef USE_INSTANCING
    exteriorPoint=(instanceMatrix*vec4(position,1.)).xyz;
    paneNormal=normalize(mat3(instanceMatrix)*normal);
    // Express the aperture and hit position in metres on this face.
    vec3 scale3=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    float side=step(.5,abs(normal.x));
    aperture=vec4(mix(position.x,position.z,side),position.y,
                  mix(scale3.x,scale3.z,side),scale3.y);
    paneSeed=fract(sin(dot(instanceMatrix[3].xyz,vec3(12.312,41.39,27.74)))*7762.33);
    #else
    exteriorPoint=position;paneNormal=normal;paneSeed=.5;aperture=vec4(0.,0.,1.,1.);
    #endif`,
      )
    s.fragmentShader =
      vary +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec3 sight=normalize(exteriorPoint-cameraPosition);
    vec3 ray=reflect(sight,normalize(paneNormal));
    float azimuth=ray.x*5.5+ray.z*6.7;
    float ridge=.11+.038*sin(azimuth)+.017*sin(3.2*azimuth)+.013*cos(12.*azimuth);
    float sky=smoothstep(ridge-.083,ridge+.083,ray.y);
    float sunlit=smoothstep(.04,.91,ray.y);
    float hue=paneSeed;
    float warp=sin(ray.z*6.6+ray.x*14.+ray.y*21.)+.15*cos(ray.y*77.+azimuth);
    float cloud=smoothstep(.48,.97,warp)*smoothstep(.24,.69,ray.y);
    vec3 blue=mix(vec3(.47,.66,.71),vec3(.063,.22,.42),sunlit);
    blue=mix(blue,vec3(.74,.76,.74),cloud*.28);
    vec3 reflection=mix(vec3(.026,.073,.067)*(1.+.16*warp),blue,sky);
    // Exterior reflection
    float atNight=smoothstep(.022,.79,emissive.r);
    float incidence=abs(dot(sight,normalize(paneNormal)));
    float fresnel=pow(1.-incidence,3.);
    vec2 rim=(.5-abs(aperture.xy))*aperture.zw;
    float seal=mix(.4,1.,smoothstep(.015,.185,min(rim.x,rim.y)));
    float variation=.62+.29*hue;
    vec3 daylight=max(vec3(.008),outgoingLight-emissive)*variation;
    float reflectivity=.41+.16*sky+.35*fresnel;
    vec3 outside=reflection*mix(vec3(.92,.99,1.04),vec3(.037,.053,.094),atNight);
    #ifdef UNLIT_BLOCK
      // Smoke-tinted windows in the former hospital and Pine Street span.
      // Retain sky reflections at grazing angles without lighting the rooms.
      vec3 smoked=mix(vec3(.29,.32,.41),vec3(.66,.69,.74),fresnel);
      outgoingLight=mix(daylight*.44+.003,outside*smoked,reflectivity)*seal;
    #else
      // Refracted light behind glass depends on viewpoint. These are
      // generic bands of light and shade, never a model of real rooms.
      vec3 horizontal=vec3(paneNormal.z,0.,-paneNormal.x);
      vec2 dir=vec2(dot(sight,horizontal),sight.y)/max(.14,incidence);
      float width=aperture.z;
      float height=max(.2,aperture.w);
      float floors=max(1.,floor(height/3.72+.47));
      float span=height/floors;
      vec2 at=vec2(aperture.x*width,fract((aperture.y+.5)*floors)*span);
      float large=smoothstep(2.4,4.1,width+height*.33);
      float tall=smoothstep(1.7,3.12,height);
      float on=(.4+paneSeed)*.67;
      float activeLight=mix(smoothstep(.42,.61,on),1.,max(large,tall));
      float cool=clamp(.27+paneSeed*.63,0.,1.);
      // Light in the tower is paler than the broad warm CIC windows.
      float tower=step(-10.,exteriorPoint.x)*step(exteriorPoint.x,3.)*step(abs(exteriorPoint.z),6.);
      float plaza=step(111.,exteriorPoint.x)*step(61.,exteriorPoint.z);
      cool=mix(mix(cool,.04,plaza),.97,tower);
      float office=step(-.76,exteriorPoint.x)*step(exteriorPoint.x,34.)*step(13.65,exteriorPoint.z)*step(exteriorPoint.z,46.9);
      cool=mix(cool,.37+.17*paneSeed,office);
      vec3 tone=mix(vec3(1.21,.69,.233),vec3(1.,1.027,.88),cool);
      float back=3.91+paneSeed*.65;
      vec2 hit=at+dir*back;
      float topDist=(span-at.y)/max(.01,dir.y);
      float ceiling=smoothstep(.02,.17,dir.y)*(1.-smoothstep(back-.15,back+.08,topDist));
      float nearBottom=smoothstep(-.06,.32,hit.y);
      float x=at.x+dir.x*min(back,topDist);
      vec2 st=vec2(x/2.86,topDist/1.76);
      vec2 fw=clamp(fwidth(st)*.56,vec2(.009),vec2(.5));
      vec2 bulb=1.-smoothstep(vec2(.228,.092)-fw,vec2(.228,.092)+fw,abs(fract(st)-.5));
      float fixture=ceiling*bulb.x*bulb.y*smoothstep(.15,.55,topDist);
      float ceilingTone=.62+.064*cos(x*15.)+.052*cos(topDist*8.);
      float band=abs(fract((hit.x+paneSeed*4.)/3.92)-.5);
      float edge=smoothstep(.01,.064+min(.12,fwidth(hit.x)*.16),band);
      float backTone=mix(.29,.81,edge)*(.37+.23*clamp(hit.y/span,0.,1.));
      backTone*=.77+.19*sin(hit.x*1.27)+.04*cos(hit.x*7.2);
      float value=mix(backTone,ceilingTone,ceiling)*mix(.3,1.,nearBottom);
      float hot=1.17*fixture+.07*ceiling;
      float deep=1.-smoothstep(.48,.63,abs(at.y/span-.5));
      value*=deep*(.9+.1*cos(2.4*at.x));
      // A few smaller lites are behind partially lowered blinds.
      float closedShade=(1.-tall)*step(.68,paneSeed)*smoothstep(.38,.43,at.y/span);
      float louver=.88+.09*sin(at.y*74.);
      value=mix(value,.66*louver,closedShade);
      hot*=1.-closedShade;
      // The CAB has brightly lit floor-to-ceiling windows. Suggest
      // low partitions in those bays with a view-dependent silhouette.
      float section=fract((x+.87*paneSeed)*.464);
      float detail=(1.-smoothstep(.212,.265,abs(section-.5)))*smoothstep(.47,.53,hit.y)*(1.-smoothstep(.959,1.062,hit.y));
      float screen=mix(.09,.47,step(.44,paneSeed))*(1.-ceiling)*large;
      value=mix(value,(value*1.6+.235+.065*on)*(1.-detail*screen),office);
      activeLight=mix(activeLight,1.,office);
      vec3 glow=tone*(value+hot)*(.62+.57*on)*activeLight;
      float power=mix(.065,1.23,atNight);
      vec3 transmit=daylight*mix(.64,.38,atNight)+glow*power;
      vec3 baseGlass=mix(transmit,outside,reflectivity*(1.-.36*atNight))+.007;
      // The Academic Building's tall, narrow lites appear nearly
      // black in the daytime plaza view. Keep subtle interior light.
      float slot=step(7.,height)*(1.-step(.64,width));
      vec3 smokedSlot=.0035+outside*.078+glow*(.012+.179*atNight);
      outgoingLight=mix(baseGlass,smokedSlot,slot)*seal;
    #endif
    #include <opaque_fragment>`,
      )
    reflectedScene(s, env)
  }
  return glass
}
