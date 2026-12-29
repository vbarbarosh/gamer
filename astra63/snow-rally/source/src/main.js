import {switchTheme} from './ui/theme.js';
import {director} from './view/director.js';
import {session} from './session.js';
import {controlsFor} from './input.js';
import {sounds} from './sound.js';
import {STAGES} from './core/stages.js';
import {pilot} from './core/driver.js';
import {createProgress} from './store/progress.js';
import {log_open,log_rest,log_picture,note,fault_words} from './store/log.js';
import {played_open} from './store/played.js';
import * as screens from './ui/screens.js';
import {$,topActions} from './ui/common.js';
import {fps_step} from './ui/fps.js';
import {hud} from './ui/hud.js';

const root=$('#overlay'),canvas=$('#world'),loader=$('#loading');
const notice=$('#notice'),storage=$('#storage');
let state='boot',parent='home',returnTo='home',replayFrom='home';
let renderHUD,scene,game,progress,prefs,input,audio;
let confirmAction=null,result=false,busy=false,closed=false,testHeld=false;
let last=0,rf=0,alertTime=0;
const driving=()=>state==='race' || state==='replay';

function flash(words) {
    notice.textContent=words;
    notice.hidden=false;
    clearTimeout(alertTime);
    alertTime=setTimeout(()=>{notice.hidden=true;},2550);
}
function warning(words) {
    if (storage.hidden || storage.textContent!==words) note('storage_warning',{message:words});
    storage.textContent=words;
    storage.hidden=false;
}
function logProblem(error,at) {
    const words=fault_words(error);
    note('game_error',{...words,at:words.at||at,context:at,screen:state});
    log_rest();
}
function fault(error,at) {
    if (state==='fault') return;
    logProblem(error,at);
    state='fault';
    busy=false;
    audio?.stop();
    input?.clear();
    try {game?.save('error');} catch(e) {logProblem(e,'save on error');}
    loader.hidden=true;
    if ($('.fps')) $('.fps').textContent='0 fps';
    const message=error?.message || String(error);
    root.innerHTML=screens.problem(message);
}
function download() {
    try {
        const text=progress.backup();
        const link=document.createElement('a');
        link.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
        link.download='snow-rally-'+new Date().toISOString().slice(0,19).replace(/\D/g,'')+'.txt';
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    } catch (e) {
        logProblem(e,'download');
        warning('Could not download the log. Allow downloads and try again.');
    }
}
function draw(dt=0) {
    if (!scene || state==='fault') return;
    scene.draw(dt);
    if (driving() && renderHUD) renderHUD(game.race,game.keys,input);
    fps_step();
}
function display(next,keep=false) {
    if (state==='fault') return;
    const scroll=keep?($('.shade')||$('.home'))?.scrollTop:0;
    if (state!==next) notice.hidden=true;
    state=next;
    renderHUD=null;
    last=0;
    if (driving()) {
        game.clear();
        renderHUD=hud(root,game.track,prefs,state==='replay');
        renderHUD(game.race,game.keys,input);
        return;
    }
    audio.stop();
    input.clear();
    switch(next) {
        case 'home':root.innerHTML=screens.home(progress,topActions(prefs));break;
        case 'pause':root.innerHTML=screens.pause(game.run);break;
        case 'settings':root.innerHTML=screens.options(prefs);break;
        case 'slots':root.innerHTML=screens.slots(progress,!!progress.current);break;
        case 'help':root.innerHTML=screens.help();break;
        case 'stats':root.innerHTML=screens.stats(progress);break;
        case 'results':root.innerHTML=screens.results(game.run,result);break;
        case 'confirm':root.innerHTML=screens.confirmPanel(...confirmAction.words);break;
    }
    if (scroll) ($('.shade')||$('.home')).scrollTop=scroll;
    if (keep && $('.panel')) $('.panel').style.animation='none';
}
function confirm(title,words,yes,fn) {
    returnTo=state;
    confirmAction={words:[title,words,yes],fn};
    display('confirm');
}
async function load(label,build) {
    busy=true;
    loader.hidden=false;
    $('#load-text').textContent=label;
    try {
        await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
        if (state==='fault') return;
        build();
        draw();
        if (state==='race' && document.hidden) pause('hidden');
    } catch(e) {fault(e,'loading '+label);}
    finally {loader.hidden=true;busy=false;last=0;}
}
function mainMenu() {
    return load('Preparing '+STAGES[prefs.stage].name,()=>{
        game.leave();
        scene.showCar();
        display('home');
    });
}
function start(saved=null) {
    const stage=STAGES[saved?.race.stage??prefs.stage];
    return load((saved?'Restoring ':'Preparing ')+stage.name,()=>{
        game.leave();
        game.open(saved);
        scene.bind(game.race);
        display(saved?'pause':'race');
        draw();
        game.save(saved?'loaded':'start',scene.picture());
        if (!saved) audio.click(460,.15);
    });
}
function pause(reason='pause') {
    if (state==='replay') return endReplay();
    if (state!=='race') return;
    game.clear();
    audio.stop();
    display('pause');
    draw();
    game.save(reason,scene.picture());
}
function resume() {
    if (state!=='pause') return;
    note('resume',{at:game.race.elapsed});
    display('race');
}
function beginReplay() {
    if (!progress.finished?.tape?.length) return flash('No recording yet.');
    replayFrom=state;
    return load('Preparing replay',()=>{
        game.watch();
        scene.bind(game.race);
        display('replay');
    });
}
function endReplay() {
    audio.stop();
    game.stopWatching();
    if (replayFrom==='home') return mainMenu();
    display('results');
    return load('Stage results',()=>scene.bind(game.race));
}
function back() {
    if (state==='confirm') {
        confirmAction=null;
        display(returnTo);
    } else if (state==='race' || state==='replay') return pause();
    else if (state==='pause') resume();
    else if (state==='results') return mainMenu();
    else if (state!=='home') display(parent);
}
function panel(which) {
    if (state==='race') pause('help');
    if (!['pause','home'].includes(state)) return;
    parent=state;
    display(which);
}
function option(name,value) {
    prefs[name]=value;
    progress.savePrefs();
    note('option',{[name]:value});
    if (['sound','volume'].includes(name)) {
        if (prefs.sound) audio.begin();
        audio.volume();
    }
}
async function changeSlot(op,n) {
    try {
        if (op==='save') {
            const run=progress.current;
            if (!run) return;
            await progress.slot(n,run.picture||'',run);
            flash('Saved in slot '+n);
        } else if (op==='load') {
            return start(await progress.load(n));
        } else if (op==='delete') {
            progress.remove(n);
            flash('Deleted slot '+n);
        } else progress.restore();
        display('slots',true);
    } catch (e) {
        logProblem(e,'slot '+n);
        display('slots',true);
        flash(e.message);
    }
}
function slotAction(op,n) {
    const info=progress.slots()[n-1];
    if (op==='delete' && info) confirm('Delete slot '+n+'?',info.name+' will be removed. You can undo the last change.','Delete',()=>changeSlot(op,n));
    else if (op==='save' && info) confirm('Replace slot '+n+'?','Save the current position over '+info.name+' in slot '+n+'.','Replace',()=>changeSlot(op,n));
    else if (op==='load' && progress.current) confirm('Load slot '+n+'?','This replaces the current autosave. Your other slots stay available.','Load',()=>changeSlot(op,n));
    else return changeSlot(op,n);
}
async function loadLog(file) {
    if (!file) return;
    try {
        if (file.size>40e6) throw new Error('Choose a Snow Rally text log under 40 MB.');
        const contents=await file.text();
        if (state==='fault' || driving()) return;
        const apply=async()=>{
            try {
                const {run,came,left}=progress.importFile(contents);
                audio.volume();
                if (run) await start(run);
                else if (game.active) {
                    display('pause');
                    scene.refresh();
                } else await mainMenu();
                flash('Log opened'+(came?' · '+came+' slots restored':'')+(left?' · '+left+' without room':''));
            } catch (e) {
                logProblem(e,'open log');
                flash('Could not open this file. '+e.message);
            }
        };
        confirm('Open this log?','Restore the saved drive and settings from '+file.name+'. Existing manual slots are kept.','Open log',apply);
    } catch (e) {
        logProblem(e,'read file');
        flash(e.message);
    }
}

async function action(key) {
    if (key==='log') return download();
    if (key==='reload') return location.reload();
    if (key==='theme') return note('theme',{mode:switchTheme()});
    if (busy || ['fault','boot'].includes(state)) return;
    note('action',{key,screen:state});
    try {
        const [op,name,value]=key.split('-');
        if (key==='back') return back();
        if (key==='pause') return state==='pause'?resume():pause();
        if (key==='yes' && confirmAction) {
            const {fn}=confirmAction;
            confirmAction=null;
            display(returnTo);
            return await fn();
        }
        if (key==='fullscreen') {
            try {
                if (document.fullscreenElement) await document.exitFullscreen();
                else await document.documentElement.requestFullscreen();
            } catch {flash('Fullscreen is unavailable in this window.');}
            return;
        }
        if (key==='sound') {
            option('sound',!prefs.sound);
            if (state==='settings' || state==='home') display(state,true);
            else flash(prefs.sound?'Sound on':'Muted');
            return;
        }
        if (key==='camera' && driving()) {
            option('camera',(prefs.camera+1)%3);
            return flash(['Chase','High chase','Bonnet'][prefs.camera]);
        }
        if (key==='recover' && state==='race') return game.recover();
        if (key==='open') return $('#import').click();
        if (key==='home') return mainMenu();
        if (key==='help' && state==='help') return back();
        if (['slots','stats','help','settings'].includes(key)) return panel(key);
        if (key==='resume') return resume();
        if (key==='restart' && state==='pause') return confirm('Restart stage?','The current autosave will be replaced.','Restart',()=>start());
        if (key==='replay' && ['home','results'].includes(state)) return beginReplay();
        if (state==='results') {
            if (key==='restart') return start();
            if (key==='next') {
                option('stage',(game.run.race.stage+1)%STAGES.length);
                return start();
            }
        }
        if (state==='home') {
            if (key==='continue' && progress.current) return start(structuredClone(progress.current));
            if (key==='start') {
                if (!progress.current) return start();
                return confirm('Start a new run?','Your current drive will be replaced. Use Save slots first to keep it.','Start',()=>start());
            }
            if (op==='mode') {
                option('solo',name==='3');
                if (!prefs.solo) option('skill',Number(name));
                display('home',true);
            }
            if (op==='stage' || op==='paint') {
                if (op==='stage') option('stage',(prefs.stage+(name==='prev'?2:1))%3);
                else if (+name!==prefs.paint) option('paint',+name);
                else return;
                display('home',true);
                if (op==='paint') return scene.repaint();
                return load('Preparing '+STAGES[prefs.stage].name,()=>scene.showCar());
            }
        }
        if (state==='settings' && op==='set') {
            option(name,typeof prefs[name]==='boolean'?value==='1':Number(value));
            display('settings',true);
            if (name==='quality') return load('Adjusting picture',()=>scene.refresh());
        }
        if (state==='slots') {
            if (op==='undo') return changeSlot(op);
            if (['load','save','delete'].includes(op)) return slotAction(op,+name);
        }
    } catch(e) {fault(e,'action '+key);}
}
function finish() {
    if (state==='replay') return endReplay();
    result=game.finish();
    audio.click(740,.34,.15);
    display('results');
}
function frame(t) {
    if (closed || state==='fault') return;
    rf=requestAnimationFrame(frame);
    if (document.hidden || busy || testHeld || !scene) {last=0;return;}
    const raw=last?(t-last)/1000:0;
    const dt=Math.max(0,Math.min(.2,raw));
    last=t;
    try {
        input.poll();
        if (busy) return;
        if (driving()) {
            const ending=game.advance(dt);
            audio.run(game.race,dt);
            draw(dt);
            if (state==='race') log_picture(raw);
            if (ending) finish();
            else if (state==='race' && game.due) game.save('auto',scene.picture());
        } else draw(scene.title?dt:0);
    } catch(e) {fault(e,'frame');}
}
function suspend(reason) {
    last=0;
    if (state==='fault') return;
    try {
        if (driving()) pause(reason);
        else progress?.checkpoint(null,reason);
    } catch(e) {fault(e,reason);}
}
function close() {
    if (closed) return;
    closed=true;
    cancelAnimationFrame(rf);
    suspend('page closed');
    if (game?.active) game.leave();
    note('game_close',{seconds:(game?.seconds || 0).toFixed(3)});
    log_rest();
}
document.addEventListener('click',e=>{
    const button=e.target.closest?.('[data-act]');
    if (button && !button.disabled) action(button.dataset.act);
});
document.addEventListener('input',e=>{
    if (e.target.id!=='volume') return;
    option('volume',Number(e.target.value));
    $('#volume-level').textContent=prefs.volume+'%';
});
$('#import').addEventListener('change',e=>{
    const file=e.target.files[0];
    e.target.value='';
    loadLog(file);
});
window.addEventListener('resize',()=>{scene?.resize();last=0;});
document.addEventListener('fullscreenchange',()=>{if (state==='home') display(state,true);});
document.addEventListener('visibilitychange',()=>{
    if (document.hidden) suspend('hidden');
    last=0;
});
window.addEventListener('blur',()=>suspend('window left'));
window.addEventListener('pagehide',close);
window.addEventListener('pageshow',e=>{
    if (!closed || !e.persisted) return;
    closed=false;
    note('page_restored');
    if (progress.current) start(structuredClone(progress.current));
    else mainMenu();
    rf=requestAnimationFrame(frame);
});
window.addEventListener('error',e=>fault(e.error || e.message,e.filename+':'+e.lineno));
window.addEventListener('unhandledrejection',e=>fault(e.reason,'promise'));
canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    fault(new Error('The 3D picture was lost. Reload the page to continue from your saved position.'),'webglcontextlost');
});

function init() {
    try {
        log_open();
        played_open('snow-rally','Snow Rally');
        progress=createProgress(VERSION,warning);
        prefs=progress.prefs;
        const open={game:'snow-rally',version:VERSION,browser:navigator.userAgent,
            screen:screen.width+'x'+screen.height,view:innerWidth+'x'+innerHeight,dpr:devicePixelRatio,options:prefs};
        try {scene=director(canvas,prefs);}
        catch(error) {
            note('game_open',{...open,gpu:'unavailable'});
            logProblem(error,'initialise WebGL 2');
            throw new Error('Snow Rally needs WebGL 2. Turn on graphics acceleration and reload the page.');
        }
        note('game_open',{...open,gpu:scene.card});
        progress.savePrefs();
        audio=sounds(()=>prefs,note);
        input=controlsFor(canvas,{active:()=>!busy && state==='race',action,report:note,unlock:audio.begin});
        game=session(progress,input,audio);
        if (TESTING) {
            const lines=new WeakMap();
            // The test driver remembers its steering target privately,
            // just as a person would. No simulation state is injected.
            const racer=(r,t,c)=>{
                const previous=c.lastLine;
                c.lastLine=lines.get(c)??previous;
                const keys=pilot(r,t,c);
                lines.set(c,c.lastLine);
                c.lastLine=previous;
                return keys;
            };
            window.__rally={
                get screen(){return state;},get busy(){return busy;},get run(){return game.run;},
                get race(){return game.race;},get view(){return scene.view;},get track(){return game.track;},
                progress,game,scene,input,action,draw,hold(value=true){testHeld=value;last=0;},
                advance(dt,control) {
                    if (!driving()) throw new Error('No race in progress');
                    const done=game.advance(dt,control==='pilot'?racer:control);
                    draw(Math.min(.05,dt));
                    if (done) finish();
                    else if (state==='race' && game.due) game.save('auto',scene.picture());
                }
            };
        }
        mainMenu();
        rf=requestAnimationFrame(frame);
    } catch (e) {fault(e,'init');}
}
init();
