import * as T from 'three'
import { studentGlass } from './court-glass.js'
import { diningFront } from './layout.js'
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
    exteriorPoint=position;paneNormal=normal;paneSeed=.37;
    aperture=vec4(position.z*.116,(position.y-20.96)*.326,8.62,3.067);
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
    #ifdef ROSE_GLASS
      // Rippled glass reflects the trees, lawn and sky over the coloured
      // panes. Oblique views pick up a stronger reflection. The material's
      // emissive map transmits the warm light of the hall after sunset.
      float band=length(aperture.xy);
      float edge=1.-smoothstep(.4,.485,band);
      float tilt=.061+.118*edge+.039*warp;
      float diffuseSky=.011+.002*warp;
      outgoingLight+=mix(vec3(diffuseSky),vec3(.001),atNight)+
                     outside*(tilt+.43*fresnel)*(.47+.53*edge);
    #elif defined(UNLIT_BLOCK)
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
      // The broad office panes in the December photographs are very
      // bright above the sill. Generic screens, furniture silhouettes and
      // suspended luminaires suggest depth through the glazing. They are
      // procedural light masks, independent of any real interior layout.
      if (office>.5) {
        vec2 nearPlane=at+dir*1.083;
        vec2 rear=at+dir*3.222;
        float cell=nearPlane.x*(.389+.067*paneSeed)+paneSeed;
        float cellNoise=fract(sin(floor(cell)*72.445+paneSeed*9.59)*124.64);
        float u=abs(fract(cell)-.5);
        float v=nearPlane.y;
        float aa=clamp(fwidth(v)+fwidth(u),.012,.128);
        float desk=(1.-smoothstep(.28,.28+aa,u))*(1.-smoothstep(.054,.054+aa,abs(v-.679)));
        float support=(1.-smoothstep(.015,.015+aa,abs(u-.218)))*(1.-smoothstep(.645,.645+aa,v));
        float bandHeight=.784+cellNoise*.368;
        float panel=(1.-smoothstep(.061,.076+aa,u))*(1.-smoothstep(.091,.091+aa,abs(v-bandHeight)));
        float post=(1.-smoothstep(.016,.016+aa,u))*(1.-smoothstep(.19,.19+aa,abs(v-.843)));
        float shadow=max(max(panel,post)*step(.59,cellNoise),max(desk,support));
        float wash=1.-.729*shadow*large*step(.292,cellNoise);
        float shutter=step(.79,paneSeed)*smoothstep(.6,.78,at.y/span);
        float bar=abs(fract(rear.x*.281+paneSeed)-.5);
        float dividerTone=mix(.27,1.,smoothstep(.02,.052+aa,bar));
        float glassy=.128+.533*smoothstep(-.25,.45,rear.y)+.279*sin(rear.x*2.38)*cos(rear.y*.5);
        float backWall=max(.148,glassy)*dividerTone*(.716+.285*on);
        float white=mix(backWall,.734+.067*cos(x*9.),ceiling)+fixture*1.86;
        white=mix(white,.392+.033*cos(at.y*56.),shutter);
        vec3 hall=mix(vec3(.956,.782,.506),vec3(1.,1.,.938),.339+.24*ceiling);
        float backlit=atNight*atNight;
        vec3 lamplit=hall*(white*wash+.086)*mix(1.723,1.365,large);
        vec3 sheen=outside*mix(vec3(.27,.36,.384),vec3(.94),backlit);
        vec3 dimLight=daylight*.196+.094*hall*backWall*wash;
        vec3 window=mix(dimLight,lamplit,backlit);
        float front=mix(.531,.201,backlit)+.353*fresnel;
        baseGlass=mix(window,sheen,front)+vec3(.006);
      }
      // Smoked daylight glass in the Student Center tower. The recessed
      // doors and single deep transom are in shade below the extended bay.
      // Narrow spandrels line up with the rails on the projecting glass.
      if (tower>.5) {
        float h=exteriorPoint.y;
        float door=1.-step(7.,h);
        float bay=step(7.,h)*step(h,14.6);
        float shade=mix(.54,.256,door);
        float strip=abs(h-10.669);
        float backing=1.-smoothstep(.22,.32,strip);
        vec3 indoor=glow*mix(.044,1.088,atNight)+.086*daylight;
        vec3 tint=mix(vec3(.52,.631,.677),vec3(.416,.46,.414),door);
        float sheen=min(.93,.39+fresnel*.39+.121*sky-.177*atNight);
        vec3 interior=mix(indoor, vec3(.024,.033,.041),backing*bay*.65);
        vec3 surface=mix(interior, outside*tint, sheen*shade*1.41);
        baseGlass=surface+.0033;
      }
      // Upper court. The end bays have three visible floors, while the
      // high wall at the foot of the lawn glows through horizontal slats.
      // Generic light wells suggest depth without a view into any room.
      bool endBay=exteriorPoint.x < -79.6 && abs(exteriorPoint.z)<23.3;
      bool loungeBay=abs(exteriorPoint.x - (${diningFront.x}))<.57 && abs(exteriorPoint.z)<8.1;
      if((endBay || loungeBay) && paneNormal.x<-.8){
        float h=exteriorPoint.y-7.16;
        float level=loungeBay?0.:step(4.145,h)+step(7.14,h);
        float baseY=level<.5?0.:(level<1.5?4.145:7.14);
        float high=loungeBay?8.45:(level<.5?4.145:3.02);
        vec2 local=vec2(exteriorPoint.z,h-baseY);
        float depth=loungeBay?6.34:3.82;
        vec2 rear=local+depth*dir;
        float distTop=(high-local.y)/max(.018,dir.y);
        float upper=smoothstep(high-.029,high+.028,rear.y);
        float lower=1.-smoothstep(-.013,.035,rear.y);
        float lateral=local.x+dir.x*min(depth,distTop);
        float part=fract((rear.x+.38)/(loungeBay?2.61:3.45));
        float vertical=smoothstep(.018,.055,part)*(1.-smoothstep(.943,.985,part));
        float bottom=mix(.36,.83,smoothstep(.24,1.91,rear.y));
        float panel=step(.53+.136*cos(level*4.7),part)*step(.19,rear.y)*step(rear.y,2.36);
        float wall=mix(.115,.869,vertical)*mix(1.,.21,panel)*bottom;
        float spread=1.-smoothstep(.08,.494,abs(fract(lateral/3.22)-.5));
        float strip=1.-smoothstep(.038,.055,abs(fract(lateral/1.66)-.5));
        float track=1.-smoothstep(.16,.18,abs(fract(distTop/1.43)-.5));
        float overhead=mix(.17,.58,spread)+strip*(.21+track*1.68);
        float deck=.057+.188*(1.-smoothstep(.22,.99,-rear.y));
        float field=mix(mix(wall,deck,lower),overhead,upper);
        // Dark horizontal edges and a wash of bounced light just
        // above the floor. Vary the fixed lamp positions by floor.
        vec2 mid=local+dir*1.309;
        float rim=abs(fract((mid.x+level*.533)*.482)-.5);
        float shade=(1.-smoothstep(.21,.25,rim))*smoothstep(.18,.26,mid.y)*(1.-smoothstep(.78,.96,mid.y));
        field*=1.-.78*shade;
        float reveal=smoothstep(.025,.121,local.y)*smoothstep(.084,.173,high-local.y);
        float edgeLight=smoothstep(.19,.68,abs(exteriorPoint.z)-19.14);
        float strength=loungeBay?.865+.94*(1.-smoothstep(.24,2.97,abs(h-4.1))):.575+.51*edgeLight;
        vec3 warmth=mix(vec3(1.,.878,.572),vec3(1.14,1.02,.472),loungeBay?.74:edgeLight);
        float falloff=1.-.32*smoothstep(2.4,high,rear.y);
        float leftLight=loungeBay?.85+.15*cos((lateral-.67)*1.076):.71+.27*cos(1.24*lateral+2.11);
        vec3 well=strength*warmth*mix(.061,1.293,atNight)*field*reveal*falloff*leftLight;
        if(!loungeBay){
          float stripLight=(1.-smoothstep(.035,.066,abs(fract(rear.x*.421)-.5)))*smoothstep(.74,1.,rear.y)*(1.-smoothstep(2.18,2.44,rear.y));
          well+=stripLight*edgeLight*atNight*vec3(1.18,.973,.683);
        }
        float sheen=mix(.54,loungeBay?.105:.20,atNight)+.48*fresnel;
        vec3 sheenColor=reflection*mix(vec3(.92,.986,1.08),vec3(.371,.543,.813),atNight);
        baseGlass=mix(well+.17*daylight,sheenColor,min(.94,sheen))+.004;
      }
      baseGlass*=mix(vec3(1.),vec3(.291,.462,.391),office*(1.-atNight));
      // Light from rooms
      baseGlass*=mix(vec3(1.),vec3(.527,.725,.696),tower*(1.-atNight));
      ${studentGlass}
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
