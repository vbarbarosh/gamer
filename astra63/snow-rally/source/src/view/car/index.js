// Snow Rally · an original mid-1980s privateer hatchback.
// Local +X is right, -Z is forward, +Y is up. The origin lies on the
// ground halfway between the axles, before road pitch and body roll.
import * as T from '../../../lib/three.module.js';
import {Panels,unit} from './panels.js';
import {livery} from './paint.js';
import {exterior} from './finish.js';
import {body,rearWiper,WIPER_BASE} from './body.js';
import {ends,wing,accretion,CAR_LAMPS} from './lamps.js';
import {cabin} from './cabin.js';
import {wheel} from './wheels.js';

export {CAR_LAMPS};
export {PAINTS} from './paint.js';

const AXLES=[[-.765,.325,-1.24],[.765,.325,-1.24],[-.765,.325,1.24],[.765,.325,1.24]];
const stock=[];

// One opaque buffer per static shell. Lenses share its material, with
// independent brake, headlight and exhaust terms. All paint options use
// exactly the same geometry. Rivals share their two wheel moulds too.
function shapes(quality) {
    if(stock[quality])return stock[quality];
    const b=new Panels(),glass=new Panels(),set={};
    body(b,glass,quality);
    ends(b,quality);
    wing(b,quality);
    cabin(b,quality);
    accretion(b,quality);
    if(quality) {
        set.glass=glass.geometry();
        set.wheels=[-1,1].map(k=>{
            const w=new Panels();
            wheel(w,quality,k);
            return w.geometry();
        });
        if(quality===2){
            const w=new Panels();
            rearWiper(w);
            set.wiper=w.geometry();
        }
    } else {
        for(const p of AXLES)wheel(b,0,Math.sign(p[0]),p);
    }
    set.body=b.geometry();
    stock[quality]=set;
    return set;
}

function mesh(name,shape,material,shadow=false) {
    const m=new T.Mesh(shape,material);
    m.name=name;
    m.castShadow=shadow;
    m.receiveShadow=true;
    return m;
}

// The glow is a shallow lens bloom on the car itself. Road lighting and
// the moving exhaust plume belong to the stage effects in the scene.
let flares;
function bloom(signals) {
    if(!flares) {
        const points=[],uv=[],colours=[],indices=[];
        const add=(p,w,h,mode)=>{
            const [x,y,z]=p,sign=Math.sign(z),base=points.length/3;
            for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
                points.push(x+w*a*sign,y+h*b,z+.021*sign);
                uv.push(a,b);
                colours.push(mode);
            }
            indices.push(base,base+1,base+2,base+2,base+3,base);
        };
        CAR_LAMPS.stop.forEach(p=>add(p,.352,.211,1));
        CAR_LAMPS.headlights.forEach(p=>add(p,.335,.265,2));
        CAR_LAMPS.spots.forEach(p=>add(p,.337,.298,2));
        flares=new T.BufferGeometry();
        flares.setAttribute('position',new T.Float32BufferAttribute(points,3));
        flares.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
        flares.setAttribute('typeLamp',new T.Float32BufferAttribute(colours,1));
        flares.setIndex(indices);
        flares.computeBoundingSphere();
    }
    const mat=new T.ShaderMaterial({
        uniforms:{uDrive:signals},
        transparent:true,blending:T.AdditiveBlending,depthWrite:false,
        vertexShader:`
            attribute float typeLamp;
            varying float mode;
            varying vec2 offset;
            void main(){
                mode=typeLamp;
                offset=uv;
                gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
            }`,
        fragmentShader:`
            uniform vec4 uDrive;
            varying vec2 offset;
            varying float mode;
            void main(){
                float d=dot(offset,offset);
                float soft=(1.-smoothstep(.0,1.,d))*(.127+.218*exp(-d*7.));
                bool brake=mode<1.5;
                vec3 rgb=brake?vec3(1.,.026,.006):vec3(1.,.827,.453);
                float power=brake?.107*uDrive.y+.78*uDrive.x:.538*uDrive.y;
                gl_FragColor=vec4(rgb,soft*power);
                #include <colorspace_fragment>
            }`,
    });
    const m=new T.Mesh(flares,mat);
    m.name='Lens bloom';
    return m;
}

export function createCar(index=0,paint=0,detail=true) {
    const high=detail&&index===0, model=shapes(high?2:1);
    const root=new T.Group(), near=new T.Group();
    root.name=index?'Rival '+index:'Vantor RT4 • 27';
    near.name='Full body';
    const signals={value:new T.Vector4(0,1,0,0)};
    const map=livery(index,paint,high), material=exterior(map,signals);
    const shell=mesh('Coachwork',model.body,material,true);
    near.add(shell,mesh('Glass',model.glass,exterior(null,signals,true)));
    const wheels=AXLES.map(([x,y,z],i)=>{
        const m=mesh(['FL','FR','RL','RR'][i],model.wheels[i%2],material,high);
        m.rotation.order='YXZ';
        m.position.set(x,y,z);
        near.add(m);
        return m;
    });
    let blade;
    if(high) {
        const pivot=new T.Group();
        pivot.name='Rear window spindle';
        pivot.position.fromArray(WIPER_BASE);
        pivot.rotation.x=-.86;
        blade=mesh('Rear wiper',model.wiper,material);
        pivot.add(blade);
        near.add(pivot,bloom(signals));
        root.add(near);
    }else{
        const lod=new T.LOD(),low=mesh('Distant silhouette',shapes(0).body,material);
        low.visible=false;
        lod.addLevel(near,0);
        lod.addLevel(low,28,.13);
        root.add(lod);
    }
    function step({spin=0,steer=0,brake=0,lights=true,travel,time=0,load=0}={}) {
        for(let i=0;i<4;i++){
            const wheel=wheels[i];
            wheel.rotation.x=-spin;
            wheel.rotation.y=i<2?-steer:0;
            wheel.position.y=.325+(travel?.[i]||0);
        }
        // A slow intermittent wipe. Reverse and replay scrubbing preserve
        // the sweep because the phase uses the supplied race clock.
        if(blade) {
            const sweep=unit((time%5.8-2.67)/1.124);
            blade.rotation.z=-1.108*(1-Math.cos(sweep*Math.PI*2));
        }
        const hot=.058+unit(load)**1.62*(.373+.067*Math.sin(time*34.7)+.035*Math.sin(time*65.6));
        signals.value.set(unit(brake),lights?1:0,hot,0);
    }
    step();
    function repaint(choice) {
        const texture=livery(index,choice,high);
        if (material.map===texture) return;
        material.map.dispose();
        material.map=texture;
    }
    return {root,step,repaint};
}
