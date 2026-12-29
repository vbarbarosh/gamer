import assert from 'node:assert/strict';
import ear from './helpers/ear.js';
import hand from './helpers/hand.js';
import page_open from './helpers/page_open.js';
import { after, describe, test } from 'node:test';

const PATIENCE = 30000;
const TEST_SPEED = 30;

after(page_open.close_all);

describe('Plumber in a browser', {concurrency: 4, timeout: PATIENCE*8}, function () {
    test('the first job is done by hand: a radiator, two pipes, the switch', async function () {
        const page = await page_open();
        await page.click('.pb-play');
        await hint_wait(page, 'Hang a radiator in the living room.');
        await hand.carry(page, 'Radiator', 17, 22.5);
        assert.deepEqual(await parts_of(page, 'radiator'), [[15, 22]]);
        await hint_wait(page, 'A radiator has a free end');
        await hand.pull(page, [[15, 28], [15, 25], [15, 24]]);
        await hand.pull(page, [[19, 24], [24, 24], [26, 28]]);
        await hint_wait(page, 'Everything is joined. Turn it on.');
        await page.click('.pb-power');
        await job_done_wait(page);
        assert.equal(await page.textContent('.pb-win-title'), 'Job done');
        assert.equal(await page.locator('.pb-win .pb-star-won').count(), 3);

        // The next visit knows the stars and the pipes. The browser needs a
        // moment to put away what it keeps.
        await page.waitForTimeout(300);
        await page.reload();
        await page.waitForSelector('.pb-level:first-child .pb-star-won:nth-child(3)', {timeout: 5000});
        assert.equal(await page.textContent('.pb-play-job'), 'Water in the house');
        await page.locator('.pb-level').first().click();
        assert.deepEqual(await parts_of(page, 'radiator'), [[15, 22]]);
        assert.deepEqual(page.errors, []);
    });

    test('a click on a ring begins a pipe, the next click ends it; undo, redo, Esc', async function () {
        const page = await job_open(page_open(), 'Water in the house');
        const before = await edges_of(page);
        await hand.click(page, 1, 34);
        await hand.click(page, 8, 34);
        assert.equal(await edges_of(page), before + 7);
        assert.equal(await page.evaluate(() => Boolean(window.plumber.game.draft)), true);
        await page.keyboard.press('Escape');
        assert.equal(await page.evaluate(() => Boolean(window.plumber.game.draft)), false);
        await page.keyboard.press('Control+z');
        assert.equal(await edges_of(page), before);
        await page.keyboard.press('Control+y');
        assert.equal(await edges_of(page), before + 7);
        await page.click('[data-icon="undo"]');
        assert.equal(await edges_of(page), before);
        await page.waitForSelector('[data-icon="undo"]:disabled', {timeout: 5000});
        assert.deepEqual(page.errors, []);
    });

    test('things go with the right button, with Delete and with the bin', async function () {
        const page = await job_open(page_open(), 'The boiler room');
        await hand.carry(page, 'Gas boiler', 6, 33.5);
        await hand.carry(page, 'Radiator', 20, 22.5);
        assert.equal((await parts_of(page)).length, 2);
        await hand.click(page, 6, 33.5, {button: 'right'});
        assert.equal((await parts_of(page)).length, 1);
        await hand.click(page, 20, 22.8);
        await text_wait(page, '.pb-inspector-name', 'Radiator');
        await page.keyboard.press('Delete');
        assert.equal((await parts_of(page)).length, 0);
        await page.keyboard.press('Control+z');
        await page.keyboard.press('x');
        await hand.click(page, 20, 22.8);
        assert.equal((await parts_of(page)).length, 0);
        assert.deepEqual(page.errors, []);
    });

    test('a part is moved by pulling it, and a place it cannot have gives it back', async function () {
        const page = await job_open(page_open(), 'The boiler room');
        await hand.carry(page, 'Radiator', 18, 22.5);
        const [before] = await parts_of(page, 'radiator');
        await hand.pull(page, [[18, 22.5], [30, 22.5]]);
        const [after_move] = await parts_of(page, 'radiator');
        assert.equal(after_move[0], before[0] + 12);
        await hand.pull(page, [[30, 22.5], [30, 5]]);
        assert.deepEqual(await parts_of(page, 'radiator'), [after_move]);
        assert.deepEqual(page.errors, []);
    });

    test('the card of a part sets it: sections, the width of a pipe, a valve', async function () {
        const page = await job_open(page_open(), 'The boiler room');
        await hand.carry(page, 'Radiator', 18, 22.5);
        await page.click('[aria-label="More sections"]');
        await text_wait(page, '.pb-stepper-value', '10');
        await hand.pull(page, [[4, 28], [12, 28]]);
        await hand.click(page, 8.5, 28);
        await text_wait(page, '.pb-inspector-name', 'Medium pipe');
        await page.click('.pb-inspector .pb-choice:has-text("Thick")');
        await text_wait(page, '.pb-inspector-name', 'Thick pipe');
        await hand.carry(page, 'Ball valve', 8, 28);
        await hand.click(page, 8, 28);
        assert.equal(await page.evaluate(() => window.plumber.game.plan.parts.find(v => v.kind === 'ball_valve').set.is_open), false);
        assert.deepEqual(page.errors, []);
    });

    test('an example runs, and the own pipes come back as they were', async function () {
        const page = await job_open(page_open(), 'Water in the house');
        await hand.pull(page, [[1, 34], [8, 34]]);
        const mine = await edges_of(page);
        await page.click('.pb-button:has-text("Show an example")');
        assert.notEqual(await edges_of(page), mine);
        await page.keyboard.press(' ');
        await job_done_wait(page);
        assert.equal(await page.textContent('.pb-win-title'), 'That is one way');
        await page.click('.pb-button:has-text("Back to my pipes")');
        assert.equal(await edges_of(page), mine);
        assert.equal(await page.evaluate(() => Object.keys(window.plumber.game.keep.stars_by_job).length), 0);
        assert.deepEqual(page.errors, []);
    });

    test('views and theme answer to buttons and keys', async function () {
        const page = await job_open(page_open(), 'Upstairs too');
        for (const [name, uid] of [['Heat', 'heat'], ['Pressure', 'pressure'], ['Flow', 'flow'], ['Water', 'water']]) {
            await page.click(`.pb-views [aria-label="${name}"]`);
            assert.equal(await page.evaluate(() => window.plumber.game.view), uid);
        }
        await page.mouse.click(5, 700);
        await page.keyboard.press('v');
        assert.equal(await page.evaluate(() => window.plumber.game.view), 'heat');
        await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', {key: 'м', code: 'KeyV'})));
        assert.equal(await page.evaluate(() => window.plumber.game.view), 'pressure');
        await page.click('[data-icon="sun"]');
        await page.reload();
        assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
        assert.deepEqual(page.errors, []);
    });

    test('the game is heard from the first click on; music and sounds have a switch each, and stay as they were left', async function () {
        const page = await page_open({is_heard: true});
        assert.equal(await page.evaluate(() => Boolean(window.ear)), false);
        await page.click('.pb-play');
        await ear.heard_wait(page);
        await page.keyboard.press('s');
        await page.waitForSelector('[data-icon="mute"]', {timeout: 5000});
        await ear.heard_wait(page);
        await page.click('[data-icon="music"]');
        await page.waitForSelector('[data-icon="no_music"]', {timeout: 5000});
        await ear.silence_wait(page);
        await page.click('[data-icon="mute"]');
        await ear.heard_wait(page, 0.002);
        await page.reload();
        await page.waitForSelector('[data-icon="no_music"]', {timeout: 5000});
        await page.waitForSelector('[data-icon="sound"]', {timeout: 5000});
        await page.keyboard.press('m');
        await page.waitForSelector('[data-icon="music"]', {timeout: 5000});
        await ear.heard_wait(page);
        assert.deepEqual(page.errors, []);
    });

    test('a page nobody looks at is silent, and is heard again when it is back', async function () {
        const page = await job_open(page_open({is_heard: true}), 'One warm room');
        await ear.heard_wait(page);
        await page_hide(page, true);
        await page.waitForFunction(() => window.ear.context.state === 'suspended', null, {timeout: 5000});
        await page_hide(page, false);
        await page.waitForFunction(() => window.ear.context.state === 'running', null, {timeout: 5000});
        await ear.heard_wait(page);
        assert.deepEqual(page.errors, []);
    });

    test('where the browser refuses storage, the game plays all the same', async function () {
        const page = await job_open(page_open({is_sandboxed: true}), 'The boiler room');
        await hand.carry(page, 'Radiator', 20, 22.5);
        assert.equal((await parts_of(page)).length, 1);
        await page.click('[data-icon="undo"]');
        assert.equal((await parts_of(page)).length, 0);
        await page.click('[data-icon="sound"]');
        await page.waitForSelector('[data-icon="mute"]', {timeout: 5000});

        // What it could not keep is told in the console, each line with its
        // place; anything else there is an error.
        assert.deepEqual(page.errors.filter(v => !/^\[\w+\] /.test(v)), []);
    });

    test('a finger carries a part up from the shelf, two fingers zoom', async function () {
        const page = await job_open(page_open({size: [390, 844], is_touch: true}), 'One warm room');
        const touch = await page.context().newCDPSession(page);
        const card = await page.locator('.pb-part').first().boundingBox();
        const goal = await hand.point(page, 17.5, 22.5);
        const [x, y] = [card.x + 20, card.y + 30];
        await touch.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
        for (let i = 1; i <= 10; ++i) {
            await touch.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x: x + (goal.x - x)*i/10, y: y + (goal.y + 46 - y)*i/10}]});
        }
        await touch.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
        assert.equal((await parts_of(page, 'radiator')).length, 1);
        const scale = await page.evaluate(() => window.plumber.stage.camera.scale);
        await touch.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: 150, y: 400}]});
        await touch.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: 150, y: 400}, {x: 250, y: 400}]});
        await touch.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x: 100, y: 400}, {x: 300, y: 400}]});
        await touch.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
        await page.waitForFunction(v => window.plumber.stage.camera.scale > v*1.7, scale);
        assert.deepEqual(page.errors, []);
    });

    test('on a phone a finger that scrolls the shelf takes nothing, a tap takes a part, and its card leaves the house in sight', async function () {
        const page = await job_open(page_open({size: [360, 740], is_touch: true}), 'The boiler room');
        const touch = await page.context().newCDPSession(page);
        const card = await page.locator('.pb-part', {hasText: 'Gas boiler'}).boundingBox();
        await touch.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: card.x + 20, y: card.y + 30}]});
        for (let i = 1; i <= 10; ++i) {
            await touch.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x: card.x + 20 - i*10, y: card.y + 30}]});
        }
        await touch.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
        await page.waitForFunction(() => document.querySelector('.pb-shelf').scrollLeft > 40);
        assert.equal(await page.evaluate(() => window.plumber.game.tool.kind), 'pipe');
        await page.locator('.pb-part', {hasText: 'Gas boiler'}).tap();
        await house_in_sight_wait(page);
        const place = await hand.point(page, 7, 33);
        await page.touchscreen.tap(place.x, place.y);
        assert.equal((await parts_of(page, 'boiler')).length, 1);
        await house_in_sight_wait(page);
        assert.deepEqual(page.errors, []);
    });

    for (const size of [[1920, 1080], [1536, 730], [1024, 768], [844, 390], [667, 375], [390, 844], [360, 740]]) {
        test(`${size.join(' by ')}: nothing sticks out of the window or lies on something else`, async function () {
            const page = await job_open(page_open({size}), 'The whole house');
            await page.waitForFunction(() => !document.getAnimations().some(v => v instanceof CSSTransition), null, {timeout: 5000});
            const boxes = await boxes_of(page, ['.pb-bar', '.pb-shelf', '.pb-job', '.pb-hint-line', '.pb-jobs', '.pb-power', '.pb-end']);
            for (const [name, box] of Object.entries(boxes)) {
                assert.ok((box.x0 >= 0) && (box.y0 >= 0) && (box.x1 <= size[0] + 0.5) && (box.y1 <= size[1] + 0.5), `${name} ${JSON.stringify(box)}`);
            }
            for (const [a, b] of [['.pb-shelf', '.pb-job'], ['.pb-shelf', '.pb-hint-line'], ['.pb-job', '.pb-hint-line'], ['.pb-bar', '.pb-job'], ['.pb-jobs', '.pb-power'], ['.pb-jobs', '.pb-end'], ['.pb-power', '.pb-end']]) {
                assert.ok(!is_over(boxes[a], boxes[b]), `${a} lies on ${b}`);
            }
            assert.deepEqual(page.errors, []);
        });
    }
});

async function job_open(opening, title)
{
    const page = await opening;
    await page.locator('.pb-level', {hasText: title}).click();
    await page.waitForFunction(() => window.plumber.game.screen === 'job');
    await page.waitForTimeout(400);
    return page;
}

// The page hears that its tab was left, or come back to.
function page_hide(page, is_hidden)
{
    return page.evaluate(function (v) {
        Object.defineProperty(document, 'hidden', {configurable: true, value: v});
        document.dispatchEvent(new Event('visibilitychange'));
    }, is_hidden);
}

function hint_wait(page, words)
{
    return page.waitForFunction(v => document.querySelector('.pb-hint-text').textContent.includes(v), words, {timeout: 5000});
}

function text_wait(page, selector, text)
{
    return page.waitForFunction(function ([v, vv]) {
        const element = document.querySelector(v);
        return element && (element.textContent === vv);
    }, [selector, text], {timeout: 5000});
}

// The house stands between the folded job and the card of the part.
function house_in_sight_wait(page)
{
    return page.waitForFunction(function () {
        const {camera, free} = window.plumber.stage;
        const {roof, bottom} = window.plumber.game.house;
        const [top, floor] = [roof.peak, bottom].map(v => (v - camera.y)*camera.scale + (free.y0 + free.y1)/2);
        const job = document.querySelector('.pb-job').getBoundingClientRect();
        const card = document.querySelector('.pb-inspector').getBoundingClientRect();
        return (card.height > 0) && (top >= job.bottom - 1) && (floor <= card.top + 1);
    }, null, {timeout: 5000});
}

// Lets time run faster than any button does, till the job is done.
async function job_done_wait(page)
{
    await page.evaluate(function (v) {
        window.plumber.game.speed = v;
    }, TEST_SPEED);
    await page.waitForSelector('.pb-win:not([hidden])', {timeout: PATIENCE});
}

function parts_of(page, kind)
{
    return page.evaluate(function (v) {
        return window.plumber.game.plan.parts.filter(vv => !v || (vv.kind === v)).map(vv => [vv.x, vv.y]);
    }, kind);
}

function edges_of(page)
{
    return page.evaluate(() => Object.keys(window.plumber.game.plan.pipe_by_edge).length);
}

// Where these elements are in the window, by their selectors.
function boxes_of(page, selectors)
{
    return page.evaluate(function (names) {
        const out = {};
        for (const name of names) {
            const box = document.querySelector(name).getBoundingClientRect();
            out[name] = {x0: box.left, y0: box.top, x1: box.right, y1: box.bottom};
        }
        return out;
    }, selectors);
}

function is_over(a, b)
{
    return (a.x0 < b.x1 - 0.5) && (a.x1 > b.x0 + 0.5) && (a.y0 < b.y1 - 0.5) && (a.y1 > b.y0 + 0.5);
}
