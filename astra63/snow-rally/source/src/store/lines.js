// ---------------------------------------------------------------------------
// How a line of the log looks: one line, one event,
//     [2026-12-25T15:20:41.870Z][p81mzc04][level_begin] level=3 name="The vault"
// the time, the group (a visit, a level played), the sender (the one place in
// the code that writes it), and the details for a person to read.
// ---------------------------------------------------------------------------

const LINE = /^\[(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z)\]\[([^\s[\]]+)\]\[([a-z_][a-z0-9_]*)\](?: (.*))?$/;
const WORD = /^[!#-Z^-~]+$/;                     // printable ASCII without space, " \ [ ]
const LETTERS = 'abcdefghijklmnopqrstuvwxyz0123456789';

const hex = c => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`;
// JSON leaves a few signs as they are that some programs take for the end of a line
const quoted = v => JSON.stringify(v).replace(/[\u007f-\u009f\u2028\u2029]/g, hex);

/** The name of a new group: eight letters and digits. */
export function uid_new()
{
    return Array.from(crypto.getRandomValues(new Uint32Array(8)), n => LETTERS[n % LETTERS.length]).join('');
}

function detail_of(key, v)
{
    if (typeof v !== 'string') {
        return `${key && `${key}=`}${quoted(v)}`;
    }
    // without a name in front a = in the word would be taken for one
    const bare = WORD.test(v) && (key || !v.includes('='));
    return `${key && `${key}=`}${bare ? v : quoted(v)}`;
}

/**
 * The line of one event, with its end. details: {level: 3, name: 'The vault'},
 * the names are words; the key '' stands without its name; what is undefined
 * is left out.
 */
export function line_of(group, sender, details = {})
{
    const more = Object.entries(details).filter(([key, v]) => v !== undefined).map(([key, v]) => detail_of(key, v));
    return `[${new Date().toISOString()}][${group}][${sender}]${more.map(v => ` ${v}`).join('')}\n`;
}

/** At most so many bytes of a text; the end then says how many were cut: ...+4821 */
export function line_cut(text, most = 1500)
{
    const bytes = new TextEncoder().encode(text);
    if (bytes.length <= most) {
        return text;
    }
    let n = most;
    // not in the middle of a letter
    while (n > 0 && (bytes[n] & 0xc0) === 0x80) {
        --n;
    }
    return `${new TextDecoder().decode(bytes.subarray(0, n))}...+${bytes.length - n}`;
}

// ------------------------------------------------------------ read it again

// Where the JSON that begins at `from` ends.
function json_end(text, from)
{
    let deep = 0, inside = false;
    for (let i = from; i < text.length; ++i) {
        const c = text[i];
        if (inside) {
            if (c === '\\') {
                ++i;
            }
            else if (c === '"') {
                inside = false;
            }
        }
        else if (c === '"') {
            inside = true;
        }
        else if (c === '{' || c === '[') {
            ++deep;
        }
        else if (c === '}' || c === ']') {
            --deep;
        }
        if (!inside && deep === 0) {
            return i + 1;
        }
    }
    return text.length;
}

function word_end(text, from)
{
    const i = text.indexOf(' ', from);
    return i < 0 ? text.length : i;
}

// {v, end}: the value that begins at `from`
function value_at(text, from)
{
    if ('"{['.includes(text[from] || ' ')) {
        const end = json_end(text, from);
        try {
            if (end === text.length || text[end] === ' ') {
                return {v: JSON.parse(text.slice(from, end)), end};
            }
        }
        catch (e) {
            // a word that only begins like it
        }
    }
    const end = word_end(text, from);
    const word = text.slice(from, end);
    // as it would be written again: 007 and 2.50 are words
    const number = Number.isFinite(Number(word)) && String(Number(word)) === word;
    return {v: ['true', 'false', 'null'].includes(word) || number ? JSON.parse(word) : word, end};
}

/** {time, group, sender, details} of a line, or null when it is none. */
export function line_read(line)
{
    const found = LINE.exec(line.replace(/\r?\n$/, ''));
    if (!found) {
        return null;
    }
    const [, time, group, sender, text = ''] = found;
    const details = {};
    let i = 0;
    while (i < text.length) {
        if (text[i] === ' ') {
            ++i;
            continue;
        }
        const name = /^([^\s="{[]+)=/.exec(text.slice(i, i + 80));
        const {v, end} = value_at(text, i + (name ? name[0].length : 0));
        const key = name ? name[1] : '';
        // several words without a name are one text
        details[key] = key === '' && '' in details ? `${details['']} ${v}` : v;
        i = end;
    }
    return {time, group, sender, details};
}
