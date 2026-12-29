import {random,clamp,smooth} from './core/math.js';

// Four-cylinder engine. A half-second buffer at 2400 rpm has forty
// firings. Two pressure envelopes and small cylinder-to-cylinder
// variations keep the combustion and open throttle sounds distinct.
export function engine(samples,rate,load) {
    const data=new Float32Array(samples),rng=random(8485+load);
    let rough=0;
    for (let i=0;i<samples;i++) {
        const t=i/samples;
        const rev=Math.PI*40*t;
        const fire=t*40;
        const beat=fire%1;
        const pulse=Math.exp(-beat*(load?8.3:12.4))*Math.sin(beat*Math.PI*2);
        const knock=Math.exp(-beat*8.6)*Math.sin(beat*26);
        rough=rough*.72+(rng()-.5)*.49;
        const force=[1,.94,1.055,.886][Math.floor(fire)%4];
        const exhaust=.21*Math.sin(rev)+.42*Math.sin(rev*2+.16)+.16*Math.sin(rev*4+.26)+.14*Math.sin(rev*6);
        const piston=.11*Math.sin(rev*3)+.09*Math.sin(rev*5+.42)+.074*Math.sin(rev*8)+.049*Math.sin(rev*12);
        data[i]=Math.tanh(exhaust*.73+piston*(load?1.32:.63)+
            (pulse*1.22+knock*.34+rough*(load?.55:.21))*force-(load?.118:.089))*.86;
    }
    return data;
}

export function sounds(getPrefs,log) {
    let a,bus,master,road,spray,wind,motor,load,rival,noise,cut;
    let lastImpact=0,lastGear=0,lastSplit=0;
    const gain=(value=0)=>{
        const g=a.createGain();
        g.gain.value=value;
        return g;
    };
    function tone(kind,hz,q=.82) {
        const f=a.createBiquadFilter();f.type=kind;
        f.frequency.value=hz;f.Q.value=q;
        return f;
    }
    function buffer(data) {
        const b=a.createBuffer(1,data.length,a.sampleRate);
        b.getChannelData(0).set(data);
        return b;
    }
    function voice(source,filter,hz,level=0) {
        const player=a.createBufferSource(),v=gain(level),f=tone(filter,hz);
        player.buffer=source;player.loop=true;
        player.connect(f).connect(v).connect(bus);
        player.start(0,source.duration*Math.random());
        return {level:v.gain,speed:player.playbackRate,frequency:f.frequency};
    }
    function begin() {
        const prefs=getPrefs();
        if (cut || !prefs.sound) return;
        try {
            if (a) {
                if (a.state==='suspended') a.resume().catch(()=>{});
                return;
            }
            a=new AudioContext({latencyHint:'interactive'});
            const limit=a.createDynamicsCompressor();
            limit.threshold.value=-12;limit.knee.value=12;
            limit.ratio.value=7;limit.attack.value=.016;limit.release.value=.17;
            master=gain(prefs.volume*.009),bus=gain();
            master.connect(limit).connect(a.destination);
            bus.connect(master);
            const rng=random(2494),rate=a.sampleRate;
            noise=buffer(Float32Array.from({length:rate*2},()=>rng()*2-1));
            const idle=buffer(engine(rate/2,rate,0));
            const open=buffer(engine(rate/2,rate,1));
            motor=voice(idle,'lowpass',1220);
            load=voice(open,'lowpass',2810);
            rival=voice(idle,'lowpass',663);
            road=voice(noise,'bandpass',197);
            spray=voice(noise,'bandpass',1400);
            wind=voice(noise,'lowpass',550);
            log('audio',{rate});
        } catch (e) {log('audio_unavailable',{message:e.message});cut=true;}
    }
    function toward(param,value,t=.061) {
        param.setTargetAtTime(value,a.currentTime,t);
    }
    function volume() {
        if (!a || cut) return;
        const p=getPrefs();
        toward(master.gain,p.sound?p.volume*.009:0,.018);
        if (!p.sound) toward(bus.gain,0);
    }
    function stop() {
        if (a && !cut) toward(bus.gain,0,.03);
    }
    function click(frequency=530,duration=.08,level=.107) {
        if (!a || cut || !getPrefs().sound) return;
        const osc=a.createOscillator(),v=gain(.001);
        osc.frequency.value=frequency;
        const t=a.currentTime;
        v.gain.exponentialRampToValueAtTime(level,t+.006);
        v.gain.exponentialRampToValueAtTime(.0001,t+duration);
        osc.connect(v).connect(master);
        osc.start(t);osc.stop(t+duration+.01);
    }
    function hit(frequency,level,duration) {
        if (!a || cut) return;
        const voice=a.createBufferSource(),v=gain(level),f=tone('lowpass',frequency,.5);
        voice.buffer=noise;
        v.gain.exponentialRampToValueAtTime(.0005,a.currentTime+duration);
        voice.connect(f).connect(v).connect(bus);
        voice.start(0,.1);voice.stop(a.currentTime+duration);
    }
    function run(race,dt) {
        if (!a || cut || !getPrefs().sound) return;
        const p=race.cars[0],rpm=p.rpm/2400,speed=Math.abs(p.u);
        const drive=smooth(2,36,speed),accel=p.shift>.018?.15:p.gas;
        const gas=(.36+.64*accel)*(.81+.19*smooth(.3,1.5,rpm));
        toward(bus.gain,.89);
        toward(motor.speed,rpm,.021);
        toward(motor.level,.16+.15*(1-accel));
        toward(motor.frequency,640+320*rpm);
        toward(load.speed,rpm*1.002,.021);
        toward(load.level,gas*.335,.037);
        toward(load.frequency,930+1250*accel+133*rpm);
        toward(road.level,drive*(.25+.46*p.loose));
        toward(road.frequency,96+5.23*speed);
        toward(wind.level,.017+drive*.24);
        toward(spray.frequency,1900-830*p.loose+660*p.ice);
        toward(spray.level,drive*.045+p.skid*.25+p.loose*.14,.035);
        let distance=Infinity,other;
        for (const c of race.cars.slice(1)) {
            const d=Math.hypot(p.s-c.s,p.d-c.d);
            if (d<distance) {other=c;distance=d;}
        }
        toward(rival.level,.19*(1-smooth(3,25,distance)),.1);
        if (other) toward(rival.speed,other.rpm/2310*clamp(1+.0018*(other.u-p.u),.91,1.09));
        if (lastImpact<=.05 && p.impact>.08) hit(340+p.impact*580,1.5+p.impact,.27);
        if (lastGear && lastGear!==p.gear) hit(483,.58,.097);
        if (lastSplit<race.splits.length) click(1010,.17,.126);
        lastImpact=p.impact;lastGear=p.gear;lastSplit=race.splits.length;
    }
    return {begin,volume,stop,run,click};
}
