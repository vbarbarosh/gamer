import part_kinds from '../parts/part_kinds.js';

// A new part from the shelf, not yet in the house.
function make_part(kind_name)
{
    const kind = part_kinds[kind_name];
    const out = {uid: 'new', kind: kind_name, x: 0, y: 0};
    if (kind.set) {
        out.set = {...kind.set};
    }
    if (kind.section_price) {
        out.sections = kind.sections;
    }
    return out;
}

export default make_part;
