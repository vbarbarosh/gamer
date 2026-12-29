import clamp from '@vbarbarosh/node-helpers/src/clamp';
import music_mood from '../music/music_mood.js';
import physics from '../../sim/physics.js';

const TAP_FULL = 0.22;
const LEAK_FULL = 0.3;
const PUMP_PITCH = 0.19;
const COLD_WIND = 0.8;
const WARM_WIND = 0.25;

// How loud every voice of the house is now, 0 to 1, where it comes from and
// how high it is. A house that is off has only the wind round it, and for a
// while the water that runs out.
function house_levels(game)
{
    const {sim} = game;
    const out = {wind: {level: COLD_WIND + (WARM_WIND - COLD_WIND)*music_mood(game).warmth}};
    if (!sim.is_on && !sim.is_draining) {
        return out;
    }
    filling_add(out, sim);
    for (const outlet of sim.net.outlets) {
        const x = outlet.node.x;
        if (outlet.kind !== 'fixture') {
            voice_add(out, 'leak', outlet.flow/LEAK_FULL, x);
            voice_add(out, 'jet', outlet.flow/LEAK_FULL, x);
        }
        else if (outlet.part.kind === 'shower') {
            voice_add(out, 'shower', outlet.flow/TAP_FULL, x);
            voice_add(out, 'tap', outlet.flow/TAP_FULL*0.4, x);
        }
        else {
            voice_add(out, 'tap', outlet.flow/TAP_FULL, x);
        }
    }
    for (const run of sim.net.runs.filter(v => v.part)) {
        part_add(out, run, sim.state_by_uid[run.part.uid]);
    }
    return out;
}

// Water that rises in the pipes sounds higher and higher, as in a bottle
// that fills up; running out it goes the other way.
function filling_add(levels, sim)
{
    let all = 0;
    let full = 0;

    for (const run of sim.net.runs) {
        all += run.cells.length;
        full += run.filled_a + run.filled_b;
    }
    const is_moving = sim.is_draining || sim.groups.some(v => v.is_filling);
    if (is_moving && (full > 0) && (full < all)) {
        levels.filling = {level: 1, pitch: 0.7 + 0.9*full/all};
    }
}

function part_add(levels, run, state)
{
    const x = (run.a.x + run.b.x)/2;
    switch (run.kind) {
    case 'boiler':
        voice_add(levels, 'gas_fire', Math.sqrt(state.power/physics.BOILER_TOP_POWER), x);
        break;
    case 'water_heater':
        voice_add(levels, 'gas_fire', 0.8*Math.sqrt(state.power/physics.HEATER_TOP_POWER), x);
        break;
    case 'wood_boiler':
        voice_add(levels, 'wood_fire', Math.sqrt(state.power/physics.WOOD_TOP_POWER), x);
        voice_add(levels, 'boiling', state.is_boiling ? 1 : 0, x);
        break;
    case 'pump':
        voice_add(levels, 'pump', (Math.abs(run.flow) > 0.001) ? 0.6 + 0.2*run.part.set.speed : 0, x);
        levels.pump.pitch = PUMP_PITCH*(1 + 0.12*run.part.set.speed);
        break;
    case 'radiator':
        voice_add(levels, 'air', state.is_bleeding ? 1 : 0, x);
        break;
    default:
    }
}

// Two of a kind are one voice, louder, that comes from between them.
function voice_add(levels, name, level, x)
{
    const before = levels[name] || {level: 0, x};
    const sum = before.level + level;
    levels[name] = {...before, level: clamp(0, 1, sum), x: (sum > 0) ? (before.x*before.level + x*level)/sum : x};
}

export default house_levels;
