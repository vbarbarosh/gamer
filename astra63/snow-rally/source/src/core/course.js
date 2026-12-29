import {clamp, mix, RAD, smooth, windowAt, noise} from './math.js';
import {STAGES} from './stages.js';

// A centreline is parameterised by distance s. d is the signed distance
// to the right. The car can slide or reverse independently of the tangent.
export const LEAD=120;
const OVERRUN=250;
const LENGTH=1;

function bearing(stage,s) {
    let a=0;
    for (const [from,to,degrees] of stage.turns) {
        if (s<=from) break;
        const b=degrees*RAD;
        if (s>=to) { a=b;continue; }
        // Short transitions into a nearly constant radius.
        const x=(s-from)/(to-from),r=.22;
        const f=x<r ? x*x/(2*r) : x>1-r ? 1-r-(1-x)*(1-x)/(2*r) : x-r/2;
        return mix(a,b,f/(1-r));
    }
    return a;
}

function mask(list,s,ramp) {
    let f=0;
    for (const [from,to] of list) f=Math.max(f,windowAt(s,from,to,ramp));
    return f;
}

function elevation(stage,s) {
    const [lakeStart,lakeEnd]=stage.lake;
    const t=s+stage.id*93;
    // The lake follows one contour. The roads over it stay close to level.
    const rolls=2.15*Math.sin(.014*t-.7)+.62*Math.sin(.033*t+.5)+3.6*Math.cos(.0068*t);
    const wave=stage.id===0 ? -3.4*Math.sin(s*.0038-.3) :
        stage.id===1 ? 12*Math.sin(s*.0035-1.6)+8*Math.sin(.005*t) :
        15-12*Math.sin(.0031*t+.5)-.007*s;
    const lake=windowAt(s,lakeStart,lakeEnd,stage.id?298:126);
    const level=[-2.5,-11,11][stage.id];
    const y=stage.base+mix(wave+rolls,level,lake);
    return y+.08*Math.sin(.12*s)*(1-mask(stage.bridges,s,20));
}

function row(stage,s,x,z) {
    const a=bearing(stage,s);
    const bend=(bearing(stage,s+2)-bearing(stage,s-2))*.25;
    const frost=mask(stage.ice,s,11), bridge=mask(stage.bridges,s,5);
    const width=stage.width+.28*Math.sin(.018*s)+.21*Math.sin(.036*s+1)+
        Math.abs(bend)*31+bridge*.42+smooth(110,25,s)*.8;
    const camber=-clamp(bend*2.35,-.054,.054)*(1-bridge);
    const y=elevation(stage,s), slope=(elevation(stage,s+1)-elevation(stage,s-1))*.5;
    const w=stage.walls.find(([lo,hi])=>s>=lo && s<=hi);
    const limit=width+mix(2,.52,bridge);
    return {s,x,y,z,a,bend,slope,camber,width,frost,bridge,
        left:w?.[2]===-1?width+.75:limit, right:w?.[2]===1?width+.75:limit,
        grip:1-.32*frost, village:mask(stage.villages,s,25)};
}

export function course(index=0) {
    const stage=STAGES[index],rows=[];
    const last=stage.length+OVERRUN;
    let x=0,z=LEAD;
    for (let s=-LEAD;s<=last;s+=LENGTH) {
        rows.push(row(stage,s,x,z));
        const a=bearing(stage,s+LENGTH/2);
        x+=Math.sin(a)*LENGTH;
        z-=Math.cos(a)*LENGTH;
    }
    // Backward integration limits the approach to each corner. Every
    // profile is in m/s and retains lower grip on the way onto lake ice.
    let v=46;
    for (let i=rows.length-1;i>=0;i--) {
        const r=rows[i];
        const safe=Math.sqrt((7.3*r.grip+Math.abs(r.camber)*9.81)/Math.max(.001,Math.abs(r.bend)));
        v=Math.min(46,safe,Math.sqrt(v*v+2*(5.2*r.grip+9.81*r.slope)*LENGTH));
        r.safe=v;
    }
    for (let i=0;i<rows.length;i++) {
        const r=rows[i];
        let ahead=r.safe;
        for (let j=i+1;j<=Math.min(i+24,rows.length-1);j++) ahead=Math.min(ahead,rows[j].safe);
        r.limit=ahead;
    }
    let old=0;
    const bends=stage.turns.map(([start,end,next])=>{
        const angle=(next-old)*RAD;
        const radius=(end-start)*.78/Math.abs(angle);
        old=next;
        const grade=radius>190?6:radius>142?5:radius>95?4:radius>68?3:radius>44?2:1;
        return {start,end,angle,radius,grade,right:angle>0};
    });
    const water=rows[LEAD+stage.lake[0]].y-1.91;
    return {stage,rows,last,water,bends,gates:[...stage.splits,stage.length]};
}

export function nearby(track,s) {
    return track.rows[clamp(Math.round(s)+LEAD,0,track.rows.length-1)];
}

export function sample(track,s,out={}) {
    const i=clamp(s+LEAD,0,track.rows.length-1.00001);
    const j=i|0,t=i-j,a=track.rows[j],b=track.rows[j+1];
    out.s=s;
    out.x=mix(a.x,b.x,t);
    out.y=mix(a.y,b.y,t);
    out.z=mix(a.z,b.z,t);
    out.a=mix(a.a,b.a,t);
    out.bend=mix(a.bend,b.bend,t);
    out.slope=mix(a.slope,b.slope,t);
    out.camber=mix(a.camber,b.camber,t);
    out.width=mix(a.width,b.width,t);
    out.left=mix(a.left,b.left,t);
    out.right=mix(a.right,b.right,t);
    out.frost=mix(a.frost,b.frost,t);
    out.grip=mix(a.grip,b.grip,t);
    out.bridge=mix(a.bridge,b.bridge,t);
    out.village=mix(a.village,b.village,t);
    out.limit=mix(a.limit,b.limit,t);
    return out;
}

export function tyreHeight(r,d) {
    const a=Math.abs(d);
    const rough=smooth(r.width-.8,r.width+1.6,a)*(1-r.bridge);
    const snow=Math.max(a-r.width-.22,0);
    return r.y+r.camber*d-.063*Math.min(1,(d/r.width)**2)+
        (.007*Math.sin(r.s*1.65+d)+.008*Math.cos(r.s*.48+d*2.3))*(1-r.bridge)+
        rough*(snow*.16+.11*noise(r.s*.44,d*1.21));
}

export function place(r,d,h=0,out={}) {
    out.x=r.x+Math.cos(r.a)*d;
    out.y=tyreHeight(r,d)+h;
    out.z=r.z+Math.sin(r.a)*d;
    return out;
}

export function position(track,s,d=0,h=0,out={}) {
    return place(sample(track,s),d,h,out);
}

export function nextNote(track,s) {
    const turn=track.bends.find(b=>b.start>s-14);
    return turn && turn.start-s<185 ? turn : null;
}
