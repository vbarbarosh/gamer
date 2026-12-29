import edge_from_nodes from '../helpers/edge_from_nodes.js';
import part_body from '../plan/part_body.js';
import part_kinds from '../parts/part_kinds.js';

const PIPE_REACH = 0.44;
const SMALL_REACH = 0.85;
const ROUND = [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]];

// What lies under a place of the house: a valve or a vent first, then a big
// part, a pipe, a fixture. Null where there is nothing, not even as near as
// `reach`.
function thing_at(game, x, y, reach)
{
    for (const [dx, dy] of (reach > 0) ? ROUND : [ROUND[0]]) {
        const thing = thing_under(game, x + dx*reach, y + dy*reach);
        if (thing) {
            return thing;
        }
    }
    return null;
}

function thing_under(game, x, y)
{
    const small = small_part_at(game.plan.parts, x, y);
    if (small) {
        return {kind: 'part', uid: small.uid};
    }
    const block = game.plan.parts.find(v => (part_kinds[v.kind].form === 'block') && is_in_body(v, x, y));
    if (block) {
        return {kind: 'part', uid: block.uid};
    }
    const edge = edge_at(game.plan, x, y);
    if (edge) {
        return {kind: 'pipe', edge};
    }
    const fixture = game.fixtures.find(v => (v.kind !== 'street') && is_in_body(v, x, y));
    return fixture ? {kind: 'part', uid: fixture.uid, is_fixture: true} : null;
}

function small_part_at(parts, x, y)
{
    let nearest = null;
    let nearest_far = SMALL_REACH;

    for (const part of parts) {
        const form = part_kinds[part.kind].form;
        if (form === 'block') {
            continue;
        }
        const way = (form === 'stub') ? {up: [0, -0.9], down: [0, 0.9], left: [-0.9, 0], right: [0.9, 0]}[part.dir || 'up'] : [0, 0];
        const far = Math.hypot(part.x + way[0] - x, part.y + way[1] - y);
        if (far < nearest_far) {
            nearest = part;
            nearest_far = far;
        }
    }
    return nearest;
}

function is_in_body(part, x, y)
{
    const body = part_body(part);
    return (x >= body.x0) && (x <= body.x1) && (y >= body.y0) && (y <= body.y1);
}

function edge_at(plan, x, y)
{
    const left = Math.floor(x);
    const top = Math.floor(y);
    const candidates = [
        {edge: edge_from_nodes(left, Math.round(y), left + 1, Math.round(y)), far: Math.abs(y - Math.round(y))},
        {edge: edge_from_nodes(Math.round(x), top, Math.round(x), top + 1), far: Math.abs(x - Math.round(x))},
    ];
    candidates.sort((a, b) => a.far - b.far);
    const found = candidates.find(v => (v.far <= PIPE_REACH) && (plan.pipe_by_edge[v.edge] !== undefined));
    return found ? found.edge : null;
}

export default thing_at;
