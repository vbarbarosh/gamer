import {mix,clamp,sign,wrap} from './math.js';
import {sample} from './course.js';
import {newCar,STEP,settle,advance,impact} from './vehicle.js';
import {pilot} from './driver.js';

const GRID=[[0,2.12],[19,-2.05],[14,2.12],[5,-2.09],[-9,-2.11],[-14,2.02]];
export const NEUTRAL={gas:0,brake:0,steer:0,hand:false};

export function grid(track,{skill=0,solo=false,paint=0}={}) {
    const cars=GRID.slice(0,solo?1:6).map(([s,d],id)=>{
        const c=newCar(id,s,solo?0:d);
        c.lastLine=c.d;
        settle(c,track);
        return c;
    });
    return {stage:track.stage.id,skill,solo,paint,cars,elapsed:0,lights:3.25,
        ticks:0,hold:0,place:solo?1:4,splits:[],slide:0,longest:0,
        topSpeed:0,contacts:0,recoveries:0,dirty:0,overtakes:0};
}

export function runningOrder(race) {
    return race.cars.slice().sort((a,b)=>a.finish&&b.finish?a.finish-b.finish:a.finish?-1:b.finish?1:b.s-a.s);
}

function velocity(c,f,l) {
    const a=c.yaw;
    c.u+=f*Math.cos(a)+l*Math.sin(a);
    c.v+=l*Math.cos(a)-f*Math.sin(a);
}

function separate(a,b) {
    if (Math.abs(a.s-b.s)>4.95 || Math.abs(a.d-b.d)>4.95 || a.finish || b.finish) return false;
    const ax=Math.sin(a.yaw),az=Math.cos(a.yaw),bx=Math.sin(b.yaw),bz=Math.cos(b.yaw);
    let along,right,over=0;
    for (const ap of [-1.12,0,1.12]) for (const bp of [-1.12,0,1.12]) {
        const ds=b.s+bp*bz-a.s-ap*az,dd=b.d+bp*bx-a.d-ap*ax;
        const length=Math.hypot(ds,dd);
        if (1.84-length<=over) continue;
        over=1.84-length;
        along=length>.001?ds/length:0;
        right=length>.001?dd/length:1;
    }
    if (!over) return false;
    a.s-=along*over*.51; b.s+=along*over*.51;
    a.d-=right*over*.51; b.d+=right*over*.51;
    const relative=(a.ds-b.ds)*along+(a.dd-b.dd)*right;
    if (relative<=0) return false;
    const impulse=Math.min(relative*.54,14);
    velocity(a,-along*impulse,-right*impulse);
    velocity(b,along*impulse,right*impulse);
    const hit=relative>1.3 && !a.wake && !b.wake;
    if (hit) {
        impact(a,relative); impact(b,relative);
        a.wake=b.wake=.36;
    }
    return hit;
}

export function recover(race,track) {
    const car=race.cars[0];
    if (car.finish || race.lights>0 || race.hold>0) return false;
    // A reset never moves the car closer to the finish. Pick a clear spot
    // on the same road, respecting cars on either side of the driver.
    const options=[0,-2.8,2.8,-4.1,4.1];
    let chosen=0,back=0;
    seek: for (;back<=32;back+=5) for (const d of options) {
        if (race.cars.slice(1).every(c=>Math.abs(c.s-(car.s-back))>5.1 || Math.abs(d-c.d)>2.28)) {
            chosen=d;break seek;
        }
    }
    const next=newCar(0,Math.max(-55,car.s-back),chosen);
    next.gates=car.gates;
    Object.assign(car,next);
    settle(car,track);
    // Serve recovery time on the road while rivals carry on. A driver
    // who crosses the line first always has the fastest time.
    race.hold=Math.round(3/STEP);
    race.recoveries++;
    race.slide=0;
    return true;
}

export function tick(race,track,player) {
    const h=STEP;
    const cars=race.cars, p=cars[0];
    if (p.finish) return;
    if (race.lights>0) {
        race.lights=Math.max(0,race.lights-h);
        if (race.lights<1e-8) race.lights=0;
        p.rpm=mix(p.rpm,1080+2310*player.gas,.08);
        return;
    }
    race.ticks++;
    const t0=race.elapsed;
    race.elapsed=race.ticks*h;
    for (const c of cars) {
        const start=c.s;
        if (c.finish) {
            c.s=Math.min(track.last-2,c.s+h*c.u);
            c.d=mix(c.d,sign(c.d)*4,.011);
            c.u=Math.max(0,c.u-5*h);
            c.spin+=h*c.u/.325;
            c.yaw*=.95;
            settle(c,track);
            continue;
        }
        if (c.id===0 && race.hold>0) {race.hold--; continue;}
        const keys=c.id===0?player:pilot(race,track,c);
        advance(c,track,keys,h);
        if (c.id && (c.stuck>1.55 || Math.abs(c.yaw)>1.35)) {
            c.yaw*=.91;c.omega=0;c.v*=.84;
        }
        const gate=track.gates[c.gates.length];
        if (c.s>=gate) {
            const time=t0+h*clamp((gate-start)/Math.max(c.s-start,.00001),0,1);
            c.gates.push(time);
            if (c.gates.length===track.gates.length) c.finish=time;
            if (c.id===0) {
                const rivals=cars.slice(1).map(o=>o.gates[c.gates.length-1]).filter(Boolean);
                const delta=rivals.length?time-Math.min(...rivals):null;
                race.splits.push({time,delta,at:race.elapsed});
            }
        }
        if (c.id===0 && c.loose>.35) race.dirty+=h;
    }
    for (let i=0;i<cars.length;i++) for (let j=i+1;j<cars.length;j++) {
        if (i===0 && race.hold>0) continue;
        const hit=separate(cars[i],cars[j]);
        if (hit && i===0) race.contacts++;
    }
    const place=runningOrder(race).indexOf(p)+1;
    if (place<race.place) race.overtakes+=race.place-place;
    race.place=place;
    race.topSpeed=Math.max(race.topSpeed,p.u*3.6);
    race.slide=(Math.abs(p.drift)>.076 || p.hand>.55) && p.u>8 ? race.slide+h : 0;
    race.longest=Math.max(race.longest,race.slide);
}
