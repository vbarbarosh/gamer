import format_temp from '../helpers/format_temp.js';
import part_kinds from '../parts/part_kinds.js';
import plan_advice from './plan_advice.js';

const FRESH_SECONDS = 6;
const STILL_SECONDS = 9;
const HOT_WATER_SECONDS = 8;
const A_BIT_TOO_WARM = 0.3;
const NEARLY_WARM = 0.4;
const NEARLY_WARM_SECONDS = 25;
const FIRST_WARMTH = 2.5;
const LONG_COLD_SECONDS = 32;

// What the running house has to say: first what goes wrong, then what is
// still short of its goal and why.
function running_advice(game)
{
    const {sim, progress, job} = game;
    const event = sim.events.findLast(v => (v.tone === 'bad') && (sim.time - v.time < FRESH_SECONDS));
    if (event) {
        return {tone: 'bad', text: `${event.text}.`};
    }
    const found = damage_advice(sim, job) || fire_advice(sim) || air_advice(sim);
    if (found) {
        return found;
    }
    if (progress.is_done) {
        return {tone: 'good', text: 'Everything runs as it should.'};
    }
    const lacking = job.is_free ? null : plan_advice(game);
    if (lacking && (lacking.tone !== 'good')) {
        return lacking;
    }
    for (const item of progress.items) {
        const advice = item.is_passed || !item.check ? null : ((item.goal.kind === 'tap') ? tap_advice(item) : room_advice(sim, item));
        if (advice) {
            return advice;
        }
    }
    if (job.is_free) {
        const good = sim.events[sim.events.length - 1];
        return good ? {tone: good.tone, text: `${good.text}.`} : null;
    }
    return {tone: 'info', text: progress.items.some(v => v.goal.kind === 'room') ? 'The house is getting warm.' : 'The household turns its taps, one after another.'};
}

function damage_advice(sim, job)
{
    const burst = [...sim.plan.parts, ...sim.fixtures].find(v => sim.state_by_uid[v.uid].is_burst);
    if (burst) {
        return {tone: 'bad', text: `The ${part_kinds[burst.kind].name.toLowerCase()} burst: ${burst_reason(sim, job, burst)}`};
    }
    if (sim.net.outlets.some(v => (v.kind === 'open_end') && (v.flow > 0.003))) {
        return {tone: 'bad', text: 'Water pours out of an open pipe. Join its end to something, or close it.'};
    }
    return null;
}

// What broke a part, and what would have kept it whole.
function burst_reason(sim, job, part)
{
    if (part_kinds[part.kind].system === 'heat') {
        const tank = (job.shelf.includes('open_tank') && !job.shelf.includes('tank')) ? 'open' : 'expansion';
        return `warm water had no room to grow. Turn it off and join an ${tank} tank.`;
    }
    if (sim.conditions.street > part_kinds[part.kind].limit) {
        return 'the street pushes too hard. Turn it off and put a pressure reducer behind the meter.';
    }
    return 'warm water had no room to grow. Turn it off and hang a safety valve by it.';
}

function fire_advice(sim)
{
    for (const run of sim.net.runs) {
        const state = run.part ? sim.state_by_uid[run.part.uid] : null;
        if ((run.kind !== 'boiler') && (run.kind !== 'wood_boiler')) {
            continue;
        }
        if (state.is_locked || state.is_boiling) {
            return {tone: 'bad', text: 'The boiler is too hot: water has to run through it and carry the heat away.'};
        }
        if (state.wait_reason === 'Filling with water') {
            return {tone: 'info', text: 'The pipes fill with water. The boiler waits for them.'};
        }
        if (state.wait_reason) {
            return {tone: 'bad', text: `The boiler waits. ${state.wait_reason}.`};
        }
    }
    return null;
}

function air_advice(sim)
{
    const run = sim.net.runs.find(v => (v.kind === 'radiator') && (sim.state_by_uid[v.part.uid].air > 0.02) && !sim.state_by_uid[v.part.uid].is_bleeding);
    if (!run || (sim.time < 8)) {
        return null;
    }
    const has_vent = sim.net.vents.some(v => v.node.group === run.a.group);
    return has_vent ? null : {tone: 'info', text: `Air keeps the radiator in the ${run.cells[0].room.name.toLowerCase()} half cold. Click it to let the air out.`};
}

function tap_advice(item)
{
    const {check, goal} = item;
    if (!check.is_open || (item.missed < 1.5)) {
        return null;
    }
    if (!check.is_enough) {
        const flow = check.flow.toFixed(1);
        return {tone: 'bad', text: `${check.name}: ${flow} of ${goal.need} l/min. A thicker pipe loses less on its way.`};
    }
    if (item.missed < HOT_WATER_SECONDS) {
        return {tone: 'info', text: `${check.name}: ${Math.round(check.temp)}°. The hot water is on its way.`};
    }
    if (check.temp < goal.from) {
        return {tone: 'bad', text: `${check.name}: only ${Math.round(check.temp)}°. Too little hot water gets there.`};
    }
    return {tone: 'bad', text: `${check.name}: ${Math.round(check.temp)}°, too hot. Cold water has to reach its blue ring.`};
}

function room_advice(sim, item)
{
    const {check, goal} = item;
    const {room} = sim.room_by_uid[goal.room];
    if (check.is_hot && (check.temp > goal.to + A_BIT_TOO_WARM)) {
        return {tone: 'bad', text: `${room.name}: ${format_temp(check.temp)}, too warm. Let less hot water into its radiator.`};
    }
    const patience = (goal.from - check.temp < NEARLY_WARM) ? NEARLY_WARM_SECONDS : STILL_SECONDS;
    if (check.is_warm || (sim.time - item.still_from < patience)) {
        return null;
    }
    if (check.temp > sim.conditions.start_temp + FIRST_WARMTH) {
        return {tone: 'bad', text: `${room.name} stays at ${format_temp(check.temp)}. It wants more sections, or more hot water.`};
    }
    return (sim.time > LONG_COLD_SECONDS) ? {tone: 'bad', text: `${room.name} stays cold. No hot water gets to its radiator.`} : null;
}

export default running_advice;
