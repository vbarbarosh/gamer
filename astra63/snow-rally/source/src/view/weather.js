import * as T from '../../lib/three.module.js';
import {random,smooth} from '../core/math.js';
import {CAR_LAMPS} from './car/index.js';

function cloud(world,capacity,shader) {
    const {scene}=world;
    const geo=new T.BufferGeometry();
    function data(name,n) {
        const a=new T.BufferAttribute(new Float32Array(capacity*n),n);
        geo.setAttribute(name,a);
        return a;
    }
    const position=data('position',3),vector=data('vector',3),shape=data('shape',4);
    const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{
        tex:{value:world.snow},sun:{value:world.sun},air:{value:new T.Color(world.theme.top)},time:{value:0},
        span:{value:710},wind:{value:world.stage.wind},sunlight:{value:new T.Color(world.theme.sun)}},
        ...shader});
    const group=new T.Points(geo,mat);
    group.name='Windblown snow';
    group.frustumCulled=false;
    const size=new T.Vector4();
    group.onBeforeRender=(renderer,scene,camera)=>{
        mat.uniforms.span.value=renderer.getCurrentViewport(size).w*camera.projectionMatrix.elements[5]*.5;
    };
    group.renderOrder=13;
    scene.add(group);
    return {group,geo,position,vector,shape,uniforms:mat.uniforms};
}

function snowfall(world,rnd) {
    const count=Math.floor([580,2350,970][world.stage.id]*(world.settings.quality===0?.52:1));
    const {position,shape,uniforms}=cloud(world,count,{
        vertexShader:`
            uniform float time,span,wind;
            attribute vec4 shape;
            varying float opacity;
            void main(){
                vec3 size=vec3(64.,24.,64.);
                vec3 offset=position+vec3(time*wind*6.8+1.5*sin(time*.8+shape.w),-time*shape.x,time*wind*2.);
                vec3 rel=mod(offset-cameraPosition,size)-.5*size;
                vec4 pos=viewMatrix*vec4(rel+cameraPosition,1.);
                float depth=max(.04,-pos.z);
                float w=shape.y*span/depth;
                opacity=shape.z*(1.-smoothstep(19.,31.,length(rel)))*smoothstep(1.3,4.,depth)*min(1.,w*.69);
                gl_Position=projectionMatrix*pos;
                gl_PointSize=clamp(w,1.,16.);
            }`,
        fragmentShader:`
            uniform vec3 air,sunlight;
            varying float opacity;
            void main() {
                vec2 q=gl_PointCoord*2.-1.;
                float cover=opacity*(1.-smoothstep(.06,1.,dot(q,q)));
                gl_FragColor=vec4(air*.9+sunlight*.44,cover);
                #include <colorspace_fragment>
            }`,
    });
    for (let i=0;i<count;i++) {
        position.setXYZ(i,64*rnd(),24*rnd(),64*rnd());
        shape.setXYZW(i,.86+1.5*rnd(),.018+.046*rnd()**2,.38+.52*rnd(),rnd()*6.28);
    }
    return time=>{uniforms.time.value=time;};
}

function spray(world,rnd) {
    const cap=world.settings.quality===0?1040:2860;
    const {group,geo,position,vector,shape,uniforms}=cloud(world,cap,{
        vertexShader:`
            uniform float time,span,wind;
            attribute vec3 vector;
            attribute vec4 shape;
            varying vec4 vSeed;
            varying vec3 vLook;
            void main(){
                float age=time-shape.x;
                if (age<0. || age>=shape.y) {
                    gl_PointSize=1.;
                    gl_Position=vec4(2.,2.,2.,1.);
                    return;
                }
                float t=age/shape.y;
                float particle=1.-step(.0,shape.z);
                float plume=step(1.1,shape.y);
                vec3 p=position;
                float k=mix(4.3,.52,particle);
                p.xz+=vector.xz*(1.-exp(-k*age))/k;
                p.x+=wind*1.35*age;
                p.y+=mix(vector.y*age/(1.+age)-.47*age*age,vector.y*age-4.9*age*age,particle)+.37*plume*age;
                vec4 eye=viewMatrix*vec4(p,1.);
                float radius=abs(shape.z)*mix(.49+2.7*t,1.,particle);
                float d=max(.05,-eye.z);
                float size=clamp(span*radius/d,1.,420.);
                float cover=shape.w*min(1.,t*18.)*(1.-smoothstep(.31,1.,t))*smoothstep(.68,2.1,d);
                vLook=p-cameraPosition;
                vSeed=vec4(cover,particle,position.xz*.78+age*.16);
                gl_Position=projectionMatrix*eye;
                gl_PointSize=size;
            }`,
        fragmentShader:`
            uniform sampler2D tex;
            uniform vec3 air,sunlight,sun;
            varying vec4 vSeed;
            varying vec3 vLook;
            void main() {
                vec2 q=gl_PointCoord-.5;
                float r=dot(q,q);
                if (r>.249) discard;
                float grit=texture2D(tex,q*.46+vSeed.zw).b-.5;
                float f=1.-smoothstep(.002,.25,r);
                float dust=clamp(f*f*(.76+2.35*grit),0.,1.);
                float opacity=vSeed.x*mix(dust,smoothstep(.05,.79,f),vSeed.y);
                float glint=smoothstep(.5,.99,dot(normalize(vLook),sun));
                vec3 light=air*.72+sunlight*(.32+.34*glint+.35*vSeed.y);
                gl_FragColor=vec4(light,opacity);
                #include <colorspace_fragment>
            }`,
    });
    group.name='Tyre spray and exhaust';
    group.renderOrder=12;
    const dynamic=[position,vector,shape];
    dynamic.forEach(v=>v.setUsage(T.DynamicDrawUsage));
    geo.setDrawRange(0,0);
    let at=0,total=0;
    const trails=Array.from({length:6},()=>({until:0,tread:0}));
    const tip=new T.Vector3(),axis=new T.Vector3(),right=new T.Vector3();
    function emit(t,p,vx,vy,vz,life,radius,opacity) {
        position.setXYZ(at,p.x,p.y,p.z);
        vector.setXYZ(at,vx,vy,vz);
        shape.setXYZW(at,t,life,radius,opacity);
        at=(at+1)%cap;
        total=Math.min(cap,total+1);
    }
    function step(time,dt,race,fleet) {
        uniforms.time.value=time;
        if (dt<=0) return;
        const before=at;
        for (const c of race.cars) {
            if (Math.abs(c.s-race.cars[0].s)>84) continue;
            const trace=trails[c.id],body=fleet[c.id].root;
            const velocity=Math.abs(c.u),power=c.rpm/7500;
            axis.set(0,0,-1).applyQuaternion(body.quaternion);
            right.set(1,0,0).applyQuaternion(body.quaternion);
            if (velocity<9 && time>=trace.until) {
                tip.fromArray(CAR_LAMPS.exhaust).applyQuaternion(body.quaternion).add(body.position);
                const speed=1.6+power*4+rnd();
                emit(time,tip,-axis.x*speed+.19*(rnd()-.5),.37+.54*rnd(),-axis.z*speed,
                    1.24+.4*rnd(),.21+rnd()*.17,(.28+.17*power)*(1-velocity/10));
                trace.until=time+.054+.041*rnd();
            }
            if (velocity<1.1 || c.heave>.22) continue;
            const load=smooth(1.1,23,velocity);
            const spin=load*(.75+.42*c.gas)+.93*c.skid+.74*c.loose;
            const rate=(c.id===0?4.7:2.08)*(world.settings.quality===0?.62:1);
            trace.tread+=velocity*dt*rate;
            const n=Math.min(15,Math.floor(trace.tread));
            trace.tread-=Math.floor(trace.tread);
            for (let i=0;i<n;i++) for (const side of [-1,1]) {
                const delay=dt*(i+rnd())/n;
                const f=(c.u<0?1.32:-1.32)-c.u*delay;
                tip.copy(body.position).addScaledVector(axis,f).addScaledVector(right,side*(.78+.15*rnd())-c.v*delay);
                tip.y+=.105-c.heave;
                const speed=c.u*(.31+.46*rnd())-2.84*spin;
                const cross=(.68+3.16*rnd())*spin*side+.26*c.v;
                const lift=.48+spin*(.38+1.36*rnd());
                const vx=speed*axis.x+cross*right.x,vz=speed*axis.z+cross*right.z;
                const opacity=(.27+.32*spin)*(1-.45*c.ice)*(.64+.36*rnd());
                emit(time-delay,tip,vx,lift,vz,.51+rnd()*.49,(.38+.45*rnd())*(.67+spin*.45),opacity);
                if (rnd()<.77) {
                    const kick=lift*(.9+rnd()*.84);
                    emit(time-delay,tip,vx*.54,kick,vz*.54,kick*.185,-(.01+.031*rnd()),.8);
                }
            }
        }
        if (before!==at) {
            geo.setDrawRange(0,total);
            for (const a of dynamic) {
                const k=a.itemSize;
                if (before<at) a.addUpdateRange(before*k,(at-before)*k);
                else {
                    a.addUpdateRange(before*k,(cap-before)*k);
                    if (at) a.addUpdateRange(0,at*k);
                }
                a.needsUpdate=true;
            }
        }
    }
    return step;
}

export function weather(world,fleet) {
    const rng=random(world.stage.seed+537),flurry=snowfall(world,rng);
    const sprayStep=spray(world,rng);
    let time=0;
    return function step(race,dt) {
        time+=Math.min(.1,dt);
        flurry(time);
        sprayStep(time,Math.min(.1,dt),race,fleet);
    };
}
