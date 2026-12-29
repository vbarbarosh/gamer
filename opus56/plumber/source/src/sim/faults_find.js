import burst_outlet_add from './burst_outlet_add.js';
import house_room_at from '../plan/house_room_at.js';
import part_kinds from '../parts/part_kinds.js';
import sim_tell from './sim_tell.js';

const OVER_SECONDS = 1.5;

// Looks for what goes wrong and tells it in words: open ends that pour, a
// safety valve that opened, parts under more pressure than they hold.
function faults_find(sim, dt)
{
    const net = sim.net;
    for (const outlet of net.outlets) {
        if (outlet.flow < 0.003) {
            continue;
        }
        const room = house_room_at(sim.house, outlet.node.x, outlet.node.y);
        if (outlet.kind === 'open_end') {
            sim_tell(sim, `open:${outlet.node.key}`, 'bad', `Water pours out of an open pipe: ${room ? room.name : 'outside'}`, outlet.node);
        }
        else if (outlet.kind === 'safety') {
            sim_tell(sim, `safety:${outlet.part.uid}`, 'bad', 'The safety valve opened: more than 3 bar', outlet.part);
        }
        if ((outlet.kind !== 'fixture') && room) {
            sim.room_by_uid[room.uid].water += outlet.flow*dt;
        }
    }
    for (const node of net.nodes) {
        for (const name of node.is_wet ? node.port_names : []) {
            const uid = name.slice(0, name.lastIndexOf('.'));
            const part = sim.fixtures.find(v => v.uid === uid) || sim.plan.parts.find(v => v.uid === uid);
            part_strain(sim, part, node, dt);
        }
    }
}

function part_strain(sim, part, node, dt)
{
    const kind = part_kinds[part.kind];
    const state = sim.state_by_uid[part.uid];
    const pressure = node.head - node.lift;
    if (!kind.limit || state.is_burst) {
        return;
    }
    if (pressure <= kind.limit) {
        state.over = Math.max(0, state.over - dt);
        return;
    }
    state.over += dt;
    if (state.over < OVER_SECONDS) {
        return;
    }
    state.is_burst = true;
    burst_outlet_add(sim.net, part);
    const bar = (pressure/100).toFixed(1);
    const what = (kind.form === 'fixture') ? `The hose of the ${kind.name.toLowerCase()}` : `The ${kind.name.toLowerCase()}`;
    sim_tell(sim, `burst:${part.uid}`, 'bad', `${what} burst at ${bar} bar`, node);
}

export default faults_find;
