// Sight lines face the approach of the turn. All sign directions derive
// from the signed bend and the actual uphill or downhill alignment.
import {sample} from '../../core/course.js';
import {random} from '../../core/math.js';
import {Frame} from '../village/joinery.js';
import {edge,START} from './timing.js';
import {wallAt,pierAt,crest} from './edges.js';
import {print,IRON,ALLOY,TAR,RED,NAVY,SNOW,FIRE,TAPE} from './signs.js';

function sight(track,p,ahead) {
    const look=sample(track,p.s-ahead);
    return Math.atan2(p.x-look.x,look.z-p.z);
}

function floor(track,p) {
    const {row,k}=p;
    const wall=wallAt(track.stage,row.s,k);
    if(wall)return crest(track,row,k,wall)+.128;
    if(row.bridge>.01)return row.y+.942;
    return p.y;
}

function board(batch,track,s,k,key,width,h,extra) {
    const p=edge(track,s,k,extra);
    const y=floor(track,p);
    const f=new Frame(batch,{...p,angle:sight(track,p,key==='arrow'?18:28),y});
    const v=.514+h*.5;
    const post=key==='arrow'?[0]:[-.331,.331];
    for(const a of post){
        f.box(IRON,a*width,.126,0,.087,1.874,.081,'lrfn');
        f.box(ALLOY,a*width+.026,.16,.038,.03,1.271,.012,'n');
    }
    f.box(TAR,0,v,0,width+.087,h+.079,.124);
    print(f,key,0,v,.068,width,h,key==='arrow'?.492:.341,key==='arrow'&&k>0);
    f.box(SNOW,0,v+h*.5+.096,0,width+.141,.122,.21,'lrftn');
    f.box(IRON,0,v,-.081,width+.032,.087,.043);
    if(key==='arrow'){
        for(const y of [v-h*.407,v+h*.407])f.box(TAR,0,y,.07,.029,.03,.008,'n');
    }
}

// A short advertising cloth between stakes. The long axis is nearly
// tangent to the snow bank so the oncoming driver sees a little depth.
function band(batch,track,s,k) {
    const p=edge(track,s,k,1.128);
    const f=new Frame(batch,{...p,angle:p.angle+k*(Math.PI*.5-.202)});
    for(const x of [-2.121,2.121]){
        f.box(IRON,x,.229,0,.113,2.274,.095);
        f.box(SNOW,x,1.381,0,.168,.104,.182,'lrftn');
    }
    f.box(NAVY,0,.717,0,4.27,1.136,.062);
    print(f,'event',0,.719,.038,4.179,1.068,.183);
    f.box(SNOW,0,1.301,0,4.324,.065,.114,'lrftn');
}

function stake(batch,track,s,k,rnd) {
    const p=edge(track,s,k,.298),base=floor(track,p);
    const f=new Frame(batch,{...p,y:base});
    const h=1.433+rnd()*.342;
    f.box(TAR,0,-.116,0,.093,1.076,.097,'lrfn');
    f.box(RED,0,(h+.119)/2,0,.071,h-.119,.069,'lrfn');
    for(let i=0;i<2;i++){
        f.box(TAPE,0,h-.308-i*.478,0,.077,.212,.077,'lrfn');
    }
    f.box(TAR,0,h-.034,0,.119,.272,.109);
    f.box(k>0?FIRE:TAPE,0,h-.037,.062,.093,.194,.014,'n');
    f.box(SNOW,0,h+.14,0,.137,.077,.131,'lrfnt');
}

export function markers(track,at,gates) {
    const {stage}=track;
    const reserve=new Map([[-1,[]],[1,[]]]);
    const busy=(k,s,r)=>reserve.get(k).some(t=>Math.abs(t-s)<r);
    const claim=(k,s)=>reserve.get(k).push(s);
    const far=(s,n)=>gates.every(g=>Math.abs(g-s)>n);
    const outside=s=>sample(track,s).village<.054;
    board(at(10),track,10,1,'stage',2.769,1.294,1.641);
    claim(1,10);
    for(const [delta,key] of [[300,'long'],[100,'short']]){
        const s=stage.length-delta;
        if(!outside(s)||pierAt(stage,s))continue;
        board(at(s),track,s,1,key,1.839,.95,1.278);
        claim(1,s);
    }
    const candidates=[[-9,-1],[START+16,1],[START+25,-1]];
    for(let i=1;i<gates.length;i++)candidates.push([gates[i]-23,i%2?1:-1],[gates[i]+24,i%2?-1:1]);
    for(const [s,k] of candidates){
        if(!outside(s)||pierAt(stage,s)||wallAt(stage,s,k)||sample(track,s).width<5||busy(k,s,6))continue;
        const p=edge(track,s,k,1.36);
        if(p.y<p.row.y-.166)continue;
        band(at(s),track,s,k);
        claim(k,s);
    }
    for(const turn of track.bends) {
        const {start,end,radius,angle}=turn;
        if(Math.abs(angle)<.51||radius>208)continue;
        const k=angle>0?-1:1;
        const count=radius<75?5:radius<128?4:3;
        for(let i=0;i<count;i++){
            const t=.238+.609*i/(count-1);
            const s=start+(end-start)*t;
            if(!outside(s)||!far(s,14)||busy(k,s,8))continue;
            if(stage.walls.some(([a,b,side])=>k===side&&Math.min(Math.abs(s-a),Math.abs(s-b))<3.7))continue;
            if(pierAt(stage,s)&&sample(track,s).bridge<.94)continue;
            board(at(s),track,s,k,'arrow',1.106,1.062,.768);
            claim(k,s);
        }
    }
    const rnd=random(stage.seed+83221);
    for(let s=-48;s<stage.length+86;s+=23+rnd()*14.8){
        if(!outside(s)||!far(s,16)||pierAt(stage,s))continue;
        for(const k of [-1,1]){
            if(wallAt(stage,s,k)||busy(k,s,5.5))continue;
            stake(at(s),track,s,k,rnd);
        }
    }
}
