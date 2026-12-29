// ---------------------------------------------------------------------------
// The log: what happened, a line for each thing, for whoever looks for a
// fault. The browser keeps it, the oldest lines go first, and nothing sends
// it: the player copies it or saves it to a file. How a line looks stands in
// lines.js. A visit is one group of lines, each level played in it another.
// ---------------------------------------------------------------------------

import {keep_out, keep_read, keep_write} from './keep.js';
import {line_cut, line_of, uid_new} from './lines.js';

// Eight parts, one of them written at a time: a browser that is given much to
// keep puts off keeping it, and the progress with it.
const KEY = 'snow-rally.log';
const PARTS = 8;
const PART = 20000;
const LONG = 1500;                   // bytes of the details of a line, all together

const visit = uid_new();
let group = visit;
let fresh = '';
let seconds = null;                  // of the level being played: how the picture ran in each, null while none is played
let now = {t: 0, n: 0, worst: 0};    // the second that runs
const gone = new Set();              // parts the store has no more

/** What a fault is, short enough for one row: {text, at: where in the code}. */
export function fault_words(e)
{
    const text = e instanceof Error ? e.stack || `${e.name}: ${e.message}` : String(e);
    return {text: text.split('\n').slice(0, 4).join(' | '), at: (/([\w.-]+:\d+:\d+)\)?$/m.exec(text) || [])[1] || ''};
}

/** A line. sender: its own word for each place in the code that writes one; details: a text or {name: value}. */
export function note(sender, details = {})
{
    fresh += line_of(group, sender, short(typeof details === 'string' ? {'': details} : details));
    // while a mission runs the lines are kept now and then, not each by itself
    if (!seconds) {
        log_keep();
    }
}

function short(details)
{
    const out = {};
    let left = LONG;
    for (const [name, v] of Object.entries(details)) {
        const text = typeof v === 'string' ? v : JSON.stringify(v) || '';
        out[name] = text.length > left ? line_cut(text, Math.max(20, left)) : v;
        left -= text.length;
    }
    return out;
}

/** The first line of all. */
export const log_open = () => note('group_spawn');

const name_of = n => `${KEY}.${n % PARTS}`;

// The part is read again each time: another window with the game writes there too.
export function log_keep()
{
    if (!fresh) {
        return;
    }
    let n = +keep_read(KEY) || 0;
    let text = keep_read(name_of(n)) || '';
    if (text && text.length + fresh.length > PART) {
        keep_write(KEY, String(++n));
        text = '';
    }
    if (keep_write(name_of(n), text + fresh)) {
        gone.delete(name_of(n));
    }
    fresh = '';
}

// The names of the parts, the oldest first.
const parts = () => { const n = +keep_read(KEY) || 0; return Array.from({length: PARTS}, (_, i) => name_of(n + 1 + i)); };

export function log_text()
{
    log_seconds();
    log_keep();
    return parts().map(name => keep_read(name) || '').join('');
}

/** Room for the progress, where the browser has no more: the oldest part goes out of the store. False when none is left. */
export function log_out()
{
    const oldest = parts().find(name => !gone.has(name) && keep_read(name));
    if (!oldest) {
        return false;
    }
    keep_out(oldest);
    gone.add(oldest);
    return true;
}

/** Keeps a text; the log gives way to it as long as it can. False when the browser still does not take it. */
export function log_yield(key, text)
{
    while (!keep_write(key, text)) {
        if (!log_out()) {
            return false;
        }
    }
    return true;
}

// ----------------------------------------------------- while one drives

/** What is written from here on belongs to the level that begins now. */
export function log_level()
{
    log_keep();
    group = uid_new();
    seconds = [];
    now = {t: 0, n: 0, worst: 0};
    note('group_spawn', {parent: visit});
}

/** And from here on to the visit again. */
export function log_level_end()
{
    log_rest();
    group = visit;
    seconds = null;
}

// Of every second: how many pictures, and the longest wait for one if it was seen.
export function log_picture(dt)
{
    if (!seconds) {
        return;
    }
    now.t += dt;
    ++now.n;
    now.worst = Math.max(now.worst, dt);
    if (now.t >= 1) {
        const what = `${Math.round(now.n / now.t)}${now.worst > .034 && now.worst > 1.7 * now.t / now.n ? `/${Math.round(now.worst * 1000)}ms` : ''}`;
        const last = seconds[seconds.length - 1];
        if (last && last.what === what) {
            ++last.n;
        }
        else {
            seconds.push({what, n: 1});
        }
        now = {t: 0, n: 0, worst: 0};
    }
}

function log_seconds()
{
    if (seconds && seconds.length) {
        const list = seconds;
        seconds = [];
        note('pictures', {fps: list.map(v => (v.n > 1 ? `${v.n}*${v.what}` : v.what)).join(' ')});
    }
}

// The game rests: a good moment to keep what was written.
export function log_rest()
{
    log_seconds();
    log_keep();
}
