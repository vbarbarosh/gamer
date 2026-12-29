import part_kinds from '../parts/part_kinds.js';

// A part turned to its next side: a tank by a quarter, a pump or a valve to
// the other way, a vent to the next free side.
function part_turn(part, free_dirs)
{
    const kind = part_kinds[part.kind];
    if (kind.can_turn) {
        return {...part, turn: ((part.turn || 0) + 1) % 4};
    }
    if (kind.can_flip) {
        return {...part, is_flipped: !part.is_flipped};
    }
    if ((kind.form === 'stub') && (free_dirs.length > 1)) {
        return {...part, dir: free_dirs[(free_dirs.indexOf(part.dir) + 1) % free_dirs.length]};
    }
    return part;
}

export default part_turn;
