import {test} from 'node:test';
import assert from 'node:assert/strict';
import {STAGES} from './stages.js';
import {nearby,course,sample,place,tyreHeight,nextNote} from './course.js';
import {clamp} from './math.js';
import {advance,settle,STEP,steeringLock} from './vehicle.js';
import {steering} from './driver.js';
import {tick,grid,recover,runningOrder,NEUTRAL} from './race.js';
import {record,replay,command,unpack,drive,validRun,assist} from './record.js';

const full={...NEUTRAL,gas:1};
const time=h=>Math.round(h/STEP);
const levels=STAGES.map(s=>course(s.id));
const make=(track,options={})=>({format:1,race:grid(track,options),seconds:0,when:Date.now(),tape:[]});
function loop(r,t,duration,keys) {
    for(let i=0;i<time(duration);i++) tick(r,t,keys);
}
function precise(t,c,pace=.965) {
    const target=nearby(t,c.s).limit*pace;
    return {steer:steering(t,c,0),gas:clamp(.24+(target-c.u)*.44,0,1),
        brake:clamp((c.u-target-.4)*.3,0,1),hand:false};
}

test('All 7,460 metres form continuous roads with usable gates, ice, clear spans and pace notes',()=>{
    let total=0;
    for(const t of levels) {
        const {stage}=t;
        total+=stage.length;
        assert.equal(t.gates.length,4);
        assert.equal(t.gates[3],stage.length);
        for(let i=1;i<t.gates.length;i++) assert.ok(t.gates[i]>t.gates[i-1]);
        for(let s=0;s<stage.length;s++) {
            const a=sample(t,s),b=sample(t,s+1);
            assert.ok(Math.abs(Math.hypot(b.x-a.x,b.z-a.z)-1)<1e-8);
            assert.ok(a.width>4.9 && a.width<10.1 && a.grip>.61 && a.limit>7 && a.limit<=46);
            for (const d of [-a.width,0,a.width]) {
                const p=place(a,d);
                assert.ok(Number.isFinite(p.y) && Math.abs(tyreHeight(a,d)-p.y)<1e-8);
                assert.ok(Math.abs(tyreHeight(b,d)-p.y)<.51);
            }
        }
        for(const [a,b] of stage.bridges) assert.equal(nearby(t,(a+b)/2).bridge,1);
        for(const [a,b] of stage.ice) assert.ok(nearby(t,(a+b)/2).grip<.71);
        let direction=0;
        for (const [a,,next] of stage.turns) {
            const note=nextNote(t,a-9);
            assert.equal(note.right,next>direction);
            assert.ok(note.grade>0 && note.grade<=6);
            direction=next;
        }
    }
    assert.equal(total,7460);
});

test('Lights freeze the field, then the driver can launch, change gear, brake, reverse and recover',()=>{
    const t=levels[0],r=grid(t),p=r.cars[0];
    assert.equal(r.place,4);
    assert.ok(!recover(r,t));
    loop(r,t,3.25,full);
    assert.equal(r.elapsed,0);assert.equal(r.lights,0);assert.equal(p.s,0);
    loop(r,t,4,full);
    assert.ok(p.u>18 && p.gear>=2 && p.rpm>2200);
    assert.ok(r.cars.slice(1).every(c=>c.s>20));
    assert.ok(steeringLock(35)<steeringLock(12));
    loop(r,t,6,{...NEUTRAL,brake:1});
    assert.ok(p.u<-.5 && p.gear===-1);
    const at=p.s,other=r.cars[1].s;
    assert.equal(recover(r,t),true);
    assert.ok(p.s<=at && r.hold===360);
    const reset=p.s;
    assert.equal(recover(r,t),false);
    loop(r,t,3,full);
    assert.equal(r.hold,0);assert.equal(p.s,reset);assert.ok(r.cars[1].s>other);
    assert.equal(r.recoveries,1);
    loop(r,t,1,full);assert.ok(p.s>reset);
});

test('Handbrake breaks rear grip, suspension moves, ice and deep powder change the tyres',()=>{
    const t=levels[0];
    const makeCar=()=>grid(t,{solo:true}).cars[0];
    const roll=(p,seconds,input)=>{for(let i=0;i<time(seconds);i++) advance(p,t,input);};
    const normal=makeCar(),slide=makeCar();
    for(const car of [normal,slide]) car.u=21;
    roll(normal,.47,{...NEUTRAL,steer:.79});
    roll(slide,.47,{...NEUTRAL,steer:.79,hand:true});
    assert.ok(Math.abs(slide.drift)>Math.abs(normal.drift));
    assert.ok(slide.skid>.6 && slide.hand>.95 && slide.travel.some(x=>Math.abs(x)>.01));
    const road=makeCar(),powder=makeCar(),ice=makeCar();
    powder.d=nearby(t,0).width+1;ice.s=710;
    for(const c of [road,powder,ice]) {settle(c,t);c.u=22;roll(c,.4,NEUTRAL);}
    assert.ok(ice.ice>.95 && powder.loose>.5 && road.u>powder.u+1);
});

for (const t of levels) for (let skill=0;skill<3;skill++) {
    test(t.stage.name+' · field at difficulty '+skill+' reaches all gates and can be beaten',()=>{
        const r=grid(t,{skill});
        for(let i=0;i<time(222) && !r.cars.slice(1).every(c=>c.finish);i++) tick(r,t,NEUTRAL);
        assert.equal(r.place,6);
        for (const c of r.cars.slice(1)) {
            assert.ok(c.finish>35 && c.finish<222);
            assert.equal(c.gates.length,4);
            assert.ok(c.gates.every((v,i)=>!i || v>c.gates[i-1]));
        }
        const attempt=make(t,{skill});
        const p=attempt.race.cars[0];
        for(let i=0;i<time(200) && !p.finish;i++) {
            const cmd=command(precise(t,p));
            drive(attempt.race,t,cmd);
            record(attempt.tape,cmd);
        }
        attempt.seconds=attempt.race.elapsed;
        assert.ok(validRun(attempt,true));
        assert.equal(runningOrder(attempt.race)[0].id,0);
        assert.equal(attempt.race.place,1);
        assert.equal(p.finish,attempt.race.splits.at(-1).time);
        const copy=replay(t,JSON.parse(JSON.stringify(attempt)));
        while (copy.next()) {}
        assert.deepEqual(copy.race,attempt.race);
    });
}

test('Hands off the wheel cannot win with any steering or braking assistance',()=>{
    for (const t of levels) for (const aid of [0,1,2]) {
        const r=grid(t);
        const p=r.cars[0];
        for (let i=0;i<time(230) && !p.finish;i++) drive(r,t,command(assist(t,p,full,aid)));
        assert.ok(r.place>1 && r.cars.slice(1).some(c=>c.finish));
    }
});

test('Replaying a solo trial after a save includes recovery and the same result',()=>{
    const t=levels[2];
    let a=make(t,{skill:1,solo:true,paint:3});
    for (let i=0;i<time(220) && !a.race.cars[0].finish;i++) {
        const cmd=command(precise(t,a.race.cars[0]),i===1801);
        record(a.tape,cmd);
        drive(a.race,t,cmd);
        a.seconds=a.race.elapsed;
        if (i%379===0) {
            assert.ok(validRun(a));
            a=JSON.parse(JSON.stringify(a));
        }
    }
    assert.equal(a.race.recoveries,1);
    assert.ok(validRun(a,true));
    const copy=replay(t,a);
    while(copy.next()) {}
    assert.deepEqual(copy.race,a.race);
    assert.equal(a.race.cars.length,1);
});

test('Quantised analogue controls and repeats have fixed precision',()=>{
    const tape=[];
    for (let i=-1000;i<=1000;i++) {
        const keys={steer:i/1000,gas:(i+1000)/2000,brake:Math.abs(i)/1000,hand:i%3===0};
        const word=command(keys,i%7===0),out=unpack(word);
        assert.ok(Math.abs(out.steer-keys.steer)<.00051 && Math.abs(out.gas-keys.gas)<.004 && Math.abs(out.brake-keys.brake)<.004);
        assert.equal(out.hand,keys.hand);
    }
    for (let i=0;i<33;i++) record(tape,command(full));
    assert.deepEqual(tape.map(n=>n&15),[15,15,0]);
});

test('Missing pieces, damaged telemetry and impossible recordings fail validation',()=>{
    for(const damage of [
        a=>a.race.stage=81,a=>a.race.ticks=-1,a=>a.race.cars[1].u=NaN,a=>a.race.cars[2].s=1e20,
        a=>a.race.cars.pop(),a=>a.race.cars[4].travel.pop(),a=>a.tape.push(-1),a=>a.race.splits.push({}),
        a=>a.race.cars[1].gates=null,a=>a.race.cars[0].finish=100,a=>a.format=0,
    ]) {
        const run=make(levels[2]);
        assert.ok(validRun(run));
        damage(run);
        assert.equal(validRun(run),false);
    }
});
