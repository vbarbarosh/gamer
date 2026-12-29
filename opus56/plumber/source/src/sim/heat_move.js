import clamp from '@vbarbarosh/node-helpers/src/clamp';
import physics from './physics.js';

const MOST_STEPS = 60;
const METAL_HOLDS = 2;
const COIL_CARRY = 1.8;

// Carries the heat along with the water: every cell takes the temperature of
// the one before it, as much of it as flowed in; what meets at a node is
// mixed. On the way boilers put heat in, radiators and pipes give it off.
function heat_move(sim, dt)
{
    const net = sim.net;
    const runs = net.runs.filter(v => v.is_live);
    let fastest = 0;

    for (const run of runs) {
        for (const cell of run.cells) {
            fastest = Math.max(fastest, Math.abs(run.flow)/cell.volume);
        }
    }
    const steps = clamp(1, MOST_STEPS, Math.ceil(dt*fastest/0.7));
    for (const room of sim.rooms) {
        room.gain = 0;
    }
    for (let i = 0; i < steps; ++i) {
        nodes_mix(net, runs);
        for (const run of runs) {
            run_carry(run, dt/steps);
        }
        for (const run of net.runs) {
            run_exchange(sim, run, dt/steps);
        }
    }
    pipes_cool(sim, dt);
    growth_find(net);
}

function nodes_mix(net, runs)
{
    for (const node of net.nodes) {
        node.sum = 0;
        node.sum_heat = 0;
    }
    for (const source of net.sources) {
        source.node.sum += source.flow;
        source.node.sum_heat += source.flow*source.temp;
    }
    for (const run of runs) {
        const node = (run.flow > 0) ? run.b : run.a;
        const last = run.cells[(run.flow > 0) ? run.cells.length - 1 : 0];
        const flow = Math.abs(run.flow);
        node.sum += flow;
        node.sum_heat += flow*last.temp;
    }
    for (const node of net.nodes) {
        if (node.sum > 0.0000001) {
            node.temp = node.sum_heat/node.sum;
        }
    }
}

function run_carry(run, dt)
{
    const cells = run.cells;
    const moved = Math.abs(run.flow)*dt;
    if (moved === 0) {
        return;
    }
    if (run.flow > 0) {
        for (let i = cells.length - 1; i > 0; --i) {
            cells[i].temp += (cells[i - 1].temp - cells[i].temp)*(1 - Math.exp(-moved/cells[i].volume));
        }
        cells[0].temp += (run.a.temp - cells[0].temp)*(1 - Math.exp(-moved/cells[0].volume));
        return;
    }
    const end = cells.length - 1;
    for (let i = 0; i < end; ++i) {
        cells[i].temp += (cells[i + 1].temp - cells[i].temp)*(1 - Math.exp(-moved/cells[i].volume));
    }
    cells[end].temp += (run.b.temp - cells[end].temp)*(1 - Math.exp(-moved/cells[end].volume));
}

function run_exchange(sim, run, dt)
{
    switch (run.kind) {
    case 'radiator':
        if (run.filled_a + run.filled_b >= run.cells.length) {
            radiator_exchange(sim, run, dt);
        }
        break;
    case 'boiler':
    case 'wood_boiler':
        boiler_exchange(sim, run, dt);
        break;
    case 'water_heater': {
        const state = sim.state_by_uid[run.part.uid];
        run.cells[0].temp += state.power*dt/(physics.HEAT_OF_LITRE*run.cells[0].volume);
        break;
    }
    case 'hot_tank':
        if (run.role === 'coil') {
            tank_exchange(sim, run, dt);
        }
        break;
    default:
    }
}

function radiator_exchange(sim, run, dt)
{
    const state = sim.state_by_uid[run.part.uid];
    const room = sim.room_by_uid[run.cells[0].room.uid];
    let power = 0;

    for (const cell of run.cells) {
        const over = cell.temp - room.temp;
        const heat = Math.sign(over)*physics.SECTION_POWER*(Math.abs(over)/50)**1.3*(1 - state.air);
        cell.temp -= heat*dt/(physics.HEAT_OF_LITRE*cell.volume);
        power += heat;
    }
    state.power = power;
    room.gain += power*dt;
}

// The fire heats the iron, the water takes the heat off it: with no flow it
// takes little, and the iron burns.
function boiler_exchange(sim, run, dt)
{
    const state = sim.state_by_uid[run.part.uid];
    const cell = run.cells[0];
    const is_full = (run.filled_a + run.filled_b >= run.cells.length);
    const carry = is_full ? 0.1 + 4*Math.abs(run.flow)/0.2 : 0.02;
    const water_holds = physics.HEAT_OF_LITRE*cell.volume;
    state.metal += (state.power - 0.004*(state.metal - 10))*dt/METAL_HOLDS;
    const heat = heat_crossed(state.metal, METAL_HOLDS, cell.temp, water_holds, carry, dt);
    state.metal -= heat/METAL_HOLDS;
    cell.temp += heat/water_holds;
}

// The heat that crosses from one body to another in a while, in kJ, by what
// each of them holds for a degree and how fast it crosses. However long the
// while, they only come level and never swing past each other.
function heat_crossed(temp, holds, other_temp, other_holds, carry, dt)
{
    const ease = 1/holds + 1/other_holds;
    return (temp - other_temp)/ease*(1 - Math.exp(-carry*ease*dt));
}

function tank_exchange(sim, coil, dt)
{
    const tank = sim.net.run_by_uid[`${coil.part.uid}:core`];
    const cells = tank.cells;
    if (tank.filled_a + tank.filled_b < cells.length) {
        return;
    }

    // The coil winds down the lower three quarters of the tank.
    for (let i = 0, end = coil.cells.length; i < end; ++i) {
        const winding = coil.cells[i];
        const layer = cells[end - 1 - i];
        const winding_holds = physics.HEAT_OF_LITRE*winding.volume;
        const layer_holds = physics.HEAT_OF_LITRE*layer.volume;
        const heat = heat_crossed(winding.temp, winding_holds, layer.temp, layer_holds, COIL_CARRY/end, dt);
        winding.temp -= heat/winding_holds;
        layer.temp += heat/layer_holds;
    }

    // Hot water rises in the tank till the hottest is on top.
    for (let i = 0, end = cells.length - 1; i < end; ++i) {
        const over = cells[i].temp - cells[i + 1].temp;
        if (over > 0) {
            const share = Math.min(0.5, dt*0.8);
            cells[i].temp -= over*share;
            cells[i + 1].temp += over*share;
        }
    }
}

function pipes_cool(sim, dt)
{
    for (const run of sim.net.runs) {
        if (run.kind !== 'pipe') {
            continue;
        }
        for (const cell of run.cells) {
            if (cell.room) {
                const room = sim.room_by_uid[cell.room.uid];
                const heat = cell.loss*(cell.temp - room.temp);
                cell.temp -= heat*dt/(physics.HEAT_OF_LITRE*cell.volume);
                room.gain += heat*dt;
            }
        }
    }
}

// How much more room the water takes than a moment ago, for the next round
// of the flows.
function growth_find(net)
{
    for (const node of net.nodes) {
        node.growth = 0;
    }
    for (const run of net.runs) {
        let growth = 0;

        for (const cell of run.cells) {
            const size = 0.0000178*Math.abs(cell.temp - 4)**1.7;
            if (run.is_live && (cell.size !== undefined)) {
                growth += (size - cell.size)*cell.volume*physics.GROWTH_SCALE;
            }
            cell.size = size;
        }
        run.a.growth += growth/2;
        run.b.growth += growth/2;
    }
}

export default heat_move;
