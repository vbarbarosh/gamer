// ---------------------------------------------------------------------------
// Six places to save in. Each is one text in the browser's store: the first
// line its head as JSON, {name, when, seconds, picture, version}, the second
// the save, packed. A full store: the game's own room() makes some (its log
// gives way), and what was in the place stays if that is not enough.
// ---------------------------------------------------------------------------

import {keep_drop, keep_read, keep_write} from './keep.js';

export const SLOTS = 6;
const NO_ROOM = 'There is no room for it in this browser';
const TOO_OLD = 'This browser is too old for it';
const PICTURE = /^data:image\/(jpeg|webp|png);base64,[\w+/=]+$/;
const LINE = /^slot ([1-9]) (\{.*\}) ([\w+/=]+)$/;

const name_of = (game, n) => `${game}.slot.${n}`;
const numbers = Array.from({length: SLOTS}, (_, i) => i + 1);
const number = v => (Number.isFinite(v) && v > 0 ? v : 0);
const text_of = v => (typeof v === 'string' ? v : '');

// ------------------------------------------------------------------- packing

async function through(bytes, stream)
{
    return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
}

async function pack(text)
{
    const bytes = await through(new TextEncoder().encode(text), new CompressionStream('deflate-raw'));
    let out = '';
    // in pieces: a function takes only so many arguments
    for (let i = 0; i < bytes.length; i += 8192) {
        out += String.fromCharCode(...bytes.subarray(i, i + 8192));
    }
    return btoa(out);
}

async function unpack(packed)
{
    const bytes = Uint8Array.from(atob(packed), c => c.charCodeAt(0));
    return new TextDecoder().decode(await through(bytes, new DecompressionStream('deflate-raw')));
}

// ----------------------------------------------------------------- the places

// The head of a save. One that cannot be read is no empty place: bad says so.
function head_of(raw)
{
    if (!raw) {
        return null;
    }
    try {
        const v = JSON.parse(raw.slice(0, raw.indexOf('\n')));
        return {name: text_of(v.name).slice(0, 80), when: number(v.when), seconds: number(v.seconds), picture: PICTURE.test(v.picture) ? v.picture : '', version: text_of(v.version).slice(0, 20), bad: false};
    }
    catch (e) {
        return {name: 'It cannot be read', when: 0, seconds: 0, picture: '', version: '', bad: true};
    }
}

/** Six heads, null for an empty place. */
export const slots_read = game => numbers.map(n => head_of(keep_read(name_of(game, n))));

/** All that is in a place, as it is, for slot_back(); null when it is empty. */
export const slot_whole = (game, n) => keep_read(name_of(game, n));

/**
 * Puts back what slot_whole() gave: the UNDO of a save or of a removal. room()
 * makes room in a full store, the game's log_out; while it gives true it is
 * asked again. {ok, why}
 */
export function slot_back(game, n, whole, room = () => {})
{
    const key = name_of(game, n);
    const was = keep_read(key);
    if (whole === null) {
        keep_drop(key);
        return {ok: true, why: ''};
    }
    let more = true;
    while (!keep_write(key, whole)) {
        if (!more) {
            // the store still has the one before
            was === null ? keep_drop(key) : keep_write(key, was);
            return {ok: false, why: NO_ROOM};
        }
        more = room();
    }
    return {ok: true, why: ''};
}

/** Packs a save and puts it into place n. room: see slot_back(). {ok, why} */
export async function slot_write(game, n, {name, when, seconds, picture, version}, text, room)
{
    let packed;
    try {
        packed = await pack(text);
    }
    catch (e) {
        return {ok: false, why: TOO_OLD};
    }
    return slot_back(game, n, `${JSON.stringify({name, when, seconds, picture, version})}\n${packed}`, room);
}

/** The save as it was given, or null when it cannot be read. */
export async function slot_text(game, n)
{
    const whole = slot_whole(game, n);
    try {
        return await unpack(whole.slice(whole.indexOf('\n') + 1).trim());
    }
    catch (e) {
        return null;
    }
}

export const slot_drop = (game, n) => keep_drop(name_of(game, n));

// ------------------------------------------------------------------ the file

/** All saves as lines of a file, `slot 1 {head} packed`. */
export function slots_file(game)
{
    return numbers.map(n => [n, slot_whole(game, n)]).filter(([n, whole]) => whole && whole.includes('\n')).map(([n, whole]) => `slot ${n} ${whole.trim().replace('\n', ' ')}\n`).join('');
}

/**
 * Takes the saves out of such a file, whatever else is in it. No save that is
 * here is written over: where one stands, the next empty place is taken.
 * {came, left}: left had no place.
 */
export function slots_from(game, text, room)
{
    const out = {came: 0, left: 0};
    const is_free = n => n <= SLOTS && slot_whole(game, n) === null;
    const saves = text.split(/\r?\n/).map(line => LINE.exec(line)).filter(Boolean).map(([, n, head, packed]) => ({n: Number(n), whole: `${head}\n${packed}`})).filter(v => !head_of(v.whole).bad);
    // those that come back to their own place first, so that no other takes it
    saves.sort((a, b) => is_free(b.n) - is_free(a.n));
    for (const {n, whole} of saves) {
        const is_here = numbers.some(i => slot_whole(game, i) === whole);
        const place = [n, ...numbers].find(is_free);
        if (is_here || place && slot_back(game, place, whole, room).ok) {
            ++out.came;
        }
        else {
            ++out.left;
        }
    }
    return out;
}
