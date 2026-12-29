import * as T from '../../lib/three.module.js';
import {groundSample,waterSide} from './land.js';
import {sample,nearby,LEAD} from '../core/course.js';
import {random,noise,TAU,smooth,mix} from '../core/math.js';
import {geometry,palette} from './assets.js';

function batch() {
    const points=[],indices=[],tints=[];
    function point(x,y,z,colour,amount=1) {
        const c=palette(colour);
        tints.push(c.r*amount,c.g*amount,c.b*amount);
        points.push(x,y,z);
        return points.length/3-1;
    }
    function quad(a,b,c,d) {indices.push(a,b,d,b,c,d);}
    return {points,indices,tints,point,quad};
}

function commit(world,chunk,material,name,s,ahead,behind) {
    if (!chunk.points.length) return;
    const mesh=new T.Mesh(geometry(chunk.points,chunk.indices,chunk.tints),material);
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.name=name;
    world.add(mesh,s,ahead,behind);
}

// A slab, pale stone parapet foundations and recessed dark steel girders.
// Longitudinal plinths follow the actual deck curve metre by metre.
function bridges(world) {
    const {stage,track}=world;
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,flatShading:true,side:T.DoubleSide});
    for (const [a,b] of stage.bridges) {
        const dst=batch();
        function bar(s0,s1,across,top,base,colour) {
            let previous;
            const steps=Math.max(1,Math.ceil(s1-s0));
            for (let n=0;n<=steps;n++) {
                const r=sample(track,mix(s0,s1,n/steps));
                const c=Math.cos(r.a),sn=Math.sin(r.a);
                const [l,h]=across(r);
                const row=[[l,top],[h,top],[h,base],[l,base]].map(([u,v],i)=>
                    dst.point(r.x+u*c,r.y+v,r.z+u*sn,colour,i<2?1:.64));
                if (previous) {
                    for (let j=0;j<4;j++) dst.quad(previous[j],previous[(j+1)%4],row[(j+1)%4],row[j]);
                } else dst.quad(...row.slice().reverse());
                if (n===steps) dst.quad(...row);
                previous=row;
            }
        }
        const offset=(side,d,w)=>r=>[side*(r.width+d)-w,side*(r.width+d)+w];
        bar(a-4,b+4,r=>[-r.width-1.24,r.width+1.24],-.09,-.52,0x90929a);
        for (const side of [-1,1]) {
            bar(a-5,b+5,offset(side,1.19,.73),-.05,-.28,0xdbe6ee);
            bar(a-4,b+4,offset(side,.95,.21),-.28,-.85,0x606874);
            bar(a-3,b+3,offset(side,.95,.33),-.78,-.91,0x444956);
        }
        const n=Math.ceil((b-a)/22);
        for (let i=0;i<=n;i++) {
            const s=mix(a,b,i/n);
            const y=nearby(track,s).y;
            const deep=(nearby(track,s).pool?.h ?? y-5)-y-2;
            bar(s-.75,s+.75,r=>[-r.width-1.16,r.width+1.16],-.54,-1.34,0x999ca2);
            for (const side of [-1,1]) bar(s-.65,s+.65,offset(side,-1.25,1.21),-1.3,deep,0x676875);
        }
        commit(world,dst,material,'Bridge deck',(a+b)*.5,370,145);
    }
}

function outcrop(dst,p,w,h,l,heading,rand,side) {
    const n=7+Math.floor(rand()*4);
    const cs=Math.cos(heading),sn=Math.sin(heading);
    const dx=rand()*.45-.225,dz=rand()*.37-.185;
    const k=dst.points.length/3;
    const contours=[[-.68,.81],[.22,1],[.69,.84],[.75,.87],[.96,.68],[1.04,.36],[1.06,0]];
    const rims=Array.from({length:n},(_,i)=>({a:(i+.3*rand())*TAU/n,r:.8+rand()*.3,t:rand()*.33-.165}));
    const stone=rand()<.5?0x656773:0x5d6066;
    for (let j=0;j<contours.length;j++) {
        const [rise,scale]=contours[j];
        const cap=j>2;
        for (let i=0;i<n;i++) {
            const {r,a,t}=rims[i],f=r*scale;
            const x=w*(Math.cos(a)*f+dx*rise),z=l*(Math.sin(a)*f+dz*rise);
            const y=rise*h+h*scale*(t+.095*side*Math.cos(a));
            const colour=cap?(j===3?0xb7c9dc:0xf0f6ff):stone;
            const kind=cap?.86+.14*rand():.58+.49*rand();
            const ix=dst.point(p.x+x*cs-z*sn,p.y+y,p.z+x*sn+z*cs,colour,kind);
            if (j>0) {
                const next=i===n-1?ix+1-n:ix+1;
                if (j===contours.length-1) dst.indices.push(ix-n,k+n*j,next-n);
                else dst.quad(ix-n,ix,next,next-n);
            }
        }
    }
}

export function banks(world) {
    const {stage,track}=world;
    bridges(world);
    const rand=random(stage.seed+51033);
    const stone=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true});
    const shade=world.shadeAt,sites=new Map();
    const cell=(x,z)=>Math.floor(x/9)+65536*Math.floor(z/9);
    for (let start=-LEAD+2;start<track.last-1;start+=100) {
        const dst=batch();
        for (const side of [-1,1]) {
            let s=start;
            while(s<Math.min(track.last-2,start+100)) {
                const wall=stage.walls.find(([a,b,k])=>s>a-6 && s<b+6 && side===k);
                const r=sample(track,s);
                s+=wall?2+rand()*2.2:3.3+rand()*7.8;
                if (r.bridge>.001 || r.village>.025 || waterSide(track,r,side*12)>.42 ||
                    Math.abs(r.s)<15 || [25,...track.gates].some(g=>Math.abs(g-r.s)<12)) continue;
                if (!wall && noise(r.s*.034,side*19+stage.seed)<.38) continue;
                const f=wall?2.45+5.1*rand():.45+1.67*rand();
                const w=f*(.56+.52*rand()),l=f*(.77+.53*rand()),h=f*(.59+.66*rand());
                const d=side*(r.width+2.63+w*1.35+(wall?rand()*2.2:rand()**3*6.4));
                const p=groundSample(track,r,d);
                if (world.nearTrunk(p.x,p.z,w*.75)) continue;
                p.y-=h*.29;
                outcrop(dst,p,w,h,l,r.a+.25*rand(),rand,side);
                const id=cell(p.x,p.z);
                if (!sites.has(id)) sites.set(id,[]);
                sites.get(id).push({x:p.x,z:p.z,r:w*.72+l*.38});
            }
        }
        commit(world,dst,stone,'Snow-capped stones',start+50,330,109);
    }
    world.shadeAt=(x,z)=>{
        let cover=shade(x,z);
        const id=cell(x,z);
        for (let i=-1;i<=1;i++) for (let j=-1;j<=1;j++) {
            const group=sites.get(id+i+j*65536);
            if (group) for (const p of group) {
                const f=(x-p.x)**2+(z-p.z)**2;
                cover=Math.min(cover,.22+.78*smooth((p.r*.61)**2,(p.r*1.26+.73)**2,f));
            }
        }
        return cover;
    };
}
