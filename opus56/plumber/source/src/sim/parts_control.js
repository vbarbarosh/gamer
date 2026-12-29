import clamp from '@vbarbarosh/node-helpers/src/clamp';
import part_kinds from '../parts/part_kinds.js';
import physics from './physics.js';

const PUMP_PUSH = [0, 10, 20, 36];

// Sets every part to what the player, its thermostat or the household wants
// of it now: valves, pumps, reducers, taps.
function parts_control(sim, dt)
{
    for (const run of sim.net.runs) {
        const state = run.part ? sim.state_by_uid[run.part.uid] : null;
        const was_closed = run.is_closed;
        switch (run.kind) {
        case 'pump':
            run.push = PUMP_PUSH[run.part.set.speed];
            break;
        case 'ball_valve':
            run.is_closed = !run.part.set.is_open;
            break;
        case 'balancing_valve':
            run.is_closed = (run.part.set.opening <= 0);
            run.quad = 12*Math.exp(9*(1 - run.part.set.opening/100));
            break;
        case 'thermostatic_valve': {
            const room = sim.room_by_uid[run.cells[0].room.uid];
            const wanted = clamp(0, 1, (run.part.set.temp + 0.3 - room.temp)/1.6);
            state.opening += (wanted - state.opening)*Math.min(1, dt*0.25);
            run.is_closed = (state.opening < 0.02);
            run.quad = 30*Math.exp(12*(1 - state.opening));
            break;
        }
        case 'pressure_reducer':
            run.holds_pressure = run.part.set.pressure;
            break;
        case 'radiator':
            run.quad = physics.RADIATOR_QUAD/(1 - state.air)**2;
            break;
        case 'sink':
        case 'basin':
        case 'shower':
            mixer_control(run, state);
            break;
        default:
        }
        if (was_closed !== run.is_closed) {
            sim.is_grouped = false;
        }
    }
    for (const outlet of sim.net.outlets) {
        if (outlet.kind === 'fixture') {
            fixture_control(sim, outlet, dt);
        }
    }
}

// A tap that mixes: the hot side opens as the cold one closes.
function mixer_control(run, state)
{
    const share = (run.role === 'hot') ? state.mix : 1 - state.mix;
    const flow = part_kinds[run.part.kind].flow/60;
    run.is_closed = !state.is_open || (share < 0.03);
    run.quad = physics.TAP_PRESSURE/flow**2/Math.max(share, 0.03)**2;
}

// A cistern empties at the flush and fills again; a washing machine fills
// while its valve is open and pumps out after that.
function level_control(outlet, state, dt)
{
    const is_flushed = (outlet.part.kind === 'toilet') && state.is_open && !state.was_open && (state.level > 0.9);
    if (is_flushed) {
        state.level = 0.05;
    }
    state.was_open = state.is_open;
    state.level = Math.min(1, state.level + outlet.flow*dt/1.1);
    if ((outlet.part.kind === 'washer') && !state.is_open) {
        state.level = Math.max(0, state.level - 0.03*dt);
    }
}

function fixture_control(sim, outlet, dt)
{
    const kind = part_kinds[outlet.part.kind];
    const state = sim.state_by_uid[outlet.part.uid];
    outlet.is_open = state.is_open;
    state.flow = outlet.flow*60;
    if (state.level !== undefined) {
        level_control(outlet, state, dt);
    }
    if (!state.is_open) {
        return;
    }
    if (outlet.flow > 0.004) {
        state.temp += (outlet.node.temp - state.temp)*Math.min(1, dt*1.2);
    }
    if (kind.ports.length < 2) {
        return;
    }
    const runs = outlet.node.runs;
    const hot = runs.find(v => v.role === 'hot');
    const cold = runs.find(v => v.role === 'cold');
    if (!hot.a.is_wet || (hot.a.pipes === 0)) {
        state.mix = 0;
    }
    else if (!cold.a.is_wet || (cold.a.pipes === 0)) {
        state.mix = 1;
    }
    else {
        state.mix = clamp(0.05, 0.95, state.mix + clamp(-0.4, 0.4, (kind.temp - outlet.node.temp)*0.03)*dt);
    }
}

export default parts_control;
