const KEY = 'plumber';

// What the browser remembers: the plan of every job, its stars, what is
// silent. Who had muted the game before it had music gets none. A browser
// that keeps nothing starts anew each time.
function keep_load()
{
    const out = {plan_by_job: {}, stars_by_job: {}, is_muted: false, is_music_off: false};
    try {
        const kept = JSON.parse(localStorage.getItem(KEY)) || {};
        Object.assign(out, {is_music_off: Boolean(kept.is_muted)}, kept);
    }
    catch (error) {
        console.log(`[keep_load] ${error.message}`);
    }
    return out;
}

export default keep_load;
