// Run with node --test tests/pipewood.test.cjs after installing Playwright and its browsers.
const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const {chromium, firefox, webkit} = require('playwright');
const {pathToFileURL} = require('node:url');

const URL = pathToFileURL(path.join(__dirname, '..', 'index.html')).href;

for (const engine of [chromium, firefox, webkit]) {
    test(`${engine.name()} plays a saved loop offline and responds to a live valve`, async function () {
        await browser_check(engine, {width: 1280, height: 720}, async function (page) {
            await page.click('#start');
            await page.waitForFunction(() => document.getElementById('note').textContent.includes('Leak'));
            assert.equal(await page.textContent('#score'), '0/2 warm');
            assert.equal(await page.isDisabled('[data-tool="pipe"]'), true);
            await page.click('#start');

            await tile_click(page, 21);
            assert.equal(await page.evaluate(() => getComputedStyle(BOARD).outlineStyle), 'none');
            await tile_click(page, 53);
            assert.match(await page.textContent('#note'), /Loop complete/);
            await page.click('#undo');
            assert.match(await page.textContent('#note'), /last gap/);
            await page.keyboard.press('y');
            await page.click('#theme');
            await page.reload();
            assert.equal(await page.getAttribute('html', 'data-theme'), 'light');
            assert.match(await page.textContent('#note'), /Loop complete/);

            const before = await page.locator('#board').boundingBox();
            await page.click('#start');
            await page.waitForFunction(() => document.querySelector('#score').textContent === '1/2 warm');
            await page.waitForSelector('#next:visible');
            assert.deepEqual(await page.locator('#board').boundingBox(), before);
            assert.equal(await page.textContent('#score'), '2/2 warm');
            await tile_click(page, 48);
            await page.waitForFunction(() => document.querySelector('#note').textContent.includes('valve'));
            assert.equal(await page.textContent('#score'), '0/2 warm');
            assert.equal(await page.isVisible('#next'), false);
            await tile_click(page, 48);
            await page.waitForSelector('#next:visible');
            await page.click('#next');
            assert.equal(await page.textContent('#name'), 'Around the Bend');
            await page.click('#previous');
            assert.match(await page.textContent('#note'), /Loop complete/);
        });
    });
}

test('a workshop accepts a continuous drag, replaceable fittings and an undoable reset', async function () {
    await browser_check(chromium, {width: 1180, height: 760}, async function (page) {
        await page.click('#mode');
        assert.equal(await page.textContent('#name'), 'Cottage Workshop');
        assert.equal(await page.isDisabled('#start'), true);
        await page.click('[data-tool="pipe"]');
        await tile_click(page, 30);
        await tile_click(page, 31);
        assert.equal(await page.isDisabled('#start'), true);
        assert.equal(await page.getAttribute('[data-tool="pipe"]', 'aria-pressed'), 'true');
        await page.click('#reset');
        await tile_click(page, 51);
        await stroke_draw(page, [51, 11, 18, 58, 51]);
        assert.equal(await page.evaluate(() => tiles_of_house().filter(Boolean).length), 22);
        await page.click('#undo');
        assert.equal(await page.evaluate(() => tiles_of_house().filter(Boolean).length), 1);
        await page.keyboard.press('Control+Shift+z');
        await tool_drop(page, 'radiator', 14);
        await tool_drop(page, 'radiator', 55);
        assert.match(await page.textContent('#note'), /tank/i);
        await tool_drop(page, 'tank', 6);
        await tool_drop(page, 'tee', 16);
        await tool_drop(page, 'valve', 48);
        assert.match(await page.textContent('#note'), /Loop complete/);
        await page.click('#start');
        await page.waitForFunction(() => document.querySelector('#message').dataset.state === 'won');
        assert.equal(await page.isVisible('#next'), false);
        await page.click('#start');
        await tile_click(page, 55, 'right');
        assert.equal(await page.evaluate(() => tiles_of_house()[55]), null);
        await page.click('#undo');
        await page.click('#reset');
        assert.equal(await page.isDisabled('#start'), true);
        await page.click('#undo');
        assert.match(await page.textContent('#note'), /Loop complete/);
        await page.click('#mode');
        assert.equal(await page.textContent('#name'), 'First Frost');
    });
});

test('each puzzle and workshop has a playable hint path, including closed and one-way valves', async function () {
    await browser_check(chromium, {width: 1152, height: 768}, async function (page) {
        for (let level = 0; level < 6; ++level) {
            await page.click('#level');
            await page.click(`[data-level="${level}"]`);
            for (let i = 0; i < 60; ++i) {
                await page.click('#hint');
                const hint = await page.evaluate(() => GAME.hint);
                if ((hint.index < 0) || hint.text.includes('Press Start')) {
                    break;
                }
                await tile_click(page, hint.index);
            }
            await page.click('#start');
            const closed = await page.evaluate(() => GAME.run.model.closed);
            for (const index of closed) {
                await tile_click(page, index);
            }
            await page.waitForFunction(() => GAME.run.won || GAME.run.alarm);
            assert.equal(await page.evaluate(() => GAME.run.won), true, await page.textContent('#note'));
            assert.equal(await page.textContent('#score'), [3, 5].includes(level) ? '3/3 warm' : '2/2 warm');
            await page.click('#start');
        }
    });
});

test('a pressure path must include the return, a tank and active radiators on every floor', async function () {
    await browser_check(chromium, {width: 1024, height: 720}, async function (page) {
        const results = await page.evaluate(function () {
            const out = [];
            for (const blueprint of GAME.blueprints) {
                const system = blueprint.solved;
                const working = system_solve(system);
                const tank = system.findIndex(v => v?.kind === 'tank');
                const inactive = working.streams[tank].every(v => !v.moving);
                const reached = Number.isFinite(working.times[tank]);
                const openings = [];
                for (const [index, tile] of system.entries()) {
                    if (!tile) {
                        continue;
                    }
                    const broken = system.slice();
                    broken[index] = null;
                    if (system_solve(broken).valid) {
                        openings.push(index);
                    }
                }
                out.push({valid: working.valid, inactive, reached, openings});
            }
            return out;
        });
        for (const result of results) {
            assert.deepEqual(result, {valid: true, inactive: true, reached: true, openings: []});
        }

        const cases = await page.evaluate(function () {
            const cottage = GAME.blueprints[0].solved.slice();
            const branches = GAME.blueprints[2].solved.slice();
            cottage[6] = null;
            cottage[16] = make_tile('pipe');
            const no_tank = system_solve(cottage);
            cottage[16] = make_tile('tee', 2);
            cottage[6] = make_tile('tank');
            cottage[14] = make_tile('pipe');
            const one_floor = system_solve(cottage);
            branches[13] = make_tile('check', 2);
            const reversed = system_solve(branches);
            branches[13] = make_tile('check');
            branches[45] = make_tile('valve', 0, false, true);
            const closed = system_solve(branches);
            return {
                no_tank: no_tank.reason,
                one_floor: one_floor.reason,
                reversed: reversed.issue,
                open_branch: reversed.heat.filter(Number.isFinite).length,
                closed: closed.issue,
                other_branch: closed.heat.filter(Number.isFinite).length,
            };
        });
        assert.match(cases.no_tank, /expansion tank/);
        assert.match(cases.one_floor, /unheated floor/);
        assert.equal(cases.reversed, 13);
        assert.equal(cases.closed, 45);
        assert.equal(cases.open_branch, 1);
        assert.equal(cases.other_branch, 1);
    });
});

test('keyboard actions, fixed fixtures and disabled storage', async function () {
    await browser_check(chromium, {width: 1080, height: 780}, async function (page) {
        await page.addInitScript(function () {
            Object.defineProperty(window, 'localStorage', {
                get: function () {
                    throw new Error('Storage blocked');
                },
            });
        });
        await page.reload();
        await page.keyboard.press('1');
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('ArrowDown');
        assert.equal(await page.evaluate(() => getComputedStyle(BOARD).outlineStyle), 'solid');
        await page.keyboard.press('Enter');
        assert.equal(await page.evaluate(() => tiles_of_house()[21].turn), 1);
        await page.keyboard.press('r');
        assert.equal(await page.evaluate(() => tiles_of_house()[21].turn), 0);
        await page.keyboard.press('Delete');
        assert.equal(await page.evaluate(() => tiles_of_house()[21]), null);
        await page.keyboard.press('h');
        assert.match(await page.textContent('#note'), /highlighted/);
        await tile_click(page, 51, 'right');
        assert.equal(await page.evaluate(() => tiles_of_house()[51].kind), 'boiler');
        await page.click('#help');
        assert.equal(await page.isVisible('#guide'), true);
        await page.keyboard.press('Escape');
        assert.equal(await page.isVisible('#guide'), false);
    });
});

test('touch play keeps the toolbar visible on narrow, short and tablet screens', async function () {
    await browser_check(chromium, {width: 390, height: 844}, async function (page) {
        for (const index of [21, 53]) {
            const point = await tile_point(page, index);
            await page.touchscreen.tap(point.x, point.y);
        }
        assert.match(await page.textContent('#note'), /Loop complete/);
        await page.tap('#start');
        await page.waitForSelector('#next:visible');
        await page.tap('#next');
        await page.tap('#mode');
        for (const [width, height] of [[320, 568], [390, 844], [480, 320], [568, 320], [768, 1024], [820, 680], [844, 390], [991, 800]]) {
            await page.setViewportSize({width, height});
            const visible = await page.evaluate(function () {
                const ui = document.querySelectorAll('header button, #message, #rack, #rack button');
                for (const node of ui) {
                    const box = node.getBoundingClientRect();
                    if ((box.x < 0) || (box.y < 0) || (box.right > innerWidth) || (box.bottom > innerHeight)) {
                        return false;
                    }
                }
                const tools = document.querySelector('#tools').getBoundingClientRect();
                const actions = document.querySelector('#actions').getBoundingClientRect();
                return tools.right <= actions.left;
            });
            assert.equal(visible, true, `${width} × ${height}${await page.title()}`);
        }
    });
});

async function browser_check(engine, viewport, check)
{
    const browser = await engine.launch();
    try {
        const errors = [];
        const network = [];
        const page = await browser.newPage({viewport, hasTouch: true, deviceScaleFactor: 2, offline: true, colorScheme: 'dark'});
        page.on('pageerror', e => errors.push(e.message));
        page.on('request', function (request) {
            if (/^https?:/.test(request.url())) {
                network.push(request.url());
            }
        });
        await page.goto(URL);
        await check(page);
        assert.deepEqual(errors, []);
        assert.deepEqual(network, []);
    }
    finally {
        await browser.close();
    }
}

async function tile_point(page, index)
{
    return page.evaluate(function (index) {
        const bounds = BOARD.getBoundingClientRect();
        return {
            x: bounds.left + tile_x(index)*bounds.width/BOARD.width,
            y: bounds.top + tile_y(index)*bounds.height/BOARD.height,
        };
    }, index);
}

async function tile_click(page, index, button = 'left')
{
    const point = await tile_point(page, index);
    await page.mouse.click(point.x, point.y, {button});
}

async function stroke_draw(page, path)
{
    const first = await tile_point(page, path[0]);
    await page.mouse.move(first.x, first.y);
    await page.mouse.down();
    for (const index of path.slice(1)) {
        const point = await tile_point(page, index);
        await page.mouse.move(point.x, point.y, {steps: 7});
    }
    await page.mouse.up();
}

async function tool_drop(page, kind, index)
{
    const button = await page.locator(`[data-tool="${kind}"]`).boundingBox();
    const point = await tile_point(page, index);
    await page.mouse.move(button.x + button.width/2, button.y + button.height/2);
    await page.mouse.down();
    await page.mouse.move(point.x, point.y, {steps: 5});
    await page.mouse.up();
}
