const KEY = 'plumber';

// What the browser remembers: the plan of every job, its stars, the sound.
// A browser that keeps nothing starts anew each time.
function keep_load()
{
    const out = {plan_by_job: {}, stars_by_job: {}, is_muted: false};
    try {
        Object.assign(out, JSON.parse(localStorage.getItem(KEY)) || {});
    }
    catch (error) {
        console.log(`[keep_load] ${error.message}`);
    }
    return out;
}

export default keep_load;
