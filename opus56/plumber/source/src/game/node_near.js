import part_ports from '../plan/part_ports.js';

const LEAST_REACH = 0.95;

// The place a pipe would start or end at: a port or an open end that is
// near, else the nearest crossing of the grid. A finger has a longer `reach`
// than a mouse.
function node_near(game, x, y, reach)
{
    const ports = [...game.plan.parts, ...game.fixtures].flatMap(v => part_ports(v));
    const ends = game.sim.net.outlets.filter(v => v.kind === 'open_end').map(v => v.node);
    let nearest = null;
    let nearest_far = Math.max(LEAST_REACH, reach);

    for (const place of [...ports, ...ends]) {
        const far = Math.hypot(place.x - x, place.y - y);
        if (far < nearest_far) {
            nearest = {x: place.x, y: place.y};
            nearest_far = far;
        }
    }
    return nearest || {x: Math.round(x), y: Math.round(y)};
}

export default node_near;
