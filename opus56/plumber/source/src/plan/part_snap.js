import clamp from '@vbarbarosh/node-helpers/src/clamp';
import node_edges from '../helpers/node_edges.js';
import part_body from './part_body.js';
import part_kinds from '../parts/part_kinds.js';
import steps from '../helpers/steps.js';

const STUB_DIRS = ['up', 'right', 'left', 'down'];
const SILL = 2;

// Puts a part held at a place of the house where such a part belongs: a
// boiler on the floor, a radiator at its height over it, a valve on the
// nearest pipe, along it, a vent on its free side.
function part_snap(plan, house, part, x, y)
{
    const kind = part_kinds[part.kind];
    if (kind.form === 'block') {
        return block_snap(house, part, kind, x, y);
    }
    const node = pipe_node_near(plan, x, y);
    const at = node || {x: Math.round(x), y: Math.round(y)};
    const edges = node_edges(plan, at.x, at.y);
    if (kind.form === 'inline') {
        const axis = (edges.up || edges.down) ? 'v' : 'h';
        return {...part, x: at.x, y: at.y, axis: (Object.keys(edges).length > 0) ? axis : (part.axis || 'h')};
    }
    return {...part, x: at.x, y: at.y, dir: stub_dir(part, edges)};
}

function block_snap(house, part, kind, x, y)
{
    const body = part_body({...part, x: 0, y: 0});
    const room = room_near(house, x, y);
    const left = clamp(room.x0, Math.max(room.x0, room.x1 - body.w), Math.round(x - body.w/2));
    let top = clamp(room.y0, room.y1 - body.h, Math.round(y - body.h/2));

    if (kind.stand === 'floor') {
        top = room.y1 - body.h;
    }
    else if (kind.stand === 'sill') {
        top = room.y1 - SILL - body.h;
    }
    return {...part, x: left, y: top};
}

// The room under the hand, or the nearest one.
function room_near(house, x, y)
{
    let nearest = null;
    let nearest_far = Infinity;

    for (const room of house.rooms) {
        const dx = Math.max(room.x0 - x, 0, x - room.x1);
        const dy = Math.max(room.y0 - 0.5 - y, 0, y - room.y1 - 0.5);
        const far = dx + dy;
        if (far < nearest_far) {
            nearest = room;
            nearest_far = far;
        }
    }
    return nearest;
}

function pipe_node_near(plan, x, y)
{
    let nearest = null;
    let nearest_far = 1.1;

    for (let i = Math.floor(x) - 1; i <= Math.ceil(x) + 1; ++i) {
        for (let j = Math.floor(y) - 1; j <= Math.ceil(y) + 1; ++j) {
            const far = Math.hypot(i - x, j - y);
            if ((far < nearest_far) && (Object.keys(node_edges(plan, i, j)).length > 0)) {
                nearest = {x: i, y: j};
                nearest_far = far;
            }
        }
    }
    return nearest;
}

// The side a stub looks to: the first free one; a plug goes on from its pipe.
function stub_dir(part, edges)
{
    if (part.kind === 'plug') {
        for (const dir of STUB_DIRS) {
            if (edges[steps[dir].back]) {
                return dir;
            }
        }
    }
    return STUB_DIRS.find(v => !edges[v]) || null;
}

export default part_snap;
