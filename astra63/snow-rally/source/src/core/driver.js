import {clamp, smooth, mix, approach} from './math.js';
import {nearby} from './course.js';
import {steeringLock,STEP} from './vehicle.js';

// The racing line, curvature feed-forward and the driver's corrections
// work in the same frame as the player. There is no speed multiplier.
export function steering(track,car,target,aim=1) {
    const speed=Math.max(2,car.u),r=nearby(track,car.s);
    const preview=nearby(track,car.s+speed*.28+1);
    const bend=mix(r.bend,preview.bend,.66);
    const dv=speed*speed*bend;
    const error=target-car.d;
    const horizon=.85+Math.min(.54,speed*.013);
    const lateral=clamp(2.5*error/(horizon*horizon)-2.36*car.dd/horizon,-7.5,7.5);
    const request=clamp((dv+lateral)*aim+r.camber*8,-8.6*r.grip,8.6*r.grip);
    const curve=request/(speed*speed+2);
    const angle=Math.atan(2.48*curve)+request*(.0072+.00008*speed)/r.grip;
    return clamp(angle/steeringLock(speed),-1,1);
}

const bias=[0,-1.85,1.87,-2.36,-1.76,1.95];
const pace=[1,1,.965,.948,.91,.893];
const factor=[.69,.815,.946];

export function pilot(race,track,c,h=STEP) {
    const id=c.id;
    const start=bias[id];
    const now=nearby(track,c.s);
    const future=nearby(track,c.s+Math.max(4,c.u*.94));
    const turn=Math.min(1,Math.abs(future.bend)*85);
    const sweep=1.18*Math.sin(c.s*.014+id*3.1)+Math.sin(c.s*.042+id);
    const line=clamp(start*.36+sweep*.40-Math.sign(future.bend)*turn*1.3,-2.72,2.72);
    let goal=mix(start,line,smooth(32,143,c.s));
    const maxSpeed=now.limit*factor[race.skill]*pace[id];
    let desired=maxSpeed;
    let roomLeft=true,roomRight=true;
    for (const other of race.cars) {
        if (other===c || other.finish) continue;
        const apart=other.s-c.s;
        if (apart>15 || apart< -5) continue;
        const gap=other.d-c.d;
        if (gap<0 && gap>-4.7) roomLeft=false;
        if (gap>0 && gap<4.7) roomRight=false;
    }
    for (const other of race.cars) {
        if (other===c || other.finish) continue;
        const apart=other.s-c.s;
        if (apart>29 || apart< -4.5) continue;
        const gap=other.d-c.d;
        if (apart>2 && Math.abs(gap)<2.6 && apart<12+Math.max(0,c.u-other.u)*1.5) {
            const left=roomLeft && other.d> -now.width+4;
            const right=roomRight && other.d<now.width-4;
            if (left || right) {
                const side=left && (!right || gap>.01) ? -1:1;
                goal=other.d+side*3.22;
            }
            if (apart<12 && Math.abs(gap)<2.05) desired=Math.min(desired,Math.max(3,other.u+(apart-8)*.72));
        }
        if (Math.abs(apart)<7 && Math.abs(gap)<4) {
            const direction=gap>0 || (gap===0 && other.id>id)?-1:1;
            goal=direction>0?Math.max(goal,other.d+2.68):Math.min(goal,other.d-2.68);
        }
    }
    if (c.s<0) goal=start;
    c.lastLine=approach(c.lastLine,clamp(goal,-now.width+1.9,now.width-1.9),h*3.1);
    const error=desired-c.u;
    const launch=clamp((race.elapsed-.10-.064*id)*3,0,1);
    const gas=clamp(.19+error*.31,0,1)*launch;
    return {
        gas,brake:clamp((-error-.46)*.26,0,1),
        hand:false,steer:steering(track,c,c.lastLine),
    };
}
