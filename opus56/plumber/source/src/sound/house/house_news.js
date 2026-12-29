import noise_at from '../../art/noise_at.js';

const POURS = 0.004;
const SAFETY_REST = 2;
const TICK_DEGREES = 5;

// What has happened in the house since it was last looked at, as effects to
// play, each with where and what of. `seen` is what was so then; it starts as
// an empty object.
function house_news(seen, game)
{
    const {sim} = game;
    const out = [];
    if (seen.sim !== sim) {
        Object.assign(seen, {sim, is_filling: false, was_by_key: {}, temp_by_uid: {}, poured_at: {}, ticks: 0});
    }
    draft_news(out, seen, game);
    if (!sim.is_on) {
        return out;
    }
    const is_filling = sim.groups.some(v => v.is_filling);
    if (seen.is_filling && !is_filling) {
        out.push({name: 'knock'});
    }
    seen.is_filling = is_filling;
    for (const outlet of sim.net.outlets) {
        outlet_news(out, seen, outlet, sim.time);
    }
    for (const run of sim.net.runs.filter(v => v.part)) {
        part_news(out, seen, run, sim.state_by_uid[run.part.uid]);
    }
    goal_news(out, seen, game.progress);
    return out;
}

// The pipe in the hand clicks for each cell it grows or shrinks by.
function draft_news(out, seen, game)
{
    const cells = (game.draft && game.draft.route) ? game.draft.route.length - 1 : 0;
    if ((cells > 0) && (cells !== seen.cells)) {
        out.push({name: 'draw', x: game.draft.goal.x, cells});
    }
    seen.cells = cells;
}

// A safety valve that opens and shuts by turns pops once for all of it.
function outlet_news(out, seen, {kind, part, node, flow}, time)
{
    if ((kind === 'burst') && has_begun(seen, `${part.uid}:burst`, true)) {
        out.push({name: 'burst', x: node.x});
    }
    if ((kind === 'safety') && (flow > POURS)) {
        if (time - (seen.poured_at[part.uid] || -Infinity) > SAFETY_REST) {
            out.push({name: 'pop', x: node.x});
        }
        seen.poured_at[part.uid] = time;
    }
}

function part_news(out, seen, run, state)
{
    const {uid, kind} = run.part;
    const x = (run.a.x + run.b.x)/2;
    if (has_begun(seen, `${uid}:lit`, state.is_lit)) {
        out.push({name: (kind === 'wood_boiler') ? 'light_wood' : 'light_gas', x});
    }
    if (has_begun(seen, `${uid}:locked`, state.is_locked)) {
        out.push({name: 'cut_out', x});
    }
    if ((kind === 'radiator') || (kind === 'towel_rail')) {
        const {temp} = run.cells[0];
        const before = seen.temp_by_uid[uid];
        if (before === undefined) {
            seen.temp_by_uid[uid] = temp;
        }
        else if (Math.abs(temp - before) > TICK_DEGREES*(0.5 + noise_at(seen.ticks))) {
            seen.temp_by_uid[uid] = temp;
            seen.ticks += 1;
            out.push({name: 'tick', x, turn: seen.ticks});
        }
    }
}

// The last goal has a sound of its own, that of the job done.
function goal_news(out, seen, progress)
{
    const count = progress.items.filter(v => v.is_passed).length;
    for (const item of progress.items) {
        const key = `${item.uid}:passed`;
        const was_passed = Boolean(seen.was_by_key[key]);
        if (has_begun(seen, key, item.is_passed) && !progress.is_done) {
            out.push({name: 'goal', count});
        }
        else if (was_passed && !item.is_passed) {
            out.push({name: 'goal_lost'});
        }
    }
}

function has_begun(seen, key, is_so)
{
    const was_so = Boolean(seen.was_by_key[key]);
    seen.was_by_key[key] = is_so;
    return Boolean(is_so) && !was_so;
}

export default house_news;
