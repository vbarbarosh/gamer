import {approach,clamp,decay,mix,saturate,sign,smooth,wrap,TAU} from './math.js';
import {sample,tyreHeight} from './course.js';

export const STEP=1/120;
export const WHEEL_BASE=2.48, TRACK=1.53, RADIUS=.325;
const GRAVITY=9.81;
const DRIVE=[0,12.77,8.48,6.17,4.87,4.08,3.55];
const ZERO=[0,0,0,0];

export function newCar(id,s,d) {
    return {
        id,s,d,yaw:0,u:0,v:0,omega:0,ds:0,dd:0,
        accel:0,side:0,steer:0,spin:0,drift:0,gas:0,brake:0,hand:0,back:0,
        rpm:1080,gear:1,shift:0,skid:0,loose:0,ice:0,drive:0,travel:ZERO.slice(),
        heave:0,roll:0,pitch:0,y:0,vy:0,impact:0,flash:0,wake:0,
        gates:[],finish:0,lastLine:0,stuck:0,
    };
}

// Steering input in [-1,1]. A much narrower range at rally pace allows
// fine corrections with keys without taking away opposite lock in a slide.
export function steeringLock(speed) {
    return Math.min(.60,.071+Math.atan(25.5/Math.max(31,speed*speed)));
}

function powertrain(car,h) {
    const speed=Math.abs(car.u);
    const desired=car.back>.35 || car.u<-.72 ? -1 : 1;
    let gear=car.gear;
    car.shift=Math.max(0,car.shift-h);
    if (desired<0) gear=-1;
    else if (gear<0) gear=1;
    else if (car.shift<=0) {
        const revs=speed*60*DRIVE[gear]/(TAU*RADIUS);
        if (gear<6 && revs>6480) ++gear;
        else if (gear>1 && revs<3650) --gear;
    }
    if (gear!==car.gear) car.shift=.145;
    car.gear=gear;
    const coupled=speed*60*(gear<0?14.1:DRIVE[gear])/(TAU*RADIUS);
    const lift=car.shift>.025?.63:1;
    const looseRevs=(1-smooth(5,13,speed))*car.gas*2700;
    const target=Math.max(1080+looseRevs, coupled+car.gas*(188+car.loose*620));
    car.rpm=mix(car.rpm,clamp(target,1080,7500),decay(16,h));
    const drag=speed*(.013+speed*.00145)+.25;
    const pull=Math.min(8.4,286/(speed+3.1))*(.87+.13*smooth(1260,4200,car.rpm));
    return {drive:Math.min(8.8,pull)*lift,drag};
}

function suspension(car,r,h) {
    const f=WHEEL_BASE*.5,w=TRACK*.5;
    const upLeft=tyreHeight(r,car.d-w),upRight=tyreHeight(r,car.d+w);
    const level=(upLeft+upRight)*.5;
    const slope=r.slope*Math.cos(car.yaw)+r.camber*Math.sin(car.yaw);
    const bank=(upRight-upLeft)/TRACK*Math.cos(car.yaw)-r.slope*Math.sin(car.yaw);
    const rise=level + .0013*car.accel;
    // The body rides on the four compressed springs. At crests it can
    // unload, but a soft landing keeps the tyres tracking the ground.
    if (!car.y) car.y=rise;
    const load=clamp(401*(rise-car.y)+23*(r.slope*car.ds+bank*car.dd-car.vy),-GRAVITY,41);
    car.vy+=load*h;
    car.y+=car.vy*h;
    if (car.y<rise-.105) {car.y=rise-.105;car.vy=Math.max(car.vy,0);}
    car.heave=clamp(car.y-level,-.12,.34);
    car.roll=mix(car.roll,clamp(bank+car.side*.0078,-.157,.157),decay(11,h));
    car.pitch=mix(car.pitch,clamp(slope+car.accel*.0059,-.22,.22),decay(10,h));
    for (let i=0;i<4;i++) {
        const x=i%2?w:-w,z=i<2?f:-f;
        const bump=(i%2?upRight:upLeft)-level+x*(bank-(upRight-upLeft)/TRACK);
        car.travel[i]=clamp(bump-x*car.roll+z*(slope-car.pitch)-car.heave,-.145,.106);
    }
}

export function brakeLights(c) {
    return Math.max(c.brake,c.hand);
}

export function settle(car,track) {
    const r=sample(track,car.s);
    car.y=tyreHeight(r,car.d);
    car.pitch=Math.atan(r.slope);
    car.roll=Math.atan(r.camber);
    car.travel.fill(0);
    car.heave=0;
}

export function impact(car,amount) {
    car.impact=Math.max(car.impact,saturate(amount/12));
    car.flash=Math.max(car.flash,saturate(amount/16));
}

// A bicycle model in the car's local frame. Both contact patches share
// available grip between acceleration and cornering. v is rightward speed.
// Integration and the approach to a bend use metres, radians and seconds.
export function advance(car,track,input,h=STEP) {
    const r=sample(track,car.s), speed=Math.abs(car.u), dir=sign(car.u);
    const back=car.id===0 && input.brake>.6 && input.gas<.05 && car.u<.28 && !input.hand;
    car.back=back ? Math.min(1,car.back+h) : 0;
    const reverse=car.back>.35 && car.id===0;
    car.gas=approach(car.gas,reverse?0:input.gas,(input.gas>car.gas?3.5:6.8)*h);
    car.brake=approach(car.brake,reverse?0:input.brake,8*h);
    car.hand=approach(car.hand,input.hand?1:0,7*h);
    car.impact=Math.max(0,car.impact-h*3.4);
    car.flash=Math.max(0,car.flash-h*2.7);
    car.wake=Math.max(0,car.wake-h);
    const left=smooth(r.width-.55,r.width+1.25,Math.abs(car.d-TRACK*.5));
    const right=smooth(r.width-.55,r.width+1.25,Math.abs(car.d+TRACK*.5));
    car.loose=(left+right)*.5;
    car.ice=r.frost*(1-car.loose);
    const grip=9.22*r.grip*(1-.37*car.loose),engine=powertrain(car,h);
    const lock=steeringLock(speed), steer=clamp(input.steer,-1,1);
    const correction=clamp(Math.atan2(car.v,Math.max(5,speed))*.58,-.32,.32);
    const turn=steer*lock+correction*(1-Math.abs(steer)*.45)*(1-car.hand*.72)*dir;
    car.steer=approach(car.steer,mix(car.steer,turn,decay(15,h)),h*(1.9+lock));
    const resistance=engine.drag+.00075*speed*speed*(1-car.gas);
    // Snow accumulates in front of the wheels and under the sill. Its
    // resistance depends on forward speed and depth, separately from
    // the force the brakes can transmit through the contact patches.
    const plough=car.loose*(1.21+speed*(.053+.017*speed));
    const traction=reverse ? -Math.max(0,4.4*(1-speed/9)) : engine.drive*car.gas;
    const braking=car.brake*10.4+car.hand*4.85;
    const throttle=clamp(traction,-grip*.83,grip*.89);
    const stop=clamp((resistance+braking)*dir,-grip*1.04,grip*1.04);
    let pull=throttle-stop-dir*plough-GRAVITY*r.slope*Math.cos(car.yaw);
    const frontShare=clamp(.555-.019*car.accel,.38,.72);
    const uf=Math.max(3.85,speed);
    const slipF=car.steer*dir-Math.atan((car.v+1.1*car.omega)/uf);
    const slipR=-Math.atan((car.v-1.38*car.omega)/uf);
    const demand=clamp(Math.abs(throttle-braking)/grip,0,1);
    const maxF=grip*frontShare*Math.sqrt(1-.48*demand*demand);
    const maxR=grip*(1-frontShare)*Math.sqrt(1-.39*demand*demand)*(1-.83*car.hand);
    const F=maxF*Math.tanh(14.5*slipF);
    const R=maxR*Math.tanh(17.2*slipR);
    const sideways=F+R-GRAVITY*r.camber;
    const yawTorque=(F*1.10-R*1.38)/1.52;
    const lateralDrag=Math.abs(F*Math.sin(car.steer))+.034*(Math.abs(F*slipF)+Math.abs(R*slipR));
    pull-=dir*lateralDrag;
    const low=1-smooth(2,7,speed);
    const yawAim=car.u*Math.tan(car.steer)/WHEEL_BASE;
    const spinDrag=.47+.61*(1-Math.abs(steer))+.12*car.loose;
    const limit=grip/Math.max(3.4,speed);
    const excess=car.omega-clamp(car.omega,-limit,limit);
    const stabilise=-excess*(4.7-3.1*car.hand)+clamp(car.v/uf,-1,1)*(2.2-1.85*car.hand);
    let angular=yawTorque-spinDrag*car.omega+stabilise;
    car.omega=clamp(car.omega+mix(angular,(yawAim-car.omega)*12,low)*h,-1.34,1.34);
    car.v+=mix(sideways-car.omega*car.u,-car.v*12+1.2*car.omega,low)*h;
    const next=car.u+(pull+car.v*car.omega)*h;
    car.u=clamp(next,-8.7,51);
    if (speed<.34 && !reverse && car.gas<.04 && (car.brake>.05 || input.hand || speed<h*(Math.abs(pull)+.1))) car.u=0;
    car.v=clamp(car.v,-Math.max(.5,speed*.86),Math.max(.5,speed*.86));
    car.accel=mix(car.accel,pull,decay(11,h));
    car.side=mix(car.side,sideways,decay(15,h));
    car.drift=Math.atan2(car.v,Math.max(2,speed));
    const a=car.yaw+car.omega*h*.5;
    const ds=(car.u*Math.cos(a)-car.v*Math.sin(a))/(1-car.d*r.bend);
    const dd=car.u*Math.sin(a)+car.v*Math.cos(a);
    car.ds=ds;
    car.dd=dd;
    car.s=clamp(car.s+ds*h,-56,track.last-1);
    car.yaw=wrap(car.yaw+(car.omega-ds*r.bend)*h);
    car.d+=dd*h;
    car.spin=(car.spin+(car.u+car.gas*car.loose*4)*h/RADIUS)%TAU;
    car.skid=saturate((Math.abs(slipF)+Math.abs(slipR)-.065)*2.6+car.loose*.55+car.hand*.83)*smooth(.9,5,speed);
    const side=sign(car.d);
    const shoulder=(side>0?r.right:r.left)-.86-Math.abs(Math.sin(car.yaw))*1.16;
    const over=Math.abs(car.d)-shoulder;
    if (over>0) {
        // A snowbank absorbs speed and guides the car back along the road.
        const hit=Math.max(0,dd*side);
        car.d=shoulder*side;
        car.u*=Math.exp(-h*(1.48+Math.min(4,hit*.65)));
        if (hit>1.8) {
            impact(car,hit);
            car.u*=1-Math.min(.41,hit*.0275);
        }
        car.yaw*=Math.exp(-h*7.4);
        car.v-=hit*side*.77*Math.cos(car.yaw);
        car.omega=approach(car.omega,-.17*side*dir,h*6);
    }
    car.stuck=ds<1.6 && (car.gas>.45 || Math.abs(car.yaw)>1.55) ? car.stuck+h : 0;
    suspension(car,r,h);
    return car;
}
