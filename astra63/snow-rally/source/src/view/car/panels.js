// The moulds live here. Every panel, pressed edge, spoke and lens is
// indexed straight into its own static batch. Coordinates are metres.
import * as T from '../../../lib/three.module.js';

export const TAU=2*Math.PI;
export const UP=[0,1,0], DOWN=[0,-1,0], FRONT=[0,0,-1], BACK=[0,0,1];
export const side=k=>[k,0,0];
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
export const by=(a,t)=>[a[0]*t,a[1]*t,a[2]*t];
export const mix=(a,b,t)=>add(a,by(sub(b,a),t));
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const normal=a=>by(a,1/(Math.sqrt(dot(a,a))||1));
export const center=loop=>by(loop.reduce(add,[0,0,0]),1/loop.length);
export const unit=x=>Math.max(0,Math.min(1,x));

export function finish(hex,rough=.72,metal=0,reflect=.07,light=0,uv=null) {
    return {rgb:new T.Color(hex).toArray(),coat:[rough,metal,reflect,light],uv};
}
export function darken(f,value) {
    return {...f,rgb:by(f.rgb,value)};
}
// Plain surfaces all sample the same white swatch of the atlas.
const WHITE=[2000/2048,1-1967/2048];
export class Panels {
    constructor() {
        this.position=[];this.normals=[];this.uv=[];this.colour=[];this.coat=[];this.indices=[];
    }
    point(f,p,n,uv) {
        this.position.push(...p);
        this.normals.push(...n);
        this.uv.push(...(uv || (f.uv && f.uv(p)) || WHITE));
        this.colour.push(...f.rgb);
        this.coat.push(...f.coat);
    }
    face(f,p,out,tex=null,smooth=null) {
        const first=this.position.length/3, a=p[0], b=sub(p[1],a);
        let n=cross(b,sub(p[2],a));
        if(p.length>3) {
            for(let i=3;i<p.length;i++)n=add(n,cross(sub(p[i-1],a),sub(p[i],a)));
        }
        const l=Math.sqrt(dot(n,n));
        if(l<1e-10)return;
        const flip=dot(n,out)<0;
        n=by(n,(flip?-1:1)/l);
        for(let i=0;i<p.length;i++)this.point(f,p[i],smooth?smooth[i]:n,tex?.[i]);
        for(let i=2;i<p.length;i++){
            this.indices.push(first,first+i-(flip?0:1),first+i-(flip?1:0));
        }
    }
    // A folded return between neighbouring cross-sections.
    bridge(f,a,b,origin,close=true) {
        for(let i=0;i<a.length-(close?0:1);i++) {
            const j=(i+1)%a.length, points=[a[i],a[j],b[j],b[i]];
            const outward=sub(center(points),origin);
            this.face(f,points,outward);
        }
    }
    // A face in space with a small turned-back rim, e.g. a number plate.
    press(f,p,out,depth,edge=f,back=false) {
        const n=normal(out),inner=p.map(a=>sub(a,by(n,depth)));
        this.face(f,p,n);
        this.bridge(edge,p,inner,mix(center(p),center(inner),.5));
        if(back)this.face(edge,inner,by(n,-1));
    }
    box(f,x,y,z,w,h,d,which='xXyYzZ') {
        const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,g=z-d/2,k=z+d/2;
        if(which.includes('x'))this.face(f,[[a,c,g],[a,c,k],[a,e,k],[a,e,g]],[-1,0,0]);
        if(which.includes('X'))this.face(f,[[b,c,g],[b,c,k],[b,e,k],[b,e,g]],[1,0,0]);
        if(which.includes('y'))this.face(f,[[a,c,g],[a,c,k],[b,c,k],[b,c,g]],DOWN);
        if(which.includes('Y'))this.face(f,[[a,e,g],[a,e,k],[b,e,k],[b,e,g]],UP);
        if(which.includes('z'))this.face(f,[[a,c,g],[b,c,g],[b,e,g],[a,e,g]],FRONT);
        if(which.includes('Z'))this.face(f,[[a,c,k],[b,c,k],[b,e,k],[a,e,k]],BACK);
    }
    // Profile is [distance along axis, radius]. Keep sharp section changes
    // and smooth the normals around each ring. Useful for the spot lamps.
    turned(f,c,axis,profile,count=12,caps=true) {
        const n=normal(axis), u=normal(cross(n,Math.abs(n[1])<.98?UP:BACK)), v=cross(n,u);
        const dir=Array.from({length:count},(_,i)=>add(by(u,Math.cos(TAU*i/count)),by(v,Math.sin(TAU*i/count))));
        const rings=profile.map(([d,r])=>dir.map(s=>add(c,add(by(s,r),by(n,d)))));
        if(caps)this.face(f,rings[0],by(n,-1));
        for(let j=1;j<rings.length;j++){
            const [a,r]=profile[j-1], [b,h]=profile[j];
            const normals=dir.map(s=>normal(add(by(s,b-a),by(n,r-h))));
            for(let i=0;i<count;i++){
                const k=(i+1)%count,p=rings[j-1],q=rings[j];
                this.face(f,[p[i],p[k],q[k],q[i]],normals[i],null,[normals[i],normals[k],normals[k],normals[i]]);
            }
        }
        if(caps)this.face(f,rings[rings.length-1],n);
    }
    tube(f,a,b,r,count=8,caps=true) {
        const v=sub(b,a);
        this.turned(f,a,v,[[0,r],[Math.sqrt(dot(v,v)),r]],count,caps);
    }
    pipe(f,line,r,count=6,caps=true) {
        for(let i=1;i<line.length;i++)this.tube(f,line[i-1],line[i],r,count,caps);
    }
    oval(f,c,r,count=10,rows=6) {
        const ring=(a,t)=>{
            const x=Math.cos(a)*Math.cos(t),y=Math.sin(t),z=Math.sin(a)*Math.cos(t);
            return [add(c,[x*r[0],y*r[1],z*r[2]]),normal([x/r[0],y/r[1],z/r[2]])];
        };
        let last;
        for(let j=0;j<=rows;j++){
            const t=(j/rows-.5)*Math.PI;
            const next=Array.from({length:count},(_,i)=>ring(TAU*i/count,t));
            if(last)for(let i=0;i<count;i++){
                const k=(i+1)%count;
                const band=j===1?[last[i],next[i],next[k]]:j===rows?[last[i],last[k],next[i]]:[last[i],last[k],next[k],next[i]];
                const points=band.map(v=>v[0]);
                this.face(f,points,sub(center(points),c),null,band.map(v=>v[1]));
            }
            last=next;
        }
    }
    geometry() {
        const g=new T.BufferGeometry();
        g.setIndex(this.indices);
        g.setAttribute('position',new T.Float32BufferAttribute(this.position,3));
        g.setAttribute('normal',new T.Float32BufferAttribute(this.normals,3));
        g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
        g.setAttribute('color',new T.Float32BufferAttribute(this.colour,3));
        g.setAttribute('finish',new T.Float32BufferAttribute(this.coat,4));
        g.computeBoundingSphere();
        return g;
    }
}
