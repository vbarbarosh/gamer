import part_ports from '../../plan/part_ports.js';

// Every place that waits for a pipe: the ports with none on them, and the
// ends of the pipes that lead nowhere.
function rings_find(game, shape)
{
    const out = [];
    for (const part of [...game.plan.parts, ...game.fixtures]) {
        for (const port of part_ports(part)) {
            const node = game.sim.net.node_by_key[`${port.x},${port.y}`];
            if (node && (node.pipes === 0)) {
                out.push({x: port.x, y: port.y, tone: port.tone, is_end: false});
            }
        }
    }
    for (const end of shape.open_ends) {
        out.push({x: end.x, y: end.y, tone: 'end', is_end: true});
    }
    return out;
}

export default rings_find;
