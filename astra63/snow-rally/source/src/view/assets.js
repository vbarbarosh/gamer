import * as T from '../../lib/three.module.js';
import {random,noise,clamp,smooth,mix} from '../core/math.js';

export function canvas(width,height,paint,srgb=true) {
    const paper=document.createElement('canvas');
    paper.width=width;
    paper.height=height;
    paint(paper.getContext('2d'),width,height);
    const tex=new T.CanvasTexture(paper);
    tex.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
    tex.anisotropy=4;
    return tex;
}

// A seamless relief texture. Red and green hold tangent slopes, blue
// contains the height of the snow and alpha is a random ice crystal.
export function snowTexture(dim=512) {
    const data=new Uint8Array(dim*dim*4);
    const field=new Float32Array(dim*dim);
    const rand=random(1323);
    const get=(x,y)=>field[(x+dim)%dim+((y+dim)%dim)*dim];
    for (let scale=128;scale>=1;scale>>=1) {
        const cells=dim/scale;
        const values=Float32Array.from({length:cells*cells},()=>rand()-.5);
        const sample=(x,y)=>values[x%cells+y%cells*cells];
        for (let y=0;y<dim;y++) {
            const j=Math.floor(y/scale),tv=smooth(0,1,y/scale-j);
            for (let x=0;x<dim;x++) {
                const i=Math.floor(x/scale),tu=smooth(0,1,x/scale-i);
                const a=mix(sample(i,j),sample(i+1,j),tu),b=mix(sample(i,j+1),sample(i+1,j+1),tu);
                field[y*dim+x]+=mix(a,b,tv)*(.035+.036*Math.pow(scale,.53));
            }
        }
    }
    for (let y=0;y<dim;y++) for (let x=0;x<dim;x++) {
        const n=(x+y*dim)*4;
        data[n]=clamp(128+1180*(get(x-1,y)-get(x+1,y)),0,255);
        data[n+1]=clamp(128+1180*(get(x,y-1)-get(x,y+1)),0,255);
        data[n+2]=clamp(136+279*get(x,y),2,253);
        data[n+3]=255*rand();
    }
    const texture=new T.DataTexture(data,dim,dim);
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
    texture.magFilter=T.LinearFilter;
    texture.minFilter=T.LinearMipmapLinearFilter;
    texture.generateMipmaps=true;
    texture.anisotropy=8;
    texture.needsUpdate=true;
    return texture;
}

export function radial(colour) {
    return canvas(96,96,(ctx,w,h)=>{
        const glow=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
        for (const [stop,alpha] of [[0,1],[.12,.87],[.31,.53],[.58,.22],[1,0]]) glow.addColorStop(stop,'rgba('+colour+','+alpha+')');
        ctx.fillStyle=glow;
        ctx.fillRect(0,0,w,h);
    });
}

const colours=new Map();
export function palette(hex) {
    if (!colours.has(hex)) colours.set(hex,new T.Color(hex));
    return colours.get(hex);
}

export function geometry(points,indices,colours,uv) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    if (colours?.length) g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
    if (uv?.length) g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    if (indices?.length) g.setIndex(indices);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
}

export function release(root) {
    const seen=new Set();
    function dispose(resource) {
        if (!resource || seen.has(resource) || resource.userData?.persistent) return;
        seen.add(resource);
        resource.dispose?.();
    }
    root.traverse(o=>{
        if (o.isInstancedMesh) dispose(o);
        dispose(o.geometry);
        for (const m of Array.isArray(o.material)?o.material:[o.material]) if (m) {
            for (const a of Object.values(m)) if (a?.isTexture) dispose(a);
            dispose(m);
        }
    });
    root.clear();
}
