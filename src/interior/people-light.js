import { studioBounce } from './studio-light.js'

// Figures are reused across levels. Bind to the same local light volume
// as the architecture without retaining a released floor or recompiling
// when a stair switches the active level.
export function peopleLight() {
  let floor
  const names = [
    'lightOffset',
    'lightVolume',
    'diffuseReturn',
    'volumeOrigin',
    'volumeScale',
    'interiorDay',
    'windowTint',
    'studio',
  ]
  const values = Object.fromEntries(
    names.map((k) => [
      k,
      {
        get value() {
          return floor?.[k]?.value
        },
      },
    ]),
  )
  function attach(mat, figure = false) {
    const compile = mat.onBeforeCompile
    const key = mat.customProgramCacheKey() + (figure ? '-indoor-skin' : '-indoor-figures')
    mat.customProgramCacheKey = () => key
    mat.onBeforeCompile = function (shader, renderer) {
      compile.call(this, shader, renderer)
      Object.assign(shader.uniforms, values)
      shader.vertexShader =
        'varying vec3 roomPoint; uniform float lightOffset;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
        #include <project_vertex>
        roomPoint=(modelMatrix*vec4(transformed,1.)).xyz;
        roomPoint.y+=lightOffset;
        `,
        )
      shader.fragmentShader =
        source +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec3 faceNormal=inverseTransformDirection(normal,viewMatrix);
        vec3 lamp=figureIrradiance(roomPoint,faceNormal);
        outgoingLight+=reflectedLight.indirectDiffuse*(lamp-1.);
        // A small grazing highlight softens the transition from the
        // lit side of a head or sleeve to the background.
        float edge=1.-abs(dot(normal,normalize(vViewPosition)));
        outgoingLight+=.061*edge*edge*lamp*sqrt(max(vec3(0.),outgoingLight));
        ${
          figure
            ? `
        ${studioBounce}
        // A horizontal hand sees much more of the ceiling than a
        // face. Compress bright skin highlights before the room's
        // low-dynamic-range buffer can clip the channels separately.
        if(isSkin){
          float peak=max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b);
          float over=max(peak-.263,0.);
          float compressed=.263+over/(1.+over*2.11);
          outgoingLight*=min(1.,compressed/max(.001,peak));
        }`
            : ''
        }
        #include <opaque_fragment>
      `,
        )
    }
  }
  return {
    attach,
    get floor() {
      return floor
    },
    use: (uniforms) => {
      floor = uniforms
    },
  }
}

const source = `
varying vec3 roomPoint;
uniform highp sampler3D lightVolume;
uniform sampler2D diffuseReturn;
uniform vec3 volumeOrigin,volumeScale,windowTint;
uniform float interiorDay,studio;

vec3 figureIrradiance(vec3 p,vec3 n) {
  vec3 cell=(p-volumeOrigin)*volumeScale;
  vec3 reach=n*volumeScale;
  // Compare the clear side of the moving surface with the opposite
  // side. Samples already include occlusion by walls and furniture.
  vec4 nearField=texture(lightVolume,(cell+.115*reach).xzy);
  vec4 sourceSide=texture(lightVolume,(cell+.61*reach).xzy);
  vec4 otherSide=texture(lightVolume,(cell-.41*reach).xzy);
  vec2 slope=clamp((sourceSide.rg-otherSide.rg)*1.66,vec2(-.37),vec2(.51));
  vec2 incoming=max(vec2(0.),mix(nearField.rg,sourceSide.rg,.59)+.947*slope);
  vec2 bounce=texture2D(diffuseReturn,cell.xz+.45*reach.xz).rg;
  float t=(mix(nearField.a,sourceSide.a,.54)*255.-128.)/127.;
  vec3 bulb=vec3(1.,.934,.857)+t*vec3(-.057,.063,.181);
  vec3 sky=vec3(.736,.868,1.)+.176*windowTint;
  float exposed=.86+.234*n.y+.159*max(0.,n.y);
  float occlusion=1.-.34*max(0.,sourceSide.b-.19*otherSide.b)-.126*nearField.b;
  vec3 lamp=bulb*(incoming.r*1.19*exposed+.388*bounce.r);
  vec3 outdoor=sky*incoming.g*1.258+vec3(.398,.393,.392)*bounce.g;
  vec3 fill=vec3(.361,.378,.399)*(.816+.184*interiorDay);
  return (fill+(1.38-.38*interiorDay)*lamp+interiorDay*outdoor)*occlusion;
}
`
