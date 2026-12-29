const DRAIN_SPEED = 46;
const REST = 0.4;

// The system is off: the water runs out of the pipes and the house goes
// back to its cold. Returns true when both are over.
function sim_drain(sim, seconds)
{
    let is_over = true;

    for (const run of sim.net.runs) {
        run.flow = 0;
        run.filled_a = Math.max(0, run.filled_a - DRAIN_SPEED*seconds);
        run.filled_b = Math.max(0, run.filled_b - DRAIN_SPEED*seconds);
        is_over = is_over && (run.filled_a + run.filled_b === 0);
    }
    for (const outlet of sim.net.outlets) {
        outlet.flow = 0;
    }
    for (const node of sim.net.nodes) {
        node.is_wet = false;
    }
    for (const room of sim.rooms) {
        room.temp += (room.still - room.temp)*Math.min(1, seconds*4);
        room.water *= Math.max(0, 1 - seconds*5);
        is_over = is_over && (Math.abs(room.temp - room.still) < REST) && (room.water < 0.05);
    }
    for (const state of Object.values(sim.state_by_uid)) {
        Object.assign(state, {power: 0, is_lit: false, is_open: false, is_boiling: false, is_locked: false, flow: 0});
    }
    return is_over;
}

export default sim_drain;
