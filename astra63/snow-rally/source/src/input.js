import {clamp,approach,decay,mix,smooth} from './core/math.js';

const controls=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','Space']);
const actions={Escape:'back',KeyP:'pause',KeyF:'fullscreen',KeyC:'camera',KeyR:'recover',KeyM:'sound',KeyH:'help'};
const digital=(pad,i)=>!!pad?.buttons?.[i]?.pressed;

export function controlsFor(canvas,{active,action,report,unlock}) {
    const keys=new Set(),pointers=new Map();
    const mouse={gas:0,brake:0,turn:0,anchor:undefined,held:0};
    const padButtons=new Map();
    let turn=0,source='keyboard',anchorX=0;
    let hintUntil=0;
    function method(type) {
        if (type!==source) {
            source=type;
            report('using',{device:type});
        }
        hintUntil=performance.now()+1650;
    }
    function clearMouse() {
        Object.assign(mouse,{gas:0,brake:0,held:0,turn:0,anchor:undefined});
    }
    function clear() {
        pointers.clear();
        clearMouse();
        turn=0;
        keys.clear();
        for (const el of document.querySelectorAll('[data-drive].down')) el.classList.remove('down');
    }
    window.addEventListener('keydown',e=>{
        if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.target.matches?.('input,select,textarea')) {
            if (e.code==='Escape') action('back');
            return;
        }
        if (!e.repeat) unlock();
        if (actions[e.code]) {
            if (e.repeat) return;
            e.preventDefault();
            action(actions[e.code]);
            return;
        }
        if (active() && controls.has(e.code)) {
            e.preventDefault();
            if (e.repeat) return;
            method('keyboard');
            clearMouse();
            keys.add(e.code);
            report('key',{key:e.code,down:true});
        }
    });
    window.addEventListener('keyup',e=>{
        if (keys.delete(e.code)) report('key',{key:e.code,down:false});
    });
    document.addEventListener('pointerdown',e=>{
        unlock();
        if (!active()) return;
        const el=e.target.closest?.('[data-drive]');
        if (el) {
            e.preventDefault();
            method('touch');
            clearMouse();
            el.setPointerCapture?.(e.pointerId);
            const control=el.dataset.drive;
            pointers.set(e.pointerId,{control,el});
            el.classList.add('down');
            report('touch',{control,down:true});
        } else if (e.target===canvas && e.pointerType!=='touch') {
            e.preventDefault();
            method('mouse');
            canvas.setPointerCapture?.(e.pointerId);
            mouse.held=e.buttons;
            mouse.anchor=e.clientX;
            anchorX=e.clientX;
            mouse.turn=mouse.gas=mouse.brake=0;
            report('mouse',{buttons:e.buttons});
        }
    },{passive:false});
    window.addEventListener('pointermove',e=>{
        if (e.pointerType==='touch' || !active() || source!=='mouse') return;
        if (mouse.held && !e.buttons) {clearMouse();return;}
        mouse.held=e.buttons;
        if (mouse.anchor==null || !(mouse.held || mouse.gas || mouse.brake)) return;
        const range=clamp(innerWidth*.205,76,290);
        const delta=e.clientX-mouse.anchor;
        // A relative anchor prevents a menu click or a resize from pulling
        // the car across the lane. Beyond full lock it follows the hand.
        if (Math.abs(delta)>range) mouse.anchor=e.clientX-Math.sign(delta)*range;
        const deflection=clamp((e.clientX-mouse.anchor)/range,-1,1);
        mouse.turn=Math.sign(deflection)*smooth(.025,1,Math.abs(deflection));
        anchorX=mouse.anchor;
    },{passive:true});
    function end(e) {
        const p=pointers.get(e.pointerId);
        if (p) {
            pointers.delete(e.pointerId);
            p.el.classList.remove('down');
            report('touch',{control:p.control,down:false});
        }
        if (e.pointerType!=='touch' && mouse.held) {
            clearMouse();
            report('mouse',{buttons:0});
        }
    }
    for (const ev of ['pointerup','pointercancel','lostpointercapture']) window.addEventListener(ev,end);
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('wheel',e=>{
        if (!active()) return;
        e.preventDefault();
        method('mouse');
        if (mouse.anchor==null) mouse.anchor=anchorX=e.clientX;
        const value=e.deltaY<0?.25:-.25;
        if (value>0) {mouse.brake=0;mouse.gas=clamp(mouse.gas+value,0,1);}
        else if (mouse.gas>0) mouse.gas=Math.max(0,mouse.gas+value);
        else mouse.brake=clamp(mouse.brake-value,0,1);
        report('wheel',{gas:mouse.gas,brake:mouse.brake});
    },{passive:false});
    let pad=null;
    function poll() {
        try {
            pad=Array.from(navigator.getGamepads?.() || []).find(p=>p?.connected && p.mapping==='standard');
        } catch {pad=null;}
        for (const [i,cmd] of [[9,'pause'],[3,'camera'],[2,'recover'],[8,'sound']]) {
            const on=digital(pad,i);
            if (on && !padButtons.get(i)) action(cmd);
            padButtons.set(i,on);
        }
    }
    function read(speed,dt) {
        const touch=kind=>{
            for (const e of pointers.values()) if (e.control===kind) return true;
            return false;
        };
        let gas=Math.max(mouse.gas,mouse.held&1 || keys.has('KeyW') || keys.has('ArrowUp') || touch('gas')?1:0);
        let brake=Math.max(mouse.brake,mouse.held&2 || keys.has('KeyS') || keys.has('ArrowDown') || touch('brake')?1:0);
        const right=keys.has('KeyD') || keys.has('ArrowRight') || touch('right');
        const left=keys.has('KeyA') || keys.has('ArrowLeft') || touch('left');
        let steer=right || left?Number(right)-Number(left):mouse.turn;
        let hand=keys.has('Space') || !!(mouse.held&4) || touch('hand') || mouse.held===3;
        let direct=source==='mouse';
        if (pad) {
            const axis=pad.axes[0] || 0;
            const pg=pad.buttons[7]?.value || 0,pb=pad.buttons[6]?.value || 0;
            if (Math.abs(axis)>.11 || pg>.05 || pb>.05 || digital(pad,0)) {
                method('gamepad');
                steer=Math.sign(axis)*clamp((Math.abs(axis)-.11)/.89,0,1)**1.39;
                gas=Math.max(gas,pg);brake=Math.max(brake,pb);
                hand||=digital(pad,0);
                direct=true;
            }
        }
        const change=Math.sign(steer)!==Math.sign(turn);
        const rise=mix(4.4,2.25,smooth(7,38,Math.abs(speed)));
        const rate=direct?8.2:change || !steer?6.6:rise;
        turn=approach(turn,steer,dt*rate);
        return {gas:brake>.2?0:gas,brake,steer:turn,hand};
    }
    return {read,clear,poll,get device(){return source;},get anchor(){return anchorX;},
        get throttle(){return mouse.gas;},get hint(){return hintUntil>performance.now();}};
}
