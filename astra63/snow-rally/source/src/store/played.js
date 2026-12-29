// ---------------------------------------------------------------------------
// What was played, and for how long: sums for the game, its days, its levels
// and what was used in them. They stay when the old lines of the log go. All
// games opened from one place share the store, so any of them can show all.
// ---------------------------------------------------------------------------

import {keep_names, keep_read, keep_write} from './keep.js';

const END = '.played';
const LINE = 'played ';
const MOST_WAIT = .5;                // seconds: a longer wait for a picture was not played
const LEVELS = 12;                   // in the table, the rest in one row
const USED = 12;
const DAYS = 7;
const RESULTS = ['won', 'lost', 'left'];

let game = '';
let fresh = null;                    // what is not written yet
let level = '';
let skill = '';

const nothing = name => ({name, seconds: 0, days: {}, skills: {}, levels: {}, used: {}});
const no_level = () => ({seconds: 0, begun: 0, won: 0, lost: 0, left: 0});

const is_list = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const number = v => (Number.isFinite(v) && v > 0 ? v : 0);
const exact = v => Math.round(v * 1000) / 1000;
const words = v => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, 60) : '');
const two = n => String(n).padStart(2, '0');

function today()
{
    const at = new Date();
    return `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
}

// null for what is not such a saving
function sums_parse(text)
{
    try {
        const out = JSON.parse(text);
        return is_list(out) && Number.isFinite(out.seconds) && out.seconds >= 0 ? out : null;
    }
    catch (e) {
        return null;
    }
}

const sums_read = key => sums_parse(keep_read(key));
const key_mine = () => `${game}${END}`;

function add(list, key, n)
{
    list[key] = exact(number(list[key]) + n);
}

// The new is added in place: what a later version has written beside it stays.
function sums_add(to, more)
{
    add(to, 'seconds', more.seconds);
    for (const part of ['days', 'skills', 'used']) {
        to[part] = is_list(to[part]) ? to[part] : {};
        Object.entries(more[part]).forEach(([key, n]) => add(to[part], key, n));
    }
    to.levels = is_list(to.levels) ? to.levels : {};
    for (const [name, sums] of Object.entries(more.levels)) {
        const known = to.levels[name] = is_list(to.levels[name]) ? to.levels[name] : no_level();
        Object.entries(sums).forEach(([key, n]) => add(known, key, n));
    }
    return to;
}

// ---------------------------------------------------------------- while it runs

/** Once, at the start. game: the name of its folder, name: what people call it. */
export function played_open(folder, name)
{
    game = folder;
    fresh = nothing(name);
    level = skill = '';
}

/** A level begins; fresh: false when it goes on from a save. */
export function played_level(name, {skill: hard = '', fresh: first = true} = {})
{
    level = String(name);
    skill = String(hard);
    fresh.levels[level] = fresh.levels[level] || no_level();
    fresh.levels[level].begun += first ? 1 : 0;
}

/** For every picture while it is really played: seconds since the one before. */
export function played_time(dt)
{
    const seconds = Math.min(MOST_WAIT, number(dt));
    fresh.seconds += seconds;
    fresh.days[today()] = (fresh.days[today()] || 0) + seconds;
    if (skill) {
        fresh.skills[skill] = (fresh.skills[skill] || 0) + seconds;
    }
    if (level) {
        fresh.levels[level].seconds += seconds;
    }
}

export function played_use(what, n = 1)
{
    fresh.used[what] = (fresh.used[what] || 0) + n;
}

/** The level is over: 'won', 'lost' or 'left'. */
export function played_end(result)
{
    if (level && RESULTS.includes(result)) {
        ++fresh.levels[level][result];
    }
    level = skill = '';
}

/** Writes them down; another window may have written since, so they are added to what is there now. */
export function played_keep()
{
    const key = key_mine();
    const now = sums_read(key);
    const strange = now ? null : keep_read(key);
    // nobody can read it here, but nobody throws it away either
    if (strange && !keep_write(`${key}.strange`, strange)) {
        return false;
    }
    const {name} = fresh;
    const kept = keep_write(key, JSON.stringify({...sums_add(now || nothing(name), fresh), name}));
    fresh = nothing(name);
    if (level) {
        fresh.levels[level] = no_level();
    }
    return kept;
}

// ------------------------------------------------------------------ the file

/** The sums of this game as a line of the file, `played {...}`. */
export function played_file()
{
    played_keep();
    const sums = sums_read(key_mine());
    return sums ? `${LINE}${JSON.stringify(sums)}\n` : '';
}

/** Takes them out of such a file: of each number the greater one stays, so a file opened twice counts once. */
export function played_from(text)
{
    played_keep();
    const line = text.split(/\r?\n/).filter(v => v.startsWith(LINE)).pop() || '';
    const more = sums_parse(line.slice(LINE.length));
    const now = sums_read(key_mine());
    if (more && now) {
        greater(now, more);
        keep_write(key_mine(), JSON.stringify(now));
    }
}

function greater(to, more)
{
    for (const [key, v] of Object.entries(more)) {
        // what is of another kind here stays as it is
        if (Number.isFinite(v) && typeof (to[key] ?? 0) === 'number') {
            to[key] = Math.max(number(to[key]), number(v));
        }
        else if (is_list(v) && is_list(to[key] ?? {})) {
            to[key] = to[key] ?? {};
            greater(to[key], v);
        }
    }
}

// ------------------------------------------------------------------- to show

const known = (list, f) => Object.fromEntries(Object.entries(is_list(list) ? list : {}).map(([key, v]) => [words(key), f(v)]).filter(([key, v]) => key && v));

function sums_clean(v, folder)
{
    return {
        game: folder, name: words(v.name) || folder, seconds: number(v.seconds), days: known(v.days, number), skills: known(v.skills, number), used: known(v.used, number),
        levels: known(v.levels, one => is_list(one) && Object.fromEntries(Object.keys(no_level()).map(key => [key, number(one[key])]))),
    };
}

/** The sums of every game that this browser knows, most played first, with what is not written yet. */
export function played_all()
{
    const out = [];
    const mine = key_mine();
    const names = keep_names().filter(key => key.endsWith(END) && key.length > END.length);
    for (const key of new Set(game ? [mine, ...names] : names)) {
        let sums = sums_read(key);
        if (key === mine) {
            sums = {...sums_add(sums || nothing(fresh.name), fresh), name: fresh.name};
        }
        if (sums) {
            out.push(sums_clean(sums, key.slice(0, -END.length)));
        }
    }
    return out.sort((a, b) => b.seconds - a.seconds);
}

/** 51611 -> '14:20:11' */
export function played_clock(seconds)
{
    const s = Math.floor(number(seconds) + 1e-6);
    return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
}

/** [[name, number], ...] of such a list, the greatest first. */
export const played_most = list => Object.entries(list).sort((a, b) => b[1] - a[1]);

function sum_of(levels)
{
    const out = no_level();
    for (const one of levels) {
        Object.keys(out).forEach(key => { out[key] += one[key]; });
    }
    return out;
}

/** The same as a table in plain text, for the head of the file. */
export function played_text()
{
    const HEAD = ['', 'played', 'begun', ...RESULTS];
    const row = (name, v) => [name, played_clock(v.seconds), ...['begun', ...RESULTS].map(key => String(v[key]))];
    const rows = [HEAD];                         // a list is a row of the table, a string a line across it
    for (const one of played_all()) {
        const levels = Object.entries(one.levels).sort((a, b) => b[1].seconds - a[1].seconds || b[1].begun - a[1].begun);
        const rest = levels.slice(LEVELS);
        const lists = [
            ['difficulty', played_most(one.skills).map(([name, s]) => `${name} ${played_clock(s)}`)],
            ['used most', played_most(one.used).slice(0, USED).map(([name, n]) => `${name} ${Math.round(n)}`)],
            ['last days', Object.entries(one.days).sort((a, b) => (a[0] < b[0] ? 1 : -1)).slice(0, DAYS).map(([day, s]) => `${day} ${played_clock(s)}`)],
        ];
        rows.push('', row(one.name, {...sum_of(Object.values(one.levels)), seconds: one.seconds}));
        levels.slice(0, LEVELS).forEach(([name, v]) => rows.push(row(`  ${name}`, v)));
        if (rest.length) {
            rows.push(row(`  and ${rest.length} more`, sum_of(rest.map(v => v[1]))));
        }
        lists.filter(([, list]) => list.length).forEach(([name, list]) => rows.push(`  ${name}: ${list.join(', ')}`));
    }
    const wide = HEAD.map((v, i) => Math.max(...rows.filter(Array.isArray).map(cells => cells[i].length)));
    const line = cells => cells.map((v, i) => (i ? v.padStart(wide[i] + 2) : v.padEnd(wide[i]))).join('').trimEnd();
    return `${rows.map(v => (Array.isArray(v) ? line(v) : v)).join('\n')}\n`;
}
