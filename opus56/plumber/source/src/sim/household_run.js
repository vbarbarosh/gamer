const BOILERS = ['boiler', 'wood_boiler'];
const READY_SECONDS = 1.2;
const LONGEST_WAIT = 70;
const LONGEST_USE = 16;
const PAUSE = 1;
const HOT_ENOUGH = 52;

// The people of the house use its taps: one after another, or all at once in
// a rush. They begin when the pipes are full, and wait a while longer for a
// hot-water tank to warm up. `uses` tell which taps, and for how long each
// has run as it should. A tap the player turned by hand they leave alone.
function household_run(sim, uses, is_rush, seconds)
{
    const home = sim.household;
    const is_filling = sim.groups.some(v => v.is_filling && v.has_street);
    home.ready_for = is_filling ? 0 : home.ready_for + seconds;
    if ((home.ready_for < READY_SECONDS) || (uses.length === 0) || ((sim.time < LONGEST_WAIT) && is_tank_cold(sim))) {
        return;
    }
    if (is_rush) {
        for (const use of uses) {
            tap_turn(sim, use, true);
        }
        return;
    }
    if (home.pause > 0) {
        home.pause -= seconds;
        return;
    }
    const use = uses[home.index % uses.length];
    if (!home.is_using) {
        home.is_using = true;
        home.used_for = 0;
        use.held = 0;
        tap_turn(sim, use, true);
    }
    home.used_for += seconds;
    if ((use.held >= use.long) || (home.used_for > LONGEST_USE)) {
        tap_turn(sim, use, false);
        home.is_using = false;
        home.index += 1;
        home.pause = (home.index % uses.length === 0) ? PAUSE*5 : PAUSE;
    }
}

function tap_turn(sim, use, is_open)
{
    const state = sim.state_by_uid[use.uid];
    if (!state.is_by_hand) {
        state.is_open = is_open;
    }
}

// Whether a hot-water tank is on its way to be hot, and not there yet.
function is_tank_cold(sim)
{
    const is_warming = sim.net.runs.some(v => BOILERS.includes(v.kind) && sim.state_by_uid[v.part.uid].is_lit);
    const has_cold_tank = sim.net.runs.some(v => (v.kind === 'hot_tank') && (v.role === 'core') && (v.cells[v.cells.length - 1].temp < HOT_ENOUGH));
    return is_warming && has_cold_tank;
}

export default household_run;
