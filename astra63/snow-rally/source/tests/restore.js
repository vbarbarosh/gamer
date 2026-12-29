// Private browser profile only. The crash test affects only its own page.
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {validRun} from '../src/core/record.js';
const {chromium}=createRequire(import.meta.url)('playwright');
const target=pathToFileURL(resolve(process.argv[2]||'out/index.html')).href;
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,
    args:['--no-sandbox','--ignore-gpu-blocklist','--use-angle=gl-egl','--enable-unsafe-swiftshader']});
const context=await browser.newContext({viewport:{width:1040,height:640},deviceScaleFactor:2});
const load=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('snow-rally.moment')));
async function open(button) {
    const p=await context.newPage();
    p.setDefaultTimeout(18000);
    await p.goto(target);
    await p.click('[data-act='+button+']');
    await p.waitForSelector('#loading',{state:'hidden'});
    return p;
}
try {
    const p=await open('start');
    const session=await context.newCDPSession(p);
    await p.keyboard.down('KeyW');
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('snow-rally.moment'))?.race.elapsed>=5);
    const before=await load(p);
    assert.ok(validRun(before) && before.race.elapsed<5.4);
    await p.waitForTimeout(930);
    const crashed=p.waitForEvent('crash');
    session.send('Page.crash').catch(()=>{});
    await crashed;
    const q=await open('continue');
    await q.waitForSelector('[data-act=resume]');
    const after=await load(q);
    assert.deepEqual(after.race,before.race);
    assert.deepEqual(after.tape,before.tape);
    console.log('After renderer crash, exact checkpoint at',before.race.elapsed,'s,',before.race.cars[0].s.toFixed(2),'m');
    await q.click('[data-act=resume]');
    await q.keyboard.down('KeyW');
    await q.waitForTimeout(1050);
    await q.close({runBeforeUnload:true});
    const z=await open('continue');
    await z.waitForSelector('[data-act=resume]');
    const later=await load(z);
    assert.ok(validRun(later));
    assert.ok(later.race.elapsed>after.race.elapsed+.15);
    console.log('After tab close, exact shared autosave at',later.race.elapsed,'s,',later.race.cars[0].s.toFixed(2),'m');
} finally { await browser.close(); }
