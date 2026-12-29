import {STEP} from './core/vehicle.js';
import {grid,NEUTRAL} from './core/race.js';
import {command,drive,record,assist,replay} from './core/record.js';
import {DIFFICULTY,PAINTS} from './core/stages.js';
import {getCourse} from './view/director.js';
import {note,log_level,log_level_end} from './store/log.js';
import {played_level,played_time,played_all,played_use,played_end} from './store/played.js';

// One simulation tick always has the same duration, independently of
// the display frame rate. A replay uses precisely the same inputs.
export function session(progress,input,audio) {
    const {prefs}=progress;
    let run=null,playback=null,track=null;
    let debt=0,keys=NEUTRAL,reset=false,spent=0,visitSeconds=0,savedAt=0,tryNumber=0;
    const active=()=>run!==null && !run.race.cars[0].finish;
    function open(saved) {
        const fresh=!saved;
        track=getCourse(saved?.race.stage??prefs.stage);
        run=saved || {format:1,race:grid(track,prefs),seconds:0,when:Date.now(),tape:[]};
        const {stage,skill,solo,paint}=run.race;
        Object.assign(prefs,{stage,skill,solo,paint});
        progress.savePrefs();
        const name=track.stage.name,level=played_all().find(g=>g.game==='snow-rally')?.levels[name];
        const difficulty=solo?'Time trial':DIFFICULTY[skill];
        tryNumber=Math.max(1,(level?.begun||0)+(fresh?1:0));
        played_level(name,{skill:difficulty,fresh});
        played_use('Vantor RT4 · '+PAINTS[paint]);
        played_use(['Manual','Steering','Steer + brake'][prefs.aid]);
        log_level();
        note('level_begin',{level:stage+1,name,skill:difficulty,try:tryNumber,fresh,
            elapsed:run.race.elapsed,paint:PAINTS[paint],options:prefs});
        playback=null;
        savedAt=run.seconds;
        spent=0;
        clear();
        return run;
    }
    function clear() {
        debt=0;reset=false;keys=NEUTRAL;
        input.clear();
    }
    function watch() {
        track=getCourse(progress.finished.race.stage);
        playback=replay(track,progress.finished);
        clear();
        note('replay_start',{stage:track.stage.name});
    }
    function stopWatching() {
        if (!playback) return;
        note('replay_end',{elapsed:playback.race.elapsed});
        playback=null;
        if (run) track=getCourse(run.race.stage);
        clear();
    }
    function end(result) {
        const r=run.race;
        note('level_end',{seconds:spent.toFixed(3),result,time:r.elapsed,position:r.place,contacts:r.contacts,
            recoveries:r.recoveries,splitTimes:r.splits.map(x=>x.time),speed:r.topSpeed,slide:r.longest});
        played_end(result);
        log_level_end();
    }
    function leave() {
        stopWatching();
        if (active()) {
            end('left');
            progress.checkpoint(null,'leave');
        }
        run=null;
        clear();
    }
    function finish() {
        const {race:r}=run;
        end(r.solo || r.place===1?'won':'lost');
        clear();
        return progress.finish(run);
    }
    function save(reason,picture) {
        if (active()) {
            if (picture) run.picture=picture;
            progress.checkpoint(run,reason);
            savedAt=run.seconds;
        } else progress.checkpoint(null,reason);
    }
    function recover() {
        if (!active() || run.race.hold || run.race.lights) return;
        reset=true;
        played_use('Recovery');
    }
    function step(custom) {
        const r=run.race,c=r.cars[0];
        keys=custom?custom(r,track,c):assist(track,c,input.read(c.u,STEP),prefs.aid);
        const cmd=command(keys,reset);
        if (!run.truncated && !record(run.tape,cmd)) {
            run.truncated=true;
            note('replay_limit',{seconds:run.seconds});
        }
        reset=false;
        drive(r,track,cmd);
    }
    function advance(dt,custom) {
        const r=playback?.race || run.race;
        const before=r.elapsed;
        const lights=Math.ceil(r.lights);
        const split=r.splits.length;
        let done=false;
        debt+=dt;
        while (debt+1e-10>=STEP) {
            debt-=STEP;
            if (playback) {
                if (!playback.next()) {done=true;break;}
            }
            else step(custom);
            if (r.cars[0].finish) {done=true;break;}
        }
        if (Math.ceil(r.lights)<lights) audio.click(r.lights?460:990,r.lights?.12:.41,.23);
        if (!playback) {
            const dt=r.elapsed-before;
            run.seconds+=dt;
            spent+=dt;
            visitSeconds+=dt;
            for (let more=dt;more>0;more-=.5) played_time(Math.min(.5,more));
            if (r.splits.length>split) note('split',{gate:r.splits.length,time:r.splits.at(-1).time,place:r.place});
        }
        return done;
    }
    return {get seconds(){return visitSeconds;},get run(){return run;},get track(){return track;},get race(){return playback?.race || run?.race;},
        get keys(){return keys;},get active(){return active();},get due(){return active() && run.seconds-savedAt>=5;},
        open,save,leave,watch,stopWatching,finish,advance,recover,clear};
}
