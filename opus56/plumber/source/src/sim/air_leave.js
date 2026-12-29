import sim_tell from './sim_tell.js';

const VENT_SPEED = 0.02;
const HAND_SPEED = 0.35;

// Air in a radiator leaves through a vent that hangs over it on the same
// pipes, through an open tank, or at once when somebody opens its key.
function air_leave(sim, dt)
{
    const outs = [];
    for (const vent of sim.net.vents) {
        outs.push({group: vent.node.group, y: vent.node.y, is_wet: vent.node.is_wet});
    }
    for (const store of sim.net.stores) {
        if (store.kind === 'open_tank') {
            outs.push({group: store.node.group, y: store.node.y, is_wet: store.node.is_wet});
        }
    }
    for (const run of sim.net.runs) {
        if (run.kind !== 'radiator') {
            continue;
        }
        const state = sim.state_by_uid[run.part.uid];
        if (state.air <= 0) {
            continue;
        }
        const has_vent = outs.some(v => v.is_wet && (v.group === run.a.group) && (v.y <= run.part.y));
        const speed = state.is_bleeding ? HAND_SPEED : (has_vent ? VENT_SPEED : 0);
        state.air = Math.max(0, state.air - speed*dt);
        if (state.air === 0) {
            state.is_bleeding = false;
        }
        else if (!has_vent && !state.is_bleeding && !sim.groups[run.a.group].is_filling) {
            sim_tell(sim, `air:${run.part.uid}`, 'info', `Air in the radiator: ${run.cells[0].room.name}. Click it to let the air out`, run.part);
        }
    }
}

export default air_leave;
