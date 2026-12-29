import make_rooms from './make_rooms.js';
import sim_rewire from './sim_rewire.js';

const START_TEMP = 6;

// A house with its pipes, cold and dry until it is switched on.
// `conditions` are the frost outside, the street's pressure, and whether air
// stays in the radiators as they fill.
function make_sim(plan, house, fixtures, conditions)
{
    const out = {
        house, fixtures,
        conditions: {outside: -15, street: 350, has_air: false, start_temp: START_TEMP, ...conditions},
        plan: null, net: null, state_by_uid: {}, groups: [], is_grouped: false,
        is_on: false, is_draining: false, time: 0,
        rooms: [], room_by_uid: {},
        household: {index: 0, is_using: false, used_for: 0, ready_for: 0, pause: 0},
        events: [], told_by_key: {}, faults: 0,
    };
    sim_reset_rooms(out);
    sim_rewire(out, plan);
    return out;
}

function sim_reset_rooms(sim)
{
    sim.rooms = make_rooms(sim.house, sim.conditions.start_temp);
    for (const room of sim.rooms) {
        sim.room_by_uid[room.uid] = room;
    }
}

export default make_sim;
