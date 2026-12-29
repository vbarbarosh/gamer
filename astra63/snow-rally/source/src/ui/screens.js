import {themeButton} from './theme.js';
import {STAGES,PAINTS,DIFFICULTY,GATES,RIVALS} from '../core/stages.js';
import {runningOrder} from '../core/race.js';
import {stamp,ranking} from '../store/progress.js';
import {played_clock,played_all} from '../store/played.js';
import {icon,button,round,brand,bars,escapeText,km,clock,two,ordinal} from './common.js';

const colours=['#ff4924','#3296ec','#ffb525','#219275','#fff6da'];
const cams=['Chase','High chase','Bonnet'];
const difficulty=r=>r.solo?'Time trial':DIFFICULTY[r.skill];
const sub=(a,b)=>'<span class="cta-text">'+a+'<small>'+b+'</small></span>';
const menuTitle=()=>'<span class="mini-brand">'+brand()+'Snow <em>Rally</em></span>';
const big=(a,caption,kind='play',style='primary')=>button(a,caption,kind,'big '+style);
const tab=(v,action,label)=>button(action,label,'','tab','aria-pressed="'+v+'"');

export function home(progress,top) {
    const {current,finished,records,prefs:p}=progress,stage=STAGES[p.stage];
    const go=current?big('continue',sub('Continue where you left',STAGES[current.race.stage].name+' · '+stamp(current.when))):'';
    const choose=['Club','Sport','Pro','Time trial'].map((name,i)=>tab((p.solo?3:p.skill)===i,'mode-'+i,name)).join('');
    const best=records[ranking(p)];
    const swatches=PAINTS.map((name,i)=>button('paint-'+i,'','','swatch',
        'style="--paint:'+colours[i]+'" aria-label="'+name+'" title="'+name+'" aria-pressed="'+(i===p.paint)+'"')).join('');
    return `<section class="home">
        <div class="home-core">
            <h1 class="brand">Snow <em>Rally</em>${bars()}</h1>
            <div class="home-options">
                ${go}
                <div class="stage">
                    <div class="stage-head"><span class="eyebrow">Stage ${two(p.stage+1)} <span class="dim">/ 03</span></span>
                    <div class="stage-arrows">${round('stage-prev','Previous stage','prev')}${round('stage-next','Next stage','next')}</div></div>
                    <button class="stage-name" data-act="stage-next" aria-label="${stage.name}, choose next stage">${stage.name}</button>
                    <div class="route-info"><b>${km(stage.length)}</b><span>${stage.grade}</span>
                        <span>${icon(['sun','snow','moon'][p.stage])}${stage.forecast}</span></div>
                </div>
                <div class="tabs" role="group" aria-label="Race format">${choose}</div>
                ${big('start',current?'Start a new '+(p.solo?'trial':'race'):p.solo?'Start time trial':'Start race',current?'flag':'play',current?'secondary':'primary')}
                <div class="stage-hint">${best?icon('trophy')+'Best '+clock(best):p.solo?icon('time')+'Solo · Set your best time':icon('flag')+'6 drivers · 3 splits · 1 finish'}</div>
            </div>
        </div>
        <div class="top-tools">${button('help','How to drive','help')}${top}</div>
        <div class="car-picker"><span>Vantor RT4 <b>27</b></span><div class="swatches" role="group" aria-label="Body colour">${swatches}</div></div>
        <div class="home-foot">
            ${button('slots','Save slots','slots')}${button('log','Save log','download')}${button('open','Open log','folder')}
            ${button('stats','Play time','stats')}${finished?button('replay',finished.truncated?'Replay excerpt':'Last replay','reset'):''}
        </div>
        <div class="build">v${VERSION}</div>
    </section>`;
}

function panel(title,content,style='',close=true) {
    return `<section class="shade ${style}"><div class="panel" role="dialog" aria-modal="true" aria-label="${escapeText(title)}">
        <div class="panel-top">${menuTitle()}<div class="panel-tools">${close?round('back','Back','close'):''}${themeButton()}</div></div>
        <h2>${escapeText(title)}</h2>${content}</div></section>`;
}
const gridBtns=(...nodes)=>'<div class="panel-buttons">'+nodes.join('')+'</div>';
const mini=(a,caption,key)=>button(a,caption,key,'tile');

export function pause(run) {
    const r=run.race,p=r.cars[0];
    return panel('Paused',`<p class="meta">${STAGES[r.stage].name} · ${difficulty(r)} · ${Math.max(0,Math.floor(p.s))} m · ${clock(r.elapsed)}</p>
        ${big('resume','Resume race')}
        ${gridBtns(mini('restart','Restart','reset'),mini('slots','Save slots','slots'),mini('settings','Settings','settings'),
            mini('help','How to drive','help'),mini('log','Save log','download'),mini('home','Main menu','home'))}
        <p class="footnote">Your run stays available from the main menu.</p>`);
}

export function help() {
    const controls=[
        ['Mouse','Hold left to accelerate. Move left or right from the point you pressed to turn. Release to centre the wheel. Hold right to brake or reverse.'],
        ['Cruise','Scroll up to hold the throttle in steps of 25%. Scroll down to ease off. Click to cancel.'],
        ['Keyboard','WASD or arrows to drive. Hold Space to slide through a bend. R puts you back on the road and costs three seconds.'],
        ['Touch','Steer with your left thumb. Use your right thumb for the accelerator, brake and slide.'],
        ['Controller','Left stick to steer, triggers to drive and brake. A slides, X recovers, Y cycles the camera and Start pauses.'],
        ['Co-driver','The arrow shows the next bend. 1 is tightest, 6 is fastest. Brake before a bend. Blue ice has less grip. Deep snow slows you down.'],
        ['Shortcuts','C changes camera, F toggles fullscreen and M mutes. Esc or P pauses the race.'],
    ];
    return panel('How to drive',`<div class="help-list">${controls.map(([head,words])=>'<div><b>'+head+'</b><p>'+words+'</p></div>').join('')}</div>
        ${big('back','Back','back')}`,'help-panel');
}

export function options(p) {
    const choose=(key,title,names,value=p[key],hint='')=>`<div class="option"><h3>${title}</h3>
        <div class="tabs" role="group" aria-label="${title}">${names.map((name,i)=>tab(i===value,'set-'+key+'-'+i,name)).join('')}</div>
        ${hint?'<p>'+hint+'</p>':''}</div>`;
    const snd=`<div class="option"><h3>Engine and road sounds</h3><div class="volume">${round('sound',p.sound?'Mute sound':'Turn on sound',p.sound?'sound':'mute')}
        <input aria-label="Volume" id="volume" type="range" min="0" max="100" value="${p.volume}"><output id="volume-level">${p.volume}%</output></div></div>`;
    return panel('Settings',
        choose('aid','Driving assistance',['Manual','Steering','Steer + brake'],p.aid,[
            'You control the steering, throttle and braking.',
            'Gentle steering help follows part of the bend. You choose the line and speed.',
            'Stronger steering help and early braking while accelerating. You still steer.',
        ][p.aid])+choose('camera','Camera',cams)+choose('quality','Picture',['Performance','Balanced','High'],p.quality,
            ['Fewer effects, no live shadows.','Tree shadows and reflected scenery.','Full resolution, sharp shadows and live reflections.'][p.quality])+
        snd+`<div class="switches">${[['map','Route map'],['lesson','Driving tips'],['motion','Speed blur']].map(([key,title])=>
            tab(p[key],'set-'+key+'-'+Number(!p[key]),(p[key]?icon('tick'):'')+title)).join('')}</div>`+
        big('back','Done','tick'),'options');
}

export function slots(progress,canSave) {
    const cells=progress.slots().map((slot,i)=>{
        const id=i+1,label='Slot '+id;
        const img=slot?.picture?'<img alt="" src="'+slot.picture+'">':'<div class="slot-blank">'+icon('slots')+'</div>';
        const title=slot?escapeText(slot.name):'Empty slot';
        const info=slot?(slot.bad?'Unreadable save':played_clock(slot.seconds)+' · '+stamp(slot.when)):'';
        return `<section class="save-cell"><div class="slot-image">${img}<span>${two(id)}</span></div>
            <h3>${title}${slot?.version?'<small>v'+escapeText(slot.version)+'</small>':''}</h3><p>${info}</p><div class="slot-actions">
            ${button('save-'+id,'Save','','slot-button','aria-label="Save to '+label+'"'+(canSave?'':' disabled'))}
            ${button('load-'+id,'Load','','slot-button','aria-label="Load '+label+'"'+(!slot || slot.bad?' disabled':''))}
            ${slot?round('delete-'+id,'Delete '+label,'trash'):''}
            </div></section>`;
    });
    const extra=progress.undo?button('undo','Undo last change','reset'):'';
    return panel('Save slots',`<p class="meta">${canSave?'Save the current position, cars and clock.':'Start a race to save a new position.'}</p>
        <div class="slot-grid">${cells.join('')}</div><div class="slot-footer">${extra}${button('log','Save log','download')}
        ${button('open','Open log','folder')}${button('back','Back','back','tile')}</div>`,'slots-panel');
}

export function stats(progress) {
    const mine=played_all().find(s=>s.game==='snow-rally');
    const each=STAGES.map(s=>{
        const row=mine?.levels[s.name];
        return `<tr><th>${s.name}</th><td>${row?.begun||0}</td><td>${row?.won||0}</td><td>${played_clock(row?.seconds||0)}</td></tr>`;
    }).join('');
    const top=STAGES.map(s=>{
        const scores=[0,1,2,'solo'].map(key=>{
            const t=progress.records[s.id+'-'+key];
            return '<td>'+(t?clock(t):'—')+'</td>';
        }).join('');
        return '<tr><th>'+s.name+'</th>'+scores+'</tr>';
    }).join('');
    return panel('Play time',`<p class="meta">${played_clock(mine?.seconds||0)} driving · ${Object.keys(mine?.days||{}).length} days played</p>
        <table><thead><tr><th>Stage</th><th>Starts</th><th>Won</th><th>Time</th></tr></thead><tbody>${each}</tbody></table>
        <h3>Personal bests</h3><div class="score-scroll"><table><thead><tr><th>Stage</th><th>Club</th><th>Sport</th><th>Pro</th><th>Solo</th></tr></thead><tbody>${top}</tbody></table></div>
        ${big('back','Back','back')}`,'stats-panel');
}

export function results(run,improved) {
    const r=run.race,p=r.cars[0],stage=STAGES[r.stage];
    const line=r.solo?p.gates.map((t,i)=>'<tr><th>'+GATES[i]+'</th><td>'+clock(t)+'</td><td>+'+clock(t-(p.gates[i-1]||0))+'</td></tr>'):
        runningOrder(r).map((c,i)=>`<tr class="${c===p?'me':''}"><td>${two(i+1)}</td><th>${c.id?RIVALS[c.id-1]:'You'}</th>
            <td>${c.finish?clock(c.finish):Math.max(1,Math.round(stage.length-c.s))+' m left'}</td></tr>`);
    const title=r.solo?'Stage complete':r.place===1?'Victory':ordinal(r.place)+' place';
    return panel(title,`<p class="meta">${stage.name} · ${difficulty(r)}${improved?' · <strong>Personal best</strong>':''}</p>
        <div class="result-time">${clock(p.finish)}</div>
        <div class="result-data"><span>${Math.round(r.topSpeed)} km/h top speed</span><span>${r.longest.toFixed(1)} s longest slide</span></div>
        <table><tbody>${line.join('')}</tbody></table>${big('next','Next stage','flag')}
        ${gridBtns(mini('restart','Race again','reset'),mini('replay',run.truncated?'Replay excerpt':'Watch replay','play'),mini('home','Main menu','home'),mini('log','Save log','download'))}`,
        'results',false);
}

export function confirmPanel(title,message,yes) {
    return panel(title,'<p class="explain">'+escapeText(message)+'</p>'+big('yes',yes,'tick')+big('back','Cancel','back','secondary'),'confirm');
}
export function problem(message) {
    return panel('Race stopped','<p class="explain">'+escapeText(message)+'</p>'+
        '<p class="explain">Save the log to keep a copy of your progress and the error details.</p>'+
        big('log','Save log','download')+big('reload','Reload game','reset','secondary'),'fault',false);
}
