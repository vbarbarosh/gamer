import goals_check from './goals_check.js';

const PATIENCE = 6;
const STILL_DEGREES = 0.25;
const WEAK_SECONDS = 1.5;
const HOT_WATER_SECONDS = 8;

// Looks at every goal once more. A room counts while it is as warm as it
// should be. A tap counts once it has run as it should, also after it is
// closed again, until somebody opens it and waits in vain. A goal is wrong
// when waiting longer will not mend it.
function progress_step(progress, sim, seconds)
{
    const checks = goals_check(sim, progress.items.map(v => v.goal));
    for (let i = 0, end = checks.length; i < end; ++i) {
        const item = progress.items[i];
        const check = checks[i];
        item.check = check;
        if ((item.goal.kind === 'room') && (Math.abs(check.temp - item.still_temp) > STILL_DEGREES)) {
            item.still_temp = check.temp;
            item.still_from = sim.time;
        }
        if (check.is_met) {
            item.held += seconds;
            item.missed = 0;
        }
        else if ((item.goal.kind === 'room') || check.is_open) {
            item.held = 0;
            item.missed += seconds;
        }
        if (item.held >= item.long) {
            item.is_passed = true;
        }
        else if ((item.goal.kind === 'room') || (check.is_open && (item.missed > PATIENCE))) {
            item.is_passed = false;
        }
        const patience = check.is_enough ? HOT_WATER_SECONDS : WEAK_SECONDS;
        item.is_wrong = !item.is_passed && Boolean(check.is_hot || (check.is_open && !check.is_met && (item.missed > patience)));
    }
    if (!progress.is_done && (progress.items.length > 0) && progress.items.every(v => v.is_passed)) {
        progress.is_done = true;
        progress.done_at = sim.time;
    }
}

export default progress_step;
