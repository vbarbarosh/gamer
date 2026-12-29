import part_body from './part_body.js';
import part_kinds from '../parts/part_kinds.js';

const DIR_FLIPPED = {left: 'right', right: 'left', up: 'up', down: 'down'};
const TURNS = [
    {x: 1, y: 2, dir: 'down'},
    {x: 0, y: 1, dir: 'left'},
    {x: 1, y: 0, dir: 'up'},
    {x: 2, y: 1, dir: 'right'},
];

// Where a part takes its pipes: the nodes of its ports in the house, and the
// way each looks. A flipped part has them mirrored, a turned one turned.
function part_ports(part)
{
    const out = [];
    const kind = part_kinds[part.kind];
    const body = part_body(part);
    for (const port of kind.ports || []) {
        const at = {x: (port.x === 'w') ? body.w : port.x, y: port.y, dir: port.dir};
        if (kind.can_turn) {
            Object.assign(at, TURNS[part.turn || 0]);
        }
        if (part.is_flipped) {
            at.x = body.w - at.x;
            at.dir = DIR_FLIPPED[at.dir];
        }
        out.push({name: port.name, label: port.label, x: part.x + at.x, y: part.y + at.y, dir: at.dir, tone: port.tone, part_uid: part.uid});
    }
    return out;
}

export default part_ports;
