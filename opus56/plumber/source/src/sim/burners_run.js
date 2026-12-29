import clamp from '@vbarbarosh/node-helpers/src/clamp';
import physics from './physics.js';
import sim_tell from './sim_tell.js';

const LEAST_POWER = 2.5;
const METAL_TOP = 110;
const METAL_COLD = 62;
const FLOOD_TOP = 1.4;

// Lights and tends the fires: a boiler waits till its pipes are full and
// under pressure, burns as much as the water carries away, and goes out when
// its iron gets too hot. A water heater burns while a hot tap is open.
function burners_run(sim, dt)
{
    for (const run of sim.net.runs) {
        if (run.kind === 'boiler') {
            gas_boiler_run(sim, run, dt);
        }
        else if (run.kind === 'wood_boiler') {
            wood_boiler_run(sim, run, dt);
        }
        else if (run.kind === 'water_heater') {
            water_heater_run(sim, run, dt);
        }
    }
}

function boiler_wait_reason(sim, run)
{
    const group = sim.groups[run.a.group];
    const pressure = run.a.head - run.a.lift;
    const room = sim.room_by_uid[run.cells[0].room.uid];
    if (room.water/room.w > FLOOD_TOP) {
        return 'Under water';
    }
    if ((run.filled_a + run.filled_b < run.cells.length) || group.is_filling) {
        return 'Filling with water';
    }
    if (pressure < ((group.ceiling === -Infinity) ? physics.BOILER_MIN_PRESSURE : physics.OPEN_MIN_PRESSURE)) {
        return 'Too little pressure';
    }
    return null;
}

function gas_boiler_run(sim, run, dt)
{
    const state = sim.state_by_uid[run.part.uid];
    const cell = run.cells[0];
    const set_temp = run.part.set.temp;
    const flow = Math.abs(run.flow);
    const back_temp = (run.flow >= 0) ? run.a.temp : run.b.temp;
    let wanted = 0;

    state.wait_reason = boiler_wait_reason(sim, run);
    if (state.is_locked && (state.metal < METAL_COLD)) {
        state.is_locked = false;
    }
    if (!state.wait_reason && !state.is_locked) {
        wanted = flow*physics.HEAT_OF_LITRE*(set_temp - back_temp) + cell.volume*physics.HEAT_OF_LITRE*(set_temp - cell.temp)/4;
        wanted = clamp(0, physics.BOILER_TOP_POWER, wanted);
        if (wanted < LEAST_POWER) {
            const is_warm_enough = cell.temp > set_temp + (state.is_lit ? 2 : -4);
            wanted = is_warm_enough ? 0 : LEAST_POWER;
        }
    }
    state.power += (wanted - state.power)*Math.min(1, dt*2);
    if ((wanted > 0) && !state.is_lit) {
        sim_tell(sim, `${run.part.uid}:lit`, 'good', 'The burner is lit', run.part);
    }
    state.is_lit = (wanted > 0);
    if (state.is_lit && (state.metal > METAL_TOP)) {
        state.is_locked = true;
        state.is_lit = false;
        state.power = 0;
        sim_tell(sim, `${run.part.uid}:hot`, 'bad', 'The boiler overheated and went out: no water runs through it', run.part);
    }
    if (state.wait_reason === 'Too little pressure' && (sim.time > 6)) {
        sim_tell(sim, `${run.part.uid}:low`, 'bad', 'The boiler is out: too little pressure, water is getting lost', run.part);
    }
}

function wood_boiler_run(sim, run, dt)
{
    const state = sim.state_by_uid[run.part.uid];
    const cell = run.cells[0];
    state.wait_reason = boiler_wait_reason(sim, run);
    if (!state.wait_reason && !state.is_lit) {
        state.is_lit = true;
        sim_tell(sim, `${run.part.uid}:lit`, 'good', 'The wood is on fire', run.part);
    }
    if (state.wait_reason === 'Under water') {
        state.is_lit = false;
    }

    // Its door lets less air in as the water gets hot, but never none.
    const draught = clamp(0.15, 1, (run.part.set.temp + 10 - cell.temp)/14);
    const wanted = state.is_lit ? physics.WOOD_TOP_POWER*draught : 0;
    state.power += (wanted - state.power)*Math.min(1, dt*0.35);
    state.is_boiling = (cell.temp > 99.5);
    if (state.is_boiling) {
        cell.temp = Math.min(cell.temp, 102);
        state.metal = Math.min(state.metal, 135);
        run.b.growth += 0.03*dt;
        sim_tell(sim, `${run.part.uid}:boil`, 'bad', 'The wood boiler is boiling: the water does not carry its heat away', run.part);
    }
}

function water_heater_run(sim, run, dt)
{
    const state = sim.state_by_uid[run.part.uid];
    const flow = Math.max(run.flow, 0);
    const is_lit = (flow > (state.is_lit ? 0.02 : 0.03));
    const wanted = is_lit ? clamp(0, physics.HEATER_TOP_POWER, flow*physics.HEAT_OF_LITRE*(run.part.set.temp - run.a.temp)) : 0;
    if (is_lit && !state.is_lit) {
        sim_tell(sim, `${run.part.uid}:lit`, 'good', 'The water heater lit up', run.part);
    }
    state.is_lit = is_lit;
    state.power += (wanted - state.power)*Math.min(1, dt*2.5);
}

export default burners_run;
