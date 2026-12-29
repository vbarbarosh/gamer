import {keep_read,keep_drop} from './keep.js';
import {note,log_rest,log_text,log_yield,log_out} from './log.js';
import {played_keep,played_text,played_file,played_from} from './played.js';
import {slots_read,slot_write,slot_text,slots_file,slots_from,slot_drop,slot_back,slot_whole} from './slots.js';
import {validRun} from '../core/record.js';
import {STAGES,PAINTS} from '../core/stages.js';

const GAME='snow-rally';
const AUTO=GAME+'.moment';
const LAST=GAME+'.finish';
const PREFS=GAME+'.options';
const PATH=GAME+'.records';
const defaults={stage:0,skill:0,solo:false,paint:0,camera:0,aid:1,quality:1,volume:65,
    sound:true,lesson:true,map:true,motion:true};
const cap={stage:2,skill:2,paint:PAINTS.length-1,camera:2,aid:2,quality:2,volume:100};
const pair=(n)=>String(n).padStart(2,'0');
export function stamp(t) {
    const d=new Date(t);
    if (!Number.isFinite(d.getTime())) return 'Unknown date';
    return d.getFullYear()+'/'+pair(d.getMonth()+1)+'/'+pair(d.getDate())+' '+pair(d.getHours())+':'+pair(d.getMinutes());
}

function read(key) {
    try {return JSON.parse(keep_read(key));}
    catch {return null;}
}
function options(raw) {
    const value={...defaults};
    for (const [k,v] of Object.entries(defaults)) {
        const t=raw?.[k];
        if (typeof v==='boolean'?typeof t==='boolean':Number.isInteger(t) && t>=0 && t<=cap[k]) value[k]=t;
    }
    return value;
}
function scores(raw) {
    const out={};
    for (const [k,t] of Object.entries(raw || {})) {
        if (/^[012]-(solo|[012])$/.test(k) && Number.isFinite(t) && t>0) out[k]=t;
    }
    return out;
}

export const ranking=r=>r.stage+'-'+(r.solo?'solo':r.skill);
export function createProgress(version,onFailure) {
    const prefs=options(read(PREFS));
    const records=scores(read(PATH));
    const save=read(AUTO),last=read(LAST);
    let current=validRun(save)?save:null;
    let finished=validRun(last,true)?last:null;
    let undo=null;
    const store=(key,value)=>{
        if (!log_yield(key,JSON.stringify(value))) {
            onFailure('This browser can’t keep progress. Save log before closing.');
            return false;
        }
        return true;
    };
    if (keep_read(AUTO) && !current) onFailure('Could not read the previous run. Save the log for recovery.');
    function savePrefs() {return store(PREFS,prefs);}
    function checkpoint(run,reason) {
        if (run) {
            run.when=Date.now();
            if (!validRun(run)) throw new Error('Invalid run. The previous checkpoint is still available.');
            // Snapshot, so menu previews or starting another session cannot
            // mutate the last successfully saved moment.
            current=JSON.parse(JSON.stringify(run));
            store(AUTO,current);
            if (reason!=='auto') note('save',{reason,at:Math.round(run.race.cars[0].s),seconds:run.seconds});
        }
        if (!played_keep()) onFailure('Play time is only available in this tab. Save the log to keep it.');
        log_rest();
    }
    function finish(run) {
        const key=ranking(run.race),time=run.race.cars[0].finish;
        const improved=!records[key] || time<records[key];
        if (improved) {records[key]=time;store(PATH,records);}
        run.when=Date.now();
        finished=run;
        store(LAST,run);
        current=null;
        keep_drop(AUTO);
        checkpoint(null,'finish');
        return improved;
    }
    async function slot(n,picture,run=current) {
        if (!run) return false;
        const head={name:STAGES[run.race.stage].name,when:Date.now(),seconds:run.seconds,picture,version};
        const before=slot_whole(GAME,n);
        const result=await slot_write(GAME,n,head,JSON.stringify(run),log_out);
        if (!result.ok) throw new Error(result.why);
        undo={n,whole:before};
        note('slot_write',{slot:n,stage:head.name,seconds:Math.round(run.seconds)});
        return true;
    }
    function remove(n) {
        undo={n,whole:slot_whole(GAME,n)};
        slot_drop(GAME,n);
        note('slot_delete',{slot:n});
    }
    function restore() {
        if (!undo) return;
        const result=slot_back(GAME,undo.n,undo.whole,log_out);
        if (!result.ok) throw new Error(result.why);
        note('slot_undo',{slot:undo.n});
        undo=null;
    }
    async function load(n) {
        const data=await slot_text(GAME,n);
        const run=data && JSON.parse(data);
        if (!validRun(run)) throw new Error('This slot does not contain a readable run.');
        note('slot_open',{slot:n});
        return run;
    }
    function backup() {
        note('save_log',{hasRun:!!current});
        const lines=log_text();
        return 'Snow Rally '+version+'\n'+played_text()+'\n'+played_file()+slots_file(GAME)+
            'snow-options '+JSON.stringify(prefs)+'\nsnow-records '+JSON.stringify(records)+'\n'+
            (current?'snow-moment '+JSON.stringify(current)+'\n':'')+
            (finished?'snow-last '+JSON.stringify(finished)+'\n':'')+
            (keep_read(AUTO) && !current?'unreadable '+JSON.stringify(keep_read(AUTO))+'\n':'')+
            '\n'+lines;
    }
    function importFile(text) {
        if (!text.startsWith('Snow Rally ')) throw new Error('Choose a Snow Rally log saved from the game.');
        const rows=text.split(/\r?\n/);
        const part=name=>{
            const line=rows.find(v=>v.startsWith(name+' '));
            return line?JSON.parse(line.slice(name.length+1)):null;
        };
        const run=part('snow-moment'),last=part('snow-last'),old=part('snow-options');
        if (run && !validRun(run) || last && !validRun(last,true)) throw new Error('The saved race is incomplete.');
        const times=scores(part('snow-records'));
        for (const [k,v] of Object.entries(times)) records[k]=Math.min(records[k] || Infinity,v);
        store(PATH,records);
        if (old) {Object.assign(prefs,options(old));savePrefs();}
        if (last) {finished=last;store(LAST,last);}
        if (run) checkpoint(run,'import');
        played_from(text);
        const count=slots_from(GAME,text,log_out);
        note('open_log',{run:!!run,...count});
        return {run,...count};
    }
    return {prefs,records,savePrefs,checkpoint,finish,slot,remove,restore,load,backup,importFile,
        slots:()=>slots_read(GAME),get undo(){return undo;},get current(){return current;},get finished(){return finished;}};
}
