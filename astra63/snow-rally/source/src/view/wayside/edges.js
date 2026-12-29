// Every profile follows the left or right contact distance, including
// the five-metre ramps between the bridge and the open snowbank.
import {sample,tyreHeight} from '../../core/course.js';
import {clamp,noise,smooth} from '../../core/math.js';
import {groundSample} from '../land.js';
import {Frame} from '../village/joinery.js';
import {SNOW,ALLOY,IRON,TAR,STONE,ROCK,WARNING,FIRE,TAPE} from './signs.js';
import {bound} from './timing.js';

const FROST=0xcadbea,SLATE=0x505c71,MORTAR=0x677285,RIB=0x6a7c93;
const RED_METAL=0x993120;

export function wallAt(stage,s,k) {
    return stage.walls.find(([a,b,side])=>side===k&&s>=a&&s<=b);
}

export function pierAt(stage,s) {
    return stage.bridges.some(([a,b])=>s>=a-5&&s<=b+5);
}

function section(row,k) {
    const dx=Math.cos(row.a)*k,dz=Math.sin(row.a)*k;
    return (d,y)=>[row.x+dx*d,y,row.z+dz*d];
}

function support(batch,r,k,d,y) {
    const [x,,z]=section(r,k)(d,y);
    return new Frame(batch,{x,y,z,angle:r.a});
}

function connect(batch,a,b,materials) {
    for(let i=0;i<materials.length;i++) {
        const mat=materials[i];
        if(mat===SNOW){
            batch.face(mat,[a[i],b[i],b[i+1]]);
            batch.face(mat,[a[i],b[i+1],a[i+1]]);
        }else if(mat!==null)batch.face(mat,[a[i],b[i],b[i+1],a[i+1]]);
    }
}

export function crest(track,r,k,wall=wallAt(track.stage,r.s,k)) {
    const level=tyreHeight(r,k*r.width);
    if(!wall)return level;
    const edge=Math.min(r.s-wall[0],wall[1]-r.s);
    const cap=smooth(0,6,edge);
    const back=groundSample(track,r,k*(r.width+3.1));
    const rise=clamp(back.y-level,.59,2.33);
    return level+.937+cap*(.49+.543*noise(r.s*.077,53+k)+.402*rise);
}

function stoneProfile(track,wall,s) {
    const [a,b,k]=wall,r=sample(track,s),p=section(r,k);
    const top=crest(track,r,k,wall),pad=Math.min(s-a,b-s);
    const front=bound(r,k)+.272+1.23*(1-smooth(0,2.99,pad));
    const y=tyreHeight(r,k*(r.width+.72));
    const drift=noise(.91*s,k+1.68);
    const lip=front+.184;
    const out=r.width+4.96;
    const bank=groundSample(track,r,k*out);
    const outer=groundSample(track,r,k*(r.width+3.63));
    const profile=[
        p(front,y-.324),p(lip,top-.187),p(lip-.078,top-.157),p(lip-.072,top+.014),
        p(lip-.134,top+.074),p(lip-.068,top+.154+drift*.115),
        p(lip+.39,top+.263+drift*.116),
        p(r.width+3.63,Math.max(outer.y+.066,top-.182+drift*.24)),p(out,bank.y-.182),
    ];
    return {r,profile,front,y,top};
}

function retaining(at,track,wall) {
    const [a,b,k]=wall;
    const spans=Math.ceil((b-a)/1.462);
    const materials=[null,MORTAR,SLATE,FROST,SNOW,SNOW,SNOW,SNOW];
    let last;
    for(let i=0;i<=spans;i++){
        const s=a+(b-a)*i/spans;
        const batch=at(s),h=stoneProfile(track,wall,s),row=h.profile;
        if(last){
            const u=(i-1)%3/3,v=u+1/3;
            const face=Math.floor((i-1)/3)%5===1?ROCK:STONE;
            batch.face(face,[last[0],row[0],row[1],last[1]],[[u,1],[v,1],[v,0],[u,0]]);
            connect(batch,last,row,materials);
        }
        if(i===0||i===spans) {
            const back=section(h.r,k)(h.r.width+4.96,h.y-.337);
            for(let j=0;j<row.length-1;j++)batch.face(SLATE,[row[j],row[j+1],back]);
            const p=support(batch,h.r,k,h.front+.147,h.top+.112);
            p.box(TAR,0,0,0,.543,.849,.129);
            p.wall(WARNING,0,0,i===0?.073:-.073,.488,.774);
            p.box(SNOW,0,.436,0,.563,.092,.146);
        } else if(i%7===3) {
            const height=h.top-h.y;
            const post=support(batch,h.r,k,h.front+.186,h.y);
            post.box(ROCK,0,height*.5,0,.468,height+.391,.625,'lrfn');
            post.box(FROST,0,height+.196,0,.528,.217,.702,'lrfnt');
            post.box(SNOW,0,height+.328,0,.474,.087,.601,'lrfnt');
            post.box(TAR,-k*.246,height*.608,0,.058,.19,.276);
            post.box(i%2?FIRE:TAPE,-k*.279,height*.617,0,.019,.113,.179,'lr');
        }
        last=row;
    }
}

function railing(at,track,a,b,k,bridge) {
    const count=Math.ceil((b-a)/(bridge?1.39:1.75));
    const galvanised=[RIB,ALLOY,RIB,ALLOY,SLATE,ALLOY,IRON,FROST,SNOW];
    const curb=[SLATE,MORTAR,IRON];
    let last;
    for(let i=0;i<=count;i++) {
        const s=a+(b-a)*i/count,r=sample(track,s);
        const point=section(r,k),batch=at(s);
        const d=bound(r,k)+.064;
        const road=tyreHeight(r,k*r.width);
        let y=road;
        if(!bridge){
            let height=0;
            for(let j=-2;j<=2;j++){
                const v=sample(track,clamp(s+j*1.173,a,b));
                height+=groundSample(track,v,k*(bound(v,k)+.228)).y;
            }
            y=Math.max(road+.276,height*.2-.136);
        }
        const place=([u,h])=>point(d+u,y+h);
        const berm=[
            [.154,-.391],[.154,.218],[.726,.218],[.726,-.397],
        ].map(place);
        const beam=[
            [.219,.423],[.132,.486],[.132,.547],[.219,.609],[.219,.667],
            [.132,.738],[.132,.791],[.221,.843],[.122,.886],[.427,.909],
        ].map(place);
        const handrail=[[.246,1.119],[.246,1.249],[.193,1.286],[.219,1.376],[.471,1.391],[.488,1.211]].map(place);
        if(last) {
            if(bridge){
                connect(batch,last.berm,berm,curb);
                connect(batch,last.handrail,handrail,[IRON,ALLOY,FROST,SNOW,SLATE]);
            }
            connect(batch,last.beam,beam,galvanised);
        }
        if(i===count||i%2===0) {
            const f=support(batch,r,k,d+.354,y);
            if(bridge) {
                f.box(i%6===0?RED_METAL:IRON,0,.734,0,.183,1.065,.228,'lrfn');
                f.box(ALLOY,0,.25,0,.316,.122,.382);
                f.box(SNOW,0,1.368,0,.262,.135,.312,'lrfnt');
            }else{
                f.box(IRON,0,.06,0,.151,1.764,.148,'lrfnt');
                f.box(SNOW,0,.927,0,.268,.127,.234,'lrfnt');
            }
            if(i%4===0){
                f.box(TAR,-k*.128,.938,.023,.174,.322,.148);
                f.box(k>0?FIRE:TAPE,-k*.128,.971,.106,.114,.181,.027,'n');
            }
        }
        if(i===0||i===count){
            const end=support(batch,r,k,d+.368,y);
            end.box(IRON,0,.369,0,.426,.975,.259);
            end.box(FROST,0,.887,0,.478,.102,.316,'lrfnt');
            if(bridge){
                end.box(TAR,0,1.018,0,.449,1.518,.242);
                end.wall(WARNING,0,1.092,.133,.384,1.238);
                end.box(SNOW,0,1.803,0,.493,.144,.29);
            }
        }
        last={beam,berm,handrail};
    }
}

function openRuns(track,gates,k) {
    const {stage}=track,[a,b,bank]=stage.lake;
    const runs=[];
    const outer=track.bends.filter(p=>Math.sign(p.angle)===-k&&p.radius<83);
    let begin;
    for(let s=0;s<=stage.length;s+=2) {
        const r=sample(track,s);
        const lake=k===bank&&s>a&&s<b;
        const bend=outer.some(p=>s>p.start+4&&s<p.end-6);
        const clear=(lake||bend)&&r.village<.02&&!pierAt(stage,s)&&!wallAt(stage,s,k)&&
            gates.every(t=>Math.abs(t-s)>7);
        if(clear&&begin===undefined)begin=s;
        if(!clear&&begin!==undefined){
            if(s-begin>16)runs.push([begin,s-2]);
            begin=undefined;
        }
    }
    return runs;
}

export function banks(track,at,gates) {
    for(const wall of track.stage.walls)retaining(at,track,wall);
    for(const k of [-1,1]){
        for(const [a,b] of track.stage.bridges)railing(at,track,a-5,b+5,k,true);
        for(const [a,b] of openRuns(track,gates,k))railing(at,track,a,b,k,false);
    }
}
