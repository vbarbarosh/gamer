import {clamp,smooth} from './math.js';
import {STEP} from './vehicle.js';
import {nearby} from './course.js';
import {grid,tick,recover} from './race.js';
import {steering} from './driver.js';
import {STAGES,PAINTS} from './stages.js';

// A recording contains the exact quantised controls that went into each
// fixed step. The four lowest bits of a word encode 1 to 16 repetitions.
// Brake, throttle and steering keep independent values for analogue pads.
const RECOVER=1<<26;
export function command(keys,reset=false) {
    const turn=Math.round(clamp(keys.steer,-1,1)*1023)+1023;
    const gas=Math.round(clamp(keys.gas,0,1)*127),brake=Math.round(clamp(keys.brake,0,1)*127);
    return turn | (gas<<11) | (brake<<18) | (keys.hand?1<<25:0) | (reset?RECOVER:0);
}
export function unpack(cmd) {
    return {steer:((cmd&2047)-1023)/1023,gas:((cmd>>11)&127)/127,brake:((cmd>>18)&127)/127,hand:!!(cmd&(1<<25))};
}
export function record(tape,cmd) {
    if (!tape) return false;
    const v=tape.at(-1);
    if (v!==undefined && v>>>4===cmd && (v&15)<15 && !(cmd&RECOVER)) ++tape[tape.length-1];
    else if (tape.length<120*60*15) tape.push(cmd<<4);
    else return false;
    return true;
}
export function drive(race,track,cmd) {
    if (cmd&RECOVER) recover(race,track);
    tick(race,track,unpack(cmd));
}

export function replay(track,run) {
    const race=grid(track,run.race);
    let at=0,repeat=0;
    function next() {
        if (at>=run.tape.length || race.cars[0].finish) return false;
        const word=run.tape[at];
        drive(race,track,word>>>4);
        if (repeat++ >= (word&15)) {++at;repeat=0;}
        return true;
    }
    return {race,next};
}

// A novice still chooses the line. Turn help adds part of the predicted
// curvature until the driver countersteers. It never opens the throttle.
export function assist(track,car,keys,mode) {
    if (!mode || keys.hand || car.u<3) return keys;
    const amount=smooth(3,14,car.u);
    const target=clamp(car.d*.8,-2.5,2.5);
    const error=steering(track,car,target);
    const opposition=smooth(.03,.46,-keys.steer*error);
    // Steady a turn the player starts. Smaller corrections with the
    // wheel centred keep a held accelerator from winning the race.
    const committed=smooth(.04,.41,Math.abs(keys.steer));
    const gain=amount*(mode===2?.255+.26*committed:.18+.15*committed)*(1-opposition);
    const steer=clamp(keys.steer+gain*(error-keys.steer*.42),-1,1);
    let {gas,brake}=keys;
    if (mode===2 && keys.brake<.15 && gas>.1) {
        const over=car.u-nearby(track,car.s).limit*.93;
        gas*=1-smooth(-.85,1.1,over);
        brake=Math.max(brake,clamp((over-.6)*.31,0,.91));
    }
    return {...keys,steer,gas,brake};
}

const isInt=(v,lo,hi)=>Number.isInteger(v) && v>=lo && v<=hi;
export function validRun(run,finished=false) {
    const r=run?.race;
    if (run?.format!==1 || !r || !isInt(r.stage,0,STAGES.length-1) || !isInt(r.skill,0,2) ||
        typeof r.solo!=='boolean' || !isInt(r.paint,0,PAINTS.length-1)) return false;
    const stage=STAGES[r.stage];
    if (!Array.isArray(r.cars) || r.cars.length!==(r.solo?1:6) || !Array.isArray(r.splits) || r.splits.length>4 ||
        !Array.isArray(run.tape) || run.tape.length>120*60*15 || !run.tape.every(n=>isInt(n,0,0x7fffffff))) return false;
    if (!Number.isFinite(run.when) || run.when<1 || !Number.isFinite(run.seconds) || run.seconds<0 ||
        !isInt(r.ticks,0,1e10) || !isInt(r.hold,0,360) || !Number.isFinite(r.elapsed) || !Number.isFinite(r.lights) ||
        r.lights<0 || r.lights>3.26 || Math.abs(r.elapsed-r.ticks*STEP)>1e-6 ||
        !isInt(r.place,1,r.cars.length) || !!r.cars[0]?.finish!==finished ||
        !r.splits.every(v=>Number.isFinite(v?.time) && Number.isFinite(v?.at) && (v?.delta===null || Number.isFinite(v?.delta)))) return false;
    for (const k of ['slide','longest','topSpeed','contacts','recoveries','dirty','overtakes']) if (!Number.isFinite(r[k])) return false;
    return r.cars.every((c,id)=>c && c.id===id && Object.keys(c).every(k=>
        ['gates','travel'].includes(k) || Number.isFinite(c[k])) &&
        ['s','d','yaw','u','v','omega','ds','dd','accel','side','steer','spin','drift','gas','brake','hand','back',
        'rpm','gear','shift','skid','loose','ice','drive','heave','roll','pitch','y','vy','impact','flash','wake','finish',
        'lastLine','stuck'].every(k=>Number.isFinite(c[k])) &&
        c.s>=-65 && c.s<=stage.length+252 && Math.abs(c.d)<22 && Math.abs(c.u)<65 && isInt(c.gear,-1,6) &&
        Array.isArray(c.travel) && c.travel.length===4 && c.travel.every(Number.isFinite) &&
        Array.isArray(c.gates) && c.gates.length<=4 && c.gates.every(Number.isFinite));
}
