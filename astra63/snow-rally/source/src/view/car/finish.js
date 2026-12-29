import * as T from '../../../lib/three.module.js';
import {finish,darken} from './panels.js';
import {UV} from './paint.js';

const clearcoat=uv=>finish(0xffffff,.309,.087,.706,0,uv);

export const enamel=clearcoat(UV.constant('base'));
export const band=clearcoat(UV.constant('band'));
export const edge=clearcoat(UV.constant('edge'));
export const leftPaint=clearcoat(UV.side(-1));
export const rightPaint=clearcoat(UV.side(1));
export const flank=k=>k<0?leftPaint:rightPaint;
export const bonnet=clearcoat(UV.top);
export const hatch=clearcoat(UV.rear);
export const nose=clearcoat(UV.front);
export const UNDER=finish(0x151825,.86,.04,.021);
export const BLACK=finish(0x11151e,.557,.14,.192);
export const RUBBER=finish(0x252731,.85,.016,.026);
export const PLASTIC=finish(0x323640,.558,.104,.158);
export const DULL=finish(0x535461,.353,.408,.414);
export const STEEL=finish(0x9ca5ab,.241,.614,.898);
export const MAGNESIUM=finish(0xf0ecdf,.28,.284,.571);
export const SNOW=finish(0xdce6f4,.876,.01,.03);
export const SHADOW=finish(0x171c2a,.9,0,.03);
export const GLASS=finish(0x0b1624,.186,.337,.80);
export const TINT=finish(0x091326,.229,.391,.991);
export const DARK_GLASS=finish(0x121f2b,.206,.278,.874);
export const MIRROR=finish(0x72809a,.09,.91,1);
export const SEAM=darken(UNDER,.54);
export const DARK_RED=finish(0x601324,.325,.075,.533);
export const RED=finish(0xf22413,.234,.067,.419,1);
export const LIGHT=finish(0xede2c9,.167,.25,.618,2);
export const AMBER=finish(0xfe7c10,.291,.147,.418,4);
export const ICE=finish(0x94a2b3,.263,.335,.47);
export const HONEY=finish(0xffbf4f,.275,.093,.43,4);
export const HOT=finish(0x9f3510,.33,.222,.226,3);
export const GRID=finish(0xffffff,.64,.26,.23);
export const MARK=finish(0xffffff,.485,.08,.28);

const varying=`varying vec4 vCarFinish;
`;
const functions=`
uniform vec4 uDrive;
// A small alpine skyline in linear light. The reflection is stationary
// in the world, so yaw, camber and a camera orbit move it across the car.
vec3 rallySky(vec3 ray) {
    float x=ray.x*2.7+ray.z*1.23;
    float ridge=.157+.071*sin(x*3.93+1.44)+.058*sin(x*6.66)+.026*sin(x*16.);
    float pine=abs(fract(x*21.)-.5)*.084 + .061*sin(x*31.);
    float snow=smoothstep(.15,.43,-ray.y);
    vec3 rock=mix(vec3(.051,.067,.087),vec3(.385,.453,.54),smoothstep(.06,.172,ray.y));
    rock=mix(rock,vec3(.78,.826,.894),snow);
    vec3 sky=mix(vec3(.917,.881,.772),vec3(.273,.46,.701),smoothstep(.117,.86,ray.y));
    float light=smoothstep(ridge-.019,ridge+.031,ray.y);
    vec3 env=mix(rock,sky,light);
    float forest=1.-smoothstep(-.017+pine,.013+pine,ray.y);
    return mix(env,vec3(.051,.073,.095),forest*(1.-snow));
}
`;
const optics=`
    float enamel=vCarFinish.z;
    if(enamel>.10) {
        vec3 viewDir=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-viewDir,normal),viewMatrix);
        float edgeLight=1.-saturate(dot(viewDir,normal));
        float fresnel=.033+.386*pow(edgeLight,3.);
        vec3 reflection=rallySky(ray);
        #ifdef RALLY_GLASS
            float alpha=clamp((enamel>.9?.734:.512)+edgeLight*.403,.51,.968);
            outgoingLight=mix(outgoingLight,reflection,.073+.814*fresnel);
            diffuseColor.a*=alpha;
        #else
            float intensity=enamel*(fresnel+.284*metalnessFactor);
            if(enamel>.68 && metalnessFactor<.13){
                outgoingLight+=diffuseColor.rgb*.189;
                intensity*=.84;
            }
            outgoingLight+=reflection*intensity;
        #endif
    }
    float lamp=vCarFinish.w;
    if (lamp>.5) {
        if(lamp<1.5) {
            float strength=.146+.29*uDrive.y+1.942*uDrive.x;
            outgoingLight+=diffuseColor.rgb*vec3(1.,.32,.38)*strength;
            outgoingLight+=vec3(.173,.029,.012)*uDrive.x;
        } else if(lamp<2.5) {
            float core=.31;
            #ifdef USE_MAP
                vec2 local=vec2(vMapUv.x,1.-vMapUv.y)*2048.;
                if(local.y<1300.) {
                    vec2 offset=(local-vec2(1862.,1119.))/178.;
                    core=exp(-dot(offset,offset)*2.34);
                } else {
                    vec2 offset=(local-vec2(1862.,1378.))/vec2(178.,68.);
                    core=exp(-dot(offset,offset)*1.76);
                }
            #endif
            float transmission=.327+.717*diffuseColor.r;
            vec3 lit=vec3(1.,.844,.605)*(.433+core*1.072)*transmission;
            outgoingLight=mix(outgoingLight*.718,lit+outgoingLight*.248,uDrive.y);
        } else if(lamp<3.5) {
            outgoingLight+=vec3(1.,.122,.017)*uDrive.z;
        } else {
            outgoingLight+=diffuseColor.rgb*(.186+.291*uDrive.y);
        }
    }
`;

export function exterior(texture,signals,glass=false) {
    const m=new T.MeshStandardMaterial({
        name:glass?'Laminated glass':'RT4 painted metal',
        vertexColors:true,roughness:1,metalness:0,map:glass?null:texture,
        transparent:glass,side:glass?T.DoubleSide:T.FrontSide,depthWrite:!glass,
    });
    m.forceSinglePass=true;
    m.customProgramCacheKey=()=>glass?'rt4-glass-1':'rt4-coach-1';
    m.onBeforeCompile=shader=>{
        shader.uniforms.uDrive=signals;
        shader.vertexShader='attribute vec4 finish;\n'+varying+shader.vertexShader
            .replace('#include <begin_vertex>','#include <begin_vertex>\n vCarFinish=finish;');
        shader.fragmentShader=(glass?'#define RALLY_GLASS\n':'')+varying+shader.fragmentShader
            .replace('void main() {',functions+'\nvoid main() {')
            .replace('#include <roughnessmap_fragment>','float roughnessFactor = vCarFinish.x;')
            .replace('#include <metalnessmap_fragment>','float metalnessFactor = vCarFinish.y;')
            .replace('#include <opaque_fragment>',optics+'\n#include <opaque_fragment>');
    };
    return m;
}
