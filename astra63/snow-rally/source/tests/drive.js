// Exercise a supplied distribution through its real controls. Run with
// --test for additional deterministic checks in the instrumented build.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {validRun} from '../src/core/record.js';

const {chromium}=createRequire(import.meta.url)('playwright');
const testing=process.argv.includes('--test');
const path=process.argv[2] && !process.argv[2].startsWith('--')?process.argv[2]:testing?'out/test.html':'out/index.html';
const target=/^https?:/.test(path)?path:pathToFileURL(resolve(path)).href;
const output=process.env.SHOTS;
if(output) await fs.mkdir(output,{recursive:true});
const errors=[];
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,
    args:['--no-sandbox','--ignore-gpu-blocklist','--use-angle=gl-egl','--enable-unsafe-swiftshader']});
const sizes={width:1280,height:752};
async function open(extra={},setup=null,disabled=false) {
    const p=await browser.newPage({viewport:sizes,deviceScaleFactor:2,...extra});
    p.setDefaultTimeout(15500);
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='error' && !disabled) errors.push(m.text().slice(0,320));});
    p.on('request',req=>{
        if (!req.url().startsWith('data:') && !req.url().startsWith('blob:') && req.url()!==target) errors.push('External resource '+req.url());
    });
    if (setup) await p.addInitScript(setup);
    await p.goto(target);
    await p.waitForSelector('#loading',{state:'hidden'});
    assert.equal(await p.evaluate(()=>!!window.__rally),testing&&!disabled);
    return p;
}
async function shot(p,label) {
    if (!output) return;
    await p.waitForTimeout(211);
    await p.screenshot({path:resolve(output,label+'.jpg'),quality:95});
}
const saved=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('snow-rally.moment')));
const playTime=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('snow-rally.played')));
const selector=id=>'[data-act="'+id+'"]';
async function click(p,id,next=null) {
    await p.locator(selector(id)).first().click();
    await p.waitForSelector('#loading',{state:'hidden'});
    if (next) await p.waitForSelector(selector(next));
}
async function getLog(p) {
    const download=p.waitForEvent('download');
    await click(p,'log');
    const file=await download;
    const text=await fs.readFile(await file.path(),'utf8');
    assert.match(text,/^Snow Rally 1\./);
    assert.ok(text.includes('[game_open]') && text.includes('gpu=') && text.includes('[save_log]'));
    return text;
}
async function waitActive(p) {
    await p.waitForSelector('.hud');
    await p.waitForFunction(()=>document.querySelector('#countdown').hidden);
}
async function restoreLog(text,expected) {
    const p=await open();
    await p.setInputFiles('#import',{name:'Rally backup.txt',mimeType:'text/plain',buffer:Buffer.from(text)});
    await click(p,'yes','resume');
    const now=await saved(p);
    assert.deepEqual(now.race,expected.race);
    assert.deepEqual(now.tape,expected.tape);
    await click(p,'slots','load-1');
    assert.equal(await p.locator('.save-cell img').count(),6);
    assert.ok((await playTime(p)).seconds>=expected.seconds-.002);
    await p.close();
}
async function main() {
    const p=await open();
    await p.waitForFunction(()=>/^\d+ fps$/.test(document.querySelector('.fps')?.textContent));
    assert.equal(await p.locator('.home .stage-name').innerText(),'Pinewater');
    assert.equal(await p.locator('.swatch').count(),5);
    await shot(p,'01-home');
    const theme=()=>p.evaluate(()=>[document.documentElement.dataset.theme,document.querySelector('.appearance img')?.naturalWidth>0]);
    assert.deepEqual(await theme(),['light',true]);
    await click(p,'theme');
    await p.waitForFunction(()=>document.querySelector('.appearance img').naturalWidth>0);
    assert.deepEqual(await theme(),['dark',true]);
    await p.reload();
    await p.waitForSelector('.home');
    await p.waitForFunction(()=>document.querySelector('.appearance img').complete);
    assert.deepEqual(await theme(),['dark',true]);
    await shot(p,'01-dark');
    await getLog(p);
    await click(p,'help','back');await click(p,'back','settings');
    await click(p,'settings','set-aid-2');await click(p,'set-aid-2');await click(p,'set-map-0');
    await click(p,'set-map-1');await click(p,'set-camera-1');await click(p,'set-camera-0');
    await p.locator('#volume').fill('37');
    assert.equal(await p.innerText('#volume-level'),'37%');
    await click(p,'back','start');
    await click(p,'start','pause');
    await p.mouse.move(640,427);await p.mouse.down();
    await waitActive(p);
    await p.waitForFunction(()=>+document.querySelector('#kph').textContent>=60);
    await p.mouse.move(710,427,{steps:10});
    await p.waitForTimeout(380);
    await p.mouse.up();
    await p.mouse.wheel(0,-100);
    await p.waitForFunction(()=>document.querySelector('.hud').innerText.includes('25%'));
    await p.mouse.click(633,410);
    await p.keyboard.down('KeyW');
    await p.waitForTimeout(390);
    await shot(p,'02-drive');
    await p.keyboard.press('Escape');
    await p.keyboard.up('KeyW');
    await p.waitForSelector(selector('resume'));
    const snapshot=await saved(p);
    assert.ok(validRun(snapshot) && snapshot.race.cars.length===6 && snapshot.race.cars[0].s>22);
    const start=await playTime(p);
    assert.ok(start.seconds>2);
    assert.equal(start.levels.Pinewater.begun,1);
    await click(p,'theme');
    await p.waitForFunction(()=>document.querySelector('.appearance img').naturalWidth>0);
    assert.deepEqual(await theme(),['light',true]);
    await click(p,'theme');
    assert.equal(Object.keys(start.days).length,1);
    await p.waitForTimeout(540);
    assert.deepEqual(await saved(p),snapshot);
    await shot(p,'03-pause');
    await click(p,'slots','save-1');
    assert.equal(await p.locator('.save-cell').count(),6);
    for(let i=1;i<=6;i++){
        await click(p,'save-'+i,'delete-'+i);
        const pic=await p.locator('.save-cell img').nth(i-1).evaluate(q=>[q.naturalWidth,q.naturalHeight]);
        assert.deepEqual(pic,[304,160]);
    }
    await shot(p,'04-six-slots');
    await click(p,'delete-2','yes');await click(p,'yes','undo');
    assert.equal(await p.locator('.save-cell img').count(),5);
    await click(p,'undo','delete-2');
    assert.equal(await p.locator('.save-cell img').count(),6);
    await click(p,'save-5','yes');await click(p,'back','load-5');
    await click(p,'back','resume');
    const text=await getLog(p);
    assert.match(text,/^snow-moment /m);
    assert.equal(text.match(/^slot [1-6] /gm).length,6);
    assert.ok(['[pictures]','[level_begin]','[slot_write]','[mouse]','[key]','[wheel]','[slot_delete]','[slot_undo]'].every(s=>text.includes(s)));
    assert.ok(!text.includes('[game_error]'));
    assert.equal((await playTime(p)).seconds,start.seconds);
    console.log('Six pictured saves, delete/undo, pause and grouped log.',snapshot.race.elapsed,'s,',snapshot.race.cars[0].s.toFixed(2),'m');
    await p.reload();
    await p.waitForSelector(selector('continue'));
    assert.equal(await p.locator('.home button').first().getAttribute('data-act'),'continue');
    await shot(p,'05-continue');
    await click(p,'continue','resume');
    assert.deepEqual((await saved(p)).race,snapshot.race);
    await click(p,'resume','pause');
    await p.keyboard.press('KeyC');
    await p.keyboard.press('KeyR');
    await p.waitForFunction(()=>document.querySelector('#countdown').textContent.startsWith('Recovering'));
    await p.keyboard.press('KeyP');
    const held=await saved(p);
    assert.equal(held.race.recoveries,1);
    assert.ok(held.race.hold>0);
    await click(p,'slots','load-2');
    await click(p,'load-2','yes');
    await click(p,'yes','resume');
    assert.deepEqual((await saved(p)).race,snapshot.race);
    await click(p,'resume','pause');
    await p.keyboard.down('ArrowUp');
    await p.waitForTimeout(390);
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
    await p.waitForSelector(selector('resume'));
    await p.keyboard.up('ArrowUp');
    const after=await saved(p);
    assert.ok(after.race.elapsed>snapshot.race.elapsed);
    await p.reload();
    await click(p,'continue','resume');
    assert.deepEqual((await saved(p)).race,after.race);
    assert.match(await getLog(p),/\[game_close\]/);
    await click(p,'resume','pause');
    await p.waitForTimeout(330);
    await p.evaluate(()=>document.querySelector('#world').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
    await p.waitForSelector('.fault');
    await shot(p,'06-webgl-lost');
    const broken=await getLog(p);
    assert.match(broken,/\[game_error\].*webglcontextlost/);
    const lost=await saved(p);
    assert.ok(lost.race.elapsed>after.race.elapsed && validRun(lost));
    await p.reload();
    await click(p,'continue','resume');
    assert.deepEqual((await saved(p)).race,lost.race);
    console.log('Reload, Continue, manual load, blur, graphics loss, saved fault log and all six car states verified.');
    await p.close();
    await restoreLog(text,snapshot);
    console.log('Fresh profile imported all six slots, race, time played and recording.');
}

async function mobile() {
    const p=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    const client=await p.context().newCDPSession(p);
    const tap=async(id,next)=>{
        await p.locator(selector(id)).first().tap();
        if(next) await p.waitForSelector(selector(next));
    };
    const pedal=async(name,id)=>{
        const b=await p.locator('[data-drive="'+name+'"]').boundingBox();
        return {id,x:b.x+b.width/2,y:b.y+b.height/2};
    };
    await shot(p,'07-touch-home');
    await tap('stage-next');
    await p.waitForSelector('#loading',{state:'hidden'});
    await tap('mode-3');
    await tap('start','pause');
    await p.waitForSelector('.pedal.gas');
    const gas=await pedal('gas',1);
    const right=await pedal('right',2);
    const dispatch=(type,touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
    await dispatch('touchStart',[gas]);
    await waitActive(p);
    await p.waitForFunction(()=>+document.querySelector('#kph').textContent>35);
    await dispatch('touchStart',[gas,right]);
    await p.waitForFunction(()=>document.querySelectorAll('.pedal.down').length===2);
    await p.waitForFunction(()=>parseFloat(document.querySelector('#needle').style.left)>65);
    await shot(p,'08-touch-drive');
    await dispatch('touchEnd',[]);
    await p.waitForFunction(()=>!document.querySelectorAll('.pedal.down').length);
    await tap('pause','resume');
    const run=await saved(p);
    assert.ok(validRun(run) && run.race.solo && run.race.cars.length===1 && run.race.stage===1);
    await p.setViewportSize({width:844,height:390});
    await tap('resume','pause');
    await p.waitForTimeout(300);
    await shot(p,'09-touch-landscape');
    await tap('pause','slots');
    await tap('slots','save-6');
    await tap('save-6','delete-6');
    await p.close();
    console.log('Mobile portrait and landscape, simultaneous touch, solo trial, slot 6 verified.');
}
async function faults() {
    const off=await open({},()=>{
        const get=HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext=function(name,...args) {
            if (name==='webgl2') return null;
            return get.call(this,name,...args);
        };
    },true);
    await off.waitForSelector('.fault');
    await click(off,'theme');
    assert.match(await getLog(off),/\[game_error\]/);
    await off.close();
    const p=await open({},()=>{
        Storage.prototype.setItem=function(){throw new DOMException('Storage denied','QuotaExceededError');};
    });
    await p.waitForSelector('#storage');
    await shot(p,'10-no-storage');
    await click(p,'start','pause');
    await waitActive(p);
    await p.keyboard.down('KeyW');
    await p.waitForTimeout(840);
    await p.keyboard.up('KeyW');
    await click(p,'pause','resume');
    const data=await getLog(p);
    const snapshot=JSON.parse(data.split('\n').find(row=>row.startsWith('snow-moment ')).slice(12));
    assert.ok(validRun(snapshot) && snapshot.race.elapsed>.3 && snapshot.race.cars[0].s>.03);
    assert.ok(data.includes('Storage') || data.includes('[save]'));
    await p.close();
    console.log('Log and progress export works with storage denied. Error log works without WebGL 2.');
}
async function replayRace() {
    const p=await open();
    await p.evaluate(()=>__rally.hold());
    for (let i=0;i<3;i++) {
        await p.evaluate(async i=>{
            const r=__rally;
            if (i===0) await r.action('start');
            else await r.action('next');
            r.advance(7,'pilot');
        },i);
        const first=await p.evaluate(()=>__rally.run);
        assert.equal(first.race.stage,i);
        assert.equal(first.race.cars.length,6);
        await p.evaluate(()=>__rally.advance(5.1,'pilot'));
        assert.deepEqual((await saved(p)).race,await p.evaluate(()=>__rally.race));
        await shot(p,'11-stage'+i);
        await p.evaluate(()=>__rally.advance(235,'pilot'));
        await p.waitForSelector('.results');
        assert.equal(await saved(p),null);
        const r=await p.evaluate(()=>__rally.run);
        assert.ok(validRun(r,true) && r.race.cars[0].finish>0);
        const before=await playTime(p);
        await p.evaluate(async()=>{
            await __rally.action('replay');
            __rally.advance(7);
        });
        const replay=await p.evaluate(()=>__rally.race);
        assert.deepEqual(replay,first.race);
        await p.evaluate(async()=>{
            __rally.advance(230);
        });
        await p.waitForSelector('.results');
        await p.waitForSelector('#loading',{state:'hidden'});
        assert.deepEqual(before,await playTime(p));
        console.log('Replay matched stage',i+1,'clock, cars and ranks. Finish',r.race.cars[0].finish.toFixed(3));
    }
    await p.evaluate(()=>__rally.action('home'));
    await p.reload();
    await p.waitForSelector(selector('replay'));
    assert.equal(await p.locator(selector('continue')).count(),0);
    await click(p,'stats','back');
    await shot(p,'12-best');
    const played=await playTime(p);
    assert.equal(Object.keys(played.levels).length,3);
    await p.close();
}
async function gamepad() {
    const p=await open({},()=>{
        window.stubPad={connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:18},()=>({value:0,pressed:false}))};
        navigator.getGamepads=()=>[window.stubPad];
    });
    await click(p,'start','pause');
    await p.evaluate(()=>{window.stubPad.buttons[7].value=.9;});
    await waitActive(p);
    await p.waitForFunction(()=>+document.querySelector('#kph').textContent>45);
    await p.evaluate(()=>{window.stubPad.axes[0]=-.68;});
    await p.waitForFunction(()=>parseFloat(document.querySelector('#needle').style.left)<39);
    await p.evaluate(()=>{window.stubPad.buttons[9].pressed=true;});
    await p.waitForSelector(selector('resume'));
    const snapshot=await saved(p);
    assert.ok(snapshot.race.cars[0].u>9);
    await p.close();
    console.log('Simulated standard controller, analog trigger, steering, pause verified.');
}
try {
    const more=process.argv.includes('--extra');
    if (!more && !testing) await main();
    if (testing) await replayRace();
    else {
        await mobile();
        await faults();
        await gamepad();
    }
    assert.deepEqual(errors,[]);
} finally { await browser.close(); }
