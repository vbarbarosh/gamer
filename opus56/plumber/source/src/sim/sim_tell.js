const QUIET_SECONDS = 20;

// Writes down what happened, once in a while for the same thing. `tone` is
// good, info or bad; a bad one counts against a clean run.
function sim_tell(sim, key, tone, text, place)
{
    if (sim.time - (sim.told_by_key[key] || -Infinity) < QUIET_SECONDS) {
        sim.told_by_key[key] = sim.time;
        return;
    }
    sim.told_by_key[key] = sim.time;
    if (tone === 'bad') {
        sim.faults += 1;
    }
    sim.events.push({key, tone, text, time: sim.time, x: place ? place.x : null, y: place ? place.y : null});
    if (sim.events.length > 60) {
        sim.events.shift();
    }
}

export default sim_tell;
