// ---------------------------------------------------------------------------
// The browser's own store. A page in a closed frame has none, and a store can
// be full: what it did not take stays here as long as the page is open.
// ---------------------------------------------------------------------------

const here = new Map();

export function keep_read(key)
{
    if (here.has(key)) {
        return here.get(key);
    }
    try {
        return localStorage.getItem(key);
    }
    catch (e) {
        return null;
    }
}

// true when the browser has taken it
export function keep_write(key, text)
{
    try {
        localStorage.setItem(key, text);
        here.delete(key);
        return true;
    }
    catch (e) {
        here.set(key, text);
        return false;
    }
}

// The browser gets its room back, the text stays here.
export function keep_out(key)
{
    const text = keep_read(key);
    if (text === null) {
        return;
    }
    here.set(key, text);
    try {
        localStorage.removeItem(key);
    }
    catch (e) {
        // it has never had it
    }
}

// It is not needed any more.
export function keep_drop(key)
{
    here.delete(key);
    try {
        localStorage.removeItem(key);
    }
    catch (e) {
        // there is no store
    }
}

// The names of all that is kept, that of other games in the same store too.
export function keep_names()
{
    const out = new Set(here.keys());
    try {
        for (let i = 0; i < localStorage.length; ++i) {
            out.add(localStorage.key(i));
        }
    }
    catch (e) {
        // there is no store
    }
    return [...out];
}
