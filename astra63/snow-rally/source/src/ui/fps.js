// ---------------------------------------------------------------------------
// How many pictures a second the game draws: a small, clear number in the
// lower right corner. Call fps_step() after each picture; it needs nothing else.
// ---------------------------------------------------------------------------

const EVERY = 500;                          // milliseconds between two numbers
const GAP = 1000;                           // so long without a picture is a pause and not a slow picture
const LOOK = 'position:fixed;right:9px;bottom:6px;z-index:2147483647;font:600 13px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#fff;opacity:.82;text-shadow:0 0 2px #000,0 0 3px #000,0 1px 2px #000;pointer-events:none;user-select:none';

let box = null, from = 0, last = 0, many = 0;

/** Once after each picture; now: milliseconds, as performance.now() gives them. */
export function fps_step(now = performance.now())
{
    if (!box) {
        box = document.createElement('div');
        box.className = 'fps';
        box.style.cssText = LOOK;
        document.body.append(box);
    }
    if (now - last > GAP) {
        from = now;
        many = 0;
    }
    else {
        ++many;
    }
    last = now;
    if (now - from >= EVERY) {
        box.textContent = `${Math.round(many * 1000 / (now - from))} fps`;
        from = now;
        many = 0;
    }
}
