// Stations and clearances are measured from the nearest section of road.
// The race course owns the drivable verge, bridges, lake and finish gates.
import {sample,nearby} from '../../core/course.js';
import {random,clamp} from '../../core/math.js';
import {roadside,groundSample,waterSide} from '../land.js';

const columns=[2,2.55,3.1,3.96,5.1,6.6,8.31,10.55];

// Interpolate the same two triangles as the high-resolution snow bank.
// Ground noise away from the mesh vertices would leave feet in mid-air.
export function bank(track,s,k,offset) {
    const n=Math.floor(s),t=s-n,a=nearby(track,n),b=nearby(track,n+1);
    let j=1;
    while(j<columns.length-1&&columns[j]<offset)j++;
    const u=clamp((offset-columns[j-1])/(columns[j]-columns[j-1]),0,1);
    const v=k>0?u:1-u;
    const point=(r,i)=>groundSample(track,r,k*(r.width+columns[i]));
    const i0=k>0?j-1:j,i1=k>0?j:j-1;
    const l=point(a,i0),r=point(b,i1),m=t>v?point(b,i0):point(a,i1);
    const blend=p=>l[p]*(1-Math.max(t,v))+r[p]*Math.min(t,v)+m[p]*Math.abs(t-v);
    return {x:blend('x'),y:blend('y'),z:blend('z')};
}

export function verge(track,s,k,offset,turn=0) {
    const p=bank(track,s,k,offset);
    return {...p,s,k,angle:sample(track,s).a-k*Math.PI/2+turn};
}

// Project back to the curved centreline when fitting a rigid footprint
// against the inside of a bend. Return both lateral and station errors.
export function project(track,s,x,z) {
    const r={};
    for(let i=0;i<5;i++){
        sample(track,s,r);
        const c=Math.cos(r.a),a=Math.sin(r.a);
        const along=(x-r.x)*a-(z-r.z)*c;
        r.offset=(x-r.x)*c+(z-r.z)*a;
        if(Math.abs(along)<.001)break;
        s+=along/Math.max(.35,1-r.offset*r.bend);
    }
    r.clearance=Math.abs(r.offset)-r.width;
    return r;
}

function restricted(track,r,k) {
    return r.bridge>.012||waterSide(track,r,k*(r.width+7))>.25||
        track.stage.walls.some(([a,b,side])=>k===side&&r.s>=a-1&&r.s<=b+1);
}

function site(track,a,b,s,k,width,depth,offset,turn) {
    const row=sample(track,s);
    const angle=row.a-k*Math.PI/2+turn,c=Math.cos(angle),v=Math.sin(angle);
    const anchor=roadside(track,s,k*(row.width+offset));
    const front=[],rear=[];
    let first=Infinity,last=-Infinity;
    for(const i of [-1,0,1]) for(const j of [-1,1]){
        const x=i*(width/2+.92), z=j*(depth/2+(j<0?1.45:.86));
        const r=project(track,s,anchor.x+x*c-z*v,anchor.z+x*v+z*c);
        if(r.s<a+.3||r.s>b-.3||r.clearance<7.03||r.clearance>20||
                Math.sign(r.offset)!==k||restricted(track,r,k))return;
        first=Math.min(first,r.s);
        last=Math.max(last,r.s);
        const height=groundSample(track,r,r.offset).y;
        (j<0?front:rear).push(height);
    }
    const y=Math.max(...front)+.15;
    const low=Math.min(...front,...rear)-.85;
    return {s,k,x:anchor.x,y,z:anchor.z,angle,width,depth,low,first,last};
}

function plots(track,a,b,k,rnd) {
    const buildings=[];
    let end=a+1.6+rnd()*3;
    while(end<b-8) {
        const cottage=rnd()<.18;
        const width=cottage?4.65+rnd()*1.5:6.7+rnd()*3.05;
        const depth=cottage?3.9+rnd():5.7+rnd()*1.67;
        const offset=12.78+rnd()*1.56;
        const turn=-k*(rnd()-.21)*.29;
        let plot;
        for(let trial=0;trial<8;trial++) {
            const s=end+width*.5+1+trial*1.14;
            if(s>b-3)break;
            plot=site(track,a,b,s,k,width,depth,offset,turn);
            if(plot&&plot.first>end)break;
            plot=null;
        }
        if(!plot) {end+=6;continue;}
        plot.type=cottage?'barn':rnd()<.3?'lodge':'house';
        plot.seed=Math.floor(rnd()*1e8);
        buildings.push(plot);
        end=plot.last+1.25+rnd()*5.6+(rnd()<.087?8.3:0);
    }
    return buildings;
}

function vergeRuns(track,a,b,k) {
    const ranges=[];
    let begin;
    for(let s=a;s<=b+1;s++) {
        const free=s<=b&&!restricted(track,sample(track,s),k)&&track.gates.every(v=>Math.abs(v-s)>12);
        if(free&&begin===undefined)begin=s;
        if(!free&&begin!==undefined) {
            if(s-begin>=5)ranges.push([begin,s-1]);
            begin=undefined;
        }
    }
    return ranges;
}

export function layout(track) {
    const {stage}=track;
    const pieces=[];
    for(const [a,b] of stage.villages){
        const rnd=random(stage.seed+8734*a);
        const homes=[];
        for(const k of [-1,1]){
            homes.push(...plots(track,a,b,k,rnd));
            for(const [start,end] of vergeRuns(track,a,b,k)){
                // Small clusters leave sight lines to doors and timberwork.
                const size=end-start;
                const count=Math.max(1,Math.round(size/(stage.id===1?52:41)));
                const spacing=size/count;
                for(let i=0;i<count;i++){
                    const length=Math.min(spacing-1.6,10.8+10.9*rnd());
                    const excess=spacing-length;
                    const x=start+spacing*i+.75+(excess-1.5)*rnd();
                    const s=x+length/2;
                    if(length>2.33)pieces.push({s,k,type:'fans',length,seed:Math.floor(rnd()*1e8)});
                }
                const lights=Math.max(1,Math.round(size/(stage.id===2?20:27)));
                for(let i=0;i<lights;i++){
                    const s=start+(i+.31+rnd()*.38)*size/lights;
                    pieces.push({s,k,start,end,type:'light',seed:Math.floor(rnd()*1e8)});
                }
            }
        }
        const target=b>stage.length?stage.length+18:a+(b-a)*.48;
        const large=homes.filter(p=>p.width>7.55).sort((l,r)=>Math.abs(l.s-target)-Math.abs(r.s-target));
        if(large.length&&(stage.id===2||b>=stage.length))large[0].type='tower';
        pieces.push(...homes);
    }
    return pieces.sort((a,b)=>a.s-b.s);
}
