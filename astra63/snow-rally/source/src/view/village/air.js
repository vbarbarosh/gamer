// A single translucent pass for drifting chimney puffs, the soft area
// around a lantern and the light reflected by the nearest snow bank.
import * as T from '../../../lib/three.module.js';
import {bank} from './layout.js';

const vertexShader=`
    attribute vec4 source;
    uniform float elapsed, breeze;
    varying vec2 offset;
    varying vec4 lamp;
    void main() {
        offset=uv;
        float mode=source.x;
        vec3 p=position;
        float age=0.;
        float size=source.y;
        if(mode<.5) {
            age=fract(source.z+elapsed*source.w);
            float gust=age*(3.52+9.3*breeze);
            p.x+=gust+.32*age*sin(6.2832*age+elapsed+source.z*32.);
            p.z+=gust*.42+.54*age*sin(elapsed*.63+source.z*41.);
            p.y+=.21+age*5.61;
            size*=.507+1.857*age;
        }
        vec4 mv=modelViewMatrix*vec4(p,1.);
        if(mode<1.5) {
            mv.xy+=size*uv;
            if(mode>.5)mv.z+=min(.334,size*.386);
        }
        float fade=1.-smoothstep(68.,179.,-mv.z);
        lamp=vec4(mode,age,source.z,fade);
        gl_Position=projectionMatrix*mv;
    }`;
const fragmentShader=`
    varying vec2 offset;
    varying vec4 lamp;
    uniform sampler2D relief;
    uniform float strength;
    void main() {
        float d=length(offset);
        if(d>1.||lamp.w<.001)discard;
        vec3 rgb;
        float alpha;
        if(lamp.x<.5) {
            float age=lamp.y;
            vec2 p=offset*.26+lamp.z+.086*age;
            float a=texture2D(relief,p).b+texture2D(relief,p*2.52).b-1.08;
            float cloud=1.-smoothstep(.0,.938,d+a*.59);
            alpha=cloud*.311*smoothstep(0.,.098,age)*pow(1.-age,1.1);
            rgb=mix(vec3(.71,.74,.773),vec3(.817,.868,.971),age);
        } else if(lamp.x<1.5) {
            float hot=exp(-d*d*42.);
            rgb=mix(vec3(1.,.303,.042),vec3(1.,.84,.49),hot);
            alpha=(.78*hot+.55*pow(1.-d,2.))*strength*lamp.z;
        } else if(lamp.x<2.5) {
            rgb=vec3(1.,.531,.182);
            alpha=.343*exp(-d*d*3.47)*(1.-smoothstep(.68,1.,d));
        } else {
            rgb=vec3(.035,.047,.094);
            alpha=.48*exp(-d*d*3.57);
        }
        gl_FragColor=vec4(rgb,alpha*lamp.w);
        #include <colorspace_fragment>
    }`;

export function glowMaterial(world,time) {
    return new T.ShaderMaterial({
        uniforms:{
            elapsed:time,breeze:{value:world.stage.wind},relief:{value:world.snow},
            strength:{value:[.19,.25,.804][world.stage.id]},
        },
        name:'Village air',
        vertexShader,fragmentShader,
        transparent:true,depthWrite:false,forceSinglePass:true,side:T.DoubleSide,
    });
}

const QUAD=[[-1,-1],[1,-1],[1,1],[-1,1]];
export class Air {
    position=[];uv=[];source=[];index=[];
    constructor(stage) {this.stage=stage;}
    quad(coords,uv,source,flip=false) {
        const base=this.position.length/3;
        for(let i=0;i<4;i++){
            this.position.push(...coords[i]);
            this.uv.push(...uv[i]);
            this.source.push(...source);
        }
        const b=base,c=b+1,d=b+2,e=b+3;
        if(flip)this.index.push(c,d,e,e,b,c);
        else this.index.push(b,c,d,d,e,b);
    }
    smoke(p,seed) {
        for(let i=0;i<6;i++)this.quad([p,p,p,p],QUAD,[0,.847+.314*seed,i/6+seed,.219+.057*seed]);
    }
    glow(p,r,strong) {
        this.quad([p,p,p,p],QUAD,[1,r*.63,strong?1:.66,0]);
    }
    shadow(track,s,k,d) {
        const points=QUAD.map(([x,z])=>{
            const p=bank(track,s+.564*x,k,d+.352*z);
            return [p.x,p.y+.037,p.z];
        });
        this.quad(points,QUAD,[3,0,0,0],k<0);
    }
    pool(track,s,k,start,end) {
        if(this.stage!==2)return;
        const offsets=[2.55,3.1,3.96,5.1,6.6,8.31];
        const from=Math.max(start,Math.floor(s)-3),to=Math.min(end,Math.ceil(s)+3);
        let last;
        for(let i=from;i<=to;i++) {
            const row=offsets.map(d=>{
                const p=bank(track,i,k,d);
                return {point:[p.x,p.y+.019,p.z],uv:[(i-s)/3.12,(d-4.806)/2.565]};
            });
            if(last)for(let j=1;j<row.length;j++){
                const corners=[last[j-1],row[j-1],row[j],last[j]];
                this.quad(corners.map(c=>c.point),corners.map(c=>c.uv),[2,0,0,0],k<0);
            }
            last=row;
        }
    }
    mesh(mat) {
        const g=new T.BufferGeometry();
        g.setIndex(this.index);
        g.setAttribute('position',new T.Float32BufferAttribute(this.position,3));
        g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
        g.setAttribute('source',new T.Float32BufferAttribute(this.source,4));
        g.computeBoundingSphere();
        g.boundingSphere.radius+=15;
        const result=new T.Mesh(g,mat);
        result.name='Wood smoke and lantern light';
        return result;
    }
}
