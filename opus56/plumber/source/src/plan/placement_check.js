import ends_from_edge from '../helpers/ends_from_edge.js';
import house_has_node from './house_has_node.js';
import house_roof_y from './house_roof_y.js';
import node_edges from '../helpers/node_edges.js';
import part_body from './part_body.js';
import part_kinds from '../parts/part_kinds.js';
import plan_obstacles from './plan_obstacles.js';

const STAND_ALONE = ['street'];

// Why a part cannot stand where it is held, or null when it can. The plan is
// the one without the part.
function placement_check(plan, house, fixtures, part)
{
    const form = part_kinds[part.kind].form;
    if (form === 'block') {
        return block_check(plan, house, part);
    }
    if (!house_has_node(house, part.x, part.y)) {
        return 'Outside the house';
    }
    const obstacles = plan_obstacles(plan, fixtures);
    if (form === 'inline') {
        return inline_check(plan, obstacles, part);
    }
    return stub_check(plan, obstacles, part);
}

function block_check(plan, house, part)
{
    const body = part_body(part);
    const room = house.rooms.find(v => (body.x0 >= v.x0) && (body.x1 <= v.x1) && (body.y0 >= v.y0) && (body.y1 <= v.y1));
    if (!room) {
        return 'Needs to stand inside one room';
    }
    if ((room.kind === 'attic') && ((house_roof_y(house, body.x0) + 0.6 > body.y0) || (house_roof_y(house, body.x1) + 0.6 > body.y0))) {
        return 'The roof is in the way';
    }
    for (const other of [...plan.parts, ...house.fixtures]) {
        const kind = part_kinds[other.kind];
        if (kind.form === 'block' || kind.form === 'fixture') {
            if (bodies_meet(body, part_body(other), STAND_ALONE.includes(other.kind) ? 0 : 0.01)) {
                return `The ${kind.name.toLowerCase()} is in the way`;
            }
        }
        else if ((other.x > body.x0) && (other.x < body.x1) && (other.y > body.y0) && (other.y < body.y1)) {
            return `The ${kind.name.toLowerCase()} is in the way`;
        }
    }
    for (const edge of Object.keys(plan.pipe_by_edge)) {
        const ends = ends_from_edge(edge);
        const x = (ends.x + ends.x2)/2;
        const y = (ends.y + ends.y2)/2;
        if ((x > body.x0) && (x < body.x1) && (y > body.y0) && (y < body.y1)) {
            return 'A pipe is in the way';
        }
    }
    return null;
}

function bodies_meet(a, b, gap)
{
    return (a.x0 < b.x1 - gap) && (a.x1 > b.x0 + gap) && (a.y0 < b.y1 - gap) && (a.y1 > b.y0 + gap);
}

function inline_check(plan, obstacles, part)
{
    const edges = node_edges(plan, part.x, part.y);
    const is_level = Boolean(edges.left || edges.right);
    const is_upright = Boolean(edges.up || edges.down);
    if (obstacles.port_by_node[`${part.x},${part.y}`]) {
        return 'Too close: leave it a cell of pipe';
    }
    if (is_level && is_upright) {
        return 'Needs a straight piece of pipe';
    }
    if (is_node_inside_body(plan, part)) {
        return 'Another part is in the way';
    }
    if (plan.parts.some(v => (part_kinds[v.kind].form !== 'block') && (Math.abs(v.x - part.x) + Math.abs(v.y - part.y) < 2))) {
        return 'Too close to its neighbour';
    }
    return null;
}

function stub_check(plan, obstacles, part)
{
    const key = `${part.x},${part.y}`;
    const edges = node_edges(plan, part.x, part.y);
    const count = Object.keys(edges).length;
    if (count === 0) {
        return 'Hangs on a pipe: point at one';
    }
    if (obstacles.inline_by_node[key] || obstacles.stub_by_node[key]) {
        return 'Another part is in the way';
    }
    if (plan.bridge_by_node[key] || !part.dir) {
        return 'No free side here';
    }
    if ((part.kind === 'plug') && ((count > 1) || obstacles.port_by_node[key])) {
        return 'Closes the open end of a pipe: point at one';
    }
    if (plan.parts.some(v => (part_kinds[v.kind].form !== 'block') && (Math.abs(v.x - part.x) + Math.abs(v.y - part.y) < 2))) {
        return 'Too close to its neighbour';
    }
    return null;
}

function is_node_inside_body(plan, node)
{
    for (const part of plan.parts) {
        if (part_kinds[part.kind].form !== 'block') {
            continue;
        }
        const body = part_body(part);
        if ((node.x > body.x0) && (node.x < body.x1) && (node.y > body.y0) && (node.y < body.y1)) {
            return true;
        }
    }
    return false;
}

export default placement_check;
