import chrome_find from '../../src/tools/chrome_find.js';
import ear from './ear.js';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';

const VIEWER = 'http://viewer.test/';

let browser = null;

// Opens the built page in a window of its own, with nothing kept from
// before. The errors it prints are gathered in `page.errors`. A sandboxed
// page is one inside somebody's viewer: the browser refuses it its storage.
// One that `is_heard` has an ear at its speakers.
async function page_open({size = [1280, 640], theme = 'light', is_touch = false, is_sandboxed = false, is_heard = false} = {})
{
    browser = browser || chromium.launch({executablePath: chrome_find() || undefined, args: ['--no-sandbox']});
    const context = await (await browser).newContext({viewport: {width: size[0], height: size[1]}, colorScheme: theme, hasTouch: is_touch, isMobile: is_touch});
    const page = await context.newPage();
    page.errors = [];
    page.on('pageerror', v => page.errors.push(v.message));
    page.on('console', v => page.errors.push(v.text()));
    if (is_heard) {
        await ear.put(page);
    }
    const file = new URL('../../build/index.html', import.meta.url);
    if (is_sandboxed) {
        await page.route(VIEWER, v => v.fulfill({path: fileURLToPath(file), headers: {'Content-Security-Policy': 'sandbox allow-scripts'}}));
    }
    await page.goto(is_sandboxed ? VIEWER : file.href);
    await page.waitForFunction(() => window.plumber && window.plumber.stage.w > 0);
    return page;
}

page_open.close_all = async function () {
    if (browser) {
        await (await browser).close();
    }
};

export default page_open;
