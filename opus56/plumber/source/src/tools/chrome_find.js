import { chromium } from 'playwright';
import { existsSync } from 'node:fs';

const SYSTEM_CHROMES = ['/usr/local/bin/google-chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];

// The browser the tests drive: the one of playwright, or one the system has;
// null when there is none.
function chrome_find()
{
    return [chromium.executablePath(), ...SYSTEM_CHROMES].find(v => existsSync(v)) || null;
}

export default chrome_find;
