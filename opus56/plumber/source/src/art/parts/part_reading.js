import physics from '../../sim/physics.js';

const COLD = 8;
const LEVEL_TOP = 4.6;
const TOP_POWER = {boiler: physics.BOILER_TOP_POWER, wood_boiler: physics.WOOD_TOP_POWER, water_heater: physics.HEATER_TOP_POWER};

// What a part shows of itself just now: how high its fire burns, how warm it
// is, how far it is open. With no `sim` it is a new one on the shelf.
function part_reading(part, sim, stage)
{
    const state = sim ? sim.state_by_uid[part.uid] : null;
    const run = sim ? sim.net.run_by_uid[`${part.uid}:core`] : null;
    const is_wet = Boolean(run) && (run.filled_a + run.filled_b >= run.cells.length - 0.01);
    switch (part.kind) {
    case 'boiler':
    case 'wood_boiler':
        return boiler_reading(part, sim, state, run, is_wet);
    case 'water_heater':
        return {strength: state ? state.power/TOP_POWER.water_heater : 0, label: `${part.set.temp}°`};
    case 'radiator':
    case 'towel_rail':
        return radiator_reading(part, state, run);
    case 'pump':
        return {turn: (stage && stage.turn_by_uid[part.uid]) || 0.3, is_dry: Boolean(sim && sim.is_on && !is_wet)};
    case 'tank':
        return {share: store_share(sim, part)};
    case 'open_tank':
        return open_tank_reading(sim, part);
    case 'safety_valve':
        return {is_open: Boolean(sim) && sim.net.outlets.some(v => (v.part === part) && (v.flow > 0.003))};
    case 'air_vent':
        return {is_open: Boolean(sim) && is_vent_open(sim, part)};
    case 'gauge':
        return {pressure: gauge_pressure(sim, part)};
    case 'ball_valve':
        return {opening: lever_opening(part, stage)};
    case 'balancing_valve':
        return {opening: part.set.opening/100};
    case 'thermostatic_valve':
        return {opening: state ? state.opening : 1, set: part.set.temp};
    case 'pressure_reducer':
        return {set: part.set.pressure};
    case 'hot_tank':
        return hot_tank_reading(part, sim, run, is_wet);
    default:
        return {};
    }
}

function boiler_reading(part, sim, state, run, is_wet)
{
    const dial = (part.set.temp - 30)/60;
    if (!sim || !sim.is_on) {
        return {strength: 0, label: `${part.set.temp}°`, dial, mood: 'off'};
    }
    const temp = is_wet ? run.cells[0].temp : state.metal;
    let mood = 'ready';

    if (state.is_locked || state.is_boiling) {
        mood = 'locked';
    }
    else if (state.wait_reason) {
        mood = 'wait';
    }
    else if (state.is_lit) {
        mood = 'lit';
    }
    return {strength: state.power/TOP_POWER[part.kind], label: `${Math.round(temp)}°`, dial: (part.kind === 'boiler') ? dial : (temp - 10)/90, mood};
}

function radiator_reading(part, state, run)
{
    if (!run) {
        return {temps: new Array(part.sections || 8).fill(COLD), air: 0, is_burst: false};
    }
    const n = run.cells.length;
    const temps = run.cells.map((v, i) => ((i < run.filled_a) || (i >= n - run.filled_b)) ? v.temp : COLD);
    return {temps, air: state.air, is_burst: Boolean(state.is_burst)};
}

function store_share(sim, part)
{
    const store = sim && sim.net.stores.find(v => v.part === part);
    return (store && store.node.is_wet) ? Math.min(1, 0.08 + (store.volume || 0)/physics.TANK_LITRES*1.3) : 0;
}

function open_tank_reading(sim, part)
{
    const store = sim && sim.net.stores.find(v => v.part === part);
    if (!store || !store.node.is_wet) {
        return {share: 0, temp: COLD};
    }
    return {share: Math.max(0, Math.min(1, (store.node.head - store.node.lift)/LEVEL_TOP)), temp: store.node.temp};
}

function is_vent_open(sim, part)
{
    const vent = sim.net.vents.find(v => v.part === part);
    const is_ready = vent && vent.node.is_wet && sim.groups[vent.node.group];
    return Boolean(is_ready) && sim.net.runs.some(v => (v.kind === 'radiator') && (v.a.group === vent.node.group) && (sim.state_by_uid[v.part.uid].air > 0));
}

function gauge_pressure(sim, part)
{
    const item = sim && sim.net.gauges.find(v => v.part === part);
    return (item && item.node.is_wet) ? Math.max(0, item.node.head - item.node.lift) : 0;
}

function lever_opening(part, stage)
{
    const goal = part.set.is_open ? 1 : 0;
    const now = stage && stage.lever_by_uid[part.uid];
    return (now === undefined) || (now === null) ? goal : now;
}

function hot_tank_reading(part, sim, run, is_wet)
{
    const coil = sim ? sim.net.run_by_uid[`${part.uid}:coil`] : null;
    const is_coil_wet = Boolean(coil) && (coil.filled_a + coil.filled_b >= coil.cells.length - 0.01);
    return {layers: is_wet ? run.cells.map(v => v.temp) : null, coil: is_coil_wet ? coil.cells[1].temp : null, is_flipped: Boolean(part.is_flipped)};
}

export default part_reading;
