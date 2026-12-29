// Loads the prior HTML, makes an actual manual save, opens the new HTML,
// restores both autosave and slot and tests the cross-browser text backup.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {validRun} from '../src/core/record.js';

const {chromium}=createRequire(import.meta.url)('playwright');
const [oldPath,newPath='out/index.html']=process.argv.slice(2);
if (!oldPath) throw new Error('Supply the previous Snow Rally HTML file as the first argument.');
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,
    args:['--no-sandbox','--ignore-gpu-blocklist','--use-angle=gl-egl','--enable-unsafe-swiftshader']});
const run=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('snow-rally.moment')));
async function open(p,file) {
    await p.goto(pathToFileURL(resolve(file)).href);
    await p.waitForSelector('.home');
    return p.innerText('.build');
}
async function hit(p,action,after) {
    await p.locator('[data-act="'+action+'"]').first().click();
    if (after) await p.waitForSelector('[data-act="'+after+'"]');
    await p.waitForSelector('#loading',{state:'hidden'});
}
try {
    const p=await browser.newPage({viewport:{width:1256,height:716},deviceScaleFactor:2});
    p.setDefaultTimeout(12800);
    const first=await open(p,oldPath);
    await hit(p,'mode-2');
    await hit(p,'paint-3');
    await hit(p,'stage-next');
    await hit(p,'start','pause');
    await p.keyboard.down('ArrowUp');
    await p.waitForFunction(()=>+document.getElementById('kph').textContent>72);
    await p.keyboard.down('ArrowLeft');
    await p.waitForTimeout(215);
    await p.keyboard.up('ArrowLeft');
    await p.keyboard.up('ArrowUp');
    await hit(p,'pause','slots');
    const before=await run(p);
    assert.ok(validRun(before) && before.race.stage===1 && before.race.skill===2 && before.race.paint===3);
    await hit(p,'slots','save-4');await hit(p,'save-4','load-4');
    await p.waitForSelector('[data-act="delete-4"]');
    const download=p.waitForEvent('download');
    await hit(p,'log');
    const exported=await fs.readFile(await (await download).path());
    const verify=async(page,source)=>{
        await page.waitForSelector('[data-act=resume]');
        const stored=await run(page);
        assert.deepEqual(stored.race,before.race);
        assert.deepEqual(stored.tape,before.tape);
        assert.equal(stored.seconds,before.seconds);
        await hit(page,'slots','delete-4');
        const label=await page.locator('.save-cell:nth-child(4) h3').textContent();
        assert.ok(label.includes(first));
        await hit(page,'load-4','yes');
        await hit(page,'yes','resume');
        assert.deepEqual((await run(page)).race,before.race);
        console.log(source,'High Divide Pro, Spruce, slot 4,',before.race.elapsed.toFixed(3),'s, all six cars identical.');
    };
    const next=await open(p,newPath);
    await hit(p,'continue','resume');
    await verify(p,first+' to '+next+' in browser.');
    await p.close();
    const q=await browser.newPage({viewport:{width:1280,height:755}});
    await open(q,newPath);
    await q.setInputFiles('#import',{name:'old-log.txt',mimeType:'text/plain',buffer:exported});
    await hit(q,'yes','resume');
    await verify(q,first+' log to '+next+' in a clean browser.');
} finally { await browser.close(); }
