import {themeButton} from './theme.js';
import {$,button,round,icon,clock,km} from './common.js';
import {nextNote,nearby,place} from '../core/course.js';
import {GATES} from '../core/stages.js';
import {clamp} from '../core/math.js';

function control(key,label,mark) {
    return '<button class="pedal '+key+'" data-drive="'+key+'" aria-label="'+label+'">'+
        (mark?icon(mark):label)+'</button>';
}

function mapDraw(canvas,track) {
    const g=canvas.getContext('2d');
    const scale=3;
    canvas.width=scale*160;canvas.height=scale*158;
    g.scale(scale,scale);
    const positions=new Array(7).fill(null).map(()=>({}));
    return function draw(race) {
        const player=race.cars[0],row=nearby(track,player.s);
        const here=place(row,player.d);
        const cs=Math.cos(row.a),sn=Math.sin(row.a);
        const point=(p,out)=>{
            const x=p.x-here.x,z=p.z-here.z;
            out.x=80+(x*cs+z*sn)*.48;out.y=120+(-x*sn+z*cs)*.48;
            return out;
        };
        g.clearRect(0,0,160,158);
        const pos=positions[6];
        function route(a,b) {
            g.beginPath();
            for(let s=a;s<=b;s+=2) {
                point(nearby(track,s),pos);
                if (s===a) g.moveTo(pos.x,pos.y);else g.lineTo(pos.x,pos.y);
            }
            g.lineJoin='round';g.lineCap='round';
            g.lineWidth=7;g.strokeStyle='rgba(6,23,39,.63)';g.stroke();
            g.lineWidth=3.5;g.strokeStyle='#e7f3ff';g.stroke();
        }
        route(Math.max(0,player.s-122),Math.min(track.stage.length,player.s+420));
        for (const s of track.gates) if (s>player.s-112 && s<player.s+398) {
            point(nearby(track,s),pos);
            g.fillStyle='#ffbe39';g.fillRect(pos.x-5,pos.y-2,10,4);
        }
        for(const c of race.cars.slice(1)) {
            const pt=positions[c.id];
            place(nearby(track,c.s),c.d,0,pt);
            point(pt,pt);
            g.beginPath();g.arc(pt.x,pt.y,3.8,0,Math.PI*2);
            g.fillStyle='#f9fcff';g.strokeStyle='#172c42';g.lineWidth=1.5;g.fill();g.stroke();
        }
        g.save();
        g.translate(80,120);g.rotate(player.yaw);
        g.beginPath();g.moveTo(0,-11);g.lineTo(7,7);g.lineTo(0,4);g.lineTo(-7,7);g.closePath();
        g.fillStyle='#ffb92f';g.strokeStyle='#1b2635';g.lineWidth=2;g.fill();g.stroke();g.restore();
    };
}

function turnIcon(bend) {
    const a=clamp(.27+(7-bend.grade)*.351,.4,2.25);
    const width=7,base=35,reach=11;
    const r=11,ex=width+r*(1-Math.cos(a)),ey=base-11-r*Math.sin(a);
    const dx=Math.sin(a)*reach,dy=-Math.cos(a)*reach;
    const x=ex+dx,y=ey+dy;
    const head=(sign)=>(x-dx*.64+dy*.57*sign)+' '+(y-dy*.64-dx*.57*sign);
    return `<svg viewBox="0 0 42 42" class="corner ${bend.right?'':'left'}" aria-hidden="true">
        <path d="M${width} ${base}V24 A11 11 0 0 1 ${ex} ${ey} L${x} ${y} M${head(-1)} L${x} ${y} L${head(1)}"
         stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

export function hud(root,track,prefs,playback) {
    const stage=track.stage;
    root.innerHTML=`<section class="hud">
        <div class="position"><strong id="place"></strong><span>${stage.name}<b id="timer">00:00.000</b></span></div>
        <div class="clockwork"><div class="dash"><b id="gear">1</b>
            <div class="tacho">${Array.from({length:15},()=>'<i></i>').join('')}</div>
            <div class="speed"><b id="kph">0</b> <span>km/h</span></div></div></div>
        <div class="race-tools">${round('camera','Camera (C)','camera')}${round('recover','Recover (R)','reset')}
            ${playback?round('back','End replay','close'):round('pause','Pause (Esc)','pause')}${themeButton()}</div>
        <div id="corner" hidden><div id="direction"></div><span id="distance"></span></div>
        <div id="banner" hidden></div>
        <div id="condition"></div>
        <div id="tip" hidden></div>
        <div id="countdown" hidden></div>
        <div class="route-map"><canvas id="map" aria-hidden="true"></canvas></div>
        <div class="stage-progress"><div class="progress-labels"><span>${playback?'Replay':'Start'}</span><span id="remaining"></span></div>
            <div class="trackbar"><div id="passed"></div>${stage.splits.map(s=>'<i style="left:'+(100*s/stage.length)+'%"></i>').join('')}
            <div id="pin"></div></div>
            <div class="steer"><span id="needle"></span></div>
        </div>
        <div id="touch" hidden><div class="touch-left">${control('left','Left','prev')}${control('right','Right','next')}</div>
        <div class="touch-right">${control('hand','Slide','')}${control('brake','Brake','brake')}${control('gas','Gas','gas')}</div></div>
        ${playback?'<div class="replay-label"><i></i> Replay</div>':''}
    </section>`;
    const areas=Object.fromEntries([...root.querySelectorAll('[id]')].map(e=>[e.id,e]));
    const cells=[...root.querySelectorAll('.tacho i')];
    const assign=(key,value)=>{if(areas[key].textContent!==value) areas[key].textContent=value;};
    const fill=mapDraw(areas.map,track);
    const touch='ontouchstart' in window && matchMedia('(pointer:coarse)').matches;
    const layer=root.firstElementChild;
    const rescue=root.querySelector('[data-act="recover"]');
    let lastRank=-1,previous=null;
    return function update(race,keys,controls) {
        const p=race.cars[0],rest=stage.length-p.s;
        const pct=clamp(p.s/stage.length,0,1)*100+'%';
        if (lastRank!==race.place) {
            lastRank=race.place;
            areas.place.innerHTML=race.solo?icon('time'):'<i>P</i>'+race.place+'<small>/6</small>';
        }
        const mobile=!playback&&(touch||controls.device==='touch');
        areas.touch.hidden=!mobile;
        layer.classList.toggle('mobile',mobile);
        assign('timer',clock(race.elapsed));
        assign('gear',p.gear===-1?'R':String(p.gear));
        assign('kph',String(Math.round(Math.hypot(p.u,p.v)*3.6)));
        const rpm=Math.round(p.rpm/480);
        for (let i=0;i<cells.length;i++) cells[i].classList.toggle('lit',i<rpm);
        areas.passed.style.width=areas.pin.style.left=pct;
        areas.needle.style.left=(50+keys.steer*47)+'%';
        assign('remaining',rest>999?km(Math.min(stage.length,rest))+' left':Math.max(0,Math.round(rest))+' m left');
        const left=race.lights>0?Math.ceil(Math.min(3,race.lights)):race.hold>0?Math.ceil(race.hold/120):
            race.elapsed<.65?'Go!':'';
        const start=race.lights>0 || race.hold>0 || race.elapsed<.65;
        rescue.disabled=!!race.lights || !!race.hold;
        rescue.hidden=playback;
        areas.countdown.hidden=!left;
        assign('countdown',race.hold?'Recovering · '+left:String(left));
        areas.countdown.classList.toggle('recovering',!!race.hold);
        areas.countdown.classList.toggle('go',left==='Go!');
        const bend=nextNote(track,p.s);
        const recent=race.splits.at(-1),delta=recent?.delta;
        const show=!!recent && race.elapsed-recent.at<2.45;
        areas.banner.hidden=!show;
        if (show) assign('banner',GATES[race.splits.length-1]+' · '+clock(recent.time)+
            (race.solo?'':delta!=null?'   +'+delta.toFixed(2):'   Leading'));
        areas.corner.hidden=!bend || !!left || show;
        if (bend) {
            if (previous!==bend) {
                previous=bend;
                areas.direction.innerHTML=turnIcon(bend)+'<b>'+bend.grade+'</b>';
                areas.corner.dataset.severity=bend.grade<3?'tight':bend.grade<5?'medium':'fast';
            }
            assign('distance',bend.start>p.s?Math.ceil((bend.start-p.s)/5)*5+' m':'Now');
        }
        const condition=p.loose>.39?'Deep snow':p.ice>.5?'Ice':race.slide>.37?'Slide '+race.slide.toFixed(1)+' s':
            controls.device==='mouse' && controls.throttle?'Throttle '+Math.round(controls.throttle*100)+'%':'';

        const teaching=prefs.lesson && !playback && (start || race.elapsed<6 || p.s<18 && p.u<.1);
        areas.tip.hidden=!teaching && p.stuck<1.6 || playback;
        assign('condition',areas.tip.hidden?condition:'');
        if (!areas.tip.hidden) {
            assign('tip',p.stuck>1.6?(mobile?'Tap ↺ to recover · 3 s':'Press R to recover · 3 s'):
                mobile?'Hold ↑ to accelerate · Steer with ‹ ›':controls.device==='gamepad'?'Right trigger · Left stick to steer':
                controls.device==='mouse' && controls.throttle?condition+' · Scroll down to ease off · Click to cancel':
                race.elapsed>3.1?'Brake before a bend · Space to slide':'Hold left mouse and drag to steer · Or use WASD / arrows');
        }
        areas.map.hidden=!prefs.map;
        if (prefs.map) fill(race);
    };
}
