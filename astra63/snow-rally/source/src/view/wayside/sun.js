// A little moisture suspended between the ridges catches the low sun.
// The screen-facing slices all follow the directional light. The depth
// buffer lets the nearest branches, hollow and snowbanks cut across them.
import * as T from '../../../lib/three.module.js';

export function haze(world) {
    if(world.stage.id===1)return;
    const dusk=world.stage.id===2,position=[],index=[],depth=[];
    function slice(distance,radius,opacity,focus,height) {
        const first=position.length/3;
        for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
            position.push(x,y,dusk?height:0);
            depth.push(distance,radius,opacity,focus);
        }
        index.push(first,first+1,first+2,first,first+2,first+3);
    }
    slice(1410,.231,dusk?.514:.136,.917,.151);
    slice(277,.32,dusk?.153:.134,.04,.143);
    slice(128,.304,dusk?.109:.096,.036,.136);
    slice(52,.289,dusk?.069:.042,.022,.129);
    const g=new T.BufferGeometry();
    g.setIndex(index);
    g.setAttribute('position',new T.Float32BufferAttribute(position,3));
    g.setAttribute('stratum',new T.Float32BufferAttribute(depth,4));
    const m=new T.ShaderMaterial({
        uniforms:{
            sunDirection:{value:world.sun},amber:{value:new T.Color(dusk?0xff8041:0xffba70)},
        },
        transparent:true,blending:T.AdditiveBlending,depthWrite:false,
        vertexShader:`
            uniform vec3 sunDirection;
            attribute vec4 stratum;
            varying vec2 offset;
            varying vec2 strength;
            void main(){
                vec3 ray=mat3(viewMatrix)*normalize(sunDirection+vec3(0.,position.z,0.));
                offset=position.xy;
                strength=stratum.zw;
                ray.xy+=offset*stratum.y;
                gl_Position=projectionMatrix*vec4(ray*stratum.x,1.);
            }`,
        fragmentShader:`
            varying vec2 offset,strength;
            uniform vec3 amber;
            void main(){
                float d=dot(offset,offset);
                if(d>1.)discard;
                float high=exp(-134.*d);
                float soft=exp(-3.7*d);
                float warm=exp(-18.*d);
                float value=(.58*soft+.53*warm+high*strength.y*1.41)*(1.-smoothstep(.72,1.,d));
                vec3 c=mix(amber,vec3(1.,.844,.586),high*.79+warm*.21);
                gl_FragColor=vec4(c,value*strength.x);
                #include <colorspace_fragment>
            }`,
    });
    const object=new T.Mesh(g,m);
    object.name='Low sun in the firs';
    object.frustumCulled=false;
    object.renderOrder=-4;
    world.add(object,world.track.last*.5,world.track.last,world.track.last);
}
