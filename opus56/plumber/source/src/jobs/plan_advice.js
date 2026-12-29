import part_kinds from '../parts/part_kinds.js';
import part_ports from '../plan/part_ports.js';
import runs_reach from '../sim/runs_reach.js';

const BURNERS = ['boiler', 'wood_boiler'];
const WARMERS = ['radiator', 'towel_rail'];

// The next thing a plan still wants before it is worth turning on, looked
// for in the order one builds: the fire, the radiators, the pipes, the rest.
// `part` is what it asks to take from the shelf, `at` the place it speaks of.
function plan_advice(game)
{
    const {job, plan, sim} = game;
    const has_rooms = job.goals.some(v => v.kind === 'room') || (job.is_free && plan.parts.some(v => BURNERS.includes(v.kind)));
    const has_taps = job.goals.some(v => v.kind === 'tap');
    if (job.is_free && (plan.parts.length === 0) && (Object.keys(plan.pipe_by_edge).length === 0)) {
        return {tone: 'info', text: 'Take a part from the shelf, or draw a pipe from the street water, low on the left.'};
    }
    const found = (has_rooms && heating_advice(game)) || (has_taps && water_advice(game)) || loose_advice(sim, plan.parts) || end_advice(sim);
    if (found) {
        return found;
    }
    return job.is_free
        ? {tone: 'info', text: 'Turn it on whenever you like, and watch what the water does.'}
        : {tone: 'good', text: 'Everything is joined. Turn it on.'};
}

function heating_advice({job, plan, sim, house})
{
    const burner = plan.parts.find(v => BURNERS.includes(v.kind));
    const warmers = plan.parts.filter(v => WARMERS.includes(v.kind));
    if (!burner) {
        const is_gas = job.shelf.includes('boiler');
        return {tone: 'info', part: is_gas ? 'boiler' : 'wood_boiler', at: cellar_place(house), text: `Something has to heat the water: stand a ${is_gas ? 'boiler' : 'wood boiler'} on a floor.`};
    }
    for (const goal of job.goals.filter(v => v.kind === 'room')) {
        const room = house.rooms.find(v => v.uid === goal.room);
        if (!warmers.some(v => is_in_room(v, room))) {
            const kind = ((room.kind === 'bath') && job.shelf.includes('towel_rail')) ? 'towel_rail' : 'radiator';
            return {tone: 'info', part: kind, at: wall_place(room), text: `Hang a ${part_kinds[kind].name.toLowerCase()} in the ${room.name.toLowerCase()}.`};
        }
    }
    const loose = loose_advice(sim, [burner, ...warmers]);
    if (loose) {
        return loose;
    }
    const run = sim.net.run_by_uid[`${burner.uid}:core`];
    const dry = warmers.find(v => !is_on_loop(sim, run, sim.net.run_by_uid[`${v.uid}:core`]));
    const end = sim.net.outlets.find(v => v.kind === 'open_end');
    if (dry && end) {
        return {tone: 'info', at: end.node, text: 'A pipe ends open. Drag it on from its ring, to another pipe or to the boiler.'};
    }
    if (dry) {
        return {tone: 'info', text: 'Water has to go round: from the hot side of the boiler through each radiator and back to its return.'};
    }
    if ((burner.kind === 'boiler') && !plan.parts.some(v => v.kind === 'pump')) {
        return {tone: 'info', part: 'pump', text: 'Nothing moves the water yet: put a pump on a straight piece of pipe.'};
    }
    if (!plan.parts.some(v => (v.kind === 'tank') || (v.kind === 'open_tank'))) {
        return job.shelf.includes('tank')
            ? {tone: 'info', part: 'tank', text: 'Hot water takes more room than cold: join an expansion tank to any pipe of the heating.'}
            : {tone: 'info', part: 'open_tank', text: 'Hot water takes more room than cold: hang an open tank under the roof, at the top of the pipes.'};
    }
    return null;
}

function water_advice({job, plan, sim, house, fixtures})
{
    const street = fixtures.find(v => v.kind === 'street');
    if (port_loose(sim, street)) {
        return {tone: 'info', at: port_loose(sim, street), text: 'Begin at the street water, low on the left: drag a pipe from its ring.'};
    }
    const is_hot_wanted = job.goals.some(v => (v.kind === 'tap') && v.from);
    const has_hot = plan.parts.some(v => (v.kind === 'water_heater') || (v.kind === 'hot_tank'));
    if (is_hot_wanted && !has_hot) {
        return job.shelf.includes('hot_tank')
            ? {tone: 'info', part: 'hot_tank', at: cellar_place(house), text: 'Somebody wants it warm: stand a hot-water tank by the boiler.'}
            : {tone: 'info', part: 'water_heater', at: cellar_place(house), text: 'Somebody wants it warm: hang a water heater.'};
    }
    const reached = runs_reach(sim.net.node_by_key[port_key(part_ports(street)[0])], null);
    for (const goal of job.goals.filter(v => v.kind === 'tap')) {
        const fixture = fixtures.find(v => v.uid === goal.fixture);
        const {name} = part_kinds[fixture.kind];
        for (const port of part_ports(fixture)) {
            const node = sim.net.node_by_key[port_key(port)];
            const is_needed = (port.name === 'cold') || goal.from;
            if (is_needed && (node.pipes === 0)) {
                return {tone: 'info', at: port, text: `${name}: the ${port.name} side has no pipe yet.`};
            }
            if (is_needed && !reached.has(node)) {
                return {tone: 'info', at: port, text: `${name}: its ${port.name} pipe does not reach the street water yet.`};
            }
        }
    }
    return null;
}

// The first of the parts that has a ring without a pipe.
function loose_advice(sim, parts)
{
    const part = parts.find(v => port_loose(sim, v));
    if (!part) {
        return null;
    }
    const port = port_loose(sim, part);
    const name = part_kinds[part.kind].name.toLowerCase();
    return {tone: 'info', at: port, text: WARMERS.includes(part.kind) ? `A ${name} has a free end. Drag a pipe from its ring.` : `Join the ${name}: ${port.label.toLowerCase()}. Drag a pipe from its ring.`};
}

function end_advice(sim)
{
    const end = sim.net.outlets.find(v => v.kind === 'open_end');
    return end ? {tone: 'bad', at: end.node, text: 'An open end will pour water: join it to something, or close it.'} : null;
}

// Where a radiator goes in a room: under its first window.
function wall_place({x0, x1, y1, windows})
{
    const window = (windows || [])[0];
    return {x: window ? window.x + window.w/2 : (x0 + x1)/2, y: y1 - 4};
}

function cellar_place(house)
{
    const {x0, x1, y1} = house.rooms.find(v => v.kind === 'cellar');
    return {x: (x0*2 + x1)/3, y: y1 - 4};
}

function port_key(port)
{
    return `${port.x},${port.y}`;
}

function port_loose(sim, part)
{
    return part_ports(part).find(v => sim.net.node_by_key[port_key(v)].pipes === 0) || null;
}

function is_in_room(part, room)
{
    return (part.x >= room.x0) && (part.x < room.x1) && (part.y >= room.y0) && (part.y < room.y1);
}

// Whether water can go from the hot side of the fire through a radiator and
// back to the cold side.
function is_on_loop(sim, fire, warmer)
{
    const from_supply = runs_reach(fire.b, new Set([fire, warmer]));
    const from_return = runs_reach(fire.a, new Set([fire, warmer]));
    return (from_supply.has(warmer.a) && from_return.has(warmer.b)) || (from_supply.has(warmer.b) && from_return.has(warmer.a));
}

export default plan_advice;
