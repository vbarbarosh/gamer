// Local X runs along a facade. Its front wall looks down local -Z.
// Indexed panels let a whole village block share a single draw.
import * as T from '../../../lib/three.module.js';
import {palette} from '../assets.js';
import {TAU} from '../../core/math.js';

export const surface=(colour,tile=0,light=0)=>({colour,tile,light});
export const tileUV=(n,u,v)=>[(n%5*256+5+246*u)/1280,1-(Math.floor(n/5)*256+5+246*v)/1280];
const ZERO=[0,0,0,0],PLAIN=tileUV(0,.5,.5);
const RECT=[[0,1],[1,1],[1,0],[0,0]];
const inWorld=(f,x,y,z)=>[f.x+f.c*x-f.v*z,f.y+y,f.z+f.v*x+f.c*z];
const norm=v=>{const h=Math.hypot(...v)||1;return v.map(x=>x/h);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];

export class Batch {
    p=[];n=[];index=[];uv=[];rgb=[];pose=[];
    face(mat,points,tex,shake) {
        const first=this.p.length/3,colour=palette(mat.colour??mat);
        const tile=mat.tile||0;
        const [p,q,r]=points;
        const [nx,ny,nz]=norm(cross(minus(q,p),minus(r,p)));
        const fixed=mat.light?[0,0,0,-mat.light]:ZERO;
        for(let i=0;i<points.length;i++){
            const [x,y,z]=points[i];
            const [u,v]=tile?tileUV(tile,...(tex||RECT)[i]):PLAIN;
            const [dx,dy,dz,w]=shake?shake(x,y,z):fixed;
            this.p.push(x,y,z);
            this.n.push(nx*127,ny*127,nz*127);
            this.uv.push(u*65535,v*65535);
            this.rgb.push(colour.r*65535,colour.g*65535,colour.b*65535);
            this.pose.push(dx*4096,dy*4096,dz*4096,w*4096);
        }
        for(let i=2;i<points.length;i++)this.index.push(first,first+i-1,first+i);
    }
    mesh(material,name) {
        const g=new T.BufferGeometry();
        g.setIndex(this.index);
        g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
        g.setAttribute('normal',new T.Int8BufferAttribute(this.n,3,true));
        g.setAttribute('uv',new T.Uint16BufferAttribute(this.uv,2,true));
        g.setAttribute('color',new T.Uint16BufferAttribute(this.rgb,3,true));
        g.setAttribute('sway',new T.Int16BufferAttribute(this.pose,4,true));
        g.computeBoundingSphere();
        g.boundingSphere.radius+=.42;
        const m=new T.Mesh(g,material);
        m.castShadow=true;
        m.receiveShadow=true;
        m.name=name;
        return m;
    }
}

export class Frame {
    constructor(batch,{x,y,z,angle=0},scale=1) {
        this.batch=batch;
        this.x=x;this.y=y;this.z=z;
        this.angle=angle;this.scale=scale;
        this.c=Math.cos(angle)*scale;this.v=Math.sin(angle)*scale;
        this.shake=null;
    }
    at(x,y,z) {return inWorld(this,x,y*this.scale,z);}
    frame(x,y,z,angle=0,scale=1) {
        const [a,b,c]=this.at(x,y,z);
        const f=new Frame(this.batch,{x:a,y:b,z:c,angle:this.angle+angle},this.scale*scale);
        f.shake=this.shake;
        return f;
    }
    face(m,p,tex) {
        this.batch.face(m,p.map(a=>this.at(...a)),tex,this.shake);
    }
    wall(m,x,y,z,w,h,tex) {
        const a=x-w/2,b=x+w/2,t=y+h/2,u=y-h/2;
        this.face(m,[[a,u,z],[b,u,z],[b,t,z],[a,t,z]],tex);
    }
    box(m,x,y,z,w,h,d,which='lrbtfn') {
        const a=x-w/2,b=x+w/2,t=y+h/2,u=y-h/2,n=z+d/2,f=z-d/2;
        if(which.includes('f'))this.wall(m,x,y,f,w,h);
        if(which.includes('n'))this.wall(m,x,y,n,w,h);
        if(which.includes('l'))this.face(m,[[a,u,n],[a,u,f],[a,t,f],[a,t,n]]);
        if(which.includes('r'))this.face(m,[[b,u,f],[b,u,n],[b,t,n],[b,t,f]]);
        if(which.includes('t'))this.face(m,[[a,t,f],[b,t,f],[b,t,n],[a,t,n]]);
        if(which.includes('b'))this.face(m,[[a,u,f],[b,u,f],[b,u,n],[a,u,n]]);
    }
    // A flat-ended square beam or a tapered round log.
    beam(m,p,q,w,h=w,cap=true) {
        const dir=norm(minus(q,p));
        const axis=norm(cross(dir,Math.abs(dir[1])>.98?[1,0,0]:[0,1,0]));
        const up=cross(axis,dir);
        const corners=RECT.map(([x,y])=>axis.map((a,i)=>a*(x-.5)*w+up[i]*(y-.5)*h));
        this.bridge(m,corners.map(c=>plus(p,c)),corners.map(c=>plus(q,c)),cap);
    }
    tube(m,p,q,r,n=6,s=r,cap=true) {
        const dir=norm(minus(q,p));
        const axis=norm(cross(dir,Math.abs(dir[1])>.98?[1,0,0]:[0,1,0]));
        const up=cross(axis,dir);
        const offsets=Array.from({length:n},(_,i)=>{
            const a=(i+.5)*TAU/n;
            return axis.map((x,j)=>Math.sin(a)*x+Math.cos(a)*up[j]);
        });
        this.bridge(m,offsets.map(v=>p.map((x,j)=>x+v[j]*r)),offsets.map(v=>q.map((x,j)=>x+v[j]*s)),cap);
    }
    bridge(m,a,b,cap=true) {
        if(cap){
            this.face(m,a);
            this.face(m,b);
        }
        for(let i=0;i<a.length;i++){
            const j=(i+1)%a.length;
            this.face(m,[a[i],a[j],b[j],b[i]]);
        }
    }
    // Elliptical sections for winter coats, wool hats and mittens.
    ring(m,x,z,y,w,d,h,w1=w,d1=d,count=7,cap=true) {
        const row=(t,a,b)=>Array.from({length:count},(_,i)=>{
            const angle=TAU*(i+.5)/count;
            return [x+a*Math.sin(angle),t,z-b*Math.cos(angle)];
        });
        this.bridge(m,row(y,w,d),row(y+h,w1,d1),cap);
    }
}
