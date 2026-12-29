import * as T from '../../lib/three.module.js';
import {tyreHeight,sample,nearby,LEAD} from '../core/course.js';
import {mix,smooth,windowAt,noise,fbm,clamp} from '../core/math.js';
import {geometry} from './assets.js';
import {iceTile} from './water.js';
import {powder} from './surface.js';

export function waterSide(track,r,d) {
    const [a,b,side]=track.stage.lake;
    return Math.max(d*side>0?windowAt(r.s,a,b,40):0,r.bridge,windowAt(r.s,b-115,b-56,38)*.7);
}

export function foothill(track,r,d,x,z) {
    const dist=Math.abs(d);
    const town=1-.92*r.village;
    const face=1.2*noise(r.s*.011,d<0?14:919);
    const bank=waterSide(track,r,d);
    const verge=r.width+2;
    const rock=fbm(x*.128,z*.117,3);
    const bump=noise(x*.218,z*.22);
    const ridge=1.04+.72*rock+.74*bump+face+(Math.sin(r.s*.29)+.5)*.11;
    const cap=(.51+.74*face)*(.88+rock*.62+.48*bump);
    const roll=fbm(.0119*x,.009*z,5);
    const wall=track.stage.walls.some(([a,b,side])=>d*side>0 && r.s>=a && r.s<=b);
    const steep=(wall?1.07:.045+.285*face)*smooth(verge,verge+24,dist)*Math.min(15,dist-verge);
    const hills=smooth(14,79,dist)*Math.min(51,dist*.188)*(.84+roll*1.41);
    const hillside=r.y+.36+town*(cap+steep+rock*.88)+hills;
    const drifts=r.y+.24+ridge*.54*(1-r.bridge);
    const lake=(track.rows[Math.round(r.s)+LEAD]?.pool?.h ?? track.water)-2.7+.53*roll;
    const pond=smooth(verge+.5,verge+4,dist)*smooth(156+45*roll,86,dist)*bank;
    const height=mix(mix(drifts,hillside,smooth(verge+1,19,dist)),lake,pond);
    return height;
}

export function groundSample(track,r,d,out={}) {
    const x=out.x=r.x+Math.cos(r.a)*d;
    const z=out.z=r.z+Math.sin(r.a)*d;
    const a=Math.abs(d);
    const shoulder=a-r.width;
    const edge=r.bridge>.5?.47:1.75;
    let y;
    if (shoulder<edge+.83) {
        y=tyreHeight(r,d);
        const ridge=smooth(.3,1.98,shoulder)*(1-r.bridge);
        y+=ridge*(.15+.18*noise(.57*x,.54*z));
    }
    if (shoulder>edge) {
        const hill=foothill(track,r,d,x,z);
        y=y===undefined?hill:mix(y,hill,smooth(edge,edge+.83,shoulder));
    }
    if (r.bridge>.001) {
        const drip=smooth(.58,.8,shoulder)*r.bridge;
        y=mix(y,Math.min((track.rows[Math.round(r.s)+LEAD]?.pool?.h ?? track.water)-2.2,r.y-4),drip);
    }
    out.y=y;
    return out;
}

export function roadside(track,s,d,height=0) {
    const p=groundSample(track,sample(track,s),d);
    p.y+=height;
    return p;
}

const columns=r=>{
    const w=r.width;
    const half=[w*.159,w*.32,w*.48,w*.64,w*.78,w*.9,w-.24,w,w+.38,w+.58,w+.82,w+1.23,w+1.66,
        w+2,w+2.55,w+3.1,w+3.96,w+5.1,w+6.6,w+8.31,w+10.55,21.25,24,27.75,31];
    return [...half.map(x=>-x).reverse(),0,...half];
};

function strip(world,material,start,end) {
    const {track}=world,p=[],idx=[],lanes=[],crust=[];
    const width=columns(nearby(track,start)).length;
    const point={};
    for (let s=start-1;s<=end+1;s++) {
        const r=nearby(track,s);
        const lateral=columns(r);
        for (let j=0;j<width;j++) {
            const d=lateral[j],edge=Math.abs(d)-r.width;
            const {x,y,z}=groundSample(track,r,d,point);
            const drop=smooth(23,31,Math.abs(d))*7;
            const k=p.length/3;
            p.push(x,y-drop,z);
            lanes.push(d,s,r.width,r.frost);
            let f=1;
            if (edge>-.42) {
                f=1-.24*windowAt(edge,.1,1.76,.6);
                if (world.shadeAt) f*=world.shadeAt(x,z);
                if (r.bridge>.5 && edge>.34) f*=.45;
            }
            crust.push(f,r.a,0);
            if (j && s>start-1) idx.push(k-width-1,k-width,k,k-width-1,k,k-1);
        }
    }
    const geo=geometry(p,idx),normal=geo.attributes.normal.array;
    for (let i=0;i<normal.length;i+=3) crust[i+2]=Math.max(0,1-normal[i+1]);
    geo.setAttribute('lane',new T.Float32BufferAttribute(lanes,4));
    geo.setAttribute('crust',new T.Float32BufferAttribute(crust,3));
    geo.setDrawRange((width-1)*6,(width-1)*6*(end-start));
    const road=new T.Mesh(geo,material);
    road.receiveShadow=true;
    world.add(road,(start+end)*.5,415,130);
}

// A regular grid takes over outside the wheel track. Its elevation comes
// from the closest road station, so a tight bend cannot fold a hillside
// over the tarmac. The overlap slopes away under the more detailed verge.
function landscape(world) {
    const {track}=world;
    const p=[],col=[],idx=[],locations=[];
    const extent=329,step=5,rows=track.rows;
    const min=(k)=>Math.floor((Math.min(...rows.map(r=>r[k]))-extent)/step)*step;
    const max=(k)=>Math.ceil((Math.max(...rows.map(r=>r[k]))+extent)/step)*step;
    const x0=min('x'),x1=max('x'),z0=min('z'),z1=max('z'),width=(x1-x0)/step+1;
    const bins=[];
    for (let z=z0;z<=z1;z+=step) {
        const nearby=[];
        for (let i=0;i<rows.length;i+=10) if (Math.abs(rows[i].z-z)<extent+36) nearby.push(i);
        bins.push(nearby);
    }
    const pale=new T.Color(0xe4efff),granite=new T.Color(0x485166);
    const colour=new T.Color();
    for (let z=z0;z<=z1;z+=step) for (let x=x0;x<=x1;x+=step) {
        let n=0,dist=2e9;
        for (const i of bins[(z-z0)/step]) {
            const a=x-rows[i].x,b=z-rows[i].z;
            const f=a*a+b*b;
            if (f<dist) {n=i;dist=f;}
        }
        let row=rows[n];
        for (let i=Math.max(0,n-10);i<=Math.min(rows.length-1,n+10);i++) {
            const a=x-rows[i].x,b=z-rows[i].z;
            const f=a*a+b*b;
            if (f<dist) {row=rows[i];dist=f;}
        }
        dist=Math.sqrt(dist);
        iceTile(row,x,z,step,dist);
        const sign=((x-row.x)*Math.cos(row.a)+(z-row.z)*Math.sin(row.a))>0?1:-1;
        const y=foothill(track,row,dist*sign,x,z)-(1-smooth(15,26,dist))*8;
        const k=p.length/3;
        p.push(x,y,z);
        if (x>x0 && z>z0) idx.push(k-width-1,k-1,k,k-width-1,k,k-width);
        const a=clamp(.17+.85*fbm(x*.029,z*.034,3),0,1);
        colour.copy(pale).lerp(granite,a*.75);
        col.push(colour.r,colour.g,colour.b);
        if (dist>23 && dist<215 && y>Math.min((row.pool?.h ?? track.water)-.15,row.y-1.6) &&
            (dist>152 || waterSide(track,row,sign*dist)<.7)) locations.push({x,y,z,s:row.s,dist});
    }
    const g=geometry(p,idx,col);
    const field=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
    world.scene.add(field);
    world.woodLots=locations;
}

export function land(world) {
    const material=powder(world);
    const {track}=world;
    for (let s=-LEAD+1;s<track.last-1;s+=80) strip(world,material,s,Math.min(track.last-1,s+80));
    landscape(world);
}
