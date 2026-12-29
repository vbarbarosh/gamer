import part_kinds from '../parts/part_kinds.js';

// The room a part takes, in cells. A radiator is as wide as its sections,
// two to a cell.
function part_body(part)
{
    const kind = part_kinds[part.kind];
    const w = (part.kind === 'radiator') ? (part.sections || kind.sections)/2 : (kind.w || 0);
    const h = kind.h || 0;
    return {x0: part.x, y0: part.y, x1: part.x + w, y1: part.y + h, w, h};
}

export default part_body;
