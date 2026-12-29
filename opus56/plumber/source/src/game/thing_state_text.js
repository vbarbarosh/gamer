import part_kinds from '../parts/part_kinds.js';

// How a part or a pipe does just now, in a few words; empty while the system
// is off.
function thing_state_text(game, thing)
{
    const {sim, plan, fixtures} = game;
    if (!sim.is_on || !thing) {
        return '';
    }
    if (thing.kind === 'pipe') {
        const run = sim.net.run_by_edge[thing.edge];
        return run ? run_text(run) : '';
    }
    const part = plan.parts.find(v => v.uid === thing.uid) || fixtures.find(v => v.uid === thing.uid);
    return part ? part_text(sim, part) : '';
}

function run_text(run)
{
    if (run.filled_a + run.filled_b < run.cells.length) {
        return 'Still dry';
    }
    const temp = run.cells.reduce((sum, v) => sum + v.temp, 0)/run.cells.length;
    const bar = ((run.a.head - run.a.lift) + (run.b.head - run.b.lift))/200;
    return `${Math.round(temp)}°, ${(Math.abs(run.flow)*60).toFixed(1)} l/min, ${Math.max(0, bar).toFixed(1)} bar`;
}

function part_text(sim, part)
{
    const state = sim.state_by_uid[part.uid];
    const run = sim.net.run_by_uid[`${part.uid}:core`];
    if (state.is_burst) {
        return 'Broken: the pressure was too high';
    }
    switch (part.kind) {
    case 'boiler':
    case 'wood_boiler':
        return burner_text(state, run);
    case 'water_heater':
        return state.is_lit ? `Burns with ${Math.round(state.power)} kW` : 'Waits for an open hot tap';
    case 'radiator':
    case 'towel_rail':
        return radiator_text(state, run);
    case 'pump':
        return `Moves ${(Math.abs(run.flow)*60).toFixed(1)} l/min`;
    case 'thermostatic_valve':
        return `${Math.round(state.opening*100)} % open`;
    case 'tank':
    case 'open_tank': {
        const {node} = sim.net.stores.find(v => v.part === part);
        return node.is_wet ? `${Math.max(0, (node.head - node.lift)/100).toFixed(1)} bar` : 'Still dry';
    }
    case 'gauge': {
        const {node} = sim.net.gauges.find(v => v.part === part);
        return node.is_wet ? `${Math.max(0, (node.head - node.lift)/100).toFixed(2)} bar` : 'Still dry';
    }
    case 'hot_tank':
        return `${Math.round(run.cells[run.cells.length - 1].temp)}° at the top, ${Math.round(run.cells[0].temp)}° at the bottom`;
    case 'street':
        return `${sim.conditions.street/100} bar, ${(sim.net.sources.find(v => v.part === part).flow*60).toFixed(1)} l/min`;
    default:
        return other_text(part, state, run);
    }
}

function burner_text(state, run)
{
    if (state.is_locked) {
        return 'Too hot: it waits till it has cooled down';
    }
    if (state.wait_reason) {
        return state.wait_reason;
    }
    return `${Math.round(run.cells[0].temp)}°, burns with ${Math.round(state.power)} kW`;
}

function radiator_text(state, run)
{
    if (run.filled_a + run.filled_b < run.cells.length) {
        return 'Still dry';
    }
    const n = run.cells.length;
    const [first, last] = (run.flow >= 0) ? [run.cells[0], run.cells[n - 1]] : [run.cells[n - 1], run.cells[0]];
    const air = (state.air > 0.02) ? `, ${Math.round(state.air*100)} % air` : '';
    return `Gives ${Math.max(0, state.power).toFixed(1)} kW: ${Math.round(first.temp)}° in, ${Math.round(last.temp)}° out${air}`;
}

function other_text(part, state, run)
{
    if (part_kinds[part.kind].form === 'fixture') {
        const temp = (part_kinds[part.kind].ports.length > 1) ? `, ${Math.round(state.temp)}°` : '';
        return state.is_open ? `${state.flow.toFixed(1)} l/min${temp}` : 'Closed';
    }
    return run ? run_text(run) : '';
}

export default thing_state_text;
